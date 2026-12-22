import type { EvidenceItem } from '@stakes/contracts';

export type SummaryPart =
  { kind: 'text'; text: string } | { kind: 'cite'; n: number; url: string; title: string };

// The AI summary cites evidence as [ev-...] ids. Readers get numbered links instead, in
// order of first appearance; ids that match no visible evidence are dropped.
export function summaryParts(text: string, evidence: EvidenceItem[]): SummaryPart[] {
  const byId = new Map(evidence.map((e) => [e.id, e]));
  const numbers = new Map<string, number>();
  const out: SummaryPart[] = [];
  let last = 0;
  for (const match of text.matchAll(/\s*\[([^\]]*\bev-[^\]]*)\]/g)) {
    if (match.index > last) out.push({ kind: 'text', text: text.slice(last, match.index) });
    for (const id of match[1]!.split(/[\s,;]+/)) {
      const item = byId.get(id);
      if (!item) continue;
      if (!numbers.has(id)) numbers.set(id, numbers.size + 1);
      out.push({ kind: 'cite', n: numbers.get(id)!, url: item.url, title: item.title });
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) });
  return out;
}
