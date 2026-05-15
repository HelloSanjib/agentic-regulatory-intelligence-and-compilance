"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/client";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type RegulationDetail = {
  id: string;
  title: string;
  regulator: string;
  sourceReference: string;
  severity: string;
  riskScore: number;
  summary: string;
  currentVersion: { id: string; versionNumber: number; extractedText: string } | null;
  versions: Array<{ id: string; versionNumber: number; fileName: string }>;
  departments: Array<{ department: { name: string } }>;
  insights: Array<{ id: string; kind: string; payload: unknown }>;
  tasks: Array<{ id: string; title: string; status: string; department: { name: string } }>;
  workflows: Array<{
    id: string;
    steps: Array<{ id: string; agentName: string; status: string; summary: string }>;
  }>;
};

type Comparison = {
  diff: Array<{ value: string; added?: boolean; removed?: boolean }>;
  impact: string[];
};

export default function RegulationDetailPage() {
  const params = useParams<{ id: string }>();
  const [regulation, setRegulation] = useState<RegulationDetail | null>(null);
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const [versionFile, setVersionFile] = useState<File | null>(null);
  const [uploadingVersion, setUploadingVersion] = useState(false);

  useEffect(() => {
    const load = () => apiFetch<RegulationDetail>(`/api/regulations/${params.id}`).then(setRegulation);
    load();
    const interval = setInterval(load, 15_000);
    return () => clearInterval(interval);
  }, [params.id]);

  const previousVersion = regulation?.versions[1];
  const latestVersion = regulation?.versions[0];

  async function compare() {
    if (!previousVersion || !latestVersion) return;
    const result = await apiFetch<Comparison>(
      `/api/regulations/compare?previousVersionId=${previousVersion.id}&nextVersionId=${latestVersion.id}`
    );
    setComparison(result);
  }

  async function uploadVersion() {
    if (!regulation || !versionFile) return;
    setUploadingVersion(true);
    const body = new FormData();
    body.append("file", versionFile);
    body.append("title", regulation.title);
    body.append("regulator", regulation.regulator);
    body.append("sourceReference", regulation.sourceReference);
    body.append("regulationId", regulation.id);
    await apiFetch("/api/regulations/upload", { method: "POST", body });
    setVersionFile(null);
    setRegulation(await apiFetch<RegulationDetail>(`/api/regulations/${params.id}`));
    setUploadingVersion(false);
  }

  const executiveSummary = useMemo(() => {
    const insight = regulation?.insights.find((item) => item.kind === "executive_summary");
    if (!insight || typeof insight.payload !== "object" || insight.payload === null) return null;
    return (insight.payload as { text?: string }).text ?? null;
  }, [regulation]);

  if (!regulation) return <p className="text-sm text-slate-400">Loading regulation...</p>;

  return (
    <div>
      <PageHeader
        eyebrow="Regulation detail"
        title={regulation.title}
        description={`${regulation.regulator} · ${regulation.sourceReference}`}
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_0.7fr]">
        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={regulation.severity === "CRITICAL" ? "danger" : regulation.severity === "HIGH" ? "warning" : "neutral"}>
                {regulation.severity}
              </Badge>
              <Badge tone="info">Risk {regulation.riskScore}</Badge>
              <Badge>v{regulation.currentVersion?.versionNumber}</Badge>
            </div>
            <h2 className="mt-5 text-base font-semibold">AI summary</h2>
            <p className="mt-3 text-sm leading-7 text-slate-300">{regulation.summary}</p>
            {executiveSummary && (
              <>
                <h3 className="mt-5 text-sm font-semibold text-white">Executive summary</h3>
                <p className="mt-2 text-sm leading-7 text-slate-400">{executiveSummary}</p>
              </>
            )}
            <div className="mt-5 flex flex-wrap gap-2">
              {["pdf", "csv", "xlsx"].map((format) => (
                <a key={format} href={`/api/regulations/${regulation.id}/export?format=${format}`}>
                  <Button variant="secondary" size="sm">
                    Export {format.toUpperCase()}
                  </Button>
                </a>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Generated MAPs</h2>
              <Badge tone="info">{regulation.tasks.length}</Badge>
            </div>
            <div className="mt-4 space-y-3">
              {regulation.tasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between border border-borderSoft bg-slate-950/45 p-3">
                  <div>
                    <p className="text-sm font-medium">{task.title}</p>
                    <p className="mt-1 text-xs text-slate-500">{task.department.name}</p>
                  </div>
                  <Badge tone={task.status === "APPROVED" ? "success" : "warning"}>{task.status}</Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Version comparison</h2>
              <Button variant="secondary" size="sm" onClick={compare} disabled={!previousVersion || !latestVersion}>
                Compare latest versions
              </Button>
            </div>
            {comparison ? (
              <>
                <div className="mt-4 flex flex-wrap gap-2">
                  {comparison.impact.map((item) => (
                    <Badge key={item} tone="info">
                      {item}
                    </Badge>
                  ))}
                </div>
                <div className="mt-4 max-h-72 overflow-auto border border-borderSoft bg-slate-950/45 p-4 text-sm leading-7">
                  {comparison.diff.map((part, index) => (
                    <span
                      key={`${part.value}-${index}`}
                      className={
                        part.added
                          ? "bg-emerald-400/20 text-emerald-100"
                          : part.removed
                            ? "bg-rose-400/20 text-rose-100 line-through"
                            : ""
                      }
                    >
                      {part.value}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <p className="mt-4 text-sm text-slate-400">
                {previousVersion ? "Run comparison to inspect policy deltas." : "Upload a second version to enable comparison."}
              </p>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="text-base font-semibold">Upload new version</h2>
            <input
              className="mt-4 block w-full text-sm text-slate-300"
              type="file"
              accept=".pdf,.docx,.txt"
              onChange={(event) => setVersionFile(event.target.files?.[0] ?? null)}
            />
            <Button className="mt-3" size="sm" onClick={uploadVersion} disabled={!versionFile || uploadingVersion}>
              {uploadingVersion ? "Analyzing..." : "Upload version"}
            </Button>
          </Card>

          <Card className="p-5">
            <h2 className="text-base font-semibold">Impacted departments</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {regulation.departments.map((item) => (
                <Badge key={item.department.name}>{item.department.name}</Badge>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-base font-semibold">Live agent workflow</h2>
            <div className="mt-4 space-y-3">
              {regulation.workflows[0]?.steps.map((step) => (
                <div key={step.id} className="border border-borderSoft bg-slate-950/45 p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{step.agentName.replaceAll("_", " ")}</p>
                    <Badge tone={step.status === "COMPLETED" ? "success" : "info"}>{step.status}</Badge>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">{step.summary || "Queued"}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-base font-semibold">Detected insights</h2>
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              {regulation.insights.map((insight) => (
                <div key={insight.id} className="border border-borderSoft bg-slate-950/45 p-3">
                  <p className="font-medium">{insight.kind.replaceAll("_", " ")}</p>
                  <pre className="mt-2 whitespace-pre-wrap font-sans text-xs text-slate-400">
                    {JSON.stringify(insight.payload, null, 2)}
                  </pre>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
