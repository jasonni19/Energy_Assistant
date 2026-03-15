import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AnomalyList } from "@/components/dashboard/anomaly-list";
import { LoadProfileChart } from "@/components/dashboard/load-profile-chart";
import { MonthlyBillChart } from "@/components/dashboard/monthly-bill-chart";
import { PageHeader } from "@/components/dashboard/page-header";
import {
  SummaryCard,
  buildBillDelta,
  formatBillValue,
  formatPeakValue,
} from "@/components/dashboard/summary-card";
import { requireSession } from "@/server/auth/session";
import { getDashboardData } from "@/server/services/dashboard";
import { getOrganizationContext } from "@/server/services/organization";

function getDailyProfile() {
  return [
    { label: "6 AM", demandKw: 38 },
    { label: "9 AM", demandKw: 61 },
    { label: "12 PM", demandKw: 58 },
    { label: "3 PM", demandKw: 63 },
    { label: "6 PM", demandKw: 52 },
    { label: "9 PM", demandKw: 34 },
  ];
}

export default async function DashboardPage() {
  const session = await requireSession();
  const organization = await getOrganizationContext(session.user.id);

  if (!organization) {
    return null;
  }

  const data = await getDashboardData(organization.id);
  const billDelta = buildBillDelta(
    data.latestBill ? Number(data.latestBill.totalAmount) : null,
    data.previousBill ? Number(data.previousBill.totalAmount) : null,
  );

  const billChartData = data.recentBills.map((bill) => ({
    month: new Intl.DateTimeFormat("en-US", { month: "short" }).format(
      new Date(bill.billingPeriodEnd),
    ),
    totalAmount: Number(bill.totalAmount),
    totalKwh: Number(bill.totalKwh ?? 0),
    peakKw: Number(bill.billedDemandKw ?? 0),
  }));

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Overview"
        title="Energy cost control, without waiting for perfect integrations"
        description="This Phase 1 dashboard is already driven by the real data model: organizations, locations, bills, analyses, interval uploads, and alert rules."
      />

      <div className="grid gap-4 xl:grid-cols-4">
        <SummaryCard
          title="Current month total"
          value={formatBillValue(data.currentMonthTotal)}
          description="Actual bills saved this month"
        />
        <SummaryCard
          title="Last bill"
          value={formatBillValue(data.latestBill ? Number(data.latestBill.totalAmount) : 0)}
          description={data.latestBill?.location.name ?? "No bills yet"}
          delta={billDelta}
          tone={billDelta && billDelta > 0 ? "negative" : "positive"}
        />
        <SummaryCard
          title="Monthly peak demand"
          value={formatPeakValue(
            data.recentUpload?.readings[0] ? Number(data.recentUpload.readings[0].demandKw) : 0,
          )}
          description={data.recentUpload?.location.name ?? "No interval upload yet"}
        />
        <SummaryCard
          title="Locations tracked"
          value={String(data.locations.length)}
          description="Multi-location support enabled"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Monthly bill totals</CardTitle>
            <CardDescription>Last 12 months across saved bills</CardDescription>
          </CardHeader>
          <CardContent>
            <MonthlyBillChart data={billChartData} />
          </CardContent>
        </Card>
        <AnomalyList
          items={data.recentAnalyses.map((analysis) => ({
            id: analysis.id,
            title: analysis.title,
            summary: analysis.summary,
            severity: analysis.severity,
            locationName: analysis.location.name,
          }))}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <CardHeader>
            <CardTitle>Peak demand profile</CardTitle>
            <CardDescription>Example view for interval-based monitoring</CardDescription>
          </CardHeader>
          <CardContent>
            <LoadProfileChart data={getDailyProfile()} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Phase 1 implementation choices</CardTitle>
            <CardDescription>Strong defaults for fast MVP delivery</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <div className="rounded-2xl bg-muted/50 p-4">
              Manual confirmation is first-class. Bill parsing is interface-driven, but review/edit happens before persistence.
            </div>
            <div className="rounded-2xl bg-muted/50 p-4">
              Analysis is deterministic and explainable. The same functions that power alerts already have test coverage.
            </div>
            <div className="rounded-2xl bg-muted/50 p-4">
              Storage and alerting are abstracted early so local dev remains simple while S3, Resend, and Twilio slot in later.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
