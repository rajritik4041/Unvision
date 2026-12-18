"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { clearAuthTokenCookie, setAuthTokenCookie } from "@/lib/auth-cookie";
import { API_BASE_URL } from "@/services/api";
import Navbar from "@/app/components/navbar/page";
import Footer from "@/app/components/footer/page";

type ErrorMap = { [key: string]: string | undefined };

export default function ProfileResetPasswordPage() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState("");
  const [mode, setMode] = useState<"menu" | "old" | "otp" | "link-sent">("menu");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errors, setErrors] = useState<ErrorMap>({});

  const [oldForm, setOldForm] = useState({ oldpassword: "", newpassword: "", confirmpassword: "" });
  const [otpForm, setOtpForm] = useState({ otp: "", password: "", confirmPassword: "" });

  useEffect(() => {
    const fetchProfile = async () => {
      const params = new URLSearchParams(window.location.search);
      const urlToken = params.get("token");
      if (urlToken) {
        localStorage.setItem("token", urlToken);
        setAuthTokenCookie(urlToken);
        window.history.replaceState({}, document.title, window.location.pathname);
      }

      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const res = await fetch(`${API_BASE_URL}/profile/settings/Update`, {
          headers: { Authorization: `Bearer ${token}` },
          credentials: "include",
        });
        if (res.status === 401) {
          localStorage.removeItem("token");
          clearAuthTokenCookie();
          router.push("/login");
          return;
        }
        const data = await res.json();
        if (data?.success && data?.user?.email) {
          setUserEmail(data.user.email);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchProfile();
  }, [router]);

  const handleOldPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrors({});
    setSuccessMsg("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/profile/reset-password/oldpassword`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ ...oldForm, email: userEmail }),
        credentials: "include",
      });
      const result = await res.json();

      if (!res.ok || !result.success) {
        const errObj: ErrorMap = {};
        if (Array.isArray(result?.detail)) {
          result.detail.forEach((err: { loc?: string[]; msg?: string }) => {
            const field = err.loc?.[1];
            if (field && err.msg) errObj[field] = err.msg.replace("Value error, ", "");
          });
        } else {
          errObj.general = result?.message || result?.detail || "Failed to update password.";
        }
        setErrors(errObj);
        return;
      }

      setSuccessMsg("Password updated successfully!");
      setOldForm({ oldpassword: "", newpassword: "", confirmpassword: "" });
      setTimeout(() => setMode("menu"), 1200);
    } catch {
      setErrors({ general: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (loading || !userEmail) return;
    setErrors({});
    setLoading(true);
    try {
      const res = await fetch("/api/reset-mail-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: userEmail }),
        credentials: "include",
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        setErrors({ general: result?.message || "Failed to send OTP." });
        return;
      }
      setMode("otp");
    } catch {
      setErrors({ general: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrors({});
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: userEmail, ...otpForm }),
      });
      const data = await res.json();
      if (!res.ok) {
        const errObj: ErrorMap = {};
        if (Array.isArray(data?.detail)) {
          data.detail.forEach((err: { loc?: string[]; msg?: string }) => {
            const field = err.loc?.[1];
            if (field && err.msg) errObj[field] = err.msg.replace("Value error, ", "");
          });
        } else if (typeof data?.detail === "object") {
          Object.assign(errObj, data.detail);
        } else {
          errObj.general = data?.detail || "Failed to reset password.";
        }
        setErrors(errObj);
        return;
      }
      setSuccessMsg("Password updated! Redirecting to login...");
      setTimeout(() => router.push("/login"), 1200);
    } catch {
      setErrors({ general: "Server error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleSendLink = async () => {
    if (loading || !userEmail) return;
    setErrors({});
    setLoading(true);
    try {
      const res = await fetch("/api/reset-mail-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: userEmail }),
        credentials: "include",
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        setErrors({ general: result?.message || "Failed to send reset link." });
        return;
      }
      setMode("link-sent");
    } catch {
      setErrors({ general: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF7] text-[#172B20]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="unvision-card w-full max-w-md p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-[#14532D] text-center mb-6">
            Password &amp; Security
          </h1>

          {mode === "menu" && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  setErrors({});
                  setMode("old");
                }}
                className="btn-primary w-full text-sm"
              >
                Reset Using Old Password
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleSendOtp}
                className="btn-secondary w-full text-sm"
              >
                {loading ? "Sending..." : "Reset Using Email OTP"}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleSendLink}
                className="btn-outline w-full text-sm"
              >
                Reset Using Email Link
              </button>

              {errors.general && (
                <p className="text-xs text-[#DC2626] bg-red-50 rounded-lg px-3 py-2 text-center">
                  {errors.general}
                </p>
              )}

              <div className="pt-2 text-center">
                <Link href="/profile/home" className="text-xs font-semibold text-[#166534] hover:underline">
                  Back to Dashboard
                </Link>
              </div>
            </div>
          )}

          {mode === "old" && (
            <form onSubmit={handleOldPasswordSubmit} className="space-y-4">
              <div>
                <label htmlFor="oldpassword" className="block text-xs font-semibold mb-1.5">
                  Old Password
                </label>
                <input
                  id="oldpassword"
                  type="password"
                  value={oldForm.oldpassword}
                  onChange={(e) => setOldForm({ ...oldForm, oldpassword: e.target.value })}
                  required
                  className="unvision-input"
                />
                {errors.oldpassword && <p className="text-xs text-[#DC2626] mt-1">{errors.oldpassword}</p>}
              </div>
              <div>
                <label htmlFor="newpassword" className="block text-xs font-semibold mb-1.5">
                  New Password
                </label>
                <input
                  id="newpassword"
                  type="password"
                  value={oldForm.newpassword}
                  onChange={(e) => setOldForm({ ...oldForm, newpassword: e.target.value })}
                  required
                  className="unvision-input"
                />
                {errors.newpassword && <p className="text-xs text-[#DC2626] mt-1">{errors.newpassword}</p>}
              </div>
              <div>
                <label htmlFor="confirmpassword" className="block text-xs font-semibold mb-1.5">
                  Confirm New Password
                </label>
                <input
                  id="confirmpassword"
                  type="password"
                  value={oldForm.confirmpassword}
                  onChange={(e) => setOldForm({ ...oldForm, confirmpassword: e.target.value })}
                  required
                  className="unvision-input"
                />
                {errors.confirmpassword && (
                  <p className="text-xs text-[#DC2626] mt-1">{errors.confirmpassword}</p>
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

              <div className="flex gap-3">
                <button type="button" onClick={() => setMode("menu")} className="btn-outline text-sm">
                  Back
                </button>
                <button type="submit" disabled={loading} className="btn-primary flex-1 text-sm">
                  {loading ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          )}

          {mode === "otp" && (
            <form onSubmit={handleOtpSubmit} className="space-y-4">
              <div>
                <label htmlFor="otp" className="block text-xs font-semibold mb-1.5">OTP</label>
                <input
                  id="otp"
                  type="number"
                  value={otpForm.otp}
                  onChange={(e) => setOtpForm({ ...otpForm, otp: e.target.value })}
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
                  value={otpForm.password}
                  onChange={(e) => setOtpForm({ ...otpForm, password: e.target.value })}
                  required
                  className="unvision-input"
                />
                {errors.password && <p className="text-xs text-[#DC2626] mt-1">{errors.password}</p>}
              </div>
              <div>
                <label htmlFor="confirmPassword" className="block text-xs font-semibold mb-1.5">Confirm New Password</label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={otpForm.confirmPassword}
                  onChange={(e) => setOtpForm({ ...otpForm, confirmPassword: e.target.value })}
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

              <div className="flex gap-3">
                <button type="button" onClick={() => setMode("menu")} className="btn-outline text-sm">
                  Back
                </button>
                <button type="submit" disabled={loading} className="btn-primary flex-1 text-sm">
                  {loading ? "Updating..." : "Reset Password"}
                </button>
              </div>
            </form>
          )}

          {mode === "link-sent" && (
            <div className="text-center space-y-4">
              <p className="text-sm text-[#14532D] bg-[#DCFCE7] rounded-xl p-4 font-medium">
                Please check your email ({userEmail}) for the password reset link.
              </p>
              <button type="button" onClick={() => setMode("menu")} className="btn-primary text-sm">
                Back
              </button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
