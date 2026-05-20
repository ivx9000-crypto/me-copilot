function cls(...items: string[]) {
  return items.filter(Boolean).join(" ");
}

export default function ProgressBar({
  value,
}: {
  value: number;
}) {
  const safeValue = Math.max(0, Math.min(120, value));

  return (
    <div className="h-2 w-full rounded-full bg-slate-100">
      <div
        className={cls(
          "h-2 rounded-full transition-all",
          value >= 100
            ? "bg-emerald-500"
            : value >= 80
            ? "bg-violet-500"
            : "bg-amber-500"
        )}
        style={{ width: `${Math.min(safeValue, 100)}%` }}
      />
    </div>
  );
}