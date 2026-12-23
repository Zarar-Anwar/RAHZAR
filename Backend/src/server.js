import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { clearCookie, login, logout, readSession, sessionCookie } from "./auth.js";
import { db } from "./db.js";
import { parseManualOrderBody } from "./admin-forms.js";
import {
  createOrderRecord,
  deleteCustomerRecord,
  deleteOrderRecord,
  getDeskCustomer,
  listCustomersMerged,
  updateCustomerRecord,
  updateOrderRecord,
} from "./orders-create.js";
import { saveCatalogueRow } from "./catalogue-save.js";
import { parseProductBody } from "./products-util.js";
import {
  customersPage,
  editCustomerPage,
  editOrderPage,
  loginPage,
  newCustomerPage,
  newOrderPage,
  newProductPage,
  orderPage,
  ordersPage,
  overviewPage,
  productsPage,
  websitePage,
} from "./render.js";
import { buildCatalogPayload } from "./catalog-api.js";
import { calculateOrderDelivery } from "./order-delivery.js";
import {
  getDeliveryCharge,
  getFreeDeliveryMinSubtotal,
  getFreeDeliveryReturningCustomers,
  publishCatalogue,
  readBusiness,
  writeBusiness,
} from "./website-files.js";

const app = express();
const frontendPublic = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
  "Frontend",
  "public",
);
const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || "0.0.0.0";
const hits = new Map();

app.set("trust proxy", 1);
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(frontendPublic));

app.use("/admin", (_request, response, next) => {
  response.set("Cache-Control", "no-store");
  next();
});

function requireAdmin(request, response, next) {
  if (!readSession(request)) {
    response.redirect("/admin/login");
    return;
  }
  next();
}

function isCatalogueGridSave(body) {
  if (!body || typeof body !== "object") return false;
  if (body.description !== undefined) return false;
  return (
    body.price_5 !== undefined ||
    body.stock_5 !== undefined ||
    body.price_10 !== undefined ||
    body.stock_10 !== undefined
  );
}

function finishCatalogueSave(response, productId, body) {
  const saved = saveCatalogueRow(productId, body);
  if (saved.error) {
    renderCatalogueList(response, { error: saved.error });
    return;
  }
  publishCatalogue();
  response.redirect("/admin/products?saved=1");
}

