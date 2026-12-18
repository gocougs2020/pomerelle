import Image from "next/image";
import Link from "next/link";

/** The split-tree mark from Pomerelle's logo, with the name set in the display face. */
export function Logo({ tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5 rounded-sm no-underline">
      <Image src="/logo-mark-192.png" alt="" width={44} height={44} className="size-10 sm:size-11" preload />
      <span className={`flex flex-col leading-none ${tone === "light" ? "text-white" : "text-night"}`}>
        <span className="type-display text-[1.35rem] sm:text-[1.6rem]">Pomerelle</span>
        <span className="type-label mt-0.5 text-[0.7rem] tracking-[0.04em] opacity-80 sm:text-xs">Albion, Idaho</span>
      </span>
      <span className="sr-only">, home page</span>
    </Link>
  );
}
