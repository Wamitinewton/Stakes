import type { ScoreHistory } from '@stakes/contracts';

export function historyChange(points: ScoreHistory['points']): number {
  if (points.length < 2) return 0;
  return points.at(-1)!.score - points[0]!.score;
}
