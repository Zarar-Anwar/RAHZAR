import { calculateOrderDelivery } from "./order-delivery.js";
import { db } from "./db.js";

export function makeReference() {
  const now = new Date();
  const stamp = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  let code = "";
  do {
    const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
    code = `RZ-${stamp}-${suffix}`;
  } while (db.prepare("SELECT id FROM orders WHERE reference = ?").get(code));
  return code;
}

const ALLOWED_STATUS = new Set([
  "awaiting_payment",
  "payment_received",
  "processing",
  "shipped",
  "cancelled",
]);

export function createOrderRecord({
  customer,
  items,
  status = "awaiting_payment",
  deliveryCharge,
  freeDeliveryMinSubtotal = 0,
  freeDeliveryReturningCustomers = false,
  deliveryOverride,
  adminNote = "",
}) {
  const name = String(customer.fullName || "").trim();
  const mobile = String(customer.mobile || "").trim();
  const whatsapp = String(customer.whatsapp || mobile).trim();
  const address = String(customer.address || "").trim();
  const city = String(customer.city || "").trim();
  const notes = String(customer.notes || "").trim();

  if (name.length < 3 || mobile.replace(/\D/g, "").length < 10 || address.length < 8 || city.length < 2) {
    return { error: "Customer name, mobile, address, and city are required." };
  }
  if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
    return { error: "Add at least one decant line." };
  }

  const nextStatus = ALLOWED_STATUS.has(status) ? status : "awaiting_payment";
  const lines = [];

  for (const item of items) {
    const quantity = Math.floor(Number(item.quantity));
    const unitPrice = Math.round(Number(item.unitPrice));
    const size = String(item.size || "");
    const nameLine = String(item.name || "").trim();
    if (!nameLine || !size || quantity < 1 || quantity > 20 || unitPrice < 0) {
      return { error: "Each line needs a decant, size, quantity, and price." };
    }
    lines.push({
      productId: String(item.productId || ""),
      slug: String(item.slug || item.productId || ""),
      name: nameLine,
      brand: String(item.brand || "").trim(),
      size,
      quantity,
      unitPrice,
      lineTotal: unitPrice * quantity,
    });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const delivery =
    deliveryOverride !== undefined && deliveryOverride !== null && deliveryOverride !== ""
      ? Math.max(0, Math.round(Number(deliveryOverride) || 0))
      : calculateOrderDelivery({
          subtotal,
          mobile,
          whatsapp,
          charge: deliveryCharge,
          freeAbove: freeDeliveryMinSubtotal,
          freeReturningEnabled: freeDeliveryReturningCustomers,
          db,
        }).delivery;
  const total = subtotal + delivery;
  const createdAt = new Date().toISOString();
  const reference = makeReference();

  const insertOrder = db.prepare(`
    INSERT INTO orders (
      reference, created_at, status, full_name, mobile, whatsapp, address, city, notes,
      admin_note, subtotal, delivery, total
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertItem = db.prepare(`
    INSERT INTO order_items (
      order_id, product_id, slug, name, brand, size, quantity, unit_price, line_total
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec("BEGIN");
  try {
    const result = insertOrder.run(
      reference,
      createdAt,
      nextStatus,
      name,
      mobile,
      whatsapp,
      address,
      city,
      notes,
      String(adminNote || "").slice(0, 2000),
      subtotal,
      delivery,
      total,
    );
    for (const line of lines) {
      insertItem.run(
        result.lastInsertRowid,
        line.productId,
        line.slug,
        line.name,
        line.brand,
        line.size,
        line.quantity,
        line.unitPrice,
        line.lineTotal,
      );
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    console.error(error);
    return { error: "The order could not be saved." };
  }

  upsertCustomerFromOrder({ full_name: name, mobile, whatsapp, address, city, notes });

  return { reference, createdAt, status: nextStatus, subtotal, delivery, total, items: lines };
}

export function upsertCustomerFromOrder(customer) {
  const mobile = String(customer.mobile || "").trim();
  if (mobile.replace(/\D/g, "").length < 10) return;
  const existing = db.prepare("SELECT id FROM customers WHERE mobile = ?").get(mobile);
  if (existing) {
    db.prepare(
      `UPDATE customers
       SET full_name = ?, whatsapp = ?, address = ?, city = ?, notes = ?
       WHERE mobile = ?`,
    ).run(
      String(customer.full_name || customer.fullName || "").trim(),
      String(customer.whatsapp || mobile).trim(),
      String(customer.address || "").trim(),
      String(customer.city || "").trim(),
      String(customer.notes || "").trim(),
      mobile,
    );
    return;
  }
  db.prepare(
    `INSERT INTO customers (full_name, mobile, whatsapp, address, city, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    String(customer.full_name || customer.fullName || "").trim(),
    mobile,
    String(customer.whatsapp || mobile).trim(),
    String(customer.address || "").trim(),
    String(customer.city || "").trim(),
    String(customer.notes || "").trim(),
    new Date().toISOString(),
  );
}

export function listCustomersMerged() {
  const manual = db.prepare("SELECT * FROM customers ORDER BY full_name").all();
  const fromOrders = db
    .prepare(
      `SELECT full_name, mobile, whatsapp, city, COUNT(*) AS orders, MAX(created_at) AS last_order
       FROM orders GROUP BY mobile ORDER BY last_order DESC`,
    )
    .all();

  const map = new Map();
  for (const row of manual) {
    map.set(row.mobile, {
      full_name: row.full_name,
      mobile: row.mobile,
      whatsapp: row.whatsapp,
      city: row.city,
      address: row.address,
      notes: row.notes,
      orders: 0,
      last_order: row.created_at,
      desk: true,
      customer_id: row.id,
    });
  }
  for (const row of fromOrders) {
    const current = map.get(row.mobile);
    if (current) {
      current.orders = row.orders;
      current.last_order = row.last_order;
      if (!current.whatsapp) current.whatsapp = row.whatsapp;
      if (!current.city) current.city = row.city;
    } else {
      map.set(row.mobile, { ...row, desk: false, customer_id: null });
    }
  }
  return [...map.values()].sort((a, b) => String(b.last_order).localeCompare(String(a.last_order)));
}