"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { auth } from "@/lib/auth";

export default function NuevoClientePage() {
  const router = useRouter();
  const user = auth.getUser();

  if (user?.role !== "admin") {
    return (
      <div className="bg-white border rounded-2xl p-4">
        <div className="font-bold text-red-700">No autorizado</div>
        <div className="text-sm text-neutral-600">Solo admin puede crear clientes.</div>
      </div>
    );
  }

  const [form, setForm] = useState({
    nombre: "",
    telefono: "",
    email: "",
    direccion: "",
    activo: true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await apiFetch("/clients", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          telefono: form.telefono || null,
          email: form.email || null,
          direccion: form.direccion || null,
        }),
      });
      router.replace("/clientes");
    } catch (e: any) {
      setError(e?.message || "No se pudo crear el cliente");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-extrabold">Nuevo cliente</h1>
      <div className="text-sm text-neutral-500">Crear cliente (ruta protegida + rol admin)</div>

      <form onSubmit={onSubmit} className="mt-4 bg-white border rounded-2xl shadow-soft p-4 space-y-3">
        <div>
          <label className="text-sm font-semibold">Nombre</label>
          <input className="mt-1 w-full border rounded-xl px-3 py-2" value={form.nombre}
            onChange={(e)=>setForm(f=>({...f, nombre:e.target.value}))} required />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-semibold">Teléfono</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={form.telefono}
              onChange={(e)=>setForm(f=>({...f, telefono:e.target.value}))} />
          </div>
          <div>
            <label className="text-sm font-semibold">Email</label>
            <input type="email" className="mt-1 w-full border rounded-xl px-3 py-2" value={form.email}
              onChange={(e)=>setForm(f=>({...f, email:e.target.value}))} />
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold">Dirección</label>
          <textarea className="mt-1 w-full border rounded-xl px-3 py-2" value={form.direccion}
            onChange={(e)=>setForm(f=>({...f, direccion:e.target.value}))} rows={3} />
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
