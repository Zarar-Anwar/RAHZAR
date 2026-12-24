# Where RAHZAR stores live data

## Source of truth (never commit to git)

| What | Location |
|------|-----------|
| Perfume prices, stock, active flag | `Backend/data/rahzar.db` → `products` table |
| Orders, customers | same database |
| One-time review links + customer reviews | `feedback_invites`, `product_feedback` |
| Shop settings (delivery, bank, WhatsApp, maintenance, image mode, etc.) | same database → `shop_settings` key `business` |

The database file is listed in `.gitignore`. **Deploy does not delete it.**

Optional: set `RAHZAR_DB_PATH` in `Backend/.env` to keep the database outside the git tree (e.g. `/var/lib/rahzar/rahzar.db`).

## Files in git (templates / build input)

- `Frontend/config/business.json` — defaults for local dev; on the server it is **regenerated from SQLite** before each deploy build.
- `Frontend/data/rahzar-products.json` — same; admin saves and deploy export copy **from SQLite**.

## After you push new code (server)

```bash
sudo bash deploy.sh
```

Deploy runs `scripts/export-runtime-from-db.js` so pulled JSON in git cannot wipe live prices or settings.

## Do not run on production unless you mean it

`npm run sync-catalog` — copies **JSON → SQLite** and can reset live prices to whatever is in git.

## Backup

Back up `Backend/data/rahzar.db` regularly (download or snapshot on the VPS).

## Email (Gmail)

- **Secrets** live only in `Backend/.env` (gitignored): `GMAIL_USER`, `GMAIL_APP_PASSWORD` (Google App Password).
- **Recipient addresses** are set in admin **Website → Email alerts** (`orderNotificationEmail`, `adminOtpEmail`) and stored in SQLite.
- Admin sign-in: password, then 6-digit OTP emailed to `adminOtpEmail`.
- Each new website or manual order sends a notification to `orderNotificationEmail`.