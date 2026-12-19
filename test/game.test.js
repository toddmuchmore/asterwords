import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, tierOf, starsFor, placeRock, onStage } from '../src/game.js';
import { makeProvider, parseMyWords, letterPool } from '../src/words.js';
import { COMBO_AT, WAVE_SIZE, SHIELD_SEGMENTS, WAVE_SPEEDUP } from '../src/config.js';

function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function newGame(opts = {}) {
  const rng = seeded(opts.seed ?? 7);
  return new Game({ mode: 'play', provider: makeProvider(opts.track ?? 'short'), speed: 52, rng, ...opts });
}

// Step the clock until `until` is true, in 1/60 s frames.
function run(g, until, limit = 60 * 120) {
  for (let i = 0; i < limit && !until(); i++) g.update(1 / 60);
  assert.ok(until(), 'condition not reached');
}

function settle(g) { run(g, () => g.hitstop <= 0 && g.shots.length === 0); }

function typeWord(g, rock) {
  for (const ch of rock.word) { g.press(ch); g.update(0.1); }
}

test('combo steps start at 0, 8, 20 and 36 right keys in a row (captain: x1-x4)', () => {
  assert.deepEqual(COMBO_AT, [0, 8, 20, 36]);
  assert.equal(tierOf(0), 1);
  assert.equal(tierOf(7), 1);
  assert.equal(tierOf(8), 2);
  assert.equal(tierOf(19), 2);
  assert.equal(tierOf(20), 3);
  assert.equal(tierOf(36), 4);
});

test('stars: 95% is three, 85% is two, below is one (captain)', () => {
  assert.equal(starsFor(0.95), 3);
  assert.equal(starsFor(0.949), 2);
  assert.equal(starsFor(0.85), 2);
  assert.equal(starsFor(0.84), 1);
});

test('rocks on screen never share a first letter (captain)', () => {
  for (const track of ['letters', 'short', 'long']) {
    const g = newGame({ track, seed: 11 });
    for (let i = 0; i < 60 * 40; i++) {
      g.update(1 / 60);
      const firsts = g.liveRocks.map((r) => r.word[0]);
      assert.equal(new Set(firsts).size, firsts.length, `${track}: ${firsts.join(',')}`);
      if (g.phase !== 'play') break;
    }
    assert.ok(g.spawned > 3);
  }
});

test('first letter locks the nearest matching rock and right keys fire at once', () => {
  const g = newGame();
  run(g, () => g.liveRocks.some(onStage));
  const rock = g.liveRocks.find(onStage);
  placeRock(rock);
  g.drain();
  g.press(rock.word[0]);
  assert.equal(g.target, rock);
  const ev = g.drain().map((e) => e.t);
  assert.deepEqual(ev.slice(0, 2), ['lock', 'shot']);
  assert.equal(rock.typed, 1);
});

test('last letter bursts the rock, scores it and freezes the frame', () => {
  const g = newGame();
  run(g, () => g.liveRocks.some(onStage));
  const rock = g.liveRocks.find(onStage);
  g.drain();
  for (const ch of rock.word) g.press(ch);
  assert.equal(rock.state, 'dying');
  assert.equal(g.target, null);
  // 10 points a letter plus 20, at combo x1 (word shorter than 8 letters).
  assert.equal(g.score, rock.word.length * 10 + 20);
  run(g, () => g.rocks.indexOf(rock) < 0);
  const burst = g.drain().find((e) => e.t === 'burst');
  assert.ok(burst);
  assert.ok(g.hitstop > 0.06 && g.hitstop <= 0.08);
});

test('a wrong key drops combo one step, keeps typed letters and wobbles the rock (captain)', () => {
  const g = newGame({ track: 'long' });
  run(g, () => g.liveRocks.some(onStage));
  const rock = g.liveRocks.find(onStage);
  g.press(rock.word[0]);
  g.press(rock.word[1]);
  g.streak = 22; // combo x3
  const wrong = rock.word[2] === 'q' ? 'z' : 'q';
  g.press(wrong);
  assert.equal(g.streak, COMBO_AT[1]);
  assert.equal(rock.typed, 2);
  assert.equal(g.target, rock);
  assert.ok(rock.missT > 0);
  assert.equal(g.wrong, 1);
  g.press(rock.word[2]);
  assert.equal(rock.typed, 3);
});

