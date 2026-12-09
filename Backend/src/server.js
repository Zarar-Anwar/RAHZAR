import express from "express";
import { clearCookie, login, logout, readSession, sessionCookie } from "./auth.js";
import { db } from "./db.js";
import {
  customersPage,
  loginPage,
  orderPage,
  ordersPage,
  overviewPage,
  productsPage,
  websitePage,
} from "./render.js";
import { buildCatalogPayload } from "./catalog-api.js";
import { publishCatalogue, readBusiness, writeBusiness } from "./website-files.js";

const app = express();
const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || "0.0.0.0";
const deliveryCharge = Number(process.env.DELIVERY_CHARGE || 400);
const hits = new Map();

app.set("trust proxy", 1);
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ extended: false }));

function requireAdmin(request, response, next) {
  if (!readSession(request)) {
    response.redirect("/admin/login");
    return;
  }
  next();
}

function reference() {
  const now = new Date();
  const stamp = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `RZ-${stamp}-${suffix}`;
}

function allowOrder(request, response) {
  const ip = request.ip || "local";
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((time) => now - time < 10 * 60 * 1000);
  if (recent.length >= 12) {
    response.status(429).json({ error: "Too many orders from this connection. Wait a few minutes." });
    return false;
  }
  recent.push(now);
  hits.set(ip, recent);
  return true;
}

app.get("/api/health", (_request, response) => {
  response.json({ ok: true });
});

app.get("/api/catalog", (_request, response) => {
  response.set("Access-Control-Allow-Origin", "*");
  response.set("Cache-Control", "no-store");
  response.json(buildCatalogPayload(db));
});

app.options("/api/catalog", (_request, response) => {
  response.set("Access-Control-Allow-Origin", "*");
  response.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  response.sendStatus(204);
});

