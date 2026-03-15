import { notFound } from "next/navigation";

import {
  detectBillAnomalies,
  explainBillChange,
  type BillAnalysisInput,
} from "@/lib/analysis/bill-anomalies";
import { toDateInputValue } from "@/lib/utils";
import { BillForm } from "@/components/forms/bill-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { requireSession } from "@/server/auth/session";
import { prisma } from "@/server/db/prisma";
import { getOrganizationContext } from "@/server/services/organization";

export default async function BillDetailPage({
  params,
}: {
  params: Promise<{ billId: string }>;
}) {
  const { billId } = await params;
  const session = await requireSession();
  const organization = await getOrganizationContext(session.user.id);

  if (!organization) {
    return null;
  }

  const bill = await prisma.bill.findFirst({
    where: {
      id: billId,
      organizationId: organization.id,
    },
    include: {
      location: true,
      lineItems: true,
      analyses: true,
    },
  });

  const locations = await prisma.location.findMany({
    where: { organizationId: organization.id },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  if (!bill) {
    notFound();
  }

  const locationBills = await prisma.bill.findMany({
    where: {
      locationId: bill.locationId,
      organizationId: organization.id,
      status: "CONFIRMED",
    },
    orderBy: { billingPeriodEnd: "asc" },
  });

  const analysisInputs: BillAnalysisInput[] = locationBills.map((entry) => ({
    id: entry.id,
    periodStart: entry.billingPeriodStart,
    periodEnd: entry.billingPeriodEnd,
    totalAmount: Number(entry.totalAmount),
    totalKwh: entry.totalKwh ? Number(entry.totalKwh) : undefined,
    billedDemandKw: entry.billedDemandKw ? Number(entry.billedDemandKw) : undefined,
    energyCharge: entry.energyCharge ? Number(entry.energyCharge) : undefined,
    demandCharge: entry.demandCharge ? Number(entry.demandCharge) : undefined,
    fixedCharges: entry.fixedCharges ? Number(entry.fixedCharges) : undefined,
    taxesFees: entry.taxesFees ? Number(entry.taxesFees) : undefined,
  }));
  const currentInput: BillAnalysisInput = {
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
  const inputsForPreview = analysisInputs.some((entry) => entry.id === bill.id)
    ? analysisInputs
    : [...analysisInputs, currentInput].sort((a, b) => a.periodEnd.getTime() - b.periodEnd.getTime());
  const previousInput =
    inputsForPreview.findIndex((entry) => entry.id === bill.id) > 0
      ? inputsForPreview[inputsForPreview.findIndex((entry) => entry.id === bill.id) - 1]
      : undefined;
  const previewAnomalies = detectBillAnomalies(inputsForPreview, bill.id);
  const previewExplanation = explainBillChange(currentInput, previousInput);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Bill detail"
        title={`${bill.location.name} bill review`}
        description="Edit extracted or manually entered fields, then confirm the bill so trend analysis stays current."
      />
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Bill summary</CardTitle>
            <CardDescription>
              {new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(
                new Date(bill.billingPeriodEnd),
              )}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-2xl bg-muted/50 p-4">
              <span>Total amount</span>
              <strong>{formatCurrency(Number(bill.totalAmount))}</strong>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-muted/50 p-4">
              <span>Total kWh</span>
              <strong>{formatNumber(Number(bill.totalKwh ?? 0))}</strong>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-muted/50 p-4">
              <span>Peak demand</span>
              <strong>{formatNumber(Number(bill.billedDemandKw ?? 0))} kW</strong>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-muted/50 p-4">
              <span>Status</span>
              <Badge variant={bill.status === "CONFIRMED" ? "success" : "warning"}>
                {bill.status.toLowerCase().replace("_", " ")}
              </Badge>
            </div>
            {bill.sourceFileName ? (
              <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
                Uploaded from {bill.sourceFileName}. Review recommended before confirming.
              </div>
            ) : null}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>What changed and why</CardTitle>
            <CardDescription>Live preview from the deterministic anomaly engine</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl border bg-muted/30 p-4">
              <p className="font-medium">Summary</p>
              <p className="mt-2 text-sm text-muted-foreground">{previewExplanation}</p>
            </div>
            {previewAnomalies.length ? (
              previewAnomalies.map((analysis) => (
                <div key={`${analysis.kind}-${analysis.title}`} className="rounded-2xl border bg-muted/30 p-4">
                  <p className="font-medium">{analysis.title}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{analysis.explanation}</p>
                </div>
              ))
            ) : bill.analyses.length ? (
              bill.analyses.map((analysis) => (
                <div key={analysis.id} className="rounded-2xl border bg-muted/30 p-4">
                  <p className="font-medium">{analysis.title}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{analysis.summary}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                No material anomaly is currently flagged for this bill.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Edit bill</CardTitle>
          <CardDescription>Save review changes or confirm the bill to rebuild anomaly results.</CardDescription>
        </CardHeader>
        <CardContent>
          <BillForm
            locations={locations}
            allowReviewControls
            allowDelete
            submitLabel="Confirm and analyze"
            initialValues={{
              billId: bill.id,
              locationId: bill.locationId,
              utilityAccountId: bill.utilityAccountId ?? "",
              billingPeriodStart: toDateInputValue(bill.billingPeriodStart),
              billingPeriodEnd: toDateInputValue(bill.billingPeriodEnd),
              issueDate: bill.issueDate ? toDateInputValue(bill.issueDate) : "",
              dueDate: bill.dueDate ? toDateInputValue(bill.dueDate) : "",
              totalAmount: Number(bill.totalAmount),
              totalKwh: bill.totalKwh ? Number(bill.totalKwh) : undefined,
              billedDemandKw: bill.billedDemandKw ? Number(bill.billedDemandKw) : undefined,
              energyCharge: bill.energyCharge ? Number(bill.energyCharge) : undefined,
              demandCharge: bill.demandCharge ? Number(bill.demandCharge) : undefined,
              fixedCharges: bill.fixedCharges ? Number(bill.fixedCharges) : undefined,
              taxesFees: bill.taxesFees ? Number(bill.taxesFees) : undefined,
              utilityName: bill.utilityName ?? "",
              accountNumber: bill.accountNumber ?? "",
              extractionNotes: bill.extractionNotes ?? "",
              status: bill.status,
              source: bill.source,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
