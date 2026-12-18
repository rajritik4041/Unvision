"use client";
import React from "react";
import Image from "next/image";
import Navbar from "@/app/components/navbar/page";
import Footer from "@/app/components/footer/page";

const features = [
  {
    img: "/uploads/login.png",
    title: "Login & Authentication",
    desc: "Clean mobile-friendly login UI with JWT and Google OAuth authentication.",
  },
  {
    img: "/uploads/home.png",
    title: "Dashboard Home",
    desc: "Unified farmer dashboard with quick navigation and AI assistant.",
  },
  {
    img: "/uploads/analys.png",
    title: "AI Image Analysis",
    desc: "Upload or capture animal photos for fast breed recognition.",
  },
  {
    img: "/uploads/history.png",
    title: "Prediction History",
    desc: "Track all previous predictions and confidence scores in one place.",
  },
  {
    img: "/uploads/reset.png",
    title: "Password Recovery",
    desc: "Secure OTP, email link, and password update workflows.",
  },
  {
    img: "/uploads/help.png",
    title: "Support & Help",
    desc: "Documentation and direct support system for farmers and teams.",
  },
];

export default function ReviewsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF7] text-[#172B20]">
      <Navbar />

      <main className="flex-1">
        <section className="relative w-full h-[320px] sm:h-[380px] overflow-hidden bg-[#14532D] flex items-center justify-center">
          <Image
            src="/images/2.webp"
            alt="Unvision Platform Showcase"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[#14532D]/75" aria-hidden="true" />
          <div className="relative z-10 text-center px-4 text-white max-w-2xl">
            <h1 className="text-3xl sm:text-5xl font-bold">Welcome to Unvision</h1>
            <p className="mt-3 text-base sm:text-lg text-white/85">
              Smart platform for AI breed analysis, history tracking, and farm insights.
            </p>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <h2 className="text-2xl sm:text-4xl font-bold text-center text-[#172B20] mb-10">
            Platform Features &amp; Walkthrough
          </h2>

          <div className="grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-6">
            {features.map((item, i) => (
              <div key={i} className="unvision-card p-5 text-center hover:shadow-md transition">
                <img
                  src={item.img}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-44 object-contain rounded-xl bg-[#F7FAF7] border border-[#E2EADF] mb-4"
                />
                <h3 className="text-lg font-semibold text-[#14532D] mb-1.5">{item.title}</h3>
                <p className="text-sm text-[#647568]">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
