import { auth } from "@/lib/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  // Ayuda para debugging local
  console.warn("NEXT_PUBLIC_API_URL no está configurada");
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = auth.getToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init?.headers as Record<string, string> | undefined),
  };

  if (token) headers.Authorization = `Bearer ${token}`;

  const url = `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
  const res = await fetch(url, { ...init, headers });

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const body = isJson ? await res.json() : await res.text();

  if (!res.ok) {
    const msg = (body && (body.error || body.message)) || `Error HTTP ${res.status}`;
    throw new Error(msg);
  }

  return body as T;
}
