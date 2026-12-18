import "server-only";
import { eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { appSettings } from "@/db/schema";

/**
 * Forecast for Pomerelle from the National Weather Service (free, public domain,
 * no key). Grid cell PIH 64,28 sits at about 8,200 ft, mid-mountain.
 */
const NWS_BASE = "https://api.weather.gov/gridpoints/PIH/64,28";
const USER_AGENT = "(pomerelle.com, info@pomerelle.com)";
const CACHE_KEY = "weather-cache";

export type WeatherIcon = "sun" | "partly" | "cloud" | "snow" | "heavy-snow" | "rain" | "wind" | "fog" | "moon" | "partly-night";

export type ForecastDay = {
  name: string;
  high: number | null;
  low: number | null;
  summary: string;
  detail: string;
  wind: string;
  icon: WeatherIcon;
  snowNote: string | null;
};

export type MountainWeather = {
  days: ForecastDay[];
  /** Expected new snow, in inches, rounded to the nearest half inch. */
  snowNext24h: number;
  snowNext72h: number;
  issuedAt: string;
  fetchedAt: string;
  /** True when this is the last good forecast because the latest fetch failed. */
  stale: boolean;
};

type NwsPeriod = {
  name: string;
  isDaytime: boolean;
  temperature: number;
  windSpeed: string;
  windDirection: string;
  shortForecast: string;
  detailedForecast: string;
  icon: string;
};

export function iconFor(shortForecast: string, isDaytime: boolean): WeatherIcon {
  const f = shortForecast.toLowerCase();
  if (/heavy snow|blizzard/.test(f)) return "heavy-snow";
  if (/snow|flurr/.test(f)) return "snow";
  if (/rain|drizzle|shower/.test(f)) return "rain";
  if (/fog|haze|smoke/.test(f)) return "fog";
  if (/wind|breezy|blustery/.test(f) && !/cloud|sunny|clear/.test(f)) return "wind";
  if (/partly|mostly sunny|mostly clear/.test(f)) return isDaytime ? "partly" : "partly-night";
  if (/cloud|overcast/.test(f)) return "cloud";
  return isDaytime ? "sun" : "moon";
}

/** Pulls "new snow accumulation of 2 to 4 inches" style phrases out of the NWS text. */
export function snowNoteFrom(text: string): string | null {
  const m = /(new snow accumulation[^.]*|snow accumulation[^.]*|little or no snow accumulation[^.]*)\./i.exec(text);
  if (!m) return null;
  const note = m[1].trim();
  return note.charAt(0).toUpperCase() + note.slice(1);
}

/** Combines NWS day and night periods into one row per day. */
export function toDays(periods: NwsPeriod[]): ForecastDay[] {
  const days: ForecastDay[] = [];
  for (let i = 0; i < periods.length && days.length < 7; i++) {
    const p = periods[i];
    const next = periods[i + 1];
    if (p.isDaytime) {
      const night = next && !next.isDaytime ? next : undefined;
      days.push({
        name: p.name,
        high: p.temperature,
        low: night?.temperature ?? null,
        summary: p.shortForecast,
        detail: p.detailedForecast,
        wind: `${p.windDirection} ${p.windSpeed}`,
        icon: iconFor(p.shortForecast, true),
        snowNote: snowNoteFrom(`${p.detailedForecast} ${night?.detailedForecast ?? ""}`),
      });
      if (night) i++;
    } else {
      days.push({
        name: p.name,
        high: null,
        low: p.temperature,
        summary: p.shortForecast,
        detail: p.detailedForecast,
        wind: `${p.windDirection} ${p.windSpeed}`,
        icon: iconFor(p.shortForecast, false),
        snowNote: snowNoteFrom(p.detailedForecast),
      });
    }
  }
  return days;
}

/** Sums the grid's snowfall amounts (millimetres per period) that start within the window. */
export function snowfallInches(values: { validTime: string; value: number | null }[], hours: number, now = Date.now()): number {
  const end = now + hours * 3600_000;
  let mm = 0;
  for (const v of values) {
    const start = Date.parse(v.validTime.split("/")[0]);
    if (start >= now - 3600_000 && start < end) mm += v.value ?? 0;
  }
  return Math.round((mm / 25.4) * 2) / 2;
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/geo+json" },
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`NWS ${res.status} for ${url}`);
  return (await res.json()) as T;
}

async function fetchFromNws(): Promise<MountainWeather> {
  const [forecast, grid] = await Promise.all([
    fetchJson<{ properties: { periods: NwsPeriod[]; updateTime?: string; generatedAt?: string } }>(`${NWS_BASE}/forecast`),
    fetchJson<{ properties: { snowfallAmount: { values: { validTime: string; value: number | null }[] } } }>(NWS_BASE),
  ]);
  const values = grid.properties.snowfallAmount?.values ?? [];
  return {
    days: toDays(forecast.properties.periods),
    snowNext24h: snowfallInches(values, 24),
    snowNext72h: snowfallInches(values, 72),
    issuedAt: forecast.properties.updateTime ?? forecast.properties.generatedAt ?? new Date().toISOString(),
    fetchedAt: new Date().toISOString(),
    stale: false,
  };
}

/**
 * Public, cached for 30 minutes. If the weather service is down, serves the
 * last good forecast (marked stale) instead of an empty panel.
 */
export async function getMountainWeather(): Promise<MountainWeather | null> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 1800, expire: 86_400 });
  cacheTag("weather");
  try {
    const fresh = await fetchFromNws();
    await db
      .insert(appSettings)
      .values({ key: CACHE_KEY, value: fresh })
      .onConflictDoUpdate({ target: appSettings.key, set: { value: fresh, updatedAt: sql`now()` } })
      .catch((err) => console.error("weather: could not store last good forecast", err));
    return fresh;
  } catch (err) {
    console.error("weather: NWS fetch failed, using last good forecast", err);
    try {
      const [row] = await db.select({ value: appSettings.value }).from(appSettings).where(eq(appSettings.key, CACHE_KEY));
      return row ? { ...(row.value as MountainWeather), stale: true } : null;
    } catch {
      return null;
    }
  }
}
