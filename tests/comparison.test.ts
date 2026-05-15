import { describe, expect, it } from "vitest";
import { compareRegulationText } from "@/lib/comparison";

describe("regulation comparison", () => {
  it("detects mandatory additions", () => {
    const result = compareRegulationText("Banks review accounts annually.", "Banks must review accounts quarterly.");
    expect(result.impact.some((item) => item.includes("mandatory"))).toBe(true);
  });
});
