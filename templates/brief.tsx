/**
 * The brief: the email to the couple or the client. The dates in order from driest, each in one plain sentence, and
 * the plan B to book whichever date they pick.
 */
import { Column, Email, Heading, Row, Section, Text } from "@hyper-elements/react";
import { lint } from "@hyper-elements/lint";
import { template } from "@hyper-elements/react/template";
import { FONT_URLS, INK2, MUTED, RAIN, RAIN_SOFT, SERIF, STORM, SUN_SOFT, WASH, example, fields, fullDate, inTen, longDate, ranked, span, theme, type Values } from "./_shared/doc.tsx";

const label = { fontWeight: 700, fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: MUTED } as const;

export default template({
  id: "fairweather.Brief",
  version: "1.0.0",
  label: "Date brief (email)",
  guidance: "Send it to the client with the PDF attached: the dates from driest, and the plan B to book.",
  root: "Email",
  fields,
  rules: { plugins: { lint: lint() }, require: { lint: ["lang", "contrast", "link-text"] }, root: { previewText: true } },
  example,
  render(input) {
    const v = input as unknown as Values;
    const order = ranked(v);
    const best = order[0];
    return (
      <Email theme={theme} lang="en" width={600} fonts={FONT_URLS} title={`${v.event}: the weather history for your dates`} previewText={`${fullDate(best.date)} is the driest of your dates: wet ${inTen(best.wet)} times in ${v.to - v.from + 1} years.`} style={{ gap: 0 }}>
        <Section style={{ padding: [28, 24, 12] }}>
          <Text style={{ ...label, color: RAIN }}>{`Fairweather${v.planner ? ` · ${v.planner}` : ""}`}</Text>
        </Section>
        <Column style={{ apply: ["card"] }}>
          <Heading level={1}>{`The weather history for your dates${v.host ? `, ${v.host}` : ""}`}</Heading>
          <Text>{`We looked at ${span(v)} of daily weather in ${v.place}, around each date you're considering. From driest:`}</Text>
          <Column style={{ gap: 10 }}>
            {order.map((d, i) => (
              <Row key={d.date} style={{ gap: 12, padding: [12, 14], backgroundColor: i ? WASH : RAIN_SOFT, alignItems: "start" }}>
                <Column style={{ width: 34 }}>
                  <Text style={{ fontFamily: SERIF, fontSize: 26, color: i ? MUTED : STORM }}>{String(i + 1)}</Text>
                </Column>
                <Column style={{ gap: 2 }}>
                  <Text style={{ fontWeight: 700 }}>{fullDate(d.date)}</Text>
                  <Text style={{ fontSize: 15, color: INK2 }}>{`Wet on ${d.wet}% of days (${inTen(d.wet)}), a washout on ${d.washout}%. Usually ${d.low}–${d.high} °C${d.sunset ? `, sunset about ${d.sunset}` : ""}.`}</Text>
                </Column>
              </Row>
            ))}
          </Column>
          <Column style={{ gap: 4, padding: [12, 14], backgroundColor: SUN_SOFT }}>
            <Text style={{ fontWeight: 700 }}>Whichever date you choose</Text>
            <Text style={{ fontSize: 15, color: INK2 }}>{`Even the driest one was wet ${inTen(best.wet)} times. Let's book the plan B with the venue now and agree the day we decide. The forecast is worth reading in the last week, not before.`}</Text>
          </Column>
          <Text style={{ fontSize: 15, color: MUTED }}>The full comparison, with the whole year as a chart, is in the attached PDF.</Text>
        </Column>
        <Section style={{ padding: [16, 24, 28] }}>
          <Text style={{ fontSize: 13, color: MUTED }}>{`Weather data by Open-Meteo.com (CC BY 4.0), ${v.from}–${v.to}. History, not a forecast. ${longDate(v.date)}.`}</Text>
        </Section>
      </Email>
    );
  },
});
