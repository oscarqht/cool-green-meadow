import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const FILES = ['ink', 'iso', 'items', 'people', 'props', 'sea', 'world'].map((f) => require.resolve(`../src/${f}.js`));
function load() { for (const f of FILES) { delete require.cache[f]; require(f); } return globalThis.Town; }
const T = load();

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
