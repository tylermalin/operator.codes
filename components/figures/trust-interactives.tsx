"use client";

import { useState, type ReactNode } from "react";

// Interactives for "Future of Trust Infrastructure (2027)".
// The chart uses only paired figures stated in the essay's signals.
// The rails simulator and readiness check are deterministic logic,
// not measurements.

function Frame({ label, tag = "Interactive", children }: { label: string; tag?: string; children: ReactNode }) {
  return (
    <div className="not-prose my-12 rounded-[14px] border border-border-md bg-surface">
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3 sm:px-6">
        <span className="type-meta text-foreground">{label}</span>
        <span className="type-meta shrink-0">{tag}</span>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </div>
  );
}

const pill = (on: boolean) =>
  `rounded-full border px-4 py-1.5 text-[14px] font-medium transition-colors ${
    on ? "border-amber bg-amber text-background" : "border-border-md text-foreground hover:border-foreground"
  }`;

// ---------------------------------------------------------------- trust shift

type Shift = {
  key: string;
  label: string;
  before: { label: string; value: number };
  after: { label: string; value: number };
  format: (n: number) => string;
  read: string;
  source: string;
  href: string;
};

const SHIFTS: Shift[] = [
  {
    key: "deepfakes",
    label: "Deepfakes shared",
    before: { label: "2023", value: 500_000 },
    after: { label: "2025", value: 8_000_000 },
    format: (n) => (n >= 1_000_000 ? `${n / 1_000_000}M` : `${n / 1_000}K`),
    read: "Sixteen times as many deepfakes in two years. Detection by eye is not a control: in one study, 0.1% of people spotted every fake.",
    source: "UK Government",
    href: "https://www.gov.uk/government/case-studies/innovating-to-detect-deepfakes-and-protect-the-public",
  },
  {
    key: "brand",
    label: "Heavy AI use lowers brand trust",
    before: { label: "2025", value: 20 },
    after: { label: "Q2 2026", value: 39 },
    format: (n) => `${n}%`,
    read: "The share of consumers who would trust a favorite brand less for heavy AI use nearly doubled in a year.",
    source: "Fractl",
    href: "https://www.frac.tl/ai-statistics/",
  },
  {
    key: "helpful",
    label: "AI seen as more helpful than search",
    before: { label: "Prior year", value: 82 },
    after: { label: "Q2 2026", value: 54 },
    format: (n) => `${n}%`,
    read: "Usage rose while perceived helpfulness fell 28 points. Volume is not the same as trust.",
    source: "Fractl",
    href: "https://www.frac.tl/ai-statistics/",
  },
  {
    key: "agents",
    label: "$1B+ enterprises scaling agents",
    before: { label: "2025", value: 27 },
    after: { label: "2026", value: 40 },
    format: (n) => `${n}%`,
    read: "Large firms are putting agents into production faster than smaller firms, which stayed flat at 22%. Rails have to arrive at the same speed.",
    source: "McKinsey",
    href: "https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai",
  },
];

