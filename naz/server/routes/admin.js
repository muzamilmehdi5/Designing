"use strict";
/* Protected admin API: dashboard stats, products, images, categories, sales, settings, account. */
const express = require("express");
const multer = require("multer");
const { db } = require("../db");
const auth = require("../auth");
const C = require("../catalog");

const router = express.Router();
router.use(auth.requireAdminApi);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: C.MAX_IMAGE_BYTES, files: C.MAX_IMAGES_PER_PRODUCT, fields: 20 },
});
const uploadMany = (req, res, next) => upload.array("images", C.MAX_IMAGES_PER_PRODUCT)(req, res, (err) => uploadError(err, res, next));
const uploadOne = (req, res, next) => upload.single("image")(req, res, (err) => uploadError(err, res, next));
function uploadError(err, res, next) {
  if (!err) return next();
  const msg = err.code === "LIMIT_FILE_SIZE" ? "Each image must be 5 MB or smaller."
    : err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE" ? `You can upload up to ${C.MAX_IMAGES_PER_PRODUCT} images at a time.`
    : "The upload could not be read.";
  res.status(400).json({ error: msg });
}

const intId = (v) => { const n = Number(v); return Number.isInteger(n) && n > 0 ? n : null; };
const touch = (id) => db.prepare("UPDATE products SET updated_at = datetime('now') WHERE id = ?").run(id);

function productOut(id) {
  const row = C.getProductRow(id);
  if (!row) return null;
  return C.serialize(row, C.imagesFor([id]).get(id), { admin: true });
}

/* ---------- dashboard ---------- */
router.get("/stats", (req, res) => {
  const one = (sql) => db.prepare(sql).get().n;
  const low = Number(C.getSettings().low_stock_threshold || 5);
  const recent = db.prepare(`${C.PRODUCT_SELECT} ORDER BY p.updated_at DESC, p.id DESC LIMIT 6`).all();
  const imgs = C.imagesFor(recent.map((r) => r.id));
  res.json({
    total_products: one("SELECT COUNT(*) n FROM products"),
    active_products: one("SELECT COUNT(*) n FROM products WHERE status = 'active'"),
    draft_products: one("SELECT COUNT(*) n FROM products WHERE status = 'draft'"),
    on_sale: one(`SELECT COUNT(*) n FROM products WHERE sale_enabled = 1 AND price_cents IS NOT NULL
                  AND sale_price_cents IS NOT NULL AND sale_price_cents < price_cents`),
    total_categories: one("SELECT COUNT(*) n FROM categories"),
    out_of_stock: one("SELECT COUNT(*) n FROM products WHERE availability = 'out_of_stock' OR stock_quantity = 0"),
    low_stock: db.prepare("SELECT COUNT(*) n FROM products WHERE stock_quantity > 0 AND stock_quantity <= ?").get(low).n,
    recent: recent.map((r) => C.serialize(r, imgs.get(r.id), { admin: true })),
  });
});

/* ---------- products ---------- */
router.get("/products", (req, res) => {
  const where = [];
  const args = [];
  const q = String(req.query.q || "").trim();
  if (q) { where.push("(p.name LIKE ? OR p.brand LIKE ? OR p.slug LIKE ?)"); args.push(`%${q}%`, `%${q}%`, `%${q}%`); }
  if (["active", "draft"].includes(req.query.status)) { where.push("p.status = ?"); args.push(req.query.status); }
  if (req.query.category === "none") where.push("p.category_id IS NULL");
  else if (intId(req.query.category)) { where.push("p.category_id = ?"); args.push(intId(req.query.category)); }
  if (req.query.sale === "1") where.push("p.sale_enabled = 1 AND p.sale_price_cents < p.price_cents");
  const sort = { name: "p.name COLLATE NOCASE", price: "COALESCE(p.price_cents, -1) DESC", created: "p.created_at DESC" }[req.query.sort] || "p.updated_at DESC";
  const rows = db.prepare(`${C.PRODUCT_SELECT} ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY ${sort}, p.id DESC`).all(...args);
  const imgs = C.imagesFor(rows.map((r) => r.id));
  res.json({ products: rows.map((r) => C.serialize(r, imgs.get(r.id), { admin: true })) });
});

router.get("/products/:id", (req, res) => {
  const p = intId(req.params.id) && productOut(intId(req.params.id));
  if (!p) return res.status(404).json({ error: "Product not found." });
  res.json({ product: p });
});

const INSERT_COLS = ["name", "slug", "brand", "subtitle", "short_description", "description_html", "price_cents",
  "sale_enabled", "sale_price_cents", "category_id", "status", "stock_quantity", "availability", "featured"];

