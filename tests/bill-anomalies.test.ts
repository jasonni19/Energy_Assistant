import { describe, expect, it } from "vitest";

import { detectBillAnomalies, explainBillChange } from "@/lib/analysis/bill-anomalies";

const bills = [
  {
    id: "jan",
    periodStart: new Date("2025-01-01"),
    periodEnd: new Date("2025-01-31"),
    totalAmount: 2000,
    totalKwh: 10000,
    billedDemandKw: 40,
    energyCharge: 1400,
    demandCharge: 450,
    fixedCharges: 100,
    taxesFees: 50,
  },
  {
    id: "feb",
    periodStart: new Date("2025-02-01"),
    periodEnd: new Date("2025-02-28"),
    totalAmount: 2480,
    totalKwh: 11800,
    billedDemandKw: 41,
    energyCharge: 1652,
    demandCharge: 460,
    fixedCharges: 200,
    taxesFees: 168,
  },
];

describe("bill anomaly detection", () => {
  it("flags a total bill spike driven by usage", () => {
    const anomalies = detectBillAnomalies(bills, "feb");

    expect(anomalies.some((anomaly) => anomaly.kind === "total_bill_spike")).toBe(true);
    expect(anomalies.some((anomaly) => anomaly.kind === "usage_spike")).toBe(true);
  });

  it("generates plain-English explanations", () => {
    expect(explainBillChange(bills[1], bills[0])).toContain("mainly driven by 18% higher usage");
  });
});
