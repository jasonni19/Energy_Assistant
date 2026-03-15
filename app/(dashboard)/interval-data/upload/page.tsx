import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function UploadIntervalPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Upload interval CSV"
        title="Importer scaffold"
        description="The importer utilities and tests already exist. Phase 3 will attach them to a column-mapping UI, preview table, and duplicate protection."
      />
      <Card>
        <CardHeader>
          <CardTitle>Import requirements already modeled</CardTitle>
          <CardDescription>CSV formats supported in the MVP</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-muted/50 p-4 text-sm">Timestamp + kW</div>
          <div className="rounded-2xl bg-muted/50 p-4 text-sm">
            Timestamp + kWh per interval, normalized to kW when needed
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
