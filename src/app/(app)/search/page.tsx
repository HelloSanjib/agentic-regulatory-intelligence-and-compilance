"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/client";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";

type SearchResult = {
  type: string;
  id: string;
  title: string;
};

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All");
  const [sort, setSort] = useState("relevance");
  const [results, setResults] = useState<SearchResult[]>([]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!query.trim()) {
        setResults([]);
        return;
      }
      apiFetch<SearchResult[]>(
        `/api/search?q=${encodeURIComponent(query)}&type=${encodeURIComponent(type)}&sort=${encodeURIComponent(sort)}`
      ).then(setResults);
    }, 180);
    return () => clearTimeout(timeout);
  }, [query, sort, type]);

  return (
    <div>
      <PageHeader
        eyebrow="Global search"
        title="Advanced search"
        description="Search regulations, MAPs, departments, employees, and audit actions with filters and sorting."
      />
      <Card className="p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_180px_180px]">
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search workspace" />
          <Select value={type} onChange={(event) => setType(event.target.value)}>
            {["All", "Regulation", "Task", "Department", "User", "Audit"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
          <Select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="relevance">Relevance</option>
            <option value="alphabetical">Alphabetical</option>
          </Select>
        </div>
        <div className="mt-5 space-y-2">
          {results.map((result) => (
            <div key={`${result.type}-${result.id}`} className="flex items-center justify-between border border-borderSoft bg-slate-950/45 p-3">
              <span>{result.title}</span>
              <Badge tone="info">{result.type}</Badge>
            </div>
          ))}
          {query && results.length === 0 && <p className="text-sm text-slate-400">No results found.</p>}
        </div>
      </Card>
    </div>
  );
}
