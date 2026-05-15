import { describe, expect, it } from "vitest";
import { calculateRiskScore, severityFromScore } from "@/lib/risk";

describe("risk model", () => {
  it("scores and classifies critical regulations", () => {
    const score = calculateRiskScore({
      complexity: 10,
      operationalImpact: 10,
      affectedDepartments: 8,
      urgency: 10,
      financialExposure: 10
    });
    expect(score).toBeGreaterThanOrEqual(80);
    expect(severityFromScore(score)).toBe("CRITICAL");
  });
});
