"use client";
import React, { ChangeEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import { setAuthTokenCookie } from "@/lib/auth-cookie";
import { API_BASE_URL } from "@/services/api";
import Navbar from "@/app/components/navbar/page";
import Footer from "@/app/components/footer/page";

type VerifyType = { email: string; password: string };
type ErrorType = { email?: string; password?: string; general?: string };

export default function LoginPage() {
  const router = useRouter();
  const [errors, setErrors] = useState<ErrorType>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [verify, setVerify] = useState<VerifyType>({
    email: "",
    password: "",
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get("error");
    if (oauthError === "google_oauth_failed" || oauthError === "google_callback_error") {
      setErrors({ general: "Google sign-in failed. Please try again." });
    } else if (oauthError === "email_not_found") {
      setErrors({ general: "Google account did not return an email address." });
    }
  }, []);

  const setdata = (e: ChangeEvent<HTMLInputElement>) => {
    setVerify({ ...verify, [e.target.name]: e.target.value });
    setErrors((prev) => ({ ...prev, [e.target.name]: "", general: "" }));
  };

  const googleAuthUrl = `${API_BASE_URL}/auth/google`;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    try {
      setErrors({});
      if (!verify.email.trim() || !verify.password) {
        setErrors({ general: "Email and password are required" });
        return;
      }
      setSubmitting(true);
      const res = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(verify),
        credentials: "include",
      });
      const result = await res.json();
      if (!res.ok || !result.success || !result.token) {
        const errorObj: ErrorType = {};
        if (result.errors && Array.isArray(result.errors)) {
          result.errors.forEach((err: { path?: string; msg?: string }) => {
            if (err.path && err.msg) {
              errorObj[err.path as keyof ErrorType] = err.msg;
            }
          });
        }
        if (!result.errors && result.message) {
          errorObj.general = result.message;
        }
        if (!errorObj.general && Object.keys(errorObj).length === 0) {
          errorObj.general = "Invalid email or password";
        }
        setErrors(errorObj);
        return;
      }
      localStorage.setItem("token", result.token);
      setAuthTokenCookie(result.token);
      const params = new URLSearchParams(window.location.search);
      const cb = params.get("callbackUrl") || "";
      const safeTarget = cb.startsWith("/") && !cb.startsWith("//") ? cb : "/profile/home";
      router.push(safeTarget);
    } catch {
      setErrors({ general: "Server error, please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF5] text-[#172B20]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#E2EADF] shadow-sm p-6 sm:p-8">
          <div className="text-center mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#172B20]">
              Welcome back
            </h1>
            <p className="text-sm text-[#647568] mt-1">
              Sign in to access your Unvision AI dashboard.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-[#172B20] mb-1.5">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                name="email"
                value={verify.email}
                onChange={setdata}
                required
                placeholder="you@example.com"
                className="w-full bg-white px-3.5 py-2.5 rounded-xl border border-[#E2EADF] text-sm text-[#172B20] focus:outline-none focus:ring-2 focus:ring-[#1E5631]/25 focus:border-[#1E5631]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-xs font-semibold text-[#172B20]">
                  Password
                </label>
                <Link href="/reset-password" className="text-xs font-semibold text-[#1E5631] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={verify.password}
                  onChange={setdata}
                  required
                  placeholder="Enter your password"
                  className="w-full bg-white px-3.5 py-2.5 pr-10 rounded-xl border border-[#E2EADF] text-sm text-[#172B20] focus:outline-none focus:ring-2 focus:ring-[#1E5631]/25 focus:border-[#1E5631]"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#647568] hover:text-[#172B20] cursor-pointer"
                >
                  <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} className="w-4 h-4" />
                </button>
              </div>
            </div>

            {errors.general && (
              <p className="text-red-700 text-xs bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-center">
                {errors.general}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl bg-[#123B2A] hover:bg-[#1E5631] text-white font-semibold text-sm disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-[#E2EADF] space-y-4 text-center">
            <button
              type="button"
              onClick={() => (window.location.href = googleAuthUrl)}
              className="w-full py-2.5 px-4 rounded-xl border border-[#E2EADF] bg-white hover:bg-[#F7FAF5] text-sm font-semibold text-[#172B20] transition cursor-pointer"
            >
              Continue with Google
            </button>

            <p className="text-sm text-[#647568]">
              Don&apos;t have an account?{" "}
              <Link href="/signup" className="text-[#1E5631] font-semibold hover:underline">
                Create one
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
