# Lantern Row — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/jayaalmuaziz-jpg/lantern-row-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/jayaalmuaziz-jpg/lantern-row-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Entered in the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

A complete, original spot-the-difference game that runs offline in a desktop
browser from its own static files. Three hand-drawn scenes — a night market,
an orchard morning and a harbor at dusk — each hide 10 differences between
the two pictures. Find them all before the clock runs out.

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server --directory game 8080
# then visit http://localhost:8080
```

- Click either picture where the two differ. Found differences get a gold
  ring and a check badge on both panels; the big counter shows how many
  remain.
- Wrong clicks cost 5 seconds and break your combo. Fast finds build a
  combo bonus; leftover time converts to score.
- `H` spends a hint (teal ring, −50 points), `P` pauses, arrow keys move a
  crosshair, `Tab` switches panels, `Enter` marks the crosshair spot.
- Sound effects are synthesized with WebAudio — no audio files, no network.

## Layout

- `game/index.html` + `game/style.css` — page and HUD
- `game/src/scene-data.js` — the three scenes and their difference spots
- `game/src/draw-scene.js` — procedural canvas art for every scene
- `game/src/game-state.js` — pure rules: guesses, scoring, hints, clock
- `game/src/sound.js` — synthesized sound effects
- `game/src/main.js` — input, markers, HUD and level flow
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game in play

## License

MIT — see `LICENSE`.
