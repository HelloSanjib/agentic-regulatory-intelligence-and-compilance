"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch } from "@/lib/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/field";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@regintel.local");
  const [password, setPassword] = useState("RegIntel!2026");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      router.push("/dashboard");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-md p-6">
        <p className="text-xs uppercase tracking-[0.18em] text-emerald-200">Secure access</p>
        <h1 className="mt-3 text-2xl font-semibold">Sign in</h1>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <label className="block text-sm text-slate-300">
            Email
            <Input className="mt-2" value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label className="block text-sm text-slate-300">
            Password
            <Input
              className="mt-2"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {error && <p className="text-sm text-rose-200">{error}</p>}
          <Button className="w-full" disabled={loading}>
            {loading ? "Signing in..." : "Login"}
          </Button>
        </form>
        <div className="mt-4 flex justify-between text-sm text-slate-400">
          <Link href="/forgot-password" className="hover:text-white">
            Forgot password
          </Link>
          <Link href="/signup" className="hover:text-white">
            Create account
          </Link>
        </div>
      </Card>
    </main>
  );
}
