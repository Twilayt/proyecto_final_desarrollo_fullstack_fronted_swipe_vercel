"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { StatsCard } from "@/components/StatsCard";
import { Badge } from "@/components/Badge";
import { auth } from "@/lib/auth";

type DashboardResp = {
  stats: {
    productosTotal: number;
    clientesActivosConHistorial: number;
    alertasCaducidad: number;
  };
  quickProducts: Array<{ sku: string; nombre: string; stock: number; fecha_caducidad: string | null; estado: string }>;
  alerts: Array<
    | { tipo: "caducidad"; sku: string; nombre: string; dias: number | null }
    | { tipo: "stock"; sku: string; nombre: string; stock: number }
  >;
};

type ProductsPaged = {
  meta: { page: number; limit: number; total: number; totalPages: number };
  data: Array<{ sku: string; nombre: string; stock: number; fecha_caducidad: string | null }>;
};

function badgeVariant(estado: string) {
  if (estado.toLowerCase().includes("caduca")) return "exp" as const;
  if (estado.toLowerCase().includes("bajo")) return "low" as const;
  return "ok" as const;
}

function calcEstado(p: { stock: number; fecha_caducidad: string | null }) {
  // Esto lo calcula el backend en /dashboard/resumen, pero si hacemos búsqueda directa a /products, lo calculamos aquí.
  const lowStock = 10;
  const expiryDays = 30;
  if (p.fecha_caducidad) {
    const today = new Date();
    const d = new Date(p.fecha_caducidad + "T00:00:00");
    const diff = Math.round((d.getTime() - new Date(today.toISOString().slice(0, 10) + "T00:00:00").getTime()) / (1000 * 60 * 60 * 24));
    if (diff <= expiryDays) return "Caduca pronto";
  }
  if (p.stock <= lowStock) return "Bajo stock";
  return "OK";
}

