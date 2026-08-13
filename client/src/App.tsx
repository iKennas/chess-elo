import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';

const WS_URL = 'ws://localhost:3001';

export default function App() {
  const params = new URLSearchParams(location.search);
  const playerId = params.get('player') ?? 'anon';
  const [fen, setFen] = useState(Chess.DEFAULT_POSITION);
  const [status, setStatus] = useState('connecting');
  const [gameId, setGameId] = useState<string | null>(null);
  const [color, setColor] = useState<'w' | 'b' | null>(null);
  const [moves, setMoves] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [ws, setWs] = useState<WebSocket | null>(null);

  const chess = useMemo(() => new Chess(fen), [fen]);
  const board = chess.board();

  useEffect(() => {
    const socket = new WebSocket(WS_URL);
    socket.onopen = () => { socket.send(JSON.stringify({ type: 'join', playerId })); setStatus('connected'); };
    socket.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.type === 'matched') {
        setGameId(msg.gameId);
        setFen(msg.fen);
        setColor(msg.white === playerId ? 'w' : msg.black === playerId ? 'b' : null);
        setStatus('in game');
      }
      if (msg.type === 'move') { setFen(msg.fen); setMoves(msg.moves.map((m: { san: string }) => m.san)); }
      if (msg.type === 'game_over') { setStatus(`game over: ${msg.result.reason}`); }
      if (msg.type === 'queued') setStatus(`queued (${msg.queueSize})`);
    };
    setWs(socket);
    return () => socket.close();
  }, [playerId]);

  function findMatch() { ws?.send(JSON.stringify({ type: 'find_match' })); }

  function onSquare(sq: string) {
    if (!gameId || !ws) return;
    if (!selected) { setSelected(sq); return; }
    ws.send(JSON.stringify({ type: 'move', from: selected, to: sq }));
    setSelected(null);
  }

  const files = 'abcdefgh';
  return (
    <div style={{ fontFamily: 'system-ui', padding: 16 }}>
      <h1>chess-elo</h1>
      <p>Player: {playerId} · {status} {color && `(playing ${color === 'w' ? 'white' : 'black'})`}</p>
      <button onClick={findMatch}>Find match</button>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 48px)', marginTop: 12 }}>
        {board.flat().map((piece, i) => {
          const rank = 8 - Math.floor(i / 8);
          const file = files[i % 8];
          const sq = `${file}${rank}`;
          const dark = (Math.floor(i / 8) + i) % 2 === 1;
          return (
            <div key={sq} onClick={() => onSquare(sq)} style={{
              width: 48, height: 48, background: selected === sq ? '#f6d365' : dark ? '#769656' : '#eeeed2',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, cursor: 'pointer'
            }}>
              {piece ? (piece.color === 'w' ? piece.type.toUpperCase() : piece.type) : ''}
            </div>
          );
        })}
      </div>
      <p>Moves: {moves.join(' ')}</p>
    </div>
  );
}
