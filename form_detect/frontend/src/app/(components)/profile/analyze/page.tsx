"use client";
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCloudArrowDown, faCamera, faImage } from "@fortawesome/free-solid-svg-icons";
import Navbar from "@/app/components/navbar/page";
import Footer from "@/app/components/footer/page";
import { useAuth } from "@/app/components/AuthProvider/page";
import { getAuthToken } from "@/lib/auth-cookie";
import { predictImage, PredictionResult } from "@/services/api";

export default function ImageUpload() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    const token = getAuthToken();
    if (!token && !user) {
      router.replace("/login?callbackUrl=/profile/analyze");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const onFileSelect = (selectedFile: File | null) => {
    setResult(null);
    setError("");
    if (selectedFile && !selectedFile.type.startsWith("image/")) {
      setError("Please select a valid image file (JPG, PNG, WebP).");
      return;
    }
    setFile(selectedFile);
    if (!selectedFile) {
      setPreviewUrl("");
      return;
    }
    setPreviewUrl(URL.createObjectURL(selectedFile));
  };

  const handleUpload = async () => {
    if (loading) return;
    if (!file) {
      setError("Please select or capture an image first.");
      return;
    }

    const token = getAuthToken();
    if (!token) {
      router.replace("/login?callbackUrl=/profile/analyze");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const prediction = await predictImage(file, token);
      setResult(prediction);
    } catch (err: unknown) {
      const axiosErr = err as {
        code?: string;
        response?: { status?: number; data?: { message?: string; detail?: string } };
      };
      if (axiosErr?.response?.status === 401) {
        setError(
          "Model service rejected authorization (401). Your account is still signed in—please check that SECRET_KEY matches on both Render services."
        );
        return;
      }
      if (axiosErr?.code === "ECONNABORTED") {
        setError("Model inference timed out. Please try again with a smaller image.");
        return;
      }
      const data = axiosErr?.response?.data;
      setError(data?.message || data?.detail || "Prediction failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF5] text-[#172B20]">
      <Navbar />

      <main className="flex-1 px-4 py-10">
        <div className="max-w-3xl mx-auto bg-white border border-[#E2EADF] rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="text-center mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#172B20]">
              AI Breed &amp; Livestock Analysis
            </h1>
            <p className="text-sm text-[#647568] mt-1">
              Upload or capture an image for instant AI-powered recognition.
            </p>
          </div>

          {error && (
            <p className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-center">
              {error}
            </p>
          )}

          <div className="border-2 border-dashed border-[#E2EADF] bg-[#F7FAF5] rounded-2xl p-6 text-center">
            <FontAwesomeIcon icon={faCloudArrowDown} className="text-3xl text-[#1E5631] mb-3" />
            <p className="text-sm text-[#647568]">
              Choose an image from your device or capture directly with your camera
            </p>
            {file && (
              <p className="mt-2 text-xs font-semibold text-[#123B2A] break-all">
                Selected: {file.name}
              </p>
            )}

            {previewUrl && (
              <div className="mt-4 flex justify-center">
                <img
                  src={previewUrl}
                  alt="Selected animal preview"
                  className="w-full max-w-sm max-h-72 object-contain rounded-xl border border-[#E2EADF] bg-white"
                />
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => onFileSelect(e.target.files?.[0] || null)}
              className="hidden"
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => onFileSelect(e.target.files?.[0] || null)}
              className="hidden"
            />

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 bg-white border border-[#E2EADF] hover:bg-[#F7FAF5] text-[#172B20] font-semibold text-sm py-2.5 px-4 rounded-xl transition cursor-pointer"
              >
                <FontAwesomeIcon icon={faImage} className="w-4 h-4 text-[#1E5631]" />
                Choose Image
              </button>
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="flex items-center justify-center gap-2 bg-[#1E5631] hover:bg-[#123B2A] text-white font-semibold text-sm py-2.5 px-4 rounded-xl transition cursor-pointer"
              >
                <FontAwesomeIcon icon={faCamera} className="w-4 h-4" />
                Open Camera
              </button>
            </div>

            <button
              type="button"
              onClick={handleUpload}
              disabled={loading || !file}
              className="mt-4 w-full sm:w-auto sm:px-10 py-2.5 rounded-xl bg-[#123B2A] hover:bg-[#1E5631] text-white font-semibold text-sm disabled:opacity-50 transition cursor-pointer"
            >
              {loading ? "Analyzing image..." : "Run AI Analysis"}
            </button>
          </div>

          {result && (
            <div className="mt-8 pt-6 border-t border-[#E2EADF]">
              <h2 className="text-xl font-bold text-[#172B20] text-center mb-4">
                Prediction Result
              </h2>
              <div className={`grid gap-4 ${typeof result.confidence === "number" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>
                <div className="rounded-xl bg-[#F7FAF5] border border-[#E2EADF] p-4 text-center">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#647568]">
                    Detected Breed / Label
                  </p>
                  <p className="text-xl font-bold text-[#123B2A] mt-1">{result.label}</p>
                </div>
                {typeof result.confidence === "number" && (
                  <div className="rounded-xl bg-[#F7FAF5] border border-[#E2EADF] p-4 text-center">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#647568]">
                      Confidence
                    </p>
                    <p className="text-xl font-bold text-[#1E5631] mt-1">
                      {result.confidence <= 1
                        ? `${(result.confidence * 100).toFixed(2)}%`
                        : `${result.confidence.toFixed(2)}%`}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
