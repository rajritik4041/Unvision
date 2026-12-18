"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { setAuthTokenCookie, clearAuthTokenCookie } from "@/lib/auth-cookie";
import { API_BASE_URL } from "@/services/api";
import Navbar from "@/app/components/navbar/page";
import Footer from "@/app/components/footer/page";
import ChatBot from "../ChatBot/page";

const steps = [
  {
    icon: "📷",
    title: "1. Capture",
    description: "Farmer snaps or uploads a photo of the animal",
  },
  {
    icon: "🔎",
    title: "2. Classify",
    description: "AI model analyzes breed traits in seconds",
  },
  {
    icon: "📋",
    title: "3. Report",
    description: "Receive breed info, confidence, and saved history",
  },
];

const features = [
  {
    title: "Accurate Breed Recognition",
    description: "Identifies animal breeds using color, body shape, horns, and facial features.",
  },
  {
    title: "Breed-Specific Guidance",
    description: "Provides insights like milk production estimates, feeding guidance, and care tips.",
  },
  {
    title: "Lightweight & Fast",
    description: "Optimized for rural connections with fast image compression and cloud inference.",
  },
  {
    title: "Cloud History & Reports",
    description: "Stores predictions in your account for farm records and government schemes.",
  },
  {
    title: "Self-Improving AI",
    description: "Continuously improves accuracy with modern livestock datasets.",
  },
  {
    title: "Designed for Farmers",
    description: "Clean, high-contrast interface built for everyday farm use.",
  },
];

const testimonials = [
  {
    message: "This technology has significantly improved our dairy business operations.",
    name: "Ramesh Yadav",
    role: "Dairy Farmer",
  },
  {
    message: "The breed recognition is very accurate, and the workflow is effortless.",
    name: "Suresh Kumar",
    role: "Livestock Manager",
  },
  {
    message: "We no longer need to rely on specialists just to identify animal breeds.",
    name: "Pooja Singh",
    role: "Farm Owner",
  },
  {
    message: "Simple interface and fast results make it practical for rural farmers.",
    name: "Sunita Devi",
    role: "Small-Scale Farmer",
  },
];

export default function ProfileHome() {
  const router = useRouter();
  const [user, setUser] = useState<{ first_name?: string } | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const params = new URLSearchParams(window.location.search);
      const urlToken = params.get("token");

      if (urlToken) {
        localStorage.setItem("token", urlToken);
        setAuthTokenCookie(urlToken);
        window.history.replaceState({}, document.title, "/profile/home");
      }

      const token = localStorage.getItem("token");
      try {
        const headers: HeadersInit = {};
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }
        const res = await fetch(`${API_BASE_URL}/profile/home`, {
          headers,
          credentials: "include",
        });
        if (res.status === 401) {
          localStorage.removeItem("token");
          clearAuthTokenCookie();
          router.push("/login");
          return;
        }
        const data = await res.json();
        if (data?.success) {
          setUser(data.user);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchProfile();
  }, [router]);

  return (
    <div className="bg-[#F7FAF5] text-[#172B20] w-full min-h-screen flex flex-col">
      <Navbar />
      <ChatBot />

      <main className="flex-1">
        {/* Dashboard Hero */}
        <section className="relative w-full min-h-[380px] flex items-center justify-center overflow-hidden bg-[#123B2A]">
          <Image
            src="/images/1.webp"
            alt="Unvision Livestock Dashboard"
            fill
            priority
            fetchPriority="high"
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-[#123B2A]/75" aria-hidden="true" />

          <div className="relative z-10 max-w-4xl mx-auto px-4 py-14 text-center text-white">
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
              Welcome{user?.first_name ? `, ${user.first_name}` : " to Unvision"}
            </h1>
            <p className="mt-3 text-base sm:text-xl text-white/85">
              AI-Powered Image-Based Animal Recognition System
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-4">
              <Link
                href="/profile/analyze"
                className="px-6 py-3 rounded-xl bg-[#A3D977] text-[#123B2A] font-semibold text-sm sm:text-base hover:bg-[#95ce66] transition shadow-sm"
              >
                Upload Image to Analyze
              </Link>
              <Link
                href="/profile/history"
                className="px-6 py-3 rounded-xl bg-white/10 text-white font-semibold text-sm sm:text-base border border-white/25 hover:bg-white/20 transition"
              >
                View History
              </Link>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <h2 className="text-2xl sm:text-4xl font-bold text-center text-[#172B20] mb-8">
            Learn How It Works
          </h2>
          <div className="grid md:grid-cols-3 grid-cols-1 gap-6">
            {steps.map((item, index) => (
              <div
                key={index}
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

        {/* Features */}
        <section className="bg-white border-y border-[#E2EADF] py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-4xl font-bold text-center text-[#172B20] mb-8">
              Features &amp; Benefits
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 grid-cols-1 gap-6">
              {features.map((item, index) => (
                <div
                  key={index}
                  className="bg-[#F7FAF5] rounded-2xl p-6 border border-[#E2EADF]"
                >
                  <h3 className="text-lg font-semibold text-[#172B20] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-[#647568] text-sm leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <h2 className="text-2xl sm:text-4xl font-bold text-center text-[#172B20] mb-8">
            What Farmers Say
          </h2>
          <div className="grid md:grid-cols-2 grid-cols-1 gap-6">
            {testimonials.map((item, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-6 border border-[#E2EADF] shadow-sm"
              >
                <p className="text-[#172B20] text-base leading-relaxed mb-4">
                  &ldquo;{item.message}&rdquo;
                </p>
                <h3 className="text-sm font-semibold text-[#123B2A]">{item.name}</h3>
                <p className="text-xs text-[#647568]">{item.role}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
