import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, CloudRaining01, FileCheck02, Image01, Mail01, Sun, Wind01 } from "@untitledui/icons";
import { Logo } from "@/components/Logo";

const WRAP = "mx-auto max-w-[1200px] px-6";

export default function Home() {
  return (
    <div className="bg-paper text-ink">
      <Nav />
      <Hero />
      <Why />
      <Example />
      <Reads />
      <How />
      <Outputs />
      <Honest />
      <Faq />
      <Close />
    </div>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-30 bg-paper/95 backdrop-blur border-b border-line">
      <div className={`${WRAP} h-16 flex items-center gap-4 md:gap-8`}>
        <Link href="/" className="flex items-center gap-2 font-serif text-[23px]">
          <Logo /> Fairweather
        </Link>
        <nav className="hidden md:flex gap-6 text-[15px] text-muted">
          <a href="#why" className="hover:text-ink">Why</a>
          <a href="#example" className="hover:text-ink">Example</a>
          <a href="#how" className="hover:text-ink">How it works</a>
          <a href="#outputs" className="hover:text-ink">What you get</a>
          <a href="#faq" className="hover:text-ink">FAQ</a>
        </nav>
        <div className="flex-1" />
        <Link href="/plan" className="btn btn-rain">
          <span className="hidden sm:inline">Compare dates</span>
          <span className="sm:hidden">Start</span> <ArrowRight size={16} />
        </Link>
      </div>
    </header>
  );
}

const SAMPLE_ROWS: Array<[string, number, string]> = [
  ["Sat 25 Sep", 30, "14–21 °C"],
  ["Sat 4 Sep", 38, "16–24 °C"],
  ["Sat 22 May", 44, "12–22 °C"],
  ["Sat 12 Jun", 51, "16–25 °C"],
];

