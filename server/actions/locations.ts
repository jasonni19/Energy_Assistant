"use server";

import { revalidatePath } from "next/cache";

import { locationFormSchema, type LocationFormValues } from "@/lib/validation/location";
import { requireSession } from "@/server/auth/session";
import { prisma } from "@/server/db/prisma";
import { getOrganizationContext } from "@/server/services/organization";
import { saveLocation } from "@/server/services/locations";

type ActionResult = {
  success: boolean;
  locationId?: string;
  error?: string;
};

export async function createOrUpdateLocationAction(
  rawInput: LocationFormValues,
): Promise<ActionResult> {
  const session = await requireSession();
  const organization = await getOrganizationContext(session.user.id);

  if (!organization) {
    return { success: false, error: "Organization not found." };
  }

  const parsed = locationFormSchema.safeParse(rawInput);

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid location." };
  }

  const location = await prisma.$transaction((tx) =>
    saveLocation(tx, organization.id, parsed.data),
  );

  revalidatePath("/locations");
  revalidatePath(`/locations/${location.id}`);
  revalidatePath("/dashboard");

  return {
    success: true,
    locationId: location.id,
  };
}
