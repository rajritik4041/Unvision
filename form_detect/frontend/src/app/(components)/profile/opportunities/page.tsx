"use client";
import React from "react";
import Navbar from "@/app/components/navbar/page";
import Footer from "@/app/components/footer/page";

const opportunities = [
  {
    title: "Internships",
    description:
      "Explore internship opportunities in Artificial Intelligence, Machine Learning, and Web Development to gain practical industry experience.",
  },
  {
    title: "Job Opportunities",
    description:
      "Discover openings in agricultural technology teams working on AI, computer vision, and smart farm solutions.",
  },
  {
    title: "Research Projects",
    description:
      "Participate in innovative research focused on livestock breed recognition, disease detection, and smart farming.",
  },
];

const awarenessPoints = [
  "Spreading awareness about livestock health and modern agricultural technologies",
  "Using artificial intelligence to support smarter, data-driven farming practices",
  "Educating farmers, students, and agricultural enthusiasts",
  "Highlighting the importance of early disease and breed identification",
  "Promoting sustainable farm and herd management techniques",
  "Providing timely insights for better dairy and agricultural decisions",
];

export default function ProfileOpportunitiesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF7] text-[#172B20]">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#172B20]">
            Opportunities
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#647568]">
            Collaborate with Unvision across research, engineering, and agricultural innovation.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {opportunities.map((item, idx) => (
            <div key={idx} className="unvision-card p-6 hover:shadow-md transition">
              <h2 className="text-lg font-bold text-[#14532D] mb-2">{item.title}</h2>
              <p className="text-sm text-[#647568] leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 unvision-card p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-[#14532D] mb-6 text-center">
            Awareness &amp; Education
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {awarenessPoints.map((point, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-4 rounded-xl bg-[#F7FAF7] border border-[#E2EADF]"
              >
                <span className="text-[#16A34A] font-bold mt-0.5">✓</span>
                <p className="text-sm text-[#172B20]">{point}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
