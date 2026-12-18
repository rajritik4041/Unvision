import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/config/mongodb";
import User from "@/models/user";
import { createMailer, escapeHtml } from "@/lib/mailer";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const id = (body?.id || "").trim();

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Valid user ID is required" },
        { status: 400 }
      );
    }

    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    const fullName = escapeHtml(
      `${user.first_name || ""} ${user.last_name || ""}`.trim() || "User"
    );
    const { transporter, fromAddress } = createMailer();

    await transporter.sendMail({
      from: fromAddress,
      to: user.email,
      subject: "Password Updated",
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#333;">
          <h2 style="background:#4CAF50;color:white;padding:12px;margin:0;">Unvision</h2>
          <p style="margin-top:15px;">Hello ${fullName},</p>
          <p>This email confirms that you have successfully updated your Unvision account password.</p>
          <p>If you did not authorize this change, please contact support immediately.</p>
          <p style="margin-top:20px;">Thanks,<br/><b>Unvision Team</b></p>
        </div>
      `,
    });

    return NextResponse.json(
      { success: true, message: "Confirmation email sent" },
      { status: 200 }
    );
  } catch (error) {
    console.error("send-reset-message error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to send confirmation email" },
      { status: 500 }
    );
  }
}
