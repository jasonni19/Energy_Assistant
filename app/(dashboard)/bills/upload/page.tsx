import { BillForm } from "@/components/forms/bill-form";
import { BillUploadForm } from "@/components/forms/bill-upload-form";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireSession } from "@/server/auth/session";
import { prisma } from "@/server/db/prisma";
import { getOrganizationContext } from "@/server/services/organization";

export default async function UploadBillPage() {
  const session = await requireSession();
  const organization = await getOrganizationContext(session.user.id);

  if (!organization) {
    return null;
  }

  const locations = await prisma.location.findMany({
    where: { organizationId: organization.id },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  if (!locations.length) {
    return (
      <div className="space-y-8">
        <PageHeader
          eyebrow="Upload bill"
          title="Add a location first"
          description="Bills belong to a specific site, so create a location before starting manual entry or file upload."
        />
        <EmptyState
          title="No locations available"
          description="Create your first location and utility account metadata, then come back here to load bills."
          ctaLabel="Create location"
          ctaHref="/locations"
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Upload bill"
        title="Review-first upload flow"
        description="Upload a bill file into a review-required draft, or enter a bill manually and analyze it immediately."
      />
      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <Card>
          <CardHeader>
            <CardTitle>Upload a bill file</CardTitle>
            <CardDescription>PDFs and photos become review-required drafts.</CardDescription>
          </CardHeader>
          <CardContent>
            <BillUploadForm locations={locations} />
          </CardContent>
        </Card>
        <Card id="manual-entry">
          <CardHeader>
            <CardTitle>Manual bill entry</CardTitle>
            <CardDescription>Use this when OCR is weak or the bill is easy to transcribe.</CardDescription>
          </CardHeader>
          <CardContent>
            <BillForm locations={locations} submitLabel="Save and analyze" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
