import {
  W, H, CENTER, SHIELD_R, SHIELD_SEGMENTS, COMBO_AT, WAVE_SIZE, WAVE_SPEEDUP,
  FREEZE_SLOW, FREEZE_SECONDS, HITSTOP_SECONDS, SHOT_SECONDS,
} from './config.js';

const HUES = [28, 266, 330, 205, 160, 48];
const CLEAR_AUTO_SECONDS = 6;
const DOWN_SECONDS = 2.6;

export function tierOf(streak) {
  let tier = 1;
  for (let i = 1; i < COMBO_AT.length; i++) if (streak >= COMBO_AT[i]) tier = i + 1;
  return tier;
}

export function starsFor(accuracy) {
  return accuracy >= 0.95 ? 3 : accuracy >= 0.85 ? 2 : 1;
}

// Distance from the planet to the stage edge along an angle.
function edgeDist(a) {
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  let best = Infinity;
  if (dx > 1e-6) best = Math.min(best, (W - CENTER.x) / dx);
  if (dx < -1e-6) best = Math.min(best, -CENTER.x / dx);
  if (dy > 1e-6) best = Math.min(best, (H - CENTER.y) / dy);
  if (dy < -1e-6) best = Math.min(best, -CENTER.y / dy);
  return best;
}

export function placeRock(r) {
  r.x = CENTER.x + Math.cos(r.a) * r.d;
  r.y = CENTER.y + Math.sin(r.a) * r.d;
}

export function makeRock(rng, word, angle, size, crystal = false) {
  const pts = [];
  for (let i = 0; i < 9; i++) pts.push(0.84 + rng() * 0.26);
  const rock = {
    word, typed: 0, a: angle, d: edgeDist(angle) + size * 1.1, r: size, pts, rot: rng() * 6.28,
    spin: (rng() - 0.5) * 1.2, curve: (rng() - 0.5) * 0.12, hue: HUES[Math.floor(rng() * HUES.length)],
    crystal, x: 0, y: 0, state: 'live', missT: 0, kick: 0,
    craters: [[-0.4 + rng() * 0.5, 0.1 + rng() * 0.3, 0.14 + rng() * 0.08], [0.15 + rng() * 0.3, -0.1 + rng() * 0.45, 0.1 + rng() * 0.06]],
  };
  placeRock(rock);
  return rock;
}

export function onStage(r) {
  return r.x > -r.r && r.x < W + r.r && r.y > -r.r && r.y < H + r.r;
}

/**
 * All game rules, with no drawing or sound. Each call to press/update appends
 * events; the shell drains them to drive effects and audio.
 */
export class Game {
  constructor({ mode = 'play', provider, speed = 52, rng = Math.random } = {}) {
    this.mode = mode;
    this.provider = provider;
    this.baseSpeed = speed;
    this.rng = rng;
    this.events = [];
    this.rocks = [];
    this.shots = [];
    this.target = null;
    this.wave = 1;
    this.speedMul = 1;
    this.score = 0;
    this.streak = 0;
    this.shield = SHIELD_SEGMENTS;
    this.wordsDone = 0;
    this.freezeT = 0;
    this.hitstop = 0;
    this.phase = 'play';
    this.phaseT = 0;
    this.panel = null;
    this.nextId = 1;
    this.startWave();
  }

  get combo() { return tierOf(this.streak); }
  get frozen() { return this.freezeT > 0; }
  get liveRocks() { return this.rocks.filter((r) => r.state === 'live'); }

  startWave() {
    this.spawned = 0;
    this.spawnT = 0.5;
    this.right = 0;
    this.wrong = 0;
    this.chars = 0;
    this.waveTime = 0;
    this.crystalAt = 3 + Math.floor(this.rng() * 6);
    this.rocks = [];
    this.shots = [];
    this.target = null;
    this.shield = SHIELD_SEGMENTS;
    this.phase = 'play';
    this.emit({ t: 'waveStart', wave: this.wave });
  }

  emit(e) { this.events.push(e); }

  drain() {
    const out = this.events;
    this.events = [];
    return out;
  }

  maxOnStage() {
    return Math.min(this.provider.cap, 2 + this.wave);
  }

  trySpawn() {
    const used = new Set(this.liveRocks.map((r) => r.word[0]));
    const crystal = this.spawned === this.crystalAt;
    const word = this.provider.pick(used, this.wave, this.rng);
    if (!word) return false;
    // Pick the emptiest of a few random bearings so rocks fan out around the planet.
    const others = this.liveRocks;
    let bestA = 0;
    let bestGap = -1;
    for (let k = 0; k < 10; k++) {
      const a = this.rng() * Math.PI * 2;
      if (Math.sin(a) > 0.8 || Math.sin(a) < -0.94) continue;
      let gap = 10;
      for (const o of others) gap = Math.min(gap, Math.abs(Math.atan2(Math.sin(a - o.a), Math.cos(a - o.a))));
      if (gap > bestGap) { bestGap = gap; bestA = a; }
    }
    const base = this.provider.track === 'letters' ? 26 : word.length > 5 ? 36 : 32;
    const rock = makeRock(this.rng, word, bestA, base + this.rng() * 6, crystal);
    rock.id = this.nextId++;
    this.rocks.push(rock);
    this.spawned++;
    return true;
  }

  press(key) {
    if (this.phase !== 'play') return;
    if (!this.target) {
      // First letters are unique among live rocks, so at most one rock matches.
      const hit = this.liveRocks.find((r) => onStage(r) && r.word[0] === key);
      if (!hit) { this.wrongKey(null, key); return; }
      this.target = hit;
      this.emit({ t: 'lock', rock: this.target });
      this.rightKey(this.target);
      return;
    }
    if (this.target.word[this.target.typed] === key) this.rightKey(this.target);
    else this.wrongKey(this.target, key);
  }

