/**
 * The report: an A4 PDF comparing the candidate dates for an outdoor event, from 30 years of the place's daily
 * weather. The driest date first in words, then every date side by side, the whole year as a chart, and what history
 * can't tell you (so the plan B gets booked anyway).
 */
import { Column, Document, Heading, PageFooter, Row, Text } from "@hyper-elements/react";
import { template } from "@hyper-elements/react/template";
import { FONT_FILES, INK, INK2, LINE, MUTED, PAPER, RAIN, RAIN_SOFT, SANS, SERIF, STORM, SUN, SUN_SOFT, WASH, YearChart, example, fields, fullDate, inTen, longDate, ranked, shortDate, span, type OddsV, type Values } from "./_shared/doc.tsx";

const W = 682;
const label = { fontFamily: SANS, fontWeight: 700, fontSize: 7.5, letterSpacing: 0.8, textTransform: "uppercase", color: MUTED } as const;
const COLS = [150, 170, 70, 80, 70, 70, 72] as const; // date, wet bar, washout, temps, hot, gusts, sunset

function Bar({ p, width, color }: { p: number; width: number; color: string }) {
  return (
    <Row style={{ width, gap: 6, alignItems: "center" }}>
      <Row style={{ width: width - 34, height: 8, backgroundColor: RAIN_SOFT }}>
        <Column style={{ width: Math.max(1, Math.round(((width - 34) * p) / 100)), height: 8, backgroundColor: color }}>
          <Text style={{ fontSize: 1, color }}> </Text>
        </Column>
      </Row>
      <Text style={{ width: 28, fontWeight: 700, fontSize: 10, textAlign: "right" }}>{`${p}%`}</Text>
    </Row>
  );
}

function DateRow({ d, best }: { d: OddsV; best: boolean }) {
  return (
    <Row style={{ width: W, padding: [8, 0], border: { top: `0.75px solid ${LINE}` }, alignItems: "center", backgroundColor: best ? WASH : PAPER }}>
      <Column style={{ width: COLS[0], padding: [0, 0, 0, best ? 8 : 0], gap: 1 }}>
        <Text style={{ fontWeight: 700, fontSize: 10.5 }}>{shortDate(d.date)}</Text>
        {best ? <Text style={{ ...label, color: RAIN }}>Driest of these</Text> : null}
      </Column>
      <Column style={{ width: COLS[1] }}>
        <Bar p={d.wet} width={COLS[1] - 12} color={RAIN} />
      </Column>
      <Column style={{ width: COLS[2] }}>
        <Text style={{ fontWeight: 700, fontSize: 10, color: d.washout >= 15 ? STORM : INK }}>{`${d.washout}%`}</Text>
      </Column>
      <Column style={{ width: COLS[3] }}>
        <Text style={{ fontSize: 10 }}>{`${d.low}–${d.high} °C`}</Text>
      </Column>
      <Column style={{ width: COLS[4] }}>
        <Text style={{ fontSize: 10, color: d.hot >= 10 ? SUN : INK }}>{`${d.hot}%`}</Text>
      </Column>
      <Column style={{ width: COLS[5] }}>
        <Text style={{ fontSize: 10 }}>{`${d.gusty}%`}</Text>
      </Column>
      <Column style={{ width: COLS[6] }}>
        <Text style={{ fontSize: 10, textAlign: "right" }}>{d.sunset ?? "–"}</Text>
      </Column>
    </Row>
  );
}

