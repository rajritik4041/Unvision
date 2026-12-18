"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/app/components/navbar/page";
import Footer from "@/app/components/footer/page";
import { clearAuthTokenCookie, setAuthTokenCookie } from "@/lib/auth-cookie";
import { API_BASE_URL } from "@/services/api";

type UserType = {
  name: string;
  subject: string;
  message: string;
  email: string;
};

export default function ProfileContactPage() {
  const router = useRouter();
  const [verify, setVerify] = useState<{ email: string }>({ email: "" });
  const [user, setUser] = useState<UserType>({
    name: "",
    subject: "",
    message: "",
    email: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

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
        const res = await fetch(`${API_BASE_URL}/profile/home/contactus`, {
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
          setVerify({ email: data.user.email });
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchProfile();
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setStatusMsg(null);

    try {
      const payload = { ...user, email: verify.email || user.email };
      const res = await fetch("/api/send-mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setStatusMsg({ type: "error", text: data?.message || "Failed to send message." });
        return;
      }
      setStatusMsg({ type: "success", text: "Message sent successfully!" });
      setUser({ name: "", subject: "", message: "", email: "" });
    } catch {
      setStatusMsg({ type: "error", text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF7] text-[#172B20]">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 grid md:grid-cols-2 gap-8">
        <div className="unvision-card p-6 sm:p-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#14532D] mb-2">Contact Support</h1>
          <p className="text-sm text-[#647568] mb-6">
            Send a message directly from your Unvision account.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-xs font-semibold text-[#172B20] mb-1.5">
                Name
              </label>
              <input
                id="name"
                type="text"
                name="name"
                value={user.name}
                onChange={handleChange}
                required
                placeholder="Your name"
                className="unvision-input"
              />
            </div>
            <div>
              <label htmlFor="subject" className="block text-xs font-semibold text-[#172B20] mb-1.5">
                Subject
              </label>
              <input
                id="subject"
                type="text"
                name="subject"
                value={user.subject}
                onChange={handleChange}
                required
                placeholder="Subject"
                className="unvision-input"
              />
            </div>
            <div>
              <label htmlFor="message" className="block text-xs font-semibold text-[#172B20] mb-1.5">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                value={user.message}
                onChange={handleChange}
                required
                rows={5}
                placeholder="Describe your question or issue..."
                className="unvision-input"
              />
            </div>

            {statusMsg && (
              <p
                className={`text-xs rounded-lg px-3 py-2 ${
                  statusMsg.type === "success"
                    ? "bg-[#DCFCE7] text-[#14532D] font-semibold"
                    : "bg-red-50 text-[#DC2626]"
                }`}
              >
                {statusMsg.text}
              </p>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full text-sm">
              {submitting ? "Sending..." : "Submit"}
            </button>
          </form>
        </div>

        <div className="space-y-4">
          <div className="unvision-card p-6">
            <h2 className="font-bold text-[#14532D] text-base">Raj Ritik Varma</h2>
            <p className="text-xs text-[#647568] mb-2">Full Stack Developer</p>
            <p className="text-sm">
              <b>Phone:</b>{" "}
              <a href="tel:+919236134041" className="text-[#166534] hover:underline">
                +91 9236134041
              </a>
            </p>
            <p className="text-sm">
              <b>Email:</b>{" "}
              <a href="mailto:rajritik.4041@gmail.com" className="text-[#166534] hover:underline">
                rajritik.4041@gmail.com
              </a>
            </p>
          </div>

          <div className="unvision-card p-6">
            <h2 className="font-bold text-[#14532D] text-base">Piyush Asthana</h2>
            <p className="text-xs text-[#647568] mb-2">Frontend Developer</p>
            <p className="text-sm">
              <b>Phone:</b>{" "}
              <a href="tel:+918808273389" className="text-[#166534] hover:underline">
                +91 8808273389
              </a>
            </p>
            <p className="text-sm">
              <b>Email:</b>{" "}
              <a href="mailto:piyushasthana444@gmail.com" className="text-[#166534] hover:underline">
                piyushasthana444@gmail.com
              </a>
            </p>
          </div>

          <div className="unvision-card overflow-hidden">
            <iframe
              title="MCAET Location Map"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d28575.147711201524!2d82.45505332946779!3d26.4591628317306!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x399093cbf6ffffff%3A0xe886e928b8f0a1e7!2sMahamaya%20College%20of%20Agricultural%20Engineering%20And%20Technology!5e0!3m2!1sen!2sin!4v1777310546262!5m2!1sen!2sin"
              loading="lazy"
              className="w-full h-56"
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
