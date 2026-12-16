"use strict";
/* Public storefront API: only Active products are ever returned. */
const express = require("express");
const { db } = require("../db");
const C = require("../catalog");

const router = express.Router();

router.use((req, res, next) => {
  // Admin edits must show on the next page load, so the storefront never caches catalogue data.
  res.set("Cache-Control", "no-store");
  next();
});

router.get("/products", (req, res) => {
  const rows = db.prepare(`${C.PRODUCT_SELECT} WHERE p.status = 'active' AND (c.id IS NULL OR c.status = 'active') ORDER BY p.featured DESC, p.created_at ASC, p.id ASC`).all();
  const imgs = C.imagesFor(rows.map((r) => r.id));
  const s = C.getSettings();
  res.json({
    store: { name: s.store_name, currency: s.currency },
    products: rows.map((r) => C.serialize(r, imgs.get(r.id))),
  });
});

router.get("/products/:slug", (req, res) => {
  const row = db.prepare(`${C.PRODUCT_SELECT} WHERE p.slug = ? AND p.status = 'active' AND (c.id IS NULL OR c.status = 'active')`).get(String(req.params.slug));
  if (!row) return res.status(404).json({ error: "Product not found." });
  const s = C.getSettings();
  res.json({ store: { name: s.store_name, currency: s.currency }, product: C.serialize(row, C.imagesFor([row.id]).get(row.id)) });
});

module.exports = router;
