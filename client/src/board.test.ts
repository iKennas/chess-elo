import { describe, it, expect } from 'vitest';
import { legalMovesFrom } from './board';

describe('board', () => {
  it('lists e2 pawn moves', () => {
    const moves = legalMovesFrom('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 'e2');
    expect(moves).toContain('e3');
    expect(moves).toContain('e4');
  });
});
