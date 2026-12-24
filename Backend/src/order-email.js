import { db } from "./db.js";
import { queueNewOrderEmail } from "./mail.js";

export function notifyOrderPlaced(reference, adminBaseUrl = "") {
  const order = db.prepare("SELECT * FROM orders WHERE reference = ?").get(reference);
  if (!order) return;
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);
  queueNewOrderEmail(
    {
      reference: order.reference,
      customerName: order.full_name,
      mobile: order.mobile,
      whatsapp: order.whatsapp,
      city: order.city,
      address: order.address,
      notes: order.notes,
      subtotal: order.subtotal,
      delivery: order.delivery,
      total: order.total,
      items: items.map((line) => ({
        brand: line.brand,
        name: line.name,
        size: line.size,
        quantity: line.quantity,
        lineTotal: line.line_total,
      })),
    },
    adminBaseUrl,
  );
}