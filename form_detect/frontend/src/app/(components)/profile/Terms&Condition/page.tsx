"use client";
import Link from "next/link";
import React from "react";
import Navbar from "@/app/components/navbar/page";
import Footer from "@/app/components/footer/page";

const termsItems = [
  {
    title: "Acceptance of Terms",
    body: "By using this platform, you agree to follow all terms and conditions. If you do not agree, please do not use the service.",
  },
  {
    title: "Purpose of the Service",
    body: "This system uses AI to analyze images and provide breed and livestock predictions for informational and agricultural support.",
  },
  {
    title: "User Responsibilities",
    body: "Users must provide accurate data, use the system responsibly, and not misuse or attempt to disrupt the platform.",
  },
  {
    title: "Advisory Disclaimer",
    body: "Results are AI-based predictions and should not replace licensed veterinary advice. Consult professionals for critical livestock health decisions.",
  },
  {
    title: "Data Privacy",
    body: "User data is handled securely and used only for providing and improving platform services.",
  },
  {
    title: "Limitation of Liability",
    body: "We are not liable for decisions made solely on automated model predictions.",
  },
  {
    title: "System Availability",
    body: "We strive for high availability, though the system may be updated or maintained periodically.",
  },
  {
    title: "Intellectual Property",
    body: "All content, design, and software belong to Unvision and cannot be reused without permission.",
  },
  {
    title: "Changes to Terms",
    body: "Terms may be updated periodically. Continued use indicates acceptance of updated terms.",
  },
  {
    title: "Contact Information",
    body: "For questions regarding these terms, please contact us via our support page.",
  },
];

export default function TermsPage() {
  return (
    <div className="bg-[#F7FAF7] text-[#172B20] min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="w-full bg-[#14532D] text-white text-center py-14 px-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#84CC16]">Legal</p>
          <h1 className="text-3xl sm:text-4xl font-bold mt-2">Terms &amp; Conditions</h1>
          <p className="text-white/80 mt-2 text-sm sm:text-base">
            Please read these terms carefully before using our platform.
          </p>
          <p className="text-xs text-white/65 mt-2">Last Updated: April 20, 2026</p>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid md:grid-cols-2 gap-6">
          {termsItems.map((item, index) => (
            <div key={index} className="unvision-card p-6 hover:shadow-md transition">
              <h2 className="font-semibold text-[#14532D] mb-2">
                {index + 1}. {item.title}
              </h2>
              <p className="text-[#647568] text-sm leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>

        <div className="text-center pb-12">
          <Link href="/profile/contactus" className="btn-primary inline-block">
            Contact Support
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
