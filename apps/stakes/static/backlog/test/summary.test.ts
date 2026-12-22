import { describe, expect, it } from 'vitest';
import type { EvidenceItem } from '@stakes/contracts';
import { summaryParts } from '../src/lib/summary';

const item = (id: string, title: string) =>
  ({ id, title, url: `https://example.test/${id}` }) as unknown as EvidenceItem;

describe('summaryParts', () => {
  const evidence = [
    item('ev-customer-CUST-007', 'Kilima Freight'),
    item('ev-deal-DEAL-031', 'Expansion'),
  ];

  it('turns evidence ids into numbered links in order of first use', () => {
    const parts = summaryParts(
      'Kilima Freight [ev-customer-CUST-007] waits on a deal [ev-deal-DEAL-031] [ev-customer-CUST-007].',
      evidence,
    );
    expect(
      parts.filter((p) => p.kind === 'cite').map((p) => (p.kind === 'cite' ? p.n : 0)),
    ).toEqual([1, 2, 1]);
    expect(parts.map((p) => (p.kind === 'text' ? p.text : `[${p.n}]`)).join('')).toBe(
      'Kilima Freight[1] waits on a deal[2][1].',
    );
  });

  it('splits grouped citations and drops ids it cannot show', () => {
    const parts = summaryParts('Both [ev-deal-DEAL-031, ev-unknown-X].', evidence);
    expect(parts.map((p) => (p.kind === 'text' ? p.text : `[${p.n}]`)).join('')).toBe('Both[1].');
  });

  it('leaves text without citations alone', () => {
    expect(summaryParts('Plain text.', evidence)).toEqual([{ kind: 'text', text: 'Plain text.' }]);
  });
});
