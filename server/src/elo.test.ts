import { describe, it, expect } from 'vitest';
import { expectedScore, updateElo, updateEloDraw } from './elo.js';

describe('elo', () => {
  it('expected score favors higher rating', () => {
    expect(expectedScore(1200, 1200)).toBeCloseTo(0.5);
    expect(expectedScore(1400, 1200)).toBeGreaterThan(0.5);
  });

  it('updates ratings after win', () => {
    const { winner, loser } = updateElo(1200, 1200);
    expect(winner).toBeGreaterThan(1200);
    expect(loser).toBeLessThan(1200);
  });

  it('handles draws', () => {
    const { a, b } = updateEloDraw(1200, 1200);
    expect(a).toBe(1200);
    expect(b).toBe(1200);
  });
});
