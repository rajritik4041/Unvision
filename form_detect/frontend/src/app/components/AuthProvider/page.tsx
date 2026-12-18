"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { clearAuthTokenCookie, setAuthTokenCookie } from "@/lib/auth-cookie";
import { API_BASE_URL } from "@/services/api";

type AuthUser = {
  _id?: string;
  first_name?: string;
  last_name?: string;
  username?: string;
  email?: string;
  profilePic?: string;
  gender?: string;
  date_of_birth?: string;
  age?: number;
  country?: string;
  state?: string;
  city?: string;
  Bio?: string;
};

type AuthContextType = {
  user: AuthUser | null;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType>({ user: null, loading: true });

export const useAuth = () => useContext(AuthContext);

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const apiBase = API_BASE_URL;

  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const rawToken = localStorage.getItem("token") ?? "";
    const token = rawToken.trim();
    const hasToken = token !== "" && token !== "undefined" && token !== "null";
    const isAuthPage = pathname === "/login" || pathname === "/signup";

    if (hasToken) {
      // Cookie ko refresh karte raho taaki middleware consistently token read kare.
      setAuthTokenCookie(token);
    }

    if (hasToken && isAuthPage) {
      router.replace("/profile/home");
    }
  }, [pathname, router]);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams(window.location.search);
        const urlToken = params.get("token");

        if (urlToken) {
          localStorage.setItem("token", urlToken);
          setAuthTokenCookie(urlToken);
          const cleanPath = `${window.location.pathname}${window.location.hash || ""}`;
          window.history.replaceState({}, document.title, cleanPath);
        }

        const token = localStorage.getItem("token");

        // Public pages par bina token backend profile call ki zarurat nahi hai.
        if (!token) {
          setUser(null);
          setLoading(false);
          return;
        }

        const res = await fetch(`${apiBase}/profile/home`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
          cache: "no-store",
        });

        if (res.status === 401) {
          localStorage.removeItem("token");
          clearAuthTokenCookie();
          setUser(null);
          setLoading(false);
          return;
        }

        const data = await res.json();

        if (data?.success && data?.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [apiBase, pathname]);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}