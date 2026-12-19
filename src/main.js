import { WORD_PX, SPEED_PX_S } from './config.js';
import { Game, makeRock, placeRock } from './game.js';
import { TRACKS, makeProvider, parseMyWords, MAX_CUSTOM_WORDS } from './words.js';
import { Store } from './storage.js';
import { Sfx } from './audio.js';
import { Fx } from './fx.js';
import { Renderer } from './render.js';

const $ = (id) => document.getElementById(id);
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = new Store(reduced);
const sfx = new Sfx();
sfx.volume = store.settings.volume;
const fx = new Fx();
const canvas = $('stage');
const renderer = new Renderer(canvas);

const SCREENS = ['title', 'settings', 'mywords', 'pause', 'over'];
// 'play' shows no overlay; the canvas is the game.
let scene = 'title';
let game = null;
let runMode = 'play';
let overDelay = 0;
let dirty = true;
let last = performance.now();
let removeArmed = null;

// Decorative rocks drifting around the planet behind the menus.
const decorRng = Math.random;
const decor = [0, 1, 2, 3].map((i) => {
  const r = makeRock(decorRng, '', (i / 4) * 6.28 + 0.5, 30 + i * 3);
  r.d = 210 + i * 40;
  r.speed = 0.06 + i * 0.015;
  placeRock(r);
  return r;
});

function show(name) {
  scene = name;
  for (const id of SCREENS) $(id).hidden = id !== name;
  dirty = true;
  const first = name !== 'title' && $(name).querySelector('button, textarea, input');
  if (first) first.focus();
}

// ---------- title: players and tracks ----------
function renderTitle() {
  const box = $('profiles');
  box.replaceChildren();
  for (const p of store.profiles) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = p.name;
    b.setAttribute('aria-pressed', String(p.id === store.profile.id));
    b.addEventListener('click', () => { store.selectProfile(p.id); disarmRemove(); renderTitle(); });
    box.append(b);
  }
  $('add-profile').hidden = !store.canAddProfile;
  $('remove-profile').disabled = store.profiles.length < 2;
  $('remove-profile').textContent = removeArmed ? 'Really remove?' : 'Remove';

  const tracks = $('tracks');
  tracks.replaceChildren();
  for (const t of TRACKS) {
    const b = document.createElement('button');
    b.type = 'button';
    const count = store.profile.myWords.length;
    b.textContent = t.id === 'custom' && count ? `${t.label} (${count})` : t.label;
    b.disabled = t.id === 'custom' && !count;
    b.setAttribute('aria-pressed', String(store.profile.track === t.id));
    b.addEventListener('click', () => { store.setTrack(t.id); renderTitle(); });
    tracks.append(b);
  }
  const best = store.profile.best;
  const parts = [];
  if (best.play.score) parts.push(`Play best: ${best.play.score.toLocaleString('en-US')} points, wave ${best.play.wave}`);
  $('best').textContent = parts.join('  ·  ');
  renderScores($('table-title'));
  dirty = true;
}

// Every player's best Endless run, highest first.
function renderScores(list) {
  list.replaceChildren();
  const rows = store.profiles
    .filter((p) => p.best.endless.score > 0)
    .sort((a, b) => b.best.endless.score - a.best.endless.score);
  for (const p of rows) {
    const li = document.createElement('li');
    li.textContent = `${p.name}: ${p.best.endless.score.toLocaleString('en-US')} points, wave ${p.best.endless.wave}`;
    if (p.id === store.profile.id) li.className = 'me';
    list.append(li);
  }
}

function disarmRemove() {
  removeArmed = null;
}

