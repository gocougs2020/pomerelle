import type { Metadata } from "next";
import Link from "next/link";
import { Faq, Note, PageHero, PriceTable, Section } from "@/components/site/page-parts";
import { photos } from "@/content/photos";
import { dayTickets, ONLINE_SAVINGS, RFID_CARD, ticketPacks } from "@/content/prices";
import { storeLinks } from "@/content/store";
import { getBusiness } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Lift tickets",
  description: `Day, half-day, and night lift tickets at Pomerelle. Buy online and save ${ONLINE_SAVINGS} a ticket. Kids 6 and under ski free with an online ticket. Every skier needs a ${RFID_CARD} reusable Pomerelle card.`,
  alternates: { canonical: "/tickets" },
};

export default async function TicketsPage() {
  const b = await getBusiness();
  return (
    <>
      <PageHero
        path="/tickets"
        title="Lift tickets"
        photo={photos.blueSkyRidge}
        intro={<p>Buy online before you drive up and every ticket is {ONLINE_SAVINGS} less than at the window. Kids 6 and under ski free with an online ticket.</p>}
        actions={
          <>
            <a href={storeLinks.tickets} className="btn btn-sun px-6 text-lg">
              Buy tickets online
            </a>
            <a href={storeLinks.account} className="btn btn-ghost px-6 text-lg text-white">
              Reload your card
            </a>
          </>
        }
      />

      <Section id="day-tickets" title="Day and night tickets">
        <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
          {dayTickets.map((t) => (
            <PriceTable key={t.heading} caption={t.heading} sub={t.hours} rows={t.rows} columns="online-window" />
          ))}
        </div>
        <p className="mt-4 text-sm text-slate">Tax not included.</p>
        <div className="mt-8 max-w-3xl">
          <Note title={`Every skier and rider needs a Pomerelle card (${RFID_CARD})`}>
            <p>
              Tickets load onto a reusable Pomerelle card. Buy it once online, pick it up at the ticket office on your first visit, and keep it: it works season to
              season, and you can reload it online to skip the window. A lost card costs {RFID_CARD} to replace.
            </p>
          </Note>
        </div>
      </Section>

      <Section
        id="ticket-packs"
        tone="frost"
        title="Ticket packs"
        intro={<p>Buy full-day tickets in a pack and share them. Each ticket comes as a voucher code you can send to anyone in your family or crew.</p>}
        aside={
          <a href={storeLinks.ticketPacks} className="btn btn-night">
            Buy a ticket pack
          </a>
        }
      >
        <div className="max-w-3xl overflow-hidden rounded-sign bg-white ring-1 ring-line">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Ticket pack prices</caption>
            <thead>
              <tr className="border-b border-line text-sm text-slate">
                <th scope="col" className="px-4 py-2.5 font-semibold sm:px-5">
                  Pack
                </th>
                <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                  Adult
                </th>
                <th scope="col" className="py-2.5 pr-4 pl-3 text-right font-semibold sm:pr-5">
                  Youth 7 to 12
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {ticketPacks.map((p) => (
                <tr key={p.label}>
                  <th scope="row" className="px-4 py-3 font-normal sm:px-5">
                    <span className="type-headline block text-xl text-night">{p.label}</span>
                    <span className="text-sm text-slate">{p.detail}</span>
                  </th>
                  <td className="type-data px-3 py-3 text-right text-2xl text-night">{p.adult}</td>
                  <td className="type-data py-3 pr-4 pl-3 text-right text-2xl text-night sm:pr-5">{p.youth}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-slate">Tax not included. Packs can&apos;t be refunded and expire at the end of the season.</p>

        <h3 className="type-headline mt-12 text-2xl text-night">Using a ticket pack</h3>
        <div className="mt-4 max-w-3xl">
          <Faq
            items={[
              {
                q: "Where are my voucher codes?",
                a: (
                  <p>
                    They&apos;re emailed to you after you buy, and they stay in your store account under{" "}
                    <a href={storeLinks.vouchers}>Vouchers</a>.
                  </p>
                ),
              },
              {
                q: "How do I give a ticket to someone else?",
                a: (
                  <>
                    <p>Send them one of your voucher codes. Each code is one full-day ticket, and anyone can use it.</p>
                    <p>Each person who redeems a code needs their own store account and a Pomerelle card, if they don&apos;t have one already.</p>
                  </>
                ),
              },
              {
                q: "How do I redeem a voucher?",
                a: (
                  <>
                    <p>
                      Go to <a href={storeLinks.redeemPack}>voucher redemption</a> in the online store, pick the day you&apos;re skiing, and enter your codes. Then assign
                      each ticket to the person using it.
                    </p>
                    <p>Anyone without a Pomerelle card adds one to the cart. It&apos;s a one-time purchase.</p>
                  </>
                ),
              },
              {
                q: "Can I get a refund for codes I didn't use?",
                a: <p>No. Ticket packs can&apos;t be refunded or credited, and unused codes expire at the end of the season.</p>,
              },
            ]}
          />
        </div>
        <p className="mt-6">
          More questions? Email{" "}
          <a href={`mailto:${b.email}`} className="font-semibold text-night underline">
            {b.email}
          </a>
          .
        </p>
      </Section>

      <Section
        id="indy-pass"
        title="Skiing on an Indy Pass"
        intro={<p>Indy Pass holders are welcome 9 am to 4 pm Sunday and Monday, and 9 am to 9 pm Tuesday through Saturday.</p>}
      >
        <ol className="measure list-decimal space-y-3 pl-6 text-lg marker:font-bold marker:text-night">
          <li>
            <a href={storeLinks.register} className="font-semibold text-night underline">
              Create a Pomerelle account
            </a>{" "}
            in our online store before you come.
          </li>
          <li>Check in at the ticket office when you arrive and pick up your {RFID_CARD} Pomerelle card.</li>
        </ol>
      </Section>

      <Section id="more" tone="frost" title="Skiing all season?">
        <div className="grid gap-6 md:grid-cols-2">
          <Link href="/season-passes" className="group block rounded-sign bg-white p-6 no-underline ring-1 ring-line hover:ring-night">
            <p className="type-headline text-2xl text-night group-hover:underline">Season passes</p>
            <p className="mt-2 text-ink">Every day and every night of the season, with no blackout dates.</p>
          </Link>
          <Link href="/school-groups" className="group block rounded-sign bg-white p-6 no-underline ring-1 ring-line hover:ring-night">
            <p className="type-headline text-2xl text-night group-hover:underline">School program</p>
            <p className="mt-2 text-ink">How school ski clubs sign up and get students on the snow.</p>
          </Link>
        </div>
      </Section>
    </>
  );
}
