import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { signOut } from "@/server/auth/config";

export function SignOutButton() {
  return (
    <form
      action={async () => {
        "use server";
        await signOut({ redirectTo: "/sign-in" });
      }}
    >
      <Button
        type="submit"
        variant="ghost"
        className="w-full justify-start text-white hover:bg-white/8 hover:text-white"
      >
        <LogOut className="mr-2 h-4 w-4" />
        Sign out
      </Button>
    </form>
  );
}
