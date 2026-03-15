"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { createOrUpdateBillAction, deleteBillAction } from "@/server/actions/bills";
import { billFormSchema, type BillFormValues } from "@/lib/validation/bill";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type LocationOption = {
  id: string;
  name: string;
};

type BillFormProps = {
  locations: LocationOption[];
  initialValues?: Partial<BillFormValues>;
  submitLabel?: string;
  allowReviewControls?: boolean;
  allowDelete?: boolean;
};

export function BillForm({
  locations,
  initialValues,
  submitLabel = "Save bill",
  allowReviewControls = false,
  allowDelete = false,
}: BillFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<BillFormValues>({
    resolver: zodResolver(billFormSchema),
    defaultValues: {
      billId: initialValues?.billId,
      locationId: initialValues?.locationId ?? locations[0]?.id ?? "",
      utilityAccountId: initialValues?.utilityAccountId ?? "",
      billingPeriodStart: initialValues?.billingPeriodStart ?? "",
      billingPeriodEnd: initialValues?.billingPeriodEnd ?? "",
      issueDate: initialValues?.issueDate ?? "",
      dueDate: initialValues?.dueDate ?? "",
      totalAmount: initialValues?.totalAmount ?? 0,
      totalKwh: initialValues?.totalKwh,
      billedDemandKw: initialValues?.billedDemandKw,
      energyCharge: initialValues?.energyCharge,
      demandCharge: initialValues?.demandCharge,
      fixedCharges: initialValues?.fixedCharges,
      taxesFees: initialValues?.taxesFees,
      utilityName: initialValues?.utilityName ?? "",
      accountNumber: initialValues?.accountNumber ?? "",
      extractionNotes: initialValues?.extractionNotes ?? "",
      source: initialValues?.source ?? "MANUAL",
      status: initialValues?.status ?? "CONFIRMED",
    },
  });

  const submitWithStatus = (status: BillFormValues["status"]) =>
    form.handleSubmit((values) => {
      setServerError(null);
      startTransition(async () => {
        const result = await createOrUpdateBillAction({
          ...values,
          status,
        });

        if (!result.success || !result.billId) {
          setServerError(result.error ?? "Unable to save bill.");
          return;
        }

        router.push(`/bills/${result.billId}`);
        router.refresh();
      });
    })();

  const onDelete = () => {
    const billId = form.getValues("billId");

    if (!billId) {
      return;
    }

    startTransition(async () => {
      const result = await deleteBillAction(billId);

      if (!result.success) {
        setServerError(result.error ?? "Unable to delete bill.");
        return;
      }

      router.push("/bills");
      router.refresh();
    });
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void submitWithStatus(form.getValues("status") ?? "CONFIRMED");
      }}
      className="space-y-6"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="locationId">Location</Label>
          <Select id="locationId" {...form.register("locationId")}>
            <option value="">Select a location</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </Select>
          <p className="text-sm text-rose-700">{form.formState.errors.locationId?.message}</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="totalAmount">Total amount ($)</Label>
          <Input id="totalAmount" type="number" step="0.01" {...form.register("totalAmount", { valueAsNumber: true })} />
          <p className="text-sm text-rose-700">{form.formState.errors.totalAmount?.message}</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="billingPeriodStart">Billing period start</Label>
          <Input id="billingPeriodStart" type="date" {...form.register("billingPeriodStart")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="billingPeriodEnd">Billing period end</Label>
          <Input id="billingPeriodEnd" type="date" {...form.register("billingPeriodEnd")} />
          <p className="text-sm text-rose-700">{form.formState.errors.billingPeriodEnd?.message}</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="issueDate">Issue date</Label>
          <Input id="issueDate" type="date" {...form.register("issueDate")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="dueDate">Due date</Label>
          <Input id="dueDate" type="date" {...form.register("dueDate")} />
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <div className="space-y-2">
          <Label htmlFor="totalKwh">Total kWh</Label>
          <Input id="totalKwh" type="number" step="0.01" {...form.register("totalKwh", { valueAsNumber: true })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="billedDemandKw">Peak demand kW</Label>
          <Input id="billedDemandKw" type="number" step="0.01" {...form.register("billedDemandKw", { valueAsNumber: true })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="energyCharge">Energy charge ($)</Label>
          <Input id="energyCharge" type="number" step="0.01" {...form.register("energyCharge", { valueAsNumber: true })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="demandCharge">Demand charge ($)</Label>
          <Input id="demandCharge" type="number" step="0.01" {...form.register("demandCharge", { valueAsNumber: true })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fixedCharges">Fixed charges ($)</Label>
          <Input id="fixedCharges" type="number" step="0.01" {...form.register("fixedCharges", { valueAsNumber: true })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="taxesFees">Taxes and fees ($)</Label>
          <Input id="taxesFees" type="number" step="0.01" {...form.register("taxesFees", { valueAsNumber: true })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="utilityName">Utility name</Label>
          <Input id="utilityName" {...form.register("utilityName")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="accountNumber">Account number</Label>
          <Input id="accountNumber" {...form.register("accountNumber")} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="extractionNotes">Review notes</Label>
        <Textarea id="extractionNotes" {...form.register("extractionNotes")} />
      </div>

      {serverError ? (
        <p className="rounded-2xl bg-rose-100 px-4 py-3 text-sm text-rose-700">{serverError}</p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        {allowReviewControls ? (
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => {
              void submitWithStatus("REVIEW_REQUIRED");
            }}
          >
            {isPending ? "Saving..." : "Save review"}
          </Button>
        ) : null}
        <Button
          type="button"
          disabled={isPending}
          onClick={() => {
            void submitWithStatus("CONFIRMED");
          }}
        >
          {isPending ? "Saving..." : submitLabel}
        </Button>
        {allowDelete ? (
          <Button type="button" variant="destructive" disabled={isPending} onClick={onDelete}>
            Delete bill
          </Button>
        ) : null}
      </div>
    </form>
  );
}
