// Logical stage size. Everything is laid out in these units and scaled to the window.
export const W = 960;
export const H = 540;
export const CENTER = { x: 480, y: 292 };
export const PLANET_R = 42;
export const SHIELD_R = 68;
export const SHIELD_SEGMENTS = 4;

// Right keys in a row needed to reach combo x1..x4.
export const COMBO_AT = [0, 8, 20, 36];
export const WAVE_SIZE = 12;
export const WAVE_SPEEDUP = 1.12;
export const FREEZE_SLOW = 0.3;
export const FREEZE_SECONDS = 5;
export const HITSTOP_SECONDS = 0.07;
export const SHOT_SECONDS = 0.085;
export const MAX_PROFILES = 4;
export const WORD_PX = { min: 22, max: 44 };
export const SPEED_PX_S = { min: 20, max: 90 };

export const DEFAULT_SETTINGS = {
  look: 'toy',
  wordPx: 30,
  speed: 52,
  shake: 'big',
  fewerFlashes: false,
  volume: 0.7,
};

// The youngest-player answer was "8 and up", so new profiles start on words, not single letters.
export const DEFAULT_TRACK = 'short';
