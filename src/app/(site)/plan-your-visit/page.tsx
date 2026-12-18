import type { Metadata } from "next";
import Link from "next/link";
import { Note, PageHero, Section } from "@/components/site/page-parts";
import { photos } from "@/content/photos";
import { ONLINE_SAVINGS, RFID_CARD } from "@/content/prices";
import { storeLinks } from "@/content/store";
import { directionsHref, telHref } from "@/lib/contact-links";
import { getBusiness, getOperations } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Plan your visit",
  description:
    "Directions, road and parking rules, hours, and what to do before you leave home for Pomerelle Mountain Resort on Howell Canyon Road, Albion, ID 83311.",
  alternates: { canonical: "/plan-your-visit" },
};

const linkClass = "font-semibold text-night underline";

export default async function PlanYourVisitPage() {
  const [biz, ops] = await Promise.all([getBusiness(), getOperations()]);
  const directions = directionsHref(biz.street, biz.city, biz.region, biz.postalCode);

  return (
    <>
      <PageHero
        path="/plan-your-visit"
        title="Plan your visit"
        photo={photos.frostedTrees}
        intro={
          <p>
            Pomerelle is up Howell Canyon Road in the Albion Mountains of southern Idaho. Set up your tickets before you leave home and come ready for
            mountain roads.
          </p>
        }
        actions={
          <>
            <a href={directions} className="btn btn-sun px-6 text-lg">
              Get directions
            </a>
            <Link href="/conditions" className="btn btn-ghost px-6 text-lg text-white">
              Today&apos;s snow report
            </Link>
          </>
        }
      />

      <Section id="getting-here" title="Getting here">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16">
          <div>
            <h3 className="type-headline text-2xl text-night">Address</h3>
            <address className="mt-3 text-xl not-italic">
              {biz.name}
              <br />
              {biz.street}
              <br />
              {biz.city}, {biz.region} {biz.postalCode}
            </address>
            <a href={directions} className="btn btn-night mt-5">
              Get directions in Google Maps
            </a>
          </div>

          <div className="space-y-8">
            <div>
              <h3 className="type-headline text-2xl text-night">The road</h3>
              <p className="measure mt-2 text-lg">
                Howell Canyon Road is plowed and sanded as needed. Weather up high can be very different from the valley, and it changes constantly, so
                please use caution.
              </p>
              <div className="mt-5 max-w-2xl">
                <Note title="Come prepared for snow">
                  <p>Snow tires, traction devices, or 4-wheel drive are always advised. 4-wheel drive is highly recommended.</p>
                </Note>
              </div>
            </div>
            <div>
              <h3 className="type-headline text-2xl text-night">Parking</h3>
              <ul className="measure mt-2 list-disc space-y-2 pl-6 text-lg marker:text-pine">
                <li>No parking on the road at any time. The Burley Highway District doesn&apos;t allow it.</li>
                <li>The upper parking lot is ski in, ski out only, with no services.</li>
              </ul>
            </div>
            {biz.snowPhone ? (
              <p className="measure text-lg">
                For the snow report by phone, call{" "}
                <a href={telHref(biz.snowPhone)} className={`${linkClass} whitespace-nowrap`}>
                  {biz.snowPhone}
                </a>
                .
              </p>
            ) : null}
          </div>
        </div>
      </Section>

      <Section id="hours" tone="frost" title="Hours">
        <dl className="grid max-w-3xl gap-px overflow-hidden rounded-sign bg-line ring-1 ring-line sm:grid-cols-2">
          <div className="bg-white p-5 sm:p-6">
            <dt className="type-headline text-lg text-slate">Day skiing</dt>
            <dd className="type-headline mt-2 text-2xl text-night">{ops.dayHours}</dd>
          </div>
          {ops.nightHours ? (
            <div className="bg-white p-5 sm:p-6">
              <dt className="type-headline text-lg text-slate">Night skiing</dt>
              <dd className="type-headline mt-2 text-2xl text-night">{ops.nightHours}</dd>
            </div>
          ) : null}
        </dl>
        {ops.scheduleNote ? <p className="mt-5 text-lg font-semibold text-night">{ops.scheduleNote}</p> : null}
      </Section>

      <Section
        id="before-you-come"
        title="Before you leave home"
        intro={<p>Every skier and rider needs a store account and a Pomerelle card. Set them up before you come and save time at the mountain.</p>}
      >
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
          <ol className="measure list-decimal space-y-5 pl-6 text-lg marker:font-bold marker:text-night">
            <li>
              <a href={storeLinks.register} className={linkClass}>
                Create an account
              </a>{" "}
              in our online store. Every guest has to have one. You can add family members when you check out: when you assign tickets, choose
              &ldquo;create new guest&rdquo; and fill in their info. You can reuse the same parent email and phone number for all your kids.
            </li>
            <li>
              <a href={storeLinks.tickets} className={linkClass}>
                Buy your tickets online
              </a>{" "}
              and save {ONLINE_SAVINGS} a ticket. Add lessons, rentals, and a {RFID_CARD} Pomerelle card for anyone who doesn&apos;t have one.
            </li>
            <li>Pick up your Pomerelle card at the ticket office on your first visit.</li>
          </ol>
          <div className="space-y-6">
            <Note tone="sky" title="Resort credit for kids">
              <p>
                Preload their Pomerelle card with resort credit so they don&apos;t need cash or your credit card. Don&apos;t forget to set a PIN.
              </p>
            </Note>
            <p className="text-lg">
              After your first visit, reload your card online and skip the window. Season passes include a card.{" "}
              <Link href="/tickets" className={linkClass}>
                Lift tickets and the Pomerelle card
              </Link>
            </p>
          </div>
        </div>
      </Section>

      <Section id="at-the-mountain" tone="frost" title="At the mountain">
        <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
          <div className="measure text-lg">
            <h3 className="type-headline text-2xl text-night">The lodge</h3>
            <p className="mt-2">
              The lodge at the base has food and drinks, and the Slope Side Grill out on the deck serves hamburgers, hot dogs, and cold drinks. Restrooms,
              lockers, rentals, and the accessory shop are on the lower level.
            </p>
          </div>
          <div className="measure text-lg">
            <h3 className="type-headline text-2xl text-night">Rentals and lessons</h3>
            <p className="mt-2">
              Reserve gear and lessons online before you come. Rentals are checked out with your Pomerelle card. See{" "}
              <Link href="/rentals" className={linkClass}>
                rental prices
              </Link>{" "}
              and{" "}
              <Link href="/lessons" className={linkClass}>
                lessons
              </Link>
              .
            </p>
          </div>
        </div>
      </Section>

      <Section id="questions" title="Questions">
        <p className="measure text-lg">
          Call us at{" "}
          <a href={telHref(biz.phone)} className={`${linkClass} whitespace-nowrap`}>
            {biz.phone}
          </a>{" "}
          or email{" "}
          <a href={`mailto:${biz.email}`} className={linkClass}>
            {biz.email}
          </a>
          .
        </p>
      </Section>
    </>
  );
}
