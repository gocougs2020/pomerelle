"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { NavGroup } from "./nav";

/** The phone menu: a full-height panel that opens below the header. */
export function MenuButton({ groups, extra, buyHref }: { groups: NavGroup[]; extra: { label: string; href: string }[]; buyHref: string }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const pathname = usePathname();
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close after navigating (back and forward included). Links also close it on click, because a
  // same-page link like /lessons#ladies-day doesn't change the pathname.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    // Everything outside the header goes inert, so Tab can't reach the page hidden behind the panel (WCAG 2.4.11).
    const header = buttonRef.current?.closest("header");
    const behind = Array.from(document.body.children).filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el !== header && !el.contains(header ?? null),
    );
    behind.forEach((el) => (el.inert = true));
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      behind.forEach((el) => (el.inert = false));
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-white hover:bg-white/10 lg:hidden"
      >
        <span className="type-label text-base">{open ? "Close" : "Menu"}</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="fixed inset-x-0 top-[var(--header-h)] bottom-0 z-40 overflow-y-auto bg-night text-white lg:hidden"
      >
        <nav aria-label="Main" className="mx-auto max-w-xl px-5 pt-4 pb-12">
          <a href={buyHref} className="btn btn-sun mb-6 w-full text-lg">
            Buy tickets online
          </a>
          <ul className="space-y-6">
            {groups.map((g) => (
              <li key={g.href}>
                <p className="type-headline text-2xl text-sun">{g.label}</p>
                <ul className="mt-2 border-l-2 border-white/15">
                  {g.links.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        aria-current={pathname === l.href ? "page" : undefined}
                        onClick={() => setOpen(false)}
                        className="block py-2.5 pl-4 text-lg text-white/90 no-underline hover:text-white aria-[current=page]:font-bold aria-[current=page]:text-white"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/15 pt-6">
            {extra.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} className="py-2 text-white/85 underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
