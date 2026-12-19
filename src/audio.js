// Sound effects made in code with the Web Audio API. Nothing is created until the
// first key or click, because browsers refuse to start audio before then.
const PENTATONIC = [0, 2, 4, 7, 9];
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

export class Sfx {
  constructor() {
    this.ctx = null;
    this.volume = 0.7;
    this.wordIndex = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
        const comp = this.ctx.createDynamicsCompressor();
        this.master = this.ctx.createGain();
        this.master.connect(comp);
        comp.connect(this.ctx.destination);
        const n = this.ctx.sampleRate;
        this.noiseBuf = this.ctx.createBuffer(1, n, n);
        const d = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      } catch (e) {
        this.ctx = null;
        return;
      }
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    this.master.gain.value = this.volume * 0.6;
  }

  setVolume(v) {
    this.volume = v;
    if (this.master) this.master.gain.value = v * 0.6;
  }

  tone(type, f0, f1, dur, gain, when = 0, cutoff = 0) {
    const c = this.ctx;
    const t = c.currentTime + when;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o;
    if (cutoff) {
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = cutoff;
      o.connect(f);
      node = f;
    }
    node.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  noise(dur, gain, f0, f1, when = 0) {
    const c = this.ctx;
    const t = c.currentTime + when;
    const s = c.createBufferSource();
    const f = c.createBiquadFilter();
    const g = c.createGain();
    s.buffer = this.noiseBuf;
    f.type = 'lowpass';
    f.frequency.setValueAtTime(f0, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(this.master);
    s.start(t);
    s.stop(t + dur + 0.02);
  }

  /** name is one of lock, shot, bonk, burst, shieldCrack, fanfare; arg is the letter index for shot. */
  play(name, arg = 0) {
    if (!this.ctx || this.ctx.state !== 'running' || this.volume <= 0) return;
    switch (name) {
      case 'lock':
        this.tone('sine', midi(84), midi(91), 0.09, 0.12);
        break;
      case 'shot': {
        // Each right letter climbs the pentatonic scale, so typing a word plays a little tune.
        const deg = arg + (this.wordIndex % 3) * 2;
        const n = 72 + PENTATONIC[deg % 5] + 12 * Math.min(1, Math.floor(deg / 5));
        this.tone('triangle', midi(n), 0, 0.26, 0.22);
        this.tone('sine', midi(n + 12), 0, 0.16, 0.06);
        break;
      }
      case 'bonk':
        this.tone('sine', 190, 105, 0.13, 0.22);
        this.noise(0.06, 0.05, 500);
        break;
      case 'burst':
        this.wordIndex++;
        this.noise(0.42, 0.32, 2600, 160);
        this.tone('sine', 130, 42, 0.3, 0.32);
        [72, 76, 79, 84].forEach((n, k) => this.tone('triangle', midi(n), 0, 0.22, 0.09, 0.03 + k * 0.035));
        break;
      case 'shieldCrack':
        this.noise(0.5, 0.35, 1000, 120);
        this.tone('sine', 95, 38, 0.45, 0.4);
        this.tone('square', 420, 140, 0.35, 0.05, 0, 1500);
        break;
      case 'fanfare':
        [72, 76, 79, 84, 88].forEach((n, k) => this.tone('triangle', midi(n), 0, 0.4, 0.14, k * 0.09));
        break;
      default:
    }
  }
}
