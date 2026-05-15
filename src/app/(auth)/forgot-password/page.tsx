"use client";

import Link from "next/link";
import { useState } from "react";
import { apiFetch } from "@/lib/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/field";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [developmentResetToken, setDevelopmentResetToken] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const result = await apiFetch<{ developmentResetToken?: string }>("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email })
    });
    setSent(true);
    setDevelopmentResetToken(result.developmentResetToken ?? "");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-md p-6">
        <p className="text-xs uppercase tracking-[0.18em] text-emerald-200">Recovery</p>
        <h1 className="mt-3 text-2xl font-semibold">Reset password</h1>
        {sent ? (
          <div className="mt-5 text-sm text-slate-300">
            <p>If the account exists, a reset token has been issued through the configured notification channel.</p>
            {developmentResetToken && (
              <p className="mt-3 border border-borderSoft bg-slate-950/45 p-3 text-emerald-100">
                Development reset token: {developmentResetToken}
              </p>
            )}
          </div>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={submit}>
            <label className="block text-sm text-slate-300">
              Email
              <Input className="mt-2" value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <Button className="w-full">Send reset token</Button>
          </form>
        )}
        <p className="mt-4 text-sm text-slate-400">
          <Link href="/login" className="hover:text-white">
            Return to login
          </Link>
        </p>
      </Card>
    </main>
  );
}
