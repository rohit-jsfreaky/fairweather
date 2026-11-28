# Fairweather

**Pick the date that history says stays dry.** Choose the place and the dates you're weighing for an outdoor day (a
wedding, a race, a festival, a school sports day). Fairweather reads 30 years of daily weather there and shows, for
each date, how often it was wet, washed out, hot or gusty, and when the sun set. Then it makes:

- a date comparison (PDF, A4): the driest date in words, every date side by side, the whole year as a chart, and what
  history can't tell you
- an email to the client: the dates from driest, one sentence each, and the plan B to book anyway
- a date card (PNG, 1080 × 1080): the chosen date's odds and where it sits in the year

Built with [Hyper Elements](https://github.com/hyper-elements/hyper-elements) for the Hyper Elements Template Challenge.

**Live:** https://fairweather.rohitkashyapmrt.workers.dev

![Fairweather comparing four Saturdays in Como: 25 September is the driest](media/plan.png)

## Why this exists

A venue gets booked a year ahead, long before any forecast exists, so people dig through old weather to choose. On
r/weddingplanning: "I researched the weather history going back several years to back up our intuition"
([15yn3bf](https://www.reddit.com/r/weddingplanning/comments/15yn3bf/)), and "I picked the statistically least likely
weekend for rain out of the whole year for my wedding…" ([Jul 2026](https://www.reddit.com/r/weddingplanning/comments/1v8c2x9/)),
whose forecast then said rain anyway. The replies all land on the same advice: have a back-up
([r/Chicagoweddings](https://www.reddit.com/r/Chicagoweddings/comments/1qjijjr/)). Fairweather does the digging properly
for your actual dates, and says plainly that odds aren't a forecast, so the plan B gets booked.

**A real example.** Como, Lombardy, four Saturdays in 2027, from Open-Meteo's history 1996–2025:

| Date | Wet day (≥1 mm) | Washout (≥10 mm) | Typical | ≥30 °C | Sunset |
|---|---|---|---|---|---|
| Sat 25 Sep | 30% | 13% | 14–21 °C | 0% | 18:15 |
| Sat 4 Sep | 38% | 14% | 16–24 °C | 0% | 18:55 |
| Sat 22 May | 44% | 16% | 12–22 °C | 2% | 19:56 |
| Sat 12 Jun | 51% | 18% | 16–25 °C | 14% | 20:14 |

June, the classic choice, was the wettest of the four.

| Comparison | Email | Card |
|---|---|---|
| ![Comparison](media/report.png) | ![Email](media/brief.png) | ![Card](media/card.png) |

The landing page (7 sections with an FAQ): [media/landing.png](media/landing.png). On a phone:
[media/mobile.png](media/mobile.png) and [media/mobile-plan.png](media/mobile-plan.png). The sample comparison:
[public/landing/date-comparison.pdf](public/landing/date-comparison.pdf).

## How it works

| Step | What happens |
|---|---|
| **Place** | Open-Meteo's geocoding API finds the town or village. |
| **History** | Open-Meteo's historical weather API, daily: max/min temperature, precipitation, hours of precipitation, max gusts and sunset, for the last 30 full years (one request, about 11,000 days). |
| **Odds** | `templates/_shared/wx.ts`: for each candidate date, every day within 3 days of it in every year (about 210 days, lined up on a 365-day calendar so leap years don't shift it): % wet days (≥1 mm), % washouts (≥10 mm), median high and low, % days ≥30 °C, % days with gusts ≥50 km/h, the typical hours of rain on a wet day, and the sunset. The year chart is the wet-day chance for each of 52 weeks. |
| **Rank** | Driest first; ties go to fewer washouts, then fewer gusty days. |
| **Send** | Preview and download the comparison, the email and the card. |

## How Hyper Elements is used

The three outputs are **Hyper Elements templates** in `templates/`. The app renders them in the browser
(`src/lib/render-route.ts`, so the site runs on Cloudflare as static files), and the CLI renders the same files.

- **Typed fields with rules:** every percentage is a whole number 0–100, sunsets look like `18:15`, one to six dates,
  52 weekly points, the years from 1940 on. Values outside the rules stop the render with the field and the reason.
- **The year chart is Hyper Elements `Svg` + `Rect`:** 52 bars, the candidate dates' weeks darker; one component draws
  it in the PDF and in the PNG.
- **`<Document>` + `renderPdf()`** for the A4 comparison in DM Serif Display and Lato: the recommendation, a table of
  dates with bars, the year chart, and a "what history can't tell you" box.
- **`<Email>`** for the client brief, with lint (`lang`, `contrast`, `link-text`), the email client checks and preview
  text required.
- **`<Canvas>` + `renderImage()`** for the 1080 × 1080 card, with `image/overflow`, `image/glyph` and `image/fit`
  required; long dates step down through `fit` sizes.
- **Values files + CLI:** `npm run sheets` turns `docs/sample.json` into values files with `hyper-elements design
  new`, then renders all three with `hyper-elements render`.

## Run it

Needs Node 22.6+.

```bash
npm install
npm run dev            # http://localhost:3000 (landing) and /plan (the dashboard)
```

```bash
npm test               # day-of-year, the ±3-day window, wrap at new year, the real Como sample (4 tests)
npm run check          # check the three templates with their example
npm run sheets         # docs/sample.json → renders/docs/ (comparison PDF, email, card PNG)
npm run sample         # rebuild the sample (add --fetch to ask Open-Meteo again)
npm run preview:email  # the email as each email client draws it
npm run build && npx wrangler dev   # the static site, served the way Cloudflare does
```

## Sample data

`public/samples/como.json` is Open-Meteo's historical weather API answer for Como (45.808, 9.083), daily, 1996–2025,
fetched 28 November 2026. Weather data by [Open-Meteo.com](https://open-meteo.com/), CC BY 4.0 (reanalysis: ERA5,
ERA5-Land, ECMWF IFS); Open-Meteo's free API is for non-commercial use. The couple (Giulia & Sam) and the planner
(Lakeside Events) are made up. Fairweather is not affiliated with Open-Meteo. History, not a forecast.

## License

MIT for the code. Fonts: DM Serif Display and Lato, SIL Open Font License 1.1.
