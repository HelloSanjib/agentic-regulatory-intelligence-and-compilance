"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bot,
  Building2,
  FileSearch,
  FileUp,
  Files,
  Gauge,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Users
} from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/upload", label: "Upload", icon: FileUp },
  { href: "/regulations", label: "Regulations", icon: Files },
  { href: "/tasks", label: "MAPs", icon: ShieldCheck },
  { href: "/departments", label: "Departments", icon: Building2 },
  { href: "/assistant", label: "AI Assistant", icon: Bot },
  { href: "/search", label: "Search", icon: FileSearch },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/audit", label: "Audit Center", icon: Gauge },
  { href: "/admin", label: "Admin", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-72 shrink-0 border-r border-borderSoft bg-slate-950/40 lg:block">
      <div className="border-b border-borderSoft px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center border border-emerald-400/30 bg-emerald-400/10">
            <SlidersHorizontal className="h-5 w-5 text-emerald-200" />
          </div>
          <div>
            <p className="font-semibold text-white">RegIntel AI</p>
            <p className="text-xs text-slate-500">Compliance command center</p>
          </div>
        </div>
      </div>
      <nav className="space-y-1 p-4">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 border px-3 py-2 text-sm transition",
                active
                  ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-100"
                  : "border-transparent text-slate-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
