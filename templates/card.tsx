/**
 * The card: a 1080 × 1080 image of the chosen date's odds, for the client chat or the planning board. The date, the
 * place, "dry 7 in 10 times", and the whole year as bars with the date marked.
 */
import { Canvas, Column, Row, Text } from "@hyper-elements/react";
import { template } from "@hyper-elements/react/template";
import { FONT_FILES, INK, INK2, LINE, MUTED, PAPER, RAIN, SANS, SERIF, STORM, WASH, YearChart, example, fields, fullDate, ranked, type Values } from "./_shared/doc.tsx";

const W = 1080;
const PAD = 80;
const IN = W - 2 * PAD;

export default template({
  id: "fairweather.Card",
  version: "1.0.0",
  label: "Date card (image)",
  guidance: "The driest of the dates, as an image: how often it stayed dry in 30 years, and where it sits in the year.",
  root: "Canvas",
  formats: { card: { width: W, height: W, scale: 1 } },
  fields,
  rules: { require: { core: ["image/overflow", "image/glyph", "image/fit"] } },
  example,
  render(input) {
    const v = input as unknown as Values;
    const d = ranked(v)[0];
    const dry = 100 - d.wet;
    return (
      <Canvas width={W} height={W} fonts={FONT_FILES} style={{ backgroundColor: PAPER, fontFamily: SANS, color: INK, padding: [72, PAD, 0], gap: 0 }}>
        <Text style={{ width: IN, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: RAIN }}>FAIRWEATHER · DATE CHECK</Text>
        <Text fit={{ sizes: [72, 64, 56, 48], maxLines: 2 }} style={{ width: IN, fontFamily: SERIF, lineHeight: 1.05, padding: [28, 0, 10] }}>
          {fullDate(d.date)}
        </Text>
        <Text fit={{ sizes: [30, 26, 22], maxLines: 1 }} style={{ width: IN, color: INK2 }}>
          {v.place}
        </Text>
        <Row style={{ width: IN, gap: 28, alignItems: "end", padding: [44, 0, 36] }}>
          <Text style={{ width: 300, fontFamily: SERIF, fontSize: 170, lineHeight: 0.9, color: STORM }}>{`${Math.round(dry / 10)}/10`}</Text>
          <Column style={{ width: IN - 300 - 28, gap: 6, padding: [0, 0, 14] }}>
            <Text style={{ width: IN - 328, fontWeight: 700, fontSize: 30, lineHeight: 1.2 }}>{`days around this date stayed dry in ${v.to - v.from + 1} years`}</Text>
            <Text style={{ width: IN - 328, fontSize: 24, color: MUTED }}>{`${dry}% dry · ${d.low}–${d.high} °C${d.sunset ? ` · sunset ${d.sunset}` : ""}`}</Text>
          </Column>
        </Row>
        <Column style={{ width: IN, gap: 10, padding: [24, 24, 18], backgroundColor: WASH }}>
          <Text style={{ width: IN - 48, fontWeight: 700, fontSize: 18, letterSpacing: 1.5, color: MUTED }}>CHANCE OF A WET DAY, WEEK BY WEEK</Text>
          <YearChart v={v} width={IN - 48} height={150} only={d.date} />
          <Row style={{ width: IN - 48 }}>
            {["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"].map((m, i) => (
              <Text key={i} style={{ width: Math.floor((IN - 48) / 12), fontSize: 18, color: MUTED }}>
                {m}
              </Text>
            ))}
          </Row>
        </Column>
        <Row style={{ width: IN, padding: [22, 0, 0], border: { top: `0px solid ${LINE}` } }}>
          <Text style={{ width: IN, fontSize: 18, color: MUTED }}>{`History, not a forecast · Open-Meteo.com, ${v.from}–${v.to}`}</Text>
        </Row>
      </Canvas>
    );
  },
});
