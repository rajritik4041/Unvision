"use client";
import { useParams, useRouter } from "next/navigation";
import { ChangeEvent, useState } from "react";
import Navbar from "@/app/components/navbar/page";
import Footer from "@/app/components/footer/page";
import { API_BASE_URL } from "@/services/api";

export default function ResetPasswordByIdPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [verify, setVerify] = useState({ password: "", ccpassword: "" });

  const setdata = (e: ChangeEvent<HTMLInputElement>) => {
    setVerify({ ...verify, [e.target.name]: e.target.value });
    setErrorMsg("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg("");
    setSuccessMsg("");

    if (verify.password !== verify.ccpassword) {
      setErrorMsg("Passwords do not match");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch(`${API_BASE_URL}/reset-password/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password: verify.password,
          confirmPassword: verify.ccpassword,
        }),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        const detailMsg = Array.isArray(data?.detail)
          ? data.detail[0]?.msg?.replace("Value error, ", "")
          : data?.detail || data?.message;
        setErrorMsg(detailMsg || "Password reset failed");
        return;
      }

      await fetch("/api/send-reset-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
        credentials: "include",
      }).catch(() => {});

      setSuccessMsg("Password updated! Redirecting to login...");
      setTimeout(() => router.push("/login"), 1200);
    } catch {
      setErrorMsg("Server error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF7] text-[#172B20]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="unvision-card w-full max-w-md p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-[#14532D] text-center mb-6">
            Set New Password
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="password" className="block text-xs font-semibold mb-1.5">
                New Password
              </label>
              <input
                id="password"
                type="password"
                name="password"
                value={verify.password}
                onChange={setdata}
                required
                className="unvision-input"
              />
            </div>

            <div>
              <label htmlFor="ccpassword" className="block text-xs font-semibold mb-1.5">
                Confirm Password
              </label>
              <input
                id="ccpassword"
                type="password"
                name="ccpassword"
                value={verify.ccpassword}
                onChange={setdata}
                required
                className="unvision-input"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-[#DC2626] bg-red-50 rounded-lg px-3 py-2">{errorMsg}</p>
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
        </div>
      </main>

      <Footer />
    </div>
  );
}
