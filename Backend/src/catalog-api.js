export function buildCatalogPayload(db) {
  const rows = db.prepare("SELECT * FROM products WHERE active = 1 ORDER BY name").all();
  return {
    updatedAt: new Date().toISOString(),
    products: rows.map((row) => ({
      id: row.id,
      sizes: {
        "2ml": row.price_2,
        "5ml": row.price_5,
        "10ml": row.price_10,
        "15ml": row.price_15,
      },
    })),
  };
}