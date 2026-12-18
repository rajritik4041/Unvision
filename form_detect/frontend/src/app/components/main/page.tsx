"use client";
import Image from "next/image";
import Link from "next/link";

const steps = [
  {
    icon: "📷",
    title: "1. Capture",
    description: "Snap or upload a clear photo of the animal from your phone or desktop.",
  },
  {
    icon: "🔎",
    title: "2. Classify",
    description: "Our cloud AI model analyzes breed traits and health indicators in seconds.",
  },
  {
    icon: "📋",
    title: "3. Report",
    description: "Receive instant breed identification, confidence insights, and history tracking.",
  },
];

const features = [
  {
    icon: "🐄",
    title: "Accurate Breed Recognition",
    description: "Identifies animal breeds using color, body shape, horns, and facial features.",
  },
  {
    icon: "📊",
    title: "Breed-Specific Guidance",
    description: "Provides insights like milk production estimates, feeding guidance, and care tips.",
  },
  {
    icon: "⚡",
    title: "Fast & Lightweight",
    description: "Optimized for low-bandwidth rural connections with fast image inference.",
  },
  {
    icon: "☁️",
    title: "Cloud History & Reports",
    description: "Securely stores analysis history in your account for farm records and schemes.",
  },
  {
    icon: "🤖",
    title: "AI Assistant",
    description: "Built-in Unvision Assistant helps answer livestock and dairy farming questions.",
  },
  {
    icon: "🌾",
    title: "Designed for Farmers",
    description: "Clean, accessible interface built for dairy farmers, breeders, and researchers.",
  },
];

const testimonials = [
  {
    message: "This technology has significantly improved our dairy business operations.",
    name: "Ramesh Yadav",
    role: "Dairy Farmer",
  },
  {
    message: "The breed recognition is very accurate, and the analysis workflow is effortless.",
    name: "Suresh Kumar",
    role: "Livestock Manager",
  },
  {
    message: "We no longer need to wait for specialists just to identify cattle breeds.",
    name: "Pooja Singh",
    role: "Farm Owner",
  },
  {
    message: "Simple interface and fast results make it practical for everyday farm use.",
    name: "Sunita Devi",
    role: "Small-Scale Farmer",
  },
];

export default function MainLanding() {
  return (
    <div className="bg-[#F7FAF5] text-[#172B20] w-full">
      {/* Hero Section with optimized above-the-fold WebP LCP image */}
      <section className="relative w-full min-h-[460px] sm:min-h-[520px] flex items-center justify-center overflow-hidden bg-[#123B2A]">
        <Image
          src="/images/1.webp"
          alt="Unvision AI-powered livestock and agriculture platform"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#123B2A]/72" aria-hidden="true" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center text-white">
          <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold tracking-wide uppercase bg-[#A3D977]/20 text-[#A3D977] border border-[#A3D977]/30 mb-4">
            AI Livestock & Agriculture Platform
          </span>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
            Smart Breed Recognition for Modern Farming
          </h1>
          <p className="mt-4 text-base sm:text-xl text-white/85 max-w-2xl mx-auto leading-relaxed">
            Identify cattle breeds, monitor livestock health, and track analysis history in seconds with Unvision AI.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/signup"
              className="px-6 py-3 rounded-xl bg-[#A3D977] text-[#123B2A] font-semibold text-base hover:bg-[#95ce66] transition shadow-sm"
            >
              Get Started Free
            </Link>
            <Link
              href="/about"
              className="px-6 py-3 rounded-xl bg-white/10 text-white font-semibold text-base border border-white/25 hover:bg-white/20 transition"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#172B20]">
            Learn How It Works
          </h2>
          <p className="mt-3 text-[#647568] text-base">
            Three simple steps from photo capture to actionable livestock insights.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-6 border border-[#E2EADF] shadow-sm hover:shadow-md transition"
            >
              <div className="flex justify-center items-center w-14 h-14 mx-auto rounded-xl bg-[#F7FAF5] border border-[#E2EADF] text-2xl mb-4">
                {item.icon}
              </div>
              <h3 className="text-lg font-semibold text-center text-[#172B20] mb-2">
                {item.title}
              </h3>
              <p className="text-[#647568] text-center text-sm leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Features & Benefits */}
      <section className="bg-white border-y border-[#E2EADF] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#172B20]">
              Features &amp; Benefits
            </h2>
            <p className="mt-3 text-[#647568] text-base">
              Built for accuracy, speed, and everyday usability in agricultural environments.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((item, idx) => (
              <div
                key={idx}
                className="bg-[#F7FAF5] rounded-2xl p-6 border border-[#E2EADF] hover:border-[#1E5631]/40 transition"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-white border border-[#E2EADF] text-xl">
                    {item.icon}
                  </span>
                  <h3 className="text-lg font-semibold text-[#172B20]">
                    {item.title}
                  </h3>
                </div>
                <p className="text-[#647568] text-sm leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#172B20]">
            Trusted by Farmers &amp; Breeders
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {testimonials.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-6 border border-[#E2EADF] shadow-sm"
            >
              <p className="text-[#172B20] text-base leading-relaxed mb-4">
                &ldquo;{item.message}&rdquo;
              </p>
              <div>
                <h3 className="font-semibold text-sm text-[#123B2A]">{item.name}</h3>
                <p className="text-xs text-[#647568]">{item.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
