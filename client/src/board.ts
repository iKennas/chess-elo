import { Chess } from 'chess.js';

export function legalMovesFrom(fen: string, from: string): string[] {
  const chess = new Chess(fen);
  return chess.moves({ square: from as 'e2', verbose: true }).map((m) => m.to);
}
