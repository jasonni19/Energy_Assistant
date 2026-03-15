import { z } from "zod";

const emptyToUndefined = z
  .string()
  .trim()
  .transform((value) => (value.length ? value : undefined))
  .optional();

export const locationFormSchema = z.object({
  locationId: z.string().optional(),
  name: z.string().trim().min(2, "Location name is required."),
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
  addressLine1: emptyToUndefined,
  addressLine2: emptyToUndefined,
  city: emptyToUndefined,
  state: emptyToUndefined,
  postalCode: emptyToUndefined,
  timezone: z.string().trim().min(2, "Timezone is required."),
  notes: emptyToUndefined,
  utilityAccountId: z.string().optional(),
  utilityName: emptyToUndefined,
  accountNumber: emptyToUndefined,
  serviceTariff: emptyToUndefined,
  meterNumber: emptyToUndefined,
});

export type LocationFormValues = z.infer<typeof locationFormSchema>;
