export type BillAnalysisInput = {
  id: string;
  periodStart: Date;
  periodEnd: Date;
  totalAmount: number;
  totalKwh?: number | null;
  billedDemandKw?: number | null;
  energyCharge?: number | null;
  demandCharge?: number | null;
  fixedCharges?: number | null;
  taxesFees?: number | null;
};

export type BillAnomaly = {
  severity: "info" | "warning" | "critical";
  kind:
    | "total_bill_spike"
    | "usage_spike"
    | "effective_rate_increase"
    | "demand_charge_increase"
    | "new_fees";
  title: string;
  explanation: string;
  percentChange: number;
};

function safePercentChange(current: number, baseline: number) {
  if (!baseline) {
    return 0;
  }

  return ((current - baseline) / baseline) * 100;
}

function average(values: number[]) {
  if (!values.length) {
    return 0;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function getEffectiveEnergyRate(bill: BillAnalysisInput) {
  if (!bill.totalKwh || !bill.energyCharge) {
    return null;
  }

  return bill.energyCharge / bill.totalKwh;
}

function getDemandRate(bill: BillAnalysisInput) {
  if (!bill.billedDemandKw || !bill.demandCharge) {
    return null;
  }

  return bill.demandCharge / bill.billedDemandKw;
}

export function explainBillChange(current: BillAnalysisInput, previous?: BillAnalysisInput) {
  if (!previous) {
    return "Your first bill is saved. Upload another month to start tracking changes.";
  }

  const totalChange = safePercentChange(current.totalAmount, previous.totalAmount);
  const usageChange =
    current.totalKwh && previous.totalKwh
      ? safePercentChange(current.totalKwh, previous.totalKwh)
      : null;
  const rateChange =
    getEffectiveEnergyRate(current) && getEffectiveEnergyRate(previous)
      ? safePercentChange(getEffectiveEnergyRate(current)!, getEffectiveEnergyRate(previous)!)
      : null;
  const demandChange =
    current.billedDemandKw && previous.billedDemandKw
      ? safePercentChange(current.billedDemandKw, previous.billedDemandKw)
      : null;

  if (Math.abs(totalChange) < 10) {
    return "Your total bill is broadly in line with last month.";
  }

  if (usageChange !== null && usageChange >= 12) {
    return `Your total bill is up ${Math.round(totalChange)}% vs last month, mainly driven by ${Math.round(usageChange)}% higher usage.`;
  }

  if (
    rateChange !== null &&
    rateChange >= 10 &&
    usageChange !== null &&
    Math.abs(usageChange) < 6
  ) {
    return `Your total bill increased even though usage was nearly flat, suggesting a ${Math.round(rateChange)}% increase in effective energy rate or new fees.`;
  }

  if (demandChange !== null && demandChange >= 12) {
    return `Demand charges rose sharply because billed peak demand increased from ${Math.round(previous.billedDemandKw ?? 0)} kW to ${Math.round(current.billedDemandKw ?? 0)} kW.`;
  }

  return `Your total bill changed ${Math.round(totalChange)}% month over month. Review usage, rates, and any new fees for the main driver.`;
}

export function detectBillAnomalies(
  bills: BillAnalysisInput[],
  currentBillId: string,
): BillAnomaly[] {
  const sorted = [...bills].sort(
    (a, b) => a.periodEnd.getTime() - b.periodEnd.getTime(),
  );
  const currentIndex = sorted.findIndex((bill) => bill.id === currentBillId);

  if (currentIndex === -1) {
    return [];
  }

  const current = sorted[currentIndex];
  const previous = sorted[currentIndex - 1];
  const trailingThree = sorted.slice(Math.max(0, currentIndex - 3), currentIndex);
  const sameMonthLastYear = sorted.find((bill, index) => {
    if (index >= currentIndex) {
      return false;
    }

    return (
      bill.periodEnd.getMonth() === current.periodEnd.getMonth() &&
      bill.periodEnd.getFullYear() === current.periodEnd.getFullYear() - 1
    );
  });

  const anomalies: BillAnomaly[] = [];
  const trailingAverageTotal = average(trailingThree.map((bill) => bill.totalAmount));
  const previousTotalChange = previous
    ? safePercentChange(current.totalAmount, previous.totalAmount)
    : 0;
  const trailingAverageChange = trailingAverageTotal
    ? safePercentChange(current.totalAmount, trailingAverageTotal)
    : 0;

  if (previous && (previousTotalChange >= 15 || trailingAverageChange >= 15)) {
    anomalies.push({
      severity: previousTotalChange >= 25 ? "critical" : "warning",
      kind: "total_bill_spike",
      title: "Total bill spiked",
      explanation: explainBillChange(current, previous),
      percentChange: previousTotalChange,
    });
  }

  if (previous && current.totalKwh && previous.totalKwh) {
    const usageChange = safePercentChange(current.totalKwh, previous.totalKwh);

    if (usageChange >= 12) {
      anomalies.push({
        severity: usageChange >= 20 ? "critical" : "warning",
        kind: "usage_spike",
        title: "Usage increased materially",
        explanation: `Usage increased ${Math.round(usageChange)}% compared with the prior bill.`,
        percentChange: usageChange,
      });
    }
  }

  if (previous) {
    const currentRate = getEffectiveEnergyRate(current);
    const previousRate = getEffectiveEnergyRate(previous);

    if (currentRate && previousRate) {
      const rateChange = safePercentChange(currentRate, previousRate);
      const usageChange =
        current.totalKwh && previous.totalKwh
          ? safePercentChange(current.totalKwh, previous.totalKwh)
          : 0;

      if (rateChange >= 10 && Math.abs(usageChange) < 8) {
        anomalies.push({
          severity: rateChange >= 18 ? "critical" : "warning",
          kind: "effective_rate_increase",
          title: "Effective energy rate increased",
          explanation: `Energy rate increased ${Math.round(rateChange)}% while usage stayed mostly flat.`,
          percentChange: rateChange,
        });
      }
    }
  }

  if (previous && current.demandCharge && previous.demandCharge) {
    const demandChargeChange = safePercentChange(current.demandCharge, previous.demandCharge);

    if (demandChargeChange >= 15) {
      anomalies.push({
        severity: demandChargeChange >= 25 ? "critical" : "warning",
        kind: "demand_charge_increase",
        title: "Demand charge jumped",
        explanation: explainBillChange(current, previous),
        percentChange: demandChargeChange,
      });
    }
  }

  if (previous) {
    const previousOther =
      previous.totalAmount -
      (previous.energyCharge ?? 0) -
      (previous.demandCharge ?? 0);
    const currentOther =
      current.totalAmount - (current.energyCharge ?? 0) - (current.demandCharge ?? 0);
    const otherChange = safePercentChange(currentOther, previousOther);

    if (currentOther > previousOther + 20 && otherChange >= 20) {
      anomalies.push({
        severity: "warning",
        kind: "new_fees",
        title: "Other charges increased",
        explanation: "Fixed charges, taxes, or fees appear higher than the previous bill.",
        percentChange: otherChange,
      });
    }
  }

  if (sameMonthLastYear) {
    const yearOverYearChange = safePercentChange(
      current.totalAmount,
      sameMonthLastYear.totalAmount,
    );

    if (yearOverYearChange >= 20) {
      anomalies.push({
        severity: yearOverYearChange >= 30 ? "critical" : "warning",
        kind: "total_bill_spike",
        title: "Bill is high for this time of year",
        explanation: `This bill is ${Math.round(yearOverYearChange)}% higher than the same month last year.`,
        percentChange: yearOverYearChange,
      });
    }
  }

  return anomalies;
}

export function summarizeAnomalySeverity(anomalies: BillAnomaly[]) {
  if (anomalies.some((anomaly) => anomaly.severity === "critical")) {
    return "critical";
  }

  if (anomalies.some((anomaly) => anomaly.severity === "warning")) {
    return "warning";
  }

  return "info";
}
