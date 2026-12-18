import type { Metadata } from "next";
import Link from "next/link";
import { Note, PageHero, PriceTable, Section } from "@/components/site/page-parts";
import { photos } from "@/content/photos";
import { rentals, RFID_CARD } from "@/content/prices";
import { storeLinks } from "@/content/store";

const gear = rentals.filter((r) => r.heading !== "Tune, wax, and repair");
const tuning = rentals.find((r) => r.heading === "Tune, wax, and repair");
const skiPackage = rentals[0]?.rows[0]?.price;

export const metadata: Metadata = {
  title: "Rentals",
  description: `Ski and snowboard rentals in the lower level of the Pomerelle lodge. Packages with boots and a helmet${skiPackage ? ` from ${skiPackage}` : ""}, snowshoes, and tune, wax, and repair. Reserve online.`,
  alternates: { canonical: "/rentals" },
};

export default function RentalsPage() {
  return (
    <>
      <PageHero
        path="/rentals"
        title="Rentals"
        photo={photos.snowGhosts}
        photoPosition="center 30%"
        intro={
          <p>
            Skis, snowboards, snowshoes, and helmets, in the lower level of the lodge. Our staff will make sure you&apos;re fitted properly and comfortably.
          </p>
        }
        actions={
          <>
            <a href={storeLinks.rentals} className="btn btn-sun px-6 text-lg">
              Reserve rentals online
            </a>
            <Link href="/lessons" className="btn btn-ghost px-6 text-lg text-white">
              Add a lesson
            </Link>
          </>
        }
      />

      <Section
        id="prices"
        title="Rental prices"
        intro={<p>Packages include boots and a helmet. Renting with a group lesson saves $15.</p>}
        aside={
          <a href={storeLinks.rentals} className="btn btn-night">
            Reserve your gear
          </a>
        }
      >
        <div className="grid gap-6 md:grid-cols-2 lg:items-start">
          {gear.map((g) => (
            <PriceTable key={g.heading} caption={g.heading} rows={g.rows} />
          ))}
        </div>
        <p className="mt-4 text-sm text-slate">Tax not included.</p>
        <div className="mt-8 max-w-3xl">
          <Note title="Bring your Pomerelle card">
            <p>
              You need your Pomerelle card to check out rental equipment. If you don&apos;t have one yet, stop at the ticket office first. The card is{" "}
              {RFID_CARD}, a one-time purchase. <Link href="/tickets">About the Pomerelle card</Link>
            </p>
          </Note>
        </div>
      </Section>

      <Section id="tuning" tone="frost" title="Tune, wax, and repair">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-14">
          {tuning ? <PriceTable caption="Tuning prices" rows={tuning.rows} /> : null}
          <div className="measure text-lg">
            <p>Base repair, edge sharpening, and snowboard binding repair are also available. Ask at the rental shop.</p>
          </div>
        </div>
      </Section>

      <Section id="lock-up" title="Lock up your gear">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="measure text-lg">
            <p>
              Thieves look for skis, boards, boot bags, and personal belongings. Lockers are available in the lodge, and the accessory shop sells locks.
              Don&apos;t take a chance.
            </p>
          </div>
          <div className="measure text-lg">
            <h3 className="type-headline text-2xl text-night">Accessory shop</h3>
            <p className="mt-2">Stop by the accessory shop in the lodge for a full line of accessories and Pomerelle gear.</p>
          </div>
        </div>
      </Section>
    </>
  );
}
