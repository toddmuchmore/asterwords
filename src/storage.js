import { DEFAULT_SETTINGS, DEFAULT_TRACK, MAX_PROFILES, WORD_PX, SPEED_PX_S } from './config.js';
import { MAX_CUSTOM_WORDS, MAX_WORD_LENGTH } from './words.js';

const KEY = 'asterwords.v2';
export const NAME_MAX = 12;
const TRACK_IDS = ['letters', 'short', 'long', 'custom'];

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function freshProfile(id, name) {
  return {
    id,
    name,
    speed: DEFAULT_SETTINGS.speed,
    wordPx: DEFAULT_SETTINGS.wordPx,
    track: DEFAULT_TRACK,
    myWords: [],
    best: { play: { score: 0, wave: 0 }, endless: { score: 0, wave: 0 } },
  };
}

function defaults(reducedMotion) {
  return {
    settings: {
      ...DEFAULT_SETTINGS,
      fewerFlashes: reducedMotion,
      shake: reducedMotion ? 'off' : DEFAULT_SETTINGS.shake,
    },
    profiles: [freshProfile(1, 'Player 1')],
    current: 1,
  };
}

function cleanSettings(raw, fallback) {
  const s = { ...fallback };
  if (!raw || typeof raw !== 'object') return s;
  if (raw.look === 'toy' || raw.look === 'neon') s.look = raw.look;
  if (Number.isFinite(raw.wordPx)) s.wordPx = clamp(Math.round(raw.wordPx), WORD_PX.min, WORD_PX.max);
  if (Number.isFinite(raw.speed)) s.speed = clamp(Math.round(raw.speed), SPEED_PX_S.min, SPEED_PX_S.max);
  if (['off', 'small', 'big'].includes(raw.shake)) s.shake = raw.shake;
  if (typeof raw.fewerFlashes === 'boolean') s.fewerFlashes = raw.fewerFlashes;
  if (Number.isFinite(raw.volume)) s.volume = clamp(raw.volume, 0, 1);
  return s;
}

// Rock speed and word size belong to the player; the rest of the settings are shared.
const PER_PLAYER = ['speed', 'wordPx'];

function cleanProfile(raw, shared) {
  if (!raw || !Number.isInteger(raw.id) || typeof raw.name !== 'string') return null;
  const p = freshProfile(raw.id, raw.name.slice(0, NAME_MAX) || 'Player');
  // Records saved before these were per player carry them in the shared settings; seed from there.
  const own = cleanSettings({ ...shared, ...raw }, { ...DEFAULT_SETTINGS });
  p.speed = own.speed;
  p.wordPx = own.wordPx;
  if (TRACK_IDS.includes(raw.track)) p.track = raw.track;
  if (Array.isArray(raw.myWords)) {
    p.myWords = raw.myWords
      .filter((w) => typeof w === 'string' && /^[a-z]+$/.test(w) && w.length <= MAX_WORD_LENGTH)
      .slice(0, MAX_CUSTOM_WORDS);
  }
  if (p.track === 'custom' && !p.myWords.length) p.track = DEFAULT_TRACK;
  for (const mode of ['play', 'endless']) {
    const b = raw.best && raw.best[mode];
    if (b && Number.isFinite(b.score) && Number.isFinite(b.wave)) p.best[mode] = { score: Math.max(0, b.score), wave: Math.max(0, b.wave) };
  }
  return p;
}

/** Everything the game remembers lives in one record in localStorage; bad or missing data falls back to defaults. */
export class Store {
  constructor(reducedMotion) {
    this.reducedMotion = reducedMotion;
    this.data = this.read();
  }

  read() {
    const base = defaults(this.reducedMotion);
    let raw = null;
    try {
      raw = JSON.parse(localStorage.getItem(KEY));
    } catch (e) {
      return base;
    }
    if (!raw || typeof raw !== 'object') return base;
    const profiles = (Array.isArray(raw.profiles) ? raw.profiles : []).map((p) => cleanProfile(p, raw.settings)).filter(Boolean).slice(0, MAX_PROFILES);
    if (!profiles.length) return { ...base, settings: cleanSettings(raw.settings, base.settings) };
    const current = profiles.some((p) => p.id === raw.current) ? raw.current : profiles[0].id;
    return { settings: cleanSettings(raw.settings, base.settings), profiles, current };
  }

  save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.data));
    } catch (e) {
      // Private mode or a full disk: play on without saving.
    }
  }

  /** Shared settings with the current player's rock speed and word size laid over them. */
  get settings() {
    const p = this.profile;
    return { ...this.data.settings, speed: p.speed, wordPx: p.wordPx };
  }
  get profiles() { return this.data.profiles; }
  get profile() { return this.data.profiles.find((p) => p.id === this.data.current); }
  get canAddProfile() { return this.data.profiles.length < MAX_PROFILES; }

  addProfile(name) {
    if (!this.canAddProfile) return null;
    const id = Math.max(0, ...this.data.profiles.map((p) => p.id)) + 1;
    const p = freshProfile(id, cleanName(name) || `Player ${id}`);
    this.data.profiles.push(p);
    this.data.current = id;
    this.save();
    return p;
  }

  renameProfile(name) {
    const n = cleanName(name);
    if (n) this.profile.name = n;
    this.save();
  }

  removeProfile() {
    if (this.data.profiles.length < 2) return false;
    this.data.profiles = this.data.profiles.filter((p) => p.id !== this.data.current);
    this.data.current = this.data.profiles[0].id;
    this.save();
    return true;
  }

  selectProfile(id) {
    if (this.data.profiles.some((p) => p.id === id)) this.data.current = id;
    this.save();
  }

  setTrack(track) {
    if (!TRACK_IDS.includes(track)) return;
    if (track === 'custom' && !this.profile.myWords.length) return;
    this.profile.track = track;
    this.save();
  }

  setMyWords(words) {
    this.profile.myWords = words;
    if (words.length) this.profile.track = 'custom';
    else if (this.profile.track === 'custom') this.profile.track = DEFAULT_TRACK;
    this.save();
  }

  updateSettings(patch) {
    const merged = cleanSettings({ ...this.settings, ...patch }, this.settings);
    for (const k of PER_PLAYER) {
      this.profile[k] = merged[k];
      delete merged[k];
    }
    this.data.settings = { ...this.data.settings, ...merged };
    this.save();
  }

  /** Records a finished or abandoned run; returns true when it beats the stored best score. */
  recordRun(mode, score, wave) {
    const b = this.profile.best[mode];
    const beat = score > b.score;
    if (beat) b.score = score;
    if (wave > b.wave) b.wave = wave;
    this.save();
    return beat;
  }
}

function cleanName(name) {
  return String(name || '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
}