app.post("/api/orders", (request, response) => {
  response.set("Access-Control-Allow-Origin", "*");
  if (!allowOrder(request, response)) return;

  const body = request.body || {};
  const customer = body.customer || {};
  const name = String(customer.fullName || "").trim();
  const mobile = String(customer.mobile || "").trim();
  const whatsapp = String(customer.whatsapp || "").trim();
  const address = String(customer.address || "").trim();
  const city = String(customer.city || "").trim();
  const notes = String(customer.notes || "").trim();
  const items = Array.isArray(body.items) ? body.items : [];

  if (name.length < 3 || mobile.replace(/\D/g, "").length < 10 || address.length < 8 || city.length < 2) {
    response.status(400).json({ error: "The delivery details are incomplete." });
    return;
  }
  if (items.length === 0 || items.length > 30) {
    response.status(400).json({ error: "Add at least one decant." });
    return;
  }

  const lines = [];
  for (const item of items) {
    const quantity = Math.floor(Number(item.quantity));
    const unitPrice = Math.round(Number(item.unitPrice));
    if (!item.name || !item.size || quantity < 1 || quantity > 20 || unitPrice < 0) {
      response.status(400).json({ error: "One of the decants could not be saved." });
      return;
    }
    lines.push({
      productId: String(item.productId || ""),
      slug: String(item.slug || ""),
      name: String(item.name),
      brand: String(item.brand || ""),
      size: String(item.size),
      quantity,
      unitPrice,
      lineTotal: unitPrice * quantity,
    });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const total = subtotal + deliveryCharge;
  const createdAt = new Date().toISOString();
  let code = reference();
  while (db.prepare("SELECT id FROM orders WHERE reference = ?").get(code)) code = reference();

  const insertOrder = db.prepare(`
    INSERT INTO orders (
      reference, created_at, status, full_name, mobile, whatsapp, address, city, notes,
      subtotal, delivery, total
    ) VALUES (?, ?, 'awaiting_payment', ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertItem = db.prepare(`
    INSERT INTO order_items (
      order_id, product_id, slug, name, brand, size, quantity, unit_price, line_total
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  db.exec("BEGIN");
  try {
    const result = insertOrder.run(
      code,
      createdAt,
      name,
      mobile,
      whatsapp,
      address,
      city,
      notes,
      subtotal,
      deliveryCharge,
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
    response.status(500).json({ error: "The order could not be saved." });
    console.error(error);
    return;
  }
  response.status(201).json({
    reference: code,
    createdAt,
    status: "awaiting_payment",
    subtotal,
    delivery: deliveryCharge,
    total,
    items: lines,
  });
});

app.options("/api/orders", (_request, response) => {
  response.set("Access-Control-Allow-Origin", "*");
  response.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  response.set("Access-Control-Allow-Headers", "Content-Type");
  response.sendStatus(204);
});

app.get("/admin/login", (request, response) => {
  if (readSession(request)) {
    response.redirect("/admin");
    return;
  }
  response.type("html").send(loginPage(""));
});

app.post("/admin/login", (request, response) => {
  const session = login(String(request.body.password || ""));
  if (!session) {
    response.status(401).type("html").send(loginPage("That password is not correct."));
    return;
  }
  response.setHeader("Set-Cookie", sessionCookie(session.token, session.expires));
  response.redirect("/admin");
});

app.post("/admin/logout", (request, response) => {
  logout(readSession(request));
  response.setHeader("Set-Cookie", clearCookie());
  response.redirect("/admin/login");
});

app.get("/admin", requireAdmin, (_request, response) => {
  const stats = {
    orders: db.prepare("SELECT COUNT(*) AS count FROM orders").get().count,
    awaiting: db.prepare("SELECT COUNT(*) AS count FROM orders WHERE status = 'awaiting_payment'").get().count,
    paid: db.prepare("SELECT COUNT(*) AS count FROM orders WHERE status = 'payment_received'").get().count,
    shipped: db.prepare("SELECT COUNT(*) AS count FROM orders WHERE status = 'shipped'").get().count,
  };
  const recent = db.prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 8").all();
  response.type("html").send(overviewPage(stats, recent));
});

app.get("/admin/orders", requireAdmin, (request, response) => {
  const query = String(request.query.q || "").trim();
  const status = String(request.query.status || "");
  const needle = `%${query}%`;
  const orders = db
    .prepare(
      `SELECT * FROM orders
       WHERE (? = '' OR full_name LIKE ? OR mobile LIKE ? OR whatsapp LIKE ? OR city LIKE ? OR reference LIKE ?)
         AND (? = '' OR status = ?)
       ORDER BY id DESC`,
    )
    .all(query, needle, needle, needle, needle, needle, status, status);
  response.type("html").send(ordersPage(orders, query, status));
});

app.get("/admin/orders/:reference", requireAdmin, (request, response) => {
  const order = db.prepare("SELECT * FROM orders WHERE reference = ?").get(request.params.reference);
  if (!order) {
    response.status(404).type("html").send("<p>That order was not found.</p><p><a href=\"/admin/orders\">Back to orders</a></p>");
    return;
  }
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);
  response.type("html").send(orderPage(order, items));
});

app.post("/admin/orders/:reference", requireAdmin, (request, response) => {
  const allowed = new Set([
    "awaiting_payment",
    "payment_received",
    "processing",
    "shipped",
    "cancelled",
  ]);
  const status = allowed.has(request.body.status) ? request.body.status : "awaiting_payment";
  db.prepare("UPDATE orders SET status = ?, admin_note = ? WHERE reference = ?").run(
    status,
    String(request.body.admin_note || "").slice(0, 2000),
    request.params.reference,
  );
  response.redirect(`/admin/orders/${request.params.reference}`);
});

app.get("/admin/customers", requireAdmin, (_request, response) => {
  const customers = db
    .prepare(
      `SELECT full_name, mobile, whatsapp, city, COUNT(*) AS orders, MAX(created_at) AS last_order
       FROM orders
       GROUP BY mobile
       ORDER BY last_order DESC`,
    )
    .all();
  response.type("html").send(customersPage(customers));
});

app.get("/admin/products", requireAdmin, (request, response) => {
  const products = db.prepare("SELECT * FROM products ORDER BY name").all();
  response.type("html").send(productsPage(products, request.query.saved === "1"));
});

app.post("/admin/products/:id", requireAdmin, (request, response) => {
  const number = (value) => Math.max(0, Math.round(Number(value) || 0));
  db.prepare(
    `UPDATE products
     SET price_2 = ?, price_5 = ?, price_10 = ?, price_15 = ?,
         stock_2 = ?, stock_5 = ?, stock_10 = ?, stock_15 = ?, active = ?
     WHERE id = ?`,
  ).run(
    number(request.body.price_2),
    number(request.body.price_5),
    number(request.body.price_10),
    number(request.body.price_15),
    number(request.body.stock_2),
    number(request.body.stock_5),
    number(request.body.stock_10),
    number(request.body.stock_15),
    request.body.active === "1" ? 1 : 0,
    request.params.id,
  );
  publishCatalogue();
  response.redirect("/admin/products?saved=1");
});

app.get("/admin/website", requireAdmin, (request, response) => {
  response.type("html").send(websitePage(readBusiness(), request.query.saved === "1"));
});

app.post("/admin/website", requireAdmin, (request, response) => {
  writeBusiness(request.body);
  response.redirect("/admin/website?saved=1");
});

app.get("/", (_request, response) => {
  response.redirect("/admin");
});

app.listen(port, host, () => {
  console.log(`RAHZAR admin listening on http://${host}:${port}/admin`);
});
