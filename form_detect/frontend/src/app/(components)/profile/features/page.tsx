"use client";
import Link from "next/link";
import React from "react";
import Navbar from "@/app/components/navbar/page";
import Footer from "@/app/components/footer/page";

const featureCards = [
  {
    img: "https://cdn.iconsax.io/icons/free/rounded/business/bold/personalcard_user-profile-contact-information-id-card-temp.webp",
    title: "Identify Breeds Instantly",
    desc: "Detect animal breeds quickly using AI-powered image recognition.",
  },
  {
    img: "https://cdn.iconsax.io/icons/free/rounded/location/bold/global-search_find-query-explore-search-results-information-temp.webp",
    title: "Smart Disease Detection",
    desc: "Analyze animal health and detect possible issues early for better care.",
  },
  {
    img: "https://cdn.iconsax.io/icons/pro/rounded/travel/linear/search_magnifying-glass-find-query-locate-discover-information-temp.webp",
    title: "Detailed Insights",
    desc: "Get detailed reports including breed info, confidence, and care recommendations.",
  },
  {
    img: "https://cdn.iconsax.io/icons/pro/rounded/essential/linear/question-mark-circle_help-information-query-support-assistance-faq-temp.webp",
    title: "Easy to Use",
    desc: "Simple interface designed for farmers and livestock managers with fast results.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF7] text-[#172B20]">
      <Navbar />

      <main className="flex-1">
        <div className="bg-[#14532D] text-white text-center py-14 px-4">
          <h1 className="text-3xl sm:text-5xl font-bold">Features &amp; Benefits</h1>
          <p className="text-white/80 mt-3 max-w-2xl mx-auto text-sm sm:text-base">
            AI-powered solutions for animal detection and smart livestock management.
          </p>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {featureCards.map((card, i) => (
            <div key={i} className="unvision-card p-6 text-center hover:shadow-md transition">
              <img src={card.img} alt={card.title} className="w-14 h-14 mx-auto mb-4 object-contain" />
              <h2 className="text-lg font-semibold text-[#14532D] mb-2">{card.title}</h2>
              <p className="text-sm text-[#647568] leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>

        <div className="flex justify-center pb-12">
          <Link href="/profile/home" className="btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
