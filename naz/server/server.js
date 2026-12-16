"use strict";
/*
 * NAZ store server.
 *   /                 public storefront (existing static pages)
 *   /api/store/*      public catalogue API used by the storefront
 *   /admin/*          admin panel (login + protected app)
 *   /api/auth/*       sign in / out / password reset
 *   /api/admin/*      protected admin API
 */
const path = require("path");
const express = require("express");
const { db, ROOT } = require("./db");
const auth = require("./auth");
const { UPLOAD_DIR, ValidationError } = require("./catalog");

const app = express();
app.disable("x-powered-by");
if (process.env.TRUST_PROXY) app.set("trust proxy", process.env.TRUST_PROXY === "1" ? 1 : process.env.TRUST_PROXY);

app.use((req, res, next) => {
  res.set({ "X-Content-Type-Options": "nosniff", "Referrer-Policy": "same-origin", "X-Frame-Options": "SAMEORIGIN" });
  next();
});

/* ---------- public storefront (only these files are served from the project root) ---------- */
const STATIC_OPTS = { fallthrough: false, index: false, dotfiles: "deny" };
app.use("/assets", express.static(path.join(ROOT, "assets"), STATIC_OPTS));
app.use("/uploads", express.static(UPLOAD_DIR, { ...STATIC_OPTS, maxAge: "30d", immutable: true }));
const PAGES = { "/": "index.html", "/index.html": "index.html", "/product.html": "product.html", "/styles.css": "styles.css", "/script.js": "script.js" };
Object.entries(PAGES).forEach(([route, file]) => {
  app.get(route, (req, res) => res.sendFile(path.join(ROOT, file), { headers: { "Cache-Control": "no-cache" } }));
});

/* ---------- admin pages ---------- */
const ADMIN_DIR = path.join(ROOT, "admin");
const adminHeaders = (res) => res.set({
  "Cache-Control": "no-store",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": [
    "default-src 'self'", "img-src 'self' blob: data:", "style-src 'self' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com", "script-src 'self'", "connect-src 'self'",
    "frame-ancestors 'none'", "base-uri 'none'", "form-action 'self'", "object-src 'none'",
  ].join("; "),
});
app.use("/admin/static", (req, res, next) => { adminHeaders(res); next(); }, express.static(path.join(ADMIN_DIR, "static"), STATIC_OPTS));
const sendAdmin = (file) => (req, res) => { adminHeaders(res); res.sendFile(path.join(ADMIN_DIR, file)); };
const redirectIfSignedIn = (req, res, next) => (auth.getSessionAdmin(req) ? res.redirect(302, "/admin") : next());
app.get("/admin/login", redirectIfSignedIn, sendAdmin("login.html"));
app.get("/admin/forgot-password", sendAdmin("forgot.html"));
app.get("/admin/reset-password", sendAdmin("reset.html"));
app.get(["/admin", "/admin/"], auth.requireAdminPage, sendAdmin("app.html"));

/* ---------- APIs ---------- */
app.use("/api", express.json({ limit: "200kb" }));
app.use("/api/store", require("./routes/store"));
app.use("/api/auth", auth.sameOrigin, require("./routes/auth"));
app.use("/api/admin", auth.sameOrigin, require("./routes/admin"));
app.use("/api", (req, res) => res.status(404).json({ error: "Not found." }));

/* ---------- errors ---------- */
app.use((req, res) => res.status(404).type("text").send("Not found"));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof ValidationError) return res.status(400).json({ error: err.message, field: err.field });
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "The request could not be read." });
  if (err.type === "entity.too.large") return res.status(413).json({ error: "The request is too large." });
  if (err.status === 404 || err.statusCode === 404) return res.status(404).type("text").send("Not found");
  if (err.code === "SQLITE_CONSTRAINT_UNIQUE") return res.status(400).json({ error: "That value is already in use." });
  console.error(err);
  res.status(500).json({ error: "Something went wrong. Please try again." });
});

const PORT = Number(process.env.PORT || 3000);
if (require.main === module) {
  app.listen(PORT, () => {
    const admins = db.prepare("SELECT COUNT(*) n FROM admins").get().n;
    console.log(`NAZ store running on http://localhost:${PORT}  (admin: /admin)`);
    if (!admins) console.log("No admin account yet. Create one with:  npm run create-admin");
  });
}

module.exports = app;