router.post("/products", (req, res) => {
  const data = C.readProductInput(req.body, null);
  data.slug = C.uniqueSlug("products", req.body.slug || data.name);
  const id = db.transaction(() => {
    if (data.featured) db.prepare("UPDATE products SET featured = 0").run();
    return db.prepare(`INSERT INTO products (${INSERT_COLS.join(",")}) VALUES (${INSERT_COLS.map(() => "?").join(",")})`)
      .run(...INSERT_COLS.map((k) => data[k])).lastInsertRowid;
  })();
  res.status(201).json({ product: productOut(Number(id)) });
});

function updateProduct(req, res) {
  const id = intId(req.params.id);
  const existing = id && db.prepare("SELECT * FROM products WHERE id = ?").get(id);
  if (!existing) return res.status(404).json({ error: "Product not found." });
  const data = C.readProductInput(req.body, existing);
  data.slug = req.body.slug !== undefined && String(req.body.slug).trim()
    ? C.uniqueSlug("products", req.body.slug, id)
    : req.body.name !== undefined && req.body.name.trim() !== existing.name && existing.status === "draft"
      ? C.uniqueSlug("products", data.name, id) // drafts follow their name; live URLs stay stable
      : existing.slug;
  db.transaction(() => {
    if (data.featured && !existing.featured) db.prepare("UPDATE products SET featured = 0").run();
    const cols = INSERT_COLS;
    db.prepare(`UPDATE products SET ${cols.map((c) => `${c} = ?`).join(", ")}, updated_at = datetime('now') WHERE id = ?`)
      .run(...cols.map((k) => data[k]), id);
  })();
  res.json({ product: productOut(id) });
}
router.put("/products/:id", updateProduct);
router.patch("/products/:id", updateProduct); // partial: missing fields keep their current values

router.delete("/products/:id", (req, res) => {
  const id = intId(req.params.id);
  const imgs = id ? db.prepare("SELECT path FROM product_images WHERE product_id = ?").all(id) : [];
  const r = id ? db.prepare("DELETE FROM products WHERE id = ?").run(id) : { changes: 0 };
  if (!r.changes) return res.status(404).json({ error: "Product not found." });
  imgs.forEach((i) => C.removeImageFile(i.path));
  res.json({ ok: true });
});

router.post("/products/:id/duplicate", (req, res) => {
  const id = intId(req.params.id);
  const src = id && db.prepare("SELECT * FROM products WHERE id = ?").get(id);
  if (!src) return res.status(404).json({ error: "Product not found." });
  const copy = { ...src, name: `${src.name} (copy)`, status: "draft", featured: 0 };
  copy.slug = C.uniqueSlug("products", copy.name);
  const newId = db.prepare(`INSERT INTO products (${INSERT_COLS.join(",")}) VALUES (${INSERT_COLS.map(() => "?").join(",")})`)
    .run(...INSERT_COLS.map((k) => copy[k])).lastInsertRowid;
  // Images are shared by path only for bundled assets; uploads are not copied (so deleting one never breaks the other).
  db.prepare(`INSERT INTO product_images (product_id, path, alt, position)
    SELECT ?, path, alt, position FROM product_images WHERE product_id = ? AND path LIKE 'assets/%'`).run(newId, id);
  res.status(201).json({ product: productOut(Number(newId)) });
});

/* ---------- images ---------- */
router.post("/products/:id/images", uploadMany, (req, res) => {
  const id = intId(req.params.id);
  const product = id && db.prepare("SELECT id, name, brand FROM products WHERE id = ?").get(id);
  if (!product) return res.status(404).json({ error: "Product not found." });
  const files = req.files || [];
  if (!files.length) return res.status(400).json({ error: "Choose at least one image to upload." });
  const count = db.prepare("SELECT COUNT(*) n FROM product_images WHERE product_id = ?").get(id).n;
  if (count + files.length > C.MAX_IMAGES_PER_PRODUCT) {
    return res.status(400).json({ error: `A product can have up to ${C.MAX_IMAGES_PER_PRODUCT} images.` });
  }
  files.forEach((f) => { if (!C.sniffImage(f.buffer)) throw new C.ValidationError(`"${f.originalname}" is not a JPG, PNG, WebP or GIF image.`); });
  const maxPos = db.prepare("SELECT COALESCE(MAX(position), -1) m FROM product_images WHERE product_id = ?").get(id).m;
  const ins = db.prepare("INSERT INTO product_images (product_id, path, alt, position) VALUES (?, ?, ?, ?)");
  files.forEach((f, i) => ins.run(id, C.storeImage(f), C.altFromName(product, count + i), maxPos + 1 + i));
  touch(id);
  res.status(201).json({ product: productOut(id) });
});

