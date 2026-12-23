/**
 * Restore git-tracked JSON from SQLite before a frontend build or after git pull.
 * Prevents deploy from wiping live prices, delivery rules, and shop toggles.
 *
 *   ORDER_API_URL=https://rahzarperfumes.pk node scripts/export-runtime-from-db.js
 */
import { exportRuntimeFromDatabase } from "../src/website-files.js";

const orderApiUrl = process.env.ORDER_API_URL || "";
exportRuntimeFromDatabase({ orderApiUrl });
console.log(
  orderApiUrl
    ? `Exported shop settings and catalogue from SQLite (order API: ${orderApiUrl}).`
    : "Exported shop settings and catalogue from SQLite.",
);