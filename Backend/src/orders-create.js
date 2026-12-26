import { calculateOrderDelivery } from "./order-delivery.js";
import { db } from "./db.js";
import { commitOrderInventory, releaseOrderInventory } from "./order-inventory.js";
import { statusDeductsStock } from "./order-status.js";
import { orderLinesFromDb, validateStockForLines } from "./stock.js";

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
  const customerFields = parseCustomerFields(customer);
  if (customerFields.error) return customerFields;
  const { name, mobile, whatsapp, address, city, notes } = customerFields;

  const nextStatus = ALLOWED_STATUS.has(status) ? status : "awaiting_payment";
  const built = buildOrderLines(items);
  if (built.error) return built;
  const { lines, subtotal } = built;
  const delivery = resolveDeliveryAmount({
    subtotal,
    mobile,
    whatsapp,
    deliveryOverride,
    deliveryCharge,
    freeDeliveryMinSubtotal,
    freeDeliveryReturningCustomers,
  });
  const total = subtotal + delivery;
  const createdAt = new Date().toISOString();
  const reference = makeReference();

  const insertOrder = db.prepare(`
    INSERT INTO orders (
      reference, created_at, status, full_name, mobile, whatsapp, address, city, notes,
      admin_note, subtotal, delivery, total, inventory_applied
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
  `);
  const insertItem = db.prepare(`
    INSERT INTO order_items (
      order_id, product_id, slug, name, brand, size, quantity, unit_price, line_total
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  if (nextStatus !== "cancelled") {
    const stockCheck = validateStockForLines(lines);
    if (stockCheck.error) return stockCheck;
  }

  let orderId;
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
    orderId = result.lastInsertRowid;
    for (const line of lines) {
      insertItem.run(
        orderId,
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
    if (statusDeductsStock(nextStatus)) {
      const inv = commitOrderInventory(orderId);
      if (inv.error) {
        db.exec("ROLLBACK");
        return inv;
      }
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

function buildOrderLines(items) {
  if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
    return { error: "Add at least one decant line." };
  }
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
  return { lines, subtotal };
}

function parseCustomerFields(customer) {
  const name = String(customer.fullName || customer.full_name || "").trim();
  const mobile = String(customer.mobile || "").trim();
  const whatsapp = String(customer.whatsapp || mobile).trim();
  const address = String(customer.address || "").trim();
  const city = String(customer.city || "").trim();
  const notes = String(customer.notes || "").trim();
  if (name.length < 3 || mobile.replace(/\D/g, "").length < 10 || address.length < 8 || city.length < 2) {
    return { error: "Customer name, mobile, address, and city are required." };
  }
  return { name, mobile, whatsapp, address, city, notes };
}

function resolveDeliveryAmount({
  subtotal,
  mobile,
  whatsapp,
  deliveryOverride,
  deliveryCharge,
  freeDeliveryMinSubtotal,
  freeDeliveryReturningCustomers,
}) {
  if (deliveryOverride !== undefined && deliveryOverride !== null && deliveryOverride !== "") {
    return Math.max(0, Math.round(Number(deliveryOverride) || 0));
  }
  return calculateOrderDelivery({
    subtotal,
    mobile,
    whatsapp,
    charge: deliveryCharge,
    freeAbove: freeDeliveryMinSubtotal,
    freeReturningEnabled: freeDeliveryReturningCustomers,
    db,
  }).delivery;
}

export function updateOrderRecord(
  reference,
  {
    customer,
    items,
    status = "awaiting_payment",
    deliveryCharge,
    freeDeliveryMinSubtotal = 0,
    freeDeliveryReturningCustomers = false,
    deliveryOverride,
    adminNote,
  },
) {
  const order = db.prepare("SELECT * FROM orders WHERE reference = ?").get(reference);
  if (!order) return { error: "That order was not found." };

  const customerFields = parseCustomerFields(customer);
  if (customerFields.error) return customerFields;
  const built = buildOrderLines(items);
  if (built.error) return built;

  const { name, mobile, whatsapp, address, city, notes } = customerFields;
  const { lines, subtotal } = built;
  const nextStatus = ALLOWED_STATUS.has(status) ? status : order.status;
  const delivery = resolveDeliveryAmount({
    subtotal,
    mobile,
    whatsapp,
    deliveryOverride,
    deliveryCharge,
    freeDeliveryMinSubtotal,
    freeDeliveryReturningCustomers,
  });
  const total = subtotal + delivery;

  const updateOrder = db.prepare(`
    UPDATE orders
    SET status = ?, full_name = ?, mobile = ?, whatsapp = ?, address = ?, city = ?, notes = ?,
        admin_note = ?, subtotal = ?, delivery = ?, total = ?
    WHERE id = ?
  `);
  const deleteItems = db.prepare("DELETE FROM order_items WHERE order_id = ?");
  const insertItem = db.prepare(`
    INSERT INTO order_items (
      order_id, product_id, slug, name, brand, size, quantity, unit_price, line_total
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const willApply = statusDeductsStock(nextStatus);
  const wasApplied = Boolean(order.inventory_applied);

  db.exec("BEGIN");
  try {
    if (wasApplied) {
      releaseOrderInventory(order.id);
    }
    if (nextStatus !== "cancelled") {
      const stockCheck = validateStockForLines(lines, { excludeOrderId: order.id });
      if (stockCheck.error) {
        db.exec("ROLLBACK");
        return stockCheck;
      }
    }
    updateOrder.run(
      nextStatus,
      name,
      mobile,
      whatsapp,
      address,
      city,
      notes,
      String(adminNote ?? order.admin_note ?? "").slice(0, 2000),
      subtotal,
      delivery,
      total,
      order.id,
    );
    deleteItems.run(order.id);
    for (const line of lines) {
      insertItem.run(
        order.id,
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
    if (willApply) {
      const inv = commitOrderInventory(order.id);
      if (inv.error) {
        db.exec("ROLLBACK");
        return inv;
      }
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    console.error(error);
    return { error: "The order could not be updated." };
  }

  upsertCustomerFromOrder({ full_name: name, mobile, whatsapp, address, city, notes });
  return { reference, subtotal, delivery, total, status: nextStatus };
}

export function deleteOrderRecord(reference) {
  const order = db.prepare("SELECT id, inventory_applied FROM orders WHERE reference = ?").get(reference);
  if (!order) return { error: "That order was not found." };
  if (order.inventory_applied) {
    releaseOrderInventory(order.id);
  }
  db.prepare("DELETE FROM orders WHERE id = ?").run(order.id);
  return { ok: true };
}

export function setOrderStatus(reference, nextStatus) {
  const order = db.prepare("SELECT id, status, inventory_applied FROM orders WHERE reference = ?").get(reference);
  if (!order) return { error: "That order was not found." };
  const allowed = ALLOWED_STATUS.has(nextStatus) ? nextStatus : order.status;
  const wasApplied = Boolean(order.inventory_applied);
  const willApply = statusDeductsStock(allowed);

  if (!wasApplied && willApply) {
    const lines = orderLinesFromDb(order.id);
    const stockCheck = validateStockForLines(lines, { excludeOrderId: order.id });
    if (stockCheck.error) return stockCheck;
  }

  db.exec("BEGIN");
  try {
    db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(allowed, order.id);
    if (wasApplied && !willApply) {
      releaseOrderInventory(order.id);
    } else if (!wasApplied && willApply) {
      const inv = commitOrderInventory(order.id);
      if (inv.error) {
        db.exec("ROLLBACK");
        return inv;
      }
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    console.error(error);
    return { error: "Could not update order status." };
  }

  return { ok: true, status: allowed };
}

export function updateCustomerRecord(id, input) {
  const customerId = Number(id);
  if (!Number.isFinite(customerId)) return { error: "Invalid customer." };
  const existing = db.prepare("SELECT * FROM customers WHERE id = ?").get(customerId);
  if (!existing) return { error: "That customer was not found." };

  const full_name = String(input.full_name || "").trim();
  const mobile = String(input.mobile || "").trim();
  const whatsapp = String(input.whatsapp || mobile).trim();
  const address = String(input.address || "").trim();
  const city = String(input.city || "").trim();
  const notes = String(input.notes || "").trim();

  if (full_name.length < 2 || mobile.replace(/\D/g, "").length < 10) {
    return { error: "Name and mobile are required." };
  }

  try {
    db.prepare(
      `UPDATE customers
       SET full_name = ?, mobile = ?, whatsapp = ?, address = ?, city = ?, notes = ?
       WHERE id = ?`,
    ).run(full_name, mobile, whatsapp, address, city, notes, customerId);
  } catch (error) {
    if (String(error).includes("UNIQUE")) {
      return { error: "Another customer already uses that mobile number." };
    }
    throw error;
  }
  return { ok: true, id: customerId };
}

export function deleteCustomerRecord(id) {
  const customerId = Number(id);
  if (!Number.isFinite(customerId)) return { error: "Invalid customer." };
  const result = db.prepare("DELETE FROM customers WHERE id = ?").run(customerId);
  if (result.changes === 0) return { error: "That customer was not found." };
  return { ok: true };
}

export function getDeskCustomer(id) {
  const customerId = Number(id);
  if (!Number.isFinite(customerId)) return null;
  return db.prepare("SELECT * FROM customers WHERE id = ?").get(customerId);
}

export function upsertCustomerFromOrder(customer) {
  const mobile = String(customer.mobile || "").trim();
  if (!mobile) return;
  const existing = db.prepare("SELECT id FROM customers WHERE mobile = ?").get(mobile);
  if (existing) {
    db.prepare(
      `UPDATE customers
       SET full_name = ?, whatsapp = ?, address = ?, city = ?, notes = ?
       WHERE id = ?`,
    ).run(
      String(customer.full_name || customer.fullName || "").trim(),
      String(customer.whatsapp || mobile).trim(),
      String(customer.address || "").trim(),
      String(customer.city || "").trim(),
      String(customer.notes || "").trim(),
      existing.id,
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
      `SELECT full_name, mobile, whatsapp, city, MAX(created_at) AS last_order,
              COUNT(*) AS orders
       FROM orders
       GROUP BY mobile
       ORDER BY last_order DESC`,
    )
    .all();

  const map = new Map();
  for (const row of manual) {
    map.set(row.mobile, {
      ...row,
      desk: true,
      customer_id: row.id,
      orders: 0,
      last_order: row.created_at,
    });
  }
  for (const row of fromOrders) {
    if (map.has(row.mobile)) {
      const merged = map.get(row.mobile);
      merged.orders = row.orders;
      merged.last_order = row.last_order;
    } else {
      map.set(row.mobile, { ...row, desk: false, customer_id: null });
    }
  }
  return [...map.values()].sort((a, b) => String(b.last_order).localeCompare(String(a.last_order)));
}