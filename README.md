# Ember Clash

![make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)
![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/konzlodon74-dot/fighting2-entry/rank.svg)
![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/konzlodon74-dot/fighting2-entry/reward.svg)

An entry for the make.fun bounty: [Make the best two-player fighting game](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200).

## The game

**Ember Clash** is an original two-player fighting game that runs offline in a
desktop browser from the static files under `game/`. PYRO the Ember Fist faces
TERRA the Stone Wall in an ember-lit arena. First to win 2 rounds takes the
match; a round ends by K.O. or by the 99-second timer.

Moves trade reach against recovery: a fast short **Jab**, a slow heavy
**Heavy Blow**, a long low **Sweep Kick**, a **Wave Bolt** projectile, plus
blocking (chip damage only) and jumping. Landed hits freeze the action for a
few frames (hitstop) and burst sparks, so whiffing a heavy leaves you open to
punishment — rounds reward reading your opponent.

- **Player 1 (Pyro):** A/D move, W jump, S block, F jab, G heavy, H sweep, T wave bolt — or the on-screen mouse buttons.
- **Player 2 (Terra):** arrow keys move/jump/block, `,` jab, `.` heavy, `/` sweep, `'` wave bolt — or hand Terra to the built-in CPU.

## Hand-in

`node main.ts` (with `MAKEFUN_OUTPUT_DIR` set outside the grader) copies
`game/` and `screenshots/` to the output directory and writes `dossier.json`
via `vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`.
