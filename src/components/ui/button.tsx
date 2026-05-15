import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 border text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" ? "h-8 px-3" : "h-10 px-4",
        variant === "primary" &&
          "border-emerald-400/30 bg-emerald-400/15 text-emerald-100 hover:bg-emerald-400/25",
        variant === "secondary" &&
          "border-slate-700 bg-slate-900/70 text-slate-100 hover:bg-slate-800",
        variant === "ghost" && "border-transparent bg-transparent text-slate-300 hover:bg-white/5",
        variant === "danger" &&
          "border-rose-400/30 bg-rose-400/15 text-rose-100 hover:bg-rose-400/25",
        className
      )}
      {...props}
    />
  );
}
