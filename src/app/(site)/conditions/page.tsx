import type { Metadata } from "next";
import Link from "next/link";
import { Forecast } from "@/components/site/forecast";
import { Note, PageHero, Section } from "@/components/site/page-parts";
import { SnowStake } from "@/components/site/snow-stake";
import { getConditions, type Lift, type Trail } from "@/lib/conditions";
import { difficultyLabels, liftStatusLabels, mountainStatusLabels, surfaceLabels } from "@/lib/conditions-schema";
import { telHref } from "@/lib/contact-links";
import { getBusiness, getOperations } from "@/lib/settings";
import { formatDateMedium, formatDateTime } from "@/lib/time";
import { getMountainWeather } from "@/lib/weather";
import { SeasonChart } from "./season-chart";

export const metadata: Metadata = {
  title: "Snow report and weather",
  description:
    "Today's snow report from Pomerelle: new snow, base depth, season total, lifts and runs open, grooming, road conditions, and the National Weather Service forecast for the upper mountain.",
  alternates: { canonical: "/conditions" },
};

/** A calendar day ("2026-12-15") as a readable date, without time-zone drift. */
const dayLabel = (date: string) => formatDateMedium(new Date(`${date}T12:00:00Z`));
const monthLabel = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

export default async function ConditionsPage() {
  const [conditions, weather, business, ops] = await Promise.all([getConditions(), getMountainWeather(), getBusiness(), getOperations()]);
  const { report, lifts, trails, lastSnowfalls, season, counts } = conditions;
  const runs = trails.filter((t) => t.kind === "trail");
  const parks = trails.filter((t) => t.kind === "park");
  const powderDay = !!report && report.newSnow24h >= ops.powderDayInches;

  const chartDays = season.map((d) => ({ ...d, label: dayLabel(d.date) }));
  const monthTicks = season.flatMap((d, i) =>
    i === 0 || d.date.slice(5, 7) !== season[i - 1].date.slice(5, 7) ? [{ index: i, label: monthLabel.format(new Date(`${d.date}T12:00:00Z`)) }] : [],
  );

  return (
    <>
      <PageHero
        path="/conditions"
        title="Snow report"
        intro={
          report ? (
            <p>
              Updated {formatDateTime(report.reportedAt)}. For the recorded report, call {business.snowPhone ? "the snow line" : "us"} at{" "}
              <a href={telHref(business.snowPhone || business.phone)} className="font-semibold whitespace-nowrap text-white underline">
                {business.snowPhone || business.phone}
              </a>
              .
            </p>
          ) : (
            <p>
              The first report of the season will be posted here. Until then, call {business.snowPhone ? "the snow line" : "us"} at{" "}
              <a href={telHref(business.snowPhone || business.phone)} className="font-semibold whitespace-nowrap text-white underline">
                {business.snowPhone || business.phone}
              </a>
              .
            </p>
          )
        }
      >
        {report ? (
          <div className="mt-10 grid gap-8 rounded-[1.25rem] bg-night-deep/80 p-5 ring-1 ring-white/15 backdrop-blur-sm sm:p-8 lg:grid-cols-[11rem_1fr] lg:gap-12">
            <SnowStake base={report.baseDepth} newSnow={report.newSnow24h} id="report-stake" className="mx-auto h-72 w-40 sm:h-80 lg:h-96 lg:w-full" />
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 py-1.5 pr-3.5 pl-2.5 ring-1 ring-white/20">
                <span
                  aria-hidden="true"
                  className={`size-2.5 rounded-full ${report.mountainStatus === "open" ? "bg-[#8fd16a]" : report.mountainStatus === "delayed" ? "bg-sun" : "bg-white/50"}`}
                />
                <span className="type-label text-[0.95rem]">{mountainStatusLabels[report.mountainStatus]}</span>
              </p>
              {report.statusNote ? <p className="mt-3 text-lg text-white/90">{report.statusNote}</p> : null}

              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3">
                <Reading label="New in 24 hours" value={report.newSnow24h} big highlight={powderDay} />
                <Reading label="48 hours" value={report.newSnow48h} big />
                {report.newSnowSinceClose !== null ? <Reading label="Since lifts closed" value={report.newSnowSinceClose} big /> : null}
                <Reading label="Base depth" value={report.baseDepth} />
                <Reading label="Season total" value={report.seasonTotal} />
              </dl>

              <dl className="mt-8 grid gap-x-8 gap-y-4 border-t border-white/15 pt-6 sm:grid-cols-2">
                {report.surface ? <Detail label="Surface" value={surfaceLabels[report.surface]} /> : null}
                {report.summitTempF !== null || report.baseTempF !== null ? (
                  <Detail
                    label="Temperature"
                    value={[report.summitTempF !== null ? `${report.summitTempF}° at the summit` : null, report.baseTempF !== null ? `${report.baseTempF}° at the base` : null]
                      .filter(Boolean)
                      .join(", ")}
                  />
                ) : null}
                {report.groomersChoice ? <Detail label="Groomer's choice" value={report.groomersChoice} /> : null}
                <Detail
                  label="Open now"
                  value={`${counts.liftsOpen} of ${counts.lifts} lifts, ${counts.trailsOpen} of ${counts.trails} runs${counts.parks ? `, ${counts.parksOpen} of ${counts.parks} parks` : ""}`}
                />
              </dl>
              {report.comments ? <p className="mt-6 max-w-2xl border-l-4 border-sun pl-4 text-lg text-white/90">{report.comments}</p> : null}
            </div>
          </div>
        ) : null}
      </PageHero>

      <Section id="forecast" title="Mountain forecast">
        {weather && weather.snowNext72h > 0 ? (
          <p className="mb-6 text-lg">
            <strong className="type-data text-2xl text-pine-deep">{weather.snowNext72h}&#8243;</strong> of new snow in the forecast over the next three days.
          </p>
        ) : null}
        <Forecast weather={weather} days={7} />
      </Section>

      <Section
        id="season"
        tone="frost"
        title="This season's snowfall"
        intro={report ? <p>{report.seasonTotal} inches have fallen so far this season. Each column is one day&apos;s new snow, from the daily report.</p> : null}
      >
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-14">
          <div className="rounded-sign bg-white p-4 ring-1 ring-line sm:p-6">
            {chartDays.length >= 7 ? (
              <SeasonChart days={chartDays} monthTicks={monthTicks} />
            ) : (
              <p className="text-slate">The season chart fills in once there&apos;s a week of daily reports.</p>
            )}
          </div>
          <div>
            <h3 className="type-headline text-xl text-night">Last three snowfalls</h3>
            {lastSnowfalls.length ? (
              <ol className="mt-4 divide-y divide-line">
                {lastSnowfalls.map((d) => (
                  <li key={d.date} className="flex items-baseline justify-between gap-4 py-3">
                    <span>{dayLabel(d.date)}</span>
                    <span className="type-data text-2xl text-night">{d.inches}&#8243;</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-slate">No new snow reported yet this season.</p>
            )}
          </div>
        </div>
      </Section>

      <Section
        id="lifts-and-runs"
        title="Lifts and runs"
        aside={
          <Link href="/trail-map" className="type-label mb-1 text-base text-night underline">
            Trail map
          </Link>
        }
      >
        {lifts.length ? <LiftTable lifts={lifts} /> : <p className="text-slate">Lift status will be posted here.</p>}

        {runs.length ? (
          <>
            <h3 className="type-headline mt-12 text-2xl text-night">
              Runs <span className="type-data text-xl text-slate">{counts.trailsOpen} of {counts.trails} open, {counts.groomed} groomed</span>
            </h3>
            <TrailTable trails={runs} caption="Runs" />
          </>
        ) : null}

        {parks.length ? (
          <>
            <h3 className="type-headline mt-12 text-2xl text-night">
              Terrain parks <span className="type-data text-xl text-slate">{counts.parksOpen} of {counts.parks} open</span>
            </h3>
            <TrailTable trails={parks} caption="Terrain parks" />
            <p className="mt-4">
              <Link href="/terrain-parks" className="font-semibold text-night underline">
                About the terrain parks
              </Link>
            </p>
          </>
        ) : null}
      </Section>

      <Section id="road" tone="frost" title="Road and parking">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="measure space-y-4 text-lg">
            {report?.roadConditions ? <p>{report.roadConditions}</p> : null}
            <p>
              Snow tires, traction devices, or four-wheel drive are always advised. Weather high on the mountain can be very different from the valley and changes
              constantly, so drive with care.
            </p>
          </div>
          <div className="space-y-4">
            <Note title="No parking on the road">
              <p>The Burley Highway District doesn&apos;t allow parking on the road at any time.</p>
            </Note>
            <Note title="Upper lot is ski in, ski out" tone="sky">
              <p>
                The upper parking lot has no services. <Link href="/plan-your-visit">Plan your visit</Link>
              </p>
            </Note>
          </div>
        </div>
      </Section>
    </>
  );
}

function Reading({ label, value, big, highlight }: { label: string; value: number; big?: boolean; highlight?: boolean }) {
  return (
    <div>
      <dt className="type-label text-white/75">{label}</dt>
      <dd className={`type-data mt-1 ${big ? "text-5xl sm:text-6xl" : "text-4xl"} ${highlight ? "text-sun" : ""}`}>{value}&#8243;</dd>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="type-label text-white/75">{label}</dt>
      <dd className="mt-0.5 text-lg">{value}</dd>
    </div>
  );
}

const statusStyle: Record<Lift["status"], string> = {
  open: "bg-pine text-white",
  hold: "bg-sun text-ink",
  scheduled: "bg-sky text-ink",
  closed: "bg-frost text-slate ring-1 ring-line",
};

function LiftTable({ lifts }: { lifts: Lift[] }) {
  return (
    <div role="region" aria-label="Lift status" tabIndex={0} className="overflow-x-auto rounded-sign bg-white ring-1 ring-line">
      <table className="w-full min-w-[34rem] text-left">
        <caption className="sr-only">Lift status</caption>
        <thead className="border-b border-line text-sm text-slate">
          <tr>
            <th scope="col" className="px-4 py-2.5 font-semibold sm:px-5">
              Lift
            </th>
            <th scope="col" className="px-3 py-2.5 font-semibold">
              Type
            </th>
            <th scope="col" className="px-3 py-2.5 font-semibold">
              Nights
            </th>
            <th scope="col" className="px-4 py-2.5 font-semibold sm:px-5">
              Status
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {lifts.map((l) => (
            <tr key={l.id}>
              <th scope="row" className="px-4 py-3.5 sm:px-5">
                <span className="type-headline text-lg text-night">{l.name}</span>
                {l.note ? <span className="block text-sm font-normal text-slate">{l.note}</span> : null}
              </th>
              <td className="px-3 py-3.5">{l.kind}</td>
              <td className="px-3 py-3.5">{l.runsAtNight ? "Runs at night" : "Days only"}</td>
              <td className="px-4 py-3.5 sm:px-5">
                <span className={`type-label inline-flex rounded-full px-3 py-1 text-sm ${statusStyle[l.status]}`}>{liftStatusLabels[l.status]}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TrailTable({ trails, caption }: { trails: Trail[]; caption: string }) {
  const showDifficulty = trails.some((t) => t.difficulty || t.parkSize);
  return (
    <ul aria-label={caption} className="mt-5 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
      {trails.map((t) => (
        <li key={t.id} className="flex items-baseline justify-between gap-3 border-b border-line py-2.5">
          <span className="min-w-0">
            <span className={`font-semibold ${t.isOpen ? "text-ink" : "text-slate"}`}>{t.name}</span>
            {showDifficulty && (t.difficulty || t.parkSize) ? (
              <span className="ml-2 text-sm text-slate">{t.difficulty ? difficultyLabels[t.difficulty] : t.parkSize}</span>
            ) : null}
            {t.isGroomed || t.litAtNight ? (
              <span className="block text-sm text-slate">{[t.isGroomed ? "Groomed" : null, t.litAtNight ? "Lit at night" : null].filter(Boolean).join(", ")}</span>
            ) : null}
          </span>
          <span className={`type-label shrink-0 text-sm ${t.isOpen ? "text-pine-deep" : "text-slate"}`}>
            {t.isOpen ? (
              <>
                <svg aria-hidden="true" viewBox="0 0 16 16" className="mr-1 inline size-3.5 align-[-2px]" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 8.5l3.2 3L13 4.5" />
                </svg>
                Open
              </>
            ) : (
              "Closed"
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
