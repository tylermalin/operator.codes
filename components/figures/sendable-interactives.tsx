"use client";

import { useState, type ReactNode } from "react";

// Interactives for "Usable Is Not Sendable". Scores and weights are
// illustrative, not Harvey's LAB 2.0 data. The claim checker is a
// surface heuristic (numbers, years, section references, case names),
// not a citation check.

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

const field =
  "mt-1.5 w-full rounded-[10px] border border-border-md bg-background px-3 text-[15px] text-foreground";

const pill = (on: boolean) =>
  `rounded-full border px-4 py-1.5 text-[14px] font-medium transition-colors ${
    on ? "border-amber bg-amber text-background" : "border-border-md text-foreground hover:border-foreground"
  }`;

// ---------------------------------------------------------------- weights

const AXES = ["Reasoning", "Accuracy", "Completeness", "Instruction following", "Tone", "Style"] as const;
type Axis = (typeof AXES)[number];

const AREAS: Record<string, { label: string; w: Record<Axis, number> }> = {
  lit: { label: "Litigation", w: { Reasoning: 20, Accuracy: 35, Completeness: 20, "Instruction following": 10, Tone: 5, Style: 10 } },
  tx: { label: "Transactional", w: { Reasoning: 15, Accuracy: 30, Completeness: 25, "Instruction following": 15, Tone: 5, Style: 10 } },
  ih: { label: "In-house", w: { Reasoning: 15, Accuracy: 25, Completeness: 15, "Instruction following": 25, Tone: 10, Style: 10 } },
};

const DRAFT_A: Record<Axis, number> = { Reasoning: 9, Accuracy: 7, Completeness: 10, "Instruction following": 6, Tone: 6, Style: 6 };
const DRAFT_B: Record<Axis, number> = { Reasoning: 7, Accuracy: 8, Completeness: 6, "Instruction following": 9, Tone: 8, Style: 8 };

export function WeightsSelector() {
  const [area, setArea] = useState("lit");
  const w = AREAS[area].w;
  const score = (d: Record<Axis, number>) => AXES.reduce((s, a) => s + (w[a] / 100) * d[a], 0);
  const sa = score(DRAFT_A);
  const sb = score(DRAFT_B);
  const winner = Math.abs(sa - sb) < 1e-9 ? "Tie" : sa > sb ? "Draft A: comprehensive" : "Draft B: concise";

  return (
    <Frame label="Same drafts, different winner">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Practice area">
        {Object.entries(AREAS).map(([k, v]) => (
          <button key={k} type="button" aria-pressed={area === k} onClick={() => setArea(k)} className={pill(area === k)}>
            {v.label}
          </button>
        ))}
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[420px] text-[14px] tabular-nums">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="type-meta py-2 pr-3 font-normal">Axis</th>
              <th className="type-meta py-2 pr-3 text-right font-normal">Weight</th>
              <th className="type-meta py-2 pr-3 text-right font-normal">Draft A: comprehensive</th>
              <th className="type-meta py-2 text-right font-normal">Draft B: concise</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {AXES.map((a) => (
              <tr key={a}>
                <td className="py-2 pr-3">{a}</td>
                <td className="py-2 pr-3 text-right">{w[a]}%</td>
                <td className="py-2 pr-3 text-right">{DRAFT_A[a]}</td>
                <td className="py-2 text-right">{DRAFT_B[a]}</td>
              </tr>
            ))}
            <tr className="font-medium">
              <td className="py-2 pr-3">Weighted score</td>
              <td />
              <td className={`py-2 pr-3 text-right ${sa > sb ? "text-amber" : ""}`}>{sa.toFixed(2)}</td>
              <td className={`py-2 text-right ${sb > sa ? "text-amber" : ""}`}>{sb.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div role="status" className="mt-5 rounded-[12px] border border-amber/60 p-4 text-[15px]">
        Ranks first under {AREAS[area].label.toLowerCase()} weights: <strong>{winner}</strong>
      </div>

      <p className="mt-5 border-t border-border pt-4 text-[13px] leading-relaxed text-muted">
        Illustrative scores on a 1 to 10 scale, not Harvey&apos;s data. Each practice area&apos;s weights sum to 100. Change
        the weights and the winner can change. That is the point of declaring them in advance.
      </p>
    </Frame>
  );
}

// ---------------------------------------------------------------- tiers

const TIERS = [
  { name: "Usable", q: "Is this a helpful start?", who: "Lawyer preference votes", blind: "Whether each claim traces to a source" },
  { name: "Sendable", q: "Could I sign this as my own work?", who: "The signing lawyer", blind: "Verification of individual claims" },
  {
    name: "Verified",
    q: "Does every claim and citation trace to the record?",
    who: "Machine check, then attorney review",
    blind: "Judgment, unless the attorney supplies it",
  },
];

export function TierLadder() {
  const [i, setI] = useState(0);
  const t = TIERS[i];
  return (
    <Frame label="The three tiers">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Tier">
        {TIERS.map((x, j) => (
          <button key={x.name} type="button" aria-pressed={i === j} onClick={() => setI(j)} className={pill(i === j)}>
            {x.name}
          </button>
        ))}
      </div>
      <dl role="status" className="mt-5 divide-y divide-border text-[15px]">
        {[
          ["Question", t.q],
          ["Certified by", t.who],
          ["Main blind spot", t.blind],
        ].map(([k, v]) => (
          <div key={k} className="grid gap-1 py-2.5 min-[440px]:grid-cols-[140px_1fr]">
            <dt className="type-meta text-foreground">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </Frame>
  );
}

// ---------------------------------------------------------------- claims

const DEMO =
  "The regional team acquired three offices in 2026. One acquired entity stores its archive off-site with a legacy vendor [vendor contract, sec. 9.2]. That contract carries a $120,000 extraction penalty. The memo recommends one retention schedule across all three offices. Batch extraction must start by March 2027 [internal project plan, p. 3]. Most records fall under a seven-year retention period. The memo does not name an owner for the vendor waiver.";

type Row = { kind: "sourced" | "flag" | "framing"; text: string };

function classify(text: string): Row[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const isClaim = /\d|%|\bv\.|\bU\.S\.C\.|\bRule \d|\bSection \d|\b(19|20)\d{2}\b/.test(s);
      const hasSource = /\[[^\]]+\]|\(source[^)]*\)/i.test(s);
      return { kind: !isClaim ? "framing" : hasSource ? "sourced" : "flag", text: s };
    });
}

