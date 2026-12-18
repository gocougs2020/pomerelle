import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero, Section } from "@/components/site/page-parts";
import { photos } from "@/content/photos";

export const metadata: Metadata = {
  title: "Trail map",
  description:
    "The Pomerelle trail map: 32 trails, three terrain parks, two triple chairs, and a Magic Carpet below an 8,762-foot summit. Seven trails are lit for night skiing.",
  alternates: { canonical: "/trail-map" },
};

/** The original 3300 by 2550 file, so people can zoom in on a phone. */
const fullSizeMap = photos.trailMap.src.src;

const stats = [
  { label: "Summit", value: "8,762 ft" },
  { label: "Vertical drop", value: "1,002 ft" },
  { label: "Trails", value: "32" },
  { label: "Terrain parks", value: "3" },
  { label: "Lifts", value: "3" },
  { label: "Trails lit at night", value: "7" },
];

const lifts = [
  { name: "Triple 88", type: "Triple chair", night: "No" },
  { name: "EZ Rider", type: "Triple chair", night: "Yes" },
  { name: "Magic Carpet", type: "Conveyor", night: "Yes" },
];

export default function TrailMapPage() {
  return (
    <>
      <PageHero
        path="/trail-map"
        title="Trail map"
        photo={photos.corduroy}
        intro={<p>Two triple chairs, a Magic Carpet, and 32 trails below an 8,762-foot summit. Open the full-size map to zoom in on any run.</p>}
        actions={
          <>
            <a href={fullSizeMap} className="btn btn-sun px-6 text-lg">
              Open the full-size map
            </a>
            <Link href="/conditions" className="btn btn-ghost px-6 text-lg text-white">
              Today&apos;s lift and trail status
            </Link>
          </>
        }
      />

      <Section id="map" title="The map">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-10">
          <figure>
            <a href={fullSizeMap} className="block overflow-hidden rounded-sign bg-white ring-1 ring-line hover:ring-night">
              <Image src={photos.trailMap.src} alt={photos.trailMap.alt} sizes="(min-width: 1280px) 940px, (min-width: 1024px) calc(100vw - 21rem), 100vw" placeholder="blur" className="h-auto w-full" />
            </a>
            <figcaption className="mt-3 text-slate">
              Tap the map to open the full-size image, then pinch or zoom to read trail names.{" "}
              <a href={fullSizeMap} className="font-semibold text-night underline">
                Open the full-size trail map
              </a>
            </figcaption>
          </figure>

          <div>
            <h3 className="type-headline text-2xl text-night">Mountain stats</h3>
            <dl className="mt-4 divide-y divide-line border-y border-line">
              {stats.map((s) => (
                <div key={s.label} className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-ink">{s.label}</dt>
                  <dd className="type-data text-3xl text-night">{s.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-ink">
              Pomerelle averages 500 inches of snow a year.{" "}
              <Link href="/the-mountain" className="font-semibold text-night underline">
                About the mountain
              </Link>
            </p>
          </div>
        </div>
      </Section>

      <Section
        id="lifts"
        tone="frost"
        title="Lifts"
        intro={<p>All three lifts run during day skiing. At night, EZ Rider and the Magic Carpet serve the seven lit trails.</p>}
        aside={
          <Link href="/conditions" className="btn btn-night">
            See what&apos;s open today
          </Link>
        }
      >
        <div className="max-w-3xl overflow-hidden rounded-sign bg-white ring-1 ring-line">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Pomerelle lifts and which run at night</caption>
            <thead>
              <tr className="border-b border-line text-sm text-slate">
                <th scope="col" className="px-4 py-2.5 font-semibold sm:px-5">
                  Lift
                </th>
                <th scope="col" className="px-3 py-2.5 font-semibold">
                  Type
                </th>
                <th scope="col" className="py-2.5 pr-4 pl-3 text-right font-semibold sm:pr-5">
                  At night
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {lifts.map((l) => (
                <tr key={l.name}>
                  <th scope="row" className="px-4 py-3 sm:px-5">
                    <span className="type-headline text-lg whitespace-nowrap text-night sm:text-xl">{l.name}</span>
                  </th>
                  <td className="px-3 py-3 whitespace-nowrap text-ink">{l.type}</td>
                  <td className="py-3 pr-4 pl-3 text-right font-semibold text-ink sm:pr-5">{l.night}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="measure mt-6 text-lg">
          To see which lifts, trails, and parks are open today, check the{" "}
          <Link href="/conditions" className="font-semibold text-night underline">
            snow report
          </Link>
          . Park sizes and safety are on the{" "}
          <Link href="/terrain-parks" className="font-semibold text-night underline">
            terrain parks
          </Link>{" "}
          page.
        </p>
      </Section>
    </>
  );
}
