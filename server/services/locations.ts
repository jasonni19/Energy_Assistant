import type { Prisma, PrismaClient } from "@prisma/client";

import type { LocationFormValues } from "@/lib/validation/location";
import { slugify } from "@/lib/utils";
import { upsertUtilityAccount } from "@/server/services/utility-accounts";

async function uniqueLocationSlug(
  db: PrismaClient | Prisma.TransactionClient,
  organizationId: string,
  name: string,
  locationId?: string,
) {
  const base = slugify(name);
  let candidate = base;
  let counter = 1;

  while (true) {
    const existing = await db.location.findFirst({
      where: {
        organizationId,
        slug: candidate,
        NOT: locationId ? { id: locationId } : undefined,
      },
    });

    if (!existing) {
      return candidate;
    }

    counter += 1;
    candidate = `${base}-${counter}`;
  }
}

export async function saveLocation(
  db: PrismaClient | Prisma.TransactionClient,
  organizationId: string,
  input: LocationFormValues,
) {
  const slug = await uniqueLocationSlug(db, organizationId, input.name, input.locationId);

  const location = input.locationId
    ? await db.location.update({
        where: { id: input.locationId },
        data: {
          name: input.name,
          slug,
          status: input.status,
          addressLine1: input.addressLine1 ?? null,
          addressLine2: input.addressLine2 ?? null,
          city: input.city ?? null,
          state: input.state ?? null,
          postalCode: input.postalCode ?? null,
          timezone: input.timezone,
          notes: input.notes ?? null,
        },
      })
    : await db.location.create({
        data: {
          organizationId,
          name: input.name,
          slug,
          status: input.status,
          addressLine1: input.addressLine1 ?? null,
          addressLine2: input.addressLine2 ?? null,
          city: input.city ?? null,
          state: input.state ?? null,
          postalCode: input.postalCode ?? null,
          timezone: input.timezone,
          notes: input.notes ?? null,
        },
      });

  await upsertUtilityAccount(db, {
    utilityAccountId: input.utilityAccountId,
    organizationId,
    locationId: location.id,
    utilityName: input.utilityName,
    accountNumber: input.accountNumber,
    serviceTariff: input.serviceTariff,
    meterNumber: input.meterNumber,
  });

  return location;
}