export function TrustShiftChart() {
  const [key, setKey] = useState(SHIFTS[0].key);
  const s = SHIFTS.find((x) => x.key === key)!;
  const max = Math.max(s.before.value, s.after.value);
  const rising = s.after.value > s.before.value;
  const change = rising
    ? s.before.value >= 1000
      ? `${Math.round(s.after.value / s.before.value)}x`
      : `+${s.after.value - s.before.value} pts`
    : `${s.after.value - s.before.value} pts`;

  const rows = [
    { ...s.before, tone: "bg-border-hi" },
    { ...s.after, tone: rising && s.key !== "agents" ? "bg-red" : s.key === "agents" ? "bg-accent" : "bg-amber" },
  ];

  return (
    <Frame label="Where trust moved">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Choose a signal">
        {SHIFTS.map((x) => (
          <button key={x.key} role="tab" aria-selected={x.key === key} onClick={() => setKey(x.key)} className={pill(x.key === key)}>
            {x.label}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[84px_1fr] items-center gap-3 sm:grid-cols-[110px_1fr]">
            <span className="type-meta">{r.label}</span>
            <div className="flex items-center gap-3">
              <div className="h-7 flex-1 overflow-hidden rounded-[6px] bg-surface-2">
                <div
                  className={`h-full rounded-[6px] ${r.tone} transition-[width] duration-500 ease-[var(--ease)]`}
                  style={{ width: `${Math.max(2, (r.value / max) * 100)}%` }}
                />
              </div>
              <span className="w-14 text-right font-mono text-[15px] tabular-nums text-foreground">{s.format(r.value)}</span>
            </div>
          </div>
        ))}
      </div>

      <div role="status" className="mt-6 rounded-[12px] border border-amber/60 p-4">
        <p className="type-meta tabular-nums text-foreground">Change: {change}</p>
        <div className="mt-2 grid">
          {SHIFTS.map((x) => (
            <p
              key={x.key}
              aria-hidden={x.key !== key}
              className={`[grid-area:1/1] text-[15px] leading-relaxed ${x.key === key ? "" : "invisible"}`}
            >
              {x.read}
            </p>
          ))}
        </div>
      </div>

      <p className="mt-5 border-t border-border pt-4 text-[13px] leading-relaxed text-muted">
        Source:{" "}
        <a href={s.href} className="underline underline-offset-2 hover:text-foreground">
          {s.source}
        </a>
        . Bars are scaled to the larger value in each pair.
      </p>
    </Frame>
  );
}

// ---------------------------------------------------------------- agent rails

type Rail = { key: string; label: string; stops: string; contains?: boolean };

const RAILS: Rail[] = [
  {
    key: "callback",
    label: "Out-of-band callback on payment changes",
    stops: "A callback to the vendor's number on file reveals the voice request was never made. The wire is held.",
  },
  {
    key: "allowlist",
    label: "Payee allowlist (new payees need human approval)",
    stops: "The payee is not on the allowlist, so the agent cannot add it alone. The request goes to a human queue.",
  },
  {
    key: "cap",
    label: "Spending cap on the agent's session key ($25,000)",
    stops: "The $250,000 wire exceeds the session key's $25,000 cap. The signing layer refuses it before it reaches the bank.",
  },
  {
    key: "harness",
    label: "Deterministic eval harness on payment actions",
    stops: "The harness flags a first-time payee, an unusual amount, and an urgent voice-only instruction. The action fails its gate.",
  },
  {
    key: "wrapper",
    label: "Legal containment wrapper (agent acts through its own entity)",
    stops: "",
    contains: true,
  },
];

