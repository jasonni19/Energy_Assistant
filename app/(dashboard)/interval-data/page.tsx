import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireSession } from "@/server/auth/session";
import { prisma } from "@/server/db/prisma";
import { getOrganizationContext } from "@/server/services/organization";

export default async function IntervalDataPage() {
  const session = await requireSession();
  const organization = await getOrganizationContext(session.user.id);

  if (!organization) {
    return null;
  }

  const uploads = await prisma.intervalUpload.findMany({
    where: { organizationId: organization.id },
    include: { location: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Interval data"
        title="Demand-ready import architecture"
        description="Phase 3 will add CSV mapping, preview, duplicate protection, normalization, and peak-demand calculations on top of these seeded models."
      />
      {uploads.length ? (
        <Card>
          <CardHeader>
            <CardTitle>Recent uploads</CardTitle>
            <CardDescription>Saved import records from the seed data</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {uploads.map((upload) => (
              <div key={upload.id} className="rounded-2xl border bg-muted/30 p-4">
                <p className="font-medium">{upload.fileName}</p>
                <p className="text-sm text-muted-foreground">
                  {upload.location.name} · {upload.rowCount} rows · {upload.unit}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          title="No interval uploads yet"
          description="Upload 15-minute interval data to calculate monthly peak demand and daily load profiles."
          ctaLabel="Upload interval CSV"
          ctaHref="/interval-data/upload"
        />
      )}
    </div>
  );
}
