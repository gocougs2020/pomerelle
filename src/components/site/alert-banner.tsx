import Link from "next/link";
import { getActiveAlerts } from "@/lib/alerts";
import type { AlertTone } from "@/lib/content-schema";

const toneStyles: Record<AlertTone, string> = {
  info: "bg-sky text-ink",
  powder: "bg-sun text-ink",
  caution: "bg-sun-soft text-ink",
  closure: "bg-alarm text-white",
};

const toneWord: Record<AlertTone, string> = {
  info: "Update",
  powder: "Powder alert",
  caution: "Heads up",
  closure: "Closure",
};

/** Staff-posted notices across the top of every public page. */
export async function AlertBanner() {
  const alerts = await getActiveAlerts();
  if (!alerts.length) return null;
  return (
    <div role="region" aria-label="Mountain alerts">
      {alerts.map((a) => (
        <div key={a.id} className={`${toneStyles[a.tone]}`}>
          <p className="mx-auto flex max-w-7xl flex-wrap items-baseline gap-x-3 gap-y-1 px-4 py-2.5 text-[0.95rem] leading-snug sm:px-6">
            <strong className="type-label text-[0.95rem]">{toneWord[a.tone]}:</strong>
            <span>{a.message}</span>
            {a.linkUrl ? (
              a.linkUrl.startsWith("/") ? (
                <Link href={a.linkUrl} className="font-semibold underline">
                  {a.linkLabel || "Details"}
                </Link>
              ) : (
                <a href={a.linkUrl} className="font-semibold underline">
                  {a.linkLabel || "Details"}
                </a>
              )
            ) : null}
          </p>
        </div>
      ))}
    </div>
  );
}
