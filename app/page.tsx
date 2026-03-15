import Link from "next/link";
import { Bell, FileUp, Gauge, LineChart } from "lucide-react";

import { MarketingHeader } from "@/components/layout/marketing-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: FileUp,
    title: "Review-first bill uploads",
    description:
      "Upload PDFs or photos, auto-extract what we can, and confirm the normalized bill before it lands in analysis.",
  },
  {
    icon: LineChart,
    title: "Plain-English anomaly detection",
    description:
      "Explain whether a spike came from higher usage, a worse effective rate, larger demand charges, or new fees.",
  },
  {
    icon: Gauge,
    title: "Demand charge awareness",
    description:
      "Upload interval CSVs to track current monthly peak demand and identify the intervals that drive it.",
  },
  {
    icon: Bell,
    title: "Alerting built for action",
    description:
      "Keep email required, add SMS when needed, and avoid noisy duplicates with server-side dedupe keys.",
  },
];

export default function LandingPage() {
  return (
    <div>
      <MarketingHeader />
      <main>
        <section className="container grid gap-10 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.25em] text-primary">
              Electricity cost control for small business
            </p>
            <h1 className="mt-6 font-display text-5xl leading-tight tracking-tight md:text-6xl">
              Spot bill spikes early and understand what caused them.
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
              GridPilot gives operators a clear workflow for monthly bill review, demand peak tracking, and practical alerts before costs drift out of bounds.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button asChild size="lg">
                <Link href="/sign-up">Start free trial</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/pricing">View pricing</Link>
              </Button>
            </div>
          </div>
          <Card className="overflow-hidden border-white/70 bg-[#10312d] text-white">
            <CardContent className="space-y-6 p-8">
              <div className="rounded-[1.5rem] bg-white/10 p-5">
                <p className="text-sm text-teal-50/70">This month</p>
                <div className="mt-3 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-4xl font-semibold">$8,420</p>
                    <p className="mt-2 text-sm text-teal-50/70">Estimated total bill across 3 locations</p>
                  </div>
                  <div className="rounded-full bg-amber-400/20 px-4 py-2 text-sm text-amber-200">
                    +19% vs last month
                  </div>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[1.5rem] bg-white/10 p-5">
                  <p className="text-sm text-teal-50/70">Bill spike</p>
                  <p className="mt-2 text-xl font-semibold">North Star Bakery</p>
                  <p className="mt-2 text-sm text-teal-50/70">
                    Total bill up 24%, mainly driven by 18% higher usage.
                  </p>
                </div>
                <div className="rounded-[1.5rem] bg-white/10 p-5">
                  <p className="text-sm text-teal-50/70">Peak warning</p>
                  <p className="mt-2 text-xl font-semibold">Harbor Cold Storage</p>
                  <p className="mt-2 text-sm text-teal-50/70">
                    Current demand reached 95% of this month&apos;s peak window.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="container py-10">
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="border-white/70">
                  <CardHeader>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="pt-4">{feature.title}</CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