let nameMode = null;
function openNameForm(mode) {
  nameMode = mode;
  $('name-form').hidden = false;
  $('profile-tools').hidden = true;
  const input = $('name-input');
  input.value = mode === 'rename' ? store.profile.name : '';
  input.focus();
  input.select();
}
function closeNameForm() {
  nameMode = null;
  $('name-form').hidden = true;
  $('profile-tools').hidden = false;
}
$('add-profile').addEventListener('click', () => openNameForm('add'));
$('rename-profile').addEventListener('click', () => openNameForm('rename'));
$('name-cancel').addEventListener('click', () => { closeNameForm(); $('add-profile').focus(); });
$('name-form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (nameMode === 'add') store.addProfile($('name-input').value);
  else store.renameProfile($('name-input').value);
  closeNameForm();
  renderTitle();
});
$('remove-profile').addEventListener('click', () => {
  if (!removeArmed) {
    removeArmed = store.profile.id;
    renderTitle();
    return;
  }
  disarmRemove();
  store.removeProfile();
  renderTitle();
});

$('play').addEventListener('click', () => startRun('play'));
$('endless').addEventListener('click', () => startRun('endless'));
$('settings-open').addEventListener('click', () => { syncSettings(); show('settings'); });
$('mywords-open').addEventListener('click', () => {
  $('mywords-text').value = store.profile.myWords.join('\n');
  $('mywords-msg').textContent = '';
  show('mywords');
});

// ---------- settings ----------
function syncSettings() {
  const s = store.settings;
  $('settings-who').textContent = `Word size and rock speed are saved for ${store.profile.name}. The rest is shared.`;
  for (const seg of document.querySelectorAll('[data-setting]')) {
    const key = seg.dataset.setting;
    for (const b of seg.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.v === s[key]));
  }
  $('wordPx').value = s.wordPx;
  $('wordPx-o').textContent = `${s.wordPx} px`;
  $('speed').value = s.speed;
  $('speed-o').textContent = `${s.speed} px/s`;
  $('fewerFlashes').checked = s.fewerFlashes;
  $('volume').value = Math.round(s.volume * 100);
  $('volume-o').textContent = `${Math.round(s.volume * 100)}%`;
  dirty = true;
}
for (const seg of document.querySelectorAll('[data-setting]')) {
  seg.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    store.updateSettings({ [seg.dataset.setting]: b.dataset.v });
    syncSettings();
  });
}
$('wordPx').min = WORD_PX.min;
$('wordPx').max = WORD_PX.max;
$('speed').min = SPEED_PX_S.min;
$('speed').max = SPEED_PX_S.max;
$('wordPx').addEventListener('input', (e) => { store.updateSettings({ wordPx: Number(e.target.value) }); syncSettings(); });
$('speed').addEventListener('input', (e) => { store.updateSettings({ speed: Number(e.target.value) }); syncSettings(); });
$('fewerFlashes').addEventListener('change', (e) => { store.updateSettings({ fewerFlashes: e.target.checked }); syncSettings(); });
$('volume').addEventListener('input', (e) => {
  store.updateSettings({ volume: Number(e.target.value) / 100 });
  sfx.setVolume(store.settings.volume);
  syncSettings();
});
$('volume').addEventListener('change', () => { sfx.unlock(); sfx.play('shot', 2); });
$('settings-back').addEventListener('click', () => { show('title'); renderTitle(); });

// ---------- my words ----------
$('mywords-save').addEventListener('click', () => {
  const { words, skipped } = parseMyWords($('mywords-text').value);
  store.setMyWords(words);
  $('mywords-text').value = words.join('\n');
  const extra = skipped ? ` ${skipped} skipped: only whole words of a to z, up to 14 letters, ${MAX_CUSTOM_WORDS} words at most.` : '';
  $('mywords-msg').textContent = words.length ? `${words.length} words saved.${extra}` : `No words saved.${extra}`;
  if (words.length) { show('title'); renderTitle(); }
});
$('mywords-back').addEventListener('click', () => { show('title'); renderTitle(); });

// ---------- play ----------
function startRun(mode) {
  sfx.unlock();
  runMode = mode;
  const provider = makeProvider(store.profile.track, store.profile.myWords);
  game = new Game({ mode, provider, speed: store.settings.speed });
  fx.reset();
  overDelay = 0;
  resumePlay();
}

