"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/field";

export default function ResetPasswordPage() {
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    await apiFetch("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password })
    });
    setMessage("Password updated. You can now log in.");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-md p-6">
        <p className="text-xs uppercase tracking-[0.18em] text-emerald-200">Recovery</p>
        <h1 className="mt-3 text-2xl font-semibold">Set new password</h1>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <label className="block text-sm text-slate-300">
            Reset token
            <Input className="mt-2" value={token} onChange={(event) => setToken(event.target.value)} />
          </label>
          <label className="block text-sm text-slate-300">
            New password
            <Input
              className="mt-2"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <Button className="w-full">Update password</Button>
        </form>
        {message && <p className="mt-4 text-sm text-emerald-200">{message}</p>}
      </Card>
    </main>
  );
}