  release() {
    if (!this.target) return;
    this.target.typed = 0;
    this.target = null;
    this.emit({ t: 'release' });
  }

  rightKey(r) {
    const before = tierOf(this.streak);
    r.typed++;
    this.right++;
    this.chars++;
    this.streak++;
    const after = tierOf(this.streak);
    if (after > before) this.emit({ t: 'praise', tier: after });
    const final = r.typed >= r.word.length;
    this.emit({ t: 'shot', rock: r, index: r.typed - 1, final });
    this.shots.push({ rock: r, t: 0, final });
    if (!final) return;
    r.state = 'dying';
    this.target = null;
    this.wordsDone++;
    const points = r.word.length * 10 * after + 20 * after;
    this.score += points;
    r.points = points;
    if (r.crystal) {
      this.freezeT = FREEZE_SECONDS;
      this.emit({ t: 'freeze' });
    }
  }

  wrongKey(r, key) {
    this.wrong++;
    // A wrong key costs one combo step: back to the start of the step below.
    this.streak = COMBO_AT[Math.max(0, tierOf(this.streak) - 2)];
    if (r) r.missT = 0.32;
    this.emit({ t: 'bonk', rock: r, key });
  }

  update(dt) {
    if (this.phase === 'clear') {
      this.phaseT -= dt;
      if (this.phaseT <= 0) this.nextWave();
      return;
    }
    if (this.phase === 'down') {
      this.phaseT -= dt;
      if (this.phaseT <= 0) this.startWave();
      return;
    }
    if (this.phase !== 'play') return;
    if (this.hitstop > 0) { this.hitstop -= dt; return; }

    if (this.freezeT > 0) this.freezeT = Math.max(0, this.freezeT - dt);
    const slow = this.freezeT > 0 ? FREEZE_SLOW : 1;
    this.waveTime += dt;

    this.spawnT -= dt;
    const live = this.liveRocks.length;
    if (live === 0 && this.spawnT > 0.6) this.spawnT = 0.6;
    if (this.spawnT <= 0 && this.spawned < WAVE_SIZE && live < this.maxOnStage()) {
      const gap = this.provider.gap * (52 / this.baseSpeed) / Math.sqrt(this.speedMul);
      this.spawnT = this.trySpawn() ? Math.min(gap, 4) : 0.3;
    }

    for (let i = this.rocks.length - 1; i >= 0; i--) {
      const r = this.rocks[i];
      if (r.state !== 'live') continue;
      const lenFactor = Math.max(0.7, Math.min(1.2, 1.25 - 0.06 * r.word.length));
      r.d -= this.baseSpeed * this.speedMul * slow * lenFactor * dt;
      r.a += r.curve * dt * slow;
      r.rot += r.spin * dt * slow;
      if (r.missT > 0) r.missT -= dt;
      if (r.kick > 0) r.kick -= dt * 6;
      placeRock(r);
      if (r.d <= SHIELD_R + r.r * 0.55) {
        this.rocks.splice(i, 1);
        if (this.target === r) this.target = null;
        this.crackShield(r);
        if (this.phase !== 'play') return;
      }
    }

    for (let s = this.shots.length - 1; s >= 0; s--) {
      const sh = this.shots[s];
      sh.t += dt;
      if (sh.t < SHOT_SECONDS) continue;
      this.shots.splice(s, 1);
      const r = sh.rock;
      if (sh.final) {
        const i = this.rocks.indexOf(r);
        if (i >= 0) this.rocks.splice(i, 1);
        this.hitstop = HITSTOP_SECONDS;
        this.emit({ t: 'burst', rock: r, points: r.points, crystal: r.crystal });
      } else if (r.state === 'live') {
        r.d += 6;
        r.kick = 1;
        placeRock(r);
        this.emit({ t: 'chip', rock: r });
      }
    }

    if (this.spawned >= WAVE_SIZE && this.rocks.length === 0 && this.shots.length === 0) this.clearWave();
  }

  accuracy() {
    const total = this.right + this.wrong;
    return total ? this.right / total : 1;
  }

  clearWave() {
    const accuracy = this.accuracy();
    const minutes = this.waveTime / 60;
    const wpm = minutes > 0 ? Math.round(this.chars / 5 / minutes) : 0;
    this.panel = { wave: this.wave, stars: starsFor(accuracy), accuracy, wpm };
    this.phase = 'clear';
    this.phaseT = CLEAR_AUTO_SECONDS;
    this.target = null;
    this.freezeT = 0;
    this.emit({ t: 'waveClear', ...this.panel });
  }

  nextWave() {
    this.wave++;
    this.speedMul *= WAVE_SPEEDUP;
    this.startWaveCarryingShield();
  }

  startWaveCarryingShield() {
    // Endless has one shield for the whole run: a cleared wave mends one segment.
    const carried = this.mode === 'endless' ? Math.min(SHIELD_SEGMENTS, this.shield + 1) : SHIELD_SEGMENTS;
    this.startWave();
    this.shield = carried;
  }

  skipPanel() {
    if (this.phase === 'clear') this.phaseT = 0;
  }

  crackShield(r) {
    this.shield--;
    this.emit({ t: 'shieldCrack', rock: r, left: this.shield });
    if (this.shield > 0) return;
    this.target = null;
    this.rocks = [];
    this.shots = [];
    if (this.mode === 'endless') {
      this.phase = 'over';
      this.emit({ t: 'gameOver', score: this.score, wave: this.wave });
    } else {
      this.phase = 'down';
      this.streak = 0;
      this.phaseT = DOWN_SECONDS;
      this.emit({ t: 'shieldDown', wave: this.wave });
    }
  }
}
