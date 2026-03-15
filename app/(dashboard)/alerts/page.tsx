import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireSession } from "@/server/auth/session";
import { prisma } from "@/server/db/prisma";
import { getOrganizationContext } from "@/server/services/organization";

export default async function AlertsPage() {
  const session = await requireSession();
  const organization = await getOrganizationContext(session.user.id);

  if (!organization) {
    return null;
  }

  const [rules, events] = await Promise.all([
    prisma.alertRule.findMany({
      where: { organizationId: organization.id },
      include: { location: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.alertEvent.findMany({
      where: { organizationId: organization.id },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Alerts"
        title="Server-side alerting scaffold"
        description="Phase 4 will wire alert settings, Resend delivery, optional SMS, and cooldown-aware dedupe on top of these records."
      />
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Alert rules</CardTitle>
            <CardDescription>Per-organization and per-location settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {rules.length ? (
              rules.map((rule) => (
                <div key={rule.id} className="rounded-2xl border bg-muted/30 p-4 text-sm">
                  {rule.type} {rule.location ? `· ${rule.location.name}` : "· org-wide"}
                </div>
              ))
            ) : (
              <EmptyState
                title="No rules configured yet"
                description="Seed data can include them, but the delivery UI lands in Phase 4."
                ctaLabel="Return to dashboard"
                ctaHref="/dashboard"
              />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Alert history</CardTitle>
            <CardDescription>Recent generated events</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {events.length ? (
              events.map((event) => (
                <div key={event.id} className="rounded-2xl border bg-muted/30 p-4">
                  <p className="font-medium">{event.title}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{event.message}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No alert events have been generated yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
