import type { MountainWeather } from "@/lib/weather";
import { formatDateTime } from "@/lib/time";
import { WeatherIcon } from "./weather-icon";

/** The NWS forecast for the mountain's grid point, day by day. */
export function Forecast({
  weather,
  days = 7,
  tone = "light",
  layout = "grid",
}: {
  weather: MountainWeather | null;
  days?: number;
  tone?: "light" | "dark";
  layout?: "grid" | "list";
}) {
  const dark = tone === "dark";
  if (!weather || !weather.days.length) {
    return (
      <p className={dark ? "text-white/80" : "text-slate"}>
        The forecast isn&apos;t available right now.{" "}
        <a href="https://forecast.weather.gov/MapClick.php?lat=42.3206&lon=-113.6161" className="underline">
          See the National Weather Service forecast
        </a>
        .
      </p>
    );
  }
  const list = weather.days.slice(0, days);
  return (
    <div>
      <ul style={{ "--days": list.length } as React.CSSProperties} className={`grid grid-cols-1 gap-px overflow-hidden rounded-sign ${layout === "grid" ? "sm:grid-cols-2 lg:[grid-template-columns:repeat(var(--days),minmax(0,1fr))]" : ""} ${dark ? "bg-white/15" : "bg-line"}`}>
        {list.map((d) => (
          <li
            key={d.name}
            className={`flex items-center gap-4 px-4 py-3 ${layout === "grid" ? "lg:flex-col lg:items-start lg:gap-2 lg:px-3 lg:py-4" : ""} ${dark ? "bg-night" : "bg-white"}`}
          >
            <WeatherIcon icon={d.icon} className={`size-9 shrink-0 ${dark ? "text-sky" : "text-slate"}`} />
            <div className="min-w-0 flex-1">
              <p className="type-label">{d.name}</p>
              <p className={`text-sm leading-snug ${dark ? "text-white/80" : "text-slate"}`}>{d.summary}</p>
              {d.snowNote ? <p className={`mt-1 text-sm font-semibold ${dark ? "text-sun" : "text-pine-deep"}`}>{d.snowNote}</p> : null}
            </div>
            <p className={`type-data shrink-0 text-right text-xl ${layout === "grid" ? "lg:text-left" : ""}`}>
              {d.high !== null ? (
                <>
                  <span className="sr-only">High </span>
                  {d.high}&deg;
                </>
              ) : null}
              {d.low !== null ? (
                <span className={`text-base ${d.high !== null ? "ml-1.5" : ""} ${dark ? "text-white/65" : "text-slate"}`}>
                  <span className={d.high !== null ? "sr-only" : "type-label mr-1 text-sm"}>Low </span>
                  {d.low}&deg;
                </span>
              ) : null}
            </p>
          </li>
        ))}
      </ul>
      <p className={`mt-3 text-sm ${dark ? "text-white/70" : "text-slate"}`}>
        National Weather Service forecast for the upper mountain, issued {formatDateTime(new Date(weather.issuedAt))}.
        {weather.stale ? " This is the last forecast we could load; a newer one should appear shortly." : null}
      </p>
    </div>
  );
}
