const nodemailer = require("nodemailer");

async function sendTransactionalEmail({ to, subject, text, html }) {
  const provider = (
    process.env.EMAIL_PROVIDER ||
    (process.env.RESEND_API_KEY ? "resend" : process.env.BREVO_API_KEY ? "brevo" : "smtp")
  ).toLowerCase();

  if (provider === "brevo") {
    if (!process.env.BREVO_API_KEY || !process.env.BREVO_SENDER_EMAIL) {
      throw new Error("Brevo email is not configured.");
    }
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        sender: { name: "VISIONFORGE", email: process.env.BREVO_SENDER_EMAIL },
        to: [{ email: to }], subject, textContent: text, htmlContent: html,
      }),
      signal: AbortSignal.timeout(15000),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(`Brevo API error (${response.status}): ${result.message || "Email request failed"}`);
    return;
  }

  if (provider === "resend") {
    if (!process.env.RESEND_API_KEY) throw new Error("Resend email is not configured.");
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "VISIONFORGE <onboarding@resend.dev>",
        to: [to], subject, text, html,
      }),
      signal: AbortSignal.timeout(15000),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(`Resend API error (${response.status}): ${result.message || "Email request failed"}`);
    return;
  }

  const user = process.env.SMTP_USER;
  const appPassword = process.env.SMTP_APP_PASSWORD;
  if (!user || !appPassword) throw new Error("Email provider is not configured. Set Resend, Brevo, or SMTP credentials.");
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT || 465),
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : Number(process.env.SMTP_PORT || 465) === 465,
    auth: { user, pass: appPassword.replace(/\s/g, "") },
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
  });
  await transporter.sendMail({ from: { name: "VISIONFORGE", address: user }, to, subject, text, html });
}

function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[char]));
}

function sellerEmailTemplate({ title, greeting, message, details = "" }) {
  return `<div style="font-family:Arial,sans-serif;background:#0f1115;color:#f5f5f7;padding:28px;border-radius:12px;max-width:560px;margin:auto"><h2 style="color:#a49aff;letter-spacing:1px">VISIONFORGE</h2><h3 style="color:#fff">${escapeHtml(title)}</h3><p>Hello ${escapeHtml(greeting)},</p><p style="line-height:1.7">${message}</p>${details ? `<div style="padding:14px;background:#191b24;border:1px solid #38334f;border-radius:8px">${details}</div>` : ""}<p style="color:#aeb4c0;font-size:12px;margin-top:28px">Build. Power. Create.</p></div>`;
}

module.exports = { sendTransactionalEmail, sellerEmailTemplate, escapeHtml };
