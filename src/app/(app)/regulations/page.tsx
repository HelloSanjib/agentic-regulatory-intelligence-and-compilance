"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/client";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Regulation = {
  id: string;
  title: string;
  regulator: string;
  sourceReference: string;
  severity: string;
  riskScore: number;
  summary: string;
  tasks: Array<{ id: string; status: string }>;
  departments: Array<{ department: { name: string } }>;
  currentVersion: { versionNumber: number } | null;
};

export default function RegulationsPage() {
  const [regulations, setRegulations] = useState<Regulation[]>([]);

  useEffect(() => {
    apiFetch<Regulation[]>("/api/regulations").then(setRegulations);
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="Regulatory history"
        title="Regulations"
        description="Versioned regulatory documents with AI summaries, risk posture, department impact, and open MAPs."
        actions={
          <Link href="/upload">
            <Button>Upload regulation</Button>
          </Link>
        }
      />
      <div className="grid gap-4">
        {regulations.map((regulation) => (
          <Card key={regulation.id} className="p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/regulations/${regulation.id}`} className="text-lg font-semibold hover:text-emerald-100">
                    {regulation.title}
                  </Link>
                  <Badge
                    tone={
                      regulation.severity === "CRITICAL"
                        ? "danger"
                        : regulation.severity === "HIGH"
                          ? "warning"
                          : "neutral"
                    }
                  >
                    {regulation.severity}
                  </Badge>
                  <Badge tone="info">Risk {regulation.riskScore}</Badge>
                  <Badge>v{regulation.currentVersion?.versionNumber ?? 1}</Badge>
                </div>
                <p className="mt-2 text-sm text-slate-400">
                  {regulation.regulator} · {regulation.sourceReference}
                </p>
                <p className="mt-3 max-w-4xl text-sm leading-6 text-slate-300">{regulation.summary}</p>
              </div>
              <div className="min-w-56 text-sm text-slate-400">
                <p>{regulation.tasks.filter((task) => task.status !== "APPROVED").length} open MAPs</p>
                <p className="mt-2">
                  {regulation.departments.map((item) => item.department.name).join(", ") || "No routing yet"}
                </p>
              </div>
            </div>
          </Card>
        ))}
        {regulations.length === 0 && (
          <Card className="p-6 text-sm text-slate-400">No regulations uploaded yet.</Card>
        )}
      </div>
    </div>
  );
}
