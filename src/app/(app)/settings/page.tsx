"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/client";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/field";

type Session = {
  user: {
    name: string;
    email: string;
    role: string;
    department: string | null;
  };
};

export default function SettingsPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [name, setName] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiFetch<Session>("/api/auth/session").then((result) => {
      setSession(result);
      setName(result.user.name);
    });
  }, []);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    await apiFetch("/api/settings/profile", {
      method: "PATCH",
      body: JSON.stringify({ name })
    });
    setSaved(true);
  }

  if (!session) return <p className="text-sm text-slate-400">Loading settings...</p>;

  return (
    <div>
      <PageHeader
        eyebrow="Workspace settings"
        title="Settings"
        description="Manage your profile and review the current security posture for this workspace."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-base font-semibold">Profile</h2>
          <form className="mt-5 space-y-4" onSubmit={save}>
            <label className="block text-sm text-slate-300">
              Display name
              <Input className="mt-2" value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            <Button>Save changes</Button>
            {saved && <p className="text-sm text-emerald-200">Saved.</p>}
          </form>
        </Card>
        <Card className="p-5">
          <h2 className="text-base font-semibold">Account posture</h2>
          <div className="mt-5 space-y-3 text-sm text-slate-300">
            <p>Email: {session.user.email}</p>
            <p>Role: {session.user.role}</p>
            <p>Department: {session.user.department ?? "Unassigned"}</p>
            <p>Authentication: JWT cookie session with CSRF protection</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
