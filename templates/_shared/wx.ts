/**
 * Thirty years of daily weather for one place (Open-Meteo's historical archive, ERA5 reanalysis) turned into the
 * odds an event planner asks about for each candidate date: how often it was wet, how often a washout, how warm, how
 * gusty, and when the sun set. History, not a forecast. Pure, no imports: the app, the sample script, the templates
 * and the tests share it. API: archive-api.open-meteo.com/v1/archive (daily).
 */

export type Daily = { time: string[]; temperature_2m_max: Array<number | null>; temperature_2m_min: Array<number | null>; precipitation_sum: Array<number | null>; precipitation_hours: Array<number | null>; wind_gusts_10m_max: Array<number | null>; sunset: Array<string | null> };
export type Archive = { latitude: number; longitude: number; elevation?: number; timezone?: string; daily: Daily };

export const WET_MM = 1; // a "wet day": at least 1 mm (the usual climatology threshold)
export const WASHOUT_MM = 10;
export const GUSTY_KMH = 50;
export const HOT_C = 30;
export const WINDOW = 3; // days either side of the date, every year: 7 days × 30 years = about 210 samples

export const DAILY_FIELDS = "temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_hours,wind_gusts_10m_max,sunset";
export const archiveUrl = (lat: number, lon: number, from: number, to: number) =>
  `https://archive-api.open-meteo.com/v1/archive?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&start_date=${from}-01-01&end_date=${to}-12-31&daily=${DAILY_FIELDS}&timezone=auto`;

/** Day of the year on a 365-day calendar (29 Feb counts as 28 Feb), so the same date lines up every year. */
export function dayOfYear(md: string) {
  const [m, d] = md.split("-").map(Number);
  const before = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334][m - 1];
  return before + Math.min(d, m === 2 ? 28 : 31);
}
const circular = (a: number, b: number) => Math.min(Math.abs(a - b), 365 - Math.abs(a - b));
const pct = (n: number, of: number) => (of ? Math.round((100 * n) / of) : 0);
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : NaN;
};

export type Odds = { date: string; samples: number; years: number; wet: number; washout: number; rainHours: number; high: number; low: number; hot: number; gusty: number; sunset?: string };

/** The odds for one calendar date (YYYY-MM-DD; the year is ignored), from every day within ±WINDOW days of it. */
export function odds(a: Archive, date: string): Odds {
  const target = dayOfYear(date.slice(5));
  const d = a.daily;
  const rows: number[] = [];
  for (let i = 0; i < d.time.length; i++) if (circular(dayOfYear(d.time[i].slice(5)), target) <= WINDOW && d.precipitation_sum[i] !== null) rows.push(i);
  const n = rows.length;
  const num = (k: "temperature_2m_max" | "temperature_2m_min" | "precipitation_hours", i: number) => d[k][i] ?? NaN;
  const exact = rows.filter((i) => d.time[i].slice(5) === date.slice(5)).at(-1);
  return {
    date,
    samples: n,
    years: new Set(rows.map((i) => d.time[i].slice(0, 4))).size,
    wet: pct(rows.filter((i) => d.precipitation_sum[i]! >= WET_MM).length, n),
    washout: pct(rows.filter((i) => d.precipitation_sum[i]! >= WASHOUT_MM).length, n),
    rainHours: Math.round(median(rows.filter((i) => d.precipitation_sum[i]! >= WET_MM).map((i) => num("precipitation_hours", i))) || 0),
    high: Math.round(median(rows.map((i) => num("temperature_2m_max", i)).filter((x) => !Number.isNaN(x)))),
    low: Math.round(median(rows.map((i) => num("temperature_2m_min", i)).filter((x) => !Number.isNaN(x)))),
    hot: pct(rows.filter((i) => (d.temperature_2m_max[i] ?? -99) >= HOT_C).length, n),
    gusty: pct(rows.filter((i) => (d.wind_gusts_10m_max[i] ?? 0) >= GUSTY_KMH).length, n),
    sunset: exact !== undefined ? d.sunset[exact]?.slice(11, 16) : undefined,
  };
}

/** Wet-day chance for every week of the year (52 points), for the year chart. */
export function year(a: Archive) {
  return Array.from({ length: 52 }, (_, w) => {
    const day = 4 + w * 7; // mid-week, day of year
    const md = new Date(Date.UTC(2001, 0, day)).toISOString().slice(5, 10);
    return { week: w + 1, md, wet: odds(a, `2001-${md}`).wet };
  });
}

/** Driest first; a tie goes to fewer washouts, then fewer gusty days. */
export const rank = (xs: Odds[]) => [...xs].sort((a, b) => a.wet - b.wet || a.washout - b.washout || a.gusty - b.gusty);

export type Place = { name: string; region?: string; country?: string; latitude: number; longitude: number; timezone?: string };
export const placeName = (p: Place) => [p.name, p.region, p.country].filter(Boolean).join(", ");

/** The values the three templates take. */
export function toValues(a: Archive, place: Place, dates: string[], meta: { date: string; event?: string; host?: string; planner?: string; from: number; to: number }) {
  const all = dates.slice(0, 6).map((d) => odds(a, d));
  const best = rank(all)[0];
  return {
    event: meta.event?.trim().slice(0, 60) || "Outdoor event",
    host: meta.host?.trim().slice(0, 40) || undefined,
    planner: meta.planner?.trim().slice(0, 40) || undefined,
    place: placeName(place).slice(0, 80),
    latitude: Math.round(place.latitude * 1000) / 1000,
    longitude: Math.round(place.longitude * 1000) / 1000,
    elevation: a.elevation !== undefined ? Math.round(a.elevation) : undefined,
    from: meta.from,
    to: meta.to,
    date: meta.date,
    best: best?.date,
    dates: all,
    weeks: year(a),
  };
}
