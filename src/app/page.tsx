import Image from "next/image";
import Link from "next/link";
import { Bot, Building2, FileSearch, ShieldCheck, Sparkles, Workflow } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const features = [
  {
    title: "Regulatory ingestion",
    description: "PDF, DOCX, and TXT extraction with semantic indexing and version history.",
    icon: FileSearch
  },
  {
    title: "Agentic analysis",
    description: "Reader, risk, routing, MAP, audit, and executive agents working as one chain.",
    icon: Bot
  },
  {
    title: "Workflow control",
    description: "Approvals, SLAs, escalations, evidence, and department ownership.",
    icon: Workflow
  },
  {
    title: "Audit certainty",
    description: "Immutable logs, exportable records, and traceable AI decisions.",
    icon: ShieldCheck
  }
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <section className="relative min-h-[78vh] overflow-hidden border-b border-borderSoft">
        <Image
          src="/images/regintel-hero.png"
          alt="Regulatory intelligence command center"
          fill
          priority
          className="object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,17,31,0.98),rgba(7,17,31,0.82),rgba(7,17,31,0.55))]" />
        <div className="relative mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-between px-6 py-8 lg:px-8">
          <nav className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center border border-emerald-400/30 bg-emerald-400/10">
                <Sparkles className="h-5 w-5 text-emerald-200" />
              </div>
              <div>
                <p className="font-semibold">RegIntel AI</p>
                <p className="text-xs text-slate-400">Agentic compliance platform</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Link href="/login">
                <Button variant="secondary">Login</Button>
              </Link>
              <Link href="/signup">
                <Button>Start workspace</Button>
              </Link>
            </div>
          </nav>

          <div className="max-w-3xl pb-10 pt-16">
            <p className="text-xs uppercase tracking-[0.2em] text-emerald-200">
              Banking-grade regulatory operations
            </p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight text-white md:text-6xl">
              RegIntel AI
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
              Monitor regulatory change, turn obligations into measurable action points, route work across
              departments, and keep every decision audit-ready from one command center.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login">
                <Button>Open command center</Button>
              </Link>
              <Link href="/signup">
                <Button variant="secondary">Create account</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-6 py-8 md:grid-cols-4 lg:px-8">
        {[
          ["2.4h", "Average regulation-to-MAP cycle"],
          ["94%", "AI extraction confidence"],
          ["8", "Departments orchestrated"],
          ["100%", "Audit-traceable actions"]
        ].map(([value, label]) => (
          <div key={label} className="border-l border-borderSoft pl-4">
            <p className="text-3xl font-semibold text-white">{value}</p>
            <p className="mt-1 text-sm text-slate-400">{label}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
        <div className="grid gap-4 md:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} className="p-5">
                <Icon className="h-5 w-5 text-sky-200" />
                <h2 className="mt-4 text-base font-semibold text-white">{feature.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">{feature.description}</p>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-6 py-8 lg:grid-cols-[1.2fr_0.8fr] lg:px-8">
        <Card className="p-6">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Workflow</p>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {[
              "Reader extracts policy shifts",
              "Risk agent scores operational exposure",
              "Routing agent assigns departments",
              "MAP agent creates measurable actions",
              "Audit agent verifies evidence",
              "Executive agent briefs leadership"
            ].map((item, index) => (
              <div
                key={item}
                className="animate-pulseSoft border border-borderSoft bg-slate-950/50 p-4 text-sm text-slate-300"
                style={{ animationDelay: `${index * 180}ms` }}
              >
                <span className="text-emerald-200">0{index + 1}</span>
                <p className="mt-2">{item}</p>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <Building2 className="h-5 w-5 text-amber-200" />
            <h2 className="text-base font-semibold text-white">Enterprise trust</h2>
          </div>
          <div className="mt-5 space-y-4 text-sm text-slate-300">
            <p>JWT authentication, role permissions, CSRF protection, immutable audit logs, and exportable evidence.</p>
            <p>Designed for compliance officers, risk managers, auditors, department heads, and executives.</p>
          </div>
        </Card>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["Chief Compliance Officer", "We moved from scattered spreadsheets to one live control room."],
            ["Head of Risk", "The routing and heatmaps made cross-functional exposure visible in minutes."],
            ["Internal Audit", "Evidence trails are finally reviewable without hunting across systems."]
          ].map(([role, quote]) => (
            <Card key={role} className="p-5">
              <p className="text-sm leading-6 text-slate-300">"{quote}"</p>
              <p className="mt-4 text-xs uppercase tracking-[0.18em] text-slate-500">{role}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["Compliance Core", "$0", "For evaluation workspaces and hackathon demos"],
            ["Banking Ops", "Contact", "For production teams, SSO, SMTP, and managed deployment"],
            ["Enterprise", "Contact", "For multi-entity governance and advanced controls"]
          ].map(([name, price, copy]) => (
            <Card key={name} className="p-5">
              <p className="text-sm text-slate-400">{name}</p>
              <p className="mt-3 text-2xl font-semibold text-white">{price}</p>
              <p className="mt-3 text-sm text-slate-400">{copy}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-t border-borderSoft px-6 py-10 text-center">
        <h2 className="text-2xl font-semibold text-white">Run compliance like a live operating system.</h2>
        <div className="mt-5">
          <Link href="/signup">
            <Button>Create RegIntel workspace</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
