"use client";

import { UploadCloud } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { apiFetch } from "@/lib/client";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/field";

export default function UploadPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [form, setForm] = useState({
    title: "",
    regulator: "",
    sourceReference: ""
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) return;
    setLoading(true);
    setMessage("");
    const body = new FormData();
    body.append("file", file);
    Object.entries(form).forEach(([key, value]) => body.append(key, value));
    try {
      const result = await apiFetch<{ regulationId: string }>("/api/regulations/upload", {
        method: "POST",
        body
      });
      router.push(`/regulations/${result.regulationId}`);
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Document ingestion"
        title="Upload regulation"
        description="Drop a PDF, DOCX, or TXT file. The pipeline extracts text, indexes chunks, runs six agents, and creates MAPs automatically."
      />
      <Card className="max-w-4xl p-5">
        <form className="space-y-5" onSubmit={submit}>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="block text-sm text-slate-300">
              Regulation title
              <Input className="mt-2" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
            </label>
            <label className="block text-sm text-slate-300">
              Regulator
              <Input className="mt-2" value={form.regulator} onChange={(event) => setForm({ ...form, regulator: event.target.value })} />
            </label>
            <label className="block text-sm text-slate-300">
              Source reference
              <Input
                className="mt-2"
                value={form.sourceReference}
                onChange={(event) => setForm({ ...form, sourceReference: event.target.value })}
              />
            </label>
          </div>
          <div
            className={`flex min-h-56 cursor-pointer flex-col items-center justify-center border border-dashed p-6 text-center transition ${
              dragging ? "border-emerald-300 bg-emerald-300/10" : "border-slate-700 bg-slate-950/40"
            }`}
            onClick={() => fileInputRef.current?.click()}
            onDragEnter={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              setFile(event.dataTransfer.files[0] ?? null);
            }}
          >
            <UploadCloud className="h-8 w-8 text-sky-200" />
            <p className="mt-4 text-sm text-slate-200">{file ? file.name : "Drop regulation file here"}</p>
            <p className="mt-1 text-xs text-slate-500">PDF, DOCX, TXT</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt"
              className="hidden"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            />
          </div>
          {message && <p className="text-sm text-rose-200">{message}</p>}
          <Button disabled={!file || loading}>{loading ? "Analyzing..." : "Upload and analyze"}</Button>
        </form>
      </Card>
    </div>
  );
}
