import type { Metadata } from "next";
import Link from "next/link";
import { Note, PageHero, PriceTable, Section } from "@/components/site/page-parts";
import { photos } from "@/content/photos";
import { passProtection, RFID_CARD, seasonPasses } from "@/content/prices";
import { storeLinks } from "@/content/store";
import { telHref } from "@/lib/contact-links";
import { getBusiness, getOperations } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Season passes",
  description: `Pomerelle season passes cover every day and every night we're open, with no blackout dates. Kids 6 and under ski free. Add the ${passProtection.price} Pass Protection Plan when you buy.`,
  alternates: { canonical: "/season-passes" },
};

export default async function SeasonPassesPage() {
  const [business, ops] = await Promise.all([getBusiness(), getOperations()]);

  return (
    <>
      <PageHero
        path="/season-passes"
        title="Season passes"
        photo={photos.powderSpray}
        intro={<p>Ski or ride whenever we&apos;re open, day or night, all season long. No blackout dates. Kids 6 and under ski free.</p>}
        actions={
          <>
            <a href={storeLinks.home} className="btn btn-sun px-6 text-lg">
              Buy a season pass
            </a>
            <a href="#pass-protection" className="btn btn-ghost px-6 text-lg text-white">
              Pass Protection Plan
            </a>
          </>
        }
      />

      <Section id="prices" title="Season pass prices">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <div>
            <PriceTable caption="Season pass" rows={seasonPasses} />
            <p className="mt-4 text-sm text-slate">Tax not included.</p>
          </div>
          <div>
            <h3 className="type-headline text-2xl text-night">What your pass covers</h3>
            <ul className="mt-4 list-disc space-y-2 pl-6 text-lg marker:text-pine">
              <li>Every day we&apos;re open, all season, with no blackout dates.</li>
              <li>Day skiing, {ops.dayHours}.</li>
              {ops.nightHours ? <li>Night skiing, {ops.nightHours}.</li> : null}
            </ul>
            <div className="mt-8">
              <Note title="Your Pomerelle card comes with your pass">
                <p>
                  Every season pass includes a reusable Pomerelle card. Passes for kids 6 and under don&apos;t, so add a {RFID_CARD} card to the cart if your child
                  needs one. Passes must be paid in full before you use them.
                </p>
              </Note>
            </div>
          </div>
        </div>
      </Section>

      <Section
        id="pass-protection"
        tone="frost"
        title="Season Pass Protection Plan"
        intro={
          <p>
            If an injury, a medical condition, military deployment, or a move keeps you from using your pass, the optional Pass Protection Plan lets you ask for a refund
            or a credit. It costs {passProtection.price} per passholder.
          </p>
        }
      >
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <div>
            <h3 className="type-headline text-2xl text-night">Who can buy it</h3>
            <ul className="mt-4 list-disc space-y-2 pl-6 marker:text-pine">
              <li>Season passholders ages 7 and older.</li>
              <li>You must buy it at the same time as your season pass.</li>
              <li>
                It covers only the passholder who bought it, not a spouse or child. Each passholder who wants coverage buys their own plan.
              </li>
              <li>The plan can&apos;t be transferred, and the {passProtection.price} plan price isn&apos;t refundable.</li>
            </ul>

            <h3 className="type-headline mt-10 text-2xl text-night">Reasons that qualify</h3>
            <dl className="mt-4 space-y-4">
              <div>
                <dt className="font-semibold text-night">Injury or medical condition</dt>
                <dd>An injury or medical condition keeps you from using your pass. A doctor&apos;s letter is required.</dd>
              </div>
              <div>
                <dt className="font-semibold text-night">Relocation</dt>
                <dd>You move more than 200 miles from where you live now. An employer&apos;s letter or other reasonable proof of the move is required.</dd>
              </div>
              <div>
                <dt className="font-semibold text-night">Military deployment</dt>
                <dd>You&apos;re called to active military service.</dd>
              </div>
            </dl>
          </div>

          <div>
            <div className="overflow-hidden rounded-sign bg-white ring-1 ring-line">
              <table className="w-full border-collapse text-left">
                <caption className="bg-night px-4 py-3 text-left text-white sm:px-5">
                  <span className="type-headline block text-xl">Refunds and credits</span>
                  <span className="mt-0.5 block text-sm text-white/80">For eligible requests</span>
                </caption>
                <thead>
                  <tr className="border-b border-line text-sm text-slate">
                    <th scope="col" className="px-4 py-2.5 font-semibold sm:px-5">
                      When
                    </th>
                    <th scope="col" className="py-2.5 pr-4 pl-3 text-right font-semibold sm:pr-5">
                      You get
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {passProtection.schedule.map((s) => (
                    <tr key={s.when}>
                      <th scope="row" className="px-4 py-3 font-semibold text-ink sm:px-5">
                        {s.when}
                      </th>
                      <td className="type-data py-3 pr-4 pl-3 text-right text-xl whitespace-nowrap text-night sm:pr-5">{s.refund}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-ink">
              A credit goes toward your season pass for the following season. You pay any difference in price.
            </p>
          </div>
        </div>

        <h3 className="type-headline mt-14 text-2xl text-night">How to ask for a refund or credit</h3>
        <div className="measure mt-4 space-y-4 text-lg">
          <p>
            Send a written request within 30 days of what happened, addressed to Attn: Pass Protection Plan, by email to{" "}
            <a href={`mailto:${business.email}`} className="font-semibold text-night underline">
              {business.email}
            </a>
            . Include:
          </p>
          <ul className="list-disc space-y-2 pl-6 marker:text-pine">
            <li>The passholder&apos;s first and last name.</li>
            <li>Your mailing address and phone number.</li>
            <li>A short explanation of why the passholder can&apos;t use their pass.</li>
            <li>
              Documents that support your request. For a medical request, a doctor&apos;s letter on official letterhead that gives the reason the passholder can&apos;t
              ski or ride and the date it started. For a move, an employer&apos;s letter on official letterhead confirming the transfer or new job and its start date, or
              other reasonable proof of the move.
            </li>
          </ul>
        </div>
        <div className="mt-8 max-w-3xl">
          <Note title={`Requests must arrive before ${passProtection.deadline}`}>
            <p>
              Requests received on or after {passProtection.deadline} won&apos;t be considered. Please allow 1 to 2 months for processing. Questions? Call{" "}
              <a href={telHref(business.phone)} className="whitespace-nowrap">
                {business.phone}
              </a>.
            </p>
          </Note>
        </div>
      </Section>

      <Section id="more" title="Other ways to ski often">
        <div className="grid gap-6 md:grid-cols-2">
          <Link href="/tickets#ticket-packs" className="group block rounded-sign bg-white p-6 no-underline ring-1 ring-line hover:ring-night">
            <p className="type-headline text-2xl text-night group-hover:underline">Ticket packs</p>
            <p className="mt-2 text-ink">Full-day tickets in packs of 5 or 10 that you can share with family and friends.</p>
          </Link>
          <Link href="/lessons#ladies-day" className="group block rounded-sign bg-white p-6 no-underline ring-1 ring-line hover:ring-night">
            <p className="type-headline text-2xl text-night group-hover:underline">Ladies Day</p>
            <p className="mt-2 text-ink">Tuesday lift tickets, clinics, and lunch. Season passholders save an extra $30.</p>
          </Link>
        </div>
      </Section>
    </>
  );
}
