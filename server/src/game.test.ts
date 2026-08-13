import { describe, it, expect } from 'vitest';
import { ChessGame } from './game.js';

describe('game', () => {
  it('records moves', () => {
    const g = new ChessGame('w', 'b', 1200, 1200);
    const m = g.applyMove('e2', 'e4');
    expect(m?.san).toBe('e4');
    expect(g.moves).toHaveLength(1);
  });
});
