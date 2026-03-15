import Link from "next/link";

import { LocationForm } from "@/components/forms/location-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireSession } from "@/server/auth/session";
import { getDashboardData } from "@/server/services/dashboard";
import { getOrganizationContext } from "@/server/services/organization";

export default async function LocationsPage() {
  const session = await requireSession();
  const organization = await getOrganizationContext(session.user.id);

  if (!organization) {
    return null;
  }

  const data = await getDashboardData(organization.id);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Locations"
        title="Multi-location portfolio"
        description="Create locations, attach utility account metadata, and keep each site ready for bill and interval uploads."
      />
      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <Card>
          <CardHeader>
            <CardTitle>Add location</CardTitle>
            <CardDescription>
              Use sensible defaults now, then refine utility metadata on the detail page.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LocationForm submitLabel="Create location" redirectToOnCreate />
          </CardContent>
        </Card>
        <div className="grid gap-6 lg:grid-cols-2">
          {data.locations.map((location) => (
            <Card key={location.id}>
              <CardHeader>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <CardTitle>{location.name}</CardTitle>
                    <CardDescription>
                      {location.city ? `${location.city}, ${location.state}` : "Address to be added"}
                    </CardDescription>
                  </div>
                  <Badge variant={location.status === "ACTIVE" ? "success" : "neutral"}>
                    {location.status.toLowerCase()}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-muted-foreground">
                <div className="rounded-2xl bg-muted/50 p-4">
                  Utility accounts: {location.utilityAccounts.length}
                </div>
                <Link
                  href={`/locations/${location.id}`}
                  className="inline-flex rounded-full border px-5 py-2 text-sm font-medium text-foreground transition hover:bg-muted"
                >
                  View location
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
