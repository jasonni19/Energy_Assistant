import type { ReactNode } from "react";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { requireSession } from "@/server/auth/session";
import { getOrganizationContext } from "@/server/services/organization";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireSession();
  const organization = await getOrganizationContext(session.user.id);

  return (
    <DashboardShell organizationName={organization?.name ?? session.user.orgName ?? "Organization"}>
      {children}
    </DashboardShell>
  );
}
