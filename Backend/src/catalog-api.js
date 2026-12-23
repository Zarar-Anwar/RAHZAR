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
    })),
  };
}