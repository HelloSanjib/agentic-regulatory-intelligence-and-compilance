"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { apiFetch } from "@/lib/client";
import { MetricCard } from "@/components/metric-card";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type DashboardData = {
  metrics: {
    totalRegulations: number;
    pendingTasks: number;
    highRiskRegulations: number;
    completionRate: number;
    overdueActions: number;
    auditReadiness: number;
  };
  recentRegulations: Array<{ id: string; title: string; severity: string; updatedAt: string }>;
  activeWorkflows: number;
  trend: Array<{ date: string; completed: number }>;
  departmentPerformance: Array<{ name: string; workload: number; completion: number; risk: number }>;
  severityBreakdown: Array<{ name: string; value: number }>;
  aiConfidence: Array<{ name: string; value: number }>;
};

const colors = ["#34d399", "#38bdf8", "#f59e0b", "#fb7185"];

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    apiFetch<DashboardData>("/api/dashboard").then(setData);
  }, []);

  if (!data) return <p className="text-sm text-slate-400">Loading dashboard...</p>;

  return (
    <div>
      <PageHeader
        eyebrow="Executive dashboard"
        title="Compliance control tower"
        description="A live view of regulatory intake, risk, MAP completion, agent activity, and audit readiness."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Regulations" value={data.metrics.totalRegulations} hint="Processed in registry" />
        <MetricCard label="Pending MAPs" value={data.metrics.pendingTasks} hint="Awaiting completion" />
        <MetricCard label="High risk" value={data.metrics.highRiskRegulations} hint="High or critical" />
        <MetricCard label="Completion" value={`${data.metrics.completionRate}%`} hint="Approved actions" />
        <MetricCard label="Audit readiness" value={`${data.metrics.auditReadiness}%`} hint="30-day posture" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_0.9fr]">
        <Card className="p-5">
          <h2 className="text-base font-semibold">Compliance trend</h2>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.trend}>
                <defs>
                  <linearGradient id="trend" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#34d399" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
                <XAxis dataKey="date" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Area type="monotone" dataKey="completed" stroke="#34d399" fill="url(#trend)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-semibold">Severity breakdown</h2>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.severityBreakdown} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92}>
                  {data.severityBreakdown.map((entry, index) => (
                    <Cell key={entry.name} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1fr_0.8fr]">
        <Card className="p-5">
          <h2 className="text-base font-semibold">Department performance</h2>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.departmentPerformance}>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="completion" fill="#38bdf8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-semibold">AI confidence metrics</h2>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.aiConfidence}>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="value" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Recent updates</h2>
            <Badge tone="info">{data.activeWorkflows} active agents</Badge>
          </div>
          <div className="mt-5 space-y-3">
            {data.recentRegulations.map((regulation, index) => (
              <motion.div
                key={regulation.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                className="border border-borderSoft bg-slate-950/45 p-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium">{regulation.title}</p>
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
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Updated {new Date(regulation.updatedAt).toLocaleString()}
                </p>
              </motion.div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
