import { describe, expect, it } from "vitest";
import { actAs } from "./helpers";

const { saveEvent } = await import("@/lib/events");
const { resolveSlug } = await import("@/lib/route-lookup");

const base = {
  title: "Moonlight Ride",
  slug: "moonlight-ride",
  summary: "A night ride under the full moon.",
  body: "<p>Bring a headlamp.</p>",
  kind: "night",
  startsAtLocal: "2027-01-12T18:00",
  endsAtLocal: "2027-01-12T21:00",
  allDay: false,
  location: "",
  priceText: "",
  registerUrl: "",
  imageUrl: "",
  imageAlt: "",
  status: "published",
  seoTitle: "",
  seoDescription: "",
};

describe("event addresses", () => {
  it("keeps an old link working after a published event is renamed", async () => {
    await actAs("editor");
    const created = await saveEvent(null, base);
    expect(created.ok).toBe(true);
    expect(await resolveSlug("events", "moonlight-ride")).toEqual({ kind: "ok" });
    if (!created.ok || !created.id) throw new Error("no id");
    const renamed = await saveEvent(created.id, { ...base, slug: "full-moon-ride" });
    expect(renamed.ok).toBe(true);
    expect(await resolveSlug("events", "moonlight-ride")).toEqual({ kind: "moved", slug: "full-moon-ride" });
    expect(await resolveSlug("events", "never-existed")).toEqual({ kind: "missing" });
  });

  it("treats drafts as missing", async () => {
    await actAs("editor");
    await saveEvent(null, { ...base, slug: "secret-draft", status: "draft" });
    expect(await resolveSlug("events", "secret-draft")).toEqual({ kind: "missing" });
  });
});
