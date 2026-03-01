"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

type ProductsPaged = {
  meta: { page: number; limit: number; total: number; totalPages: number };
  data: Array<{
    id: string;
    sku: string;
    nombre: string;
    categoria: string;
    presentacion: string | null;
    descripcion: string | null;
  }>;
};

export default function CatalogoPage() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ProductsPaged | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const r = await apiFetch<ProductsPaged>(`/products?page=${page}&limit=10`);
        setData(r);
      } finally {
        setLoading(false);
      }
    })();
  }, [page]);

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Catálogo</h1>
      <div className="text-sm text-neutral-500">Vista de productos basada en la DB (semilla desde catálogo institucional)</div>

      <div className="mt-4 bg-white border rounded-2xl shadow-soft p-4">
        {loading && <div className="text-neutral-600">Cargando...</div>}

        {!loading && data && (
          <>
            <div className="space-y-3">
              {data.data.map((p) => (
                <div key={p.id} className="border rounded-2xl p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold">{p.nombre}</div>
                    <div className="text-xs font-bold px-3 py-1 rounded-full bg-yellow-50 border border-yellow-200">{p.sku}</div>
                  </div>
                  <div className="mt-1 text-sm text-neutral-600">
                    <span className="font-semibold">Categoría:</span> {p.categoria}{p.presentacion ? ` · ${p.presentacion}` : ""}
                  </div>
                  {p.descripcion && <div className="mt-1 text-sm text-neutral-500">{p.descripcion}</div>}
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between">
              <button className="px-3 py-1.5 rounded-full border hover:bg-neutral-50 disabled:opacity-50" disabled={data.meta.page <= 1}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}>◀ Anterior</button>
              <div className="text-sm text-neutral-600">Página {data.meta.page} de {data.meta.totalPages}</div>
              <button className="px-3 py-1.5 rounded-full border hover:bg-neutral-50 disabled:opacity-50" disabled={data.meta.page >= data.meta.totalPages}
                onClick={() => setPage((p) => p + 1)}>Siguiente ▶</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
