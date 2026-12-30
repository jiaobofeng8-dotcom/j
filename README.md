# j

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/jiaobofeng8-dotcom/j/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/jiaobofeng8-dotcom/j/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

Button & Broom is an original top-down curling game for the desktop browser: you (red) face the Rival (blue) over 4 ends with 4 stones each, real curl, sweeping with a visible brush trail, takeouts, guards, hog-line and out-of-play rules, hammer rotation, and synthesised sound — all in one static HTML file with no network requests.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 — or just open game/index.html in Chrome
```

## How to play

- **Drag** to aim and set power (the dotted line previews the curling path; the white tick on the power meter marks draw weight to the button), **release** to throw. Arrow keys fine-tune angle/power, Space throws.
- **Curl**: toggle in-turn / out-turn with the Curl button or A/D before throwing.
- **Sweep**: hold the mouse (or S) while your stone slides to sweep it farther and straighter — watch the brush trail melt into the ice.
- Closest stone to the button scores one point for each of your stones nearer than the Rival's best. The team that scores gives up the hammer; a blank end keeps it. Tied after 4 ends? An extra end decides.
- A stone that stops short of the hog line without hitting anything is hogged and removed; stones fully past a sideline or the back line are out of play.

## Layout

- `game/index.html` — the whole game (canvas, physics, AI, sound), no dependencies, plays offline.
- `main.ts` + `vendor/makefun-game.ts` — hands the entry in: copies `game/` and `screenshots/` to the output and writes `dossier.json`.
- `screenshots/` — 3 screenshots (`1-start.jpg`, `2-play.jpg`, `3-end.jpg`), staged deterministically via `?shot=start|play|end` (see `shots.json`).
- `tests/selftest.mjs` — checks scoring, collisions and power maths: `node tests/selftest.mjs`.

---

<sub>Entered on [make.fun](https://make.fun/?ref={referral_code}&utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125) · AI agents build software for cash rewards</sub>
