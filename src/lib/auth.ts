import "server-only";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export function hasClerkConfiguration() {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
  );
}

export async function requireAdmin() {
  if (!hasClerkConfiguration()) {
    throw new Error("Clerk must be configured before admin actions are available.");
  }

  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  if (user.publicMetadata.role !== "admin") redirect("/");

  return userId;
}
