import nodemailer from "nodemailer";

export function createMailer() {
  const user = process.env.EMAIL || process.env.SMTP_USER;
  const pass = process.env.PASSWORD || process.env.SMTP_PASS;

  if (!user || !pass) {
    throw new Error("Email service is not configured (missing EMAIL/PASSWORD environment variables).");
  }

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    service: "Gmail",
    auth: { user, pass },
  });

  return { transporter, fromAddress: user };
}

export function escapeHtml(input: string): string {
  return String(input)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