export function AgentRails() {
  const [on, setOn] = useState<Record<string, boolean>>({});
  const stopper = RAILS.find((r) => !r.contains && on[r.key]);
  const contained = on.wrapper;
  const active = RAILS.filter((r) => on[r.key]).length;

  return (
    <Frame label="What stops the bad wire?" tag="Illustrative scenario">
      <p className="text-[15px] leading-relaxed">
        A finance agent receives a voice message that sounds exactly like the CFO: pay a new vendor $250,000 today. Turn
        rails on to see what catches it.
      </p>

      <ul className="mt-4 divide-y divide-border">
        {RAILS.map((r, i) => (
          <li key={r.key}>
            <label className="flex cursor-pointer items-start gap-3 py-2.5 text-[15px] leading-snug">
              <input
                type="checkbox"
                checked={!!on[r.key]}
                onChange={() => setOn((o) => ({ ...o, [r.key]: !o[r.key] }))}
                className="mt-1 accent-amber"
              />
              <span>
                <span className="type-meta mr-2 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                {r.label}
              </span>
            </label>
          </li>
        ))}
      </ul>

      <div role="list" className="mt-5 grid gap-2 sm:grid-cols-4" aria-label="Transaction path">
        {["Voice instruction", "Agent decides", "Signs and sends", "Funds leave"].map((step, i) => {
          const blocked = !!stopper && i >= 2;
          return (
            <div
              role="listitem"
              key={step}
              className={`rounded-[10px] border px-3 py-2 text-[13px] transition-colors ${
                blocked ? "border-border text-faint line-through" : i === 3 ? "border-red/60 text-foreground" : "border-border-md text-foreground"
              }`}
            >
              {step}
            </div>
          );
        })}
      </div>

      <div role="status" className={`mt-5 rounded-[12px] border p-4 ${stopper ? "border-accent-border" : "border-red/60"}`}>
        <p className="type-meta text-foreground">
          {stopper ? "Stopped" : "Funds sent"} · {active} of {RAILS.length} rails on
        </p>
        <p className="mt-2 text-[15px] leading-relaxed">
          {stopper
            ? stopper.stops
            : "Nothing between the instruction and the bank checks it. The system prompt said to be careful. That is not a control."}
        </p>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          {contained
            ? "If something does fail, the loss sits inside the agent's entity and its capped account, not across the parent's balance sheet."
            : stopper
              ? "No containment wrapper: if a future failure gets through, the deploying company carries the full loss."
              : "No containment wrapper: the deploying company carries the full $250,000 and any downstream liability."}
        </p>
      </div>

      <p className="mt-5 border-t border-border pt-4 text-[13px] leading-relaxed text-muted">
        Not a measurement. The first rail switched on (in list order) is shown as the one that catches the wire; in
        practice they stack, and each one covers failures the others miss.
      </p>
    </Frame>
  );
}

// ---------------------------------------------------------------- readiness

type Audience = "investors" | "buyers" | "operators";

const CHECKS: Record<Audience, { label: string; items: { q: string; move: string }[] }> = {
  investors: {
    label: "Investors",
    items: [
      {
        q: "We know which portfolio assets lose pricing power when synthetic substitutes hit zero marginal cost.",
        move: "Map each holding's core output against what a model can produce for free today.",
      },
      {
        q: "Our diligence uses continuous, tamper-evident data, not self-reported PDFs.",
        move: "Pick one diligence input and require a signed or system-generated source for it.",
      },
      {
        q: "Companies running autonomous software have real liability containment, not prompt disclaimers.",
        move: "Ask each agent-heavy company what entity, cap, and record bound an agent's actions.",
      },
      {
        q: "Claimed AI moats rest on verified proprietary data, not a wrapper over a rented API.",
        move: "Ask for the data lineage behind each claimed moat, and what happens if the API changes.",
      },
      {
        q: "An acquirer could audit how our targets' models make decisions.",
        move: "Require reproducible evaluation results as part of exit readiness.",
      },
    ],
  },
  buyers: {
    label: "Enterprise buyers",
    items: [
      {
        q: "If an agent made a bad transaction tomorrow, we can name the exact boundary that stops it.",
        move: "Write down the cap, approval step, and kill switch for every agent that can move money.",
      },
      {
        q: "We know which supplier claims are measured by hardware versus estimated on a spreadsheet.",
        move: "Tag your top ten supplier claims as measured, attested, or estimated.",
      },
      {
        q: "A third-party auditor could reproduce our AI evaluation results on demand.",
        move: "Version your eval sets and harness so a run can be repeated byte for byte.",
      },
      {
        q: "Our policies and specs are readable by the AI agents now evaluating us.",
        move: "Publish an llms.txt and machine-readable security and policy pages.",
      },
      {
        q: "We know how much budget pays for AI volume versus AI verification.",
        move: "Split this year's AI spend into generation and verification lines.",
      },
    ],
  },
  operators: {
    label: "Operators",
    items: [
      {
        q: "We know where synthetic noise costs our team the most time.",
        move: "Track review hours for one week and find the single largest sink.",
      },
      {
        q: "We have a deterministic harness on at least one manual review step before automating it.",
        move: "Choose the review step with the clearest pass and fail rule and write it as tests.",
      },
      {
        q: "Doubling output with agents would raise client trust, not lower it.",
        move: "Ask two clients what proof they would need to accept agent-made work.",
      },
      {
        q: "We know which physical or cryptographic proof would shorten our sales cycle or insurance renewal.",
        move: "List what buyers and insurers ask for most, and which of it you can sign.",
      },
      {
        q: "We could produce our system's exact state at any past moment within minutes.",
        move: "Add append-only, timestamped logs to the system a regulator would ask about first.",
      },
    ],
  },
};

