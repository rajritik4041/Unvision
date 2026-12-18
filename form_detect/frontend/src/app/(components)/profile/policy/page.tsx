"use client";
import React from "react";
import Navbar from "@/app/components/navbar/page";
import Footer from "@/app/components/footer/page";

type PolicySection = {
  title: string;
  description?: string;
  points?: string[];
};

const privacySections: PolicySection[] = [
  {
    title: "1. Analytics Services",
    description:
      "We use analytics services to understand how users interact with our platform and improve reliability.",
    points: [
      "Pages visited",
      "Time spent on website",
      "Device and browser information",
      "Helps improve platform performance",
    ],
  },
  {
    title: "2. Cookies & Preferences",
    description:
      "Essential cookies keep your session secure and preserve authentication state.",
    points: [
      "Secure session management",
      "CSRF protection tokens",
      "Non-personal usage metrics",
      "Preference persistence",
    ],
  },
  {
    title: "3. Image & Prediction Data",
    description:
      "Uploaded images are processed for AI breed recognition and stored in your account history.",
    points: [
      "Used to display prediction history",
      "Protected behind authenticated routes",
      "Never sold to third parties",
    ],
  },
  {
    title: "4. User Control",
    description:
      "Users have full control over their account data and browser cookie preferences.",
    points: [
      "Update profile information anytime",
      "Clear chat or session cookies on sign out",
      "Contact support for account requests",
    ],
  },
];

export default function PolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF7] text-[#172B20]">
      <Navbar />

      <main className="flex-1">
        <div className="w-full bg-[#14532D] text-white text-center py-14 px-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#84CC16]">Legal</p>
          <h1 className="text-3xl sm:text-4xl font-bold mt-2">Privacy Policy</h1>
          <p className="text-white/80 mt-2 text-sm sm:text-base max-w-xl mx-auto">
            How Unvision handles your account information, uploads, and session security.
          </p>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid md:grid-cols-2 gap-6">
          {privacySections.map((section, idx) => (
            <div key={idx} className="unvision-card p-6">
              <h2 className="text-lg font-bold text-[#14532D] mb-2">{section.title}</h2>
              {section.description && (
                <p className="text-sm text-[#647568] mb-3 leading-relaxed">{section.description}</p>
              )}
              {section.points && (
                <ul className="list-disc pl-5 space-y-1 text-sm text-[#172B20]">
                  {section.points.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
