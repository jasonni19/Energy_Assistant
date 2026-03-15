import { addDays, endOfMonth, formatISO, startOfMonth, subMonths } from "date-fns";
import { PrismaClient } from "@prisma/client";

import {
  detectBillAnomalies,
  explainBillChange,
  summarizeAnomalySeverity,
  type BillAnalysisInput,
} from "@/lib/analysis/bill-anomalies";
import { hashPassword } from "@/server/auth/password";

const prisma = new PrismaClient();

function buildBillLineItems(bill: BillAnalysisInput) {
  return [
    {
      category: "ENERGY" as const,
      label: "Energy charge",
      amount: bill.energyCharge ?? 0,
    },
    {
      category: "DEMAND" as const,
      label: "Demand charge",
      amount: bill.demandCharge ?? 0,
    },
    {
      category: "FIXED" as const,
      label: "Fixed charges",
      amount: bill.fixedCharges ?? 0,
    },
    {
      category: "TAX" as const,
      label: "Taxes and fees",
      amount: bill.taxesFees ?? 0,
    },
  ].filter((item) => item.amount > 0);
}

function buildNorthStarBills(): BillAnalysisInput[] {
  return Array.from({ length: 12 }, (_, index) => {
    const monthStart = startOfMonth(subMonths(new Date(), 11 - index));
    const monthEnd = endOfMonth(monthStart);
    const baseKwh = 10950 + index * 110;
    const baseDemand = 42 + (index % 3);
    const baseEnergyRate = 0.138;

    let totalKwh = baseKwh;
    let billedDemandKw = baseDemand;
    let energyCharge = totalKwh * baseEnergyRate;
    let demandCharge = billedDemandKw * 16.5;
    let fixedCharges = 215;
    let taxesFees = 124;

    if (index === 9) {
      totalKwh *= 1.18;
    }

    if (index === 10) {
      energyCharge = totalKwh * 0.162;
      taxesFees = 162;
    }

    if (index === 11) {
      billedDemandKw = 57;
      demandCharge = billedDemandKw * 18.2;
      fixedCharges = 235;
    }

    const totalAmount = energyCharge + demandCharge + fixedCharges + taxesFees;

    return {
      id: `northstar-${index}`,
      periodStart: monthStart,
      periodEnd: monthEnd,
      totalAmount: Number(totalAmount.toFixed(2)),
      totalKwh: Number(totalKwh.toFixed(2)),
      billedDemandKw: Number(billedDemandKw.toFixed(2)),
      energyCharge: Number(energyCharge.toFixed(2)),
      demandCharge: Number(demandCharge.toFixed(2)),
      fixedCharges: Number(fixedCharges.toFixed(2)),
      taxesFees: Number(taxesFees.toFixed(2)),
    };
  });
}

function buildIntervalReadings() {
  const firstDay = startOfMonth(new Date());
  const readings: Array<{ timestamp: Date; demandKw: number; usageKwh: number }> = [];

  for (let day = 0; day < 30; day += 1) {
    const currentDay = addDays(firstDay, day);

    for (let quarterHour = 0; quarterHour < 96; quarterHour += 1) {
      const timestamp = new Date(currentDay);
      timestamp.setMinutes(quarterHour * 15);

      const hour = timestamp.getHours();
      const baseLoad = hour < 6 ? 24 : hour < 9 ? 46 : hour < 17 ? 58 : hour < 21 ? 49 : 31;
      const fluctuation = Math.sin((quarterHour / 96) * Math.PI * 4) * 5;
      const dayBump = day % 6 === 0 && hour >= 14 && hour <= 16 ? 14 : 0;
      const demandKw = Number((baseLoad + fluctuation + dayBump).toFixed(2));
      const usageKwh = Number((demandKw / 4).toFixed(4));

      readings.push({ timestamp, demandKw, usageKwh });
    }
  }

  return readings;
}

