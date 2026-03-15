"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { createOrUpdateLocationAction } from "@/server/actions/locations";
import { locationFormSchema, type LocationFormValues } from "@/lib/validation/location";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type LocationFormProps = {
  initialValues?: Partial<LocationFormValues>;
  submitLabel: string;
  redirectToOnCreate?: boolean;
};

export function LocationForm({
  initialValues,
  submitLabel,
  redirectToOnCreate = false,
}: LocationFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<LocationFormValues>({
    resolver: zodResolver(locationFormSchema),
    defaultValues: {
      locationId: initialValues?.locationId,
      name: initialValues?.name ?? "",
      status: initialValues?.status ?? "ACTIVE",
      addressLine1: initialValues?.addressLine1 ?? "",
      addressLine2: initialValues?.addressLine2 ?? "",
      city: initialValues?.city ?? "",
      state: initialValues?.state ?? "",
      postalCode: initialValues?.postalCode ?? "",
      timezone: initialValues?.timezone ?? "America/Los_Angeles",
      notes: initialValues?.notes ?? "",
      utilityAccountId: initialValues?.utilityAccountId,
      utilityName: initialValues?.utilityName ?? "",
      accountNumber: initialValues?.accountNumber ?? "",
      serviceTariff: initialValues?.serviceTariff ?? "",
      meterNumber: initialValues?.meterNumber ?? "",
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      const result = await createOrUpdateLocationAction(values);

      if (!result.success) {
        setServerError(result.error ?? "Unable to save location.");
        return;
      }

      if (redirectToOnCreate && result.locationId) {
        router.push(`/locations/${result.locationId}`);
      } else {
        router.refresh();
      }
    });
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Location name</Label>
          <Input id="name" {...form.register("name")} />
          <p className="text-sm text-rose-700">{form.formState.errors.name?.message}</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select id="status" {...form.register("status")}>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="addressLine1">Address line 1</Label>
          <Input id="addressLine1" {...form.register("addressLine1")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="addressLine2">Address line 2</Label>
          <Input id="addressLine2" {...form.register("addressLine2")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input id="city" {...form.register("city")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="state">State</Label>
          <Input id="state" {...form.register("state")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="postalCode">Postal code</Label>
          <Input id="postalCode" {...form.register("postalCode")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="timezone">Timezone</Label>
          <Input id="timezone" {...form.register("timezone")} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Operational notes</Label>
        <Textarea id="notes" {...form.register("notes")} />
      </div>

      <div className="rounded-[1.5rem] border bg-muted/20 p-5">
        <h3 className="font-medium">Utility account metadata</h3>
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="utilityName">Utility name</Label>
            <Input id="utilityName" {...form.register("utilityName")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="accountNumber">Account number</Label>
            <Input id="accountNumber" {...form.register("accountNumber")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="serviceTariff">Service tariff</Label>
            <Input id="serviceTariff" {...form.register("serviceTariff")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="meterNumber">Meter number</Label>
            <Input id="meterNumber" {...form.register("meterNumber")} />
          </div>
        </div>
      </div>

      {serverError ? (
        <p className="rounded-2xl bg-rose-100 px-4 py-3 text-sm text-rose-700">{serverError}</p>
      ) : null}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving..." : submitLabel}
      </Button>
    </form>
  );
}
