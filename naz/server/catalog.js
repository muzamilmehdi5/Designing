"use strict";
/*
 * Catalogue helpers shared by the admin and public APIs: validation,
 * money handling (stored as integer minor units), description sanitising,
 * image storage on disk and product serialisation.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const sanitizeHtml = require("sanitize-html");
const { db, ROOT } = require("./db");

const UPLOAD_DIR = process.env.NAZ_UPLOAD_DIR || path.join(ROOT, "uploads");
const IMAGE_FOLDERS = ["products", "categories"];
IMAGE_FOLDERS.forEach((f) => fs.mkdirSync(path.join(UPLOAD_DIR, f), { recursive: true }));

class ValidationError extends Error {
  constructor(message, field) { super(message); this.status = 400; this.field = field; }
}

/* ---------- small utilities ---------- */
const str = (v, max, field, { required = false } = {}) => {
  const s = typeof v === "string" ? v.trim() : v == null ? "" : String(v).trim();
  if (required && !s) throw new ValidationError(`${field} is required.`, field);
  if (s.length > max) throw new ValidationError(`${field} must be ${max} characters or fewer.`, field);
  return s;
};

function slugify(s) {
  return String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "item";
}

function uniqueSlug(table, base, exceptId) {
  let slug = slugify(base);
  let n = 2;
  const q = db.prepare(`SELECT id FROM ${table} WHERE slug = ? AND id IS NOT ?`);
  while (q.get(slug, exceptId ?? null)) slug = `${slugify(base)}-${n++}`;
  return slug;
}

/** "49.99" → 4999. Empty → null. Rejects negatives and more than 2 decimals. */
function toCents(v, field, { required = false } = {}) {
  if (v === null || v === undefined || String(v).trim() === "") {
    if (required) throw new ValidationError(`${field} is required.`, field);
    return null;
  }
  const s = String(v).trim().replace(/,/g, "");
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(s)) throw new ValidationError(`${field} must be a valid amount, e.g. 49.99.`, field);
  const [whole, frac = ""] = s.split(".");
  return Number(whole) * 100 + Number((frac + "00").slice(0, 2));
}
const fromCents = (c) => (c == null ? null : (c / 100).toFixed(2));

function discountPercent(priceCents, saleCents) {
  if (!priceCents || saleCents == null || saleCents >= priceCents) return 0;
  return Math.round((1 - saleCents / priceCents) * 100);
}

/* ---------- description formatting ---------- */
function cleanDescription(html) {
  return sanitizeHtml(String(html || ""), {
    allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "ul", "ol", "li", "h3", "h4", "blockquote", "a"],
    allowedAttributes: { a: ["href", "target", "rel"] },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      b: "strong", i: "em",
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer", target: "_blank" }),
      div: "p",
    },
  }).trim();
}
const isEmptyHtml = (html) => !String(html).replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();

/* ---------- product validation ---------- */
function readProductInput(body, existing) {
  const b = body || {};
  const get = (k) => (k in b ? b[k] : existing ? existing[k] : undefined);

  const name = str(get("name"), 120, "Product name", { required: true });
  const brand = str(get("brand"), 80, "Brand");
  const subtitle = str(get("subtitle"), 140, "Subtitle");
  const short_description = str(get("short_description"), 400, "Short description");
  let description_html = cleanDescription(get("description_html"));
  if (isEmptyHtml(description_html)) description_html = "";
  if (description_html.length > 20000) throw new ValidationError("Detailed description is too long.", "description_html");

  const status = get("status") || "draft";
  if (!["active", "draft"].includes(status)) throw new ValidationError("Status must be Active or Draft.", "status");

  // Prices: accept "price"/"sale_price" as decimal strings from the UI.
  const price_cents = "price" in b ? toCents(b.price, "Price") : existing ? existing.price_cents : null;
  const sale_enabled = ("sale_enabled" in b ? !!b.sale_enabled && b.sale_enabled !== "0" : existing ? !!existing.sale_enabled : false);
  let sale_price_cents = "sale_price" in b ? toCents(b.sale_price, "Sale price") : existing ? existing.sale_price_cents : null;

  // An active product may have no price yet (storefront shows "Price to be announced"),
  // but a sale always needs one.
  if (sale_enabled) {
    if (price_cents == null || price_cents === 0) throw new ValidationError("Set the original price before enabling a sale.", "price");
    if (sale_price_cents == null) throw new ValidationError("Enter a sale price.", "sale_price");
    if (sale_price_cents <= 0) throw new ValidationError("Sale price must be more than zero.", "sale_price");
    if (sale_price_cents >= price_cents) throw new ValidationError("Sale price must be lower than the original price.", "sale_price");
  }

  let category_id = get("category_id");
  category_id = category_id === "" || category_id == null ? null : Number(category_id);
  if (category_id !== null) {
    if (!Number.isInteger(category_id) || !db.prepare("SELECT 1 FROM categories WHERE id = ?").get(category_id)) {
      throw new ValidationError("Choose a valid category.", "category_id");
    }
  }

  let stock_quantity = get("stock_quantity");
  if (stock_quantity === "" || stock_quantity == null) stock_quantity = null;
  else {
    stock_quantity = Number(stock_quantity);
    if (!Number.isInteger(stock_quantity) || stock_quantity < 0 || stock_quantity > 1e7) {
      throw new ValidationError("Stock must be a whole number of 0 or more.", "stock_quantity");
    }
  }
  const availability = get("availability") || "in_stock";
  if (!["in_stock", "out_of_stock"].includes(availability)) throw new ValidationError("Choose a valid availability.", "availability");

  const featured = "featured" in b ? (!!b.featured && b.featured !== "0") : existing ? !!existing.featured : false;

  return {
    name, brand, subtitle, short_description, description_html, status,
    price_cents, sale_enabled: sale_enabled ? 1 : 0, sale_price_cents,
    category_id, stock_quantity, availability, featured: featured ? 1 : 0,
  };
}

