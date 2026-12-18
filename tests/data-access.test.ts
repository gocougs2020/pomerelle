import { describe, expect, it, vi } from "vitest";
import { AuthError } from "@/lib/errors";
import { actAs } from "./helpers";
import { signInAs } from "./setup";

vi.spyOn(console, "info").mockImplementation(() => {});

const { publishSnowReport, getConditionsForEditor } = await import("@/lib/conditions");
const { listLeads, exportLeadsCsv } = await import("@/lib/leads");
const { listRedirects } = await import("@/lib/redirects");
const { trafficReport } = await import("@/lib/analytics");
const { saveSetting } = await import("@/lib/settings");
const { listStaff, inviteStaff } = await import("@/lib/users");
const { saveAlert } = await import("@/lib/alerts");

const report = {
  mountainStatus: "open",
  statusNote: "",
  newSnow24h: "6",
  newSnow48h: "9",
  newSnowSinceClose: "",
  baseDepth: "40",
  seasonTotal: "120",
  surface: "powder",
  summitTempF: "18",
  baseTempF: "",
  groomersChoice: "Buttermilk",
  roadConditions: "",
  comments: "",
  lifts: [],
  trails: [],
};

const rejectsWith = async (p: Promise<unknown>, reason: "unauthenticated" | "forbidden") => {
  await expect(p).rejects.toBeInstanceOf(AuthError);
  await expect(p).rejects.toMatchObject({ reason });
};

describe("authorization in the data layer", () => {
  it("refuses everything when nobody is signed in", async () => {
    signInAs(null);
    await rejectsWith(publishSnowReport(report), "unauthenticated");
    await rejectsWith(getConditionsForEditor(), "unauthenticated");
    await rejectsWith(listLeads({}), "unauthenticated");
    await rejectsWith(listStaff(), "unauthenticated");
  });

  it("lets an editor post a snow report and alerts, but not read leads or settings", async () => {
    await actAs("editor");
    const published = await publishSnowReport(report);
    expect(published.ok).toBe(true);
    const alert = await saveAlert(null, { message: "Powder day! 6 inches overnight.", tone: "powder", linkUrl: "", linkLabel: "", startsAtLocal: "", endsAtLocal: "", isActive: true });
    expect(alert.ok).toBe(true);
    await rejectsWith(listLeads({}), "forbidden");
    await rejectsWith(exportLeadsCsv({}), "forbidden");
    await rejectsWith(listRedirects(), "forbidden");
    await rejectsWith(trafficReport(30), "forbidden");
    await rejectsWith(saveSetting("business", {}), "forbidden");
    await rejectsWith(listStaff(), "forbidden");
  });

  it("lets an admin read leads and traffic, but not manage staff", async () => {
    await actAs("admin");
    await expect(listLeads({})).resolves.toMatchObject({ page: 1 });
    await expect(trafficReport(7)).resolves.toMatchObject({ days: 7 });
    await rejectsWith(listStaff(), "forbidden");
    await rejectsWith(inviteStaff({ name: "New Person", email: "new@example.com", role: "editor" }), "forbidden");
  });

  it("lets an owner add staff", async () => {
    await actAs("owner");
    const result = await inviteStaff({ name: "Sam Rivers", email: "Sam@Example.com", role: "editor" });
    expect(result.ok).toBe(true);
    const staff = await listStaff();
    expect(staff.some((s) => s.email === "sam@example.com" && s.role === "editor")).toBe(true);
    const again = await inviteStaff({ name: "Sam Rivers", email: "sam@example.com", role: "editor" });
    expect(again.ok).toBe(false);
  });
});
