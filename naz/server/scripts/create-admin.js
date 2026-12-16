"use strict";
/*
 * Create an admin account, or reset an admin's password (--reset).
 *   npm run create-admin
 *   npm run reset-password
 * Non-interactive: ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='...' npm run create-admin
 */
const readline = require("readline");
const { db } = require("../db");
const auth = require("../auth");

const RESET = process.argv.includes("--reset");

function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      rl._writeToOutput = (s) => { if (s.includes(question)) rl.output.write(s); else rl.output.write("*"); };
    }
    rl.question(question, (answer) => { rl.close(); if (hidden) process.stdout.write("\n"); resolve(answer.trim()); });
  });
}

(async () => {
  const email = (process.env.ADMIN_EMAIL || (await ask("Admin email: "))).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { console.error("That is not a valid email address."); process.exit(1); }

  const existing = db.prepare("SELECT id FROM admins WHERE email = ?").get(email);
  if (RESET && !existing) { console.error(`No admin with the email ${email}.`); process.exit(1); }
  if (!RESET && existing) { console.error(`An admin with the email ${email} already exists. Use: npm run reset-password`); process.exit(1); }

  let password = process.env.ADMIN_PASSWORD;
  if (!password) {
    password = await ask("Password (min 10 characters, letters and numbers): ", { hidden: true });
    const again = await ask("Repeat password: ", { hidden: true });
    if (password !== again) { console.error("Passwords do not match."); process.exit(1); }
  }
  const problem = auth.validatePassword(password);
  if (problem) { console.error(problem); process.exit(1); }

  if (RESET) {
    db.prepare("UPDATE admins SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(auth.hashPassword(password), existing.id);
    db.prepare("DELETE FROM sessions WHERE admin_id = ?").run(existing.id);
    console.log(`Password updated for ${email}. All of this admin's sessions were signed out.`);
  } else {
    db.prepare("INSERT INTO admins (email, password_hash) VALUES (?, ?)").run(email, auth.hashPassword(password));
    console.log(`Admin account created for ${email}. Sign in at /admin/login`);
  }
  process.exit(0);
})();
