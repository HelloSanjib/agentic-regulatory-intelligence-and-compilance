"use client";

import { Bot, Send } from "lucide-react";
import { useState } from "react";
import { apiFetch } from "@/lib/client";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";

type Message = {
  role: "user" | "assistant";
  content: string;
  citations?: Array<{ title: string; version: number; chunkIndex: number; score: number }>;
};

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Ask about any uploaded regulation, policy change, risk, or required action."
    }
  ]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);

  async function ask() {
    if (!question.trim()) return;
    const prompt = question;
    setQuestion("");
    setMessages((current) => [...current, { role: "user", content: prompt }]);
    setLoading(true);
    const result = await apiFetch<{
      answer: string;
      citations: Array<{ title: string; version: number; chunkIndex: number; score: number }>;
    }>("/api/assistant", {
      method: "POST",
      body: JSON.stringify({ question: prompt })
    });
    setMessages((current) => [
      ...current,
      { role: "assistant", content: result.answer, citations: result.citations }
    ]);
    setLoading(false);
  }

  return (
    <div>
      <PageHeader
        eyebrow="RAG assistant"
        title="Ask AI about regulation"
        description="Contextual answers grounded in uploaded regulatory chunks with regulation-level citations."
      />
      <Card className="flex min-h-[70vh] flex-col overflow-hidden">
        <div className="flex-1 space-y-4 overflow-auto p-5">
          {messages.map((message, index) => (
            <div key={`${message.role}-${index}`} className={message.role === "user" ? "ml-auto max-w-3xl" : "max-w-3xl"}>
              <div
                className={
                  message.role === "user"
                    ? "border border-sky-400/25 bg-sky-400/10 p-4 text-sm"
                    : "border border-borderSoft bg-slate-950/45 p-4 text-sm"
                }
              >
                <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-slate-500">
                  {message.role === "assistant" && <Bot className="h-3.5 w-3.5" />}
                  {message.role}
                </div>
                <p className="whitespace-pre-wrap leading-7 text-slate-200">{message.content}</p>
                {message.citations && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {message.citations.map((citation) => (
                      <Badge key={`${citation.title}-${citation.chunkIndex}`} tone="info">
                        {citation.title} v{citation.version} · chunk {citation.chunkIndex + 1}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="border-t border-borderSoft p-4">
          <Textarea
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="What changed in KYC policy?"
          />
          <div className="mt-3 flex justify-end">
            <Button onClick={ask} disabled={loading}>
              <Send className="h-4 w-4" />
              {loading ? "Thinking..." : "Ask AI"}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
