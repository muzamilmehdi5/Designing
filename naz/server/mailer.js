"use strict";
/*
 * Password-reset email. Configure SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and
 * MAIL_FROM to send real email. Without SMTP the link is printed to the server
 * log, so the site owner (who runs the server) can still reset access.
 */
const nodemailer = require("nodemailer");

let transport = null;
if (process.env.SMTP_HOST) {
  transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
}

async function sendResetEmail(to, link) {
  if (!transport) {
    console.log(`[reset] SMTP is not configured. Password reset link for ${to} (valid 1 hour):\n  ${link}`);
    return;
  }
  await transport.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject: "Reset your NAZ admin password",
    text: `A password reset was requested for your NAZ admin account.\n\nOpen this link within 1 hour to choose a new password:\n${link}\n\nIf you didn't request this, you can ignore this email.`,
  });
}

module.exports = { sendResetEmail, mailConfigured: () => !!transport };
