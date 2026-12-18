"use client";
import React from "react";
import Link from "next/link";
import Navbar from "@/app/components/navbar/page";
import Footer from "@/app/components/footer/page";

const helpCards = [
  {
    img: "https://cdn-icons-png.flaticon.com/128/15453/15453140.png",
    title: "Read Documentation",
    desc: "Learn how to use Unvision AI including setup, image upload, prediction results, and history.",
  },
  {
    img: "https://cdn-icons-png.flaticon.com/128/18992/18992261.png",
    title: "Ask the Community",
    desc: "Connect with farmers and developers. Ask questions, solve issues, and share experiences.",
  },
  {
    img: "https://cdn-icons-png.flaticon.com/128/316/316376.png",
    title: "Share a Tip",
    desc: "Share your knowledge on livestock care, image capture quality, and best practices.",
  },
];

const accountTools = [
  {
    img: "https://cdn-icons-png.flaticon.com/128/3135/3135715.png",
    title: "My Account",
    desc: "Manage your account settings",
  },
  {
    img: "https://cdn-icons-png.flaticon.com/128/4144/4144845.png",
    title: "Notifications",
    desc: "Control your communications",
  },
  {
    img: "https://cdn-icons-png.flaticon.com/128/7945/7945013.png",
    title: "Contacts",
    desc: "Reach support directly",
  },
  {
    img: "https://cdn-icons-png.flaticon.com/128/3745/3745205.png",
    title: "AI Workflow",
    desc: "Automate breed analysis",
  },
];

export default function HelpPage() {
  return (
    <div className="bg-[#F7FAF7] text-[#172B20] min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="w-full bg-[#14532D] py-16 text-center px-4 text-white">
          <h1 className="font-bold text-3xl sm:text-5xl mb-6">
            How can we help you today?
          </h1>
          <Link
            href="/profile/contactus"
            className="inline-block bg-[#DCFCE7] text-[#14532D] px-6 py-3 rounded-xl font-semibold shadow-sm hover:bg-[#bbf7d0] transition"
          >
            Contact Support
          </Link>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid md:grid-cols-3 gap-6">
          {helpCards.map((card, i) => (
            <div key={i} className="unvision-card p-6 text-center hover:shadow-md transition">
              <img src={card.img} alt={card.title} className="w-14 h-14 mx-auto mb-4" />
              <h2 className="text-lg font-semibold mb-2 text-[#14532D]">{card.title}</h2>
              <p className="text-[#647568] text-sm leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>

        <div className="text-center space-y-2 pb-12">
          <Link href="/profile/about" className="text-[#166534] text-base font-semibold hover:underline block">
            About Unvision
          </Link>
          <Link href="/profile/Terms&Condition" className="text-[#166534] text-base font-semibold hover:underline block">
            Terms &amp; Conditions
          </Link>
        </div>

        <div className="py-14 bg-white border-t border-[#E2EADF]">
          <h2 className="text-center text-2xl sm:text-3xl font-bold text-[#172B20] mb-10">
            Account &amp; Tools
          </h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6 max-w-6xl mx-auto px-4">
            {accountTools.map((item, i) => (
              <div key={i} className="bg-[#F7FAF7] border border-[#E2EADF] p-5 rounded-2xl text-center">
                <img src={item.img} alt={item.title} className="w-12 h-12 mx-auto mb-3" />
                <h3 className="font-semibold text-[#14532D] text-sm">{item.title}</h3>
                <p className="text-xs text-[#647568] mt-1">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