function orderDeskContext() {
  return {
    products: db.prepare("SELECT * FROM products WHERE active = 1 ORDER BY name").all(),
    customers: db.prepare("SELECT id, full_name, mobile FROM customers ORDER BY full_name").all(),
    deliveryCharge: getDeliveryCharge(),
  };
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

app.post("/api/delivery-quote", (request, response) => {
  response.set("Access-Control-Allow-Origin", "*");
  const body = request.body || {};
  const subtotal = Math.round(Number(body.subtotal) || 0);
  const mobile = String(body.mobile || "").trim();
  const whatsapp = String(body.whatsapp || "").trim();
  const quote = calculateOrderDelivery({
    subtotal,
    mobile,
    whatsapp,
    charge: getDeliveryCharge(),
    freeAbove: getFreeDeliveryMinSubtotal(),
    freeReturningEnabled: getFreeDeliveryReturningCustomers(),
    db,
  });
  response.json(quote);
});

app.options("/api/delivery-quote", (_request, response) => {
  response.set("Access-Control-Allow-Origin", "*");
  response.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  response.set("Access-Control-Allow-Headers", "Content-Type");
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

  const saved = createOrderRecord({
    customer: {
      fullName: name,
      mobile,
      whatsapp,
      address,
      city,
      notes,
    },
    items: items.map((item) => ({
      productId: item.productId,
      slug: item.slug,
      name: item.name,
      brand: item.brand,
      size: item.size,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
    status: "awaiting_payment",
    deliveryCharge: getDeliveryCharge(),
    freeDeliveryMinSubtotal: getFreeDeliveryMinSubtotal(),
    freeDeliveryReturningCustomers: getFreeDeliveryReturningCustomers(),
  });
  if (saved.error) {
    response.status(400).json({ error: saved.error });
    return;
  }
  response.status(201).json({
    reference: saved.reference,
    createdAt: saved.createdAt,
    status: saved.status,
    subtotal: saved.subtotal,
    delivery: saved.delivery,
    total: saved.total,
    items: saved.items,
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

app.get("/admin/orders/new", requireAdmin, (request, response) => {
  const { products, customers, deliveryCharge } = orderDeskContext();
  const customerId = String(request.query.customer_id || "").trim();
  let prefill = {};
  if (customerId) {
    const saved = getDeskCustomer(customerId);
    if (saved) {
      prefill = {
        customerId,
        order: {
          full_name: saved.full_name,
          mobile: saved.mobile,
          whatsapp: saved.whatsapp,
          address: saved.address,
          city: saved.city,
          notes: saved.notes,
        },
      };
    }
  }
  response.type("html").send(newOrderPage(products, customers, deliveryCharge, "", prefill));
});

app.post("/admin/orders/new", requireAdmin, (request, response) => {
  const parsed = parseManualOrderBody(request.body);
  const saved = createOrderRecord({
    ...parsed,
    deliveryCharge: getDeliveryCharge(),
    freeDeliveryMinSubtotal: getFreeDeliveryMinSubtotal(),
    freeDeliveryReturningCustomers: getFreeDeliveryReturningCustomers(),
  });
  if (saved.error) {
    const ctx = orderDeskContext();
    response.status(400).type("html").send(newOrderPage(ctx.products, ctx.customers, ctx.deliveryCharge, saved.error));
    return;
  }
  response.redirect(`/admin/orders/${saved.reference}`);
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

app.get("/admin/orders/:reference/edit", requireAdmin, (request, response) => {
  const order = db.prepare("SELECT * FROM orders WHERE reference = ?").get(request.params.reference);
  if (!order) {
    response.status(404).type("html").send("<p>That order was not found.</p><p><a href=\"/admin/orders\">Back to orders</a></p>");
    return;
  }
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);
  const ctx = orderDeskContext();
  response
    .type("html")
    .send(editOrderPage(order, items, ctx.products, ctx.customers, ctx.deliveryCharge, ""));
});

app.post("/admin/orders/:reference/edit", requireAdmin, (request, response) => {
  const reference = request.params.reference;
  const parsed = parseManualOrderBody(request.body);
  const updated = updateOrderRecord(reference, {
    ...parsed,
    deliveryCharge: getDeliveryCharge(),
    freeDeliveryMinSubtotal: getFreeDeliveryMinSubtotal(),
    freeDeliveryReturningCustomers: getFreeDeliveryReturningCustomers(),
  });
  if (updated.error) {
    const order = db.prepare("SELECT * FROM orders WHERE reference = ?").get(reference);
    const items = order
      ? db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id)
      : [];
    const ctx = orderDeskContext();
    response
      .status(400)
      .type("html")
      .send(editOrderPage(order, items, ctx.products, ctx.customers, ctx.deliveryCharge, updated.error));
    return;
  }
  response.redirect(`/admin/orders/${reference}`);
});

app.post("/admin/orders/:reference/delete", requireAdmin, (request, response) => {
  const result = deleteOrderRecord(request.params.reference);
  if (result.error) {
    response.status(404).type("html").send(`<p>${result.error}</p><p><a href="/admin/orders">Back to orders</a></p>`);
    return;
  }
  response.redirect("/admin/orders");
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
  response.type("html").send(customersPage(listCustomersMerged()));
});

app.get("/admin/customers/new", requireAdmin, (_request, response) => {
  response.type("html").send(newCustomerPage(""));
});

app.post("/admin/customers/new", requireAdmin, (request, response) => {
  const full_name = String(request.body.full_name || "").trim();
  const mobile = String(request.body.mobile || "").trim();
  const whatsapp = String(request.body.whatsapp || mobile).trim();
  const address = String(request.body.address || "").trim();
  const city = String(request.body.city || "").trim();
  const notes = String(request.body.notes || "").trim();
  if (full_name.length < 3 || mobile.replace(/\D/g, "").length < 10) {
    response.status(400).type("html").send(newCustomerPage("Name and mobile are required."));
    return;
  }
  try {
    db.prepare(
      `INSERT INTO customers (full_name, mobile, whatsapp, address, city, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).run(full_name, mobile, whatsapp, address, city, notes, new Date().toISOString());
  } catch (error) {
    if (String(error).includes("UNIQUE")) {
      response.status(400).type("html").send(newCustomerPage("That mobile number is already saved."));
      return;
    }
    throw error;
  }
  response.redirect("/admin/customers");
});

app.get("/admin/customers/:id/edit", requireAdmin, (request, response) => {
  const customer = getDeskCustomer(request.params.id);
  if (!customer) {
    response
      .status(404)
      .type("html")
      .send("<p>That customer was not found.</p><p><a href=\"/admin/customers\">Back to customers</a></p>");
    return;
  }
  response.type("html").send(editCustomerPage(customer, ""));
});

app.post("/admin/customers/:id/edit", requireAdmin, (request, response) => {
  const updated = updateCustomerRecord(request.params.id, request.body);
  if (updated.error) {
    const customer = getDeskCustomer(request.params.id);
    response.status(400).type("html").send(editCustomerPage(customer, updated.error));
    return;
  }
  response.redirect(`/admin/customers/${updated.id}/edit`);
});

app.post("/admin/customers/:id/delete", requireAdmin, (request, response) => {
  const result = deleteCustomerRecord(request.params.id);
  if (result.error) {
    response.status(404).type("html").send(`<p>${result.error}</p><p><a href="/admin/customers\">Back to customers</a></p>`);
    return;
  }
  response.redirect("/admin/customers");
});

app.get("/admin/products", requireAdmin, (request, response) => {
  const products = db.prepare("SELECT * FROM products ORDER BY name").all();
  response
    .type("html")
    .send(
      productsPage(
        products,
        request.query.saved === "1",
        getDeliveryCharge(),
        getFreeDeliveryMinSubtotal(),
        "",
        getFreeDeliveryReturningCustomers(),
      ),
    );
});

app.post("/admin/delivery", requireAdmin, (request, response) => {
  writeBusiness({
    deliveryCharge: request.body.deliveryCharge,
    freeDeliveryMinSubtotal: request.body.freeDeliveryMinSubtotal,
    freeDeliveryReturningCustomers: request.body.freeDeliveryReturningCustomers,
    _deliveryForm: "1",
  });
  response.redirect("/admin/products?saved=1");
});

function renderCatalogueList(response, { saved = false, error = "" } = {}) {
  const products = db.prepare("SELECT * FROM products ORDER BY name").all();
  response
    .type("html")
    .send(
      productsPage(
        products,
        saved,
        getDeliveryCharge(),
        getFreeDeliveryMinSubtotal(),
        error,
        getFreeDeliveryReturningCustomers(),
      ),
    );
}

app.post("/admin/catalogue/:id", requireAdmin, (request, response) => {
  finishCatalogueSave(response, request.params.id, request.body);
});

app.post("/admin/catalogue/:id/delete", requireAdmin, (request, response) => {
  const id = String(request.params.id || "").trim();
  const row = db.prepare("SELECT id FROM products WHERE id = ?").get(id);
  if (row) {
    db.prepare("DELETE FROM products WHERE id = ?").run(id);
    publishCatalogue();
  }
  response.redirect("/admin/products?saved=1");
});

app.get("/admin/products/new", requireAdmin, (_request, response) => {
  response.type("html").send(newProductPage(""));
});

app.post("/admin/products/new", requireAdmin, (request, response) => {
  const parsed = parseProductBody(request.body);
  if (parsed.error) {
    response.status(400).type("html").send(newProductPage(parsed.error));
    return;
  }
  db.prepare(
    `INSERT INTO products (
      id, brand, name, category, description, active,
      price_2, price_5, price_10, price_15, price_100,
      stock_2, stock_5, stock_10, stock_15, stock_100
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    parsed.id,
    parsed.brand,
    parsed.name,
    parsed.category,
    parsed.description,
    parsed.active,
    parsed.price_2,
    parsed.price_5,
    parsed.price_10,
    parsed.price_15,
    parsed.price_100,
    parsed.stock_2,
    parsed.stock_5,
    parsed.stock_10,
    parsed.stock_15,
    parsed.stock_100,
  );
  publishCatalogue();
  response.redirect("/admin/products?saved=1");
});

app.post("/admin/products/:id", requireAdmin, (request, response) => {
  if (isCatalogueGridSave(request.body)) {
    finishCatalogueSave(response, request.params.id, request.body);
    return;
  }

  const parsed = parseProductBody(request.body, { existingId: request.params.id });
  if (parsed.error) {
    const products = db.prepare("SELECT * FROM products ORDER BY name").all();
    response
      .status(400)
      .type("html")
      .send(
        productsPage(
          products,
          false,
          getDeliveryCharge(),
          getFreeDeliveryMinSubtotal(),
          parsed.error,
          getFreeDeliveryReturningCustomers(),
        ),
      );
    return;
  }
  db.prepare(
    `UPDATE products
     SET brand = ?, name = ?, category = ?, description = ?,
         price_2 = ?, price_5 = ?, price_10 = ?, price_15 = ?, price_100 = ?,
         stock_2 = ?, stock_5 = ?, stock_10 = ?, stock_15 = ?, stock_100 = ?, active = ?
     WHERE id = ?`,
  ).run(
    parsed.brand,
    parsed.name,
    parsed.category,
    parsed.description,
    parsed.price_2,
    parsed.price_5,
    parsed.price_10,
    parsed.price_15,
    parsed.price_100,
    parsed.stock_2,
    parsed.stock_5,
    parsed.stock_10,
    parsed.stock_15,
    parsed.stock_100,
    parsed.active,
    request.params.id,
  );
  publishCatalogue();
  response.redirect("/admin/products?saved=1");
});

app.post("/admin/products/:id/delete", requireAdmin, (request, response) => {
  const id = String(request.params.id || "").trim();
  const row = db.prepare("SELECT id FROM products WHERE id = ?").get(id);
  if (!row) {
    response.redirect("/admin/products");
    return;
  }
  db.prepare("DELETE FROM products WHERE id = ?").run(id);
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
