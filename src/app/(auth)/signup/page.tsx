"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/field";

type Department = { id: string; name: string };

export default function SignupPage() {
  const router = useRouter();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [form, setForm] = useState({ name: "", email: "", password: "", departmentId: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/public/departments")
      .then((response) => (response.ok ? response.json() : []))
      .then(setDepartments);
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    try {
      await apiFetch("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({ ...form, departmentId: form.departmentId || undefined })
      });
      router.push("/login");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Signup failed");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-md p-6">
        <p className="text-xs uppercase tracking-[0.18em] text-emerald-200">Workspace access</p>
        <h1 className="mt-3 text-2xl font-semibold">Create account</h1>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <label className="block text-sm text-slate-300">
            Name
            <Input className="mt-2" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </label>
          <label className="block text-sm text-slate-300">
            Email
            <Input className="mt-2" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </label>
          <label className="block text-sm text-slate-300">
            Password
            <Input
              className="mt-2"
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
          </label>
          <label className="block text-sm text-slate-300">
            Department
            <Select
              className="mt-2"
              value={form.departmentId}
              onChange={(event) => setForm({ ...form, departmentId: event.target.value })}
            >
              <option value="">Unassigned</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </Select>
          </label>
          {error && <p className="text-sm text-rose-200">{error}</p>}
          <Button className="w-full">Create account</Button>
        </form>
        <p className="mt-4 text-sm text-slate-400">
          Already have access?{" "}
          <Link href="/login" className="text-slate-100 hover:text-white">
            Login
          </Link>
        </p>
      </Card>
    </main>
  );
}
