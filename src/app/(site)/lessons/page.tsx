import type { Metadata } from "next";
import Link from "next/link";
import { Note, PageHero, PriceTable, Section } from "@/components/site/page-parts";
import { photos } from "@/content/photos";
import { lessons } from "@/content/prices";
import { storeLinks } from "@/content/store";
import { telHref } from "@/lib/contact-links";
import { getBusiness } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Ski and snowboard lessons",
  description: `Group and private ski and snowboard lessons every day for all ages and abilities, plus Ladies Day on Tuesdays. Group lessons from ${lessons.group[0].price}, private lessons from ${lessons.private[0].price}. Reserve online.`,
  alternates: { canonical: "/lessons" },
};

export default async function LessonsPage() {
  const business = await getBusiness();
  const link = "font-semibold text-night underline";

  return (
    <>
      <PageHero
        path="/lessons"
        title="Lessons"
        photo={photos.kidLesson}
        photoPosition="center 20%"
        intro={
          <p>
            Group and private lessons every day, for skiers and snowboarders of all ages and abilities. Whether it&apos;s your first day or you&apos;ve skied for years,
            there&apos;s a lesson for you.
          </p>
        }
        actions={
          <>
            <a href={storeLinks.groupLessons} className="btn btn-sun px-6 text-lg">
              Book a group lesson
            </a>
            <a href={storeLinks.privateLessons} className="btn btn-ghost px-6 text-lg text-white">
              Book a private lesson
            </a>
          </>
        }
      />

      <Section
        id="snow-sports-school"
        title="Our snow sports school"
        intro={
          <p>
            Pomerelle is home to one of the longest standing member schools of the Professional Ski Instructors of America and the American Association of Snowboard
            Instructors, Northern Intermountain Division. Our trained instructors teach seven days a week.
          </p>
        }
      >
        <div className="max-w-3xl">
          <h3 className="type-headline text-2xl text-night">Before you book</h3>
          <ul className="mt-4 list-disc space-y-3 pl-6 text-lg marker:text-pine">
            <li>Reserve online before midnight the night before your visit. Reservations are highly recommended, but not required.</li>
            <li>A limited number of walk-up lessons are available at the ticket office.</li>
            <li>Group lessons are for ages 7 and up. Kids 6 and under take a private lesson.</li>
            <li>
              Night lessons need 24 hours&apos; notice. Call{" "}
              <a href={telHref(business.phone)} className={`whitespace-nowrap ${link}`}>
                {business.phone}
              </a>{" "}
              to set one up.
            </li>
            <li>
              Lesson prices don&apos;t include a lift ticket.{" "}
              <Link href="/tickets" className={link}>
                See lift ticket prices
              </Link>
              .
            </li>
          </ul>
        </div>
      </Section>

      <Section
        id="group-lessons"
        tone="frost"
        title="Group lessons"
        intro={<p>A 1.5-hour lesson is an affordable way to improve your skiing or snowboarding. Classes are organized by age and ability, with ten students or fewer.</p>}
        aside={
          <a href={storeLinks.groupLessons} className="btn btn-night">
            Book a group lesson
          </a>
        }
      >
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <div>
            <PriceTable caption="Group lessons" sub="Ages 7 and up, skiers and snowboarders of all abilities" rows={lessons.group} />
            <p className="mt-4 text-sm text-slate">Lift ticket not included.</p>
          </div>
          <div>
            <h3 className="type-headline text-2xl text-night">Where and when to meet</h3>
            <p className="mt-3 text-lg">
              Classes meet at 10:15 am and 1:15 pm at the Pomerelle Snow Sports sign by the Magic Carpet in the base area, and head out at 10:30 am and 1:30 pm.
            </p>
            <h3 className="type-headline mt-8 text-2xl text-night">Need gear?</h3>
            <p className="mt-3 text-lg">
              The group lesson plus rental package includes your lesson and a ski or snowboard rental package.{" "}
              <Link href="/rentals" className={link}>
                See rental prices
              </Link>
              .
            </p>
          </div>
        </div>
      </Section>

      <Section
        id="private-lessons"
        title="Private lessons"
        intro={
          <p>
            A 1-hour private lesson is one-on-one teaching for skiers and snowboarders of any age and level, scheduled when it suits you. Kids 6 and under learn quickly
            with one-on-one teaching.
          </p>
        }
        aside={
          <a href={storeLinks.privateLessons} className="btn btn-night">
            Book a private lesson
          </a>
        }
      >
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <div>
            <PriceTable caption="Private lessons" rows={lessons.private} />
            <p className="mt-4 text-sm text-slate">Prices include tax. Lift ticket not included.</p>
          </div>
          <div>
            <h3 className="type-headline text-2xl text-night">Lessons for 2 or 3</h3>
            <p className="mt-3 text-lg">Share a private lesson with one or two others. Everyone must be 7 or older and at the same ability level.</p>
            <h3 className="type-headline mt-8 text-2xl text-night">When you arrive</h3>
            <p className="mt-3 text-lg">
              Check in at the ticket office. Our Snow Sports Director will talk with you about your goals and skills and match the lesson to you.
            </p>
          </div>
        </div>
      </Section>

      <Section
        id="ladies-day"
        tone="frost"
        title="Ladies Day"
        intro={
          <p>
            A monthly Tuesday program for skiers and snowboarders of every ability. Get in shape, learn or sharpen your skills, and meet new friends. Bring a group and
            make a day of it.
          </p>
        }
        aside={
          <a href={storeLinks.ladiesDay} className="btn btn-night">
            Sign up for Ladies Day
          </a>
        }
      >
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <div>
            <div className="overflow-hidden rounded-sign bg-white ring-1 ring-line">
              <div className="bg-night px-4 py-3 text-white sm:px-5">
                <h3 className="type-headline text-xl">Each month&apos;s program</h3>
                <p className="mt-0.5 text-sm text-white/80">Ages 13 and up</p>
              </div>
              <div className="flex items-end justify-between gap-4 border-b border-line px-4 py-4 sm:px-5">
                <p className="font-semibold text-ink">Price</p>
                <p className="type-data text-3xl text-night">{lessons.ladiesDay}</p>
              </div>
              <ul className="list-disc space-y-2 py-4 pr-4 pl-10 text-lg marker:text-pine sm:pr-5">
                <li>4 full-day lift tickets</li>
                <li>4 clinics, 1.5 hours each, tailored to your ability</li>
                <li>4 lunches, made just for Ladies Day</li>
              </ul>
            </div>
            <div className="mt-6">
              <Note>
                <p className="font-semibold">Season passholders save an extra $30 on Ladies Day.</p>
              </Note>
            </div>
          </div>
          <div>
            <h3 className="type-headline text-2xl text-night">How the day works</h3>
            <dl className="mt-4 divide-y divide-line rounded-sign bg-white ring-1 ring-line">
              <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 px-4 py-3 sm:px-5">
                <dt className="font-semibold text-night">Ski and ride</dt>
                <dd>9 am to 4 pm</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 px-4 py-3 sm:px-5">
                <dt className="font-semibold text-night">Clinic</dt>
                <dd>Meet at the bell in the base area at noon</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 px-4 py-3 sm:px-5">
                <dt className="font-semibold text-night">Lunch</dt>
                <dd>1:30 pm in the lodge, after your clinic</dd>
              </div>
            </dl>
            <p className="mt-6 text-lg">Ladies Day runs in January, February, and March, as long as there&apos;s demand.</p>
          </div>
        </div>
      </Section>
    </>
  );
}
