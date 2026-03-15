import Link from "next/link";

import { AuthForm } from "@/components/auth/auth-form";
import { signUpAction } from "@/server/auth/actions";

export default function SignUpPage() {
  return (
    <main className="container flex min-h-screen items-center justify-center py-16">
      <div className="grid w-full gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div className="hidden lg:block">
          <p className="text-sm font-medium uppercase tracking-[0.25em] text-primary">Fast MVP onboarding</p>
          <h1 className="mt-5 font-display text-5xl tracking-tight">
            Create your organization and start with one location.
          </h1>
          <p className="mt-4 max-w-lg text-lg text-muted-foreground">
            Keep setup lightweight: sign up, add a utility account, and start reviewing uploads before deeper integrations exist.
          </p>
        </div>
        <AuthForm
          title="Create account"
          description="This creates your first organization and owner access."
          action={signUpAction}
          submitLabel="Create account"
          fields={[
            { name: "name", label: "Full name", autoComplete: "name" },
            { name: "organizationName", label: "Organization name", autoComplete: "organization" },
            { name: "email", label: "Work email", type: "email", autoComplete: "email" },
            {
              name: "password",
              label: "Password",
              type: "password",
              autoComplete: "new-password",
            },
          ]}
          footer={
            <>
              Already have access?{" "}
              <Link href="/sign-in" className="font-medium text-primary hover:text-primary/80">
                Sign in
              </Link>
            </>
          }
        />
      </div>
    </main>
  );
}