function Hero() {
  return (
    <section className="border-b border-line">
      <div className={`${WRAP} pt-16 md:pt-24 grid lg:grid-cols-[1.15fr_1fr] gap-12 items-center`}>
        <div>
          <p className="label">For couples, planners and anyone booking an outdoor day</p>
          <h1 className="mt-5 font-serif text-[50px] md:text-[80px] leading-[0.98] tracking-[-0.01em]">Pick the date that history says stays dry.</h1>
          <p className="mt-6 text-[19px] leading-relaxed text-ink-2 max-w-[560px]">
            Choose the place and the dates you&apos;re weighing. Fairweather reads 30 years of daily weather there and shows how often each date was wet, washed out, hot or gusty. Then it makes the comparison PDF, the email to your client and a card for the date you choose.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/plan" className="btn btn-rain !px-6 !py-3 !text-[16px]">
              Compare dates <ArrowRight size={17} />
            </Link>
            <a href="/landing/date-comparison.pdf" className="btn btn-line !px-6 !py-3 !text-[16px]">
              Sample comparison (PDF)
            </a>
          </div>
        </div>
        <figure className="bg-wash border border-line rounded-3xl p-6 md:p-7" aria-label="Four candidate dates in Como compared">
          <p className="label">Como, Italy · 1996–2025</p>
          <p className="mt-1 font-serif text-[26px]">Wet days around each date</p>
          <div className="mt-5 space-y-3">
            {SAMPLE_ROWS.map(([d, p, t], i) => (
              <div key={d} className="grid grid-cols-[96px_1fr_44px] items-center gap-3">
                <span className={`text-[15px] ${i ? "" : "font-bold"}`}>{d}</span>
                <span className="h-3 bg-rain-soft rounded-full overflow-hidden">
                  <span className={`block h-full rounded-full ${i ? "bg-rain" : "bg-storm"}`} style={{ width: `${p}%` }} />
                </span>
                <span className="text-[15px] font-bold text-right">{`${p}%`}</span>
                <span className="col-start-2 -mt-2 text-[12.5px] text-muted">{t}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[13px] text-muted">Every day within 3 days of each date, in each of 30 years: about 210 days each.</p>
        </figure>
      </div>
      <div className={`${WRAP} mt-14`}>
        <figure className="rounded-t-2xl border border-b-0 border-rule bg-wash p-2.5 pb-0">
          <Image src="/landing/plan.png" alt="Fairweather comparing four Saturdays in Como: 25 September is the driest, with the whole year as a bar chart" width={1440} height={900} priority className="w-full h-auto rounded-t-xl border border-b-0 border-line" />
        </figure>
      </div>
    </section>
  );
}

const QUOTES = [
  { q: "I picked the statistically least likely weekend for rain out of the whole year for my wedding…", who: "A bride, the week of her wedding", href: "https://www.reddit.com/r/weddingplanning/comments/1v8c2x9/", when: "r/weddingplanning, Jul 2026" },
  { q: "I researched the weather history going back several years to back up our intuition.", who: "In “Best month for an outdoor wedding?”", href: "https://www.reddit.com/r/weddingplanning/comments/15yn3bf/", when: "r/weddingplanning" },
  { q: "Either of those months are valid options for an outdoor wedding in Chicago, but just make sure you have an indoor back-up.", who: "In “Outdoor Ceremony — Which Month?”", href: "https://www.reddit.com/r/Chicagoweddings/comments/1qjijjr/", when: "r/Chicagoweddings" },
];

function Why() {
  return (
    <section id="why" className="border-b border-line bg-wash">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="01" eyebrow="Why" title="People already dig through old weather to pick a date.">
          Booking a venue a year ahead means choosing a date long before any forecast exists. The best evidence is the place&apos;s own history. It&apos;s public, but it lives in raw tables, so people squint at monthly averages instead of their actual dates.
        </Head>
        <div className="mt-12 grid md:grid-cols-3 gap-4">
          {QUOTES.map((x) => (
            <blockquote key={x.href} className="bg-paper border border-line rounded-2xl p-6 flex flex-col">
              <p className="font-serif text-[21px] leading-snug flex-1">&ldquo;{x.q}&rdquo;</p>
              <footer className="mt-5 text-[14px] text-muted">
                {x.who}.{" "}
                <a className="underline underline-offset-2 hover:text-ink" href={x.href}>
                  {x.when}
                </a>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

function Example() {
  return (
    <section id="example" className="border-b border-line">
      <div className={`${WRAP} py-20 md:py-28 grid lg:grid-cols-[1fr_1fr] gap-12 items-center`}>
        <div>
          <Head n="02" eyebrow="A real example" title="Four Saturdays in Como, from 30 years of weather.">
            A lakeside wedding in Lombardy, four Saturdays in 2027 on the shortlist. June looks like the classic choice. In the history it&apos;s the wettest of the four: wet on 51% of days, with a washout on 18%. Late September was wet on 30%.
          </Head>
        </div>
        <Image src="/landing/card.png" alt="Date card: Saturday 25 September 2027, Como, 7 in 10 days dry in 30 years, with the year chart" width={1080} height={1080} className="w-full max-w-[520px] h-auto rounded-2xl border border-line justify-self-center" />
      </div>
    </section>
  );
}

const READS: Array<[ReactNode, string, string]> = [
  [<CloudRaining01 key="r" size={20} />, "Rain, two ways", "A wet day (1 mm or more) and a washout (10 mm or more), so a passing shower and a lost afternoon don't count the same."],
  [<Sun key="s" size={20} />, "Heat and the light", "The typical high and low, how often it reached 30 °C, and when the sun set: shade, water and the photographer's golden hour."],
  [<Wind01 key="w" size={20} />, "Wind for the tent", "How often gusts reached 50 km/h: worth knowing before you talk to the marquee supplier."],
];

function Reads() {
  return (
    <section className="border-b border-line bg-wash">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="03" eyebrow="What it reads" title="Daily weather, every day for 30 years." />
        <div className="mt-12 grid md:grid-cols-3 gap-4">
          {READS.map(([icon, t, d]) => (
            <div key={t} className="bg-paper border border-line rounded-2xl p-6">
              <span className="grid place-items-center size-11 rounded-full bg-rain-soft text-storm">{icon}</span>
              <h3 className="mt-4 font-serif text-[23px]">{t}</h3>
              <p className="mt-2 text-[15.5px] text-ink-2 leading-relaxed">{d}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-[14px] text-muted">From Open-Meteo&apos;s historical weather API (reanalysis data, CC BY 4.0). Each date uses every day within 3 days of it, every year, so one freak storm doesn&apos;t decide.</p>
      </div>
    </section>
  );
}

function How() {
  const steps = [
    ["Choose the place", "Search a town or village. The venue's nearest one is close enough: the history is on a grid of roughly 10 to 25 km."],
    ["Add your dates", "Up to six. They're ranked driest first as you type."],
    ["Read the year", "The whole year as bars, your dates darker, in case a better week sits right next to yours."],
    ["Send it", "The comparison PDF, the email to your client, the card for the date you pick."],
  ];
  return (
    <section id="how" className="border-b border-line">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="04" eyebrow="How it works" title="A place and some dates. That's all." />
        <ol className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map(([t, d], i) => (
            <li key={t}>
              <span className="font-serif text-[46px] leading-none text-rain">{i + 1}</span>
              <h3 className="mt-3 font-bold text-[19px]">{t}</h3>
              <p className="mt-2 text-[15.5px] text-ink-2 leading-relaxed">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Outputs() {
  return (
    <section id="outputs" className="border-b border-line bg-wash">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="05" eyebrow="What you get" title="The comparison, the email, the card.">
          Three Hyper Elements templates, rendered in your browser or from the command line.
        </Head>
        <div className="mt-12 grid md:grid-cols-12 gap-4">
          <Tile className="md:col-span-6 md:row-span-2" icon={<FileCheck02 size={17} />} name="The comparison" note="A4 PDF · your dates side by side, the year chart, what history can't tell you">
            <Image src="/landing/report.png" alt="Date comparison PDF for Giulia & Sam's wedding: Saturday 25 September is the driest of four dates" width={1241} height={1754} className="w-full h-auto rounded-lg border border-line" />
          </Tile>
          <Tile className="md:col-span-6" icon={<Mail01 size={17} />} name="The email" note="To the client: the dates from driest, one sentence each, and the plan B">
            <div className="h-[330px] overflow-hidden rounded-lg border border-line bg-wash">
              <Image src="/landing/brief.png" alt="Email: the weather history for your dates, Giulia & Sam" width={760} height={1000} className="w-full h-auto" />
            </div>
          </Tile>
          <Tile className="md:col-span-6" icon={<Image01 size={17} />} name="The card" note="1080 × 1080 PNG · the chosen date's odds and its place in the year">
            <div className="h-[330px] overflow-hidden rounded-lg border border-line bg-wash">
              <Image src="/landing/card.png" alt="Date card for 25 September in Como" width={1080} height={1080} className="w-full h-auto" />
            </div>
          </Tile>
        </div>
      </div>
    </section>
  );
}

function Tile({ className = "", icon, name, note, children }: { className?: string; icon: ReactNode; name: string; note: string; children: ReactNode }) {
  return (
    <div className={`min-w-0 bg-paper border border-line rounded-3xl p-5 md:p-6 flex flex-col gap-5 ${className}`}>
      <div className="flex items-center gap-3">
        <span className="grid place-items-center size-10 rounded-full bg-rain text-white">{icon}</span>
        <div>
          <p className="font-serif text-[21px] leading-tight">{name}</p>
          <p className="text-[13px] text-muted">{note}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function Honest() {
  return (
    <section className="border-b border-line bg-storm text-white">
      <div className={`${WRAP} py-20 md:py-24 grid md:grid-cols-2 gap-12 items-center`}>
        <div>
          <p className="label !text-[#dceaf4]">06 · Honest about odds</p>
          <h2 className="mt-4 font-serif text-[40px] md:text-[56px] leading-[1.02]">History, not a forecast.</h2>
        </div>
        <p className="text-[18px] leading-relaxed text-white/80">Even the driest date in the sample was wet 3 times in 10. So every output says what history can&apos;t tell you: book the plan B with the venue now, agree the day you&apos;ll decide, and only read the forecast in the final week.</p>
      </div>
    </section>
  );
}

const FAQ = [
  ["Is this a forecast?", "No. It's what happened around each date over the last 30 years. A forecast for the day itself only becomes useful in the final week."],
  ["Where does the data come from?", "Open-Meteo's historical weather API: reanalysis data, which combines weather models with past observations (ERA5, ERA5-Land and ECMWF IFS), on a grid of roughly 10 to 25 km. The data is CC BY 4.0; the free API is for non-commercial use, and Open-Meteo sells plans for commercial use."],
  ["Why the days around the date, not just the date?", "One day a year for 30 years is only 30 samples, and one storm can swing it. Every day within 3 days of your date gives about 210 samples, so the odds are steadier."],
  ["What counts as wet?", "At least 1 mm of rain in the day, the usual climate-statistics threshold. A washout is 10 mm or more."],
  ["Does it work anywhere?", "Anywhere on land the geocoder can find, worldwide."],
  ["Is anything stored?", "No. Your browser asks Open-Meteo for the history and makes the PDF, the email and the card itself."],
] as const;

function Faq() {
  return (
    <section id="faq" className="border-b border-line">
      <div className={`${WRAP} py-20 md:py-28 grid md:grid-cols-[360px_1fr] gap-12`}>
        <div className="md:sticky md:top-28 self-start">
          <Head n="07" eyebrow="FAQ" title="Before you book." />
        </div>
        <div className="border-t border-line">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-bold text-[18px]">
                {q}
                <span className="grid place-items-center size-8 shrink-0 rounded-full border-[1.5px] border-ink text-[17px] transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="pb-6 pr-12 text-[16px] text-ink-2 leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Close() {
  return (
    <>
      <section className="bg-rain-soft border-b border-line">
        <div className={`${WRAP} py-16 md:py-20 grid md:grid-cols-[1fr_auto] gap-8 items-end`}>
          <h2 className="font-serif text-[44px] md:text-[68px] leading-[1.0] max-w-[760px]">Choose the date with your eyes open.</h2>
          <Link href="/plan" className="btn btn-rain !px-6 !py-3.5 !text-[16px]">
            Compare dates <ArrowRight size={17} />
          </Link>
        </div>
      </section>
      <footer className={`${WRAP} py-10 flex flex-col md:flex-row gap-3 justify-between text-[13.5px] text-muted`}>
        <span className="flex items-center gap-2 font-serif text-[21px] text-ink">
          <Logo size={22} /> Fairweather
        </span>
        <p className="max-w-[720px] md:text-right">
          Built with{" "}
          <a className="underline underline-offset-2 hover:text-ink inline-flex items-center gap-0.5" href="https://github.com/hyper-elements/hyper-elements">
            Hyper Elements <ArrowUpRight size={12} />
          </a>
          . Weather data by Open-Meteo.com (CC BY 4.0). The couple and the planner in the sample are made up.
        </p>
      </footer>
    </>
  );
}

function Head({ n, eyebrow, title, children }: { n: string; eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-[820px]">
      <p className="label">
        <span className="text-rain">{n}</span> · {eyebrow}
      </p>
      <h2 className="mt-4 font-serif text-[40px] md:text-[58px] leading-[1.03]">{title}</h2>
      {children ? <p className="mt-5 text-[18px] leading-relaxed text-ink-2">{children}</p> : null}
    </div>
  );
}
