"use client";

import { useState, type ReactNode } from "react";

// Interactives for "Tokenized Assets: The Claim Is the Product".
// The link checker scores what an issuer documents, not whether the
// documents are true. Walkthrough figures are illustrative.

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
  "mt-1.5 w-full rounded-[10px] border border-border-md bg-background px-3 py-2.5 text-[15px] text-foreground";

const pill = (on: boolean) =>
  `rounded-full border px-4 py-1.5 text-[14px] font-medium transition-colors disabled:opacity-40 ${
    on ? "border-amber bg-amber text-background" : "border-border-md text-foreground hover:border-foreground"
  }`;

// ---------------------------------------------------------------- checker

const LINKS = [
  "Named custodian holds the real asset, with visible records",
  "Independent attestation, dated and recent",
  "Named payer for the yield or return, and what happens if they stop",
  "Redemption path you can test before buying",
  "Written failure plan if the issuer disappears",
];

const ASSETS: Record<string, { label: string; hint: string }> = {
  stable: {
    label: "Stablecoin",
    hint: "For stablecoins, the peg depends on reserve quality and how often reserves are attested.",
  },
  treasury: { label: "Treasury fund", hint: "For Treasury funds, check the fund manager and minimum investment rules." },
  loan: { label: "Loan pool", hint: "For loan pools, exit liquidity and borrower defaults decide the outcome." },
  preipo: { label: "Pre-IPO shares", hint: "For pre-IPO shares, confirm the private company recognizes the transfer." },
  gold: { label: "Gold", hint: "For gold, ask for a vault audit of the holdings, not a logo." },
  property: { label: "Property", hint: "For property, confirm who owns the entity and who collects the rent." },
  reins: { label: "Reinsurance", hint: "For reinsurance, ask which losses reduce the token and how claims are paid." },
};

