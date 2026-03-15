import { describe, expect, it } from "vitest";

import {
  calculateMonthlyPeak,
  getPeakWarnings,
  normalizeDemandKw,
} from "@/lib/analysis/peak-demand";

const readings = [
  { timestamp: new Date("2025-01-01T08:00:00"), demandKw: 42 },
  { timestamp: new Date("2025-01-01T08:15:00"), demandKw: 56 },
  { timestamp: new Date("2025-01-01T08:30:00"), demandKw: 53 },
];

describe("peak demand helpers", () => {
  it("finds the monthly peak", () => {
    const peak = calculateMonthlyPeak(readings);

    expect(peak?.demandKw).toBe(56);
  });

  it("normalizes kWh interval values to kW", () => {
    expect(normalizeDemandKw(14, "KWH_INTERVAL", 15)).toBe(56);
  });

  it("computes threshold warnings from the latest interval", () => {
    const warnings = getPeakWarnings(readings);

    expect(warnings.find((warning) => warning.level === 90)?.triggered).toBe(true);
    expect(warnings.find((warning) => warning.level === 100)?.triggered).toBe(false);
  });
});