const ANSWERS = [
  { label: "Yes", score: 2 },
  { label: "Partly", score: 1 },
  { label: "No", score: 0 },
];

export function ProofReadiness() {
  const [aud, setAud] = useState<Audience>("investors");
  const [ans, setAns] = useState<Record<string, number>>({});
  const set = CHECKS[aud];
  const keyFor = (i: number) => `${aud}-${i}`;
  const answered = set.items.filter((_, i) => ans[keyFor(i)] !== undefined).length;
  const score = set.items.reduce((t, _, i) => t + (ans[keyFor(i)] ?? 0), 0);
  const weakest = set.items.findIndex((_, i) => (ans[keyFor(i)] ?? -1) === 0);
  const partial = set.items.findIndex((_, i) => ans[keyFor(i)] === 1);
  const gap = weakest >= 0 ? weakest : partial;

  const band =
    answered < set.items.length
      ? `Answer all five to see where you stand. ${answered} of 5 answered.`
      : score >= 9
        ? "Proof-ready. You can show the record, not just the output. Keep it reproducible."
        : score >= 5
          ? "Partly provable. Some claims would survive an audit; others rest on trust."
          : "Mostly unproven. Today, buyers, insurers, and acquirers are taking your word for it.";

  return (
    <Frame label="Proof readiness check">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Choose your role">
        {(Object.keys(CHECKS) as Audience[]).map((a) => (
          <button key={a} role="tab" aria-selected={a === aud} onClick={() => setAud(a)} className={pill(a === aud)}>
            {CHECKS[a].label}
          </button>
        ))}
      </div>

      <ul className="mt-5 divide-y divide-border">
        {set.items.map((item, i) => (
          <li key={item.q} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <span className="text-[15px] leading-snug">{item.q}</span>
            <span className="flex shrink-0 gap-2" role="radiogroup" aria-label={item.q}>
              {ANSWERS.map((a) => {
                const sel = ans[keyFor(i)] === a.score;
                return (
                  <button
                    key={a.label}
                    role="radio"
                    aria-checked={sel}
                    onClick={() => setAns((s) => ({ ...s, [keyFor(i)]: a.score }))}
                    className={`min-h-11 min-w-[60px] rounded-full border px-4 text-[14px] transition-colors sm:min-h-8 sm:min-w-0 sm:px-3 sm:text-[13px] ${
                      sel ? "border-amber bg-amber text-background" : "border-border-md hover:border-foreground"
                    }`}
                  >
                    {a.label}
                  </button>
                );
              })}
            </span>
          </li>
        ))}
      </ul>

      <div role="status" className="mt-5 rounded-[12px] border border-amber/60 p-4">
        <div className="flex items-center justify-between gap-4">
          <p className="type-meta tabular-nums text-foreground">Score: {score} of 10</p>
          <div className="h-2 w-32 overflow-hidden rounded-full bg-surface-2" aria-hidden>
            <div className="h-full bg-amber transition-[width] duration-300" style={{ width: `${score * 10}%` }} />
          </div>
        </div>
        <p className="mt-2 text-[15px] leading-relaxed">{band}</p>
        {gap >= 0 && (
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            <span className="text-foreground">First move:</span> {set.items[gap].move}
          </p>
        )}
      </div>

      <p className="mt-5 border-t border-border pt-4 text-[13px] leading-relaxed text-muted">
        A self-assessment, not a benchmark. Nothing you enter leaves this page.
      </p>
    </Frame>
  );
}
