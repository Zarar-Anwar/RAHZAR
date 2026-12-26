import { loadPaidUnitsSoldByProductSize } from "./sold-units.js";
import { DECANT_ML, priceKey } from "./sizes.js";
import {
  getDeliveryCharge,
  getFreeDeliveryMinSubtotal,
  getFreeDeliveryReturningCustomers,
  getUseOriginalProductImages,
  readBusiness,
} from "./website-files.js";

export function buildCatalogPayload(db) {
  const rows = db.prepare("SELECT * FROM products WHERE active = 1 ORDER BY name").all();
  const { byProduct, byProductSize } = loadPaidUnitsSoldByProductSize();
  const business = readBusiness();
  return {
    updatedAt: new Date().toISOString(),
    deliveryCharge: getDeliveryCharge(),
    freeDeliveryMinSubtotal: getFreeDeliveryMinSubtotal(),
    shop: {
      showMaintenanceBanner: business.showMaintenanceBanner !== false,
      maintenanceNotice: String(business.maintenanceNotice || ""),
      acceptingOrders: business.acceptingOrders === true,
      freeDeliveryReturningCustomers: getFreeDeliveryReturningCustomers(),
      useOriginalProductImages: getUseOriginalProductImages(),
    },
    products: rows.map((row) => ({
      id: row.id,
      sizes: Object.fromEntries(DECANT_ML.map((ml) => [`${ml}ml`, row[priceKey(ml)]])),
      stock: Object.fromEntries(
        DECANT_ML.map((ml) => [`${ml}ml`, Math.max(0, Math.round(Number(row[`stock_${ml}`]) || 0))]),
      ),
      stockListed: Object.fromEntries(
        DECANT_ML.map((ml) => {
          const size = `${ml}ml`;
          const remaining = Math.max(0, Math.round(Number(row[`stock_${ml}`]) || 0));
          const sold = byProductSize.get(`${row.id}\0${size}`) ?? 0;
          return [size, remaining + sold];
        }),
      ),
      unitsSold: byProduct.get(row.id) ?? 0,
    })),
  };
}