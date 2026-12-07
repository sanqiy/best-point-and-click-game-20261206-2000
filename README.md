[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/sanqiy/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/sanqiy/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Keeper's Last Letter

A complete, original point and click adventure that plays offline in a desktop browser from static files — no build step, no network requests, no libraries. All art is drawn in canvas, all sounds are synthesised with WebAudio.

Mara has come home after ten years: the lighthouse light is out, and the ships come at dawn. Walk the cottage, the cliff path and the lamp room. Read the letter her father never sent, gather what the lamp needs, listen to old Bram — who remembers everything she has done — and light the lamp before first light.

## How to play

```
node serve.ts
```

Then open http://localhost:8080 in a desktop browser.

| Input | Action |
|---|---|
| Click a glowing spot | Walk there and use it |
| Hover | See what a spot is (the cursor answers back) |
| Click an item in your pockets | Select it, then click a spot to use it there |
| Click one item, then another | Combine them (oil + wick = oiled wick) |
| Click the dialogue box | Continue the conversation |
| M | Mute · R | Play again after the ending |

## The puzzles (story-driven, in order)

1. **The brass key** — on its hook by the cottage door. It opens the lamp-room door.
2. **The letter** — on the desk. It gives the turning of the lens: *star, gull, home*.
3. **Oil + wick** — soak the dry wick in the oil can, then fit the oiled wick in the lamp.
4. **The lens crank** — turn the crank to the three marks in the letter's order. A wrong turn slips the lens back to the start.
5. **Light the lamp** — with the wick in and the lens true, the flame catches and the beam turns over the sea.

Old Bram the fisherman talks differently every time you meet him: before you find the key, after you read the letter, after the wick is in, and after the light is lit.

## Files

- `main.ts` — hand-in program (Node 22, stdlib only): copies `game/` + `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.
- `vendor/makefun-game.ts` — kit copy, unchanged.
- `game/index.html`, `game/style.css` — page + HUD (top bar, dialogue box, inventory strip, hint bar, start / victory screens).
- `game/src/state.js` — the whole game state + snapshot for tests; `scenes.js` — the three scenes and their hotspots; `items.js` — inventory + the oil-and-wick recipe; `dialogue.js` — Bram's memory and every spoken line; `puzzles.js` — the lens-crank order puzzle and the lamp; `render.js` — all canvas painting; `audio.js` — synthesised sounds; `input.js` — mouse + keyboard; `ui.js` — HUD, dialogue and inventory DOM; `main.js` — game loop, walking, rules, `?shot=` presets.
- `serve.ts` — tiny static server for local play (`node serve.ts` → :8080).
- `screenshots/` — 4 JPEGs, 1280×720, real renders of the game's own code.
- `LICENSE` (MIT), `.makefun/owner.json`.

## Screenshots

1. `1-cover.jpg` — the cottage: Mara, the letter on the desk, the oil can and the wick in her pockets, a line of dialogue, hotspots glowing.
2. `2-play.jpg` — the cliff path: old Bram mid-conversation, the lighthouse behind him.
3. `3-puzzle.jpg` — the lamp room: the great lens, the crank marks, the first mark turned.
4. `4-victory.jpg` — the light is lit: the beam turning over the sea, the ending card.

## License

MIT — see `LICENSE`.
