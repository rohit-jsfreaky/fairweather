/**
 * What every Fairweather template shares: the fields (a place, up to six candidate dates with their 30-year odds,
 * the wet-day chance for each week of the year), an almanac look (serif headings, rain blue), and the year chart:
 * 52 bars drawn as an Svg, the candidate dates marked, the same in the PDF and the image.
 */
import { Rect, Svg, defineTheme, prop } from "@hyper-elements/react";
import sample from "./example.ts";

const pctField = (label: string) => prop.number({ label, required: true, min: 0, max: 100, integer: true });

export const fields = {
  event: prop.text({ label: "Event", required: true, maxLength: 60 }),
  host: prop.text({ label: "For", maxLength: 40 }),
  planner: prop.text({ label: "Planner", maxLength: 40 }),
  place: prop.text({ label: "Place", required: true, maxLength: 80 }),
  latitude: prop.number({ label: "Latitude", required: true, min: -90, max: 90 }),
  longitude: prop.number({ label: "Longitude", required: true, min: -180, max: 180 }),
  elevation: prop.number({ label: "Elevation (m)", integer: true }),
  from: prop.number({ label: "History from (year)", required: true, min: 1940, integer: true }),
  to: prop.number({ label: "History to (year)", required: true, min: 1940, integer: true }),
  date: prop.date({ label: "Made on", required: true }),
  best: prop.date({ label: "Driest date" }),
  dates: prop.list(
    prop.object(
      {
        date: prop.date({ label: "Date", required: true }),
        samples: prop.number({ label: "Days compared", required: true, min: 0, integer: true }),
        years: prop.number({ label: "Years", required: true, min: 0, integer: true }),
        wet: pctField("Wet days (≥1 mm), %"),
        washout: pctField("Washouts (≥10 mm), %"),
        rainHours: prop.number({ label: "Hours of rain on a wet day (median)", required: true, min: 0, max: 24, integer: true }),
        high: prop.number({ label: "Typical high, °C", required: true, integer: true }),
        low: prop.number({ label: "Typical low, °C", required: true, integer: true }),
        hot: pctField("Days ≥30 °C, %"),
        gusty: pctField("Gusts ≥50 km/h, %"),
        sunset: prop.text({ label: "Sunset (local)", pattern: "^\\d{2}:\\d{2}$" }),
      },
      { label: "Candidate date" },
    ),
    { label: "Candidate dates", required: true, min: 1, max: 6 },
  ),
  weeks: prop.list(prop.object({ week: prop.number({ label: "Week", required: true, min: 1, max: 53, integer: true }), md: prop.text({ label: "Month-day", required: true, pattern: "^\\d{2}-\\d{2}$" }), wet: pctField("Wet days, %") }, { label: "Week" }), { label: "Wet-day chance by week", max: 53 }),
};

export type OddsV = { date: string; samples: number; years: number; wet: number; washout: number; rainHours: number; high: number; low: number; hot: number; gusty: number; sunset?: string };
export type Values = { event: string; host?: string; planner?: string; place: string; latitude: number; longitude: number; elevation?: number; from: number; to: number; date: string; best?: string; dates: OddsV[]; weeks: Array<{ week: number; md: string; wet: number }> };

/** The sample: Como, Italy, Open-Meteo history 1996–2025, four Saturdays in 2027. */
export const example = sample as unknown as Values;

/* ---------- look: an almanac ---------- */

export const INK = "#182630";
export const INK2 = "#3C4A55";
export const MUTED = "#5B6874";
export const LINE = "#D8E0E6";
export const WASH = "#F2F6F8";
export const PAPER = "#FFFFFF";
export const RAIN = "#2C6E9B";
export const RAIN_SOFT = "#DCEAF4";
export const STORM = "#173F62";
export const SUN = "#B7860B";
export const SUN_SOFT = "#FBF1D6";

export const SERIF = "'DM Serif Display', Georgia, serif";
export const SANS = "Lato, 'Helvetica Neue', Arial, sans-serif";

export const FONT_FILES = [
  { family: "DM Serif Display", src: "../fonts/DMSerifDisplay-Regular.ttf", weight: 400 },
  { family: "Lato", src: "../fonts/Lato-Regular.ttf", weight: 400 },
  { family: "Lato", src: "../fonts/Lato-Bold.ttf", weight: 700 },
  { family: "Lato", src: "../fonts/Lato-Black.ttf", weight: 900 },
];
// The email loads its fonts from a CDN (Fontsource, OFL); clients that block web fonts fall back to Georgia/Arial.
const CDN = "https://cdn.jsdelivr.net/npm/@fontsource";
export const FONT_URLS = [
  { family: "DM Serif Display", src: `${CDN}/dm-serif-display@5.2.7/files/dm-serif-display-latin-400-normal.woff2`, weight: 400 },
  { family: "Lato", src: `${CDN}/lato@5.2.7/files/lato-latin-400-normal.woff2`, weight: 400 },
  { family: "Lato", src: `${CDN}/lato@5.2.7/files/lato-latin-700-normal.woff2`, weight: 700 },
];

export const theme = defineTheme({
  colors: { background: WASH, foreground: INK, primary: RAIN, primaryForeground: PAPER, muted: MUTED, border: LINE, paper: PAPER },
  fonts: { body: SANS, heading: SERIF },
  fontSizes: { body: 16 },
  lineHeights: { body: 1.55 },
  elements: { Heading: { fontWeight: 400, letterSpacing: 0, lineHeight: 1.15, by: { level: { 1: { fontSize: 30, mobile: { fontSize: 26 } }, 2: { fontSize: 21 } } } } },
  styles: {
    label: { fontFamily: SANS, fontWeight: 700, fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: MUTED },
    card: { backgroundColor: PAPER, padding: 28, gap: 16, border: `1px solid ${LINE}` },
  },
});

/* ---------- words ---------- */

export const fullDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const shortDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
export const longDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const span = (v: Values) => `${v.to - v.from + 1} years (${v.from}–${v.to})`;
/** "3 in 10" reads better than 30% for odds. */
export const inTen = (p: number) => `${Math.round(p / 10)} in 10`;
export const ranked = (v: Values) => [...v.dates].sort((a, b) => a.wet - b.wet || a.washout - b.washout || a.gusty - b.gusty);

/** 52 weekly bars of the wet-day chance; the candidate dates' weeks drawn darker. */
export function YearChart({ v, width, height, only }: { v: Values; width: number; height: number; only?: string }) {
  const n = v.weeks.length || 52;
  const gap = Math.max(1, Math.floor(width / n / 5));
  const bar = Math.floor((width - gap * (n - 1)) / n);
  const marked = new Set((only ? [only] : v.dates.map((d) => d.date)).map((date) => Math.min(n, Math.floor((Number(new Date(`2001-${date.slice(5)}T00:00:00Z`)) - Date.UTC(2001, 0, 1)) / 6048e5) + 1)));
  return (
    <Svg width={width} height={height} title={`Chance of a wet day by week of the year in ${v.place}`}>
      {v.weeks.map((w, i) => {
        const h = Math.max(2, Math.round((height * w.wet) / 100));
        return <Rect key={w.week} x={i * (bar + gap)} y={height - h} width={bar} height={h} style={{ fill: marked.has(w.week) ? STORM : RAIN_SOFT }} />;
      })}
    </Svg>
  );
}