async function main() {
  await prisma.$transaction([
    prisma.alertEvent.deleteMany(),
    prisma.analysisResult.deleteMany(),
    prisma.intervalReading.deleteMany(),
    prisma.intervalUpload.deleteMany(),
    prisma.billLineItem.deleteMany(),
    prisma.bill.deleteMany(),
    prisma.alertRule.deleteMany(),
    prisma.notificationChannel.deleteMany(),
    prisma.utilityAccount.deleteMany(),
    prisma.auditLog.deleteMany(),
    prisma.subscriptionPlan.deleteMany(),
    prisma.membership.deleteMany(),
    prisma.location.deleteMany(),
    prisma.organization.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  const owner = await prisma.user.create({
    data: {
      email: "owner@northstarbakes.com",
      name: "Maya Patel",
      passwordHash: hashPassword("Password123!"),
      phone: "+15555550101",
    },
  });

  const operator = await prisma.user.create({
    data: {
      email: "ops@harborcold.com",
      name: "Chris Nguyen",
      passwordHash: hashPassword("Password123!"),
      phone: "+15555550102",
    },
  });

  const northStar = await prisma.organization.create({
    data: {
      name: "North Star Bakery Group",
      slug: "north-star-bakery-group",
      billingEmail: "finance@northstarbakes.com",
    },
  });

  const harbor = await prisma.organization.create({
    data: {
      name: "Harbor Cold Storage",
      slug: "harbor-cold-storage",
      billingEmail: "ops@harborcold.com",
    },
  });

  await prisma.membership.createMany({
    data: [
      { userId: owner.id, organizationId: northStar.id, role: "OWNER" },
      { userId: operator.id, organizationId: harbor.id, role: "OWNER" },
    ],
  });

  await prisma.subscriptionPlan.createMany({
    data: [
      { organizationId: northStar.id, tier: "GROWTH", status: "ACTIVE", seats: 5 },
      { organizationId: harbor.id, tier: "STARTER", status: "TRIALING", seats: 2 },
    ],
  });

  const [bakeryDowntown, bakerySouth, harborMain] = await Promise.all([
    prisma.location.create({
      data: {
        organizationId: northStar.id,
        name: "Downtown Bakery",
        slug: "downtown-bakery",
        city: "San Diego",
        state: "CA",
      },
    }),
    prisma.location.create({
      data: {
        organizationId: northStar.id,
        name: "South Production Kitchen",
        slug: "south-production-kitchen",
        city: "San Diego",
        state: "CA",
      },
    }),
    prisma.location.create({
      data: {
        organizationId: harbor.id,
        name: "Main Refrigerated Warehouse",
        slug: "main-refrigerated-warehouse",
        city: "Long Beach",
        state: "CA",
      },
    }),
  ]);

  const [northStarAccount, harborAccount] = await Promise.all([
    prisma.utilityAccount.create({
      data: {
        organizationId: northStar.id,
        locationId: bakeryDowntown.id,
        utilityName: "San Diego Gas & Electric",
        accountNumber: "NSB-449182",
        serviceTariff: "AL-TOU-M",
      },
    }),
    prisma.utilityAccount.create({
      data: {
        organizationId: harbor.id,
        locationId: harborMain.id,
        utilityName: "Southern California Edison",
        accountNumber: "HCS-220194",
        serviceTariff: "TOU-GS-3",
      },
    }),
  ]);

  const northStarBills = buildNorthStarBills();
  const createdBills = [];

  for (const bill of northStarBills) {
    const created = await prisma.bill.create({
      data: {
        organizationId: northStar.id,
        locationId: bakeryDowntown.id,
        utilityAccountId: northStarAccount.id,
        status: "CONFIRMED",
        source: "MANUAL",
        billingPeriodStart: bill.periodStart,
        billingPeriodEnd: bill.periodEnd,
        totalAmount: bill.totalAmount,
        totalKwh: bill.totalKwh,
        billedDemandKw: bill.billedDemandKw,
        energyCharge: bill.energyCharge,
        demandCharge: bill.demandCharge,
        fixedCharges: bill.fixedCharges,
        taxesFees: bill.taxesFees,
        utilityName: northStarAccount.utilityName,
        accountNumber: northStarAccount.accountNumber,
        parserConfidence: 1,
        lineItems: {
          create: buildBillLineItems(bill),
        },
      },
    });

    createdBills.push(created);
  }

  const billInputs = createdBills.map((bill) => ({
    id: bill.id,
    periodStart: bill.billingPeriodStart,
    periodEnd: bill.billingPeriodEnd,
    totalAmount: Number(bill.totalAmount),
    totalKwh: Number(bill.totalKwh ?? 0),
    billedDemandKw: Number(bill.billedDemandKw ?? 0),
    energyCharge: Number(bill.energyCharge ?? 0),
    demandCharge: Number(bill.demandCharge ?? 0),
    fixedCharges: Number(bill.fixedCharges ?? 0),
    taxesFees: Number(bill.taxesFees ?? 0),
  }));

  for (const bill of createdBills.slice(-3)) {
    const anomalies = detectBillAnomalies(billInputs, bill.id);
    const previousIndex = billInputs.findIndex((entry) => entry.id === bill.id) - 1;
    const summary = explainBillChange(
      billInputs.find((entry) => entry.id === bill.id)!,
      previousIndex >= 0 ? billInputs[previousIndex] : undefined,
    );

    await prisma.analysisResult.create({
      data: {
        organizationId: northStar.id,
        locationId: bakeryDowntown.id,
        billId: bill.id,
        kind: "BILL_ANOMALY",
        severity:
          summarizeAnomalySeverity(anomalies) === "critical"
            ? "CRITICAL"
            : summarizeAnomalySeverity(anomalies) === "warning"
              ? "WARNING"
              : "INFO",
        title: anomalies[0]?.title ?? "Bill reviewed",
        summary,
        details: anomalies,
      },
    });
  }

  const upload = await prisma.intervalUpload.create({
    data: {
      organizationId: harbor.id,
      locationId: harborMain.id,
      fileName: "harbor-main-january-intervals.csv",
      fileHash: "seed-harbor-main-2026-01",
      status: "PROCESSED",
      intervalMinutes: 15,
      unit: "KW",
      rowCount: 30 * 96,
      importedAt: new Date(),
    },
  });

  const intervalReadings = buildIntervalReadings();

  for (let index = 0; index < intervalReadings.length; index += 200) {
    const chunk = intervalReadings.slice(index, index + 200);
    await prisma.intervalReading.createMany({
      data: chunk.map((reading) => ({
        uploadId: upload.id,
        locationId: harborMain.id,
        timestamp: reading.timestamp,
        demandKw: reading.demandKw,
        usageKwh: reading.usageKwh,
      })),
    });
  }

  await prisma.alertRule.createMany({
    data: [
      {
        organizationId: northStar.id,
        locationId: bakeryDowntown.id,
        type: "BILL_SPIKE",
        enabled: true,
        emailEnabled: true,
        smsEnabled: false,
        thresholdPercent: 15,
        cooldownHours: 24,
      },
      {
        organizationId: harbor.id,
        locationId: harborMain.id,
        type: "NEARING_PEAK",
        enabled: true,
        emailEnabled: true,
        smsEnabled: true,
        thresholdPercent: 95,
        cooldownHours: 8,
      },
    ],
  });

  await prisma.alertEvent.createMany({
    data: [
      {
        organizationId: northStar.id,
        locationId: bakeryDowntown.id,
        billId: createdBills.at(-1)?.id,
        type: "BILL_SPIKE",
        notificationType: "EMAIL",
        status: "SENT",
        dedupeKey: "northstar-last-bill-spike-email",
        title: "Bill spike detected",
        message: "Your total bill is up 24% vs last month, mainly driven by 18% higher usage.",
        sentAt: new Date(),
      },
      {
        organizationId: harbor.id,
        locationId: harborMain.id,
        intervalUploadId: upload.id,
        userId: operator.id,
        type: "NEARING_PEAK",
        notificationType: "SMS",
        status: "SENT",
        dedupeKey: "harbor-peak-warning-sms",
        title: "Demand peak warning",
        message: "Current interval load is above 95% of your monthly peak window.",
        sentAt: new Date(),
      },
    ],
  });

  await prisma.notificationChannel.createMany({
    data: [
      {
        organizationId: northStar.id,
        userId: owner.id,
        type: "EMAIL",
        destination: owner.email,
        verifiedAt: new Date(),
      },
      {
        organizationId: harbor.id,
        userId: operator.id,
        type: "SMS",
        destination: operator.phone ?? "+15555550102",
        verifiedAt: new Date(),
      },
    ],
  });

  console.log("Seed complete.");
  console.log(`Demo user: ${owner.email} / Password123!`);
  console.log(`Demo user: ${operator.email} / Password123!`);
  console.log(`Interval upload seeded: ${upload.fileName} with ${intervalReadings.length} rows.`);
  console.log(`Last bill end date: ${formatISO(createdBills.at(-1)!.billingPeriodEnd, { representation: "date" })}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
