/**
 * Staff roles and what each may do. This is the one place permissions are
 * defined; the data-access layer checks them with `requirePermission`, and
 * the admin interface uses `can` only to hide what a role can't use.
 */
export const roles = ["owner", "admin", "editor"] as const;
export type Role = (typeof roles)[number];

export const roleLabels: Record<Role, { name: string; description: string }> = {
  owner: {
    name: "Owner",
    description: "Everything, including adding and removing staff and changing roles.",
  },
  admin: {
    name: "Admin",
    description: "All content plus leads, redirects, traffic, and site settings. Can't manage staff.",
  },
  editor: {
    name: "Editor",
    description: "Snow report, lifts and trails, alerts, events, and news. No leads, settings, or staff.",
  },
};

export const permissions = [
  "conditions:edit",
  "alerts:edit",
  "events:edit",
  "news:edit",
  "uploads:create",
  "leads:view",
  "leads:edit",
  "redirects:edit",
  "traffic:view",
  "settings:edit",
  "activity:view",
  "users:manage",
] as const;
export type Permission = (typeof permissions)[number];

const editor: Permission[] = [
  "conditions:edit",
  "alerts:edit",
  "events:edit",
  "news:edit",
  "uploads:create",
  "activity:view",
];
const admin: Permission[] = [
  ...editor,
  "leads:view",
  "leads:edit",
  "redirects:edit",
  "traffic:view",
  "settings:edit",
];
const owner: Permission[] = [...admin, "users:manage"];

const matrix: Record<Role, ReadonlySet<Permission>> = {
  owner: new Set(owner),
  admin: new Set(admin),
  editor: new Set(editor),
};

export function can(role: Role | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  return matrix[role]?.has(permission) ?? false;
}

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (roles as readonly string[]).includes(value);
}