export default function DashboardPage() {
  const user = auth.getUser();
  const [data, setData] = useState<DashboardResp | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [tableRows, setTableRows] = useState<DashboardResp["quickProducts"]>([]);

  const canEdit = user?.role === "admin";

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const r = await apiFetch<DashboardResp>("/dashboard/resumen");
        setData(r);
        setTableRows(r.quickProducts);
      } catch (e: any) {
        setError(e?.message || "No se pudo cargar el dashboard");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Búsqueda: cuando hay texto, consultamos /products para que el buscador sea real.
  useEffect(() => {
    const t = setTimeout(async () => {
      if (!data) return;
      const q = search.trim();
      if (!q) {
        setTableRows(data.quickProducts);
        return;
      }
      try {
        const r = await apiFetch<ProductsPaged>(`/products?page=1&limit=6&search=${encodeURIComponent(q)}`);
        const mapped = r.data.map(p => ({
          sku: p.sku,
          nombre: p.nombre,
          stock: p.stock,
          fecha_caducidad: p.fecha_caducidad,
          estado: calcEstado(p)
        }));
        setTableRows(mapped);
      } catch {
        // si falla la búsqueda, mantenemos la tabla como está
      }
    }, 350);

    return () => clearTimeout(t);
  }, [search, data]);

  const alertsHeader = useMemo(() => {
    const n = data?.stats.alertasCaducidad ?? 0;
    return n;
  }, [data]);

  if (loading) return <div className="text-neutral-600">Cargando dashboard...</div>;

  if (error) {
    return (
      <div className="bg-white border rounded-2xl p-4">
        <div className="font-bold text-red-700">Error</div>
        <div className="text-sm text-neutral-700 mt-1">{error}</div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Panel interno</h1>
          <div className="text-sm text-neutral-500">Resumen de inventario y alertas</div>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCard title="Productos en inventario" value={data.stats.productosTotal} subtitle="items registrados" />
        <StatsCard title="Clientes activos" value={data.stats.clientesActivosConHistorial} subtitle="con historial" />
        <div className="bg-white rounded-2xl border shadow-soft p-4 flex items-start justify-between">
          <div>
            <div className="h-2 w-14 bg-swipeYellow rounded-full" />
            <div className="mt-3 text-sm text-neutral-500">Alertas de caducidad</div>
            <div className="mt-1 text-3xl font-extrabold text-swipeRed">{data.stats.alertasCaducidad}</div>
            <div className="mt-1 text-xs text-neutral-500">próximos 30 días</div>
          </div>
          <Link href="/inventario" className="px-3 py-1.5 rounded-full bg-swipeYellow text-black font-bold text-sm">
            Revisar
          </Link>
        </div>
      </div>

      {/* Tabla + Alertas */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white border rounded-2xl shadow-soft p-4">
          <div className="flex items-center gap-3">
            <div className="font-extrabold text-lg">Productos (vista rápida)</div>
            <div className="ml-auto w-full max-w-sm">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nombre o SKU..."
                className="w-full border rounded-full px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-swipeYellow"
              />
            </div>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-neutral-500">
                  <th className="text-left font-semibold py-2">SKU</th>
                  <th className="text-left font-semibold">Producto</th>
                  <th className="text-left font-semibold">Stock</th>
                  <th className="text-left font-semibold">Caducidad</th>
                  <th className="text-right font-semibold">Estado</th>
                </tr>
              </thead>
              <tbody>
                {tableRows.map((p) => (
                  <tr key={p.sku} className="border-t">
                    <td className="py-3">{p.sku}</td>
                    <td className="py-3 font-medium">{p.nombre}</td>
                    <td className="py-3">{p.stock}</td>
                    <td className="py-3">{p.fecha_caducidad ?? "—"}</td>
                    <td className="py-3 text-right">
                      <Badge variant={badgeVariant(p.estado)}>{p.estado}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white border rounded-2xl shadow-soft p-4">
            <div className="font-extrabold text-lg">Acciones rápidas</div>

            <div className="mt-3 space-y-3">
              <Link
                href={canEdit ? "/inventario/nuevo" : "/inventario"}
                className="flex items-center gap-3 border rounded-2xl p-3 hover:bg-neutral-50"
              >
                <div className="h-10 w-10 rounded-xl bg-swipeYellow flex items-center justify-center font-black">+</div>
                <div>
                  <div className="font-bold">Agregar producto</div>
                  <div className="text-xs text-neutral-500">Nuevo registro al inventario {canEdit ? "" : "(solo admin)"}</div>
                </div>
              </Link>

              <Link
                href={canEdit ? "/clientes/nuevo" : "/clientes"}
                className="flex items-center gap-3 border rounded-2xl p-3 hover:bg-neutral-50"
              >
                <div className="h-10 w-10 rounded-xl bg-swipeYellow flex items-center justify-center font-black">+</div>
                <div>
                  <div className="font-bold">Crear cliente</div>
                  <div className="text-xs text-neutral-500">Registrar cliente {canEdit ? "" : "(solo admin)"}</div>
                </div>
              </Link>
            </div>
          </div>

          <div className="bg-white border rounded-2xl shadow-soft p-4">
            <div className="flex items-center justify-between">
              <div className="font-extrabold text-lg">Alertas</div>
              <div className="text-xs font-bold px-3 py-1 rounded-full bg-yellow-50 border border-yellow-200">
                {alertsHeader} revisar
              </div>
            </div>

            <div className="mt-3 space-y-3">
              {data.alerts.length === 0 && (
                <div className="text-sm text-neutral-500">Sin alertas por ahora.</div>
              )}

              {data.alerts.map((a, idx) => (
                <div key={idx} className="border rounded-2xl p-3">
                  {a.tipo === "caducidad" ? (
                    <>
                      <div className="text-xs font-bold text-red-700">⚠ Caduca pronto</div>
                      <div className="font-semibold">{a.nombre} ({a.sku})</div>
                      <div className="text-xs text-neutral-500">{a.dias ?? "?"} días</div>
                    </>
                  ) : (
                    <>
                      <div className="text-xs font-bold text-yellow-800">📦 Stock bajo</div>
                      <div className="font-semibold">{a.nombre} ({a.sku})</div>
                      <div className="text-xs text-neutral-500">Stock: {a.stock}</div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
