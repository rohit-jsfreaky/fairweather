import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dayOfYear, odds, rank, toValues, type Archive } from "../templates/_shared/wx.ts";

const como = JSON.parse(readFileSync(new URL("../public/samples/como.json", import.meta.url), "utf8")) as Archive;

/** A made-up archive: two years, rain only on 10 June. */
function fake(): Archive {
  const time: string[] = [];
  for (let y = 2000; y <= 2001; y++) for (let d = new Date(Date.UTC(y, 0, 1)); d.getUTCFullYear() === y; d.setUTCDate(d.getUTCDate() + 1)) time.push(d.toISOString().slice(0, 10));
  const rain = time.map((t) => (t.endsWith("06-10") ? 12 : 0));
  return { latitude: 0, longitude: 0, daily: { time, precipitation_sum: rain, precipitation_hours: rain.map((r) => (r ? 5 : 0)), temperature_2m_max: time.map(() => 31), temperature_2m_min: time.map(() => 15), wind_gusts_10m_max: time.map(() => 20), sunset: time.map((t) => `${t}T20:00`) } };
}

test("day of year lines dates up across leap years", () => {
  assert.equal(dayOfYear("01-01"), 1);
  assert.equal(dayOfYear("12-31"), 365);
  assert.equal(dayOfYear("02-29"), dayOfYear("02-28"));
});

test("odds count every day within 3 days, every year", () => {
  const o = odds(fake(), "2027-06-12");
  assert.equal(o.samples, 14); // 7 days × 2 years
  assert.equal(o.wet, 14); // 2 wet days of 14
  assert.equal(o.washout, 14);
  assert.equal(o.hot, 100);
  assert.equal(o.rainHours, 5);
  assert.equal(o.sunset, "20:00");
  assert.equal(odds(fake(), "2027-06-20").wet, 0); // 10 June is outside ±3 days
});

test("the window wraps around new year", () => {
  assert.equal(odds(fake(), "2027-01-01").samples, 14); // 29–31 Dec and 1–4 Jan of each year
});

test("the real sample: late September is the driest of the four Saturdays in Como", () => {
  const v = toValues(como, { name: "Como", latitude: 45.8, longitude: 9.08 }, ["2027-05-22", "2027-06-12", "2027-09-04", "2027-09-25"], { date: "2026-11-28", from: 1996, to: 2025 });
  assert.equal(v.best, "2027-09-25");
  assert.deepEqual(rank(v.dates).map((d) => d.date), ["2027-09-25", "2027-09-04", "2027-05-22", "2027-06-12"]);
  assert.equal(v.dates[0].years, 30);
  assert.equal(v.weeks.length, 52);
});
