import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/config/mongodb";
import Otp from "@/models/otp";
import otp_limits from "@/models/otp_limit";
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

    const now = new Date();
    const LIMIT = 3;
    const WINDOW = 60 * 1000;

    const record = await otp_limits.findOne({ email });
    if (!record) {
      await otp_limits.create({
        email,
        count: 1,
        firstRequestTime: now,
        lastRequestTime: now,
      });
    } else {
      if (record.blockedUntil && record.blockedUntil > now) {
        return NextResponse.json(
          { success: false, message: "Too many OTP requests. Please wait 1 minute." },
          { status: 429 }
        );
      }

      const diff = now.getTime() - record.firstRequestTime.getTime();
      if (diff < WINDOW) {
        if (record.count >= LIMIT) {
          record.blockedUntil = new Date(now.getTime() + 60000);
          await record.save();
          return NextResponse.json(
            { success: false, message: "OTP limit reached. Please wait 1 minute." },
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
      subject: "Your Unvision OTP Code",
      html: `
        <div>
          <h1 style="font-size:24px;font-weight:bold;background:limegreen;margin:0;padding:10px;color:white;">Unvision</h1>
          <h2 style="font-size:22px;font-weight:bold;margin:0;padding:10px;text-align:center;">Verify Your Email</h2>
          <p style="margin-top:10px;">Hello,</p>
          <p>Welcome! Thanks for signing up on <b>Unvision</b>. Please verify your email address using the OTP below:</p>
          <div style="text-align:center;margin:15px 0;">
            <span style="font-size:26px;font-weight:bold;letter-spacing:6px;background:limegreen;padding:12px 18px;border-radius:25px;color:white;display:inline-block;">${otp}</span>
          </div>
          <p style="margin-top:6px;margin-bottom:3px;font-weight:bold;">This OTP is valid for 5 minutes. Do not share this OTP with anyone.</p>
          <p style="margin-top:20px;">Thanks,<br/>Team Unvision</p>
        </div>
      `,
    });

    await Otp.create({ email, otp });

    return NextResponse.json(
      { success: true, message: "OTP sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("send-otp error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to send OTP" },
      { status: 500 }
    );
  }
}
