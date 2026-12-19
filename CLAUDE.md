# CLAUDE.md

Guidance for Claude Code (claude.ai/code) when working in this repository.

## What this is

Asterwords is a static, browser-only typing game. There is no build step, bundler or package install. Plain JavaScript modules and Canvas 2D, all art drawn in code, sounds made with the Web Audio API, one bundled font (Fredoka, SIL OFL, license in `fonts/OFL.txt`).

## Running and testing

```bash
python3 -m http.server 8000     # ES modules do not load from file://
node --test test/               # game rules, no browser needed (Node 20+)
```

There is no browser test suite. After a change, play it in a browser: lock on, type a word, make a mistake, clear a wave, lose the shield in Play and in Endless, pause with Escape, and check the console is empty. Check that six rocks hold 60 fps in both looks.

## Layout

- `index.html`, `styles.css`: DOM menus (title, settings, My words, pause, game over) over a single `<canvas>`.
- `src/config.js`: stage size, combo steps, wave size, default settings. The default word track is short words.
- `src/words.js`: word lists, track providers (never return a word whose first letter is already on screen), My words parsing.
- `src/game.js`: all rules (`Game`). No DOM, no drawing, no sound: `press`, `release`, `update` append events that `drain()` returns. Keep it that way so `test/game.test.js` can run it.
- `src/fx.js`: visual-only state (particles, shockwaves, floating text, shake, rocket aim), driven by game events.
- `src/render.js`: drawing for the Toy and Neon looks.
- `src/audio.js`: sound effects. The audio context starts on the first key or click.
- `src/storage.js`: profiles, settings and best scores in one `localStorage` record (`asterwords.v2`); bad data falls back to defaults.
- `src/main.js`: screens, input, pause, the frame loop.

## Rules to keep

- Logical stage is 960 x 540; the canvas scales it. Speeds are in logical pixels per second.
- No `console` calls and no debug keys.
- Avoid `shadowBlur` in per-frame drawing; it is slow without a GPU. Glows are layered strokes (`glowStroke`).
- Meaning is never color alone: the locked rock has an outline and the next letter is underlined.
- Tests name a rule from the README "How to play" list. Do not add a test without one.
