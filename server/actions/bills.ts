"use server";

import { createHash } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { StubBillParser } from "@/lib/bills/parser";
import { LocalFileStorageProvider } from "@/lib/storage/file-storage";
import { billFormSchema, type BillFormValues } from "@/lib/validation/bill";
import { requireSession } from "@/server/auth/session";
import { prisma } from "@/server/db/prisma";
import { buildUploadDraftValues, saveBill } from "@/server/services/bills";
import { rebuildLocationBillAnalyses } from "@/server/services/bill-analysis";
import { getOrganizationContext } from "@/server/services/organization";

type ActionResult = {
  success: boolean;
  billId?: string;
  error?: string;
};

function revalidateBillPaths(billId: string, locationId: string) {
  revalidatePath("/dashboard");
  revalidatePath("/bills");
  revalidatePath(`/bills/${billId}`);
  revalidatePath("/bills/upload");
  revalidatePath(`/locations/${locationId}`);
}

export async function createOrUpdateBillAction(
  rawInput: BillFormValues,
): Promise<ActionResult> {
  const session = await requireSession();
  const organization = await getOrganizationContext(session.user.id);

  if (!organization) {
    return { success: false, error: "Organization not found." };
  }

  const parsed = billFormSchema.safeParse(rawInput);

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid bill." };
  }

  const location = await prisma.location.findFirst({
    where: {
      id: parsed.data.locationId,
      organizationId: organization.id,
    },
  });

  if (!location) {
    return { success: false, error: "Location not found." };
  }

  if (parsed.data.billId) {
    const existingBill = await prisma.bill.findFirst({
      where: {
        id: parsed.data.billId,
        organizationId: organization.id,
      },
    });

    if (!existingBill) {
      return { success: false, error: "Bill not found." };
    }
  }

  const bill = await prisma.$transaction((tx) => saveBill(tx, organization.id, parsed.data));

  revalidateBillPaths(bill.id, bill.locationId);

  return {
    success: true,
    billId: bill.id,
  };
}

export async function deleteBillAction(billId: string): Promise<ActionResult> {
  const session = await requireSession();
  const organization = await getOrganizationContext(session.user.id);

  if (!organization) {
    return { success: false, error: "Organization not found." };
  }

  const bill = await prisma.bill.findFirst({
    where: {
      id: billId,
      organizationId: organization.id,
    },
  });

  if (!bill) {
    return { success: false, error: "Bill not found." };
  }

  await prisma.$transaction(async (tx) => {
    await tx.bill.delete({
      where: { id: billId },
    });

    await tx.analysisResult.deleteMany({
      where: {
        billId,
      },
    });

    await rebuildLocationBillAnalyses(tx, organization.id, bill.locationId);
  });

  revalidatePath("/dashboard");
  revalidatePath("/bills");
  revalidatePath(`/locations/${bill.locationId}`);

  return { success: true };
}

export async function uploadBillAction(formData: FormData) {
  const session = await requireSession();
  const organization = await getOrganizationContext(session.user.id);

  if (!organization) {
    throw new Error("Organization not found.");
  }

  const locationId = String(formData.get("locationId") ?? "");
  const file = formData.get("billFile");

  if (!(file instanceof File) || !file.size) {
    throw new Error("Choose a bill file to upload.");
  }

  const location = await prisma.location.findFirst({
    where: {
      id: locationId,
      organizationId: organization.id,
    },
  });

  if (!location) {
    throw new Error("Location not found.");
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const fileHash = createHash("sha256").update(bytes).digest("hex");
  const storage = new LocalFileStorageProvider();
  const storedFile = await storage.save(`${fileHash}-${file.name}`, bytes);
  const parser = new StubBillParser();
  const parsed = await parser.parse({ fileName: file.name, bytes });
  const uploadDraft = buildUploadDraftValues({
    locationId,
    parsed,
    sourceFileName: file.name,
    sourceFilePath: storedFile.path,
  });

  const bill = await prisma.bill.create({
    data: {
      organizationId: organization.id,
      locationId,
      status: "REVIEW_REQUIRED",
      source: "FILE_UPLOAD",
      billingPeriodStart: new Date(uploadDraft.billingPeriodStart),
      billingPeriodEnd: new Date(uploadDraft.billingPeriodEnd),
      totalAmount: uploadDraft.totalAmount,
      totalKwh: uploadDraft.totalKwh ?? null,
      billedDemandKw: uploadDraft.billedDemandKw ?? null,
      energyCharge: uploadDraft.energyCharge ?? null,
      demandCharge: uploadDraft.demandCharge ?? null,
      fixedCharges: uploadDraft.fixedCharges ?? null,
      taxesFees: uploadDraft.taxesFees ?? null,
      utilityName: uploadDraft.utilityName ?? null,
      accountNumber: uploadDraft.accountNumber ?? null,
      parserKey: "stub",
      parserConfidence: uploadDraft.parserConfidence,
      extractionNotes: uploadDraft.extractionNotes ?? null,
      sourceFileName: uploadDraft.sourceFileName,
      sourceFilePath: uploadDraft.sourceFilePath,
    },
  });

  revalidateBillPaths(bill.id, locationId);

  redirect(`/bills/${bill.id}?review=1`);
}
