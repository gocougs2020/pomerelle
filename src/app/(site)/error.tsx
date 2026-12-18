"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Shown if a page fails to load. Keeps the header and footer so visitors can move on. */
export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section aria-labelledby="err-title" className="bg-night text-white">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
        <h1 id="err-title" className="type-display max-w-3xl text-[clamp(2.75rem,8vw,5.75rem)]">
          This page didn&apos;t load.
        </h1>
        <p className="mt-5 max-w-xl text-lg text-white/90">Something went wrong on our end. Try again in a moment, or head back to the home page.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={() => retry()} className="btn btn-sun">
            Try again
          </button>
          <Link href="/" className="btn btn-ghost text-white">
            Home page
          </Link>
        </div>
      </div>
    </section>
  );
}
