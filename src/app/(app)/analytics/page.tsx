"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { apiFetch } from "@/lib/client";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Analytics = {
  tasksByStatus: Array<{ name: string; value: number }>;
  severityByRegulation: Array<{ name: string; value: number }>;
  heatmap: Array<{ department: string; open: number; critical: number; overdue: number }>;
};

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);

  useEffect(() => {
    apiFetch<Analytics>("/api/analytics").then(setAnalytics);
  }, []);

  if (!analytics) return <p className="text-sm text-slate-400">Loading analytics...</p>;

  return (
    <div>
      <PageHeader
        eyebrow="Analytics center"
        title="Compliance analytics"
        description="Cross-functional risk distribution, completion posture, and exportable compliance reporting."
        actions={
          <div className="flex gap-2">
            {["pdf", "csv", "xlsx"].map((format) => (
              <a key={format} href={`/api/exports/compliance?format=${format}`}>
                <Button variant="secondary">{format.toUpperCase()}</Button>
              </a>
            ))}
          </div>
        }
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-base font-semibold">Task completion analytics</h2>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.tasksByStatus}>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="value" fill="#34d399" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="text-base font-semibold">Regulation severity distribution</h2>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.severityByRegulation}>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="value" fill="#38bdf8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
      <Card className="mt-4 p-5">
        <h2 className="text-base font-semibold">AI-generated risk heatmap</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {analytics.heatmap.map((item) => (
            <div key={item.department} className="border border-borderSoft bg-slate-950/45 p-4">
              <p className="text-sm font-medium">{item.department}</p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div>
                  <p className="text-slate-500">Open</p>
                  <p className="mt-1 text-lg font-semibold">{item.open}</p>
                </div>
                <div>
                  <p className="text-slate-500">Critical</p>
                  <p className="mt-1 text-lg font-semibold text-amber-200">{item.critical}</p>
                </div>
                <div>
                  <p className="text-slate-500">Overdue</p>
                  <p className="mt-1 text-lg font-semibold text-rose-200">{item.overdue}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
