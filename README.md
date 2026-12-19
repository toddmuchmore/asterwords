# Asterwords

A typing game for kids and grown-ups. Friendly rocks drift toward your planet with a word on each one. Type the word to blast the rock before it reaches the shield.

**Play it:** https://asterwords.toddmuchmore.org

## How to play

- Type the first letter of any word to lock on to that rock. No two rocks on screen start with the same letter.
- Every right key fires at once and chips the rock. The last letter bursts it.
- A wrong key makes a soft bonk and costs one combo step. The letters you already typed stay. Backspace lets go of a rock.
- Combo goes from x1 to x4 after 8, 20 and 36 right keys in a row.
- A wave is 12 rocks. Clear it for 1 to 3 stars (85% and 95% accuracy). Each wave is 12% faster.
- The planet's shield has 4 segments. In Play, losing them all replays the wave. In Endless, it ends the run.
- Each wave has one freeze crystal. Type its word to slow every rock to 30% for 5 seconds.
- Escape pauses, and so does leaving the window.

## Menus

- **Players**: up to four local profiles, each with its own word track and best scores.
- **Words**: letters (home row first), short words, long words, or **My words**, a list you paste in (spelling words, for example).
- **Settings**: look (Toy or Neon), word size 22 to 44 px, rock speed, screen shake, fewer flashes (on by default when your device asks for reduced motion) and effects volume. Word size and rock speed are kept for each player; the rest are shared.

Everything is saved in your browser only. There are no accounts and nothing is sent anywhere.

## Run it locally

There is no build step and no dependencies. Because the game uses JavaScript modules, serve the folder instead of opening `index.html` directly:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Run the rules tests (Node 20 or newer):

```bash
node --test test/
```

## How it is made

Plain JavaScript modules and Canvas 2D. All art is drawn in code and all sounds are made with the Web Audio API. The only bundled asset is the Fredoka font.

## Credits

The Fredoka font is by the Fredoka Project Authors and is used under the SIL Open Font License 1.1. See [`fonts/OFL.txt`](fonts/OFL.txt).
