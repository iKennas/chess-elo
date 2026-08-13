const K = 32;

export function expectedScore(ratingA: number, ratingB: number): number {
  return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
}

export function updateElo(winnerRating: number, loserRating: number): { winner: number; loser: number } {
  const expW = expectedScore(winnerRating, loserRating);
  const expL = expectedScore(loserRating, winnerRating);
  return {
    winner: Math.round(winnerRating + K * (1 - expW)),
    loser: Math.round(loserRating + K * (0 - expL)),
  };
}

export function updateEloDraw(ratingA: number, ratingB: number): { a: number; b: number } {
  const expA = expectedScore(ratingA, ratingB);
  const expB = expectedScore(ratingB, ratingA);
  return {
    a: Math.round(ratingA + K * (0.5 - expA)),
    b: Math.round(ratingB + K * (0.5 - expB)),
  };
}
