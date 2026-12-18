import type { Metadata } from "next";
import Link from "next/link";
import { EventList } from "@/components/site/event-list";
import { PageHero, Section } from "@/components/site/page-parts";
import { photos } from "@/content/photos";
import { getPastEvents, getUpcomingEvents } from "@/lib/events";

export const metadata: Metadata = {
  title: "Events",
  description: "Races, learn-to-ski days, night skiing, and family events at Pomerelle Mountain Resort in southern Idaho.",
  alternates: { canonical: "/events" },
};

export default async function EventsPage() {
  const [upcoming, past] = await Promise.all([getUpcomingEvents(30), getPastEvents(6)]);
  return (
    <>
      <PageHero
        path="/events"
        title="Events"
        photo={photos.familyDay}
        photoPosition="60% 35%"
        intro={<p>Races, free learn-to-ski days, night skiing, and everything else happening on the mountain this season.</p>}
      />
      <Section
        id="upcoming"
        title="Coming up"
        aside={
          <Link href="/news" className="type-label mb-1 text-base text-night underline">
            Mountain news
          </Link>
        }
      >
        {upcoming.length ? (
          <div className="max-w-4xl">
            <EventList events={upcoming} />
          </div>
        ) : (
          <p className="measure text-lg text-slate">
            New events are posted here as soon as they&apos;re set. <Link href="/news" className="font-semibold text-night underline">Mountain news</Link> has the latest
            in the meantime.
          </p>
        )}
      </Section>
      {past.length ? (
        <Section id="past" tone="frost" title="Recent events">
          <div className="max-w-4xl opacity-90">
            <EventList events={past} />
          </div>
        </Section>
      ) : null}
    </>
  );
}