router.put("/images/:id", uploadOne, (req, res) => {
  const id = intId(req.params.id);
  const img = id && db.prepare("SELECT * FROM product_images WHERE id = ?").get(id);
  if (!img) return res.status(404).json({ error: "Image not found." });
  let newPath = img.path;
  if (req.file) newPath = C.storeImage(req.file);
  const alt = req.body.alt !== undefined ? C.str(req.body.alt, 200, "Alt text") : img.alt;
  db.prepare("UPDATE product_images SET path = ?, alt = ? WHERE id = ?").run(newPath, alt, id);
  if (newPath !== img.path) C.removeImageFile(img.path);
  touch(img.product_id);
  res.json({ product: productOut(img.product_id) });
});

router.delete("/images/:id", (req, res) => {
  const id = intId(req.params.id);
  const img = id && db.prepare("SELECT * FROM product_images WHERE id = ?").get(id);
  if (!img) return res.status(404).json({ error: "Image not found." });
  db.prepare("DELETE FROM product_images WHERE id = ?").run(id);
  C.removeImageFile(img.path);
  touch(img.product_id);
  res.json({ product: productOut(img.product_id) });
});

router.put("/products/:id/images/order", (req, res) => {
  const id = intId(req.params.id);
  const ids = Array.isArray(req.body.ids) ? req.body.ids.map(intId) : [];
  const current = id ? db.prepare("SELECT id FROM product_images WHERE product_id = ?").all(id).map((r) => r.id) : [];
  if (!id || ids.length !== current.length || ids.some((x) => !current.includes(x))) {
    return res.status(400).json({ error: "Image order doesn't match this product's images." });
  }
  const upd = db.prepare("UPDATE product_images SET position = ? WHERE id = ?");
  db.transaction(() => ids.forEach((imgId, i) => upd.run(i, imgId)))();
  touch(id);
  res.json({ product: productOut(id) });
});

/* ---------- categories ---------- */
const CATEGORY_SELECT = `SELECT c.*, COUNT(p.id) AS product_count,
  SUM(CASE WHEN p.status = 'active' THEN 1 ELSE 0 END) AS active_count
  FROM categories c LEFT JOIN products p ON p.category_id = c.id`;
function categoryOut(row) {
  if (!row) return null;
  const { image_path, ...rest } = row;
  return { ...rest, active_count: row.active_count || 0, image_url: image_path ? "/" + image_path : null };
}
const getCategory = (id) => categoryOut(db.prepare(`${CATEGORY_SELECT} WHERE c.id = ? GROUP BY c.id`).get(id));

router.get("/categories", (req, res) => {
  res.json({ categories: db.prepare(`${CATEGORY_SELECT} GROUP BY c.id ORDER BY c.name COLLATE NOCASE`).all().map(categoryOut) });
});

router.get("/categories/:id", (req, res) => {
  const id = intId(req.params.id);
  const category = id && getCategory(id);
  if (!category) return res.status(404).json({ error: "Category not found." });
  const rows = db.prepare(`${C.PRODUCT_SELECT} WHERE p.category_id = ? ORDER BY p.name COLLATE NOCASE`).all(id);
  const imgs = C.imagesFor(rows.map((r) => r.id));
  res.json({ category, products: rows.map((r) => C.serialize(r, imgs.get(r.id), { admin: true })) });
});

function readCategory(body, existing) {
  const status = body.status === undefined && existing ? existing.status : body.status || "active";
  if (!["active", "draft"].includes(status)) throw new C.ValidationError("Status must be Active or Draft.", "status");
  return {
    name: C.str(body.name, 60, "Category name", { required: true }),
    description: C.str(body.description, 300, "Description"),
    status,
  };
}
function nameTaken(name, exceptId) {
  return db.prepare("SELECT 1 FROM categories WHERE name = ? COLLATE NOCASE AND id IS NOT ?").get(name, exceptId ?? null);
}

router.post("/categories", (req, res) => {
  const c = readCategory(req.body);
  if (nameTaken(c.name)) return res.status(400).json({ error: "A category with this name already exists.", field: "name" });
  const id = db.prepare("INSERT INTO categories (name, slug, description, status, updated_at) VALUES (?, ?, ?, ?, datetime('now'))")
    .run(c.name, C.uniqueSlug("categories", c.name), c.description, c.status).lastInsertRowid;
  res.status(201).json({ category: getCategory(Number(id)) });
});

