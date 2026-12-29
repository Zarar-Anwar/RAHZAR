import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  clearCookie,
  clearPendingCookie,
  completeAdminOtpLogin,
  logout,
  pendingCookie,
  readPendingLogin,
  readSession,
  sessionCookie,
  startAdminOtpLogin,
} from "./auth.js";
import { db } from "./db.js";
import { parseManualOrderBody } from "./admin-forms.js";
import {
  createOrderRecord,
  deleteCustomerRecord,
  deleteOrderRecord,
  getDeskCustomer,
  listCustomersMerged,
  setOrderStatus,
  updateCustomerRecord,
  updateOrderRecord,
} from "./orders-create.js";
import { getOrderAnalytics } from "./analytics.js";
import { reconcileOrderInventory } from "./order-inventory.js";
import { notifyOrderPlaced } from "./order-email.js";
import { saveCatalogueRow } from "./catalogue-save.js";
import { parseProductBody } from "./products-util.js";
import {
  createFeedbackInvite,
  createFeedbackManual,
  deleteFeedback,
  deleteInvite,
  getFeedback,
  getInviteForPublic,
  listFeedback,
  listInvitesForOrder,
  listPublicFeedback,
  listPublicFeedbackForProduct,
  listPublicRatingSummaries,
  submitFeedbackViaInvite,
  updateFeedback,
} from "./feedback.js";
import {
  customersPage,
  editCustomerPage,
  editOrderPage,
  feedbackFormPage,
  feedbackListPage,
  adminOtpPage,
  analyticsPage,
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

function siteOrigin(request) {
  const host = String(request.get("x-forwarded-host") || request.get("host") || "localhost");
  const proto = String(request.get("x-forwarded-proto") || request.protocol || "http")
    .split(",")[0]
    .trim();
  return `${proto}://${host}`;
}

function feedbackPublicUrl(request, token) {
  return `${siteOrigin(request)}/feedback?t=${encodeURIComponent(token)}`;
}

function corsPublic(response) {
  response.set("Access-Control-Allow-Origin", "*");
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

function mapPublicReview(row) {
  return {
    id: row.id,
    productId: row.product_id || "",
    authorName: row.author_name,
    authorCity: row.author_city || "",
    rating: row.rating,
    body: row.body,
    productBrand: row.product_brand || "",
    productName: row.product_name || "",
    createdAt: row.created_at,
  };
}

app.get("/api/feedback/public", (request, response) => {
  corsPublic(response);
  const limit = Number(request.query.limit) || 8;
  response.json({ reviews: listPublicFeedback(limit).map(mapPublicReview) });
});

app.options("/api/feedback/public", (_request, response) => {
  response.set("Access-Control-Allow-Origin", "*");
  response.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  response.sendStatus(204);
});

app.get("/api/feedback/ratings", (_request, response) => {
  corsPublic(response);
  response.json({
    ratings: listPublicRatingSummaries().map((row) => ({
      productId: row.productId,
      reviewCount: row.reviewCount,
      averageRating: Number(row.averageRating) || 0,
    })),
  });
});

app.options("/api/feedback/ratings", (_request, response) => {
  response.set("Access-Control-Allow-Origin", "*");
  response.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  response.sendStatus(204);
});

app.get("/api/feedback/product/:productId", (request, response) => {
  corsPublic(response);
  const productId = String(request.params.productId || "").trim();
  const reviews = listPublicFeedbackForProduct(productId).map(mapPublicReview);
  const summary = listPublicRatingSummaries().find((row) => row.productId === productId);
  response.json({
    productId,
    reviewCount: summary?.reviewCount ?? reviews.length,
    averageRating: Number(summary?.averageRating) || 0,
    reviews,
  });
});

app.options("/api/feedback/product/:productId", (_request, response) => {
  response.set("Access-Control-Allow-Origin", "*");
  response.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  response.sendStatus(204);
});

app.get("/api/feedback/invite/:token", (request, response) => {
  corsPublic(response);
  const check = getInviteForPublic(request.params.token);
  if (check.error === "not_found") {
    response.status(404).json({ valid: false, error: "This review link is not valid." });
    return;
  }
  if (check.error === "used") {
    response.json({
      valid: false,
      used: true,
      product: { brand: check.invite.brand, name: check.invite.name },
    });
    return;
  }
  const inv = check.invite;
  response.json({
    valid: true,
    product: { id: inv.product_id, brand: inv.brand, name: inv.name },
    customerName: inv.customer_name || "",
  });
});

app.post("/api/feedback/invite/:token", (request, response) => {
  corsPublic(response);
  const result = submitFeedbackViaInvite(request.params.token, request.body || {});
  if (result.error) {
    response.status(400).json({ error: result.error });
    return;
  }
  response.json({ ok: true });
});

app.options("/api/feedback/invite/:token", (_request, response) => {
  response.set("Access-Control-Allow-Origin", "*");
  response.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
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
  notifyOrderPlaced(saved.reference, siteOrigin(request));
  publishCatalogue();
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

app.post("/admin/login", async (request, response) => {
  try {
    const started = await startAdminOtpLogin(String(request.body.password || ""));
    if (!started) {
      response.status(401).type("html").send(loginPage("That password is not correct."));
      return;
    }
    if (started.error === "mail_config") {
      response
        .status(503)
        .type("html")
        .send(
          loginPage(
            "Gmail is not configured on the server. Add GMAIL_USER and GMAIL_APP_PASSWORD to Backend/.env, then restart rahzar-admin.",
          ),
        );
      return;
    }
    if (typeof started.error === "string") {
      response.status(503).type("html").send(loginPage(started.error));
      return;
    }
    if (started.skipOtp && started.session) {
      response.setHeader("Set-Cookie", sessionCookie(started.session.token, started.session.expires));
      response.redirect("/admin");
      return;
    }
    response.setHeader(
      "Set-Cookie",
      pendingCookie(started.pendingToken, started.expires),
    );
    response.redirect("/admin/login/verify");
  } catch (error) {
    console.error(error);
    response.status(500).type("html").send(loginPage("Sign-in failed. Try again in a moment."));
  }
});

app.get("/admin/login/verify", (request, response) => {
  if (readSession(request)) {
    response.redirect("/admin");
    return;
  }
  if (!readPendingLogin(request)) {
    response.redirect("/admin/login");
    return;
  }
  response.type("html").send(adminOtpPage(""));
});

app.post("/admin/login/verify", (request, response) => {
  const pending = readPendingLogin(request);
  if (!pending) {
    response.redirect("/admin/login");
    return;
  }
  const result = completeAdminOtpLogin(pending, request.body.otp);
  if (result.error === "wrong") {
    response.status(401).type("html").send(adminOtpPage("That code is not correct. Try again."));
    return;
  }
  if (result.error === "locked") {
    response.setHeader("Set-Cookie", clearPendingCookie());
    response
      .status(429)
      .type("html")
      .send(loginPage("Too many wrong codes. Sign in again and request a new code."));
    return;
  }
  if (result.error) {
    response.setHeader("Set-Cookie", clearPendingCookie());
    response.status(400).type("html").send(loginPage("That code expired. Sign in again."));
    return;
  }
  response.append("Set-Cookie", sessionCookie(result.session.token, result.session.expires));
  response.append("Set-Cookie", clearPendingCookie());
  response.redirect("/admin");
});

app.post("/admin/logout", (request, response) => {
  logout(readSession(request));
  response.append("Set-Cookie", clearCookie());
  response.append("Set-Cookie", clearPendingCookie());
  response.redirect("/admin/login");
});

app.get("/admin", requireAdmin, (_request, response) => {
  const analytics = getOrderAnalytics();
  const stats = {
    orders: analytics.orderCount,
    revenue: analytics.revenueTotal,
    unitsSold: analytics.unitsSold,
    awaiting: db.prepare("SELECT COUNT(*) AS count FROM orders WHERE status = 'awaiting_payment'").get().count,
    paid: db.prepare("SELECT COUNT(*) AS count FROM orders WHERE status = 'payment_received'").get().count,
    shipped: db.prepare("SELECT COUNT(*) AS count FROM orders WHERE status = 'shipped'").get().count,
  };
  const recent = db.prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 8").all();
  response.type("html").send(overviewPage(stats, recent));
});

app.get("/admin/analytics", requireAdmin, (_request, response) => {
  response.type("html").send(analyticsPage(getOrderAnalytics()));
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
  notifyOrderPlaced(saved.reference, siteOrigin(request));
  publishCatalogue();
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
  publishCatalogue();
  response.redirect(`/admin/orders/${reference}`);
});

app.post("/admin/orders/:reference/delete", requireAdmin, (request, response) => {
  const result = deleteOrderRecord(request.params.reference);
  if (result.error) {
    response.status(404).type("html").send(`<p>${result.error}</p><p><a href="/admin/orders">Back to orders</a></p>`);
    return;
  }
  publishCatalogue();
  response.redirect("/admin/orders");
});

app.get("/admin/orders/:reference", requireAdmin, (request, response) => {
  const order = db.prepare("SELECT * FROM orders WHERE reference = ?").get(request.params.reference);
  if (!order) {
    response.status(404).type("html").send("<p>That order was not found.</p><p><a href=\"/admin/orders\">Back to orders</a></p>");
    return;
  }
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);
  const flashUrl = String(request.query.feedback_link || "");
  const invites = listInvitesForOrder(order.reference);
  response.type("html").send(orderPage(order, items, { invites, flashUrl }));
});

app.post("/admin/orders/:reference/feedback-invite", requireAdmin, (request, response) => {
  const reference = request.params.reference;
  const productId = String(request.body.product_id || "").trim();
  const created = createFeedbackInvite({ productId, orderReference: reference });
  if (created.error) {
    response.status(400).type("html").send(`<p>${created.error}</p><p><a href="/admin/orders/${reference}">Back</a></p>`);
    return;
  }
  const url = feedbackPublicUrl(request, created.token);
  response.redirect(`/admin/orders/${reference}?feedback_link=${encodeURIComponent(url)}`);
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
  const changed = setOrderStatus(request.params.reference, status);
  if (changed.error) {
    response
      .status(400)
      .type("html")
      .send(
        `<p>${changed.error}</p><p><a href="/admin/orders/${request.params.reference}">Back</a></p>`,
      );
    return;
  }
  db.prepare("UPDATE orders SET admin_note = ? WHERE reference = ?").run(
    String(request.body.admin_note || "").slice(0, 2000),
    request.params.reference,
  );
  publishCatalogue();
  response.redirect(`/admin/orders/${request.params.reference}`);
});

app.get("/admin/feedback", requireAdmin, (request, response) => {
  const productId = String(request.query.product_id || "").trim();
  const products = db.prepare("SELECT id, brand, name FROM products ORDER BY name").all();
  const flashUrl = String(request.query.feedback_link || "");
  response
    .type("html")
    .send(
      feedbackListPage(listFeedback({ productId }), products, {
        productId,
        saved: request.query.saved === "1",
        flashUrl,
      }),
    );
});

app.get("/admin/feedback/new", requireAdmin, (_request, response) => {
  const products = db.prepare("SELECT id, brand, name FROM products ORDER BY name").all();
  response.type("html").send(feedbackFormPage({ mode: "new", products, feedback: null, error: "" }));
});

app.post("/admin/feedback/new", requireAdmin, (request, response) => {
  const products = db.prepare("SELECT id, brand, name FROM products ORDER BY name").all();
  const saved = createFeedbackManual(request.body);
  if (saved.error) {
    response.status(400).type("html").send(feedbackFormPage({ mode: "new", products, feedback: request.body, error: saved.error }));
    return;
  }
  response.redirect("/admin/feedback?saved=1");
});

app.post("/admin/feedback/invites", requireAdmin, (request, response) => {
  const productId = String(request.body.product_id || "").trim();
  const orderReference = String(request.body.order_reference || "").trim();
  const created = createFeedbackInvite({ productId, orderReference });
  if (created.error) {
    response.status(400).type("html").send(`<p>${created.error}</p><p><a href="/admin/feedback">Back</a></p>`);
    return;
  }
  const url = feedbackPublicUrl(request, created.token);
  response.redirect(`/admin/feedback?feedback_link=${encodeURIComponent(url)}`);
});

app.post("/admin/feedback/invites/:token/delete", requireAdmin, (request, response) => {
  const orderRef = String(request.body.order_reference || "").trim();
  deleteInvite(request.params.token);
  if (orderRef) {
    response.redirect(`/admin/orders/${orderRef}`);
    return;
  }
  response.redirect("/admin/feedback");
});

app.get("/admin/feedback/:id/edit", requireAdmin, (request, response) => {
  const feedback = getFeedback(request.params.id);
  if (!feedback) {
    response.status(404).type("html").send("<p>Review not found.</p><p><a href=\"/admin/feedback\">Back</a></p>");
    return;
  }
  const products = db.prepare("SELECT id, brand, name FROM products ORDER BY name").all();
  response.type("html").send(feedbackFormPage({ mode: "edit", feedback, products, error: "" }));
});

app.post("/admin/feedback/:id/edit", requireAdmin, (request, response) => {
  const updated = updateFeedback(request.params.id, request.body);
  if (updated.error) {
    const feedback = getFeedback(request.params.id);
    const products = db.prepare("SELECT id, brand, name FROM products ORDER BY name").all();
    response.status(400).type("html").send(feedbackFormPage({ mode: "edit", feedback, products, error: updated.error }));
    return;
  }
  response.redirect("/admin/feedback?saved=1");
});

app.post("/admin/feedback/:id/delete", requireAdmin, (request, response) => {
  deleteFeedback(request.params.id);
  response.redirect("/admin/feedback");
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
      stock_2, stock_5, stock_10, stock_15, stock_100,
      listing_5, listing_10, listing_15, listing_100
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
    parsed.listing_5,
    parsed.listing_10,
    parsed.listing_15,
    parsed.listing_100,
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
         stock_2 = ?, stock_5 = ?, stock_10 = ?, stock_15 = ?, stock_100 = ?,
         listing_5 = ?, listing_10 = ?, listing_15 = ?, listing_100 = ?, active = ?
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
    parsed.listing_5,
    parsed.listing_10,
    parsed.listing_15,
    parsed.listing_100,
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

reconcileOrderInventory();
publishCatalogue();

app.listen(port, host, () => {
  console.log(`RAHZAR admin listening on http://${host}:${port}/admin`);
});
