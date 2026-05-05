const origin =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") ||
  (typeof window !== "undefined" ? "" : "http://localhost:4000");

export function getStoredToken(): string | null {
  return localStorage.getItem("scholarmind_token");
}

export function setStoredToken(token: string | null) {
  if (token) localStorage.setItem("scholarmind_token", token);
  else localStorage.removeItem("scholarmind_token");
}

export async function api<T = unknown>(
  path: string,
  options: RequestInit & { token?: string | null } = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const token = options.token ?? getStoredToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const url = path.startsWith("http") ? path : `${origin}${path}`;
  const res = await fetch(url, { ...options, headers });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const msg =
      typeof data?.error === "string"
        ? data.error
        : typeof data?.error === "object"
          ? JSON.stringify(data.error)
          : res.statusText;
    throw new Error(msg || `Request failed (${res.status})`);
  }
  return data as T;
}
