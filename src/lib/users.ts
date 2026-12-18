import "server-only";
import { randomUUID } from "node:crypto";
import { and, asc, count, eq, gt, max, sql } from "drizzle-orm";
import { db } from "@/db";
import { session, user } from "@/db/schema";
import StaffInviteEmail from "@/emails/staff-invite";
import { logActivity } from "./activity";
import { sendEmail } from "./email";
import { isUniqueViolation } from "./conditions";
import { roleLabels, type Role } from "./permissions";
import { requirePermission } from "./session";
import { inviteSchema, roleChangeSchema } from "./user-schema";

/**
 * Staff accounts. Only an Owner manages them. There is no public sign-up:
 * a person can sign in only after an Owner adds them here.
 */

const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
type Issue = { path: PropertyKey[]; message: string };
type Result = { ok: true; message?: string } | { ok: false; message?: string; issues?: Issue[] };

export async function listStaff() {
  await requirePermission("users:manage");
  const lastSeen = db
    .select({ userId: session.userId, lastSeen: max(session.updatedAt).as("last_seen") })
    .from(session)
    .groupBy(session.userId)
    .as("last_seen");
  return db
    .select({ id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt, lastSeen: lastSeen.lastSeen })
    .from(user)
    .leftJoin(lastSeen, eq(lastSeen.userId, user.id))
    .orderBy(sql`array_position(array['owner','admin','editor']::staff_role[], ${user.role})`, asc(user.name));
}

export async function inviteStaff(input: unknown): Promise<Result> {
  const actor = await requirePermission("users:manage");
  const parsed = inviteSchema.safeParse(input);
  if (!parsed.success) return { ok: false, issues: parsed.error.issues };
  const { name, email, role } = parsed.data;
  try {
    await db.insert(user).values({ id: randomUUID(), name, email, role, emailVerified: true });
  } catch (err) {
    if (isUniqueViolation(err)) return { ok: false, issues: [{ path: ["email"], message: "That person is already on the team." }] };
    throw err;
  }
  await logActivity(actor, "staff.invite", `Added ${name} (${email}) as ${roleLabels[role].name}`);
  try {
    await sendEmail({
      to: email,
      subject: `${actor.name} added you to the Pomerelle website admin`,
      react: StaffInviteEmail({ name: name.split(/\s+/)[0], invitedBy: actor.name, roleName: roleLabels[role].name, signInUrl: `${siteUrl()}/admin/sign-in` }),
    });
  } catch (err) {
    console.error(err);
    return { ok: true, message: `${name} was added, but the welcome email didn't send. Tell them to sign in at ${siteUrl()}/admin/sign-in.` };
  }
  return { ok: true, message: `${name} was added and emailed a link to sign in.` };
}

/** Counts owners inside a transaction with the owner rows locked, so two changes can't both remove the last one. */
async function otherOwnersExist(tx: Parameters<Parameters<typeof db.transaction>[0]>[0], excludingId: string) {
  await tx.execute(sql`SELECT id FROM "user" WHERE role = 'owner' FOR UPDATE`);
  const [{ n }] = await tx
    .select({ n: count() })
    .from(user)
    .where(and(eq(user.role, "owner"), sql`${user.id} <> ${excludingId}`));
  return n > 0;
}

export async function changeRole(id: string, input: unknown): Promise<Result> {
  const actor = await requirePermission("users:manage");
  const parsed = roleChangeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, issues: parsed.error.issues };
  const role: Role = parsed.data.role;
  const outcome = await db.transaction(async (tx) => {
    const [target] = await tx.select({ name: user.name, role: user.role }).from(user).where(eq(user.id, id)).for("update");
    if (!target) return { ok: false as const, message: "That person is no longer on the team." };
    if (target.role === "owner" && role !== "owner" && !(await otherOwnersExist(tx, id))) {
      return { ok: false as const, message: "There must always be at least one Owner. Make someone else an Owner first." };
    }
    await tx.update(user).set({ role, updatedAt: new Date() }).where(eq(user.id, id));
    return { ok: true as const, name: target.name };
  });
  if (!outcome.ok) return outcome;
  await logActivity(actor, "staff.role", `Changed ${outcome.name} to ${roleLabels[role].name}`);
  return { ok: true, message: `${outcome.name} is now ${roleLabels[role].name === "Admin" || roleLabels[role].name === "Owner" ? "an" : "a"} ${roleLabels[role].name}.` };
}

export async function removeStaff(id: string): Promise<Result> {
  const actor = await requirePermission("users:manage");
  if (id === actor.id) return { ok: false, message: "You can't remove yourself. Ask another Owner to do it." };
  const outcome = await db.transaction(async (tx) => {
    const [target] = await tx.select({ name: user.name, role: user.role }).from(user).where(eq(user.id, id)).for("update");
    if (!target) return { ok: false as const, message: "That person is no longer on the team." };
    if (target.role === "owner" && !(await otherOwnersExist(tx, id))) {
      return { ok: false as const, message: "There must always be at least one Owner." };
    }
    // Sessions are deleted with the user (on delete cascade), so they're signed out everywhere at once.
    await tx.delete(user).where(eq(user.id, id));
    return { ok: true as const, name: target.name };
  });
  if (!outcome.ok) return outcome;
  await logActivity(actor, "staff.remove", `Removed ${outcome.name} from the team`);
  return { ok: true, message: `${outcome.name} was removed and signed out everywhere.` };
}

/** Signs a person out on every device without removing them. */
export async function signOutEverywhere(id: string): Promise<Result> {
  const actor = await requirePermission("users:manage");
  const removed = await db.delete(session).where(and(eq(session.userId, id), gt(session.expiresAt, new Date()))).returning({ id: session.id });
  await logActivity(actor, "staff.signout", `Signed a team member out of ${removed.length} device${removed.length === 1 ? "" : "s"}`);
  return { ok: true, message: `Signed out of ${removed.length} device${removed.length === 1 ? "" : "s"}.` };
}
