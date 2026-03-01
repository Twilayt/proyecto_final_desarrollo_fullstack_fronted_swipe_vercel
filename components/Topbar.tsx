"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { auth } from "@/lib/auth";

type WeatherResp = {
  city: string;
  region?: string;
  country?: string;
  tempC: number | null;
};

const topTabs = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Catálogo", href: "/catalogo" },
  { label: "Clientes", href: "/clientes" },
  { label: "Usuarios", href: "/usuarios" },
];

export function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [weather, setWeather] = useState<WeatherResp | null>(null);

  useEffect(() => {
    // Widget clima (API externa) – si falla, solo no se muestra
    apiFetch<WeatherResp>(`/weather?city=Chihuahua`)
      .then(setWeather)
      .catch(() => setWeather(null));
  }, []);

  const onLogout = () => {
    auth.logout();
    router.replace("/login");
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b-4 border-swipeYellow">
      <div className="mx-auto max-w-[1200px] px-4 py-3 flex items-center gap-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="font-extrabold text-2xl tracking-tight">
            <span className="text-swipeRed">SW</span>
            <span className="text-swipeYellow drop-shadow">IPE</span>
          </div>
          <span className="hidden sm:inline text-xs text-neutral-500">En limpieza… lo mejor</span>
        </Link>

        <nav className="flex items-center gap-2 ml-3">
          {topTabs.map((t) => {
            const active = pathname === t.href;
            return (
              <Link
                key={t.href}
                href={t.href}
                className={
                  "px-3 py-1.5 rounded-full text-sm font-semibold border transition " +
                  (active
                    ? "border-swipeRed text-swipeRed bg-red-50"
                    : "border-transparent text-neutral-700 hover:border-neutral-200 hover:bg-neutral-50")
                }
              >
                {t.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          {weather && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-swipeYellow bg-yellow-50 text-sm">
              <span className="inline-block">🌡️</span>
              <span className="font-semibold">
                {weather.tempC != null ? `${Math.round(weather.tempC)}°C` : "--"}
              </span>
              <span className="text-neutral-600">{weather.city}</span>
            </div>
          )}

          <button
            onClick={onLogout}
            className="px-3 py-1.5 rounded-full border border-neutral-200 text-sm font-semibold hover:bg-neutral-50"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </header>
  );
}
