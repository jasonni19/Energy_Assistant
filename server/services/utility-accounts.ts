import type { Prisma, PrismaClient } from "@prisma/client";

type UtilityAccountInput = {
  utilityAccountId?: string;
  locationId: string;
  organizationId: string;
  utilityName?: string;
  accountNumber?: string;
  serviceTariff?: string;
  meterNumber?: string;
};

export async function upsertUtilityAccount(
  db: PrismaClient | Prisma.TransactionClient,
  input: UtilityAccountInput,
) {
  const utilityName = input.utilityName?.trim();
  const accountNumber = input.accountNumber?.trim();

  if (!utilityName || !accountNumber) {
    return null;
  }

  if (input.utilityAccountId) {
    return db.utilityAccount.update({
      where: { id: input.utilityAccountId },
      data: {
        utilityName,
        accountNumber,
        locationId: input.locationId,
        serviceTariff: input.serviceTariff?.trim() || null,
        meterNumber: input.meterNumber?.trim() || null,
      },
    });
  }

  const existing = await db.utilityAccount.findFirst({
    where: {
      organizationId: input.organizationId,
      accountNumber,
    },
  });

  if (existing) {
    return db.utilityAccount.update({
      where: { id: existing.id },
      data: {
        utilityName,
        locationId: input.locationId,
        serviceTariff: input.serviceTariff?.trim() || null,
        meterNumber: input.meterNumber?.trim() || null,
      },
    });
  }

  return db.utilityAccount.create({
    data: {
      organizationId: input.organizationId,
      locationId: input.locationId,
      utilityName,
      accountNumber,
      serviceTariff: input.serviceTariff?.trim() || null,
      meterNumber: input.meterNumber?.trim() || null,
    },
  });
}
