import { redirect } from "next/navigation";

import { auth } from "@/server/auth/config";

export async function requireSession() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/sign-in");
  }

  return session;
}
