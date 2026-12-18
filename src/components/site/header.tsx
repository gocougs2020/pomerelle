import Link from "next/link";
import { getConditions } from "@/lib/conditions";
import { Logo } from "./logo";
import { MenuButton } from "./menu-button";
import { buyTicketsHref, navGroups, secondaryLinks } from "./nav";

export async function SiteHeader() {
  const { report } = await getConditions();

  return (
    <header className="sticky top-0 z-50 bg-night text-white [--header-h:4.25rem] sm:[--header-h:4.75rem]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-sun focus:px-4 focus:py-2 focus:text-ink"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-[var(--header-h)] max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="ml-6 hidden lg:block">
          <ul className="flex items-center gap-1">
            {navGroups.map((g) => (
              <li key={g.href}>
                <Link href={g.href} className="type-label rounded-full px-3 py-2 text-[0.95rem] text-white/90 no-underline hover:bg-white/10 hover:text-white">
                  {g.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {report ? (
            <Link
              href="/conditions"
              className="hidden items-baseline gap-3 rounded-full bg-white/8 px-3.5 py-1.5 text-white no-underline ring-1 ring-white/15 hover:bg-white/14 sm:inline-flex"
            >
              <span className="sr-only">Snow report: </span>
              <span className="flex items-baseline gap-1">
                <span className="type-data text-lg text-sun">{report.newSnow24h}&#8243;</span>
                <span className="type-label text-xs text-white/75">new</span>
              </span>
              <span className="flex items-baseline gap-1">
                <span className="type-data text-lg">{report.baseDepth}&#8243;</span>
                <span className="type-label text-xs text-white/75">base</span>
              </span>
            </Link>
          ) : null}
          <a href={buyTicketsHref} className="btn btn-sun hidden !min-h-10 !px-4 text-[0.95rem] xs:inline-flex">
            Buy tickets
          </a>
          <MenuButton groups={navGroups} extra={secondaryLinks} buyHref={buyTicketsHref} />
        </div>
      </div>
    </header>
  );
}
