import { Chess } from 'chess.js';
import { updateElo, updateEloDraw } from './elo.js';

export type MoveRecord = { san: string; fen: string; at: string };

export class ChessGame {
  chess = new Chess();
  moves: MoveRecord[] = [];
  whiteId: string;
  blackId: string;
  whiteRating: number;
  blackRating: number;
  spectators = new Set<string>();

  constructor(whiteId: string, blackId: string, whiteRating: number, blackRating: number) {
    this.whiteId = whiteId;
    this.blackId = blackId;
    this.whiteRating = whiteRating;
    this.blackRating = blackRating;
  }

  turn(): 'w' | 'b' {
    return this.chess.turn();
  }

  applyMove(from: string, to: string, promotion?: string): MoveRecord | null {
    const result = this.chess.move({ from, to, promotion: promotion as 'q' | undefined });
    if (!result) return null;
    const rec: MoveRecord = { san: result.san, fen: this.chess.fen(), at: new Date().toISOString() };
    this.moves.push(rec);
    return rec;
  }

  isOver(): boolean {
    return this.chess.isGameOver();
  }

  result(): { winner: 'w' | 'b' | 'draw' | null; reason: string } {
    if (this.chess.isCheckmate()) return { winner: this.chess.turn() === 'w' ? 'b' : 'w', reason: 'checkmate' };
    if (this.chess.isDraw()) return { winner: 'draw', reason: 'draw' };
    if (this.chess.isStalemate()) return { winner: 'draw', reason: 'stalemate' };
    return { winner: null, reason: 'ongoing' };
  }

  ratingUpdate(): { white: number; black: number } | null {
    const r = this.result();
    if (r.winner === null) return null;
    if (r.winner === 'draw') {
      const u = updateEloDraw(this.whiteRating, this.blackRating);
      return { white: u.a, black: u.b };
    }
    if (r.winner === 'w') {
      const u = updateElo(this.whiteRating, this.blackRating);
      return { white: u.winner, black: u.loser };
    }
    const u = updateElo(this.blackRating, this.whiteRating);
    return { white: u.loser, black: u.winner };
  }
}
