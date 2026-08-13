import { describe, it, expect } from 'vitest';
import { MatchmakingQueue } from './matchmaking.js';

describe('matchmaking', () => {
  it('pairs two players', () => {
    const q = new MatchmakingQueue();
    q.enqueue({ id: 'a', wsId: '1', rating: 1200 });
    q.enqueue({ id: 'b', wsId: '2', rating: 1210 });
    const pair = q.tryMatch();
    expect(pair).not.toBeNull();
    expect(pair!.map((p) => p.id).sort()).toEqual(['a', 'b']);
  });

  it('removes player on dequeue', () => {
    const q = new MatchmakingQueue();
    q.enqueue({ id: 'a', wsId: '1', rating: 1200 });
    q.dequeue('a');
    expect(q.size()).toBe(0);
  });
});
