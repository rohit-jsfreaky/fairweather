"use client";

import NextLink from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AlertTriangle, ArrowLeft, Download01, FileCheck02, Image01, Mail01, MarkerPin01, Plus, Trash01, XClose } from "@untitledui/icons";
import { archiveUrl, placeName, rank, toValues, type Archive, type Place } from "../../templates/_shared/wx.ts";
import { renderLocal } from "@/lib/render-local";
import { SAMPLE } from "@/lib/sample";
import { Logo } from "./Logo";

type Out = "report" | "brief" | "card";
const OUTS: Array<{ key: Out; label: string; icon: ReactNode; file: string }> = [
  { key: "report", label: "Comparison", icon: <FileCheck02 size={16} />, file: "date-comparison.pdf" },
  { key: "brief", label: "Email", icon: <Mail01 size={16} />, file: "date-brief.html" },
  { key: "card", label: "Card", icon: <Image01 size={16} />, file: "date-card.png" },
];
const today = () => new Date().toISOString().slice(0, 10);
const thisYear = new Date().getFullYear();
// The last full year of history, and 30 years before it.
const TO = thisYear - 1;
const FROM = TO - 29;
const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

type Found = { place: Place; archive: Archive };

export function Planner() {
  const [found, setFound] = useState<Found | null>(null);
  const [dates, setDates] = useState<string[]>([]);
  const [meta, setMeta] = useState({ event: "", host: "", planner: "" });
  const [sheet, setSheet] = useState<Out | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start(place: Place, sample = false) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(sample ? "/samples/como.json" : archiveUrl(place.latitude, place.longitude, FROM, TO));
      if (!res.ok) throw new Error(`Open-Meteo answered ${res.status}. Try again in a minute.`);
      const archive = (await res.json()) as Archive;
      if (!archive.daily?.time?.length) throw new Error("No weather history came back for that place.");
      setFound({ place, archive });
      setDates(sample ? SAMPLE.dates : dates.length ? dates : [`${thisYear + 1}-06-12`]);
      setMeta(sample ? { event: SAMPLE.event, host: SAMPLE.host, planner: SAMPLE.planner } : meta);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const years = found ? found.archive.daily.time[0].slice(0, 4) : "";
  const span = found ? { from: Number(years), to: Number(found.archive.daily.time.at(-1)!.slice(0, 4)) } : { from: FROM, to: TO };
  const values = useMemo(() => (found && dates.length ? toValues(found.archive, found.place, dates.filter(Boolean), { ...meta, ...span, date: today() }) : null), [found, dates, meta, span.from, span.to]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!found) return <Start busy={busy} error={error} start={start} />;
  const order = values ? rank(values.dates) : [];
  const marked = new Set(dates.map((d) => Math.floor((Date.UTC(2001, Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10))) - Date.UTC(2001, 0, 1)) / 6048e5) + 1));

  return (
    <div className="min-h-dvh flex flex-col bg-wash">
      <header className="h-14 shrink-0 bg-paper border-b border-line flex items-center gap-3 px-4 md:px-6">
        <NextLink href="/" className="flex items-center gap-2 font-serif text-[22px]" aria-label="Fairweather home">
          <Logo /> <span className="max-[420px]:hidden">Fairweather</span>
        </NextLink>
        <div className="flex-1" />
        <div className="flex gap-1.5">
          {OUTS.map((o) => (
            <button key={o.key} disabled={!values} className={`btn !py-1.5 max-lg:!px-2.5 ${o.key === "report" ? "btn-rain" : "btn-line"}`} onClick={() => setSheet(o.key)} aria-label={o.label}>
              {o.icon} <span className="hidden lg:inline">{o.label}</span>
            </button>
          ))}
        </div>
        <button className="btn btn-line !py-1.5 max-sm:!px-2.5" onClick={() => setFound(null)} aria-label="Another place">
          <ArrowLeft size={16} /> <span className="hidden sm:inline">Another place</span>
        </button>
      </header>

      <div className="flex-1 mx-auto w-full max-w-[1240px] px-4 md:px-6 py-6 grid lg:grid-cols-[1fr_320px] gap-6 items-start">
        <main className="min-w-0 space-y-4">
          <section className="bg-paper border border-line rounded-2xl p-5 md:p-7">
            <p className="label flex items-center gap-1.5">
              <MarkerPin01 size={14} /> {`${placeName(found.place)} · ${span.to - span.from + 1} years of daily weather (${span.from}–${span.to})`}
            </p>
            <h1 className="mt-2 font-serif text-[30px] md:text-[42px] leading-[1.08]">{order[0] ? `${new Date(`${order[0].date}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })} is the driest of your dates` : "Add a date to compare"}</h1>
            {order[0] ? <p className="mt-2 text-[16px] text-ink-2">{`Wet on ${order[0].wet}% of days around it, a washout on ${order[0].washout}%. Usually ${order[0].low}–${order[0].high} °C.`}</p> : null}
            {values ? (
              <div className="mt-6">
                <div className="flex items-end gap-[3px] h-28" role="img" aria-label="Chance of a wet day by week of the year; your dates darker">
                  {values.weeks.map((w) => (
                    <div key={w.week} title={`Week of ${w.md}: wet ${w.wet}%`} className={`flex-1 rounded-t-sm ${marked.has(w.week) ? "bg-storm" : "bg-rain-soft"}`} style={{ height: `${Math.max(2, w.wet)}%` }} />
                  ))}
                </div>
                <div className="mt-1 grid grid-cols-12 text-[11px] text-muted">
                  {MONTHS.map((m, i) => (
                    <span key={i}>{m}</span>
                  ))}
                </div>
                <p className="mt-1 text-[12.5px] text-muted">Chance of a wet day (1 mm or more), week by week. Your dates are darker.</p>
              </div>
            ) : null}
          </section>

          <section className="bg-paper border border-line rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-[14px]">
                <thead>
                  <tr className="label text-left border-b border-line">
                    <th className="px-5 py-3 font-bold">Date</th>
                    <th className="px-3 py-3 font-bold">Wet day</th>
                    <th className="px-3 py-3 font-bold">Washout</th>
                    <th className="px-3 py-3 font-bold">Low–high</th>
                    <th className="px-3 py-3 font-bold">≥30 °C</th>
                    <th className="px-3 py-3 font-bold">Gusts ≥50</th>
                    <th className="px-3 py-3 font-bold">Sunset</th>
                    <th className="px-3 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {dates.map((d, i) => {
                    const o = values?.dates.find((x) => x.date === d);
                    const best = order[0]?.date === d;
                    return (
                      <tr key={i} className={`border-b border-line last:border-b-0 ${best ? "bg-rain-soft/50" : ""}`}>
                        <td className="px-5 py-2.5">
                          <input type="date" className="input !py-1 !text-[14px] !w-[160px]" value={d} onChange={(e) => setDates(dates.map((x, j) => (j === i ? e.target.value : x)))} aria-label={`Date ${i + 1}`} />
                        </td>
                        <td className="px-3 py-2.5">
                          {o ? (
                            <div className="flex items-center gap-2">
                              <span className="h-2 w-24 bg-rain-soft rounded-full overflow-hidden">
                                <span className="block h-full bg-rain" style={{ width: `${o.wet}%` }} />
                              </span>
                              <b>{`${o.wet}%`}</b>
                            </div>
                          ) : null}
                        </td>
                        <td className={`px-3 py-2.5 font-bold ${o && o.washout >= 15 ? "text-storm" : ""}`}>{o ? `${o.washout}%` : ""}</td>
                        <td className="px-3 py-2.5">{o ? `${o.low}–${o.high} °C` : ""}</td>
                        <td className={`px-3 py-2.5 ${o && o.hot >= 10 ? "text-sun font-bold" : ""}`}>{o ? `${o.hot}%` : ""}</td>
                        <td className="px-3 py-2.5">{o ? `${o.gusty}%` : ""}</td>
                        <td className="px-3 py-2.5">{o?.sunset ?? ""}</td>
                        <td className="px-3 py-2.5 text-right">
                          <button className="text-muted hover:text-red" onClick={() => setDates(dates.filter((_, j) => j !== i))} aria-label={`Remove date ${i + 1}`}>
                            <Trash01 size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3 border-t border-line flex flex-wrap items-center gap-3">
              <button className="btn btn-line !py-1.5 !text-[14px]" disabled={dates.length >= 6} onClick={() => setDates([...dates, dates.at(-1) ?? `${thisYear + 1}-06-12`])}>
                <Plus size={16} /> Add a date
              </button>
              <p className="text-[12.5px] text-muted">Each date counts every day within 3 days of it, every year: about 210 days. Up to six dates.</p>
            </div>
          </section>
        </main>

        <aside className="space-y-4 lg:sticky lg:top-6">
          <section className="bg-paper border border-line rounded-2xl p-5 space-y-3">
            <p className="label">The event</p>
            <Field label="Event" value={meta.event} onChange={(v) => setMeta({ ...meta, event: v })} placeholder="Giulia & Sam's wedding" max={60} />
            <Field label="For (the client)" value={meta.host} onChange={(v) => setMeta({ ...meta, host: v })} placeholder="Names, for the email" />
            <Field label="Planner" value={meta.planner} onChange={(v) => setMeta({ ...meta, planner: v })} placeholder="Your name or business" />
          </section>
          <p className="text-[12.5px] text-muted px-1">Weather data by Open-Meteo.com (historical reanalysis, CC BY 4.0). These are odds from past years, not a forecast.</p>
        </aside>
      </div>

      {sheet && values ? <Sheet out={sheet} setOut={setSheet} values={values} onClose={() => setSheet(null)} /> : null}
    </div>
  );
}

function Field({ label, value, onChange, placeholder, max = 40 }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; max?: number }) {
  return (
    <label className="block">
      <span className="text-[12.5px] font-bold text-ink-2">{label}</span>
      <input className="input mt-1 !py-1.5 !text-[14px]" maxLength={max} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

/* ---------- start ---------- */

type Hit = { name: string; admin1?: string; country?: string; latitude: number; longitude: number; timezone?: string; population?: number };

function Start({ busy, error, start }: { busy: boolean; error: string | null; start: (p: Place, sample?: boolean) => void }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [searching, setSearching] = useState(false);
  useEffect(() => {
    if (q.trim().length < 2) return;
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q.trim())}&count=8`);
        setHits(((await r.json()).results ?? []) as Hit[]);
      } catch {
        setHits([]);
      } finally {
        setSearching(false);
      }
    }, 350);
    return () => clearTimeout(t);
  }, [q]);
  return (
    <div className="min-h-dvh grid place-items-center p-4 md:p-8 bg-wash">
      <div className="w-full max-w-[600px] bg-paper border border-line rounded-3xl overflow-hidden shadow-[0_30px_60px_-34px_rgb(24_38_48/0.35)]">
        <div className="p-6 md:p-8 border-b border-line">
          <NextLink href="/" className="flex items-center gap-2 font-serif text-[22px]">
            <Logo /> Fairweather
          </NextLink>
          <h1 className="mt-6 font-serif text-[34px] md:text-[42px] leading-[1.05]">Where is it happening?</h1>
          <p className="mt-2 text-[15.5px] text-muted leading-relaxed">A town, a venue&apos;s village, a park. Fairweather reads 30 years of daily weather there, then you add the dates you&apos;re weighing.</p>
        </div>
        <div className="p-6 md:p-8 space-y-3">
          <label className="block">
            <span className="text-[13px] font-bold text-ink-2">Place</span>
            <input className="input mt-1 !text-[16px]" placeholder="Como" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          {q.trim().length >= 2 ? (
            <ul className="border border-line rounded-xl divide-y divide-line overflow-hidden">
              {hits.map((h) => (
                <li key={`${h.latitude},${h.longitude}`}>
                  <button disabled={busy} className="w-full text-left px-4 py-2.5 hover:bg-wash flex justify-between gap-3" onClick={() => start({ name: h.name, region: h.admin1, country: h.country, latitude: h.latitude, longitude: h.longitude, timezone: h.timezone })}>
                    <span className="font-bold">{h.name}</span>
                    <span className="text-[13px] text-muted truncate">{[h.admin1, h.country].filter(Boolean).join(", ")}</span>
                  </button>
                </li>
              ))}
              {!hits.length ? <li className="px-4 py-2.5 text-[14px] text-muted">{searching ? "Searching…" : "No place by that name."}</li> : null}
            </ul>
          ) : null}
          <button className="btn btn-line" disabled={busy} onClick={() => start(SAMPLE.place, true)}>
            Sample: a September wedding in Como, Italy
          </button>
          {busy ? <p className="text-[13px] text-muted">Reading 30 years of weather…</p> : null}
          {error ? (
            <p className="text-[13.5px] text-red flex gap-2">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" /> {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ---------- outputs ---------- */

function Sheet({ out, setOut, values, onClose }: { out: Out; setOut: (o: Out) => void; values: ReturnType<typeof toValues>; onClose: () => void }) {
  const [view, setView] = useState<{ url?: string; html?: string; issues?: string[] } | null>(null);
  const key = JSON.stringify(values);
  useEffect(() => {
    let alive = true;
    const timer = setTimeout(async () => {
      const res = await renderLocal({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ output: out, values }) });
      const type = res.headers.get("Content-Type") ?? "";
      const next = type.includes("json")
        ? await res.json().then((j) => (res.ok ? { html: j.html as string } : { issues: (j.diagnostics ?? [{ message: j.error }]).map((d: { message: string; path?: string }) => `${d.path ? `${d.path.replace(/^values\./, "")}: ` : ""}${d.message}`) }))
        : { url: URL.createObjectURL(await res.blob()) };
      if (!alive) return;
      setView((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return next;
      });
    }, 150);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [out, key]);

  function download() {
    if (!view || view.issues) return;
    const a = document.createElement("a");
    a.href = view.url ?? URL.createObjectURL(new Blob([view.html ?? ""], { type: "text/html" }));
    a.download = `${values.event.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${OUTS.find((o) => o.key === out)!.file}`;
    a.click();
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-ink/35" onClick={onClose}>
      <div className="w-full md:w-[min(1040px,94vw)] h-full bg-paper flex flex-col shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="h-14 shrink-0 border-b border-line flex items-center gap-1 sm:gap-2 px-3 sm:px-5">
          {OUTS.map((o) => (
            <button key={o.key} onClick={() => o.key !== out && (setOut(o.key), setView(null))} className={`px-3 py-1.5 rounded-full text-[13.5px] font-bold ${out === o.key ? "bg-rain text-white" : "text-muted hover:text-ink"}`}>
              {o.label}
            </button>
          ))}
          <div className="flex-1" />
          <button className="btn btn-rain" onClick={download} disabled={!view || !!view.issues} aria-label="Download">
            <Download01 size={16} /> <span className="hidden sm:inline">Download</span>
          </button>
          <button className="text-muted hover:text-ink ml-1" onClick={onClose} aria-label="Close">
            <XClose size={20} />
          </button>
        </div>
        <div className="flex-1 min-h-0 bg-wash flex">
          {view?.issues ? (
            <div className="m-6 rounded-xl bg-sun-soft p-4 space-y-1 self-start">
              <p className="font-bold text-red text-[14px]">The template refused these values</p>
              {view.issues.map((m) => (
                <p key={m} className="text-[13px]">
                  {m}
                </p>
              ))}
            </div>
          ) : view?.url && out === "report" ? (
            <iframe title="Date comparison" src={view.url} className="flex-1" />
          ) : view?.url ? (
            <div className="flex-1 grid place-items-center p-6 overflow-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={view.url} alt="Date card" className="max-h-full max-w-full border border-line rounded-xl shadow-lg" />
            </div>
          ) : view?.html ? (
            <iframe title="Date brief email" srcDoc={view.html} className="flex-1 bg-white" />
          ) : (
            <p className="m-auto text-[14px] text-muted">Rendering with Hyper Elements…</p>
          )}
        </div>
      </div>
    </div>
  );
}
