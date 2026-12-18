import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-parts";
import { photos } from "@/content/photos";
import { telHref } from "@/lib/contact-links";
import { getBusiness } from "@/lib/settings";
import { JobForm } from "./job-form";

export const metadata: Metadata = {
  title: "Work at Pomerelle",
  description: "Apply to work at Pomerelle Mountain Resort in the Albion Mountains of southern Idaho. Tell us about yourself and the kind of work you're after.",
  alternates: { canonical: "/jobs" },
};

export default async function JobsPage() {
  const b = await getBusiness();
  return (
    <>
      <PageHero
        path="/jobs"
        title="Work at Pomerelle"
        photo={photos.groomer}
        intro={<p>Spend the winter on the mountain. Tell us about yourself and the kind of work you&apos;re after, and we&apos;ll be in touch.</p>}
      />

      <section aria-labelledby="apply-title" className="bg-snow">
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
          <h2 id="apply-title" className="type-display text-[clamp(2rem,4.5vw,3.25rem)] text-night">
            Apply
          </h2>
          <p className="measure mt-3 mb-8 text-lg text-ink">
            Your application goes straight to the office. Questions first? Call{" "}
            <a href={telHref(b.phone)} className="font-semibold text-night underline decoration-sky-deep underline-offset-2 hover:decoration-night">
              {b.phone}
            </a>
            .
          </p>
          <JobForm phone={b.phone} />
        </div>
      </section>
    </>
  );
}
