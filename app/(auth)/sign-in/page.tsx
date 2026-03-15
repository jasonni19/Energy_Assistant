import Link from "next/link";

import { AuthForm } from "@/components/auth/auth-form";
import { signInAction } from "@/server/auth/actions";

export default function SignInPage() {
  return (
    <main className="container flex min-h-screen items-center justify-center py-16">
      <div className="grid w-full gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div className="hidden lg:block">
          <p className="text-sm font-medium uppercase tracking-[0.25em] text-primary">Operations visibility</p>
          <h1 className="mt-5 font-display text-5xl tracking-tight">Log in to review bills, spikes, and peaks.</h1>
          <p className="mt-4 max-w-lg text-lg text-muted-foreground">
            The MVP is designed around fast review loops: upload data, confirm the extracted fields, and get immediate explanations.
          </p>
        </div>
        <AuthForm
          title="Sign in"
          description="Use your team credentials to access your organization."
          action={signInAction}
          submitLabel="Sign in"
          fields={[
            { name: "email", label: "Email", type: "email", autoComplete: "email" },
            {
              name: "password",
              label: "Password",
              type: "password",
              autoComplete: "current-password",
            },
          ]}
          footer={
            <>
              New here?{" "}
              <Link href="/sign-up" className="font-medium text-primary hover:text-primary/80">
                Create an account
              </Link>
            </>
          }
        />
      </div>
    </main>
  );
}
