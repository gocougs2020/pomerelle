import { describe, expect, it, vi } from "vitest";
import { actAs, createStaff } from "./helpers";

vi.spyOn(console, "info").mockImplementation(() => {});
const { changeRole, removeStaff, listStaff } = await import("@/lib/users");

describe("staff management guards", () => {
  it("never leaves the site without an Owner", async () => {
    const owner = await actAs("owner");
    // Make every other seeded owner an editor first, so this is the only one.
    for (const s of await listStaff()) if (s.role === "owner" && s.id !== owner.id) await changeRole(s.id, { role: "editor" });
    const demote = await changeRole(owner.id, { role: "admin" });
    expect(demote.ok).toBe(false);
    expect(demote.message).toMatch(/at least one Owner/);
  });

  it("won't let you remove yourself", async () => {
    const owner = await actAs("owner");
    const result = await removeStaff(owner.id);
    expect(result.ok).toBe(false);
  });

  it("removes another person and rejects bad roles", async () => {
    await actAs("owner");
    const editor = await createStaff("editor", "Temp Editor");
    expect((await changeRole(editor.id, { role: "superuser" })).ok).toBe(false);
    expect((await changeRole(editor.id, { role: "admin" })).ok).toBe(true);
    expect((await removeStaff(editor.id)).ok).toBe(true);
    expect((await listStaff()).some((s) => s.id === editor.id)).toBe(false);
  });
});
