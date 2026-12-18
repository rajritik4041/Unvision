import { NextRequest, NextResponse } from "next/server";
import { createMailer, escapeHtml } from "@/lib/mailer";

type RequestBody = {
  name?: string;
  email?: string;
  message?: string;
  subject?: string;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    const body: RequestBody = await req.json();
    const name = (body?.name || "").trim();
    const email = (body?.email || "").trim();
    const message = (body?.message || "").trim();
    const subject = (body?.subject || "").trim();

    if (!name || !email || !message || !subject) {
      return NextResponse.json(
        { success: false, message: "All fields are required" },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { success: false, message: "Valid email is required" },
        { status: 400 }
      );
    }

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\n/g, "<br/>");
    const safeSubject = subject.slice(0, 150);

    const { transporter, fromAddress } = createMailer();

    await transporter.sendMail({
      from: fromAddress,
      to: fromAddress,
      replyTo: email,
      subject: safeSubject,
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#333;">
          <h2 style="background:#4CAF50;color:white;padding:12px;margin:0;">New Contact Message</h2>
          <p style="margin-top:15px;">You have received a new message from Unvision:</p>
          <table style="width:100%;border-collapse:collapse;margin-top:10px;">
            <tr><td style="padding:8px;border:1px solid #ddd;"><b>Name</b></td><td style="padding:8px;border:1px solid #ddd;">${safeName}</td></tr>
            <tr><td style="padding:8px;border:1px solid #ddd;"><b>Email</b></td><td style="padding:8px;border:1px solid #ddd;">${safeEmail}</td></tr>
            <tr><td style="padding:8px;border:1px solid #ddd;"><b>Message</b></td><td style="padding:8px;border:1px solid #ddd;">${safeMessage}</td></tr>
          </table>
        </div>
      `,
    });

    await transporter.sendMail({
      from: fromAddress,
      to: email,
      subject: "We received your message",
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#333;">
          <h2 style="background:#4CAF50;color:white;padding:12px;margin:0;">Unvision</h2>
          <p style="margin-top:15px;">Hello ${safeName},</p>
          <p>Thank you for contacting us. We have received your message and our team will get back to you shortly.</p>
          <div style="background:#f4f4f4;padding:10px;border-radius:5px;margin:15px 0;">
            <b>Your Message:</b><br/>${safeMessage}
          </div>
          <p style="margin-top:20px;">Best regards,<br/><b>Unvision Team</b></p>
        </div>
      `,
    });

    return NextResponse.json(
      { success: true, message: "Message sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("send-mail error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to send message" },
      { status: 500 }
    );
  }
}
