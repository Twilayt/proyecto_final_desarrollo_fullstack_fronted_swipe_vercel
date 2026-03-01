"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { label: "Inicio", href: "/dashboard" },
  { label: "Inventario", href: "/inventario" },
  { label: "Catálogo", href: "/catalogo" },
  { label: "Clientes", href: "/clientes" },
  { label: "Usuarios", href: "/usuarios" },
  { label: "Reportes", href: "/dashboard" },
  { label: "Alertas", href: "/dashboard" },
  { label: "Configuración", href: "/dashboard" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:block w-[230px] shrink-0 bg-white border-r">
      <div className="py-4">
        <div className="px-4">
          <div className="h-1 bg-swipeYellow rounded-full" />
        </div>

        <div className="mt-3">
          {items.map((it) => {
            const active = pathname === it.href;
            return (
              <Link
                key={it.href + it.label}
                href={it.href}
                className={
                  "relative flex items-center px-4 py-2.5 font-semibold transition " +
                  (active
                    ? "text-swipeRed bg-red-50"
                    : "text-neutral-800 hover:bg-neutral-50")
                }
              >
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-[4px] bg-swipeYellow rounded-r" />
                )}
                {it.label}
              </Link>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
