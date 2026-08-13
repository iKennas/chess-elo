export type QueuedPlayer = { id: string; wsId: string; rating: number };

export class MatchmakingQueue {
  private queue: QueuedPlayer[] = [];

  enqueue(player: QueuedPlayer): void {
    const idx = this.queue.findIndex((p) => p.id === player.id);
    if (idx >= 0) this.queue.splice(idx, 1);
    this.queue.push(player);
    this.queue.sort((a, b) => a.rating - b.rating);
  }

  dequeue(playerId: string): void {
    this.queue = this.queue.filter((p) => p.id !== playerId);
  }

  size(): number {
    return this.queue.length;
  }

  /** Pair two closest-rated players waiting. Returns [p1, p2] or null. */
  tryMatch(): [QueuedPlayer, QueuedPlayer] | null {
    if (this.queue.length < 2) return null;
    this.queue.sort((a, b) => a.rating - b.rating);
    let bestIdx = 0;
    let bestGap = Infinity;
    for (let i = 0; i < this.queue.length - 1; i++) {
      const gap = this.queue[i + 1].rating - this.queue[i].rating;
      if (gap < bestGap) { bestGap = gap; bestIdx = i; }
    }
    const a = this.queue.splice(bestIdx, 1)[0];
    const b = this.queue.splice(bestIdx, 1)[0];
    return [a, b];
  }
}
