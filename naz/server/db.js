"use strict";
/*
 * SQLite database for the NAZ store.
 * One file (data/naz.db) holds admins, sessions, categories, products,
 * product images and store settings. Schema is created on first start.
 */
const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");

const ROOT = path.join(__dirname, "..");
const DATA_DIR = process.env.NAZ_DATA_DIR || path.join(ROOT, "data");
fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(path.join(DATA_DIR, "naz.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
CREATE TABLE IF NOT EXISTS admins (
  id            INTEGER PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  admin_id   INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS password_resets (
  token_hash TEXT PRIMARY KEY,
  admin_id   INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  used       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS categories (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE COLLATE NOCASE,
  slug        TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS products (
  id                INTEGER PRIMARY KEY,
  name              TEXT NOT NULL,
  slug              TEXT NOT NULL UNIQUE,
  brand             TEXT NOT NULL DEFAULT '',
  subtitle          TEXT NOT NULL DEFAULT '',
  short_description TEXT NOT NULL DEFAULT '',
  description_html  TEXT NOT NULL DEFAULT '',
  price_cents       INTEGER,                 -- NULL = price not set yet
  sale_enabled      INTEGER NOT NULL DEFAULT 0,
  sale_price_cents  INTEGER,
  category_id       INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  status            TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('active','draft')),
  stock_quantity    INTEGER,                 -- NULL = stock not tracked
  availability      TEXT NOT NULL DEFAULT 'in_stock' CHECK (availability IN ('in_stock','out_of_stock')),
  featured          INTEGER NOT NULL DEFAULT 0,
  created_at        TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at        TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS product_images (
  id         INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  path       TEXT NOT NULL,
  alt        TEXT NOT NULL DEFAULT '',
  position   INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_images_product ON product_images(product_id, position);

CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`);

/* Migrations for databases created by earlier versions. */
const catCols = db.prepare("PRAGMA table_info(categories)").all().map((c) => c.name);
if (!catCols.includes("status")) db.exec("ALTER TABLE categories ADD COLUMN status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','draft'))");
if (!catCols.includes("image_path")) db.exec("ALTER TABLE categories ADD COLUMN image_path TEXT");
if (!catCols.includes("updated_at")) db.exec("ALTER TABLE categories ADD COLUMN updated_at TEXT");

const DEFAULT_SETTINGS ={ store_name: "NAZ", currency: "PKR", low_stock_threshold: "5" };
const insSetting = db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)");
for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) insSetting.run(k, v);

/*
 * First run only: move the product that the storefront already sells into the
 * database, so the admin panel starts from the real catalogue (not dummy data).
 * Content is copied from the existing product page. Its price stays unset,
 * exactly as on the live site ("Price to be announced"), until it is set in admin.
 */
const seeded = db.prepare("SELECT value FROM settings WHERE key = 'catalog_seeded'").get();
if (!seeded) {
  db.transaction(() => {
    const cat = db.prepare("INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)")
      .run("Pickles", "pickles", "Traditional anchar and pickles.");
    const p = db.prepare(`INSERT INTO products
      (name, slug, brand, subtitle, short_description, description_html, category_id, status, featured)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'active', 1)`).run(
      "Mango Anchar",
      "mango-anchar",
      "Karibbean Flavours",
      "Traditional Pickled Mangoes",
      "Experience the rich, bold and tangy taste of mangoes blended with aromatic spices. A flavourful addition to your everyday meals.",
      "<p>Karibbean Flavours Mango Anchar brings together the distinctive taste of pickled mangoes and spices. Whether served with a traditional meal or a quick snack, it adds a memorable flavour to every bite.</p>",
      cat.lastInsertRowid
    );
    const img = db.prepare("INSERT INTO product_images (product_id, path, alt, position) VALUES (?, ?, ?, ?)");
    [
      ["assets/mango-anchar-jar.webp", "Karibbean Flavours Mango Anchar jar — Pickled Mangoes"],
      ["assets/hero-sunlit.webp", "Mango Anchar jar with a wooden bowl of pickled mango and fresh green mangoes"],
      ["assets/serve-paratha.webp", "Close-up of mango anchar pieces in rich pickle masala"],
      ["assets/hero-dark.webp", "Mango Anchar jar on a dark stone board with a bowl of pickle and fresh mangoes"],
    ].forEach(([src, alt], i) => img.run(p.lastInsertRowid, src, alt, i));
    db.prepare("INSERT INTO settings (key, value) VALUES ('catalog_seeded', '1')").run();
  })();
}

module.exports = { db, ROOT, DATA_DIR };
