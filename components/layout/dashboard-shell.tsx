import type { ReactNode } from "react";
import Link from "next/link";

import { DashboardNav } from "@/components/layout/dashboard-nav";
import { SignOutButton } from "@/components/layout/sign-out-button";

export function DashboardShell({
  organizationName,
  children,
}: {
  organizationName: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[260px_1fr]">
      <aside className="app-grid border-b bg-[#0d2f2b] px-6 py-6 text-white md:min-h-screen md:border-b-0 md:border-r md:border-white/10">
        <div className="mb-8">
          <Link href="/dashboard" className="font-display text-2xl font-semibold">
            GridPilot
          </Link>
          <p className="mt-2 text-sm text-teal-50/80">{organizationName}</p>
        </div>
        <DashboardNav />
        <div className="mt-8 rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
          <p className="text-sm font-medium">Phase roadmap</p>
          <p className="mt-2 text-sm text-teal-50/70">
            Bills, interval uploads, and alerts are scaffolded now so the next phases can slot into real routes.
          </p>
        </div>
        <div className="mt-6">
          <SignOutButton />
        </div>
      </aside>
      <main className="min-h-screen">
        <div className="container py-8">{children}</div>
      </main>
    </div>
  );
}
