import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { eventWhen } from "@/components/site/event-list";
import { JsonLd } from "@/components/site/page-parts";
import { eventKindLabels } from "@/lib/content-schema";
import { getEventBySlug, getEventSitemapEntries, getUpcomingEvents } from "@/lib/events";
import { getBusiness } from "@/lib/settings";
import { formatDateLong, formatDateWithYear } from "@/lib/time";

/** Whether an event is over. Cached for the hour, so the page can still be prerendered. */
async function hasEnded(endIso: string) {
  "use cache";
  cacheLife("hours");
  return new Date(endIso).getTime() < Date.now();
}

/** A slug that never exists, so the build has a sample even before any event is published. */
const NO_EVENTS = "no-events-yet";

export async function generateStaticParams() {
  const entries = await getEventSitemapEntries();
  return entries.length ? entries.map((e) => ({ slug: e.slug })) : [{ slug: NO_EVENTS }];
}

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return {};
  const description = event.seoDescription ?? event.summary;
  return {
    title: event.seoTitle ?? event.title,
    description,
    alternates: { canonical: `/events/${event.slug}` },
    openGraph: { title: event.title, description, type: "article", ...(event.imageUrl ? { images: [{ url: event.imageUrl, alt: event.imageAlt ?? "" }] } : {}) },
  };
}

export default function EventPage({ params }: PageProps<"/events/[slug]">) {
  return (
    <Suspense fallback={<EventFallback />}>
      <EventContent params={params} />
    </Suspense>
  );
}

/** Shown only while a page for a newly published event is generated. */
function EventFallback() {
  return (
    <div className="bg-night text-white">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-16 sm:px-6 lg:pt-20">
        <p className="type-label text-white/80">Loading event…</p>
        <div aria-hidden="true" className="mt-4 h-16 max-w-xl animate-pulse rounded-sign bg-white/10 motion-reduce:animate-none" />
      </div>
    </div>
  );
}

async function EventContent({ params }: { params: PageProps<"/events/[slug]">["params"] }) {
  const { slug } = await params;
  const [event, business, upcoming] = await Promise.all([getEventBySlug(slug), getBusiness(), getUpcomingEvents(4)]);
  if (!event) notFound();
  const others = upcoming.filter((e) => e.id !== event.id).slice(0, 3);
  const isPast = await hasEnded((event.endsAt ?? new Date(event.startsAt.getTime() + 12 * 3600_000)).toISOString());
  const address = { "@type": "PostalAddress", streetAddress: business.street, addressLocality: business.city, addressRegion: business.region, postalCode: business.postalCode, addressCountry: "US" };

  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Event",
          name: event.title,
          description: event.summary,
          startDate: event.startsAt.toISOString(),
          ...(event.endsAt ? { endDate: event.endsAt.toISOString() } : {}),
          eventStatus: "https://schema.org/EventScheduled",
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          location: { "@type": "Place", name: event.location ? `${event.location}, ${business.name}` : business.name, address },
          organizer: { "@type": "Organization", name: business.name },
          ...(event.imageUrl ? { image: [event.imageUrl] } : {}),
        }}
      />
      <header className="bg-night text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-10 pb-12 sm:px-6 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-end lg:gap-14 lg:pt-20 lg:pb-16">
          <div>
            <p>
              <Link href="/events" className="type-label text-white/85 underline">
                Events
              </Link>
              <span className="text-white/60"> / {eventKindLabels[event.kind]}</span>
            </p>
            <h1 className="type-display mt-4 text-[clamp(2.5rem,7vw,5rem)] hyphens-auto wrap-anywhere">{event.title}</h1>
            <p className="mt-5 max-w-2xl text-lg text-white/90 sm:text-xl">{event.summary}</p>
          </div>
          <div className="rounded-[1.25rem] bg-night-deep/80 p-6 ring-1 ring-white/15">
          <dl>
            <div>
              <dt className="sr-only">Date</dt>
              <dd className="type-headline text-2xl text-sun">{formatDateLong(event.startsAt)}</dd>
            </div>
            <div className="mt-1">
              <dt className="sr-only">Time</dt>
              <dd className="text-lg">{eventWhen(event)}</dd>
            </div>
            {event.endsAt && eventWhen(event).startsWith("Starts") ? (
              <div className="mt-1">
                <dt className="sr-only">Ends</dt>
                <dd className="text-white/85">Ends {formatDateWithYear(event.endsAt)}</dd>
              </div>
            ) : null}
            {event.location ? (
              <div className="mt-4">
                <dt className="type-label text-white/70">Where</dt>
                <dd className="text-lg">{event.location}</dd>
              </div>
            ) : null}
            {event.priceText ? (
              <div className="mt-4">
                <dt className="type-label text-white/70">Cost</dt>
                <dd className="text-lg">{event.priceText}</dd>
              </div>
            ) : null}
          </dl>
            {isPast ? (
              <p className="mt-5 rounded-sign bg-white/10 px-3 py-2 text-white/90">This event has already happened.</p>
            ) : (
              <div className="mt-6 flex flex-wrap gap-3">
                {event.registerUrl ? (
                  <a href={event.registerUrl} className="btn btn-sun">
                    Sign up
                  </a>
                ) : null}
                <a href={`/events/${event.slug}/calendar.ics`} className="btn btn-ghost text-white" download>
                  Add to calendar
                </a>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        {event.imageUrl ? (
          <div className="relative mb-10 aspect-[16/9] max-w-4xl overflow-hidden rounded-[1.25rem] bg-frost">
            <Image src={event.imageUrl} alt={event.imageAlt ?? ""} fill sizes="(min-width: 1024px) 56rem, 100vw" className="object-cover" />
          </div>
        ) : null}
        {event.body ? <div className="prose-pom" dangerouslySetInnerHTML={{ __html: event.body }} /> : null}
      </div>

      {others.length ? (
        <aside aria-labelledby="more-events" className="bg-frost">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
            <h2 id="more-events" className="type-display text-[clamp(2rem,4.5vw,3rem)] text-night">
              More coming up
            </h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {others.map((e) => (
                <li key={e.id} className="group relative rounded-sign bg-white p-5 ring-1 ring-line hover:ring-night">
                  <p className="type-label text-pine">{formatDateLong(e.startsAt)}</p>
                  <h3 className="type-headline mt-1 text-xl text-night">
                    <Link href={`/events/${e.slug}`} className="no-underline after:absolute after:inset-0 group-hover:underline">
                      {e.title}
                    </Link>
                  </h3>
                  <p className="mt-1 text-slate">{eventWhen(e)}</p>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      ) : null}
    </article>
  );
}
