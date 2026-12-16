"use strict";
const express = require("express");
const { db } = require("../db");
const auth = require("../auth");
const { sendResetEmail } = require("../mailer");

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESET_TTL_MS = 60 * 60 * 1000;

router.post("/login", (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const remember = !!req.body.remember;
  const ip = req.ip;

  if (!EMAIL_RE.test(email) || !password) {
    return res.status(400).json({ error: "Enter your email address and password." });
  }
  if (auth.isThrottled(ip, email)) {
    return res.status(429).json({ error: "Too many sign-in attempts. Please wait 15 minutes and try again." });
  }

  const admin = db.prepare("SELECT id, email, password_hash FROM admins WHERE email = ?").get(email);
  const ok = auth.verifyPassword(password, admin ? admin.password_hash : auth.DUMMY_HASH) && !!admin;
  if (!ok) {
    auth.recordFailure(ip, email);
    return res.status(401).json({ error: "Incorrect email or password." });
  }
  auth.clearFailures(email);
  const token = auth.createSession(admin.id, remember);
  auth.setSessionCookie(req, res, token, remember);
  res.json({ ok: true, admin: { email: admin.email } });
});

router.post("/logout", (req, res) => {
  auth.destroySession(req);
  auth.clearSessionCookie(req, res);
  res.json({ ok: true });
});

router.get("/me", (req, res) => {
  const admin = auth.getSessionAdmin(req);
  if (!admin) return res.status(401).json({ error: "Not signed in." });
  res.json({ admin: { email: admin.email } });
});

router.post("/forgot", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: "Enter a valid email address." });
  if (auth.isThrottled(req.ip, "forgot:" + email)) {
    return res.status(429).json({ error: "Too many requests. Please try again later." });
  }
  auth.recordFailure(req.ip, "forgot:" + email);

  const admin = db.prepare("SELECT id, email FROM admins WHERE email = ?").get(email);
  if (admin) {
    const token = auth.newToken();
    db.prepare("INSERT INTO password_resets (token_hash, admin_id, expires_at) VALUES (?, ?, ?)")
      .run(auth.sha256(token), admin.id, Date.now() + RESET_TTL_MS);
    const base = process.env.APP_URL || `${req.protocol}://${req.get("Host")}`;
    const link = `${base.replace(/\/$/, "")}/admin/reset-password?token=${encodeURIComponent(token)}`;
    try { await sendResetEmail(admin.email, link); } catch (e) { console.error("[reset] email failed:", e.message); }
  }
  // Same answer either way, so the form can't be used to discover admin emails.
  res.json({ ok: true });
});

router.post("/reset", (req, res) => {
  const token = String(req.body.token || "");
  const password = String(req.body.password || "");
  const row = token && db.prepare("SELECT admin_id, expires_at, used FROM password_resets WHERE token_hash = ?").get(auth.sha256(token));
  if (!row || row.used || row.expires_at < Date.now()) {
    return res.status(400).json({ error: "This reset link is invalid or has expired. Please request a new one." });
  }
  const problem = auth.validatePassword(password);
  if (problem) return res.status(400).json({ error: problem, field: "password" });

  db.transaction(() => {
    db.prepare("UPDATE admins SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(auth.hashPassword(password), row.admin_id);
    db.prepare("UPDATE password_resets SET used = 1 WHERE admin_id = ?").run(row.admin_id);
    db.prepare("DELETE FROM sessions WHERE admin_id = ?").run(row.admin_id); // sign out everywhere
  })();
  res.json({ ok: true });
});

module.exports = router;