test('a wrong key at combo x1 stays at zero and a key with no rock is a miss', () => {
  const g = newGame();
  g.press('#');
  assert.equal(g.streak, 0);
  assert.equal(g.wrong, 1);
  assert.equal(g.drain().filter((e) => e.t === 'bonk').length, 1);
});

test('Backspace lets go of the rock and clears its typed letters', () => {
  const g = newGame({ track: 'long' });
  run(g, () => g.liveRocks.some(onStage));
  const rock = g.liveRocks.find(onStage);
  g.press(rock.word[0]);
  g.release();
  assert.equal(g.target, null);
  assert.equal(rock.typed, 0);
});

test('a clean wave clears with three stars and 100% accuracy, then the next wave is 12% faster', () => {
  const g = newGame();
  g.drain();
  run(g, () => {
    const t = g.liveRocks.find((r) => r.typed === 0 && onStage(r));
    if (t && !g.target) typeWord(g, t);
    return g.phase === 'clear';
  });
  assert.equal(g.panel.stars, 3);
  assert.equal(g.panel.accuracy, 1);
  assert.ok(g.panel.wpm > 0);
  assert.equal(g.wordsDone, WAVE_SIZE);
  g.skipPanel();
  g.update(0.01);
  assert.equal(g.wave, 2);
  assert.ok(Math.abs(g.speedMul - WAVE_SPEEDUP) < 1e-9);
  assert.equal(g.spawned, 0);
});

test('losing all four shield segments replays the same wave in Play (captain)', () => {
  const g = newGame();
  g.wave = 3;
  g.speedMul = 1.25;
  g.drain();
  run(g, () => g.phase === 'down', 60 * 600);
  assert.equal(g.drain().filter((e) => e.t === 'shieldCrack').length, SHIELD_SEGMENTS);
  run(g, () => g.phase === 'play');
  assert.equal(g.wave, 3);
  assert.equal(g.shield, SHIELD_SEGMENTS);
  assert.equal(g.speedMul, 1.25);
  assert.equal(g.spawned, 0);
});

test('losing the shield in Endless ends the run with its score and wave (captain)', () => {
  const g = newGame({ mode: 'endless' });
  g.score = 340;
  g.drain();
  run(g, () => g.phase === 'over', 60 * 600);
  const over = g.drain().find((e) => e.t === 'gameOver');
  assert.deepEqual([over.score, over.wave], [340, 1]);
});

test('the freeze crystal slows rocks to 30% for 5 seconds, once per wave (captain)', () => {
  const g = newGame();
  run(g, () => g.liveRocks.some((r) => r.crystal && onStage(r)));
  assert.equal(g.rocks.filter((r) => r.crystal).length, 1);
  const crystal = g.rocks.find((r) => r.crystal);
  g.drain();
  for (const ch of crystal.word) g.press(ch);
  assert.equal(g.freezeT, 5);
  settle(g);
  const other = g.liveRocks[0];
  assert.ok(other, 'a second rock is on the way');
  {
    const d0 = other.d;
    g.update(1);
    const moved = d0 - other.d;
    const full = 52 * Math.max(0.7, Math.min(1.2, 1.25 - 0.06 * other.word.length));
    assert.ok(Math.abs(moved - full * 0.3) < 0.5, `${moved} vs ${full * 0.3}`);
  }
});

test('My words: pasted text is cleaned to lowercase letters, deduped and limited', () => {
  const { words, skipped } = parseMyWords('Cat, dog\nCAT  it\'s 42 hippopotamuses-everywhere bird');
  assert.deepEqual(words, ['cat', 'dog', 'bird']);
  assert.equal(skipped, 3);
});

test('letters track starts on the home row and adds rows over waves', () => {
  assert.equal(letterPool(1), 'asdfghjkl');
  assert.ok(letterPool(3).includes('q'));
  assert.ok(letterPool(5).includes('z'));
});

test('a provider with one first letter gives one rock at a time, never a clash', () => {
  const g = newGame({ track: 'custom', provider: makeProvider('custom', ['cat', 'cow', 'cup']) });
  for (let i = 0; i < 60 * 20; i++) {
    g.update(1 / 60);
    assert.ok(g.liveRocks.length <= 1);
  }
});
