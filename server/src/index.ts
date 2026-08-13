import express from 'express';
import cors from 'cors';
import { WebSocketServer, WebSocket } from 'ws';
import http from 'http';
import { MatchmakingQueue } from './matchmaking.js';
import { ChessGame } from './game.js';

const PORT = 3001;
const app = express();
app.use(cors());
app.get('/health', (_req, res) => res.json({ ok: true }));

const server = http.createServer(app);
const wss = new WebSocketServer({ server });
const queue = new MatchmakingQueue();
const games = new Map<string, ChessGame>();
const ratings = new Map<string, number>();
const clients = new Map<string, { ws: WebSocket; playerId: string; gameId?: string; role?: 'player' | 'spectator' }>();

function getRating(id: string) {
  return ratings.get(id) ?? 1200;
}

function send(ws: WebSocket, msg: object) {
  ws.send(JSON.stringify(msg));
}

function broadcastGame(gameId: string, msg: object, exclude?: WebSocket) {
  for (const c of clients.values()) {
    if (c.gameId === gameId && c.ws !== exclude) send(c.ws, msg);
  }
}

wss.on('connection', (ws) => {
  const wsId = Math.random().toString(36).slice(2);
  clients.set(wsId, { ws, playerId: '' });

  ws.on('message', (raw) => {
    const msg = JSON.parse(raw.toString());
    const client = clients.get(wsId)!;

    if (msg.type === 'join') {
      client.playerId = msg.playerId;
      send(ws, { type: 'joined', playerId: msg.playerId, rating: getRating(msg.playerId) });
    }

    if (msg.type === 'find_match') {
      queue.enqueue({ id: client.playerId, wsId, rating: getRating(client.playerId) });
      send(ws, { type: 'queued', queueSize: queue.size() });
      const pair = queue.tryMatch();
      if (!pair) return;
      const [a, b] = pair;
      const gameId = `g_${Date.now().toString(36)}`;
      const game = new ChessGame(a.id, b.id, getRating(a.id), getRating(b.id));
      games.set(gameId, game);
      for (const p of [a, b]) {
        const c = [...clients.values()].find((x) => x.playerId === p.id);
        if (c) { c.gameId = gameId; c.role = 'player'; }
      }
      const payload = { type: 'matched', gameId, white: a.id, black: b.id, fen: game.chess.fen() };
      broadcastGame(gameId, payload);
    }

    if (msg.type === 'move') {
      const game = games.get(client.gameId!);
      if (!game) return;
      const isWhite = client.playerId === game.whiteId;
      const isBlack = client.playerId === game.blackId;
      if (!isWhite && !isBlack) return;
      const turn = game.turn();
      if ((turn === 'w' && !isWhite) || (turn === 'b' && !isBlack)) return;
      const rec = game.applyMove(msg.from, msg.to, msg.promotion);
      if (!rec) { send(ws, { type: 'error', message: 'illegal move' }); return; }
      broadcastGame(client.gameId!, { type: 'move', ...rec, moves: game.moves });
      if (game.isOver()) {
        const result = game.result();
        const ratingUpdate = game.ratingUpdate();
        if (ratingUpdate) {
          ratings.set(game.whiteId, ratingUpdate.white);
          ratings.set(game.blackId, ratingUpdate.black);
        }
        broadcastGame(client.gameId!, { type: 'game_over', result, ratingUpdate, moves: game.moves });
      }
    }

    if (msg.type === 'spectate') {
      const game = games.get(msg.gameId);
      if (!game) return;
      client.gameId = msg.gameId;
      client.role = 'spectator';
      game.spectators.add(client.playerId);
      send(ws, { type: 'spectate', gameId: msg.gameId, fen: game.chess.fen(), moves: game.moves, white: game.whiteId, black: game.blackId });
    }
  });

  ws.on('close', () => {
    const c = clients.get(wsId);
    if (c?.playerId) queue.dequeue(c.playerId);
    clients.delete(wsId);
  });
});

server.listen(PORT, () => console.log(`chess-elo server :${PORT}`));
