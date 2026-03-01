"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { auth } from "@/lib/auth";

type ProductsPaged = {
  meta: { page: number; limit: number; total: number; totalPages: number };
  data: Array<{
    id: string;
    sku: string;
    nombre: string;
    categoria: string;
    presentacion: string | null;
    precio: number;
    stock: number;
    fecha_caducidad: string | null;
  }>;
};

export default function InventarioPage() {
  const user = auth.getUser();
  const canEdit = user?.role === "admin";

  const [page, setPage] = useState(1);
  const [limit] = useState(8);
  const [search, setSearch] = useState("");

  const [data, setData] = useState<ProductsPaged | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await apiFetch<ProductsPaged>(`/products?page=${page}&limit=${limit}&search=${encodeURIComponent(search.trim())}`);
      setData(r);
    } catch (e: any) {
      setError(e?.message || "Error cargando inventario");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      load();
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const onDelete = async (id: string) => {
    if (!confirm("¿Eliminar producto?")) return;
    try {
      await apiFetch(`/products/${id}`, { method: "DELETE" });
      await load();
    } catch (e: any) {
      alert(e?.message || "No se pudo eliminar");
    }
  };

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Inventario</h1>
          <div className="text-sm text-neutral-500">Listado con paginación y búsqueda (PostgreSQL)</div>
        </div>

        {canEdit && (
          <Link href="/inventario/nuevo" className="px-4 py-2 rounded-xl bg-swipeYellow font-bold">
            + Agregar
          </Link>
        )}
      </div>

      <div className="mt-4 bg-white border rounded-2xl shadow-soft p-4">
        <div className="flex items-center gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre o SKU..."
            className="w-full max-w-md border rounded-full px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-swipeYellow"
          />
          <div className="ml-auto text-sm text-neutral-500">
            {data ? `${data.meta.total} items` : ""}
          </div>
        </div>

        {loading && <div className="mt-4 text-neutral-600">Cargando...</div>}
        {error && <div className="mt-4 text-red-700">{error}</div>}

        {!loading && data && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-neutral-500">
                  <th className="text-left font-semibold py-2">SKU</th>
                  <th className="text-left font-semibold">Producto</th>
                  <th className="text-left font-semibold">Categoría</th>
                  <th className="text-left font-semibold">Stock</th>
                  <th className="text-left font-semibold">Caducidad</th>
                  <th className="text-right font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((p) => (
                  <tr key={p.id} className="border-t">
                    <td className="py-3">{p.sku}</td>
                    <td className="py-3 font-medium">{p.nombre}</td>
                    <td className="py-3">{p.categoria}</td>
                    <td className="py-3">{p.stock}</td>
                    <td className="py-3">{p.fecha_caducidad ?? "—"}</td>
                    <td className="py-3 text-right">
                      {canEdit ? (
                        <button
                          onClick={() => onDelete(p.id)}
                          className="px-3 py-1 rounded-full border border-red-200 text-red-700 hover:bg-red-50"
                        >
                          Eliminar
                        </button>
                      ) : (
                        <span className="text-xs text-neutral-400">Solo lectura</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-4 flex items-center justify-between">
              <button
                className="px-3 py-1.5 rounded-full border hover:bg-neutral-50 disabled:opacity-50"
                disabled={data.meta.page <= 1}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
              >
                ◀ Anterior
              </button>
              <div className="text-sm text-neutral-600">
                Página {data.meta.page} de {data.meta.totalPages}
              </div>
              <button
                className="px-3 py-1.5 rounded-full border hover:bg-neutral-50 disabled:opacity-50"
                disabled={data.meta.page >= data.meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Siguiente ▶
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
