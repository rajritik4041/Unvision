const TOKEN_COOKIE_KEY = "token";
const DEFAULT_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export function setAuthTokenCookie(
  token: string,
  maxAgeSeconds: number = DEFAULT_MAX_AGE_SECONDS
) {
  if (typeof document === "undefined") return;
  const normalizedToken = token?.trim();
  if (!normalizedToken) return;

  const isHttps = typeof window !== "undefined" && window.location.protocol === "https:";
  const secureAttr = isHttps ? "; secure" : "";
  document.cookie = `${TOKEN_COOKIE_KEY}=${encodeURIComponent(
    normalizedToken
  )}; path=/; max-age=${maxAgeSeconds}; samesite=lax${secureAttr}`;
}

export function getAuthTokenCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${TOKEN_COOKIE_KEY}=`));
  if (!match) return null;
  const value = decodeURIComponent(match.split("=").slice(1).join("=")).trim();
  if (!value || value === "undefined" || value === "null") return null;
  return value;
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  const stored = (localStorage.getItem(TOKEN_COOKIE_KEY) ?? "").trim();
  if (stored && stored !== "undefined" && stored !== "null") {
    return stored;
  }
  return getAuthTokenCookie();
}

export function clearAuthTokenCookie() {
  if (typeof document === "undefined") return;
  document.cookie = `${TOKEN_COOKIE_KEY}=; path=/; max-age=0; samesite=lax`;
}
