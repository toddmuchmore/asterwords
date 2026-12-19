const SHORT = `ant arm axe apple bee ball bird boat cat cake cow corn dog duck door drum egg elf ear east
fish frog fox fan goat gum game girl hat hen home hill ink inch iron igloo jam jump jet joy kite king key kid
lamp leaf lion log map moon milk mouse nest net nose nut owl oval oak oat pig play pond pie quiz quit quack
rain ring rock red sun star ship snow tree toy tent tiger up use urn van vest vase web wolf wind worm yak yarn
yes yoyo zip zoo zero`.split(/\s+/);

const LONG = `astronaut asteroid balloon beacon crater cosmos dolphin dragon eclipse engine falcon forest galaxy
gravity horizon harbor ignite island jupiter jungle kitchen kingdom lantern lightning meteor mountain nebula
neptune octopus orange planet photon penguin quantum quarter rocket rainbow satellite saturn telescope thruster
universe umbrella voyager volcano whistle window xylophone yellow yogurt zeppelin zigzag`.split(/\s+/);

export const MAX_CUSTOM_WORDS = 200;
export const MAX_WORD_LENGTH = 14;

const HOME = 'asdfghjkl';
const TOP = 'qwertyuiop';
const BOTTOM = 'zxcvbnm';

// Letters track grows by keyboard row: home row first, then the top row, then everything.
export function letterPool(wave) {
  if (wave <= 2) return HOME;
  if (wave <= 4) return HOME + TOP;
  return HOME + TOP + BOTTOM;
}

/** Split pasted text into clean lowercase a-z words; reports how many it dropped. */
export function parseMyWords(text) {
  const seen = new Set();
  const words = [];
  let skipped = 0;
  for (const raw of String(text).split(/[\s,;]+/)) {
    if (!raw) continue;
    const w = raw.toLowerCase();
    if (!/^[a-z]+$/.test(w) || w.length > MAX_WORD_LENGTH || words.length >= MAX_CUSTOM_WORDS) {
      skipped++;
      continue;
    }
    if (seen.has(w)) continue;
    seen.add(w);
    words.push(w);
  }
  return { words, skipped };
}

/**
 * A provider picks the next word for a rock. It never returns a word whose
 * first letter is in `usedFirst`, so two rocks on screen never share one.
 */
export function makeProvider(track, myWords = []) {
  const recent = [];
  const remember = (w) => {
    recent.push(w);
    if (recent.length > 8) recent.shift();
    return w;
  };
  if (track === 'letters') {
    return {
      track,
      cap: 6,
      gap: 1.6,
      pick(usedFirst, wave, rng) {
        const pool = [...letterPool(wave)].filter((c) => !usedFirst.has(c));
        return pool.length ? remember(pool[Math.floor(rng() * pool.length)]) : null;
      },
    };
  }
  const list = track === 'custom' && myWords.length ? myWords : track === 'long' ? LONG : SHORT;
  return {
    track,
    cap: track === 'long' ? 4 : 5,
    gap: track === 'long' ? 3.2 : 2.4,
    pick(usedFirst, wave, rng) {
      let pool = list.filter((w) => !usedFirst.has(w[0]) && !recent.includes(w));
      if (!pool.length) pool = list.filter((w) => !usedFirst.has(w[0]));
      return pool.length ? remember(pool[Math.floor(rng() * pool.length)]) : null;
    },
  };
}

export const TRACKS = [
  { id: 'letters', label: 'Letters' },
  { id: 'short', label: 'Short words' },
  { id: 'long', label: 'Long words' },
  { id: 'custom', label: 'My words' },
];
