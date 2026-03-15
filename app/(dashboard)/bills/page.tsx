import Link from "next/link";

import { EmptyState } from "@/components/dashboard/empty-state";
import { MonthlyBillChart } from "@/components/dashboard/monthly-bill-chart";
import { MonthlyMetricChart } from "@/components/dashboard/monthly-metric-chart";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { requireSession } from "@/server/auth/session";
import { prisma } from "@/server/db/prisma";
import { getOrganizationContext } from "@/server/services/organization";

export default async function BillsPage() {
  const session = await requireSession();
  const organization = await getOrganizationContext(session.user.id);

  if (!organization) {
    return null;
  }

  const bills = await prisma.bill.findMany({
    where: { organizationId: organization.id },
    include: { location: true },
    orderBy: { billingPeriodEnd: "asc" },
  });

  const monthlyData = bills.map((bill) => ({
    month: new Intl.DateTimeFormat("en-US", { month: "short" }).format(new Date(bill.billingPeriodEnd)),
    totalAmount: Number(bill.totalAmount),
    totalKwh: Number(bill.totalKwh ?? 0),
    peakKw: Number(bill.billedDemandKw ?? 0),
  }));

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Bills"
        title="Monthly bill history"
        description="Track normalized bills, spot changes across months, and jump into manual edit or review-required uploads."
      />
      <div className="flex flex-wrap justify-end gap-3">
        <Button asChild variant="outline">
          <Link href="/bills/upload#manual-entry">Manual entry</Link>
        </Button>
        <Button asChild>
          <Link href="/bills/upload">Upload bill</Link>
        </Button>
      </div>
      {bills.length ? (
        <div className="grid gap-6 xl:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Monthly bill totals</CardTitle>
              <CardDescription>Saved bill amounts</CardDescription>
            </CardHeader>
            <CardContent>
              <MonthlyBillChart data={monthlyData} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Monthly kWh</CardTitle>
              <CardDescription>Usage trend over time</CardDescription>
            </CardHeader>
            <CardContent>
              <MonthlyMetricChart data={monthlyData} dataKey="totalKwh" color="#12766a" suffix=" kWh" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Monthly peak demand</CardTitle>
              <CardDescription>Billed demand trend</CardDescription>
            </CardHeader>
            <CardContent>
              <MonthlyMetricChart data={monthlyData} dataKey="peakKw" color="#d97706" suffix=" kW" />
            </CardContent>
          </Card>
        </div>
      ) : null}
      {bills.length ? (
        <Card>
          <CardHeader>
            <CardTitle>Saved bills</CardTitle>
            <CardDescription>Normalized bills ready for analysis and editing</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[...bills].reverse().map((bill) => (
              <Link
                key={bill.id}
                href={`/bills/${bill.id}`}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-muted/30 p-4"
              >
                <div>
                  <p className="font-medium">{bill.location.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(
                      new Date(bill.billingPeriodEnd),
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="font-medium">{formatCurrency(Number(bill.totalAmount))}</p>
                  <Badge variant={bill.status === "CONFIRMED" ? "success" : "warning"}>
                    {bill.status.toLowerCase().replace("_", " ")}
                  </Badge>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          title="No bills yet"
          description="Upload a bill PDF or enter one manually to start trend tracking and anomaly explanations."
          ctaLabel="Upload first bill"
          ctaHref="/bills/upload"
        />
      )}
    </div>
  );
}
