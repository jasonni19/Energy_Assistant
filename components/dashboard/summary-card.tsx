import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn, formatCurrency, formatNumber, formatPercent } from "@/lib/utils";

export function SummaryCard({
  title,
  value,
  description,
  delta,
  tone = "neutral",
}: {
  title: string;
  value: string;
  description: string;
  delta?: number;
  tone?: "neutral" | "positive" | "negative";
}) {
  return (
    <Card className="border-white/60">
      <CardHeader>
        <CardDescription>{title}</CardDescription>
        <CardTitle className="text-3xl">{value}</CardTitle>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{description}</p>
        {delta !== undefined ? (
          <div
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium",
              tone === "negative" && "bg-rose-100 text-rose-700",
              tone === "positive" && "bg-emerald-100 text-emerald-700",
              tone === "neutral" && "bg-muted text-muted-foreground",
            )}
          >
            {delta >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {formatPercent(delta)}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function buildBillDelta(current?: number | null, previous?: number | null) {
  if (!current || !previous) {
    return undefined;
  }

  return ((current - previous) / previous) * 100;
}

export function formatPeakValue(value?: number | null) {
  if (!value) {
    return "No data";
  }

  return `${formatNumber(value)} kW`;
}

export function formatBillValue(value?: number | null) {
  if (!value) {
    return "$0";
  }

  return formatCurrency(value);
}
