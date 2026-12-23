import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const FILES = ['ink', 'iso', 'items', 'people', 'heads', 'props', 'sea', 'world'].map((f) => require.resolve(`../src/${f}.js`));
function load() { for (const f of FILES) { delete require.cache[f]; require(f); } return globalThis.Town; }
const T = load();
require('../src/music.js'); const TUNE = T.tune; require('../src/voices.js'); const VOICES = T.voices;

test('the map spans many desktop screens', () => assert.ok((T.W * T.H) / (1280 * 700) > 20));

test('every listed object is hidden exactly once, inside the map', () => {
  assert.deepEqual(T.items.map((i) => i.id).sort(), T.ITEMS.map((i) => i.id).sort());
  for (const i of T.items) assert.ok(i.x > 40 && i.x < T.W - 40 && i.y > 40 && i.y < T.H - 40, i.id);
});

test('objects sit in the district their clue describes', () => {
  const home = { bottle: 'sea', key: 'sea', compass: 'quay', boot: 'quay', teapot: 'market', glass: 'market', clock: 'market', duck: 'market', bear: 'lanes', plane: 'lanes', gnome: 'roofs', cactus: 'roofs', pineapple: 'beach', crown: 'beach', globe: 'hill', rocket: 'fair' };
  for (const i of T.items) assert.equal(T.zone(i.u, i.v), home[i.id], i.id);
});

test('objects are spread out', () => {
  for (const a of T.items) for (const b of T.items) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 200, `${a.id} and ${b.id}`);
});

test('the town is identical on every visit', () => {
  const key = (w) => JSON.stringify(w.list.map((o) => [o.k, o.x, o.y]));
  const first = key(T); assert.equal(key(load()), first);
});

test('crowds leave elbow room and vendors, walkers and passers-by are all still in town', () => {
  const people = T.list.filter((o) => o.k === 'person' && o.act !== 'sip');
  assert.ok(people.length > 400, `${people.length} people`);
  for (const [i, a] of people.entries()) for (const b of people.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, (a.y - b.y) * 1.5) >= 72, `${a.act} and ${b.act} at ${Math.round(a.x)}, ${Math.round(a.y)}`);
});

test('the background tune is complete, never clips and loops without a click', () => {
  const { MELODY, CHORDS, BARS, LENGTH, RATE, mix } = TUNE;
  assert.equal(MELODY.length, BARS); assert.equal(CHORDS.length, BARS); for (const bar of MELODY) assert.equal(bar.length, 8, bar.join(' '));
  let made; for (const step of mix()) made = step;
  for (const side of made) {
    let peak = 0, jump = 0; for (let i = 0; i < LENGTH; i++) { peak = Math.max(peak, Math.abs(side[i])); if (i) jump = Math.max(jump, Math.abs(side[i] - side[i - 1])); }
    assert.ok(peak > 0.3 && peak < 1.9, `peak ${peak}`); // played back at half volume
    assert.ok(Math.abs(side[0] - side[LENGTH - 1]) <= jump * 0.5, 'seam');
    for (let b = 0; b < BARS; b++) { let sum = 0; const n = Math.floor(LENGTH / BARS); for (let i = b * n; i < (b + 1) * n; i++) sum += side[i] ** 2; assert.ok(Math.sqrt(sum / n) > 0.04, `bar ${b + 1} is silent`); }
  }
  assert.ok(LENGTH / RATE > 60);
});

test('every animal call, laugh and tune is a clean, audible sound of sensible length', () => {
  const { ANIMALS, LAUGHS, TUNES, RATE } = VOICES, all = [];
  for (const [n, fn] of Object.entries(ANIMALS)) for (const take of [0, 1, 2]) all.push([`${n} ${take}`, fn(take)]);
  for (const [n, fn] of Object.entries(LAUGHS)) for (const kid of [false, true]) all.push([`${n} ${kid}`, fn(kid)]);
  for (const [n, fn] of Object.entries(TUNES)) all.push([n, fn()]);
  for (const [name, s] of all) {
    let peak = 0, sum = 0; for (const v of s) { assert.ok(Number.isFinite(v), name); peak = Math.max(peak, Math.abs(v)); sum += v * v; }
    assert.ok(peak > 0.4 && peak <= 0.81, `${name} peaks at ${peak}`); assert.ok(Math.sqrt(sum / s.length) > 0.02, `${name} is too quiet`);
    assert.ok(Math.abs(s[0]) < 0.05 && Math.abs(s[s.length - 1]) < 0.05, `${name} clicks`); assert.ok(s.length / RATE > 0.25 && s.length / RATE < 3.6, `${name} lasts ${s.length / RATE}s`);
  }
});
