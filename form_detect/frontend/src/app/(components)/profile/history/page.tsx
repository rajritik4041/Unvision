"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Navbar from "@/app/components/navbar/page";
import Footer from "@/app/components/footer/page";
import { useAuth } from "@/app/components/AuthProvider/page";
import { API_BASE_URL, resolveAssetUrl } from "@/services/api";
import { clearAuthTokenCookie, getAuthToken } from "@/lib/auth-cookie";

type HistoryItem = {
  _id?: string;
  user_id?: string;
  label?: string;
  confidence?: number;
  image_url?: string;
};

export default function History() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;

    const token = getAuthToken();
    if (!token) {
      router.replace("/login?callbackUrl=/profile/history");
      return;
    }

    const fetchHistory = async () => {
      try {
        const res = await axios.get<HistoryItem[]>(`${API_BASE_URL}/history`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        const items = Array.isArray(res.data) ? res.data : [];
        const filtered = user?._id
          ? items.filter((item) => !item.user_id || item.user_id === user._id)
          : items;
        setData(filtered);
      } catch (err: unknown) {
        const axiosErr = err as { response?: { status?: number } };
        if (axiosErr?.response?.status === 401) {
          localStorage.removeItem("token");
          clearAuthTokenCookie();
          router.replace("/login?callbackUrl=/profile/history");
          return;
        }
        setError("Failed to load analysis history.");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [authLoading, user?._id, router]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF7] text-[#172B20]">
      <Navbar />
      <main className="flex-1 py-10 px-4 max-w-7xl w-full mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#172B20] mb-6 text-center">
          Analysis History
        </h1>

        {loading && (
          <p className="text-center text-[#647568] py-10">Loading history...</p>
        )}

        {!loading && error && (
          <p className="text-center text-[#DC2626] py-10">{error}</p>
        )}

        {!loading && !error && data.length === 0 && (
          <p className="text-center text-[#647568] py-10">
            No predictions yet. Upload an image in Analyze to see your history here.
          </p>
        )}

        {!loading && !error && data.length > 0 && (
          <div className="grid md:grid-cols-2 grid-cols-1 lg:grid-cols-3 gap-4">
            {data.map((item, index) => (
              <div
                key={item._id || index}
                className="bg-white border border-[#E2EADF] rounded-2xl p-5 grid grid-cols-2 gap-4 shadow-sm"
              >
                <div className="flex items-center justify-center">
                  <img
                    className="w-32 h-32 object-cover rounded-xl bg-[#F7FAF7] border border-[#E2EADF]"
                    src={resolveAssetUrl(item.image_url)}
                    alt={item.label || "Prediction"}
                  />
                </div>
                <div className="flex justify-center flex-1 flex-col text-sm text-[#172B20]">
                  <div>
                    <span className="font-semibold text-xs uppercase text-[#647568] block">Animal</span>
                    <span className="text-base font-bold text-[#14532D]">{item.label}</span>
                  </div>
                  {typeof item.confidence === "number" && (
                    <div className="mt-3">
                      <span className="font-semibold text-xs uppercase text-[#647568] block">Confidence</span>
                      <span className="text-sm font-semibold text-[#166534]">
                        {item.confidence <= 1
                          ? `${(item.confidence * 100).toFixed(2)}%`
                          : `${item.confidence.toFixed(2)}%`}
                      </span>
                    </div>
                  )}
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
