import type { Prisma, PrismaClient } from "@prisma/client";

import {
  detectBillAnomalies,
  explainBillChange,
  summarizeAnomalySeverity,
  type BillAnalysisInput,
} from "@/lib/analysis/bill-anomalies";

function mapBillToAnalysisInput(
  bill: {
    id: string;
    billingPeriodStart: Date;
    billingPeriodEnd: Date;
    totalAmount: Prisma.Decimal;
    totalKwh: Prisma.Decimal | null;
    billedDemandKw: Prisma.Decimal | null;
    energyCharge: Prisma.Decimal | null;
    demandCharge: Prisma.Decimal | null;
    fixedCharges: Prisma.Decimal | null;
    taxesFees: Prisma.Decimal | null;
  },
): BillAnalysisInput {
  return {
    id: bill.id,
    periodStart: bill.billingPeriodStart,
    periodEnd: bill.billingPeriodEnd,
    totalAmount: Number(bill.totalAmount),
    totalKwh: bill.totalKwh ? Number(bill.totalKwh) : undefined,
    billedDemandKw: bill.billedDemandKw ? Number(bill.billedDemandKw) : undefined,
    energyCharge: bill.energyCharge ? Number(bill.energyCharge) : undefined,
    demandCharge: bill.demandCharge ? Number(bill.demandCharge) : undefined,
    fixedCharges: bill.fixedCharges ? Number(bill.fixedCharges) : undefined,
    taxesFees: bill.taxesFees ? Number(bill.taxesFees) : undefined,
  };
}

function toSeverity(value: ReturnType<typeof summarizeAnomalySeverity>) {
  if (value === "critical") {
    return "CRITICAL" as const;
  }

  if (value === "warning") {
    return "WARNING" as const;
  }

  return "INFO" as const;
}

export async function rebuildLocationBillAnalyses(
  db: PrismaClient | Prisma.TransactionClient,
  organizationId: string,
  locationId: string,
) {
  const bills = await db.bill.findMany({
    where: {
      organizationId,
      locationId,
      status: "CONFIRMED",
    },
    orderBy: {
      billingPeriodEnd: "asc",
    },
  });

  await db.analysisResult.deleteMany({
    where: {
      organizationId,
      locationId,
      kind: "BILL_ANOMALY",
    },
  });

  const inputs = bills.map(mapBillToAnalysisInput);

  for (const bill of bills) {
    const currentInput = inputs.find((entry) => entry.id === bill.id);

    if (!currentInput) {
      continue;
    }

    const currentIndex = inputs.findIndex((entry) => entry.id === bill.id);
    const previous = currentIndex > 0 ? inputs[currentIndex - 1] : undefined;
    const anomalies = detectBillAnomalies(inputs, bill.id);
    const summary = explainBillChange(currentInput, previous);

    if (!anomalies.length) {
      await db.analysisResult.create({
        data: {
          organizationId,
          locationId,
          billId: bill.id,
          kind: "BILL_ANOMALY",
          severity: "INFO",
          title: "Bill reviewed",
          summary,
          details: {
            anomalies: [],
            explanation: summary,
          },
        },
      });
      continue;
    }

    for (const anomaly of anomalies) {
      await db.analysisResult.create({
        data: {
          organizationId,
          locationId,
          billId: bill.id,
          kind: "BILL_ANOMALY",
          severity: toSeverity(summarizeAnomalySeverity([anomaly])),
          title: anomaly.title,
          summary: anomaly.explanation,
          details: anomaly,
        },
      });
    }
  }
}
