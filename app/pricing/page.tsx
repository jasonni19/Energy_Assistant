import Link from "next/link";

import { MarketingHeader } from "@/components/layout/marketing-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const tiers = [
  {
    name: "Starter",
    price: "$79/mo",
    description: "For owner-operators managing one to three locations.",
    features: ["Up to 3 locations", "Monthly bills", "CSV interval uploads", "Email alerts"],
  },
  {
    name: "Growth",
    price: "$199/mo",
    description: "For teams running multiple sites with recurring reviews.",
    features: ["Up to 15 locations", "SMS-ready alerts", "Team access", "Priority onboarding"],
  },
  {
    name: "Custom",
    price: "Talk to us",
    description: "For portfolios that need more seats, locations, or integrations.",
    features: ["Unlimited locations", "Custom alert routing", "Utility parser roadmap", "Dedicated support"],
  },
];

export default function PricingPage() {
  return (
    <div>
      <MarketingHeader />
      <main className="container py-16">
        <div className="max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-[0.25em] text-primary">Pricing</p>
          <h1 className="mt-4 font-display text-5xl tracking-tight">Simple pricing for a fast-moving MVP.</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Start with upload-driven workflows now. Add automation and integrations when customers prove the demand.
          </p>
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {tiers.map((tier) => (
            <Card key={tier.name} className="border-white/70">
              <CardHeader>
                <CardTitle>{tier.name}</CardTitle>
                <p className="text-3xl font-semibold">{tier.price}</p>
                <CardDescription>{tier.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {tier.features.map((feature) => (
                  <div key={feature} className="rounded-2xl bg-muted/50 px-4 py-3 text-sm">
                    {feature}
                  </div>
                ))}
                <Button asChild className="mt-6 w-full">
                  <Link href="/sign-up">Start trial</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
