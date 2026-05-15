"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/client";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";

type AdminData = {
  users: Array<{
    id: string;
    name: string;
    email: string;
    active: boolean;
    role: { id: string; name: string };
    department: { id: string; name: string } | null;
  }>;
  roles: Array<{ id: string; name: string }>;
  departments: Array<{ id: string; name: string }>;
};

type AdminSettings = {
  openaiConfigured: boolean;
  maskedOpenaiKey: string;
  aiInsightCount: number;
  workflowCount: number;
};

export default function AdminPage() {
  const [data, setData] = useState<AdminData | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    roleId: "",
    departmentId: ""
  });
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [openaiApiKey, setOpenaiApiKey] = useState("");

  async function load() {
    const [response, adminSettings] = await Promise.all([
      apiFetch<AdminData>("/api/admin/users"),
      apiFetch<AdminSettings>("/api/admin/settings")
    ]);
    setData(response);
    setSettings(adminSettings);
    if (!form.roleId && response.roles[0]) {
      setForm((current) => ({ ...current, roleId: response.roles[0].id }));
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createUser(event: React.FormEvent) {
    event.preventDefault();
    await apiFetch("/api/admin/users", {
      method: "POST",
      body: JSON.stringify({
        ...form,
        departmentId: form.departmentId || null
      })
    });
    setForm((current) => ({ ...current, name: "", email: "", password: "" }));
    await load();
  }

  async function toggleUser(userId: string, active: boolean) {
    await apiFetch("/api/admin/users", {
      method: "PATCH",
      body: JSON.stringify({ id: userId, active })
    });
    await load();
  }

  async function saveSettings(event: React.FormEvent) {
    event.preventDefault();
    await apiFetch("/api/admin/settings", {
      method: "PATCH",
      body: JSON.stringify({ openaiApiKey })
    });
    setOpenaiApiKey("");
    await load();
  }

  if (!data) return <p className="text-sm text-slate-400">Loading admin panel...</p>;

  return (
    <div>
      <PageHeader
        eyebrow="Administration"
        title="Admin panel"
        description="Manage users, roles, departments, activation state, and operating access."
      />
      <div className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
        <Card className="p-5">
          <h2 className="text-base font-semibold">Create user</h2>
          <form className="mt-5 space-y-4" onSubmit={createUser}>
            <Input placeholder="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            <Input placeholder="Email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            <Input
              placeholder="Temporary password"
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
            <Select value={form.roleId} onChange={(event) => setForm({ ...form, roleId: event.target.value })}>
              {data.roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </Select>
            <Select
              value={form.departmentId}
              onChange={(event) => setForm({ ...form, departmentId: event.target.value })}
            >
              <option value="">No department</option>
              {data.departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </Select>
            <Button>Create user</Button>
          </form>
        </Card>
        <Card className="overflow-hidden">
          <div className="grid grid-cols-[1.1fr_1fr_0.9fr_0.7fr] border-b border-borderSoft px-4 py-3 text-xs uppercase tracking-[0.18em] text-slate-500">
            <span>User</span>
            <span>Role</span>
            <span>Department</span>
            <span>Status</span>
          </div>
          {data.users.map((user) => (
            <div key={user.id} className="grid grid-cols-[1.1fr_1fr_0.9fr_0.7fr] items-center border-b border-borderSoft px-4 py-3 text-sm last:border-b-0">
              <div>
                <p>{user.name}</p>
                <p className="text-xs text-slate-500">{user.email}</p>
              </div>
              <span>{user.role.name}</span>
              <span className="text-slate-400">{user.department?.name ?? "Unassigned"}</span>
              <div className="flex items-center gap-2">
                <Badge tone={user.active ? "success" : "danger"}>{user.active ? "Active" : "Inactive"}</Badge>
                <Button variant="ghost" size="sm" onClick={() => toggleUser(user.id, !user.active)}>
                  {user.active ? "Disable" : "Enable"}
                </Button>
              </div>
            </div>
          ))}
        </Card>
      </div>
      {settings && (
        <div className="mt-4 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
          <Card className="p-5">
            <h2 className="text-base font-semibold">AI configuration</h2>
            <form className="mt-5 space-y-4" onSubmit={saveSettings}>
              <Input
                placeholder="OpenAI API key"
                type="password"
                value={openaiApiKey}
                onChange={(event) => setOpenaiApiKey(event.target.value)}
              />
              <Button>Save API key</Button>
            </form>
            <p className="mt-4 text-sm text-slate-400">
              Status: {settings.openaiConfigured ? "Configured" : "Not configured"}
            </p>
            {settings.maskedOpenaiKey && (
              <p className="mt-1 text-xs text-slate-500">Stored key: {settings.maskedOpenaiKey}</p>
            )}
          </Card>
          <Card className="p-5">
            <h2 className="text-base font-semibold">AI usage monitoring</h2>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="border border-borderSoft bg-slate-950/45 p-4">
                <p className="text-sm text-slate-500">Insights generated</p>
                <p className="mt-2 text-2xl font-semibold">{settings.aiInsightCount}</p>
              </div>
              <div className="border border-borderSoft bg-slate-950/45 p-4">
                <p className="text-sm text-slate-500">Workflow runs</p>
                <p className="mt-2 text-2xl font-semibold">{settings.workflowCount}</p>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