const LABEL: Record<Row["kind"], string> = { sourced: "Sourced", flag: "No source", framing: "Framing" };

export function ClaimChecker() {
  const [text, setText] = useState("");
  const [rows, setRows] = useState<Row[] | null>(null);

  const run = (t: string) => setRows(t.trim() ? classify(t) : []);
  const claims = rows?.filter((r) => r.kind !== "framing").length ?? 0;
  const sourced = rows?.filter((r) => r.kind === "sourced").length ?? 0;

  return (
    <Frame label="Sendable-claim checker">
      <label className="text-[13px] text-muted">
        Paste a paragraph from a draft. Sentences with numbers, section references, years, or case names count as claims.
        Add a source in square brackets to mark one as sourced.
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          className={`${field} py-2.5 leading-relaxed`}
        />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setText(DEMO);
            run(DEMO);
          }}
          className={pill(false)}
        >
          Load demo paragraph
        </button>
        <button type="button" onClick={() => run(text)} className={pill(true)}>
          Check claims
        </button>
      </div>

      {rows && (
        <div role="status" className="mt-6">
          {rows.length === 0 ? (
            <p className="text-[15px] text-muted">Paste a paragraph first, or load the demo.</p>
          ) : (
            <>
              <p className="type-meta tabular-nums text-foreground">
                {rows.length} sentences · {claims} look like claims · {sourced} carry a source · {claims - sourced} need one
              </p>
              <ul className="mt-3 divide-y divide-border">
                {rows.map((r, j) => (
                  <li key={j} className="flex items-start gap-3 py-2.5">
                    <span
                      className={`type-meta mt-0.5 w-20 shrink-0 ${
                        r.kind === "flag" ? "text-amber" : r.kind === "sourced" ? "text-foreground" : "text-faint"
                      }`}
                    >
                      {LABEL[r.kind]}
                    </span>
                    <span className={`text-[15px] leading-snug ${r.kind === "framing" ? "text-muted" : ""}`}>{r.text}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      <p className="mt-5 border-t border-border pt-4 text-[13px] leading-relaxed text-muted">
        Illustrative heuristic, not a citation check. It spots sentences that look like factual claims and whether they carry
        a bracketed source. It does not confirm that the source exists or says what the sentence claims.
      </p>
    </Frame>
  );
}
