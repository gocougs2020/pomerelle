import "server-only";
import { headers } from "next/headers";
import { cache } from "react";
import { auth } from "@/lib/auth";
import { AuthError } from "@/lib/errors";
import { can, isRole, type Permission, type Role } from "@/lib/permissions";

export type Staff = { id: string; name: string; email: string; role: Role };

/**
 * The signed-in staff member, read from the session cookie and the database
 * on every request (no cookie cache), so a role change or removal takes
 * effect immediately. Once per request thanks to React's cache.
 */
export const getStaff = cache(async (): Promise<Staff | null> => {
  const result = await auth.api.getSession({ headers: await headers() });
  if (!result) return null;
  const role = (result.user as { role?: unknown }).role;
  if (!isRole(role)) return null;
  return { id: result.user.id, name: result.user.name, email: result.user.email, role };
});

export async function requireStaff(): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) throw new AuthError("unauthenticated");
  return staff;
}

/** The check every protected data-access function starts with. */
export async function requirePermission(permission: Permission): Promise<Staff> {
  const staff = await requireStaff();
  if (!can(staff.role, permission)) throw new AuthError("forbidden");
  return staff;
}
