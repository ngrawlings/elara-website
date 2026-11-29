import "server-only";
import { notFound } from "next/navigation";
import { currentUser, type ForumUser } from "@/lib/forum/auth";

/**
 * The signed-in internal developer, or a 404 for everyone else (signed out, ordinary members and
 * admins without the internal flag alike), so the section's existence is not revealed.
 */
export async function requireInternal(): Promise<ForumUser> {
  const user = await currentUser();
  if (!user || !user.is_internal) notFound();
  return user;
}
