import { randomUUID } from "node:crypto";
import { db } from "@/db";
import { user } from "@/db/schema";
import type { Role } from "@/lib/permissions";
import { signInAs } from "./setup";

export async function createStaff(role: Role, name = `${role} person`) {
  const row = { id: randomUUID(), name, email: `${role}-${randomUUID().slice(0, 8)}@example.com`, role, emailVerified: true };
  await db.insert(user).values(row);
  return { id: row.id, name: row.name, email: row.email, role };
}

export async function actAs(role: Role) {
  const staff = await createStaff(role);
  signInAs(staff);
  return staff;
}
