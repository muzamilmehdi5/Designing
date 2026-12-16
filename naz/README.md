# NAZ store + Admin Panel

The NAZ storefront (`index.html`, `product.html`) now runs on a small Node.js server.
Products, prices, sales, images and descriptions live in a SQLite database and are
managed from the admin panel at **`/admin`**. Changes appear on the store on the next page load.

## Run it

```bash
cd naz
npm install
npm run create-admin      # asks for an email and password (min 10 chars, letters + numbers)
npm start                 # http://localhost:3000  ·  admin: http://localhost:3000/admin
```

On first start the database is created in `data/naz.db` with the product the site already sells
(Karibbean Flavours Mango Anchar, its images and descriptions). Its price is empty, so the store
keeps showing "Price to be announced" until you set one in the admin panel.

## What the admin panel does

| Area | What you can do |
|---|---|
| Dashboard | Total / active / on-sale products, categories, stock alerts, recent products, quick actions |
| Products | Add, edit, duplicate, delete; name, brand, subtitle, short + formatted detailed description; price; category; Active / Draft; featured on home page; stock quantity and availability |
| Images | Upload several images from your computer, preview before saving, reorder, choose the main image, replace or remove |
| Sales & Discounts | Turn a sale on/off, set original and sale price (or a %), discount % is calculated, remove discounts. The store shows the struck-through price and a "30% OFF" badge |
| Categories | Add, rename, delete (products become uncategorised) |
| Settings | Store name, currency code, low-stock alert level, admin email and password |

How the store uses the data:
- **Active** products show on the store; **Draft** products are hidden.
- The **featured** product is the signature product on the home page; other active products appear in a "More From Our Kitchen" grid and each has its own page at `product.html?p=<slug>`.
- When stock is tracked and reaches 0, or availability is "Out of stock", the buy buttons are disabled.

## Security

- Passwords hashed with scrypt; there is no default account.
- Sessions are server-side, in an HttpOnly, `SameSite=Strict` cookie (12 hours, or 30 days with "Remember me").
- Every `/admin` page and `/api/admin` route requires a signed-in admin.
- Sign-in is rate-limited per IP and per email.
- State-changing requests must come from the admin pages (custom header plus Origin check).
- Strict Content-Security-Policy on admin pages.
- Uploads: checked by file content (JPG, PNG, WebP, GIF only), max 5 MB each, saved under random names in `uploads/products/`.
- Descriptions are sanitised on the server, so only basic formatting (bold, italic, underline, headings, lists, quotes, links) is kept.

## Environment variables (optional)

| Variable | Purpose |
|---|---|
| `PORT` | Port (default 3000) |
| `COOKIE_SECURE=1` | Mark the session cookie Secure (set this in production behind HTTPS) |
| `TRUST_PROXY=1` | Set when running behind a reverse proxy (Nginx, a load balancer) so sign-in limits see real IPs |
| `APP_URL` | Public URL used in password-reset links, e.g. `https://naz.example.com` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Send "Forgot password" emails. Without SMTP, the reset link is printed in the server log |
| `NAZ_DATA_DIR`, `NAZ_UPLOAD_DIR` | Store the database / uploads somewhere else (e.g. a mounted volume) |

Locked out with no email set up? Run `npm run reset-password` on the server.

## Backups

Back up `data/` (the database) and `uploads/` (product images). Both are git-ignored.
