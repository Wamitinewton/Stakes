import { describe, expect, it } from 'vitest';
import { historyChange } from '../../src/frontend/history';

describe('score history', () => {
  it('calculates the change from the first to last point', () => {
    expect(historyChange([])).toBe(0);
    expect(historyChange([{ date: '2026-11-20', score: 72 }])).toBe(0);
    expect(
      historyChange([
        { date: '2026-11-18', score: 70 },
        { date: '2026-11-19', score: 65 },
        { date: '2026-11-20', score: 72 },
      ]),
    ).toBe(2);
  });
});
