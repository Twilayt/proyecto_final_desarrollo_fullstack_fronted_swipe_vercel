export function StatsCard({ title, value, subtitle }: { title: string; value: number | string; subtitle: string }) {
  return (
    <div className="bg-white rounded-2xl border shadow-soft p-4">
      <div className="h-2 w-14 bg-swipeYellow rounded-full" />
      <div className="mt-3 text-sm text-neutral-500">{title}</div>
      <div className="mt-1 text-3xl font-extrabold text-swipeRed">{value}</div>
      <div className="mt-1 text-xs text-neutral-500">{subtitle}</div>
    </div>
  );
}
