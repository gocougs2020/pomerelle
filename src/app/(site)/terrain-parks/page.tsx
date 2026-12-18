import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Note, PageHero, Section } from "@/components/site/page-parts";
import { photos } from "@/content/photos";

export const metadata: Metadata = {
  title: "Terrain parks",
  description: "Three terrain parks at Pomerelle: the Pomerail Garden (small), Buttermilk Park (medium), and Colt 45 (large). Know the park smart rules before you drop in.",
  alternates: { canonical: "/terrain-parks" },
};

const parks = [
  { size: "S", sizeName: "Small", name: "Pomerail Garden", about: "A rail garden with a variety of rails and boxes." },
  { size: "M", sizeName: "Medium", name: "Buttermilk Park", about: null },
  { size: "L", sizeName: "Large", name: "Colt 45", about: "Home of the big jumps." },
];

const parkSmart = [
  { letter: "S", words: "Start small" },
  { letter: "M", words: "Make a plan" },
  { letter: "A", words: "Always look" },
  { letter: "R", words: "Respect" },
  { letter: "T", words: "Take it easy" },
];

export default function TerrainParksPage() {
  return (
    <>
      <PageHero
        path="/terrain-parks"
        title="Terrain parks"
        photo={photos.terrainParkBoard}
        photoPosition="70% 40%"
        intro={<p>Three parks, sized small, medium, and large, from the rails and boxes in the Pomerail Garden to the big jumps on Colt 45.</p>}
        actions={
          <>
            <Link href="/conditions" className="btn btn-sun px-6 text-lg">
              See which parks are open
            </Link>
            <Link href="/trail-map" className="btn btn-ghost px-6 text-lg text-white">
              Trail map
            </Link>
          </>
        }
      />

      <Section
        id="parks"
        title="The parks"
        intro={<p>Park features are marked by size: S, M, L, and XL. Start in a smaller park and work your way up.</p>}
      >
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start lg:gap-14">
          <ul className="divide-y divide-line border-y border-line">
            {parks.map((p) => (
              <li key={p.name} className="flex items-center gap-5 py-5">
                <span
                  aria-hidden="true"
                  className="type-data flex size-16 shrink-0 items-center justify-center rounded-sign bg-night text-4xl text-white"
                >
                  {p.size}
                </span>
                <div>
                  <h3 className="type-headline text-2xl text-night">{p.name}</h3>
                  <p className="mt-1 text-ink">
                    <span className="font-semibold">{p.sizeName}.</span>
                    {p.about ? <> {p.about}</> : null}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <Image
            src={photos.terrainParkRail.src}
            alt={photos.terrainParkRail.alt}
            sizes="(min-width: 1024px) 40vw, 100vw"
            placeholder="blur"
            className="aspect-[3/2] w-full rounded-[1.25rem] object-cover"
          />
        </div>
      </Section>

      <Section id="park-smart" tone="frost" title="Park smart">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
          <div>
            <Note title="Freestyle terrain">
              <p>Stop. Read this. Freestyle skills required. Be safe.</p>
            </Note>
            <p className="measure mt-6 text-lg">
              Keep these SMART rules in mind on every run through the park.
            </p>
          </div>
          <ul className="overflow-hidden rounded-sign bg-white ring-1 ring-line">
            {parkSmart.map((r) => (
              <li key={r.letter} className="flex items-center gap-4 border-b border-line px-4 py-3 last:border-b-0 sm:px-5">
                <span aria-hidden="true" className="type-data w-8 shrink-0 text-4xl text-pine-deep">
                  {r.letter}
                </span>
                <span className="type-headline text-xl text-night">{r.words}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </>
  );
}
