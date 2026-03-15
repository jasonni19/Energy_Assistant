import { prisma } from "@/server/db/prisma";

export async function getOrganizationContext(userId: string) {
  const membership = await prisma.membership.findFirst({
    where: { userId },
    include: {
      organization: true,
    },
    orderBy: { createdAt: "asc" },
  });

  if (!membership) {
    return null;
  }

  return membership.organization;
}