function resumePlay() {
  scene = 'play';
  for (const id of SCREENS) $(id).hidden = true;
  last = performance.now();
  dirty = true;
}

function pause() {
  if (scene !== 'play' || !game || game.phase === 'over') return;
  show('pause');
}

function quitToTitle() {
  if (game && runMode === 'play') store.recordRun('play', game.score, 0);
  game = null;
  show('title');
  renderTitle();
}

$('resume').addEventListener('click', resumePlay);
$('quit').addEventListener('click', quitToTitle);
$('again').addEventListener('click', () => startRun(runMode));
$('over-quit').addEventListener('click', quitToTitle);

function showOver(e) {
  const beat = store.recordRun('endless', e.score, e.wave);
  $('over-score').textContent = `${e.score.toLocaleString('en-US')} points`;
  const best = store.profile.best.endless;
  $('over-best').textContent = beat ? `New best for ${store.profile.name}! You reached wave ${e.wave}.` : `Best for ${store.profile.name}: ${best.score.toLocaleString('en-US')} points. You reached wave ${e.wave}.`;
  renderScores($('table-over'));
  show('over');
}

function handleEvents() {
  const events = game.drain();
  if (!events.length) return;
  fx.handle(events, store.settings);
  for (const e of events) {
    switch (e.t) {
      case 'lock': sfx.play('lock'); break;
      case 'shot': sfx.play('shot', e.index); break;
      case 'bonk': sfx.play('bonk'); break;
      case 'burst': sfx.play('burst'); break;
      case 'shieldCrack': sfx.play('shieldCrack'); break;
      case 'waveClear':
        sfx.play('fanfare');
        if (runMode === 'play') store.recordRun('play', game.score, e.wave);
        break;
      case 'gameOver': overDelay = 1.3; game.overEvent = e; break;
      default:
    }
  }
}

window.addEventListener('keydown', (e) => {
  sfx.unlock();
  if (scene === 'play') {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') { e.preventDefault(); pause(); return; }
    if (e.key === 'Tab') return;
    e.preventDefault();
    if (e.repeat || e.isComposing || !game) return;
    if (e.key === 'Backspace') game.release();
    else if (e.key === 'Enter' || e.key === ' ') game.skipPanel();
    else if (e.key.length === 1 && /^[a-zA-Z]$/.test(e.key)) game.press(e.key.toLowerCase());
    return;
  }
  if (e.key === 'Escape') {
    if (scene === 'pause') { $('resume').click(); e.preventDefault(); }
    else if (scene === 'settings') { $('settings-back').click(); e.preventDefault(); }
    else if (scene === 'mywords') { $('mywords-back').click(); e.preventDefault(); }
  }
});
window.addEventListener('pointerdown', () => sfx.unlock());
window.addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

// ---------- loop ----------
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  const animating = scene === 'play' || scene === 'title' || scene === 'settings' || scene === 'mywords';
  if (scene === 'play' && game) {
    game.update(dt);
    handleEvents();
    fx.update(dt, game);
    if (overDelay > 0) {
      overDelay -= dt;
      if (overDelay <= 0) showOver(game.overEvent);
    }
  } else if (animating) {
    for (const r of decor) { r.a += r.speed * dt; r.rot += r.spin * dt; placeRock(r); }
    fx.update(dt, null);
  }
  if (animating || dirty) {
    renderer.draw({ game: scene === 'play' || scene === 'pause' || scene === 'over' ? game : null, fx, settings: store.settings, decor });
    dirty = false;
  }
  requestAnimationFrame(frame);
}

async function boot() {
  try {
    await document.fonts.load('600 30px Fredoka');
  } catch (e) {
    // The canvas falls back to the system rounded font.
  }
  renderTitle();
  syncSettings();
  show('title');
  last = performance.now();
  requestAnimationFrame(frame);
}
boot();
