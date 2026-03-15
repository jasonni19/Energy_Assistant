"use client";

import type { ReactNode } from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import type { AuthActionState } from "@/server/auth/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? "Working..." : label}
    </Button>
  );
}

export function AuthForm({
  title,
  description,
  fields,
  action,
  submitLabel,
  footer,
}: {
  title: string;
  description: string;
  fields: Array<{
    name: string;
    label: string;
    type?: string;
    autoComplete?: string;
    placeholder?: string;
  }>;
  action: (state: AuthActionState, formData: FormData) => Promise<AuthActionState>;
  submitLabel: string;
  footer: ReactNode;
}) {
  const [state, formAction] = useActionState(action, {});

  return (
    <Card className="w-full max-w-md border-white/70">
      <CardHeader>
        <CardTitle className="font-display text-3xl">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-5">
          {fields.map((field) => (
            <div key={field.name} className="space-y-2">
              <Label htmlFor={field.name}>{field.label}</Label>
              <Input
                id={field.name}
                name={field.name}
                type={field.type ?? "text"}
                autoComplete={field.autoComplete}
                placeholder={field.placeholder}
                required
              />
            </div>
          ))}
          {state.error ? (
            <p className="rounded-2xl bg-rose-100 px-4 py-3 text-sm text-rose-700">{state.error}</p>
          ) : null}
          <SubmitButton label={submitLabel} />
        </form>
        <div className="mt-6 text-sm text-muted-foreground">{footer}</div>
      </CardContent>
    </Card>
  );
}
