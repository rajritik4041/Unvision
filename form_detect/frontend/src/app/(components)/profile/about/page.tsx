"use client";
import React from "react";
import Link from "next/link";
import Navbar from "@/app/components/navbar/page";
import Footer from "@/app/components/footer/page";
import { FaLeaf, FaChartLine } from "react-icons/fa";

export default function ProfileAboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF7] text-[#172B20]">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 unvision-card p-6 sm:p-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#172B20] mb-4 flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#14532D] flex items-center justify-center">
                <FaLeaf />
              </span>
              About Unvision
            </h1>

            <div className="text-[#647568] space-y-4 leading-relaxed text-sm sm:text-base">
              <p>
                Unvision is an AI-powered platform designed to transform animal recognition and
                cattle breed identification using modern machine learning technology.
              </p>
              <p>
                It helps farmers, livestock managers, researchers, and animal enthusiasts identify
                different breeds with high accuracy by simply uploading an image.
              </p>
              <p>Looking ahead, Unvision aims to expand with features such as:</p>
              <ul className="list-disc pl-5 space-y-1 text-[#172B20]">
                <li>Animal health monitoring</li>
                <li>Disease detection</li>
                <li>Productivity analysis</li>
                <li>Smart livestock management solutions</li>
              </ul>
              <p>
                By enabling data-driven decisions, Unvision supports farmers in improving
                efficiency and productivity across agriculture and dairy sectors.
              </p>
            </div>

            <div className="mt-6 rounded-xl overflow-hidden border border-[#E2EADF]">
              <iframe
                title="Unvision Location"
                src="https://www.google.com/maps?q=26.459274,82.493032&z=15&output=embed"
                className="w-full h-64"
                loading="lazy"
              />
            </div>

            <div className="mt-6 flex justify-center">
              <Link href="/profile/contactus" className="btn-primary inline-block">
                Contact Us
              </Link>
            </div>
          </div>

          <div className="unvision-card p-6 sm:p-8 flex flex-col gap-6">
            <div>
              <h2 className="text-xl font-bold text-[#14532D] mb-3 flex items-center gap-2">
                <FaChartLine className="text-[#15803D]" />
                Achievements
              </h2>
              <ul className="space-y-2.5 text-sm text-[#172B20]">
                <li className="flex items-center gap-2">
                  <span className="text-[#16A34A] font-bold">✓</span> Accurate breed detection
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#16A34A] font-bold">✓</span> Fast AI-based predictions
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#16A34A] font-bold">✓</span> User-friendly interface
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-[#16A34A] font-bold">✓</span> Real-time image analysis
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-[#E2EADF]">
              <h2 className="text-xl font-bold text-[#14532D] mb-2">What&apos;s Next?</h2>
              <p className="text-sm text-[#647568] leading-relaxed">
                We aim to expand Unvision with real-time livestock health monitoring, treatment
                suggestions, and advanced farm analytics for modern agriculture.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
