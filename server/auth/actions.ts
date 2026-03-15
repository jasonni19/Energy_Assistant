"use server";

import { AuthError } from "next-auth";
import { z } from "zod";

import { hashPassword } from "@/server/auth/password";
import { prisma } from "@/server/db/prisma";
import { signIn } from "@/server/auth/config";

const signUpSchema = z.object({
  name: z.string().min(2, "Enter your full name."),
  email: z.string().email("Enter a valid email."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  organizationName: z.string().min(2, "Enter an organization name."),
});

const signInSchema = z.object({
  email: z.string().email("Enter a valid email."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export type AuthActionState = {
  error?: string;
};

export async function signUpAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    organizationName: formData.get("organizationName"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Unable to create account." };
  }

  const email = parsed.data.email.toLowerCase();
  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    return { error: "An account with that email already exists." };
  }

  const baseSlug = slugify(parsed.data.organizationName);
  let candidateSlug = baseSlug;
  let counter = 1;

  while (await prisma.organization.findUnique({ where: { slug: candidateSlug } })) {
    counter += 1;
    candidateSlug = `${baseSlug}-${counter}`;
  }

  await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email,
        name: parsed.data.name,
        passwordHash: hashPassword(parsed.data.password),
      },
    });

    const organization = await tx.organization.create({
      data: {
        name: parsed.data.organizationName,
        slug: candidateSlug,
        billingEmail: email,
      },
    });

    await tx.membership.create({
      data: {
        role: "OWNER",
        userId: user.id,
        organizationId: organization.id,
      },
    });

    await tx.subscriptionPlan.create({
      data: {
        organizationId: organization.id,
        tier: "FREE",
        status: "TRIALING",
        seats: 3,
      },
    });
  });

  try {
    await signIn("credentials", {
      email,
      password: parsed.data.password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Account created, but sign-in failed. Please sign in manually." };
    }

    throw error;
  }

  return {};
}

export async function signInAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Unable to sign in." };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email.toLowerCase(),
      password: parsed.data.password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid email or password." };
    }

    throw error;
  }

  return {};
}
