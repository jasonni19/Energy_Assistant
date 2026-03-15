import { z } from "zod";

const optionalString = z
  .string()
  .trim()
  .transform((value) => (value.length ? value : undefined))
  .optional();

const optionalNumberField = z.union([z.number(), z.nan()]).transform((value) => {
  if (Number.isNaN(value)) {
    return undefined;
  }

  return value;
});

export const billFormSchema = z
  .object({
    billId: z.string().optional(),
    locationId: z.string().min(1, "Choose a location."),
    utilityAccountId: optionalString,
    billingPeriodStart: z.string().min(1, "Billing period start is required."),
    billingPeriodEnd: z.string().min(1, "Billing period end is required."),
    issueDate: optionalString,
    dueDate: optionalString,
    totalAmount: z.number().positive("Total amount must be greater than 0."),
    totalKwh: optionalNumberField,
    billedDemandKw: optionalNumberField,
    energyCharge: optionalNumberField,
    demandCharge: optionalNumberField,
    fixedCharges: optionalNumberField,
    taxesFees: optionalNumberField,
    utilityName: optionalString,
    accountNumber: optionalString,
    extractionNotes: optionalString,
    source: z.enum(["MANUAL", "FILE_UPLOAD", "OCR_IMPORT"]).default("MANUAL"),
    status: z.enum(["DRAFT", "REVIEW_REQUIRED", "CONFIRMED"]).default("CONFIRMED"),
  })
  .refine(
    (value) => new Date(value.billingPeriodEnd).getTime() >= new Date(value.billingPeriodStart).getTime(),
    {
      message: "Billing period end must be on or after the start date.",
      path: ["billingPeriodEnd"],
    },
  );

export type BillFormValues = z.infer<typeof billFormSchema>;
