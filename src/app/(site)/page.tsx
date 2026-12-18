import Image from "next/image";
import Link from "next/link";
import { EventList } from "@/components/site/event-list";
import { JsonLd } from "@/components/site/page-parts";
import { Forecast } from "@/components/site/forecast";
import { SnowStake } from "@/components/site/snow-stake";
import { dayTickets, ONLINE_SAVINGS } from "@/content/prices";
import { photos } from "@/content/photos";
import { storeLinks } from "@/content/store";
import { telHref } from "@/lib/contact-links";
import { getConditions } from "@/lib/conditions";
import { mountainStatusLabels } from "@/lib/conditions-schema";
import { getUpcomingEvents } from "@/lib/events";
import { getLatestPosts } from "@/lib/posts";
import { getBusiness, getOperations } from "@/lib/settings";
import { formatDateMedium, formatDateTime } from "@/lib/time";
import { getMountainWeather } from "@/lib/weather";

export default async function HomePage() {
  const [conditions, ops, events, posts, weather, business] = await Promise.all([
    getConditions(),
    getOperations(),
    getUpcomingEvents(3),
    getLatestPosts(3),
    getMountainWeather(),
    getBusiness(),
  ]);
  const { report, counts } = conditions;
  const powderDay = !!report && report.newSnow24h >= ops.powderDayInches;
  const nightTicket = dayTickets.find((t) => t.heading === "Night")?.rows[0];
  const fullDayAdult = dayTickets.find((t) => t.heading === "Full day")?.rows[0]?.online;

  return (
    <>
      <JsonLd data={resortJsonLd(business)} />
      {/* ───────── Hero: the mountain, and today's snow on the stake ───────── */}
      <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-night text-white">
        <Image
          src={photos.heroAerial.src}
          alt=""
          fill
          preload
          sizes="100vw"
          placeholder="blur"
          className="-z-20 object-cover object-[60%_40%] opacity-90"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-night via-night/85 to-night/20 max-lg:bg-gradient-to-b max-lg:from-night/70 max-lg:via-night/80 max-lg:to-night" />

        <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-12 pb-14 sm:px-6 sm:pt-16 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-end lg:gap-14 lg:pt-24 lg:pb-20">
          <div>
            {report ? (
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 py-1.5 pr-3.5 pl-2.5 ring-1 ring-white/20">
                <span
                  aria-hidden="true"
                  className={`size-2.5 rounded-full ${report.mountainStatus === "open" ? "bg-[#8fd16a]" : report.mountainStatus === "delayed" ? "bg-sun" : "bg-white/50"}`}
                />
                <span className="type-label text-[0.95rem]">{mountainStatusLabels[report.mountainStatus]}</span>
              </p>
            ) : null}
            <h1 id="hero-title" className="type-display mt-5 text-[clamp(3rem,10vw,7.25rem)]">
              {powderDay && report ? (
                <>
                  {report.newSnow24h} {report.newSnow24h === 1 ? "inch" : "inches"} of new snow.
                  <span className="block text-sun">Powder day.</span>
                </>
              ) : (
                <>
                  Winter&apos;s better
                  <span className="block">up here.</span>
                </>
              )}
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg text-white/90 sm:text-xl">
              Big snow at 8,762 feet in the Albion Mountains of southern Idaho, with night skiing under the lights. Family owned and run.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={storeLinks.tickets} className="btn btn-sun px-6 text-lg">
                Buy tickets
              </a>
              <Link href="/conditions" className="btn btn-ghost px-6 text-lg text-white">
                Full snow report
              </Link>
            </div>
          </div>

          {/* Today on the mountain */}
          {report ? (
            <div className="rounded-[1.25rem] bg-night-deep/80 p-5 ring-1 ring-white/15 backdrop-blur-sm sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className="type-headline text-2xl">Today&apos;s snow</h2>
                <p className="text-sm text-white/70">
                  <span className="sr-only">Reported </span>
                  {formatDateTime(report.reportedAt)}
                </p>
              </div>
              <div className="mt-4 grid grid-cols-[8rem_1fr] gap-5 sm:grid-cols-[9.5rem_1fr]">
                <SnowStake base={report.baseDepth} newSnow={report.newSnow24h} className="h-72 w-full sm:h-80" />
                <dl className="grid grid-cols-2 content-start gap-x-3 gap-y-4">
                  <div className="col-span-2">
                    <dt className="type-label text-white/70">New in 24 hours</dt>
                    <dd className={`type-data mt-1 text-5xl ${powderDay ? "text-sun" : ""}`}>{report.newSnow24h}&#8243;</dd>
                  </div>
                    <div>
                      <dt className="type-label text-white/70">48 hours</dt>
                      <dd className="type-data mt-1 text-3xl">{report.newSnow48h}&#8243;</dd>
                    </div>
                    <div>
                      <dt className="type-label text-white/70">Season</dt>
                      <dd className="type-data mt-1 text-3xl">{report.seasonTotal}&#8243;</dd>
                    </div>
                  <div className="border-t border-white/15 pt-4">
                      <dt className="type-label text-white/70">Lifts open</dt>
                      <dd className="type-data mt-1 text-3xl">
                        {counts.liftsOpen}
                        <span className="text-xl text-white/60">/{counts.lifts}</span>
                      </dd>
                    </div>
                    <div className="border-t border-white/15 pt-4">
                      <dt className="type-label text-white/70">Runs open</dt>
                      <dd className="type-data mt-1 text-3xl">
                        {counts.trailsOpen}
                        <span className="text-xl text-white/60">/{counts.trails}</span>
                      </dd>
                    </div>
                </dl>
              </div>
              {weather && weather.snowNext72h > 0 ? (
                <p className="mt-5 rounded-sign bg-white/8 px-3.5 py-2.5 text-[0.95rem]">
                  <strong className="text-sun">{weather.snowNext72h}&#8243; more</strong> in the forecast over the next three days.
                </p>
              ) : null}
            </div>
          ) : (
            <div className="rounded-[1.25rem] bg-night-deep/80 p-6 ring-1 ring-white/15">
              <h2 className="type-headline text-2xl">Snow report</h2>
              <p className="mt-2 text-white/85">
                The first snow report of the season is coming soon. For the latest, call{" "}
                <a href={telHref(business.snowPhone || business.phone)} className="font-semibold whitespace-nowrap text-white underline">
                  {business.snowPhone || business.phone}
                </a>
                .
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ───────── This week: events and the forecast ───────── */}
      <section aria-labelledby="week-title" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-20">
          <div>
            <div className="flex items-end justify-between gap-4">
              <h2 id="week-title" className="type-display text-[clamp(2.25rem,5vw,3.5rem)] text-night">
                Coming up
              </h2>
              <Link href="/events" className="type-label mb-1 shrink-0 text-base text-night underline">
                All events
              </Link>
            </div>
            {events.length ? (
              <div className="mt-6">
                <EventList events={events} />
              </div>
            ) : (
              <p className="mt-6 text-slate">New events are posted here as soon as they&apos;re set. Check back soon.</p>
            )}
          </div>
          <div>
            <h2 className="type-display text-[clamp(2.25rem,5vw,3.5rem)] text-night">Mountain forecast</h2>
            <div className="mt-6">
              <Forecast weather={weather} days={5} layout="list" />
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Day and night: the two halves of the logo ───────── */}
      <section aria-label="Day and night skiing" className="grid lg:grid-cols-2">
        <div className="relative isolate flex min-h-[26rem] items-end overflow-hidden bg-sky p-6 sm:p-10 lg:min-h-[34rem]">
          <Image src={photos.blueSkyTrees.src} alt={photos.blueSkyTrees.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" placeholder="blur" className="-z-10 object-cover" />
          <div className="max-w-md rounded-[1rem] bg-snow/95 p-6 text-ink shadow-lift">
            <h2 className="type-display text-4xl text-pine-deep sm:text-5xl">Days</h2>
            <p className="type-headline mt-3 text-xl">{ops.dayHours}</p>
            <p className="mt-2">
              A full day is {fullDayAdult} online for ages 13 and up, and kids 6 and under ski free when you buy ahead. Season passes have no blackout dates.
            </p>
            <Link href="/tickets" className="mt-4 inline-block font-semibold text-night underline">
              Day ticket prices
            </Link>
          </div>
        </div>
        <div className="relative isolate flex min-h-[26rem] items-end overflow-hidden bg-night p-6 text-white sm:p-10 lg:min-h-[34rem]">
          <Image src={photos.nightLodge.src} alt={photos.nightLodge.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" placeholder="blur" className="-z-10 object-cover opacity-80" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/50 to-transparent" />
          <div className="max-w-md">
            <h2 className="type-display text-4xl text-sun sm:text-5xl">Nights</h2>
            {ops.nightHours ? <p className="type-headline mt-3 text-xl">{ops.nightHours}</p> : null}
            <p className="mt-2 text-white/90">
              Pomerelle has run night skiing since 1976. EZ Rider and the Magic Carpet run under the lights
              {nightTicket?.online ? <>, and a night ticket is {nightTicket.online} when you buy online.</> : "."}
            </p>
            {ops.scheduleNote ? <p className="mt-3 font-semibold text-sun">{ops.scheduleNote}</p> : null}
          </div>
        </div>
      </section>

      {/* ───────── First time? A real sequence, so it's numbered ───────── */}
      <section aria-labelledby="first-title" className="bg-frost">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-20 lg:py-24">
          <div className="relative">
            <Image
              src={photos.kidLesson.src}
              alt={photos.kidLesson.alt}
              sizes="(min-width: 1024px) 40vw, 100vw"
              placeholder="blur"
              className="aspect-[4/5] w-full rounded-[1.25rem] object-cover sm:aspect-[5/4] lg:aspect-[4/5]"
            />
          </div>
          <div>
            <h2 id="first-title" className="type-display text-[clamp(2.25rem,5vw,3.75rem)] text-night">
              Skip the ticket window
            </h2>
            <p className="mt-4 max-w-xl text-lg">
              Every skier and rider uses a reusable Pomerelle card ($5, bought once). Set it up before you leave home and go straight to the lift.
            </p>
            <ol className="mt-8 space-y-5">
              {[
                {
                  title: "Make an account",
                  body: "Create one account for the family at our online store. Add each kid as a guest when you check out.",
                  href: storeLinks.register,
                  link: "Create an account",
                },
                {
                  title: "Buy online and save",
                  body: `Day tickets are ${ONLINE_SAVINGS} less online than at the window. Add lessons, rentals, and a card for anyone who needs one.`,
                  href: storeLinks.tickets,
                  link: "Buy tickets",
                },
                {
                  title: "Pick up your card",
                  body: "Grab your card at the ticket office on your first visit. After that, reload it online and head straight to the lift.",
                },
              ].map((step, i) => (
                <li key={step.title} className="flex gap-4">
                  <span aria-hidden="true" className="type-data flex size-11 shrink-0 items-center justify-center rounded-full bg-sun text-2xl text-ink">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="type-headline text-xl text-night">{step.title}</h3>
                    <p className="mt-1">{step.body}</p>
                    {step.href ? (
                      <a href={step.href} className="mt-1 inline-block font-semibold text-night underline">
                        {step.link}
                      </a>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-8 border-t border-line pt-6">
              Never skied before? Group lessons leave at 10:30 am and 1:30 pm every day, and kids 6 and under learn fastest one on one.{" "}
              <Link href="/lessons" className="font-semibold text-night underline">
                See lessons
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* ───────── The mountain ───────── */}
      <section aria-labelledby="mountain-title" className="relative isolate overflow-hidden bg-night text-white">
        <Image src={photos.snowGhosts.src} alt="" fill sizes="100vw" placeholder="blur" className="-z-20 object-cover object-top opacity-60" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-night via-night/85 to-night/30" />
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <h2 id="mountain-title" className="type-display max-w-4xl text-[clamp(2.5rem,6vw,4.75rem)]">
            Some of the deepest snow in southern Idaho.
          </h2>
          <p className="mt-6 max-w-2xl text-lg text-white/90 sm:text-xl">
            The summit sits at 8,762 feet, with 1,002 feet of vertical below it and an average of 500 inches of snow a year. Two triple chairs, a Magic
            Carpet, and a lodge with a grill out on the deck.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/the-mountain" className="btn btn-sun">
              About the mountain
            </Link>
            <Link href="/trail-map" className="btn btn-ghost text-white">
              Trail map
            </Link>
          </div>
        </div>
      </section>

      {/* ───────── News ───────── */}
      {posts.length ? (
        <section aria-labelledby="news-title" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="flex items-end justify-between gap-4">
            <h2 id="news-title" className="type-display text-[clamp(2.25rem,5vw,3.5rem)] text-night">
              Mountain news
            </h2>
            <Link href="/news" className="type-label mb-1 shrink-0 text-base text-night underline">
              All news
            </Link>
          </div>
          <ul className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-3">
            {posts.map((p) => (
              <li key={p.id} className="group relative border-t-4 border-night pt-4">
                <p className="type-label text-slate">
                  <time dateTime={p.publishAt.toISOString()}>{formatDateMedium(p.publishAt)}</time>
                </p>
                <h3 className="type-headline mt-2 text-xl text-night">
                  <Link href={`/news/${p.slug}`} className="no-underline after:absolute after:inset-0 group-hover:underline">
                    {p.title}
                  </Link>
                </h3>
                <p className="mt-2">{p.excerpt}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Tells search engines what Pomerelle is and how to reach it. Built from the admin's business settings. */
function resortJsonLd(b: Awaited<ReturnType<typeof getBusiness>>) {
  return {
    "@context": "https://schema.org",
    "@type": "SkiResort",
    name: b.name,
    url: siteUrl,
    logo: `${siteUrl}/logo-mark-512.png`,
    image: `${siteUrl}/opengraph-image.jpg`,
    description: "A family-owned ski and snowboard mountain in the Albion Mountains of southern Idaho, with night skiing under the lights.",
    telephone: b.phone,
    email: b.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: b.street,
      addressLocality: b.city,
      addressRegion: b.region,
      postalCode: b.postalCode,
      addressCountry: "US",
    },
    sameAs: [b.facebookUrl, b.instagramUrl].filter(Boolean),
  };
}
