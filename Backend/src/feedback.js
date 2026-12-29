import { randomBytes } from "node:crypto";
import { db } from "./db.js";

function nowIso() {
  return new Date().toISOString();
}

function makeToken() {
  return randomBytes(24).toString("base64url");
}

export function listPublicFeedback(limit = 8) {
  const cap = Math.min(24, Math.max(1, Math.round(Number(limit) || 8)));
  return db
    .prepare(
      `SELECT f.id, f.product_id, f.author_name, f.author_city, f.rating, f.body, f.created_at,
              p.brand AS product_brand, p.name AS product_name
       FROM product_feedback f
       LEFT JOIN products p ON p.id = f.product_id
       WHERE f.is_public = 1
       ORDER BY f.created_at DESC
       LIMIT ?`,
    )
    .all(cap);
}

export function listPublicRatingSummaries() {
  return db
    .prepare(
      `SELECT product_id AS productId,
              COUNT(*) AS reviewCount,
              ROUND(AVG(rating), 2) AS averageRating
       FROM product_feedback
       WHERE is_public = 1 AND product_id != '' AND product_id != 'custom'
       GROUP BY product_id`,
    )
    .all();
}

export function listPublicFeedbackForProduct(productId, limit = 40) {
  const id = String(productId || "").trim();
  if (!id) return [];
  const cap = Math.min(80, Math.max(1, Math.round(Number(limit) || 40)));
  return db
    .prepare(
      `SELECT f.id, f.product_id, f.author_name, f.author_city, f.rating, f.body, f.created_at,
              p.brand AS product_brand, p.name AS product_name
       FROM product_feedback f
       LEFT JOIN products p ON p.id = f.product_id
       WHERE f.is_public = 1 AND f.product_id = ?
       ORDER BY f.created_at DESC
       LIMIT ?`,
    )
    .all(id, cap);
}

export function listFeedback({ productId = "" } = {}) {
  const rows = db
    .prepare(
      `SELECT f.*, p.brand AS product_brand, p.name AS product_name
       FROM product_feedback f
       LEFT JOIN products p ON p.id = f.product_id
       WHERE (? = '' OR f.product_id = ?)
       ORDER BY f.created_at DESC`,
    )
    .all(productId, productId);
  return rows;
}

export function getFeedback(id) {
  return db
    .prepare(
      `SELECT f.*, p.brand AS product_brand, p.name AS product_name
       FROM product_feedback f
       LEFT JOIN products p ON p.id = f.product_id
       WHERE f.id = ?`,
    )
    .get(Number(id));
}

export function listInvitesForOrder(orderReference) {
  return db
    .prepare(
      `SELECT * FROM feedback_invites
       WHERE order_reference = ?
       ORDER BY created_at DESC`,
    )
    .all(orderReference);
}

export function createFeedbackInvite({
  productId,
  orderReference = "",
  customerName = "",
}) {
  const product = db.prepare("SELECT id, brand, name FROM products WHERE id = ?").get(productId);
  if (!product) return { error: "That decant is not in the catalogue." };

  let orderId = null;
  const ref = String(orderReference || "").trim();
  if (ref) {
    const order = db.prepare("SELECT id, full_name FROM orders WHERE reference = ?").get(ref);
    if (order) {
      orderId = order.id;
      if (!customerName) customerName = order.full_name;
      const line = db
        .prepare("SELECT 1 FROM order_items WHERE order_id = ? AND product_id = ? LIMIT 1")
        .get(order.id, productId);
      if (!line && productId !== "custom") {
        return { error: "This perfume is not on that order." };
      }
    }
  }

  const token = makeToken();
  const createdAt = nowIso();
  db.prepare(
    `INSERT INTO feedback_invites (
      token, product_id, order_id, order_reference, customer_name, created_at, used_at
    ) VALUES (?, ?, ?, ?, ?, ?, NULL)`,
  ).run(token, productId, orderId, ref || null, String(customerName || "").trim(), createdAt);

  return { token, product };
}

export function getInviteForPublic(token) {
  const row = db
    .prepare(
      `SELECT i.*, p.brand, p.name
       FROM feedback_invites i
       JOIN products p ON p.id = i.product_id
       WHERE i.token = ?`,
    )
    .get(String(token || "").trim());
  if (!row) return { error: "not_found" };
  if (row.used_at) return { error: "used", invite: row };
  return { invite: row };
}

