"use client";

import { Bell, LogOut, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";

type Notification = {
  id: string;
  title: string;
  message: string;
  readAt: string | null;
};

type SearchResult = {
  type: string;
  id: string;
  title: string;
};

export function Topbar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const loadNotifications = () => apiFetch<Notification[]>("/api/notifications").then(setNotifications);
    loadNotifications();
    const interval = setInterval(loadNotifications, 15_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!query.trim()) {
        setResults([]);
        return;
      }
      apiFetch<SearchResult[]>(`/api/search?q=${encodeURIComponent(query)}`).then(setResults);
    }, 220);
    return () => clearTimeout(timeout);
  }, [query]);

  async function logout() {
    await apiFetch("/api/auth/logout", { method: "POST", body: "{}" });
    router.push("/login");
  }

  async function markRead(id: string) {
    await apiFetch(`/api/notifications/${id}`, { method: "PATCH", body: "{}" });
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id ? { ...notification, readAt: new Date().toISOString() } : notification
      )
    );
  }

  return (
    <header className="relative z-20 flex h-20 items-center justify-between gap-4 border-b border-borderSoft px-4 md:px-6">
      <div className="relative w-full max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search regulations, MAPs, departments, people, audit logs"
          className="pl-10"
        />
        {results.length > 0 && (
          <div className="absolute top-12 w-full border border-borderSoft bg-slate-950 shadow-glow">
            {results.map((result) => (
              <button
                key={`${result.type}-${result.id}`}
                className="flex w-full items-center justify-between border-b border-borderSoft px-3 py-2 text-left text-sm last:border-b-0 hover:bg-white/5"
                onClick={() => {
                  setQuery("");
                  setResults([]);
                  if (result.type === "Regulation") router.push(`/regulations/${result.id}`);
                  if (result.type === "Task") router.push("/tasks");
                  if (result.type === "Department") router.push("/departments");
                  if (result.type === "Audit") router.push("/audit");
                  if (result.type === "User") router.push("/admin");
                }}
              >
                <span>{result.title}</span>
                <Badge tone="info">{result.type}</Badge>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <div className="relative">
          <Button variant="secondary" size="sm" onClick={() => setOpen((value) => !value)}>
            <Bell className="h-4 w-4" />
            {notifications.filter((notification) => !notification.readAt).length}
          </Button>
          {open && (
            <div className="absolute right-0 top-11 w-80 border border-borderSoft bg-slate-950 shadow-glow">
              <div className="border-b border-borderSoft px-3 py-2 text-sm font-medium">Notifications</div>
              <div className="max-h-80 overflow-auto">
                {notifications.length === 0 && (
                  <p className="px-3 py-4 text-sm text-slate-500">No notifications yet.</p>
                )}
                {notifications.map((notification) => (
                  <button
                    key={notification.id}
                    className="block w-full border-b border-borderSoft px-3 py-3 text-left last:border-b-0 hover:bg-white/5"
                    onClick={() => markRead(notification.id)}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium">{notification.title}</p>
                      {!notification.readAt && <span className="h-2 w-2 bg-emerald-300" />}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{notification.message}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        <Button variant="ghost" size="sm" onClick={logout}>
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
