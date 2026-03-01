export function Badge({ children, variant }: { children: React.ReactNode; variant: "ok" | "low" | "exp" }) {
  const cls =
    variant === "ok"
      ? "border-green-300 text-green-700 bg-green-50"
      : variant === "low"
      ? "border-yellow-300 text-yellow-800 bg-yellow-50"
      : "border-red-300 text-red-700 bg-red-50";

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${cls}`}>{children}</span>
  );
}
