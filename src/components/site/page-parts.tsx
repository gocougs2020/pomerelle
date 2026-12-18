import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Photo } from "@/content/photos";
import type { PriceRow } from "@/content/prices";
import { navGroups } from "./nav";

/**
 * The top of every inside page: a night-blue band with the page title, a
 * short intro, the main actions, and links to the other pages in the same
 * part of the site. A photo sits behind it when the page has a good one.
 */
export function PageHero({
  title,
  intro,
  photo,
  photoPosition = "center",
  actions,
  path,
  children,
}: {
  title: ReactNode;
  intro?: ReactNode;
  photo?: Photo;
  photoPosition?: string;
  actions?: ReactNode;
  /** This page's path, to mark it in the section links. */
  path: string;
  children?: ReactNode;
}) {
  const group = navGroups.find((g) => g.links.some((l) => l.href === path));
  const siblings = group?.links.filter((l) => !l.href.includes("#")) ?? [];
  return (
    <section aria-labelledby="page-title" className="relative isolate overflow-hidden bg-night text-white">
      {photo ? (
        <>
          <Image
            src={photo.src}
            alt=""
            fill
            preload
            sizes="100vw"
            placeholder="blur"
            className="-z-20 object-cover opacity-80"
            style={{ objectPosition: photoPosition }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-r from-night via-night/85 to-night/25 max-md:bg-gradient-to-b max-md:from-night/75 max-md:to-night"
          />
        </>
      ) : null}
      <div className="mx-auto max-w-7xl px-4 pt-10 pb-12 sm:px-6 sm:pt-14 lg:pt-20 lg:pb-16">
        {siblings.length > 1 ? (
          <nav aria-label={`${group?.label} pages`} className="mb-8 lg:mb-10">
            <ul className="flex flex-wrap gap-2">
              {siblings.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={l.href === path ? "page" : undefined}
                    className="type-label inline-flex min-h-10 items-center rounded-full px-4 text-[0.95rem] text-white/85 no-underline ring-1 ring-white/25 hover:bg-white/10 hover:text-white aria-[current=page]:bg-white aria-[current=page]:text-night aria-[current=page]:ring-white"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        <h1 id="page-title" className="type-display max-w-4xl text-[clamp(2.75rem,8vw,5.75rem)]">
          {title}
        </h1>
        {intro ? <div className="mt-5 max-w-2xl text-lg text-white/90 sm:text-xl">{intro}</div> : null}
        {actions ? <div className="mt-8 flex flex-wrap gap-3">{actions}</div> : null}
        {children}
      </div>
    </section>
  );
}

/** A band of page content with a display heading. */
export function Section({
  id,
  title,
  intro,
  tone = "snow",
  aside,
  children,
}: {
  id: string;
  title: ReactNode;
  intro?: ReactNode;
  tone?: "snow" | "frost" | "night";
  /** Something to sit at the right of the heading, like a store link. */
  aside?: ReactNode;
  children: ReactNode;
}) {
  const bg = tone === "frost" ? "bg-frost" : tone === "night" ? "bg-night text-white" : "";
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-24 ${bg}`}>
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <h2 id={`${id}-title`} className={`type-display text-[clamp(2rem,4.5vw,3.25rem)] ${tone === "night" ? "" : "text-night"}`}>
            {title}
          </h2>
          {aside}
        </div>
        {intro ? <div className={`measure mt-4 text-lg ${tone === "night" ? "text-white/85" : "text-ink"}`}>{intro}</div> : null}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

/**
 * A price list as a real table, so prices read correctly in a screen reader.
 * "online-window" shows both prices; "price" shows one.
 */
export function PriceTable({
  caption,
  sub,
  rows,
  columns = "price",
  priceHeading = "Price",
}: {
  caption: string;
  sub?: string;
  rows: PriceRow[];
  columns?: "online-window" | "price";
  priceHeading?: string;
}) {
  return (
    <div className="overflow-hidden rounded-sign bg-white ring-1 ring-line">
      <table className="w-full border-collapse text-left">
        <caption className="bg-night px-4 py-3 text-left text-white sm:px-5">
          <span className="type-headline block text-xl">{caption}</span>
          {sub ? <span className="mt-0.5 block text-sm text-white/80">{sub}</span> : null}
        </caption>
        <thead>
          <tr className="border-b border-line text-sm text-slate">
            <th scope="col" className="px-4 py-2.5 font-semibold sm:px-5">
              <span className="sr-only">Ticket</span>
            </th>
            {columns === "online-window" ? (
              <>
                <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                  Online
                </th>
                <th scope="col" className="py-2.5 pr-4 pl-3 text-right font-semibold sm:pr-5">
                  At the window
                </th>
              </>
            ) : (
              <th scope="col" className="py-2.5 pr-4 pl-3 text-right font-semibold sm:pr-5">
                {priceHeading}
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((r) => (
            <tr key={r.label}>
              <th scope="row" className="px-4 py-3 align-top font-normal sm:px-5">
                <span className="font-semibold text-ink">{r.label}</span>
                {r.detail ? <span className="block text-sm text-slate">{r.detail}</span> : null}
              </th>
              {columns === "online-window" ? (
                <>
                  <td className="type-data px-3 py-3 text-right align-top text-2xl text-pine-deep">{r.online}</td>
                  <td className="type-data py-3 pr-4 pl-3 text-right align-top text-xl text-slate sm:pr-5">{r.window}</td>
                </>
              ) : (
                <td className="type-data py-3 pr-4 pl-3 text-right align-top text-2xl text-night sm:pr-5">{r.price}</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A short aside that matters: a rule, a requirement, a heads-up. */
export function Note({ title, children, tone = "sun" }: { title?: string; children: ReactNode; tone?: "sun" | "sky" }) {
  return (
    <div className={`rounded-sign border-l-4 px-5 py-4 ${tone === "sun" ? "border-sun bg-sun-soft/60" : "border-sky-deep bg-frost"}`}>
      {title ? <p className="type-headline text-lg text-night">{title}</p> : null}
      <div className={`text-ink ${title ? "mt-1" : ""} [&_a]:font-semibold [&_a]:text-night [&_a]:underline`}>{children}</div>
    </div>
  );
}

/** Questions and answers that open in place. */
export function Faq({ items }: { items: { q: string; a: ReactNode }[] }) {
  return (
    <div className="divide-y divide-line rounded-sign bg-white ring-1 ring-line">
      {items.map((item) => (
        <details key={item.q} className="group px-4 sm:px-5">
          <summary className="type-headline flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg text-night [&::-webkit-details-marker]:hidden">
            {item.q}
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 transition-transform group-open:rotate-45" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </summary>
          <div className="measure pb-5 text-ink [&_a]:font-semibold [&_a]:text-night [&_a]:underline [&_p+p]:mt-3">{item.a}</div>
        </details>
      ))}
    </div>
  );
}

/** Structured data for search engines. Only ever given our own trusted objects. */
export function JsonLd({ data }: { data: object }) {
  // Escape "<" so text inside the data can never close the script tag.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