router.put("/categories/:id", (req, res) => {
  const id = intId(req.params.id);
  const existing = id && db.prepare("SELECT * FROM categories WHERE id = ?").get(id);
  if (!existing) return res.status(404).json({ error: "Category not found." });
  const c = readCategory(req.body, existing);
  if (nameTaken(c.name, id)) return res.status(400).json({ error: "A category with this name already exists.", field: "name" });
  db.prepare("UPDATE categories SET name = ?, slug = ?, description = ?, status = ?, updated_at = datetime('now') WHERE id = ?")
    .run(c.name, C.uniqueSlug("categories", c.name, id), c.description, c.status, id);
  res.json({ category: getCategory(id) });
});

router.put("/categories/:id/image", uploadOne, (req, res) => {
  const id = intId(req.params.id);
  const existing = id && db.prepare("SELECT * FROM categories WHERE id = ?").get(id);
  if (!existing) return res.status(404).json({ error: "Category not found." });
  if (!req.file) return res.status(400).json({ error: "Choose an image to upload." });
  const newPath = C.storeImage(req.file, "categories");
  db.prepare("UPDATE categories SET image_path = ?, updated_at = datetime('now') WHERE id = ?").run(newPath, id);
  C.removeImageFile(existing.image_path);
  res.json({ category: getCategory(id) });
});

router.delete("/categories/:id/image", (req, res) => {
  const id = intId(req.params.id);
  const existing = id && db.prepare("SELECT * FROM categories WHERE id = ?").get(id);
  if (!existing) return res.status(404).json({ error: "Category not found." });
  db.prepare("UPDATE categories SET image_path = NULL, updated_at = datetime('now') WHERE id = ?").run(id);
  C.removeImageFile(existing.image_path);
  res.json({ category: getCategory(id) });
});

router.delete("/categories/:id", (req, res) => {
  const id = intId(req.params.id);
  const existing = id && db.prepare("SELECT image_path FROM categories WHERE id = ?").get(id);
  if (!existing) return res.status(404).json({ error: "Category not found." });
  db.prepare("DELETE FROM categories WHERE id = ?").run(id); // products become uncategorised
  C.removeImageFile(existing.image_path);
  res.json({ ok: true });
});

/* ---------- settings & account ---------- */
router.get("/settings", (req, res) => res.json({ settings: C.getSettings(), admin: { email: req.admin.email } }));

router.put("/settings", (req, res) => {
  const store_name = C.str(req.body.store_name, 60, "Store name", { required: true });
  const currency = C.str(req.body.currency, 3, "Currency", { required: true }).toUpperCase();
  try { new Intl.NumberFormat("en", { style: "currency", currency }); } catch (e) {
    return res.status(400).json({ error: "Enter a valid 3-letter currency code, e.g. PKR, USD or GBP.", field: "currency" });
  }
  if (!/^[A-Z]{3}$/.test(currency)) return res.status(400).json({ error: "Enter a valid 3-letter currency code.", field: "currency" });
  const low = Number(req.body.low_stock_threshold);
  if (!Number.isInteger(low) || low < 0 || low > 100000) {
    return res.status(400).json({ error: "Low stock alert must be a whole number.", field: "low_stock_threshold" });
  }
  const up = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value");
  db.transaction(() => { up.run("store_name", store_name); up.run("currency", currency); up.run("low_stock_threshold", String(low)); })();
  res.json({ settings: C.getSettings() });
});

router.put("/account", (req, res) => {
  const admin = db.prepare("SELECT * FROM admins WHERE id = ?").get(req.admin.id);
  if (!auth.verifyPassword(String(req.body.current_password || ""), admin.password_hash)) {
    return res.status(400).json({ error: "Your current password is incorrect.", field: "current_password" });
  }
  const email = String(req.body.email || admin.email).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "Enter a valid email address.", field: "email" });
  if (db.prepare("SELECT 1 FROM admins WHERE email = ? AND id != ?").get(email, admin.id)) {
    return res.status(400).json({ error: "Another admin already uses this email.", field: "email" });
  }
  let hash = admin.password_hash;
  if (req.body.new_password) {
    const problem = auth.validatePassword(String(req.body.new_password));
    if (problem) return res.status(400).json({ error: problem, field: "new_password" });
    hash = auth.hashPassword(String(req.body.new_password));
  }
  db.transaction(() => {
    db.prepare("UPDATE admins SET email = ?, password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(email, hash, admin.id);
    // A password change signs out every other device.
    if (hash !== admin.password_hash) db.prepare("DELETE FROM sessions WHERE admin_id = ? AND token_hash != ?").run(admin.id, req.admin.tokenHash);
  })();
  res.json({ ok: true, admin: { email } });
});

module.exports = router;
