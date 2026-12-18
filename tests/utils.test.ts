import { describe, expect, it } from "vitest";
import { csvCell, toCsv } from "@/lib/csv";
import { slugify } from "@/lib/slug";
import { localDateKey, utcToZonedLocal, zonedLocalToUtc } from "@/lib/time";

describe("CSV export", () => {
  it("neutralizes spreadsheet formulas", () => {
    expect(csvCell("=HYPERLINK(\"http://x\")")).toBe("\"'=HYPERLINK(\"\"http://x\"\")\"");
    expect(csvCell("+1 208")).toBe("'+1 208");
    expect(csvCell("@sum")).toBe("'@sum");
    expect(csvCell("plain, with comma")).toBe('"plain, with comma"');
  });
  it("starts with a byte-order mark for Excel", () => {
    expect(toCsv(["a"], [["b"]]).startsWith("\uFEFFa\r\nb")).toBe(true);
  });
});

describe("Mountain Time", () => {
  it("converts local times across daylight saving", () => {
    expect(zonedLocalToUtc("2027-01-15T09:00").toISOString()).toBe("2027-01-15T16:00:00.000Z");
    expect(zonedLocalToUtc("2027-07-15T09:00").toISOString()).toBe("2027-07-15T15:00:00.000Z");
    expect(utcToZonedLocal(new Date("2027-01-15T16:00:00Z"))).toBe("2027-01-15T09:00");
  });
  it("uses the local date, not UTC, late in the evening", () => {
    expect(localDateKey(new Date("2027-01-16T05:30:00Z"))).toBe("2027-01-15");
  });
});

describe("slugs", () => {
  it("makes readable addresses", () => {
    expect(slugify("Kids Day Race!! - Sat Feb. 28th")).toBe("kids-day-race-sat-feb-28th");
    expect(slugify("Barry's Run")).toBe("barrys-run");
  });
});
