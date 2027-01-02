# Lantern Market Curling — call the shot, bend it with the broom, out-skip the AI

A complete original curling game under red-gold night-market lanterns, played in a desktop
browser from static files with keyboard and mouse. Four ends against the AI Skip: call your
shot (draw, guard or takeout), set spin, charge power, then sweep to bend the line home.
Hammer and last-stone advantage decide close ends; closest stone scores.

## Play

- Pick a difficulty on the title screen: `1` Casual, `2` Club, `3` Master (the AI
  Skip's aim tightens). A trajectory preview with a ghost stone shows where your
  throw comes to rest, and a first-shot hint teaches the controls in game.
- Mouse or touch aims; hold mouse, touch or Space to charge power; release to throw.
  Sweeping throws up ice spray and a broom swish; the final screen tallies your
  shots, takeouts, ends won and best end.
- `1` draw, `2` guard, `3` takeout; `Q`/`E` spin; arrow keys fine-aim.
- While your stone slides, hold mouse or Space to sweep: less friction, swept lane steers it.
- `R` rematch after the final score.

Run locally with `node serve.ts`, then open http://localhost:8080. No network requests,
no build step, no libraries: plain canvas and ES modules under `game/src/`, one job per file
(config, physics, scoring, ai-skip, render-sheet, render-hud, audio, main).

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` and writes `dossier.json`. MIT licensed.

## Competition

Entered in [Make the best curling game](https://make.fun/bounty/best-curling-game-20261228-2125) on [make.fun](https://make.fun).

![competition](https://make.fun/badge/best-curling-game-20261228-2125.svg)
![rank](https://make.fun/badge/best-curling-game-20261228-2125/xudamownag/lantern-market-curling/rank.svg)
![reward](https://make.fun/badge/best-curling-game-20261228-2125/xudamownag/lantern-market-curling/reward.svg)
