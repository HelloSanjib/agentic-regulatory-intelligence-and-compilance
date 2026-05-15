import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getOpenAiApiKey } from "@/lib/settings";

type StructuredRegulationAnalysis = {
  summary: string;
  changes: string[];
  departments: string[];
  deadlines: string[];
  complexity: number;
  operationalImpact: number;
  urgency: number;
  financialExposure: number;
  maps: Array<{
    title: string;
    description: string;
    department: string;
    dueDays: number;
    priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  }>;
  executiveSummary: string;
};

function heuristicAnalysis(text: string): StructuredRegulationAnalysis {
  const lower = text.toLowerCase();
  const departments = [
    lower.includes("cyber") || lower.includes("security") ? "Cybersecurity" : null,
    lower.includes("liquidity") || lower.includes("treasury") ? "Treasury" : null,
    lower.includes("kyc") || lower.includes("aml") ? "Compliance" : null,
    lower.includes("capital") || lower.includes("credit") ? "Risk" : null,
    lower.includes("hr") || lower.includes("training") ? "HR" : null,
    lower.includes("legal") || lower.includes("contract") ? "Legal" : null,
    lower.includes("finance") || lower.includes("reporting") ? "Finance" : null,
    "Operations"
  ].filter(Boolean) as string[];

  const changes = [
    lower.includes("kyc") ? "KYC controls require policy refresh and evidence-backed verification." : null,
    lower.includes("report") ? "Reporting obligations have been expanded with tighter timelines." : null,
    lower.includes("cyber") ? "Cybersecurity controls now require stronger monitoring and escalation." : null,
    lower.includes("audit") ? "Audit evidence requirements have become more explicit." : null
  ].filter(Boolean) as string[];

  const summary =
    text.length > 420 ? `${text.slice(0, 417)}...` : text || "Document received for analysis.";

  return {
    summary,
    changes: changes.length ? changes : ["Policy obligations require review, assignment, and audit tracking."],
    departments: Array.from(new Set(departments)),
    deadlines: lower.includes("30 days") ? ["30 days from issue date"] : ["Within the next compliance cycle"],
    complexity: Math.min(10, Math.max(3, Math.round(text.length / 800))),
    operationalImpact: lower.includes("critical") ? 9 : 6,
    urgency: lower.includes("immediate") || lower.includes("within 30 days") ? 9 : 6,
    financialExposure: lower.includes("penalty") || lower.includes("fine") ? 8 : 5,
    maps: [
      {
        title: "Review policy delta and update operating procedure",
        description: "Map the regulation against current controls, update the policy register, and document gaps.",
        department: departments[0] ?? "Compliance",
        dueDays: 14,
        priority: lower.includes("immediate") ? "CRITICAL" : "HIGH"
      },
      {
        title: "Collect implementation evidence",
        description: "Upload signed evidence, system screenshots, and approval artifacts for audit validation.",
        department: departments[1] ?? "Operations",
        dueDays: 21,
        priority: "HIGH"
      },
      {
        title: "Complete management attestation",
        description: "Obtain department-head signoff confirming controls are operating as required.",
        department: "Compliance",
        dueDays: 30,
        priority: "MEDIUM"
      }
    ],
    executiveSummary:
      "The regulation introduces material control updates requiring coordinated policy review, evidence collection, and executive oversight."
  };
}

export async function analyzeRegulation(text: string): Promise<StructuredRegulationAnalysis> {
  const apiKey = await getOpenAiApiKey();
  if (!apiKey) return heuristicAnalysis(text);

  const model = new ChatOpenAI({
    apiKey,
    model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
    temperature: 0.1
  });

  const response = await model.invoke([
    new SystemMessage(
      "You are a banking regulatory intelligence engine. Return valid JSON only with keys summary, changes, departments, deadlines, complexity, operationalImpact, urgency, financialExposure, maps, executiveSummary. scores are integers 1-10. maps is an array of title, description, department, dueDays, priority."
    ),
    new HumanMessage(text.slice(0, 20_000))
  ]);

  try {
    return JSON.parse(String(response.content)) as StructuredRegulationAnalysis;
  } catch {
    return heuristicAnalysis(text);
  }
}

export async function answerQuestion(question: string, context: string) {
  const apiKey = await getOpenAiApiKey();
  if (!apiKey) {
    return `Based on the retrieved regulation sections, ${context.slice(0, 420)}${context.length > 420 ? "..." : ""}`;
  }

  const model = new ChatOpenAI({
    apiKey,
    model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
    temperature: 0.1
  });

  const response = await model.invoke([
    new SystemMessage(
      "You are RegIntel AI. Answer only from the supplied regulation context. Be concise, cite section numbers when visible, and say when the context is insufficient."
    ),
    new HumanMessage(`Question: ${question}\n\nContext:\n${context}`)
  ]);

  return String(response.content);
}
