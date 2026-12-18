import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/page-parts";
import { storeLinks } from "@/content/store";
import { telHref } from "@/lib/contact-links";
import { getBusiness } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What pomerelle.com collects, why, who it's shared with, and how to ask us to delete it.",
  alternates: { canonical: "/privacy" },
};

const UPDATED = "December 18, 2026";

export default async function PrivacyPage() {
  const b = await getBusiness();
  return (
    <>
      <PageHero path="/privacy" title="Privacy" intro={<p>What this website collects, why, and what you can ask us to do with it. Last updated {UPDATED}.</p>} />

      <div className="bg-snow">
        <div className="prose-pom measure mx-auto px-4 py-14 sm:px-6 sm:py-20">
          <h2>The short version</h2>
          <ul>
            <li>This site uses no advertising or tracking cookies and no tracking pixels, and nothing about your visit goes to an advertiser.</li>
            <li>We count visits anonymously, so we know which pages people use without knowing who you are.</li>
            <li>If you send us a message or a job application, we keep what you wrote so the office can answer it.</li>
            <li>We never sell your information.</li>
          </ul>

          <h2>Tickets, passes, and your account</h2>
          <p>
            Tickets, season passes, lessons, rentals, and Pomerelle card reloads are sold through our{" "}
            <a href={storeLinks.home}>online store</a>, which runs on a separate system with its own account and checkout. This website never sees your payment
            details or your store password. What the store collects is covered by the privacy terms shown there.
          </p>

          <h2>Messages and job applications</h2>
          <p>
            When you use the <Link href="/contact">contact form</Link> or <Link href="/jobs">job application</Link>, we collect what you type: your name, email,
            phone number if you give it, and your message. We also note which page you sent it from and the result of an automated spam check.
          </p>
          <p>
            We use this only to reply to you and, for applications, to consider you for work. It&apos;s stored in our website database and emailed to the staff who
            answer it. We keep it until it&apos;s no longer needed and a staff member deletes it, or until you ask us to delete it.
          </p>

          <h2>Counting visits</h2>
          <p>
            To learn which pages are useful, the site sends a small note to our own server each time a page loads, and when someone taps a phone number, a store link,
            or directions. It records the page, the site that sent you here (if any), campaign tags in the link (if any), whether you&apos;re on a phone, tablet, or
            computer, and your country and state.
          </p>
          <p>
            To count unique visitors without identifying anyone, your internet address and browser details are combined with a random value that changes every day
            and is then deleted, and only the scrambled result is kept. Your internet address itself is never saved. Visit records are deleted after 13 months.
          </p>

          <h2>Spam protection</h2>
          <p>
            Our forms use Vercel BotID, which runs a check in your browser to tell people from automated bots, and may store a short-lived security cookie to do it. Its result helps us sort out spam.
            It doesn&apos;t stop a person from sending a message.
          </p>

          <h2>Who helps us run the site</h2>
          <p>We share information only with the services that run this website for us, and only what each one needs:</p>
          <ul>
            <li>Vercel hosts the website and runs the spam check.</li>
            <li>Neon stores the website database.</li>
            <li>Resend delivers the emails the website sends.</li>
          </ul>
          <p>
            The forecast on the snow report comes from the National Weather Service. Our server fetches it, so your browser doesn&apos;t contact them. Links to
            directions, Facebook, and the online store take you to those sites, where their own privacy terms apply.
          </p>

          <h2>Staff sign-in</h2>
          <p>
            The staff area of this site uses a sign-in cookie for Pomerelle staff only. Visitors to the public pages never receive it.
          </p>

          <h2>Children</h2>
          <p>
            This website isn&apos;t meant to collect information from children under 13. If you think a child has sent us their information, contact us and
            we&apos;ll delete it.
          </p>

          <h2>Your choices</h2>
          <p>
            You can ask us what we hold about you, ask us to correct it, or ask us to delete it. Email{" "}
            <a href={`mailto:${b.email}`}>{b.email}</a> or call <a href={telHref(b.phone)}>{b.phone}</a>.
          </p>

          <h2>Changes</h2>
          <p>If we change how this website handles information, we&apos;ll update this page and the date at the top.</p>

          <p>
            {b.name}
            <br />
            {b.street}, {b.city}, {b.region} {b.postalCode}
          </p>
        </div>
      </div>
    </>
  );
}
