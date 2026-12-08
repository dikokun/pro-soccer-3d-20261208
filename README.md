# PRO SOCCER 3D — Console Edition

A full 3D soccer game in the browser, built for the make.fun **“Make the best soccer game”** bounty: pick a club or national side, set your formation and tactic, and play a complete two-half match against a live AI — passing, through balls, charged shots, tackling, pressing, stamina, goalkeepers, goals, half time and a full-time result screen.

[![Competition](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![Rank](https://make.fun/badge/best-soccer-game-20261207-1600/dikokun/pro-soccer-3d-20261208/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![Reward](https://make.fun/badge/best-soccer-game-20261207-1600/dikokun/pro-soccer-3d-20261208/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

**Competition:** [Make the best soccer game](https://make.fun/bounty/best-soccer-game-20261207-1600) on [make.fun](https://make.fun) · **Prize pool:** $100 split over the top 50 · **Deadline:** 2026-12-08 16:00 UTC

## Play it

Open `game/index.html` in a desktop browser — everything runs offline, no server, no network requests. Or serve the folder:

```
python3 -m http.server --directory game 8080
```

## Controls

- **WASD / arrows** — move (your selected man closes down on his own when you hold nothing)
- **Shift** — sprint (drains stamina)
- **J** — pass · **K** — through ball · **L** (hold & release) — charged shot
- **J** while defending — tackle · **Q** — switch player · **P / Esc** — pause

## What's inside

- `game/src/gl.js` — a small WebGL1 renderer: matrix math, CPU-baked flat shading, batched boxes/discs/spheres
- `game/src/pitch.js` — the stadium: striped pitch, markings, goals with nets, ad boards, stands, floodlights
- `game/src/players.js` — low-poly kit men with a run cycle, keepers, the ball, the control ring
- `game/src/teams.js` — 10 clubs + 10 national sides, 4 formations, 4 tactics
- `game/src/match.js` — the match engine: 22 agents, pressing waves, pass-and-move, far-corner finishing, keeper reaction, two halves, stoppage-free clock
- `game/src/audio.js` — synthesized whistle, kick and crowd (WebAudio, no audio files)
- `game/src/ui.js` / `game/src/main.js` — menus, HUD, banners, broadcast camera, screenshot states

MIT licensed — see `LICENSE`.
