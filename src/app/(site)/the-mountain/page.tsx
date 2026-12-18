import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero, Section } from "@/components/site/page-parts";
import { photos } from "@/content/photos";
import { dayTickets } from "@/content/prices";
import { getOperations } from "@/lib/settings";

export const metadata: Metadata = {
  title: "About the mountain",
  description:
    "Pomerelle averages 500 inches of snow a year. Summit 8,762 feet, 1,002 feet of vertical, two triple chairs, a Magic Carpet, and night skiing under the lights in southern Idaho's Albion Mountains.",
  alternates: { canonical: "/the-mountain" },
};

const stats = [
  { value: "8,762", unit: "ft", label: "Summit elevation", detail: "2,671 m above sea level" },
  { value: "1,002", unit: "ft", label: "Vertical drop", detail: "305 m from top to bottom" },
  { value: "32", label: "Trails", detail: "Plus three terrain parks" },
  { value: "3", label: "Lifts", detail: "Two triple chairs and a Magic Carpet" },
  { value: "7", label: "Trails lit at night", detail: "Served by EZ Rider and the Magic Carpet" },
];

export default async function TheMountainPage() {
  const ops = await getOperations();
  const nightTicket = dayTickets.find((t) => t.heading === "Night")?.rows[0];

  return (
    <>
      <PageHero
        path="/the-mountain"
        title={
          <>
            When snow falls,
            <span className="block">we&apos;re here.</span>
          </>
        }
        photo={photos.powderSpray}
        photoPosition="70% 40%"
        intro={
          <p>
            Pomerelle is a family-owned mountain in the Albion Mountains of southern Idaho, and it&apos;s known for deep snow: an average of 500 inches a
            year, starting at a summit of 8,762 feet.
          </p>
        }
        actions={
          <>
            <Link href="/trail-map" className="btn btn-sun px-6 text-lg">
              See the trail map
            </Link>
            <Link href="/conditions" className="btn btn-ghost px-6 text-lg text-white">
              Today&apos;s snow report
            </Link>
          </>
        }
      />

      <Section id="stats" title="Mountain stats">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-8">
          <div className="relative isolate flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-[1.25rem] bg-night p-6 text-white sm:p-8 lg:min-h-full">
            <Image
              src={photos.snowGhosts.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              placeholder="blur"
              className="-z-20 object-cover object-top opacity-75"
            />
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/70 to-night/5" />
            <p className="type-data text-[clamp(5.5rem,20vw,10rem)] leading-[0.85]">
              500<span className="text-[0.5em] text-sun">&#8243;</span>
            </p>
            <p className="type-headline mt-3 text-2xl sm:text-3xl">of snow in an average year</p>
            <p className="mt-3 max-w-md text-white/90">
              Pomerelle is one of the earliest ski resorts to open for the season.
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[1.25rem] bg-line ring-1 ring-line">
            {stats.map((s, i) => (
              <div key={s.label} className={`bg-white p-4 sm:p-6 ${i === stats.length - 1 ? "col-span-2" : ""}`}>
                <dt className="type-headline text-base text-slate sm:text-lg">{s.label}</dt>
                <dd className="mt-2">
                  <span className="type-data text-5xl text-night sm:text-6xl">
                    {s.value}
                    {s.unit ? <span className="ml-1 text-2xl text-slate sm:text-3xl">{s.unit}</span> : null}
                  </span>
                  <span className="mt-2 block text-ink">{s.detail}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section id="lodge" tone="frost" title="The lodge">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
          <div className="measure space-y-8 text-lg">
            <p>A spacious lodge sits at the base of the mountain, with food and drinks inside.</p>
            <div>
              <h3 className="type-headline text-2xl text-night">Slope Side Grill</h3>
              <p className="mt-2">Out on the lodge deck, the Slope Side Grill serves hamburgers, hot dogs, and cold drinks.</p>
            </div>
            <div>
              <h3 className="type-headline text-2xl text-night">Downstairs</h3>
              <p className="mt-2">
                The lower level has restrooms, lockers, the accessory shop, and the{" "}
                <Link href="/rentals" className="font-semibold text-night underline">
                  rental shop
                </Link>
                .
              </p>
            </div>
          </div>
          <Image
            src={photos.slopeSideGrill.src}
            alt={photos.slopeSideGrill.alt}
            sizes="(min-width: 1024px) 24rem, 28rem"
            placeholder="blur"
            className="aspect-[4/5] w-full max-w-md rounded-[1.25rem] object-cover sm:aspect-[5/4] lg:aspect-square lg:max-w-sm lg:justify-self-end"
          />
        </div>
      </Section>

      <Section id="night-skiing" tone="night" title="Night skiing">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-center lg:gap-16">
          <Image
            src={photos.nightLodge.src}
            alt={photos.nightLodge.alt}
            sizes="(min-width: 1024px) 24rem, 28rem"
            placeholder="blur"
            className="aspect-[4/5] w-full max-w-md rounded-[1.25rem] object-cover sm:aspect-[5/4] lg:aspect-square lg:max-w-sm"
          />
          <div className="measure text-lg">
            {ops.nightHours ? <p className="type-headline text-3xl text-sun sm:text-4xl">{ops.nightHours}</p> : null}
            <p className="mt-5 text-white/90">
              Pomerelle added night skiing in 1976. When the sun goes down, EZ Rider and the Magic Carpet keep running, and seven trails stay lit. Triple 88
              runs days only.
            </p>
            {nightTicket?.online ? (
              <p className="mt-4 text-white/90">A night ticket is {nightTicket.online} when you buy online.</p>
            ) : null}
            {ops.scheduleNote ? <p className="mt-4 font-semibold text-sun">{ops.scheduleNote}</p> : null}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/tickets" className="btn btn-sun">
                Night ticket prices
              </Link>
            </div>
          </div>
        </div>
      </Section>

      <Section id="explore" title="Explore the mountain">
        <div className="grid gap-6 md:grid-cols-2">
          <Link href="/trail-map" className="group block rounded-sign bg-white p-6 no-underline ring-1 ring-line hover:ring-night">
            <p className="type-headline text-2xl text-night group-hover:underline">Trail map</p>
            <p className="mt-2 text-ink">Every run, lift, and park on one map, with the full-size file to zoom in on.</p>
          </Link>
          <Link href="/terrain-parks" className="group block rounded-sign bg-white p-6 no-underline ring-1 ring-line hover:ring-night">
            <p className="type-headline text-2xl text-night group-hover:underline">Terrain parks</p>
            <p className="mt-2 text-ink">Three parks, from a rail garden to the big jumps on Colt 45.</p>
          </Link>
        </div>
        <p className="mt-6 text-lg">
          Directions, hours, and what to do before you leave home are on{" "}
          <Link href="/plan-your-visit" className="font-semibold text-night underline">
            Plan your visit
          </Link>
          .
        </p>
      </Section>
    </>
  );
}
