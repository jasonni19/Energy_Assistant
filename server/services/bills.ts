import { endOfMonth, startOfMonth } from "date-fns";
import type { Prisma, PrismaClient } from "@prisma/client";

import type { ParsedBillDraft } from "@/lib/bills/parser";
import type { BillFormValues } from "@/lib/validation/bill";
import { rebuildLocationBillAnalyses } from "@/server/services/bill-analysis";
import { upsertUtilityAccount } from "@/server/services/utility-accounts";

function toDecimalOrNull(value: number | undefined) {
  return typeof value === "number" ? value : null;
}

function buildLineItems(input: BillFormValues) {
  return [
    {
      category: "ENERGY" as const,
      label: "Energy charge",
      amount: input.energyCharge ?? 0,
    },
    {
      category: "DEMAND" as const,
      label: "Demand charge",
      amount: input.demandCharge ?? 0,
    },
    {
      category: "FIXED" as const,
      label: "Fixed charges",
      amount: input.fixedCharges ?? 0,
    },
    {
      category: "TAX" as const,
      label: "Taxes and fees",
      amount: input.taxesFees ?? 0,
    },
  ].filter((item) => item.amount > 0);
}

export async function saveBill(
  db: PrismaClient | Prisma.TransactionClient,
  organizationId: string,
  input: BillFormValues,
) {
  const utilityAccount = await upsertUtilityAccount(db, {
    utilityAccountId: input.utilityAccountId,
    locationId: input.locationId,
    organizationId,
    utilityName: input.utilityName,
    accountNumber: input.accountNumber,
  });

  const payload = {
    organizationId,
    locationId: input.locationId,
    utilityAccountId: utilityAccount?.id ?? null,
    billingPeriodStart: new Date(input.billingPeriodStart),
    billingPeriodEnd: new Date(input.billingPeriodEnd),
    issueDate: input.issueDate ? new Date(input.issueDate) : null,
    dueDate: input.dueDate ? new Date(input.dueDate) : null,
    totalAmount: input.totalAmount,
    totalKwh: toDecimalOrNull(input.totalKwh),
    billedDemandKw: toDecimalOrNull(input.billedDemandKw),
    energyCharge: toDecimalOrNull(input.energyCharge),
    demandCharge: toDecimalOrNull(input.demandCharge),
    fixedCharges: toDecimalOrNull(input.fixedCharges),
    taxesFees: toDecimalOrNull(input.taxesFees),
    utilityName: input.utilityName ?? null,
    accountNumber: input.accountNumber ?? null,
    extractionNotes: input.extractionNotes ?? null,
    source: input.source,
    status: input.status,
  };

  const bill = input.billId
    ? await db.bill.update({
        where: { id: input.billId },
        data: payload,
      })
    : await db.bill.create({
        data: payload,
      });

  await db.billLineItem.deleteMany({
    where: { billId: bill.id },
  });

  const lineItems = buildLineItems(input);

  if (lineItems.length) {
    await db.billLineItem.createMany({
      data: lineItems.map((item) => ({
        billId: bill.id,
        category: item.category,
        label: item.label,
        amount: item.amount,
      })),
    });
  }

  await rebuildLocationBillAnalyses(db, organizationId, input.locationId);

  return bill;
}

function confidenceToScore(confidence: ParsedBillDraft["confidence"]) {
  if (confidence === "high") {
    return 0.9;
  }

  if (confidence === "medium") {
    return 0.65;
  }

  return 0.35;
}

export function buildUploadDraftValues(params: {
  locationId: string;
  parsed: ParsedBillDraft;
  sourceFileName: string;
  sourceFilePath: string;
}) {
  const now = new Date();

  return {
    locationId: params.locationId,
    billingPeriodStart: params.parsed.billingPeriodStart ?? startOfMonth(now).toISOString(),
    billingPeriodEnd: params.parsed.billingPeriodEnd ?? endOfMonth(now).toISOString(),
    totalAmount: params.parsed.totalAmount ?? 0,
    totalKwh: params.parsed.totalKwh,
    billedDemandKw: params.parsed.billedDemandKw,
    energyCharge: params.parsed.energyCharge,
    demandCharge: params.parsed.demandCharge,
    fixedCharges: params.parsed.fixedCharges,
    taxesFees: params.parsed.taxesFees,
    utilityName: params.parsed.utilityName,
    accountNumber: params.parsed.accountNumber,
    extractionNotes: params.parsed.notes.join("\n"),
    status: "REVIEW_REQUIRED" as const,
    source: "FILE_UPLOAD" as const,
    parserConfidence: confidenceToScore(params.parsed.confidence),
    sourceFileName: params.sourceFileName,
    sourceFilePath: params.sourceFilePath,
  };
}
