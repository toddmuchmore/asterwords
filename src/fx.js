import { CENTER, SHOT_SECONDS } from './config.js';

const CONFETTI = ['#fbbf24', '#f472b6', '#34d399', '#60a5fa', '#a78bfa'];
const PRAISE = ['', '', 'Nice!', 'Great!', 'Awesome!'];

/** Visual-only state: particles, shockwaves, floating text, shake and the rocket's aim. */
export class Fx {
  constructor(rng = Math.random) {
    this.rng = rng;
    this.reset();
  }

  reset() {
    this.parts = [];
    this.rings = [];
    this.floats = [];
    this.shots = [];
    this.shake = 0;
    this.shipA = -Math.PI / 2;
    this.faceKind = '';
    this.faceT = 0;
    this.noRock = null;
    this.hintT = 7;
    this.clock = 0;
  }

  rnd(a, b) { return a + this.rng() * (b - a); }

  handle(events, settings) {
    const few = settings.fewerFlashes;
    const shakeAmt = { off: 0, small: 1, big: 2.4 }[settings.shake];
    for (const e of events) {
      switch (e.t) {
        case 'lock':
          // The rocket turns to aim at once, so the first laser starts at its nose.
          this.shipA = Math.atan2(e.rock.y - CENTER.y, e.rock.x - CENTER.x);
          break;
        case 'shot': {
          this.hintT = Math.min(this.hintT, 0.6);
          const tip = 62;
          this.shots.push({
            x0: CENTER.x + Math.cos(this.shipA) * tip,
            y0: CENTER.y + Math.sin(this.shipA) * tip,
            rock: e.rock, t: 0, final: e.final,
          });
          break;
        }
        case 'chip': this.chips(e.rock, few ? 3 : 5); break;
        case 'burst': this.burst(e, settings, shakeAmt); break;
        case 'bonk':
          if (!e.rock) this.noRock = { key: e.key, t: 0.9 };
          break;
        case 'praise':
          this.floats.push({ x: CENTER.x, y: CENTER.y - 118, text: PRAISE[e.tier], t: 0, life: 1.2, size: 34, color: '#fde68a', pop: true });
          break;
        case 'shieldCrack':
          this.faceKind = 'ouch';
          this.faceT = 0.9;
          this.shake += 8 * shakeAmt;
          for (let i = 0; i < (few ? 8 : 18); i++) {
            const a = e.rock.a + this.rnd(-0.8, 0.8);
            const sp = this.rnd(60, 220);
            this.parts.push({ x: e.rock.x, y: e.rock.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: this.rnd(0.4, 0.8), t: 0, kind: 'chunk', rot: 0, vr: this.rnd(-6, 6), size: this.rnd(3, 6), color: '#7dd3fc' });
          }
          break;
        case 'freeze':
          this.floats.push({ x: CENTER.x, y: CENTER.y + 122, text: 'Freeze!', t: 0, life: 1.4, size: 40, color: '#7dd3fc', pop: true });
          break;
        default:
      }
    }
  }

  chips(r, n) {
    for (let i = 0; i < n; i++) {
      const a = this.rnd(0, 6.28);
      const sp = this.rnd(40, 140);
      this.parts.push({ x: r.x, y: r.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: this.rnd(0.25, 0.45), t: 0, kind: 'chunk', rot: this.rnd(0, 6), vr: this.rnd(-6, 6), size: this.rnd(2, 4), color: `hsl(${r.hue},70%,62%)` });
    }
  }

  burst(e, settings, shakeAmt) {
    const r = e.rock;
    const n = settings.fewerFlashes ? 14 : 30;
    for (let i = 0; i < n; i++) {
      const a = this.rnd(0, 6.28);
      const sp = this.rnd(80, 340);
      const conf = settings.look === 'toy' && i % 2 === 0;
      this.parts.push({
        x: r.x, y: r.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: this.rnd(0.5, 1.0), t: 0,
        kind: conf ? 'conf' : 'chunk', rot: this.rnd(0, 6), vr: this.rnd(-8, 8), size: conf ? this.rnd(4, 8) : this.rnd(3, 7),
        color: conf ? CONFETTI[i % 5] : `hsl(${r.hue},70%,55%)`,
      });
    }
    this.rings.push({ x: r.x, y: r.y, t: 0, life: 0.45, r0: r.r * 0.6, r1: r.r * 2.6 });
    this.shake += 5 * shakeAmt;
    this.faceKind = 'happy';
    this.faceT = 0.7;
    this.floats.push({ x: r.x, y: r.y - r.r - 8, text: `+${e.points}`, t: 0, life: 0.9, size: 26, color: '#fbbf24' });
  }

  update(dt, game) {
    this.clock += dt;
    if (this.faceT > 0) this.faceT -= dt;
    if (this.noRock) { this.noRock.t -= dt; if (this.noRock.t <= 0) this.noRock = null; }
    if (this.hintT > 0 && this.clock > 1) this.hintT -= dt * (game && game.target ? 3 : 0.4);

    // The rocket swings to the locked rock, and drifts around the planet when idle.
    if (game && game.target) {
      const want = Math.atan2(game.target.y - CENTER.y, game.target.x - CENTER.x);
      const diff = Math.atan2(Math.sin(want - this.shipA), Math.cos(want - this.shipA));
      this.shipA += diff * Math.min(1, dt * 22);
    } else {
      this.shipA += dt * 0.5;
    }

    for (let s = this.shots.length - 1; s >= 0; s--) {
      this.shots[s].t += dt;
      if (this.shots[s].t >= SHOT_SECONDS) this.shots.splice(s, 1);
    }
    for (let p = this.parts.length - 1; p >= 0; p--) {
      const q = this.parts[p];
      q.t += dt;
      if (q.t >= q.life) { this.parts.splice(p, 1); continue; }
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      const drag = Math.pow(0.12, dt);
      q.vx *= drag;
      q.vy *= drag;
      if (q.kind === 'conf') q.vy += 120 * dt;
      q.rot += q.vr * dt;
    }
    for (let g = this.rings.length - 1; g >= 0; g--) {
      this.rings[g].t += dt;
      if (this.rings[g].t >= this.rings[g].life) this.rings.splice(g, 1);
    }
    for (let f = this.floats.length - 1; f >= 0; f--) {
      this.floats[f].t += dt;
      if (this.floats[f].t >= this.floats[f].life) this.floats.splice(f, 1);
    }
    this.shake = Math.max(0, this.shake - dt * 45);
  }
}
