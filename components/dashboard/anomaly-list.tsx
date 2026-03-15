import { AlertTriangle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type AnalysisItem = {
  id: string;
  title: string;
  summary: string;
  severity: "INFO" | "WARNING" | "CRITICAL";
  locationName: string;
};

const severityVariant = {
  INFO: "neutral",
  WARNING: "warning",
  CRITICAL: "critical",
} as const;

export function AnomalyList({ items }: { items: AnalysisItem[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-accent" />
          What changed and why
        </CardTitle>
        <CardDescription>
          Recent analysis highlights across your portfolio.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.length ? (
          items.map((item) => (
            <div key={item.id} className="rounded-2xl border bg-muted/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.locationName}</p>
                </div>
                <Badge variant={severityVariant[item.severity]}>{item.severity.toLowerCase()}</Badge>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{item.summary}</p>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">
            No alerts yet. Seeded or uploaded bills will show anomalies here.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
