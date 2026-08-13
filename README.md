# chess-elo

Real-time chess over WebSockets with **matchmaking queue**, **ELO ratings**, move history, and a spectator stub. Rules via **chess.js**.

Built because I wanted to see how Glicko-style rating updates feel in a live lobby without wiring up lichess.

## Run

```bash
# terminal 1
cd server && npm install && npm run dev

# terminal 2
cd client && npm install && npm run dev
```

Open `http://localhost:5175?player=alice` in one tab and `?player=bob` in another — both hit "Find match" to pair.

## Tests

```bash
npm test
```

## Layout

```
client/   React board, WS client
server/   matchmaking, ELO, chess.js game loop
```

## License

MIT — see [LICENSE](LICENSE).
