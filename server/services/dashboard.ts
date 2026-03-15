import { subMonths } from "date-fns";

import { prisma } from "@/server/db/prisma";

export async function getDashboardData(organizationId: string) {
  const [locations, recentBills, recentAnalyses, recentUpload] = await Promise.all([
    prisma.location.findMany({
      where: { organizationId },
      include: {
        utilityAccounts: true,
      },
      orderBy: { name: "asc" },
    }),
    prisma.bill.findMany({
      where: {
        organizationId,
        billingPeriodEnd: {
          gte: subMonths(new Date(), 12),
        },
      },
      include: {
        location: true,
      },
      orderBy: { billingPeriodEnd: "asc" },
    }),
    prisma.analysisResult.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        location: true,
      },
    }),
    prisma.intervalUpload.findFirst({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      include: {
        readings: {
          orderBy: { demandKw: "desc" },
          take: 1,
        },
        location: true,
      },
    }),
  ]);

  const latestBill = recentBills.at(-1);
  const previousBill = recentBills.at(-2);
  const currentMonthTotal = recentBills
    .filter((bill) => {
      const billDate = new Date(bill.billingPeriodEnd);
      const now = new Date();
      return (
        billDate.getFullYear() === now.getFullYear() &&
        billDate.getMonth() === now.getMonth()
      );
    })
    .reduce((sum, bill) => sum + Number(bill.totalAmount), 0);

  return {
    locations,
    recentBills,
    recentAnalyses,
    latestBill,
    previousBill,
    currentMonthTotal,
    recentUpload,
  };
}
