"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { auth, type AuthUser } from "@/lib/auth";

type LoginResp = { token: string; user: AuthUser };

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@swipe.com");
  const [password, setPassword] = useState("Admin123!");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const data = await apiFetch<LoginResp>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      auth.setToken(data.token);
      auth.setUser(data.user);
      router.replace("/dashboard");
    } catch (err: any) {
      setError(err?.message || "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white border rounded-2xl shadow-soft p-6">
        <div className="text-center">
          <div className="font-extrabold text-3xl">
            <span className="text-swipeRed">SW</span>
            <span className="text-swipeYellow">IPE</span>
          </div>
          <div className="mt-1 text-sm text-neutral-500">Panel interno — inventario y clientes</div>
        </div>

        <div className="mt-5 h-1 bg-swipeYellow rounded-full" />

        <form onSubmit={onSubmit} className="mt-5 space-y-3">
          <div>
            <label className="block text-sm font-semibold">Email</label>
            <input
              className="mt-1 w-full border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-swipeYellow"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@swipe.com"
              type="email"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold">Contraseña</label>
            <input
              className="mt-1 w-full border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-swipeYellow"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              type="password"
              required
            />
          </div>

          {error && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
              {error}
            </div>
          )}

          <button
            disabled={loading}
            className="w-full rounded-xl bg-swipeRed text-white font-bold py-2.5 hover:opacity-95 disabled:opacity-60"
          >
            {loading ? "Entrando..." : "Iniciar sesión"}
          </button>

          <div className="text-xs text-neutral-500">
            Tip: Prueba con <b>admin@swipe.com / Admin123!</b> o <b>user@swipe.com / User123!</b>
          </div>
        </form>
      </div>
    </div>
  );
}
