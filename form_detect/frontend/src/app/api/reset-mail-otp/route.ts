import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/config/mongodb";
import sendOtp from "@/models/send-otp";
import reset_otp_limits from "@/models/reset-otp-limit";
import Users from "@/models/user";
import { createMailer, escapeHtml } from "@/lib/mailer";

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

    const name = escapeHtml(userDoc.first_name || "User");
    const now = new Date();
    const LIMIT = 3;
    const WINDOW = 60 * 60 * 1000;

    const record = await reset_otp_limits.findOne({ email });
    if (!record) {
      await reset_otp_limits.create({
        email,
        count: 1,
        firstRequestTime: now,
        lastRequestTime: now,
      });
    } else {
      if (record.blockedUntil && record.blockedUntil > now) {
        return NextResponse.json(
          { success: false, message: "Too many attempts. Please wait before trying again." },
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

    const otp = crypto.randomInt(100000, 1000000).toString();
    const { transporter, fromAddress } = createMailer();

    await transporter.sendMail({
      from: fromAddress,
      to: email,
      subject: "Your One-Time Password Code",
      html: `
        <div>
          <h1 style="font-size:24px;font-weight:bold;background:limegreen;margin:0;padding:10px;color:white;">Unvision</h1>
          <h1 style="font-size:24px;font-weight:bold;margin:0;padding:10px;text-align:center;">Password Reset OTP</h1>
          <p style="margin-top:4px;margin-bottom:6px;">Hi ${name},</p>
          <p>We received a request to reset your password. Please enter the following OTP:</p>
          <h3 style="margin-top:10px;margin-bottom:10px;font-weight:bold;">This OTP will expire in 5 minutes.</h3>
          <div style="text-align:center;margin:10px;">
            <span style="font-size:24px;font-weight:bold;letter-spacing:5px;background:limegreen;padding:10px 15px;border-radius:25px;color:white;display:inline-block;">${otp}</span>
          </div>
          <p style="margin-top:6px;margin-bottom:3px;font-weight:bold;">Do not share this OTP with anyone.</p>
          <p style="margin-top:15px;">Thank you,<br/>Team Unvision</p>
        </div>
      `,
    });

    await sendOtp.updateOne(
      { email },
      { $set: { otp, createdAt: new Date() } },
      { upsert: true }
    );

    return NextResponse.json(
      { success: true, message: "OTP sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("reset-mail-otp error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to send reset OTP" },
      { status: 500 }
    );
  }
}
