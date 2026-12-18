"use client";
import React, { useState } from "react";
import Link from "next/link";
import Navbar from "@/app/components/navbar/page";
import Footer from "@/app/components/footer/page";

type UserType = {
  name: string;
  subject: string;
  message: string;
  email: string;
};

export default function ContactPage() {
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [user, setUser] = useState<UserType>({
    name: "",
    subject: "",
    message: "",
    email: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setStatusMsg(null);

    try {
      const res = await fetch("/api/send-mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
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
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF7] text-[#172B20]">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 grid md:grid-cols-2 gap-8">
        <div className="unvision-card p-6 sm:p-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#14532D] mb-2">Contact Us</h1>
          <p className="text-sm text-[#647568] mb-6">
            Have questions about Unvision AI? Send us a message and our team will respond shortly.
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
                placeholder="Your full name"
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
                placeholder="How can we help?"
                className="unvision-input"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-[#172B20] mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                name="email"
                value={user.email}
                onChange={handleChange}
                required
                placeholder="you@example.com"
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
                rows={4}
                placeholder="Write your message..."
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

            <div className="flex items-center gap-3 pt-2">
              <Link href="/" className="btn-outline text-sm">
                Back
              </Link>
              <button type="submit" disabled={loading} className="btn-primary flex-1 text-sm">
                {loading ? "Sending..." : "Send Message"}
              </button>
            </div>
          </form>
        </div>

        <div className="space-y-4">
          <div className="unvision-card p-6">
            <h2 className="font-bold text-[#14532D] text-lg mb-2">Our Address</h2>
            <p className="text-sm text-[#647568] leading-relaxed">
              Mahamaya College of Agricultural Engineering &amp; Technology, Akbarpur, Ambedkar Nagar,
              U.P. (224122) Near Shiv Baba, Faizabad Marg
            </p>
            <p className="text-sm text-[#172B20] mt-2">
              <b>Phone:</b>{" "}
              <a href="tel:+919076611211" className="text-[#166534] hover:underline">
                +91 9076611211
              </a>
            </p>
            <p className="text-sm text-[#172B20]">
              <b>Email:</b>{" "}
              <a href="mailto:deanmcaet@gmail.com" className="text-[#166534] hover:underline">
                deanmcaet@gmail.com
              </a>
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="unvision-card p-5">
              <h3 className="font-bold text-[#14532D] text-base">Raj Ritik Varma</h3>
              <p className="text-xs text-[#647568] mb-2">Full Stack Developer</p>
              <p className="text-xs text-[#172B20]">
                <b>Phone:</b>{" "}
                <a href="tel:+919236134041" className="text-[#166534] hover:underline">
                  +91 9236134041
                </a>
              </p>
              <p className="text-xs text-[#172B20] break-all">
                <b>Email:</b>{" "}
                <a href="mailto:rajritik.4041@gmail.com" className="text-[#166534] hover:underline">
                  rajritik.4041@gmail.com
                </a>
              </p>
            </div>
            <div className="unvision-card p-5">
              <h3 className="font-bold text-[#14532D] text-base">Piyush Ashthana</h3>
              <p className="text-xs text-[#647568] mb-2">Frontend Developer</p>
              <p className="text-xs text-[#172B20]">
                <b>Phone:</b>{" "}
                <a href="tel:+918808273389" className="text-[#166534] hover:underline">
                  +91 8808273389
                </a>
              </p>
              <p className="text-xs text-[#172B20] break-all">
                <b>Email:</b>{" "}
                <a href="mailto:piyushasthana444@gmail.com" className="text-[#166534] hover:underline">
                  piyushasthana444@gmail.com
                </a>
              </p>
            </div>
          </div>

          <div className="unvision-card overflow-hidden">
            <iframe
              title="MCAET Location Map"
              className="w-full h-56"
              src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7143.71847098584!2d82.49182!3d26.460266!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x399093cbf6ffffff%3A0xe886e928b8f0a1e7!2sMahamaya%20College%20of%20Agricultural%20Engineering%20And%20Technology!5e0!3m2!1sen!2sin!4v1777314401769!5m2!1sen!2sin"
              loading="lazy"
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
