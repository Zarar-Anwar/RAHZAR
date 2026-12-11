import { db } from "./db.js";

const SIZES = ["2ml", "5ml", "10ml", "15ml"];

function priceForProduct(product, size) {
  const map = { "2ml": "price_2", "5ml": "price_5", "10ml": "price_10", "15ml": "price_15" };
  return product[map[size]] ?? 0;
}

export function parseManualOrderBody(body) {
  const products = db.prepare("SELECT * FROM products ORDER BY name").all();
  const byId = new Map(products.map((product) => [product.id, product]));

  const customerId = String(body.customer_id || "").trim();
  let customer = {
    fullName: String(body.full_name || "").trim(),
    mobile: String(body.mobile || "").trim(),
    whatsapp: String(body.whatsapp || "").trim(),
    address: String(body.address || "").trim(),
    city: String(body.city || "").trim(),
    notes: String(body.notes || "").trim(),
  };

  if (customerId) {
    const saved = db.prepare("SELECT * FROM customers WHERE id = ?").get(Number(customerId));
    if (saved) {
      customer = {
        fullName: saved.full_name,
        mobile: saved.mobile,
        whatsapp: saved.whatsapp || saved.mobile,
        address: saved.address,
        city: saved.city,
        notes: saved.notes || customer.notes,
      };
    }
  }

  const items = [];
  for (let index = 0; index < 8; index += 1) {
    const quantity = Math.floor(Number(body[`line_${index}_qty`]));
    if (!Number.isFinite(quantity) || quantity < 1) continue;

    const size = String(body[`line_${index}_size`] || "");
    if (!SIZES.includes(size)) continue;

    const productId = String(body[`line_${index}_product`] || "");
    if (productId === "custom") {
      const name = String(body[`line_${index}_name`] || "").trim();
      const brand = String(body[`line_${index}_brand`] || "").trim();
      const unitPrice = Math.round(Number(body[`line_${index}_price`]));
      if (!name || unitPrice < 0) continue;
      items.push({
        productId: "custom",
        slug: "custom",
        name,
        brand,
        size,
        quantity,
        unitPrice,
      });
      continue;
    }

    const product = byId.get(productId);
    if (!product) continue;
    items.push({
      productId: product.id,
      slug: product.id,
      name: product.name,
      brand: product.brand,
      size,
      quantity,
      unitPrice: priceForProduct(product, size),
    });
  }

  return {
    customer,
    items,
    status: String(body.status || "awaiting_payment"),
    deliveryCharge: Number(body.delivery ?? body.delivery_charge),
    adminNote: String(body.admin_note || ""),
  };
}