import { getEventBySlug } from "@/lib/events";
import { getBusiness } from "@/lib/settings";
import { localDateKey } from "@/lib/time";

/** Escape text for an iCalendar property value (RFC 5545, section 3.3.11). */
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
/** Fold lines longer than 75 octets, as the spec requires. */
const fold = (line: string) => line.match(/.{1,73}/g)?.join("\r\n ") ?? line;
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** "Add to calendar": a one-event .ics file. */
export async function GET(request: Request, { params }: RouteContext<"/events/[slug]/calendar.ics">) {
  const { slug } = await params;
  const [event, business] = await Promise.all([getEventBySlug(slug), getBusiness()]);
  if (!event) return new Response("Not found", { status: 404 });

  const origin = new URL(request.url).origin;
  const place = [event.location, business.name, `${business.street}, ${business.city}, ${business.region} ${business.postalCode}`].filter(Boolean).join(", ");
  const timing = event.allDay
    ? (() => {
        const day = localDateKey(event.startsAt).replace(/-/g, "");
        const next = new Date(`${localDateKey(event.startsAt)}T12:00:00Z`);
        next.setUTCDate(next.getUTCDate() + 1);
        return [`DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${next.toISOString().slice(0, 10).replace(/-/g, "")}`];
      })()
    : [`DTSTART:${stamp(event.startsAt)}`, `DTEND:${stamp(event.endsAt ?? new Date(event.startsAt.getTime() + 2 * 3600_000))}`];

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Pomerelle Mountain Resort//Events//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event.id}@pomerelle`,
    `DTSTAMP:${stamp(new Date())}`,
    ...timing,
    `SUMMARY:${esc(event.title)}`,
    `DESCRIPTION:${esc(`${event.summary}\n\n${origin}/events/${event.slug}`)}`,
    `LOCATION:${esc(place)}`,
    `URL:${origin}/events/${event.slug}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].map(fold);

  return new Response(lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${event.slug}.ics"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
