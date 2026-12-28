import { getAllEssays, type EssayMeta } from "@/lib/essays";
import { AUTHOR, GUIDES, SITE_URL, absoluteUrl } from "@/lib/site";
import { topicLabel } from "@/lib/topics";

// llms.txt (https://llmstxt.org): a Markdown index of the site for
// language models. Built from the published essays at request time so
// it can't list a draft or link to a page that doesn't exist.

const FEATURED_SLUG = "future-of-trust-infrastructure-2027";

function line(title: string, url: string, description: string): string {
  return `- [${title}](${url}): ${description}`;
}

export function GET() {
  const essays = getAllEssays();
  const updated = essays
    .map((e) => e.updated ?? e.date)
    .sort()
    .at(-1);

  const featured = essays.find((e) => e.slug === FEATURED_SLUG);

  const byDomain = new Map<string, EssayMeta[]>();
  for (const e of essays) {
    if (e.slug === FEATURED_SLUG) continue;
    const label = topicLabel(e.domain);
    byDomain.set(label, [...(byDomain.get(label) ?? []), e]);
  }
  const sections = [...byDomain.entries()]
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
    .map(
      ([label, list]) =>
        `## ${label}\n` +
        list
          .map((e) => line(e.title, absoluteUrl(`/essays/${e.slug}`), e.description))
          .join("\n"),
    );

  const parts = [
    `# Operator (\`operator.codes\`)`,
    `> Weekly essays on legal engineering, AI systems, autonomous agent liability, and verifiable infrastructure by ${AUTHOR.name}.
> Site: ${SITE_URL}
> Author: ${AUTHOR.name} (Founder & Principal Legal Engineer, Beneficial Technology)${updated ? `\n> Updated: ${updated}` : ""}`,
    `## About
Operator approaches law, corporate governance, and decentralized protocols as executable state machines and liability containment boundaries rather than static prose. Every essay separates primary-source legal or technical facts from systems analysis, written in a direct, first-person engineering voice.`,
  ];

  if (featured) {
    parts.push(
      `## Featured Field Dossier\n` +
        line(
          featured.title,
          absoluteUrl(`/essays/${featured.slug}`),
          "5 forces, 16 fieldnotes, 25 sourced signals (2025-2026), and 15 board-level questions covering C2PA provenance, hardware-attested telemetry, the synthetic-slop backlash, and enterprise AI governance. Core thesis: Generation collapsed to zero. Verification became the asset class.",
        ),
    );
  }

  parts.push(...sections);

  parts.push(
    `## Interactive Guides\n` +
      GUIDES.map((g) => line(g.title, absoluteUrl(`/guides/${g.slug}`), g.description)).join("\n"),
  );

  parts.push(`## Related Infrastructure
- [Beneficial Technology](https://beneficial.technology): Fixed-scope AI governance sprints, deterministic LLM evaluation harnesses, and portfolio assurance programs for PE operating partners and regulated builders.
- [Scoping Diagnostic](https://cal.com/beneficialtech/30min): Book a 30-minute diagnostic baseline.
- [Author on X](https://x.com/tylermalin): @tylermalin
- [RSS feed](${absoluteUrl("/feed.xml")}): Every published essay.`);

  return new Response(parts.join("\n\n") + "\n", {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}