export function TokenLinkChecker() {
  const [asset, setAsset] = useState("stable");
  const [checked, setChecked] = useState<boolean[]>(LINKS.map(() => false));

  const count = checked.filter(Boolean).length;
  const firstMissing = LINKS.find((_, i) => !checked[i]);
  const hint = ASSETS[asset].hint;
  const verdict =
    count === 5
      ? `Every link is stated. Verify each one independently before you buy. ${hint}`
      : count <= 2
        ? `Most links are missing. Treat this as an unverified claim. Start with: ${firstMissing}. ${hint}`
        : `Partly verified. Close the next gap first: ${firstMissing}. ${hint}`;

  return (
    <Frame label="Check a token">
      <label className="text-[13px] text-muted">
        Asset type
        <select value={asset} onChange={(e) => setAsset(e.target.value)} className={field}>
          {Object.entries(ASSETS).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
      </label>

      <ul className="mt-4 divide-y divide-border">
        {LINKS.map((text, i) => (
          <li key={text}>
            <label className="flex cursor-pointer items-start gap-3 py-2.5 text-[15px] leading-snug">
              <input
                type="checkbox"
                checked={checked[i]}
                onChange={() => setChecked((c) => c.map((v, j) => (j === i ? !v : v)))}
                className="mt-1 accent-amber"
              />
              <span>{text}</span>
            </label>
          </li>
        ))}
      </ul>

      <div role="status" className="mt-5 rounded-[12px] border border-amber/60 p-4">
        <p className="type-meta tabular-nums text-foreground">Links verified: {count} of 5</p>
        <p className="mt-2 text-[15px] leading-relaxed">{verdict}</p>
      </div>

      <p className="mt-5 border-t border-border pt-4 text-[13px] leading-relaxed text-muted">
        Counts what the issuer documents, not whether the documents are true. A ticked box is where your own checking
        starts.
      </p>
    </Frame>
  );
}

// ---------------------------------------------------------------- walkthrough

const STEPS = ["The real thing", "Who holds it", "What your token gives you", "Who pays you", "What can break"];

const TYPES: { n: string; s: string[] }[] = [
  {
    n: "Stablecoin",
    s: [
      "A dollar held in reserve, usually Treasury bills and cash",
      "The issuer, such as Tether or Circle, holds the reserves",
      "A token you can redeem for $1 if the issuer honors it",
      "Nobody directly. The issuer keeps the interest on the reserves",
      "Reserves fall short, and the token drifts below $1",
    ],
  },
  {
    n: "Treasury fund",
    s: [
      "US government debt, a loan to the government",
      "A fund manager such as BlackRock or Franklin Templeton",
      "A share of a fund that holds many of these loans",
      "The US government, roughly 3.5% to 4% a year at the time of writing",
      "The fund manager fails, or minimum-investment rules keep you out",
    ],
  },
  {
    n: "Bond",
    s: [
      "A loan to a company or another country, paying fixed interest",
      "The fund or issuer that holds the bond",
      "A share of that loan, or of a fund holding many",
      "The borrower",
      "The borrower defaults, or rates rise and the bond falls if you sell early",
    ],
  },
  {
    n: "Loan pool",
    s: [
      "Business and consumer loans, such as small business or car loans",
      "The platform that originates and services the loans",
      "A slice of the pot of loans, paid as borrowers repay",
      "The borrowers, often 5% to 15% a year, because they are riskier",
      "Borrowers default, or you cannot exit quickly",
    ],
  },
  {
    n: "Stock",
    s: [
      "A share in a listed company, such as Apple or Tesla",
      "The company buying and keeping the real shares",
      "A token backed by a real share, tradable any time",
      "Nobody directly. Gains come from the price, and some pass on dividends",
      "The share price falls, or the company holding the shares fails",
    ],
  },
  {
    n: "Pre-IPO share",
    s: [
      "A share in a private company before it lists on the stock market",
      "A separate company that bought shares in the private one",
      "Usually a share in that holding company",
      "Nobody. You hope the company is worth more when it lists",
      "The private company refuses to recognize the transfer, as happened with unapproved sales",
    ],
  },
  {
    n: "Gold",
    s: [
      "Physical gold bars, usually in London or Switzerland",
      "A custodian and a vault, ideally audited by an outside firm",
      "A token backed by gold, sometimes redeemable for the bar",
      "Nobody. You only gain if the gold price rises",
      "The vault is short on gold, or the holdings were never audited",
    ],
  },
  {
    n: "Property",
    s: [
      "A rental building, often split into small pieces",
      "The entity that owns the building",
      "A small slice of the rental property, sometimes from $50",
      "The tenants, through rent, minus the costs of running the building",
      "Vacancies, repairs, falling prices, or the operator stops paying out",
    ],
  },
  {
    n: "Reinsurance",
    s: [
      "Insurance for insurers, covering disasters such as hurricanes or cyber attacks",
      "A reinsurance vehicle that takes on part of an insurer's risk",
      "A share of that reinsurance book",
      "The insurance companies, through the premiums they pay for cover",
      "A major disaster triggers claims that drain the pool, reducing the token value",
    ],
  },
  {
    n: "Collectible",
    s: [
      "A physical item such as a graded card or a watch",
      "A vault and a grading service that confirm the item",
      "A token for one item, redeemable or sellable",
      "Nobody. Value depends on what the next buyer will pay",
      "The vault or grading is wrong, or the token came from a random digital pack",
    ],
  },
];

export function TokenWalkthrough() {
  const [type, setType] = useState(0);
  const [step, setStep] = useState(0);
  const last = STEPS.length - 1;

  return (
    <Frame label="Walk through the token types">
      <label className="text-[13px] text-muted">
        Token type
        <select
          value={type}
          onChange={(e) => {
            setType(Number(e.target.value));
            setStep(0);
          }}
          className={field}
        >
          {TYPES.map((t, i) => (
            <option key={t.n} value={i}>
              {t.n}
            </option>
          ))}
        </select>
      </label>

      <div role="status" className="mt-5 min-h-[120px]">
        <p className="type-meta tabular-nums">
          Step {step + 1} of {STEPS.length}
        </p>
        <p className="mt-1 text-[19px] font-medium text-foreground">{STEPS[step]}</p>
        <p className="mt-2 text-[16px] leading-relaxed">{TYPES[type].s[step]}</p>
      </div>

      <div className="mt-4 flex gap-2" aria-hidden>
        {STEPS.map((s, i) => (
          <span key={s} className={`h-2.5 w-2.5 rounded-full ${i === step ? "bg-amber" : "bg-border-md"}`} />
        ))}
      </div>

      <div className="mt-5 flex gap-2">
        <button type="button" disabled={step === 0} onClick={() => setStep((s) => s - 1)} className={pill(false)}>
          Back
        </button>
        <button type="button" onClick={() => setStep((s) => (s === last ? 0 : s + 1))} className={pill(true)}>
          {step === last ? "Start over" : "Next"}
        </button>
      </div>
    </Frame>
  );
}