export default template({
  id: "fairweather.Report",
  version: "1.0.0",
  label: "Date comparison (PDF)",
  guidance: "Send it with the venue options, or bring it to the planning meeting. History, not a forecast.",
  root: "Document",
  formats: { a4: { size: "A4", orientation: "portrait" } },
  fields,
  example,
  render(input) {
    const v = input as unknown as Values;
    const order = ranked(v);
    const best = order[0];
    const worst = order.at(-1)!;
    const heads = ["Date", "Wet day (≥1 mm)", "Washout", "Low–high", "≥30 °C", "Gusts ≥50", "Sunset"];
    return (
      <Document size="A4" margin={56} title={`Weather history: ${v.event}`} lang="en" fonts={FONT_FILES} style={{ fontFamily: SANS, fontSize: 10, color: INK, gap: 14 }}>
        <Row style={{ width: W, alignItems: "end", padding: [0, 0, 8], border: { bottom: `1.5px solid ${INK}` } }}>
          <Column>
            <Text style={{ ...label, color: RAIN }}>Fairweather · date check</Text>
          </Column>
          <Column style={{ width: 300 }}>
            <Text style={{ ...label, textAlign: "right" }}>{`${v.planner ? `${v.planner} · ` : ""}${longDate(v.date)}`}</Text>
          </Column>
        </Row>
        <Column style={{ width: W, gap: 4 }}>
          <Heading level={1} style={{ fontFamily: SERIF, fontWeight: 400, fontSize: 32, lineHeight: 1.1 }}>
            {v.event}
          </Heading>
          <Text style={{ fontSize: 10.5, color: INK2 }}>{`${v.place} · ${v.latitude}, ${v.longitude}${v.elevation !== undefined ? ` · ${v.elevation} m` : ""} · ${span(v)} of daily weather`}</Text>
        </Column>

        <Column style={{ width: W, gap: 4, padding: [12, 16], backgroundColor: WASH, border: { left: `3px solid ${RAIN}` } }}>
          <Text style={{ fontFamily: SERIF, fontSize: 19, lineHeight: 1.25 }}>{`${fullDate(best.date)} is the driest of your dates.`}</Text>
          <Text style={{ fontSize: 10.5, color: INK2, lineHeight: 1.5 }}>
            {`In the ${span(v)}, the week around it was wet on ${best.wet}% of days (about ${inTen(best.wet)}) and had a washout of 10 mm or more on ${best.washout}%. ${order.length > 1 ? `${shortDate(worst.date)} was the wettest: ${worst.wet}% wet days.` : ""} Typical day: ${best.low}–${best.high} °C${best.sunset ? `, sunset around ${best.sunset}` : ""}.`}
          </Text>
        </Column>

        <Column style={{ width: W, gap: 0 }}>
          <Row style={{ width: W, padding: [0, 0, 5] }}>
            {heads.map((h, i) => (
              <Column key={h} style={{ width: COLS[i] }}>
                <Text style={{ ...label, textAlign: i === 6 ? "right" : "left" }}>{h}</Text>
              </Column>
            ))}
          </Row>
          {order.map((d) => (
            <DateRow key={d.date} d={d} best={d.date === best.date} />
          ))}
          <Text style={{ fontSize: 8, color: MUTED, padding: [6, 0, 0] }}>{`Each date: every day within 3 days of it, in each of ${v.to - v.from + 1} years (about ${best.samples} days). A wet day has at least 1 mm of rain; on a wet day it typically rained for ${best.rainHours} hours. Sunset is from ${v.to}.`}</Text>
        </Column>

        <Column style={{ width: W, gap: 6 }}>
          <Row style={{ width: W, alignItems: "end" }}>
            <Column>
              <Heading level={2} style={{ fontFamily: SERIF, fontWeight: 400, fontSize: 17 }}>
                The whole year
              </Heading>
            </Column>
            <Column style={{ width: 320 }}>
              <Text style={{ ...label, textAlign: "right" }}>Chance of a wet day, week by week · your dates darker</Text>
            </Column>
          </Row>
          <YearChart v={v} width={W} height={110} />
          <Row style={{ width: W }}>
            {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m) => (
              <Column key={m} style={{ width: Math.floor(W / 12) }}>
                <Text style={{ fontSize: 8, color: MUTED }}>{m}</Text>
              </Column>
            ))}
          </Row>
        </Column>

        <Column style={{ width: W, gap: 5, padding: [12, 16], backgroundColor: SUN_SOFT }}>
          <Text style={{ fontWeight: 700, fontSize: 11, color: INK }}>What history can&apos;t tell you</Text>
          {[
            "These are odds from past years, not a forecast. The forecast for the day is worth reading only in the last week.",
            `Even the driest date was wet ${inTen(best.wet)} times in history: book the plan B (tent, indoor room) with the venue now, with the date by which it must be decided.`,
            best.gusty || best.hot ? `Gusts of 50 km/h or more on ${best.gusty}% of days and 30 °C or more on ${best.hot}%: ask the tent supplier about wind, and plan shade and water.` : "Strong gusts and 30 °C days were rare around this date: still ask the tent supplier what wind they stop at.",
          ].map((t) => (
            <Text key={t} style={{ fontSize: 9.5, color: INK2, lineHeight: 1.45 }}>{`·  ${t}`}</Text>
          ))}
        </Column>

        <PageFooter style={{ padding: [8, 0, 0], border: { top: `0.75px solid ${LINE}` } }}>
          <Text style={{ fontSize: 7.5, color: MUTED }}>{`Fairweather · ${v.place} · Weather data by Open-Meteo.com (historical reanalysis, CC BY 4.0), ${v.from}–${v.to}. Made ${longDate(v.date)}.`}</Text>
        </PageFooter>
      </Document>
    );
  },
});
