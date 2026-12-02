# APEX HARBOR: Night Circuit Championship

[![make.fun](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/funtoons/apex-harbor-racing-v1/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/funtoons/apex-harbor-racing-v1/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)

An original pseudo-3D canvas racing game. Race a 12-event night championship
from harbor docks to a midnight final: segmented roads with curves and hills,
seven AI rivals, drifting, nitro, weather, a garage with six cars and
upgrades, stars, credits and championship points. Fully offline — no
libraries, no network, no external fonts.

## How to play

- **Steer:** ← → or A / D (or hold the on-screen ◀ ▶ buttons with the mouse)
- **Accelerate / brake:** ↑ ↓ or W / S (or hold GAS / BRK)
- **Drift:** Shift or Space — slide through hairpins, watch tyre wear
- **Nitro:** N or Ctrl — meter refills from clean driving and drifting
- **Pause:** P · **Mute:** M · **Restart:** R · **Garage:** G · **Menu:** Esc
- Click menus, events, cars and upgrades with the mouse.

Finish in the top three to earn stars, credits and points. Spend credits in
the garage on engine, tyres and nitro upgrades (five levels each); your
build, stars and settings are saved in the browser.

## Features

- 12 championship events, each with its own layout, palette and weather
  (harbor dusk, neon docks, desert mirage, rain city, ice harbor, volcano rim…)
- 6 selectable cars with different speed / acceleration / grip / nitro stats
- Live position, standings tower with gaps, minimap, lap and sector splits,
  best lap, corner warnings and a big speed readout
- AI rivals with individual pace and racing lines, light rubber-banding,
  collisions, off-road slowdown and rumble
- Podium results report with lap times, sector splits, points, stars and a
  short driving analysis
- WebAudio engine hum, countdown beeps, lap chime and crash thud (starts
  after your first interaction; M mutes)

## Run locally

```sh
node serve.ts        # serves game/ on port 8080
node main.ts         # copies game/ + screenshots/ to the output dir and writes dossier.json
```

Screenshot modes (deterministic renders of the real game):
`?shot=cover`, `?shot=garage`, `?shot=results`, `?shot=rain`.
