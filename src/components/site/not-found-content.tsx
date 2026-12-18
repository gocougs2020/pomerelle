import Link from "next/link";

/** The body of the 404 page, shared by the site's two not-found files. */
export function NotFoundContent() {
  return (
    <section aria-labelledby="nf-title" className="bg-night text-white">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
        <p className="type-data text-2xl text-sun">404</p>
        <h1 id="nf-title" className="type-display mt-3 max-w-3xl text-[clamp(2.75rem,8vw,5.75rem)]">
          This page isn&apos;t on the map.
        </h1>
        <p className="mt-5 max-w-xl text-lg text-white/90 sm:text-xl">The link may be old, or the page may have moved. These will get you where you&apos;re going.</p>
        <ul className="mt-8 flex flex-wrap gap-3">
          <li>
            <Link href="/conditions" className="btn btn-sun">
              Snow report
            </Link>
          </li>
          <li>
            <Link href="/tickets" className="btn btn-ghost text-white">
              Lift tickets
            </Link>
          </li>
          <li>
            <Link href="/events" className="btn btn-ghost text-white">
              Events
            </Link>
          </li>
          <li>
            <Link href="/" className="btn btn-ghost text-white">
              Home page
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
