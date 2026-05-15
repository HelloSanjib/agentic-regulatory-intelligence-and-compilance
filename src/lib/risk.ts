import { RegulationSeverity } from "@prisma/client";

export type RiskInputs = {
  complexity: number;
  operationalImpact: number;
  affectedDepartments: number;
  urgency: number;
  financialExposure: number;
};

export function calculateRiskScore(inputs: RiskInputs) {
  const score =
    inputs.complexity * 0.22 +
    inputs.operationalImpact * 0.24 +
    inputs.affectedDepartments * 0.16 +
    inputs.urgency * 0.2 +
    inputs.financialExposure * 0.18;
  return Math.round(score * 10);
}

export function severityFromScore(score: number): RegulationSeverity {
  if (score >= 80) return "CRITICAL";
  if (score >= 60) return "HIGH";
  if (score >= 35) return "MEDIUM";
  return "LOW";
}
