"use client";
import React, { ChangeEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/app/components/navbar/page";
import Footer from "@/app/components/footer/page";
import { API_BASE_URL } from "@/services/api";

type ErrorType = {
  email?: string;
  password?: string;
  confirmPassword?: string;
  otp?: string;
  general?: string;
  [key: string]: string | undefined;
};

export default function ResetPassword() {
  const router = useRouter();
  const [mode, setMode] = useState<"menu" | "otp-email" | "otp-verify" | "link-email" | "link-sent">("menu");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<ErrorType>({});
  const [successMsg, setSuccessMsg] = useState("");

  const sendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrors({});
    if (!email.trim()) {
      setErrors({ general: "Please enter your email first." });
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/reset-mail-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
        credentials: "include",
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        setErrors({ general: result.message || "Failed to send OTP." });
        return;
      }
      setMode("otp-verify");
    } catch {
      setErrors({ general: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const sendLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrors({});
    if (!email.trim()) {
      setErrors({ general: "Please enter your email first." });
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/reset-mail-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
        credentials: "include",
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        setErrors({ general: result.message || "Failed to send reset link." });
        return;
      }
      setMode("link-sent");
    } catch {
      setErrors({ general: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const submitOtpReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrors({});
    setSuccessMsg("");

    try {
      setSubmitting(true);
      const res = await fetch(`${API_BASE_URL}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, password, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        const errorObj: ErrorType = {};
        if (data?.detail) {
          if (Array.isArray(data.detail)) {
            data.detail.forEach((err: { loc?: string[]; msg?: string }) => {
              const field = err.loc?.[1];
              if (field && err.msg) errorObj[field] = err.msg.replace("Value error, ", "");
            });
          } else if (typeof data.detail === "object") {
            Object.keys(data.detail).forEach((k) => {
              errorObj[k] = data.detail[k];
            });
          } else if (typeof data.detail === "string") {
            errorObj.general = data.detail.replace("Value error, ", "");
          }
        }
        setErrors(errorObj);
        return;
      }

      setSuccessMsg("Password reset successfully! Redirecting to login...");
      setTimeout(() => router.push("/login"), 1200);
    } catch {
      setErrors({ general: "Server error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF7] text-[#172B20]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="unvision-card w-full max-w-md p-6 sm:p-8">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-[#14532D]">Reset Password</h1>
            <p className="text-sm text-[#647568] mt-1">
              Choose how you would like to recover your account.
            </p>
          </div>

          {mode === "menu" && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  setErrors({});
                  setMode("otp-email");
                }}
                className="btn-primary w-full text-sm"
              >
                Reset Password Using OTP
              </button>
              <button
                type="button"
                onClick={() => {
                  setErrors({});
                  setMode("link-email");
                }}
                className="btn-secondary w-full text-sm"
              >
                Reset Password Using Email Link
              </button>
              <div className="pt-2 text-center">
                <Link href="/login" className="text-xs font-semibold text-[#166534] hover:underline">
                  Back to Login
                </Link>
              </div>
            </div>
          )}

          {(mode === "otp-email" || mode === "link-email") && (
            <form onSubmit={mode === "otp-email" ? sendOtp : sendLink} className="space-y-4">
              <div>
                <label htmlFor="reset-email" className="block text-xs font-semibold mb-1.5">
                  Account Email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="unvision-input"
                />
              </div>

              {errors.general && (
                <p className="text-xs text-[#DC2626] bg-red-50 rounded-lg px-3 py-2">{errors.general}</p>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setMode("menu")}
                  className="btn-outline text-sm"
                >
                  Back
                </button>
                <button type="submit" disabled={submitting} className="btn-primary flex-1 text-sm">
                  {submitting ? "Sending..." : mode === "otp-email" ? "Send OTP" : "Send Reset Link"}
                </button>
              </div>
            </form>
          )}

          {mode === "otp-verify" && (
            <form onSubmit={submitOtpReset} className="space-y-4">
              <p className="text-xs text-[#647568] bg-[#F7FAF7] border border-[#E2EADF] rounded-lg px-3 py-2">
                OTP sent to <span className="font-semibold text-[#172B20]">{email}</span>
              </p>

              <div>
                <label htmlFor="otp" className="block text-xs font-semibold mb-1.5">OTP</label>
                <input
                  id="otp"
                  type="number"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                  className="unvision-input"
                />
                {errors.otp && <p className="text-xs text-[#DC2626] mt-1">{errors.otp}</p>}
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-semibold mb-1.5">New Password</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="unvision-input"
                />
                {errors.password && <p className="text-xs text-[#DC2626] mt-1">{errors.password}</p>}
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-xs font-semibold mb-1.5">Confirm Password</label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="unvision-input"
                />
                {errors.confirmPassword && (
                  <p className="text-xs text-[#DC2626] mt-1">{errors.confirmPassword}</p>
                )}
              </div>

              {errors.general && (
                <p className="text-xs text-[#DC2626] bg-red-50 rounded-lg px-3 py-2">{errors.general}</p>
              )}
              {successMsg && (
                <p className="text-xs text-[#14532D] bg-[#DCFCE7] rounded-lg px-3 py-2 font-semibold">
                  {successMsg}
                </p>
              )}

              <button type="submit" disabled={submitting} className="btn-primary w-full text-sm">
                {submitting ? "Updating..." : "Reset Password"}
              </button>
            </form>
          )}

          {mode === "link-sent" && (
            <div className="text-center space-y-4">
              <p className="text-sm text-[#14532D] bg-[#DCFCE7] rounded-xl p-4 font-medium">
                A password reset link has been sent to <b>{email}</b>. Please check your inbox.
              </p>
              <Link href="/login" className="btn-primary inline-block text-sm">
                Return to Login
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
