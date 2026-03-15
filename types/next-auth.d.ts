import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface User {
    orgId?: string;
    orgName?: string;
  }

  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      orgId: string;
      orgName: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    orgId?: string;
    orgName?: string;
  }
}
