"use client";

import { auth } from "@/lib/auth";

export default function UsuariosPage() {
  const user = auth.getUser();

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-extrabold">Usuarios</h1>
      <div className="text-sm text-neutral-500">Sesión actual y roles (admin / user)</div>

      <div className="mt-4 bg-white border rounded-2xl shadow-soft p-4">
        <div className="font-bold">Usuario autenticado</div>
        <div className="mt-2 text-sm">
          <div><span className="font-semibold">Nombre:</span> {user?.nombre ?? "—"}</div>
          <div><span className="font-semibold">Email:</span> {user?.email ?? "—"}</div>
          <div><span className="font-semibold">Rol:</span> {user?.role ?? "—"}</div>
        </div>

        <div className="mt-4 border-t pt-4 text-sm text-neutral-700">
          <div className="font-bold">Reglas de roles</div>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li><b>admin</b>: puede crear/editar/eliminar productos y clientes.</li>
            <li><b>user</b>: solo puede consultar (GET) y ver dashboard.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
