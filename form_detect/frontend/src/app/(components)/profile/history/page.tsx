"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Navbar from "@/app/components/navbar/page";
import Footer from "@/app/components/footer/page";
import { API_BASE_URL, resolveAssetUrl } from "@/services/api";
import { clearAuthTokenCookie } from "@/lib/auth-cookie";

export default function History() {
  const router = useRouter();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API_BASE_URL}/history`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          withCredentials: true,
        });
        setData(Array.isArray(res.data) ? res.data : []);
      } catch (err: any) {
        if (err?.response?.status === 401) {
          localStorage.removeItem("token");
          clearAuthTokenCookie();
          router.replace("/login");
          return;
        }
        setError("Failed to load analysis history.");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [router]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <Navbar />
      <main className="flex-1 py-8 px-4 max-w-7xl w-full mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold text-green-800 mb-6 text-center">
          Analysis History
        </h1>

        {loading && (
          <p className="text-center text-gray-600 py-10">Loading history...</p>
        )}

        {!loading && error && (
          <p className="text-center text-red-600 py-10">{error}</p>
        )}

        {!loading && !error && data.length === 0 && (
          <p className="text-center text-gray-600 py-10">
            No predictions yet. Upload an image in Analyze to see your history here.
          </p>
        )}

        {!loading && !error && data.length > 0 && (
          <div className="grid md:grid-cols-2 grid-cols-1 lg:grid-cols-3 gap-4">
            {data.map((item, index) => (
              <div
                key={item._id || index}
                className="bg-green-200 rounded-3xl py-6 px-4 grid grid-cols-2 shadow"
              >
                <div className="flex items-center justify-center">
                  <img
                    className="w-36 h-36 object-cover rounded-2xl bg-white"
                    src={resolveAssetUrl(item.image_url)}
                    alt={item.label || "Prediction"}
                  />
                </div>
                <div className="flex justify-center flex-1 pl-4 flex-col text-md text-black">
                  <div>
                    <span className="font-bold text-md block">Animal:</span>
                    <span className="text-sm">{item.label}</span>
                  </div>
                  <div className="mt-4">
                    <span className="font-bold text-md block">Confidence:</span>
                    <span className="text-sm">
                      {typeof item.confidence === "number"
                        ? `${(item.confidence * 100).toFixed(2)}%`
                        : item.confidence}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
