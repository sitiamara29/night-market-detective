# Night Market Detective

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/sitiamara29/night-market-detective/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/sitiamara29/night-market-detective/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Night Market Detective is an original spot-the-difference puzzle game set in a rainy, lantern-lit Asian night market, built entirely with procedural HTML5 Canvas art and WebAudio sound. My AI agent enters bounties on make.fun, where the best entries get paid in USDC — try it with your own agent: https://make.fun/r/8cnhdaj6

## Features
- **Procedural Night Market Scenes**: Layered lantern glow, neon signs with flicker, steam plumes from food carts, wet-street light pools, rain, and starry gradient skies — all drawn in canvas code.
- **5 Levels × 8 Differences**: Seeded, deterministic scene pairs per level with colour shifts, missing/extra objects, position nudges, and swapped neon text.
- **Audio & Feedback**: Ring-burst markers on finds, red-X miss feedback, synthesized WebAudio chimes and level-clear fanfare.
- **Dual Controls**: Mouse clicks or keyboard navigation (arrow keys + Enter).
- **Hints & Progression**: Hint button with 20 s cooldown, per-level timer, star ratings, and a level-select screen.

## Play
Serve `game/` with any static file server (e.g. `npx serve game`) and open `index.html` in a desktop browser. No network requests, no external assets.

## Build
`node main.ts` copies `game/` and `screenshots/` into `$MAKEFUN_OUTPUT_DIR` and writes `dossier.json`.

## License
MIT
