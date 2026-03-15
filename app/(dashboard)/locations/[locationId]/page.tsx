import Link from "next/link";
import { notFound } from "next/navigation";

import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { LocationForm } from "@/components/forms/location-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireSession } from "@/server/auth/session";
import { prisma } from "@/server/db/prisma";
import { getOrganizationContext } from "@/server/services/organization";

export default async function LocationDetailPage({
  params,
}: {
  params: Promise<{ locationId: string }>;
}) {
  const { locationId } = await params;
  const session = await requireSession();
  const organization = await getOrganizationContext(session.user.id);

  if (!organization) {
    return null;
  }

  const location = await prisma.location.findFirst({
    where: {
      id: locationId,
      organizationId: organization.id,
    },
    include: {
      utilityAccounts: true,
      bills: {
        orderBy: { billingPeriodEnd: "desc" },
        take: 6,
      },
      alertRules: true,
    },
  });

  if (!location) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Location detail"
        title={location.name}
        description="Edit the location profile, keep utility metadata current, and jump directly into bills for this site."
      />
      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <CardHeader>
            <CardTitle>Location profile</CardTitle>
            <CardDescription>Update address, timezone, status, and utility metadata.</CardDescription>
          </CardHeader>
          <CardContent>
            <LocationForm
              submitLabel="Save changes"
              initialValues={{
                locationId: location.id,
                name: location.name,
                status: location.status,
                addressLine1: location.addressLine1 ?? "",
                addressLine2: location.addressLine2 ?? "",
                city: location.city ?? "",
                state: location.state ?? "",
                postalCode: location.postalCode ?? "",
                timezone: location.timezone,
                notes: location.notes ?? "",
                utilityAccountId: location.utilityAccounts[0]?.id,
                utilityName: location.utilityAccounts[0]?.utilityName ?? "",
                accountNumber: location.utilityAccounts[0]?.accountNumber ?? "",
                serviceTariff: location.utilityAccounts[0]?.serviceTariff ?? "",
                meterNumber: location.utilityAccounts[0]?.meterNumber ?? "",
              }}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Latest bills at this location</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {location.bills.length ? (
              location.bills.map((bill) => (
                <Link key={bill.id} href={`/bills/${bill.id}`} className="block rounded-2xl border bg-muted/30 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium">
                      {new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(
                        new Date(bill.billingPeriodEnd),
                      )}
                    </p>
                    <Badge variant={bill.status === "CONFIRMED" ? "success" : "warning"}>
                      {bill.status.toLowerCase().replace("_", " ")}
                    </Badge>
                  </div>
                </Link>
              ))
            ) : (
              <EmptyState
                title="No bills yet"
                description="Upload a bill or enter one manually to start anomaly tracking for this location."
                ctaLabel="Upload first bill"
                ctaHref="/bills/upload"
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
