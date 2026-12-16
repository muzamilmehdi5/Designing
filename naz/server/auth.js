"use strict";
/*
 * Admin authentication: scrypt password hashes, server-side sessions stored as
 * SHA-256 token hashes, HttpOnly + SameSite=Strict cookies, login throttling
 * and a same-origin check on every state-changing admin request.
 */
const crypto = require("crypto");
const { db } = require("./db");

const COOKIE = "naz_admin";
const SHORT_SESSION_MS = 12 * 60 * 60 * 1000;      // 12 hours
const LONG_SESSION_MS = 30 * 24 * 60 * 60 * 1000;  // "Remember me": 30 days
const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64 };

const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");
const newToken = () => crypto.randomBytes(32).toString("base64url");

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, SCRYPT.keylen, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p });
  return ["scrypt", SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString("base64"), hash.toString("base64")].join("$");
}

function verifyPassword(password, stored) {
  try {
    const [algo, N, r, p, salt, hash] = String(stored).split("$");
    if (algo !== "scrypt") return false;
    const expected = Buffer.from(hash, "base64");
    const actual = crypto.scryptSync(password, Buffer.from(salt, "base64"), expected.length, { N: +N, r: +r, p: +p });
    return crypto.timingSafeEqual(expected, actual);
  } catch (e) {
    return false;
  }
}

// Same cost as a real check, so response time doesn't reveal whether an email exists.
const DUMMY_HASH = hashPassword(crypto.randomBytes(16).toString("hex"));

function validatePassword(pw) {
  if (typeof pw !== "string" || pw.length < 10) return "Password must be at least 10 characters.";
  if (pw.length > 200) return "Password is too long.";
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return "Password must contain letters and numbers.";
  return null;
}

/* ---------- cookies ---------- */
function parseCookies(req) {
  const out = {};
  (req.headers.cookie || "").split(";").forEach((part) => {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  });
  return out;
}
const isSecure = (req) => req.secure || process.env.COOKIE_SECURE === "1";

function setSessionCookie(req, res, token, remember) {
  const parts = [`${COOKIE}=${token}`, "Path=/", "HttpOnly", "SameSite=Strict"];
  if (remember) parts.push(`Max-Age=${Math.floor(LONG_SESSION_MS / 1000)}`);
  if (isSecure(req)) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}
function clearSessionCookie(req, res) {
  const parts = [`${COOKIE}=`, "Path=/", "HttpOnly", "SameSite=Strict", "Max-Age=0"];
  if (isSecure(req)) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

/* ---------- sessions ---------- */
function createSession(adminId, remember) {
  const token = newToken();
  const now = Date.now();
  db.prepare("INSERT INTO sessions (token_hash, admin_id, expires_at, created_at) VALUES (?, ?, ?, ?)")
    .run(sha256(token), adminId, now + (remember ? LONG_SESSION_MS : SHORT_SESSION_MS), now);
  return token;
}

function getSessionAdmin(req) {
  const token = parseCookies(req)[COOKIE];
  if (!token) return null;
  const row = db.prepare(`SELECT a.id, a.email, s.expires_at FROM sessions s
    JOIN admins a ON a.id = s.admin_id WHERE s.token_hash = ?`).get(sha256(token));
  if (!row) return null;
  if (row.expires_at < Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(sha256(token));
    return null;
  }
  return { id: row.id, email: row.email, tokenHash: sha256(token) };
}

function destroySession(req) {
  const token = parseCookies(req)[COOKIE];
  if (token) db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(sha256(token));
}

// Housekeeping: drop expired sessions and reset tokens every hour.
setInterval(() => {
  const now = Date.now();
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(now);
  db.prepare("DELETE FROM password_resets WHERE expires_at < ? OR used = 1").run(now);
}, 60 * 60 * 1000).unref();

/* ---------- middleware ---------- */
function requireAdminApi(req, res, next) {
  const admin = getSessionAdmin(req);
  if (!admin) return res.status(401).json({ error: "Your session has ended. Please sign in again." });
  req.admin = admin;
  next();
}

function requireAdminPage(req, res, next) {
  const admin = getSessionAdmin(req);
  if (!admin) return res.redirect(302, "/admin/login");
  req.admin = admin;
  next();
}

/*
 * CSRF protection for JSON/multipart APIs: browsers will not send the custom
 * header cross-site without a CORS preflight (which this server never allows),
 * and Origin, when sent, must match this host.
 */
function sameOrigin(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  if (req.get("X-NAZ-Admin") !== "1") return res.status(403).json({ error: "Request blocked." });
  const origin = req.get("Origin");
  if (origin) {
    let host;
    try { host = new URL(origin).host; } catch (e) { host = null; }
    if (host !== req.get("Host")) return res.status(403).json({ error: "Request blocked." });
  }
  next();
}

/* ---------- login throttling (per IP and per email) ---------- */
const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
function throttleKeyHits(key) {
  const now = Date.now();
  const list = (attempts.get(key) || []).filter((t) => now - t < WINDOW_MS);
  attempts.set(key, list);
  return list;
}
function isThrottled(ip, email) {
  return throttleKeyHits("ip:" + ip).length >= 20 || throttleKeyHits("em:" + email).length >= 6;
}
function recordFailure(ip, email) {
  const now = Date.now();
  throttleKeyHits("ip:" + ip).push(now);
  throttleKeyHits("em:" + email).push(now);
}
function clearFailures(email) { attempts.delete("em:" + email); }
setInterval(() => { for (const k of attempts.keys()) throttleKeyHits(k).length || attempts.delete(k); }, WINDOW_MS).unref();

module.exports = {
  sha256, newToken, hashPassword, verifyPassword, validatePassword, DUMMY_HASH,
  createSession, getSessionAdmin, destroySession, setSessionCookie, clearSessionCookie,
  requireAdminApi, requireAdminPage, sameOrigin, isThrottled, recordFailure, clearFailures,
};
