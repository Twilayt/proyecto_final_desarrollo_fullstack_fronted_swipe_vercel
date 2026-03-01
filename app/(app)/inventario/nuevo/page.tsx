"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { auth } from "@/lib/auth";

export default function NuevoProductoPage() {
  const router = useRouter();
  const user = auth.getUser();

  // Protección simple por rol (UI). El backend igual valida.
  if (user?.role !== "admin") {
    return (
      <div className="bg-white border rounded-2xl p-4">
        <div className="font-bold text-red-700">No autorizado</div>
        <div className="text-sm text-neutral-600">Solo admin puede crear productos.</div>
      </div>
    );
  }

  const [form, setForm] = useState({
    sku: "",
    nombre: "",
    categoria: "MULTIUSOS",
    descripcion: "",
    presentacion: "",
    precio: 0,
    stock: 0,
    fecha_caducidad: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await apiFetch("/products", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          precio: Number(form.precio),
          stock: Number(form.stock),
          fecha_caducidad: form.fecha_caducidad || null,
          descripcion: form.descripcion || null,
          presentacion: form.presentacion || null,
        }),
      });
      router.replace("/inventario");
    } catch (e: any) {
      setError(e?.message || "No se pudo crear el producto");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-extrabold">Nuevo producto</h1>
      <div className="text-sm text-neutral-500">Crea un producto (ruta protegida + rol admin)</div>

      <form onSubmit={onSubmit} className="mt-4 bg-white border rounded-2xl shadow-soft p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-semibold">SKU</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={form.sku}
              onChange={(e)=>setForm(f=>({...f, sku:e.target.value}))} required />
          </div>
          <div>
            <label className="text-sm font-semibold">Nombre</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={form.nombre}
              onChange={(e)=>setForm(f=>({...f, nombre:e.target.value}))} required />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-semibold">Categoría</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={form.categoria}
              onChange={(e)=>setForm(f=>({...f, categoria:e.target.value}))} required />
          </div>
          <div>
            <label className="text-sm font-semibold">Presentación</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={form.presentacion}
              onChange={(e)=>setForm(f=>({...f, presentacion:e.target.value}))} placeholder="Ej. 20 L" />
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold">Descripción</label>
          <textarea className="mt-1 w-full border rounded-xl px-3 py-2" value={form.descripcion}
            onChange={(e)=>setForm(f=>({...f, descripcion:e.target.value}))} rows={3} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="text-sm font-semibold">Precio</label>
            <input type="number" className="mt-1 w-full border rounded-xl px-3 py-2" value={form.precio}
              onChange={(e)=>setForm(f=>({...f, precio:Number(e.target.value)}))} />
          </div>
          <div>
            <label className="text-sm font-semibold">Stock</label>
            <input type="number" className="mt-1 w-full border rounded-xl px-3 py-2" value={form.stock}
              onChange={(e)=>setForm(f=>({...f, stock:Number(e.target.value)}))} />
          </div>
          <div>
            <label className="text-sm font-semibold">Caducidad</label>
            <input type="date" className="mt-1 w-full border rounded-xl px-3 py-2" value={form.fecha_caducidad}
              onChange={(e)=>setForm(f=>({...f, fecha_caducidad:e.target.value}))} />
          </div>
        </div>

        {error && <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">{error}</div>}

        <div className="flex items-center gap-3">
          <button disabled={loading} className="px-4 py-2 rounded-xl bg-swipeRed text-white font-bold disabled:opacity-60">
            {loading ? "Guardando..." : "Guardar"}
          </button>
          <button type="button" className="px-4 py-2 rounded-xl border" onClick={() => router.back()}>
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