/* ---------- images ---------- */
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_IMAGES_PER_PRODUCT = 12;

/** Detect the real image type from its bytes; never trust the file name. */
function sniffImage(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.length > 8 && buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.length > 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (buf.length > 6 && /^GIF8[79]a$/.test(buf.toString("ascii", 0, 6))) return "gif";
  return null;
}

function storeImage(file, folder = "products") {
  if (!IMAGE_FOLDERS.includes(folder)) throw new Error("Unknown image folder");
  const ext = sniffImage(file.buffer);
  if (!ext) throw new ValidationError(`"${file.originalname}" is not a JPG, PNG, WebP or GIF image.`, "images");
  const name = `${Date.now().toString(36)}-${crypto.randomBytes(8).toString("hex")}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, folder, name), file.buffer, { flag: "wx" });
  return `uploads/${folder}/${name}`;
}

/** Delete a stored upload. Bundled site assets (assets/...) are never deleted. */
function removeImageFile(relPath) {
  const folder = relPath && IMAGE_FOLDERS.find((f) => relPath.startsWith(`uploads/${f}/`));
  if (!folder) return;
  const abs = path.join(UPLOAD_DIR, folder, path.basename(relPath));
  fs.promises.unlink(abs).catch(() => {});
}

function altFromName(product, i) {
  return `${[product.brand, product.name].filter(Boolean).join(" ")}${i ? ` — image ${i + 1}` : ""}`;
}

/* ---------- serialisation ---------- */
function effective(p) {
  const onSale = !!p.sale_enabled && p.price_cents != null && p.sale_price_cents != null && p.sale_price_cents < p.price_cents;
  const inStock = p.availability === "in_stock" && (p.stock_quantity == null || p.stock_quantity > 0);
  return { onSale, inStock };
}

function imagesFor(ids) {
  if (!ids.length) return new Map();
  const rows = db.prepare(`SELECT id, product_id, path, alt, position FROM product_images
    WHERE product_id IN (${ids.map(() => "?").join(",")}) ORDER BY position, id`).all(...ids);
  const map = new Map();
  rows.forEach((r) => { if (!map.has(r.product_id)) map.set(r.product_id, []); map.get(r.product_id).push(r); });
  return map;
}

function serialize(p, images, { admin = false } = {}) {
  const { onSale, inStock } = effective(p);
  const out = {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    subtitle: p.subtitle,
    short_description: p.short_description,
    description_html: p.description_html,
    price: fromCents(p.price_cents),
    sale_price: onSale ? fromCents(p.sale_price_cents) : null,
    on_sale: onSale,
    discount_percent: onSale ? discountPercent(p.price_cents, p.sale_price_cents) : 0,
    category: p.category_id ? { id: p.category_id, name: p.category_name, slug: p.category_slug, status: p.category_status } : null,
    in_stock: inStock,
    stock_quantity: p.stock_quantity,
    featured: !!p.featured,
    images: (images || []).map((i) => ({ id: i.id, url: "/" + i.path, alt: i.alt })),
  };
  if (admin) {
    Object.assign(out, {
      status: p.status,
      availability: p.availability,
      sale_enabled: !!p.sale_enabled,
      sale_price: fromCents(p.sale_price_cents),
      category_id: p.category_id,
      created_at: p.created_at,
      updated_at: p.updated_at,
    });
  }
  return out;
}

const PRODUCT_SELECT = `SELECT p.*, c.name AS category_name, c.slug AS category_slug, c.status AS category_status
  FROM products p LEFT JOIN categories c ON c.id = p.category_id`;

function getProductRow(id) {
  return db.prepare(`${PRODUCT_SELECT} WHERE p.id = ?`).get(id);
}

function getSettings() {
  const out = {};
  db.prepare("SELECT key, value FROM settings").all().forEach((r) => { out[r.key] = r.value; });
  delete out.catalog_seeded;
  return out;
}

module.exports = {
  ValidationError, str, slugify, uniqueSlug, toCents, fromCents, discountPercent, cleanDescription,
  readProductInput, sniffImage, storeImage, removeImageFile, altFromName, imagesFor, serialize,
  PRODUCT_SELECT, getProductRow, getSettings, UPLOAD_DIR, MAX_IMAGE_BYTES, MAX_IMAGES_PER_PRODUCT,
};
