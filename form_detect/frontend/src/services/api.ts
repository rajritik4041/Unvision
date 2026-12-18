import axios from "axios";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://unvision-first.onrender.com"
).replace(/\/+$/, "");

export const MODEL_API_URL = (
  process.env.NEXT_PUBLIC_MODEL_API_URL ||
  "https://model-vd02.onrender.com"
).replace(/\/+$/, "");

export function resolveAssetUrl(path?: string | null): string {
  if (!path || !path.trim()) {
    return "/MultiDesease.svg";
  }
  const trimmed = path.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }
  return `${API_BASE_URL}/${trimmed.replace(/^\/+/, "")}`;
}

export type PredictionResult = {
  label: string;
  confidence?: number;
};

export async function predictImage(
  file: File,
  token: string
): Promise<PredictionResult> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await axios.post<PredictionResult>(
    `${API_BASE_URL}/predict`,
    formData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
      timeout: 60000,
    }
  );
  return res.data;
}

export const getUsers = async () => {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const res = await fetch(`${API_BASE_URL}/users`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    credentials: "include",
  });
  return res.json();
};
