"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Interactives for "The Fence Around the Meadow".
// Billionaire counts and history figures come from the source essay and
// date from 2024 to May 2025. The disclosure-lag chart is illustrative.

function Frame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="not-prose my-12 rounded-[14px] border border-border-md bg-surface">
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3 sm:px-6">
        <span className="type-meta text-foreground">{label}</span>
        <span className="type-meta shrink-0">Interactive</span>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </div>
  );
}

const pill = (on: boolean) =>
  `rounded-full border px-4 py-1.5 text-[14px] font-medium transition-colors ${
    on ? "border-amber bg-amber text-background" : "border-border-md text-foreground hover:border-foreground"
  }`;

function Pills<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: {
  options: { v: T; l: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={String(o.v)}
          type="button"
          aria-pressed={o.v === value}
          onClick={() => onChange(o.v)}
          className={pill(o.v === value)}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[12px] border border-border p-4">
      <p className="type-meta">{label}</p>
      <p className="mt-2 text-[26px] font-medium tabular-nums text-foreground sm:text-[30px]">{value}</p>
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return (
    <p className="mt-5 border-t border-border pt-4 text-[13px] leading-relaxed text-muted">{children}</p>
  );
}

// ---------------------------------------------------------------- 02 scale

const YEAR = 365 * 24 * 3600;
const RATES = [1, 10, 100, 1000, 10000];

function fmtYears(y: number) {
  if (y >= 1000) return `${Math.round(y).toLocaleString("en-US")} years`;
  if (y >= 1) return `${y.toFixed(1)} years`;
  return `${Math.round(y * 365)} days`;
}

export function BillionCounter() {
  const [rate, setRate] = useState(1);
  const bil = 1e9 / rate / YEAR;
  const tril = 1e12 / rate / YEAR;
  const fill = Math.max(3, (Math.log10(bil) / 3) * 100);

  return (
    <Frame label="How long to count to a billion">
      <p className="mb-3 text-[13px] text-muted">Pick a counting speed</p>
      <Pills
        label="Counting speed"
        value={rate}
        onChange={setRate}
        options={RATES.map((r) => ({ v: r, l: `${r.toLocaleString("en-US")} per second` }))}
      />
      <p className="mt-4 text-[14px] leading-relaxed text-muted">
        Each number is said out loud, one after another, with no breaks, until the total is reached.
      </p>

      <div role="status" className="mt-5 grid gap-3 sm:grid-cols-2">
        <Readout label="To count to one billion" value={fmtYears(bil)} />
        <Readout label="To count to one trillion" value={fmtYears(tril)} />
      </div>

      <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-border" aria-hidden>
        <div className="h-full rounded-full bg-amber transition-[width] duration-500" style={{ width: `${fill}%` }} />
      </div>

      <p className="mt-4 text-[15px] leading-relaxed">
        {rate === 1
          ? "At one number per second, counting to a billion takes about 31 years and 8 months. Counting to a trillion takes roughly 32,000 years."
          : "Faster counting finishes the billion sooner, but the trillion still takes far longer than a human life. The bar uses a log scale, so each step is ten times the last."}
      </p>
    </Frame>
  );
}

// ---------------------------------------------------------------- 03 rules

type RegimeKey = "enclosure" | "state" | "commons";

const REGIMES: Record<RegimeKey, { tab: string; h: string; b: string; rows: [string, string][] }> = {
  enclosure: {
    tab: "Private owners",
    h: "Private owners",
    b: "The owners control access and set the terms. Influence is often bought quietly, and the public sees the results long after the decision.",
    rows: [
      ["Who sets the rules", "The owners, and whoever they hire"],
      ["Who can see the records", "Mostly the owners"],
      ["When checks happen", "After a problem, if at all"],
      [
        "Typical failure",
        "Owners put profit first and the public pays the cost. Influence concentrates until a crisis forces a change.",
      ],
    ],
  },
  state: {
    tab: "A government agency",
    h: "A government agency",
    b: "A public agency holds the resource on everyone's behalf. It works only if the agency stays independent of the companies it oversees.",
    rows: [
      ["Who sets the rules", "Elected and appointed officials"],
      ["Who can see the records", "Agency staff, courts, and sometimes the public"],
      ["When checks happen", "Audits and elections, usually on a schedule"],
      ["Typical failure", "Capture. The agency starts serving the companies it is supposed to watch."],
    ],
  },
  commons: {
    tab: "The people who use it",
    h: "The people who use it",
    b: "The people who depend on the resource write, watch, and enforce its rules, and they can change those rules when they need to.",
    rows: [
      ["Who sets the rules", "The participants, under rules they can change"],
      ["Who can see the records", "Everyone who takes part"],
      ["When checks happen", "Continuously, by the people using it"],
      ["Typical failure", "Free riding, or one large participant taking control of the group."],
    ],
  },
};

export function CommonsRegimes() {
  const [k, setK] = useState<RegimeKey>("commons");
  const d = REGIMES[k];

  return (
    <Frame label="Who runs the commons">
      <Pills
        label="Who runs it"
        value={k}
        onChange={setK}
        options={(Object.keys(REGIMES) as RegimeKey[]).map((key) => ({ v: key, l: REGIMES[key].tab }))}
      />
      <div role="status" className="mt-5">
        <p className="text-[19px] font-medium text-foreground">{d.h}</p>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">{d.b}</p>
        <dl className="mt-4 divide-y divide-border border-y border-border">
          {d.rows.map(([q, a]) => (
            <div key={q} className="grid gap-1 py-3 sm:grid-cols-[180px_1fr] sm:gap-4">
              <dt className="type-meta">{q}</dt>
              <dd className="text-[15px] leading-relaxed">{a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Frame>
  );
}

// ---------------------------------------------------------------- 04 history

const FENCES = [
  {
    era: "1970s",
    t: "Business pushes back",
    b: "After a hard decade for corporate profits, business leaders argued that the economy was under attack from liberals and the left. A 1971 memo from Lewis Powell, later a Supreme Court justice, urged business to organize and defend itself. Wealthy donors such as Richard Mellon Scaife helped fund think tanks, including the American Enterprise Institute and Heritage.",
    meaning: "The ideas that later shaped tax and regulation policy were funded as well as argued.",
    c: "Historians also point to oil shocks, inflation, and global competition as reasons profits fell.",
    src: "Lewis Powell memo (1971), as cited in the source essay",
  },
  {
    era: "1976 and 2010",
    t: "The courts change the rules on money",
    b: "In Buckley v. Valeo (1976), the Supreme Court ruled that limits on campaign spending violate free speech. In Citizens United v. FEC (2010), it struck down limits on independent spending by corporations. The ruling helped create Super PACs, which can raise unlimited sums, and nonprofits that spend on elections without naming their donors.",
    meaning:
      "Citizens United is the clearest example. The question is no longer whether companies can speak. It is whether a company with unlimited money can spend it on elections without voters knowing who is paying.",
    c: "Supporters argue that spending is speech and that the ruling let groups of every kind take part. Critics answer that the disclosure gaps are large.",
    src: "Buckley v. Valeo (1976); Citizens United v. FEC (2010)",
  },
  {
    era: "1981 to 2017",
    t: "Taxes on the top fall",
    b: "The top income tax rate was cut from 70 percent to 28 percent during the 1980s. The estate tax, which applies when wealth passes to heirs, was cut and then phased out for a time under George W. Bush. The 2017 tax law extended many of the gains for the wealthiest. A widely cited estimate by economist Gabriel Zucman puts the effective tax rate on billionaires near 8 percent.",
    meaning:
      "Less tax on the largest fortunes means less money for public services, unless other taxes rise to cover the gap.",
    c: "Supporters argue lower rates encourage investment and growth. Economists disagree about how much growth those cuts actually produced.",
    src: "Zucman estimate, as cited in the source essay",
  },
  {
    era: "1990s to today",
    t: "Profits go to owners, not workers",
    b: "Stock buybacks, once treated as a form of manipulation, became legal and common. They send company cash to shareholders. Union membership fell. The share of national income going to workers, rather than to profits and capital, dropped from about 67 percent in 2000 to about 60 percent in 2024.",
    meaning: "Fewer of the gains from economic growth reach paychecks.",
    c: "Technology, global trade, and market concentration are all part of the explanation, alongside policy choices.",
    src: "Tyler Cowen labor-share calculation, as cited in the source essay",
  },
  {
    era: "2024 and after",
    t: "Wealth moves into government",
    b: "About 44 percent of the money supporting Trump in 2024 came from ten individual donors. Nine billionaires joined his administration. Andrew Mellon, a banker who became Treasury secretary in the 1920s, is an earlier example of the same pattern.",
    meaning:
      "When officials are also major investors, it becomes harder for the public to tell whose interests a decision serves.",
    c: "Supporters argue business experience helps government, and that many officials divested their holdings. Check current figures before relying on them.",
    src: "2024 campaign finance figures, as cited in the source essay",
  },
];

export function RuleChanges() {
  const [i, setI] = useState(0);
  const f = FENCES[i];
  const last = FENCES.length - 1;

  return (
    <Frame label="Five changes to the rules">
      <div role="tablist" aria-label="Era" className="flex flex-wrap gap-2">
        {FENCES.map((x, j) => (
          <button
            key={x.era}
            type="button"
            role="tab"
            aria-selected={j === i}
            onClick={() => setI(j)}
            className={pill(j === i)}
          >
            {x.era}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="mt-5">
        <p className="type-meta tabular-nums">
          {i + 1} of {FENCES.length} · {f.era}
        </p>
        <p className="mt-1 text-[19px] font-medium text-foreground">{f.t}</p>
        <p className="mt-2 text-[15px] leading-relaxed">{f.b}</p>
        <div className="mt-4 rounded-[12px] border border-amber/60 p-4 text-[15px] leading-relaxed">
          <span className="font-medium text-foreground">What it means for you. </span>
          {f.meaning}
        </div>
        <div className="mt-3 rounded-[12px] border border-border p-4 text-[15px] leading-relaxed text-muted">
          <span className="font-medium text-foreground">The counterpoint. </span>
          {f.c}
        </div>
        <p className="mt-3 text-[13px] text-muted">Source: {f.src}</p>
      </div>

      <div className="mt-5 flex gap-2">
        <button
          type="button"
          disabled={i === 0}
          onClick={() => setI((n) => n - 1)}
          className={`${pill(false)} disabled:opacity-40`}
        >
          Back
        </button>
        <button type="button" onClick={() => setI((n) => (n === last ? 0 : n + 1))} className={pill(true)}>
          {i === last ? "Start over" : "Next"}
        </button>
      </div>
    </Frame>
  );
}

// ---------------------------------------------------------------- 05 numbers

const YEARS = [
  {
    y: "1982",
    n: 13,
    t: "Forbes began its annual list of the 400 wealthiest Americans. To make it, you needed a net worth of about $100 million. There were 13 billionaires in the country.",
  },
  {
    y: "1987",
    n: 44,
    t: "The count more than tripled in five years. Wealth was growing faster than the economy, and the tax and regulatory rules were changing with it.",
  },
  {
    y: "1995",
    n: 129,
    t: "By 1995 there were 129 billionaires. Bill Gates and Warren Buffett were named the two richest people in the world for the first time.",
  },
  {
    y: "2021",
    n: 1370,
    t: "JPMorgan Chase counted 1,370 American billionaires. The jump from 129 to 1,370 happened within a single generation.",
  },
  {
    y: "2024",
    n: 1990,
    t: "In three years the number rose about 45 percent, to 1,990. Being a billionaire went from a rare status to a recognizable group.",
  },
];

export function BillionaireCount() {
  const [i, setI] = useState(YEARS.length - 1);
  const [grown, setGrown] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setGrown(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const max = YEARS[YEARS.length - 1].n;

  return (
    <Frame label="American billionaires, 1982 to 2024">
      <p className="type-meta">The count rose more than 150 times between 1982 and 2024</p>
      <p className="mt-3 flex flex-wrap items-baseline gap-x-3">
        <span className="text-[40px] font-medium tabular-nums leading-none text-foreground">1,990</span>
        <span className="text-[14px] text-muted">American billionaires in 2024, up from 13 in 1982</span>
      </p>

      <ul className="mt-6 space-y-1.5">
        {YEARS.map((d, j) => (
          <li key={d.y}>
            <button
              type="button"
              aria-pressed={j === i}
              onClick={() => setI(j)}
              className={`grid w-full grid-cols-[44px_1fr_52px] items-center gap-3 rounded-[8px] px-2 py-1.5 text-left text-[14px] tabular-nums transition-colors ${
                j === i ? "bg-background" : "hover:bg-background/60"
              }`}
            >
              <span className={j === i ? "text-foreground" : "text-muted"}>{d.y}</span>
              <span className="h-3 overflow-hidden rounded-full bg-border">
                <span
                  className={`block h-full rounded-full transition-[width] duration-700 ${
                    j === i ? "bg-amber" : "bg-amber/50"
                  }`}
                  style={{ width: grown ? `${Math.max(1.2, (d.n / max) * 100)}%` : "0%" }}
                />
              </span>
              <span className="text-right text-foreground">{d.n.toLocaleString("en-US")}</span>
            </button>
          </li>
        ))}
      </ul>

      <div role="status" className="mt-5 border-t border-border pt-4">
        <p className="type-meta text-foreground">
          {YEARS[i].y} · {YEARS[i].n.toLocaleString("en-US")} billionaires
        </p>
        <p className="mt-2 text-[15px] leading-relaxed">{YEARS[i].t}</p>
      </div>

      <Note>Counts from the Forbes 400 and JPMorgan Chase, as cited in the source essay. Verify current data before reuse.</Note>
    </Frame>
  );
}

// ---------------------------------------------------------------- 05 compounding

export function CompoundingCalc() {
  const [r, setR] = useState(7);
  const g = r / 100;
  const dbl = Math.log(2) / Math.log(1 + g);
  const v30 = 1e9 * Math.pow(1 + g, 30);

  return (
    <Frame label="What a billion does on its own">
      <p className="mb-3 text-[13px] text-muted">Pick an annual return</p>
      <Pills
        label="Annual return"
        value={r}
        onChange={setR}
        options={[3, 7, 10].map((x) => ({ v: x, l: `${x}% a year` }))}
      />
      <div role="status" className="mt-5 grid gap-3 sm:grid-cols-2">
        <Readout label="Time to double" value={`${dbl.toFixed(1)} years`} />
        <Readout label="Value after 30 years" value={`$${(v30 / 1e9).toFixed(1)} billion`} />
      </div>
      <p className="mt-4 text-[15px] leading-relaxed">
        Nobody adds money or spends it in this example. The return alone adds ${((v30 - 1e9) / 1e9).toFixed(1)} billion
        in 30 years. Lower returns still grow the pile, just more slowly.
      </p>
    </Frame>
  );
}

// ---------------------------------------------------------------- 06 disclosure lag

const LAGS = [
  { d: 0, l: "Recorded the same day" },
  { d: 30, l: "Filed after one month" },
  { d: 180, l: "Filed after six months" },
  { d: 540, l: "Filed after eighteen months" },
];

export function DisclosureLag() {
  const [d, setD] = useState(0);
  const ratio = Math.min(100, (d / 540) * 100);

  return (
    <Frame label="When the record appears">
      <Pills label="When the record appears" value={d} onChange={setD} options={LAGS.map((g) => ({ v: g.d, l: g.l }))} />

      <div className="relative mx-3 mb-10 mt-12 h-2" aria-hidden>
        <div className="absolute inset-0 rounded-full bg-border" />
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-amber/70 transition-[width] duration-500"
          style={{ width: `${Math.max(0.5, ratio)}%` }}
        />
        <span className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-foreground" style={{ left: 0 }} />
        <span className="type-meta absolute -top-7 -translate-x-1/2 whitespace-nowrap text-foreground" style={{ left: 0 }}>
          Decision
        </span>
        <span
          className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-amber transition-[left] duration-500"
          style={{ left: `${ratio}%` }}
        />
        <span
          className={`type-meta absolute top-5 whitespace-nowrap text-foreground transition-[left] duration-500 ${
            ratio > 70 ? "-translate-x-full" : ratio < 15 ? "" : "-translate-x-1/2"
          }`}
          style={{ left: `${ratio}%` }}
        >
          Public record
        </span>
      </div>

      <p role="status" className="text-[15px] leading-relaxed">
        {d === 0
          ? "The record appears on the day of the decision. Anyone can check it while it can still change the outcome."
          : `For ${d} days, the decision is in effect and the public record is blank. That gap is where influence does its work.`}
      </p>
      <Note>Illustrative. It does not measure any real disclosure system.</Note>
    </Frame>
  );
}

// ---------------------------------------------------------------- 06 money flow

const FLOW = [
  {
    b: "A wealthy donor writes a check",
    tag: "Public record: none at the moment of the gift",
    desc: "Individuals and families fund political groups directly.",
  },
  {
    b: "The money moves through a company or nonprofit",
    tag: "Owner often absent from public filings",
    desc: "Layers of entities can make it hard to see who is behind a group.",
  },
  {
    b: "A Super PAC accepts unlimited sums",
    tag: "Filings arrive on a schedule, not at once",
    desc: "Large checks can sit in a group for months before they are reported.",
  },
  {
    b: "The donor gains access",
    tag: "Recorded, if at all, after the fact",
    desc: "A meeting, a waiver, a favorable rule, or an appointment.",
  },
  {
    b: "The record finally appears",
    tag: "Visible only after the decision is made",
    desc: "By the time it is filed, the policy may already be in effect.",
  },
];

export function MoneyFlow() {
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  const [lit, setLit] = useState<boolean[]>(FLOW.map(() => false));

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const idx = Number((e.target as HTMLElement).dataset.idx);
          setLit((l) => (l[idx] ? l : l.map((v, j) => (j === idx ? true : v))));
        });
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    refs.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <Frame label="How a donation becomes a decision">
      <p className="text-[14px] leading-relaxed text-muted">
        Each stage lights up as you scroll to it. The amber note under each stage shows when the public can first see
        it.
      </p>
      <ol className="mt-5 space-y-0">
        {FLOW.map((s, i) => (
          <li
            key={s.b}
            ref={(el) => {
              refs.current[i] = el;
            }}
            data-idx={i}
            className={`grid grid-cols-[36px_1fr] gap-3 border-l-2 py-3 pl-4 transition-all duration-500 ${
              lit[i] ? "border-amber opacity-100" : "border-border opacity-40"
            }`}
          >
            <span className="type-meta tabular-nums pt-0.5">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <p className="text-[16px] font-medium text-foreground">{s.b}</p>
              <p className="mt-1 text-[13px] text-amber">{s.tag}</p>
              <p className="mt-1 text-[14px] leading-relaxed text-muted">{s.desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </Frame>
  );
}
