import nodemailer from "nodemailer";
import { readBusiness } from "./website-files.js";

function normalizeAppPassword(value) {
  return String(value || "")
    .replace(/\s+/g, "")
    .trim();
}

export function getGmailCredentials() {
  const user = String(process.env.GMAIL_USER || "").trim();
  const pass = normalizeAppPassword(process.env.GMAIL_APP_PASSWORD);
  if (!user || !pass) return null;
  return { user, pass };
}

export function getOrderNotificationEmail() {
  try {
    const business = readBusiness();
    const fromSettings = String(business.orderNotificationEmail || "").trim();
    if (fromSettings) return fromSettings;
  } catch {
    // ignore
  }
  return String(process.env.GMAIL_USER || "").trim();
}

export function getAdminOtpEmail() {
  try {
    const business = readBusiness();
    const otpMailbox = String(business.adminOtpEmail || "").trim();
    if (otpMailbox) return otpMailbox;
    const orders = String(business.orderNotificationEmail || "").trim();
    if (orders) return orders;
  } catch {
    // ignore
  }
  return String(process.env.GMAIL_USER || "").trim();
}

function createTransport() {
  const creds = getGmailCredentials();
  if (!creds) return null;
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: creds,
  });
}

export async function sendMail({ to, subject, text, html }) {
  const creds = getGmailCredentials();
  if (!creds) {
    return { error: "Gmail is not configured. Set GMAIL_USER and GMAIL_APP_PASSWORD in Backend/.env." };
  }
  const recipient = String(to || "").trim();
  if (!recipient) {
    return { error: "No recipient email is set. Configure it under Website → Email in admin." };
  }

  const transport = createTransport();
  try {
    await transport.sendMail({
      from: `RAHZAR <${creds.user}>`,
      to: recipient,
      subject,
      text,
      html: html || text.replace(/\n/g, "<br>"),
    });
    return { ok: true };
  } catch (error) {
    console.error("sendMail failed", error);
    return { error: "The email could not be sent. Check Gmail app password and sender address." };
  }
}

export async function sendAdminLoginOtp(code) {
  const to = getAdminOtpEmail();
  return sendMail({
    to,
    subject: "RAHZAR admin login code",
    text: `Your RAHZAR admin login code is ${code}.\n\nIt expires in 10 minutes. If you did not request this, change your admin password.`,
  });
}

export async function sendNewOrderNotification(order) {
  const to = getOrderNotificationEmail();
  const lines = (order.items || [])
    .map(
      (line) =>
        `· ${line.brand} ${line.name} (${line.size}) × ${line.quantity} — PKR ${line.lineTotal}`,
    )
    .join("\n");

  const text = `New RAHZAR order ${order.reference}

Customer: ${order.customerName}
Mobile: ${order.mobile}
WhatsApp: ${order.whatsapp}
City: ${order.city}
Address: ${order.address}
${order.notes ? `Notes: ${order.notes}\n` : ""}
Items:
${lines}

Subtotal: PKR ${order.subtotal}
Delivery: PKR ${order.delivery}
Total: PKR ${order.total}

Open admin: ${order.adminUrl || "your admin orders page"}`;

  return sendMail({
    to,
    subject: `New order ${order.reference} · PKR ${order.total}`,
    text,
  });
}

export function queueNewOrderEmail(order, adminBaseUrl = "") {
  const payload = {
    ...order,
    adminUrl: adminBaseUrl ? `${adminBaseUrl}/admin/orders/${order.reference}` : "",
  };
  sendNewOrderNotification(payload).catch((error) => {
    console.error("order notification email failed", error);
  });
}