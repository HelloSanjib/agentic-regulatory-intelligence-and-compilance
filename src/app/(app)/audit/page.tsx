"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/client";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type AuditLog = {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  createdAt: string;
  actor: { email: string } | null;
};

export default function AuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    apiFetch<AuditLog[]>("/api/audit").then(setLogs);
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="Immutable history"
        title="Audit center"
        description="Review system activity, AI decisions, uploads, approvals, and workflow changes in a single exportable ledger."
        actions={
          <div className="flex gap-2">
            {["csv", "xlsx", "pdf"].map((format) => (
              <a key={format} href={`/api/audit/export?format=${format}`}>
                <Button variant="secondary">
                  <Download className="h-4 w-4" />
                  {format.toUpperCase()}
                </Button>
              </a>
            ))}
          </div>
        }
      />
      <Card className="overflow-hidden">
        <div className="grid grid-cols-[1fr_1fr_1fr_1fr] border-b border-borderSoft px-4 py-3 text-xs uppercase tracking-[0.18em] text-slate-500">
          <span>Time</span>
          <span>Actor</span>
          <span>Action</span>
          <span>Entity</span>
        </div>
        <div className="max-h-[70vh] overflow-auto">
          {logs.map((log) => (
            <div key={log.id} className="grid grid-cols-[1fr_1fr_1fr_1fr] border-b border-borderSoft px-4 py-3 text-sm last:border-b-0">
              <span>{new Date(log.createdAt).toLocaleString()}</span>
              <span className="text-slate-400">{log.actor?.email ?? "system"}</span>
              <span>{log.action}</span>
              <span className="text-slate-400">
                {log.entityType} · {log.entityId.slice(0, 8)}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
