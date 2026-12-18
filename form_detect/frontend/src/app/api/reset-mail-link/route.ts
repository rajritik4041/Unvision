import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/config/mongodb";
import sendLink from "@/models/send-link";
import Users from "@/models/user";
import reset_link_limits from "@/models/reset-link-limit";
import { createMailer } from "@/lib/mailer";

type RequestBody = {
  email?: string;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body: RequestBody = await req.json();
    const email = (body?.email || "").trim().toLowerCase();

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { success: false, message: "Valid email is required" },
        { status: 400 }
      );
    }

    const userDoc = await Users.findOne({ email });
    if (!userDoc) {
      return NextResponse.json(
        { success: false, message: "Invalid User" },
        { status: 404 }
      );
    }

    const appOrigin = (process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin).replace(/\/+$/, "");
    const link = `${appOrigin}/reset-password/${userDoc._id}`;

    const now = new Date();
    const LIMIT = 3;
    const WINDOW = 60 * 60 * 1000;

    const record = await reset_link_limits.findOne({ email });
    if (!record) {
      await reset_link_limits.create({
        email,
        count: 1,
        firstRequestTime: now,
        lastRequestTime: now,
      });
    } else {
      if (record.blockedUntil && record.blockedUntil > now) {
        return NextResponse.json(
          { success: false, message: "Too many requests. Please wait before trying again." },
          { status: 429 }
        );
      }

      const diff = now.getTime() - record.firstRequestTime.getTime();
      if (diff < WINDOW) {
        if (record.count >= LIMIT) {
          record.blockedUntil = new Date(now.getTime() + 60 * 60 * 1000);
          await record.save();
          return NextResponse.json(
            { success: false, message: "Blocked. Please wait 1 hour before requesting again." },
            { status: 429 }
          );
        }
        record.count += 1;
        record.lastRequestTime = now;
        await record.save();
      } else {
        record.count = 1;
        record.firstRequestTime = now;
        record.lastRequestTime = now;
        record.blockedUntil = null;
        await record.save();
      }
    }

    const { transporter, fromAddress } = createMailer();
    await transporter.sendMail({
      from: fromAddress,
      to: email,
      subject: "Reset Your Password",
      html: `
        <div style="font-family:Arial, sans-serif; line-height:1.6; color:#333;">
          <h1 style="font-size:24px;font-weight:bold;background:limegreen;margin:0;padding:10px;color:white;">Unvision</h1>
          <h2 style="font-size:22px;font-weight:bold;margin:0;padding:10px;text-align:center;">Password Reset Request</h2>
          <p style="margin-top:10px;">Hi,</p>
          <p>We received a request to reset your password. Click the button below to proceed:</p>
          <p style="margin-top:10px;font-weight:bold;">This link will expire in 10 minutes.</p>
          <div style="text-align:center;margin:20px 0;">
            <a href="${link}" style="font-size:18px;font-weight:bold;background:limegreen;padding:12px 20px;border-radius:25px;color:white;text-decoration:none;display:inline-block;">Reset your password</a>
          </div>
          <p style="margin-top:15px;word-break:break-all;">Having trouble? Copy and paste this link:<br/>${link}</p>
          <p style="margin-top:15px;">Thank you,<br/>Team Unvision</p>
        </div>
      `,
    });

    await sendLink.updateOne(
      { email },
      { $set: { link, createdAt: new Date() } },
      { upsert: true }
    );

    return NextResponse.json(
      { success: true, message: "Reset link sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("reset-mail-link error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to send reset link" },
      { status: 500 }
    );
  }
}
