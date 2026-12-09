# RAHZAR

Luxury storefront for original perfume decants. The site is a static Next.js frontend: catalogue, cart, and manual bank-transfer checkout. There is no payment gateway, database, or admin dashboard yet.

## Edit before launch

- `data/products.ts` — perfume names, descriptions, images, and PKR prices for 2ml, 5ml, 10ml, and 15ml. The current six entries are samples with prices set to 0.
- `config/business.json` — WhatsApp number, bank account, and social links.
- `config/site.ts` — delivery charge, logo path, and catalogue filters.
- `public/logo/` — add the logo file, then set `logo` in the config. Until then the wordmark is set in type.

Delivery is PKR 400 per order.

## Scripts

```bash
npm run dev
npm run build
```

`npm run build` writes a static site to `out/`.
