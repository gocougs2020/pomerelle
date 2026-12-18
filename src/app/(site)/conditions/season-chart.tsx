"use client";

import { useId, useState } from "react";

type Day = { date: string; inches: number; label: string };

const BAR = "#2a7ab8"; // validated: lightness band, chroma floor, 3:1 against white

/**
 * New snow per reported day this season, one column per day. Hover a column,
 * or focus the chart and use the arrow keys, to read a day. Every value is
 * also in the table below the chart.
 */
export function SeasonChart({ days, monthTicks }: { days: Day[]; monthTicks: { index: number; label: string }[] }) {
  const [active, setActive] = useState<number | null>(null);
  const tipId = useId();
  const max = Math.max(...days.map((d) => d.inches), 1);
  const top = max <= 6 ? 6 : max <= 12 ? 12 : Math.ceil(max / 6) * 6;
  const ticks = [0, top / 2, top];
  const biggest = days.reduce((best, d, i) => (d.inches > days[best].inches ? i : best), 0);
  const shown = active ?? null;

  function onKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const step = e.key === "ArrowRight" ? 1 : -1;
      setActive((i) => Math.min(days.length - 1, Math.max(0, (i ?? (step > 0 ? -1 : days.length)) + step)));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(days.length - 1);
    } else if (e.key === "Escape") {
      setActive(null);
    }
  }

  return (
    <div>
      <div className="relative">
        <div
          role="group"
          tabIndex={0}
          aria-label={`New snow by day this season. Biggest day: ${days[biggest].inches} inches on ${days[biggest].label}. Use the left and right arrow keys to read each day.`}
          aria-describedby={tipId}
          onKeyDown={onKey}
          onBlur={() => setActive(null)}
          onPointerLeave={() => setActive(null)}
          className="grid grid-cols-[2.25rem_1fr] rounded-sign px-1 pt-3 pb-1 outline-offset-2"
        >
          {/* Y axis */}
          <div aria-hidden="true" className="relative h-56 sm:h-64">
            {ticks.map((t) => (
              <span key={t} className="type-data absolute right-2 -translate-y-1/2 text-sm text-slate" style={{ top: `${100 - (t / top) * 100}%` }}>
                {t}&#8243;
              </span>
            ))}
          </div>
          <div>
            <div className="relative h-56 sm:h-64">
              {ticks.map((t) => (
                <div key={t} aria-hidden="true" className="absolute inset-x-0 border-t border-line" style={{ top: `${100 - (t / top) * 100}%` }} />
              ))}
              <div className="absolute inset-0 flex items-end gap-[2px]">
                {days.map((d, i) => (
                  <div
                    key={d.date}
                    onPointerEnter={() => setActive(i)}
                    className="flex h-full min-w-0 flex-1 cursor-default items-end justify-center"
                    aria-hidden="true"
                  >
                    <div
                      className="w-full max-w-6 rounded-t-[4px] transition-opacity"
                      style={{
                        height: d.inches > 0 ? `max(2px, ${(d.inches / top) * 100}%)` : 0,
                        background: BAR,
                        opacity: shown === null || shown === i ? 1 : 0.45,
                      }}
                    />
                  </div>
                ))}
              </div>
              {/* The biggest day gets its number on the cap. */}
              {days[biggest].inches > 0 && shown === null ? (
                <span
                  aria-hidden="true"
                  className="type-data pointer-events-none absolute -translate-x-1/2 -translate-y-full pb-1 text-sm text-ink"
                  style={{ left: `${((biggest + 0.5) / days.length) * 100}%`, bottom: `${(days[biggest].inches / top) * 100}%` }}
                >
                  {days[biggest].inches}&#8243;
                </span>
              ) : null}
            </div>
            {/* X axis: month starts */}
            <div aria-hidden="true" className="relative mt-2 h-5 border-t border-slate/40">
              {monthTicks.map((m) => (
                <span key={m.label} className="type-label absolute top-1 text-sm text-slate" style={{ left: `${(m.index / days.length) * 100}%` }}>
                  {m.label}
                </span>
              ))}
            </div>
          </div>
        </div>
        <p id={tipId} aria-live="polite" className="mt-4 min-h-7 text-ink">
          {shown !== null ? (
            <>
              <strong className="type-data text-xl">{days[shown].inches}&#8243;</strong> <span className="text-slate">new snow on {days[shown].label}</span>
            </>
          ) : (
            <span className="text-slate">Point at a day, or focus the chart and use the arrow keys, to see its snowfall.</span>
          )}
        </p>
      </div>

      <details className="mt-4">
        <summary className="cursor-pointer font-semibold text-night underline">Show snowfall as a table</summary>
        <div role="region" aria-label="Snowfall by day" tabIndex={0} className="mt-3 max-h-80 max-w-md overflow-y-auto rounded-sign ring-1 ring-line">
          <table className="w-full text-left">
            <caption className="sr-only">New snow by day this season</caption>
            <thead className="sticky top-0 bg-frost text-sm text-slate">
              <tr>
                <th scope="col" className="px-4 py-2 font-semibold">
                  Day
                </th>
                <th scope="col" className="px-4 py-2 text-right font-semibold">
                  New snow
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line bg-white">
              {days
                .slice()
                .reverse()
                .map((d) => (
                  <tr key={d.date}>
                    <th scope="row" className="px-4 py-2 font-normal">
                      {d.label}
                    </th>
                    <td className="type-data px-4 py-2 text-right text-lg">{d.inches}&#8243;</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
