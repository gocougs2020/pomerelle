import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/page-parts";
import { photos } from "@/content/photos";
import { directionsHref, telHref } from "@/lib/contact-links";
import { getBusiness, getOperations } from "@/lib/settings";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Call, email, or send Pomerelle Mountain Resort a message. Find the address, the snow report line, and today's hours.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const [b, ops] = await Promise.all([getBusiness(), getOperations()]);
  const linkClass = "font-semibold text-night underline decoration-sky-deep underline-offset-2 hover:decoration-night";

  return (
    <>
      <PageHero
        path="/contact"
        title="Contact us"
        photo={photos.frostedTrees}
        intro={
          <p>
            Questions about tickets, lessons, groups, or your Pomerelle card? Send a message and the office will write back. For today&apos;s snow and lifts, the snow
            report is always the quickest answer.
          </p>
        }
      />

      <section aria-labelledby="contact-form-title" className="bg-snow">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <h2 id="contact-form-title" className="type-display text-[clamp(2rem,4.5vw,3.25rem)] text-night">
              Send a message
            </h2>
            <p className="measure mt-3 mb-8 text-lg text-ink">
              Every message goes to the office. If it&apos;s about a purchase, include the name on the account.
            </p>
            <ContactForm phone={b.phone} />
          </div>

          <aside aria-labelledby="reach-us-title" className="lg:pt-2">
            <div className="rounded-sign bg-night p-6 text-white sm:p-8">
              <h2 id="reach-us-title" className="type-headline text-2xl text-sun">
                Reach us directly
              </h2>
              <dl className="mt-5 space-y-4">
                <div>
                  <dt className="text-white/70">Office and ticket questions</dt>
                  <dd className="type-data mt-0.5 text-2xl">
                    <a href={telHref(b.phone)} className="underline decoration-white/40 underline-offset-4 hover:decoration-white">
                      {b.phone}
                    </a>
                  </dd>
                </div>
                {b.snowPhone ? (
                  <div>
                    <dt className="text-white/70">Snow report line</dt>
                    <dd className="type-data mt-0.5 text-2xl">
                      <a href={telHref(b.snowPhone)} className="underline decoration-white/40 underline-offset-4 hover:decoration-white">
                        {b.snowPhone}
                      </a>
                    </dd>
                  </div>
                ) : null}
                <div>
                  <dt className="text-white/70">Email</dt>
                  <dd className="mt-0.5 text-lg break-all">
                    <a href={`mailto:${b.email}`} className="underline decoration-white/40 underline-offset-4 hover:decoration-white">
                      {b.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-white/70">Address</dt>
                  <dd className="mt-0.5 text-lg">
                    <address className="not-italic">
                      {b.street}
                      <br />
                      {b.city}, {b.region} {b.postalCode}
                    </address>
                    <a
                      href={directionsHref(b.street, b.city, b.region, b.postalCode)}
                      className="mt-2 inline-block underline decoration-white/40 underline-offset-4 hover:decoration-white"
                    >
                      Get directions
                    </a>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 rounded-sign border-2 border-line bg-white p-6 sm:p-8">
              <h2 className="type-headline text-2xl text-night">Hours</h2>
              <dl className="mt-4 space-y-3">
                <div>
                  <dt className="text-slate">Day skiing</dt>
                  <dd className="text-lg text-ink">{ops.dayHours}</dd>
                </div>
                {ops.nightHours ? (
                  <div>
                    <dt className="text-slate">Night skiing</dt>
                    <dd className="text-lg text-ink">{ops.nightHours}</dd>
                  </div>
                ) : null}
              </dl>
              {ops.scheduleNote ? <p className="mt-3 text-[0.95rem] text-slate">{ops.scheduleNote}</p> : null}
              <p className="mt-5">
                <Link href="/conditions" className={linkClass}>
                  See today&apos;s snow report
                </Link>
              </p>
            </div>

            <p className="mt-6 text-ink">
              Looking for work at Pomerelle?{" "}
              <Link href="/jobs" className={linkClass}>
                Apply here
              </Link>
              .
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}
