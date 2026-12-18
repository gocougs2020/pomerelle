import Link from "next/link";
import { storeLinks } from "@/content/store";
import { directionsHref, telHref } from "@/lib/contact-links";
import { getBusiness, getOperations } from "@/lib/settings";
import { navGroups, secondaryLinks } from "./nav";

export async function SiteFooter() {
  const [b, ops] = await Promise.all([getBusiness(), getOperations()]);
  return (
    <footer className="bg-night-deep text-white/85">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-14 pb-10 sm:px-6 md:grid-cols-[1.2fr_1fr] lg:grid-cols-[1.1fr_1fr_1.6fr]">
        <div>
          <p className="type-display text-4xl text-white">Pomerelle</p>
          <p className="mt-3 max-w-xs">Winter&apos;s better up here. Family-owned skiing and snowboarding in the Albion Mountains of southern Idaho.</p>
          <address className="mt-6 not-italic">
            <a href={directionsHref(b.street, b.city, b.region, b.postalCode)} className="text-white underline decoration-white/40 hover:decoration-white">
              {b.street}
              <br />
              {b.city}, {b.region} {b.postalCode}
            </a>
          </address>
          <dl className="mt-5 space-y-1.5">
            <div className="flex gap-2">
              <dt className="w-24 shrink-0 text-white/65">Office</dt>
              <dd>
                <a href={telHref(b.phone)} className="text-white underline decoration-white/40 hover:decoration-white">
                  {b.phone}
                </a>
              </dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-24 shrink-0 text-white/65">Snow line</dt>
              <dd>
                <a href={telHref(b.snowPhone)} className="text-white underline decoration-white/40 hover:decoration-white">
                  {b.snowPhone}
                </a>
              </dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-24 shrink-0 text-white/65">Email</dt>
              <dd>
                <a href={`mailto:${b.email}`} className="text-white underline decoration-white/40 hover:decoration-white">
                  {b.email}
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <h2 className="type-headline text-xl text-sun">Hours</h2>
          <dl className="mt-3 space-y-3">
            <div>
              <dt className="text-white/65">Day skiing</dt>
              <dd className="text-white">{ops.dayHours}</dd>
            </div>
            <div>
              <dt className="text-white/65">Night skiing</dt>
              <dd className="text-white">{ops.nightHours}</dd>
            </div>
          </dl>
          {ops.scheduleNote ? <p className="mt-3 text-sm text-white/75">{ops.scheduleNote}</p> : null}
          <div className="mt-6 flex flex-wrap gap-2">
            <a href={storeLinks.tickets} className="btn btn-sun">
              Buy tickets
            </a>
            <a href={storeLinks.account} className="btn btn-ghost text-white">
              Reload your card
            </a>
          </div>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 md:col-span-2 lg:col-span-1">
          {navGroups.map((g) => (
            <div key={g.href}>
              <h2 className="type-label text-white">{g.label}</h2>
              <ul className="mt-2 space-y-1">
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="inline-block py-1 text-white/80 no-underline hover:text-white hover:underline">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h2 className="type-label text-white">Pomerelle</h2>
            <ul className="mt-2 space-y-1">
              {secondaryLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-block py-1 text-white/80 no-underline hover:text-white hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
              {b.facebookUrl ? (
                <li>
                  <a href={b.facebookUrl} className="inline-block py-1 text-white/80 no-underline hover:text-white hover:underline">
                    Facebook
                  </a>
                </li>
              ) : null}
              {b.instagramUrl ? (
                <li>
                  <a href={b.instagramUrl} className="inline-block py-1 text-white/80 no-underline hover:text-white hover:underline">
                    Instagram
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-sm text-white/60 sm:px-6">
          <p>{b.name}. Tickets, passes, and accounts are sold through our online store.</p>
          <Link href="/admin" className="text-white/60 underline hover:text-white" prefetch={false}>
            Staff sign-in
          </Link>
        </div>
      </div>
    </footer>
  );
}
