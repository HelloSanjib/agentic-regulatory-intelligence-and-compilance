import { cn } from "@/lib/utils";

export function Badge({
  children,
  tone = "neutral"
}: {
  children: React.ReactNode;
  tone?: "neutral" | "success" | "warning" | "danger" | "info";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center border px-2 py-1 text-xs font-medium",
        tone === "neutral" && "border-slate-700 bg-slate-900/70 text-slate-300",
        tone === "success" && "border-emerald-400/25 bg-emerald-400/10 text-emerald-200",
        tone === "warning" && "border-amber-400/25 bg-amber-400/10 text-amber-200",
        tone === "danger" && "border-rose-400/25 bg-rose-400/10 text-rose-200",
        tone === "info" && "border-sky-400/25 bg-sky-400/10 text-sky-200"
      )}
    >
      {children}
    </span>
  );
}
