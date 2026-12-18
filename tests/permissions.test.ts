import { describe, expect, it } from "vitest";
import { can, permissions, roles } from "@/lib/permissions";

describe("role permissions", () => {
  it("gives editors content only", () => {
    for (const p of ["conditions:edit", "alerts:edit", "events:edit", "news:edit", "uploads:create"] as const) {
      expect(can("editor", p)).toBe(true);
    }
    for (const p of ["leads:view", "leads:edit", "redirects:edit", "traffic:view", "settings:edit", "users:manage"] as const) {
      expect(can("editor", p)).toBe(false);
    }
  });

  it("gives admins everything except staff management", () => {
    for (const p of permissions) expect(can("admin", p)).toBe(p !== "users:manage");
  });

  it("gives owners everything", () => {
    for (const p of permissions) expect(can("owner", p)).toBe(true);
  });

  it("each role can do at least what the role below it can", () => {
    const [owner, admin, editor] = roles;
    for (const p of permissions) {
      if (can(editor, p)) expect(can(admin, p)).toBe(true);
      if (can(admin, p)) expect(can(owner, p)).toBe(true);
    }
  });
});