export function submitFeedbackViaInvite(token, input) {
  const check = getInviteForPublic(token);
  if (check.error === "not_found") return { error: "This review link is not valid." };
  if (check.error === "used") return { error: "This link was already used. Thank you." };

  const authorName = String(input.authorName || input.author_name || "").trim();
  const body = String(input.body || input.message || "").trim();
  const rating = Math.min(5, Math.max(1, Math.round(Number(input.rating) || 0)));

  if (body.length < 12) {
    return { error: "Please write at least a short sentence about the fragrance." };
  }
  if (rating < 1) {
    return { error: "Choose a star rating from 1 to 5." };
  }

  const invite = check.invite;
  let authorCity = String(input.authorCity || input.author_city || "").trim();
  if (!authorCity && invite.order_reference) {
    const order = db
      .prepare("SELECT city FROM orders WHERE reference = ?")
      .get(invite.order_reference);
    authorCity = order?.city ? String(order.city).trim() : "";
  }
  const createdAt = nowIso();
  const insert = db.prepare(`
    INSERT INTO product_feedback (
      invite_token, product_id, order_reference, author_name, author_city, rating, body, is_public, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `);
  const markUsed = db.prepare(`UPDATE feedback_invites SET used_at = ? WHERE token = ? AND used_at IS NULL`);

  db.exec("BEGIN");
  try {
    const used = markUsed.run(createdAt, invite.token);
    if (used.changes === 0) {
      db.exec("ROLLBACK");
      return { error: "This link was already used." };
    }
    const result = insert.run(
      invite.token,
      invite.product_id,
      invite.order_reference || "",
      authorName || invite.customer_name || "RAHZAR customer",
      authorCity.slice(0, 120),
      rating,
      body.slice(0, 4000),
      createdAt,
      createdAt,
    );
    db.exec("COMMIT");
    return { ok: true, id: result.lastInsertRowid };
  } catch (error) {
    db.exec("ROLLBACK");
    console.error(error);
    return { error: "Could not save your review." };
  }
}

export function createFeedbackManual(input) {
  const productId = String(input.product_id || "").trim();
  const product = db.prepare("SELECT id FROM products WHERE id = ?").get(productId);
  if (!product) return { error: "Choose a catalogue decant." };

  const authorName = String(input.author_name || "").trim() || "Guest";
  const authorCity = String(input.author_city || "").trim();
  const body = String(input.body || "").trim();
  const rating = Math.min(5, Math.max(1, Math.round(Number(input.rating) || 5)));
  if (body.length < 3) return { error: "Review text is required." };

  const createdAt = nowIso();
  const result = db
    .prepare(
      `INSERT INTO product_feedback (
        invite_token, product_id, order_reference, author_name, author_city, rating, body, is_public, created_at, updated_at
      ) VALUES (NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      productId,
      String(input.order_reference || "").trim(),
      authorName,
      authorCity.slice(0, 120),
      rating,
      body.slice(0, 4000),
      input.is_public === "0" || input.is_public === "off" ? 0 : 1,
      createdAt,
      createdAt,
    );
  return { ok: true, id: result.lastInsertRowid };
}

export function updateFeedback(id, input) {
  const row = getFeedback(id);
  if (!row) return { error: "Review not found." };

  const productId = String(input.product_id || row.product_id).trim();
  const product = db.prepare("SELECT id FROM products WHERE id = ?").get(productId);
  if (!product) return { error: "Choose a catalogue decant." };

  const authorName = String(input.author_name || "").trim() || "Guest";
  const authorCity = String(input.author_city ?? row.author_city ?? "").trim();
  const body = String(input.body || "").trim();
  const rating = Math.min(5, Math.max(1, Math.round(Number(input.rating) || row.rating)));
  if (body.length < 3) return { error: "Review text is required." };

  const updatedAt = nowIso();
  db.prepare(
    `UPDATE product_feedback
     SET product_id = ?, order_reference = ?, author_name = ?, author_city = ?, rating = ?, body = ?,
         is_public = ?, updated_at = ?
     WHERE id = ?`,
  ).run(
    productId,
    String(input.order_reference ?? row.order_reference ?? "").trim(),
    authorName,
    authorCity.slice(0, 120),
    rating,
    body.slice(0, 4000),
    input.is_public === "0" || input.is_public === "off" ? 0 : 1,
    updatedAt,
    row.id,
  );
  return { ok: true };
}

export function deleteFeedback(id) {
  const result = db.prepare("DELETE FROM product_feedback WHERE id = ?").run(Number(id));
  if (result.changes === 0) return { error: "Review not found." };
  return { ok: true };
}

export function deleteInvite(token) {
  const row = db.prepare("SELECT used_at FROM feedback_invites WHERE token = ?").get(token);
  if (!row) return { error: "Link not found." };
  if (row.used_at) return { error: "Cannot delete a link that was already used." };
  db.prepare("DELETE FROM feedback_invites WHERE token = ?").run(token);
  return { ok: true };
}