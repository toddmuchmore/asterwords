import test from 'node:test';
import assert from 'node:assert/strict';
import { Store } from '../src/storage.js';

function fakeStorage(initial) {
  const m = new Map(initial ? [['asterwords.v2', JSON.stringify(initial)]] : []);
  globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
}

test('each player keeps their own rock speed and word size', () => {
  fakeStorage();
  const s = new Store(false);
  s.updateSettings({ speed: 30, wordPx: 40 });
  s.addProfile('Dad');
  assert.equal(s.settings.speed, 52);
  assert.equal(s.settings.wordPx, 30);
  s.updateSettings({ speed: 80, wordPx: 24, look: 'neon' });
  s.selectProfile(1);
  assert.equal(s.settings.speed, 30);
  assert.equal(s.settings.wordPx, 40);
  assert.equal(s.settings.look, 'neon', 'look stays shared');
  assert.equal(new Store(false).settings.speed, 30, 'saved with the player');
});

test('older saves seed every player from the shared speed and size', () => {
  fakeStorage({
    settings: { look: 'toy', speed: 66, wordPx: 36, shake: 'big', fewerFlashes: false, volume: 0.5 },
    profiles: [{ id: 1, name: 'A' }, { id: 2, name: 'B' }],
    current: 2,
  });
  const s = new Store(false);
  assert.equal(s.settings.speed, 66);
  s.selectProfile(1);
  assert.equal(s.settings.wordPx, 36);
});
