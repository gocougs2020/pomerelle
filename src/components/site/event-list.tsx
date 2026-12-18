import Link from "next/link";
import type { EventSummary } from "@/lib/events";
import { eventKindLabels } from "@/lib/content-schema";
import { formatDayNumber, formatMonthShort, formatTime, formatWeekdayShort, localDateKey } from "@/lib/time";

export function eventWhen(e: Pick<EventSummary, "startsAt" | "endsAt" | "allDay">) {
  if (e.allDay) return "All day";
  const start = formatTime(e.startsAt);
  if (!e.endsAt) return start;
  if (localDateKey(e.startsAt) !== localDateKey(e.endsAt)) return `Starts ${start}`;
  return `${start} to ${formatTime(e.endsAt)}`;
}

/** A dated ledger of events: the date is the strongest thing in each row. */
export function EventList({ events, tone = "light", headingLevel = 3 }: { events: EventSummary[]; tone?: "light" | "dark"; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const dark = tone === "dark";
  return (
    <ol className={`divide-y ${dark ? "divide-white/15" : "divide-line"}`}>
      {events.map((e) => (
        <li key={e.id} className="group relative flex gap-5 py-5 sm:gap-7">
          <div className={`flex w-16 shrink-0 flex-col items-center rounded-sign pt-2 pb-2.5 sm:w-20 ${dark ? "bg-white/10 text-white" : "bg-night text-white"}`}>
            <span className="type-label text-xs text-sun">{formatMonthShort(e.startsAt)}</span>
            <span className="type-data text-4xl sm:text-5xl">{formatDayNumber(e.startsAt)}</span>
            <span className="type-label text-xs opacity-80">{formatWeekdayShort(e.startsAt)}</span>
          </div>
          <div className="min-w-0 pt-1">
            <p className={`type-label ${dark ? "text-sky" : "text-pine"}`}>{eventKindLabels[e.kind]}</p>
            <H className="type-headline mt-1 text-xl sm:text-2xl">
              <Link href={`/events/${e.slug}`} className="no-underline after:absolute after:inset-0 group-hover:underline">
                {e.title}
              </Link>
            </H>
            <p className={`mt-1 ${dark ? "text-white/80" : "text-slate"}`}>
              {eventWhen(e)}
              {e.location ? <span>, {e.location}</span> : null}
            </p>
            <p className={`mt-2 measure ${dark ? "text-white/85" : ""}`}>{e.summary}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
