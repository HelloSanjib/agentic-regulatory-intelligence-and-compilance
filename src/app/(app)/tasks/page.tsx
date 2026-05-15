"use client";

import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/client";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select, Textarea } from "@/components/ui/field";

type Task = {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: string;
  status: string;
  regulation: { title: string };
  department: { name: string };
  assignedUser: { name: string } | null;
  comments: Array<{ id: string }>;
  evidenceFiles: Array<{ id: string; fileName: string; verified: boolean }>;
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [status, setStatus] = useState("ALL");
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  async function load() {
    setTasks(await apiFetch<Task[]>("/api/tasks"));
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 15_000);
    return () => clearInterval(interval);
  }, []);

  const visibleTasks = useMemo(
    () => (status === "ALL" ? tasks : tasks.filter((task) => task.status === status)),
    [status, tasks]
  );

  async function updateStatus(id: string, nextStatus: string) {
    await apiFetch(`/api/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: nextStatus })
    });
    await load();
  }

  async function approve(id: string) {
    await apiFetch(`/api/tasks/${id}/approve`, { method: "POST", body: "{}" });
    await load();
  }

  async function addComment(id: string) {
    const body = commentDrafts[id];
    if (!body) return;
    await apiFetch(`/api/tasks/${id}/comments`, {
      method: "POST",
      body: JSON.stringify({ body })
    });
    setCommentDrafts((current) => ({ ...current, [id]: "" }));
    await load();
  }

  async function uploadEvidence(id: string, file?: File) {
    if (!file) return;
    const body = new FormData();
    body.append("file", file);
    await apiFetch(`/api/tasks/${id}/evidence`, { method: "POST", body });
    await load();
  }

  async function verifyEvidence(id: string) {
    await apiFetch(`/api/evidence/${id}/verify`, { method: "POST", body: "{}" });
    await load();
  }

  async function runSweep() {
    await apiFetch("/api/workflows/sweep", { method: "POST", body: "{}" });
    await load();
  }

  return (
    <div>
      <PageHeader
        eyebrow="Measurable action points"
        title="Task management"
        description="Assign ownership, attach evidence, comment, approve, and escalate MAPs through controlled workflow states."
        actions={
          <div className="flex gap-2">
            <Select value={status} onChange={(event) => setStatus(event.target.value)} className="w-44">
              {["ALL", "PENDING", "IN_REVIEW", "APPROVED", "REJECTED", "OVERDUE", "ESCALATED"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </Select>
            <Button variant="secondary" onClick={runSweep}>
              Run SLA sweep
            </Button>
          </div>
        }
      />

      <div className="space-y-4">
        {visibleTasks.map((task) => (
          <Card key={task.id} className="p-5">
            <div className="flex flex-col gap-5 xl:flex-row xl:justify-between">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold">{task.title}</h2>
                  <Badge tone={task.priority === "CRITICAL" ? "danger" : task.priority === "HIGH" ? "warning" : "neutral"}>
                    {task.priority}
                  </Badge>
                  <Badge tone={task.status === "APPROVED" ? "success" : "info"}>{task.status}</Badge>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-300">{task.description}</p>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                  <span>{task.regulation.title}</span>
                  <span>{task.department.name}</span>
                  <span>{task.assignedUser?.name ?? "Unassigned"}</span>
                  <span>Due {new Date(task.dueDate).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex flex-wrap items-start gap-2">
                <Button variant="secondary" size="sm" onClick={() => updateStatus(task.id, "IN_REVIEW")}>
                  Send to review
                </Button>
                <Button size="sm" onClick={() => approve(task.id)}>
                  Approve
                </Button>
                <Button variant="danger" size="sm" onClick={() => updateStatus(task.id, "REJECTED")}>
                  Reject
                </Button>
              </div>
            </div>
            <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_0.8fr]">
              <div>
                <label className="text-sm text-slate-300">
                  Add comment
                  <Textarea
                    className="mt-2"
                    value={commentDrafts[task.id] ?? ""}
                    onChange={(event) =>
                      setCommentDrafts((current) => ({ ...current, [task.id]: event.target.value }))
                    }
                  />
                </label>
                <Button className="mt-2" size="sm" onClick={() => addComment(task.id)}>
                  Save comment
                </Button>
              </div>
              <div className="space-y-3">
                <label className="block text-sm text-slate-300">
                  Upload evidence
                  <Input
                    className="mt-2"
                    type="file"
                    onChange={(event) => uploadEvidence(task.id, event.target.files?.[0])}
                  />
                </label>
                <div className="text-sm text-slate-400">
                  <p>{task.comments.length} comments</p>
                  <p className="mt-1">{task.evidenceFiles.length} evidence files</p>
                  {task.evidenceFiles.map((file) => (
                    <div key={file.id} className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>{file.fileName}</span>
                      {file.verified ? (
                        <Badge tone="success">Verified</Badge>
                      ) : (
                        <Button variant="ghost" size="sm" onClick={() => verifyEvidence(file.id)}>
                          Verify
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        ))}
        {visibleTasks.length === 0 && <Card className="p-6 text-sm text-slate-400">No MAPs match this filter.</Card>}
      </div>
    </div>
  );
}
