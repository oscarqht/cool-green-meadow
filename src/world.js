// The map: one fixed, seeded town. u runs down-right, v runs down-left.
(() => {
  const T = globalThis.Town, { D, C, INK, P, F, pick, dark, light, K } = T, S = Math.sin;
  const W = (T.W = 6400), H = (T.H = 4200), QUAY = 1568, SEA = 5470; // quay edge along v, waterline along u
  const r = T.rng(20260), rand = (a, b) => a + r() * (b - a);
  const uv = (x, y) => [(x / T.A + y / T.B) / 2, (y / T.B - x / T.A) / 2];

  // ---- Districts, first match wins: [name, u0, v0, u1, v1]
  const ZONES = (T.ZONES = [
    ['point', 4800, 1000, SEA, QUAY], ['beach', 4870, -4200, SEA, 1000], ['promenade', 4710, -4200, 4870, 1168],
    ['quay', 1000, 1168, 4800, QUAY], ['fair', 4040, -1400, 4710, -380], ['market', 3060, -500, 3980, 380],
    ['roofs', 2960, -4200, 4710, -1560], ['hill', 0, -2100, 1980, 430], ['lanes', 0, -4200, 4710, 1168],
  ]);
  const zone = (T.zone = (u, v) => (ZONES.find((z) => u >= z[1] && u < z[3] && v >= z[2] && v < z[4]) || ['sea'])[0]);
  const PIERS = [[2250, 560], [3000, 620], [3720, 660], [4420, 520]];

  // ---- Placement. Later scatter may not overlap earlier things or stand in front of a hidden item.
  const list = (T.list = []), movers = (T.movers = []), sky = (T.sky = []), items = (T.items = []);
  const val = (x, o) => (typeof x === 'function' ? x(o) : x);
  function make(k, u, v, o = {}) {
    const kind = K[k], z = o.z || 0, [x, y] = P(u, v, z), f = o.foot || val(kind.foot, o) || (k === 'house' ? [o.w, o.d] : [14, 14]), b = val(kind.b, o);
    return { ...o, k, u, v, z, x, y, b, hw: f[0] / 2, hd: f[1] / 2 };
  }
  const hits = (a, b, m) => Math.abs(a.u - b.u) < a.hw + b.hw + m && Math.abs(a.v - b.v) < a.hd + b.hd + m;
  // Keep the seeded layout stable when artwork extends beyond a model's placement envelope.
  const covers = (o, i, b = K[o.k]?.placement || o.b) => o.x + b[0] < i.x + 24 && o.x + b[2] > i.x - 24 && o.y + b[1] < i.y + 24 && o.y + b[3] > i.y - 24;
  function put(k, u, v, o) { const e = make(k, u, v, o); list.push(e); if (k === 'item') items.push(e); return e; }
  function fits(e, m = 3) { return !list.some((q) => (!(q.z || e.z) || q.base === e.base) && !q.air && hits(e, q, m)) && !items.some((i) => i.base !== e && !T.behind(e, i) && covers(e, i)); }
  function maybe(k, u, v, o, m) { const e = make(k, u, v, o); if (!fits(e, m)) return null; list.push(e); return e; }
  const seen = (u, v, m = 60) => { const [x, y] = P(u, v); return x > -m && x < W + m && y > -m && y < H + m * 2; };
  // True when a is further from the viewer than b.
  T.behind = (a, b) => {
    if (b.base === a) return true; if (a.base === b) return false;
    const du = a.u + a.hw <= b.u - b.hw + 1 ? 1 : b.u + b.hw <= a.u - a.hw + 1 ? -1 : 0, dv = a.v + a.hd <= b.v - b.hd + 1 ? 1 : b.v + b.hd <= a.v - a.hd + 1 ? -1 : 0;
    return du + dv ? du + dv > 0 : a.u + a.v < b.u + b.v;
  };
  const who = (act, o = {}) => ({ ...T.look(r), act, dir: r() < 0.5 ? 1 : -1, ...o });
  const person = (u, v, act, o) => maybe('person', u, v, who(act, o), 2);
  const walk = (a, b, speed, o, k = 'person') => movers.push({ ...make(k, a[0], a[1], o), a, to: b, speed, start: rand(0, 40) });
  const scatter = (name, n, fn, box) => {
    const z = box || ZONES.find((q) => q[0] === name).slice(1);
    for (let i = 0, tries = n * 14; i < n && tries--;) { const u = rand(z[0], z[2]), v = rand(z[1], z[3]); if (zone(u, v) === name && seen(u, v, 10) && fn(u, v, i)) i++; }
  };
  const seed = () => Math.floor(r() * 1e6), hue = () => pick(r, [C.red, C.yellow, C.sky, C.pink, C.lime, C.orange, C.sage, C.plum]);

  // ---- Hidden objects go first so that everything else keeps clear of them.
  const hide = (id, u, v, o) => put('item', u, v, { id, foot: [30, 30], ...o });
  hide('bottle', 2640, 1800, { float: 1 }); hide('key', 3725, 2150); hide('compass', 3330, 1470); hide('boot', 2020, 1440);
  hide('teapot', 3160, 335); hide('glass', 3890, 40); hide('clock', 3120, -250); hide('bear', 2560, 690);
  hide('pineapple', 5130, -1760); hide('crown', 5170, -330); hide('globe', 1180, -420); hide('rocket', 4545, -975);

  // ---- Harbour
  put('crane', 3130, 1500, { col: C.yellow, p: 0 }); put('crane', 1760, 1500, { col: C.orange, p: 5 }); put('crane', 4180, 1500, { col: C.sky, p: 9 });
  put('steamer', 3370, 2085, { p: 1, crew: [who('wave'), who('cheer'), who('wave'), who('binoc'), who('wave')] });
  const NAMES = ['PEARL', 'DORIS', 'MACKY', 'GULL', 'OTTER', 'SALTY', 'WINK', 'TILDA'];
  [[1900, 1740, 0], [2090, 1950, 1], [2420, 1740, 0], [2830, 1690, 1], [2790, 2010, 0], [2540, 2120, 0], [3560, 1720, 1], [3900, 1760, 1], [4180, 1700, 0], [4230, 1960, 0], [4640, 1760, 0], [3980, 2230, 0]].forEach(([u, v, turn], i) =>
    maybe('boat', u, v, { turn, col: [C.red, C.blue, C.green, C.orange, C.navy, C.plum][i % 6], cab: [C.yellow, C.red, C.sky, C.pink][i % 4], name: NAMES[i % 8], p: i * 1.3, crew: i % 3 === 2 ? 0 : who(pick(r, ['fish', 'wave', 'hammer', 'sweep', 'stand']), { hat: 'captain' }) }));
  [[1700, 1690, 0], [2130, 1700, 1], [2880, 2230, 0], [3140, 1660, 1], [3560, 2380, 0], [4560, 2060, 1], [4020, 2480, 0], [4760, 2280, 0], [2440, 1960, 1]].forEach(([u, v, turn], i) => maybe('rowboat', u, v, { turn, col: hue(), p: i, crew: who('sit') }));
  [[4700, 2020], [4330, 2420], [5650, -640], [5840, 300], [5700, 1000], [6030, 900], [5560, 1560], [5330, 1890], [5640, -1360]].forEach(([u, v], i) => maybe('yacht', u, v, { col: hue(), sail: hue(), p: i * 2, crew: who('binoc') }));
  [[2650, 1660], [4060, 2060], [5060, 1760], [5300, 1720], [5680, 1230], [5640, 500], [5690, -200], [2920, 2440], [4900, 2060]].forEach(([u, v], i) => maybe('buoy', u, v, { p: i }));
  put('whale', 5030, 2200, { p: 0 }); put('whale', 5930, -120, { p: 4 });
  for (const [u, len] of PIERS) {
    for (let v = QUAY + 50; v < QUAY + len; v += 105) { maybe('bollard', u - 38, v); if (r() < 0.75) maybe(pick(r, ['barrels', 'pots', 'net', 'crates']), u + 22, v + 40, { seed: seed(), col: pick(r, [C.tan, C.sage]) }); }
    for (let i = 0; i < 5; i++) person(u + rand(-30, 36), QUAY + rand(30, len - 20), pick(r, ['fish', 'binoc', 'photo', 'icecream', 'read']), { dir: -1 });
    maybe('gull', u - 36, QUAY + len - 14, { p: rand(0, 9) });
  }
  for (let u = 1220, i = 0; u < 4760; u += 236, i++) put('house', u, 1168, { w: 176, d: 118, h: 84 + (i % 3) * 14, roof: i % 4 === 1 ? 'flat' : 'gable', turn: i % 2 === 0, chim: i % 3 === 0, shop: 1, awn: hue(), col: [C.white, C.terra, C.sky, C.yellow, C.sage][i % 5], rc: [C.blue, C.green, C.orange, C.bark][i % 4], trim: [C.navy, C.red, C.dark][i % 3], seed: seed() });
  [[1960, 1330], [2700, 1330], [3560, 1330], [3700, 1330], [4420, 1340], [2300, 1480]].forEach(([u, v], i) => maybe('container', u, v, { col: [C.red, C.sky, C.green, C.orange, C.plum, C.yellow][i] }));
  scatter('quay', 12, (u, v) => maybe('fishtable', u, v, { seed: seed() }, 14), [1500, 1290, 4760, 1520]);
  scatter('quay', 58, (u, v) => maybe(pick(r, ['crates', 'barrels', 'pots', 'net', 'crates', 'bollard', 'lamp']), u, v, { seed: seed(), col: pick(r, [C.tan, C.sage]) }, 8), [1300, 1260, 4800, 1545]);
  scatter('quay', 95, (u, v) => person(u, v, pick(r, ['stand', 'hammer', 'sweep', 'spear', 'fish', 'phone', 'wave', 'paint', 'photo', 'binoc', 'drum', 'accordion']), { hat: pick(r, ['captain', 'beanie', 'sailor', 'helmet', '', 'cap']), apron: r() < 0.3 ? C.white : 0 }), [1300, 1240, 4800, 1545]);
  scatter('quay', 16, (u, v) => maybe(pick(r, ['cat', 'gull', 'gull', 'pigeons', 'dog']), u, v, { col: hue(), p: rand(0, 9) }), [1300, 1240, 4800, 1545]);
  for (let u = 1400; u < 4600; u += 330) walk([u, 1392 + (u % 3) * 8], [u + 420, 1392 + (u % 3) * 8], rand(26, 46), who(pick(r, ['carry', 'walk', 'carry', 'bags'])));

  // ---- Rocky point with the lighthouse
  put('lighthouse', 5140, 1280);
  scatter('point', 22, (u, v) => (u > 5230 || v > 1400) && maybe('rock', u, v, { seed: seed() }, -8));
  scatter('point', 20, (u, v) => person(u, v, pick(r, ['photo', 'binoc', 'fish', 'wave', 'paint', 'stand', 'icecream'])));
  scatter('point', 9, (u, v) => maybe(pick(r, ['gull', 'crab', 'bush', 'gull']), u, v, { seed: seed(), p: rand(0, 9) }));

  // ---- Beach and promenade
  put('sandcastle', 5140, -400); put('volley', 5150, -1050); put('volley', 5120, 420); put('lifeguard', 5290, -700, { crew: who('binoc', { top: C.red }) }); put('lifeguard', 5290, 160, { crew: who('binoc', { top: C.yellow }) }); put('lifeguard', 5290, -1980, { crew: who('binoc', { top: C.red }) });
  for (let v = -2700, i = 0; v < 960; v += 84, i++) if (i % 9 < 6) maybe('hut', 4925, v, { col: [C.red, C.sky, C.yellow, C.pink, C.sage, C.orange][i % 6] }, 0);
  put('van', 4950, -1000, { vendor: who('icecream', { hat: 'cap' }) });
  [[-1050, 1], [420, 0], [-1050, 0], [420, 1]].forEach(([v, s]) => { person(5130 + (s ? 80 : -66), v - 20, 'cheer', { dir: s ? 1 : -1 }); person(5130 + (s ? 96 : -84), v + 40, 'cheer'); });
  scatter('beach', 66, (u, v) => maybe('shade', u, v, { col: hue(), towel: hue() }, 14), [4980, -3000, 5380, 980]);
  scatter('beach', 60, (u, v) => maybe('sunbather', u, v, { ...who('sit'), towel: hue() }, 8), [4980, -3000, 5400, 980]);
  scatter('beach', 26, (u, v) => maybe(pick(r, ['sandcastle', 'bucket', 'bucket', 'surfboard']), u, v, { col: hue() }, 8), [4980, -3000, 5410, 980]);
  scatter('beach', 130, (u, v) => person(u, v, pick(r, ['stand', 'cheer', 'dance', 'icecream', 'wave', 'hoop', 'bubbles', 'yoga', 'photo', 'juggle', 'sit', 'read', 'balloons', 'guitar', 'sip'])), [4970, -3000, 5440, 990]);
  scatter('beach', 26, (u, v) => maybe(pick(r, ['crab', 'gull', 'dog', 'crab']), u, v, { col: hue(), p: rand(0, 9), act: '' }), [4980, -3000, 5450, 990]);
  for (let i = 0; i < 34; i++) { const u = rand(5530, 5760), v = rand(-2500, 1250); if (seen(u, v, -20)) maybe('swimmer', u, v, { ...who('sit'), ring: r() < 0.6 ? hue() : 0 }, 14); }
  for (let i = 0; i < 9; i++) maybe('surfer', rand(5560, 5900), -1700 + i * 330, { p: i, board: hue(), crew: who('dance') }, 14);
  for (let v = -2900; v < 1100; v += 210) { maybe('palm', 4852, v, {}, 0); maybe('lamp', 4852, v + 105); maybe('bench', 4730, v + 60, {}, 0); }
  for (let v = -2700; v < 900; v += 160) walk([4838, v], [4838, v + rand(160, 420)], rand(24, 44), who(pick(r, ['walk', 'dogwalk', 'pram', 'bags', 'walk'])));
  walk([4785, -2800], [4785, -900], 74, { col: C.red, p: 0 }, 'tram'); walk([4785, -640], [4785, 1000], 70, { col: C.green, p: 3 }, 'tram');

  // ---- Funfair
  put('wheel', 4330, -1080, { p: 0 }); put('carousel', 4540, -640); put('bigtop', 4190, -760, { col: C.red }); put('swingship', 4270, -500, { p: 0 }); put('slide', 4600, -1240);
  [[4460, -430, 'CANDY'], [4640, -860, 'DUCKS'], [4120, -1300, 'POPCORN'], [4430, -830, 'HOOPS'], [4110, -960, 'TICKETS']].forEach(([u, v, text], i) => maybe('booth', u, v, { text: text.slice(0, 7), col: [C.pink, C.sky, C.yellow, C.sage, C.orange][i], awn: hue(), pop: text === 'POPCORN', vendor: who('wave', { hat: 'straw' }) }));
  scatter('fair', 80, (u, v) => person(u, v, pick(r, ['balloons', 'icecream', 'cheer', 'juggle', 'photo', 'wave', 'dance', 'trumpet', 'bubbles', 'stand', 'phone', 'drum'])));
  scatter('fair', 10, (u, v) => maybe(pick(r, ['pigeons', 'lamp', 'planter', 'dog']), u, v, { seed: seed(), col: C.tan, p: rand(0, 9) }, 6));
  for (let v = -1300; v < -420; v += 220) put('bunting', 4060, v, { axis: 'v', len: 200, h: 104, air: 1 });

  // ---- Market square
  put('fountain', 3530, -70); put('item', 3570, -5, { id: 'duck', float: 1, z: 32, foot: [10, 10], base: list[list.length - 1] });
  put('hall', 3160, -60); put('bandstand', 3820, -330, { band: [0, 1, 2, 3].map(() => who('stand', { hat: 'sailor', top: C.red })) });
  let n = 0; const stall = (u, v) => { const w = T.WARES[n % 7]; n += 1; return maybe('stall', u, v, { wares: w, col: [C.terra, C.sage, C.blue, C.orange, C.plum][n % 5], awn: [C.red, C.green, C.sky, C.orange, C.pink][n % 5], seed: seed(), vendor: who(pick(r, ['wave', 'cheer', 'dance', 'wave']), { hat: pick(r, ['chef', 'straw', 'cap', 'scarf']), size: 1, dir: 1 }) }, 0); };
  for (const v of [-440, -190, 150, 320]) for (let u = 3130; u < 3960; u += 142) if (Math.hypot(u - 3530, v + 70) > 190) stall(u, v);
  for (const [u, v] of [[3380, 40], [3700, 40], [3380, -300], [3700, -200], [3290, 230], [3560, 235], [3900, 235]]) { maybe('cafe', u, v, { col: hue() }, 0); person(u - 32, v + 22, 'sip', { dir: 1 }); person(u + 48, v + 16, 'sip', { dir: -1 }); }
  scatter('market', 9, (u, v) => maybe('cart', u, v, { seed: seed(), col: hue(), flowers: r() < 0.6 }, 10));
  scatter('market', 120, (u, v) => person(u, v, pick(r, ['bags', 'stand', 'carry', 'phone', 'wave', 'icecream', 'read', 'guitar', 'juggle', 'accordion', 'photo', 'dance', 'balloons', 'paint'].filter((a) => a !== 'bags' && a !== 'carry'))));
  scatter('market', 18, (u, v) => maybe(pick(r, ['pigeons', 'pigeons', 'cat', 'dog', 'planter', 'barrels']), u, v, { col: C.tan, seed: seed(), p: rand(0, 9) }, 4));
  for (const v of [-360, -120, 75, 245]) for (let i = 0; i < 3; i++) if (v !== -120) walk([3100 + i * 280, v], [3100 + i * 280 + 260, v], rand(24, 40), who(pick(r, ['bags', 'carry', 'walk', 'pram', 'dogwalk'])));
  for (const u of [3200, 3480, 3760]) put('bunting', u, 235, { axis: 'v', len: 280, h: 138, air: 1 });

  // ---- Rooftop gardens
  const THEMES = ['veg', 'pool', 'laundry', 'glass', 'party', 'bees', 'cafe', 'solar'];
  let b = 0;
  for (let v = -1700; v > -3400; v -= 420) for (let u = 3110; u < 4640; u += 420) {
    if (!seen(u, v, 40)) continue;
    const theme = THEMES[b % 8], h = [128, 96, 150, 112][(b * 3) % 4], col = [C.white, C.terra, C.yellow, C.pink, C.sky, C.sage][(b * 5) % 6];
    const o = { w: 300, d: 256, h, roof: 'flat', col, rc: [C.tan, C.sage, C.stone, C.pink][b % 4], trim: pick(r, [C.green, C.blue, C.red]), awn: hue(), shop: 3, seed: seed() }, base = put('house', u, v, o);
    const up = (k, a, c, q = {}, m = 0) => maybe(k, u + a, v + c, { z: h, base, ...q }, m), hid = (id, a, c) => put('item', u + a, v + c, { id, foot: [30, 30], z: h, base });
    if (b === 0) hid('gnome', 100, 88); if (b === 6) hid('cactus', 105, 60);
    if (theme === 'veg') { for (const [a, c] of [[-90, -80], [10, -80], [-90, 0], [10, 0], [-90, 76]]) up('veg', a, c, { seed: seed() }); up('tank', 105, -80); up('person', -30, 40, who('water')); up('person', 60, 40, who('water')); }
    if (theme === 'pool') { up('pool', -40, -20); up('deckchair', 80, -60, { col: C.red }); up('deckchair', 80, 0, { col: C.yellow }); up('person', 110, 60, who('icecream')); up('palm', 118, -100); up('person', -20, 86, who('dance')); }
    if (theme === 'laundry') { for (const c of [-70, 0, 70]) { up('pole', -120, c, { h: 74 }); up('pole', 120, c, { h: 74 }); up('laundry', 0, c, { axis: 'u', len: 238, h: 74, seed: seed(), sag: 10, air: 1 }); } up('person', -40, 34, who('stand')); up('cat', 60, 100, { col: C.orange, p: 1 }); up('person', 20, 100, who('stand')); }
    if (theme === 'glass') { up('greenhouse', -50, -40); up('person', 40, 40, who('water')); up('planter', -70, 80, { seed: seed() }); up('planter', 0, 90, { seed: seed() }); up('tree', 100, -70, { seed: 3, fruit: C.orange }); up('tree', 100, 20, { seed: 8, fruit: C.red }); }
    if (theme === 'party') { for (const [a, c] of [[-125, -100], [125, -100], [-125, 100], [125, 100]]) up('pole', a, c, { h: 96 }); up('lights', 0, -100, { axis: 'u', len: 250, h: 94, air: 1 }); up('lights', 0, 100, { axis: 'u', len: 250, h: 94, air: 1 }); for (const [a, c, act] of [[-80, -50, 'dance'], [-20, -60, 'dance'], [50, -50, 'cheer'], [-70, 20, 'dance'], [0, 20, 'trumpet'], [70, 10, 'dance'], [-30, 70, 'accordion'], [60, 70, 'dance']]) up('person', a, c, who(act, { hat: 'party' })); }
    if (theme === 'bees') { for (const [a, c] of [[-100, -80], [-40, -80], [20, -80], [-100, -20]]) up('hive', a, c, { p: a }); up('person', -30, 0, who('sweep', { hat: 'straw', top: C.white })); for (const [a, c] of [[90, -60], [100, 40], [-90, 70]]) up('bush', a, c, { seed: seed() }); up('veg', 0, 80, { seed: seed() }); }
    if (theme === 'cafe') { for (const [a, c] of [[-90, -70], [10, -70], [-90, 40], [10, 40]]) { up('cafe', a, c, { col: hue() }); up('person', a + 34, c + 24, who('sip', { dir: -1 })); } up('planter', -60, 104, { seed: seed() }); up('person', 100, -20, who('carry', { act: 'wave', hat: 'chef' })); }
    if (theme === 'solar') { for (const [a, c] of [[-90, -70], [0, -70], [-90, 10], [0, 10]]) up('solar', a, c); up('tank', 105, 10); up('person', 0, 80, who('yoga')); up('person', -60, 80, who('yoga')); up('person', 60, 84, who('yoga')); }
    if (b % 2) up('gull', -128, 108, { p: b }); b += 1;
    for (let i = 0; i < 6; i++) person(u + rand(-190, 200), v + rand(145, 215), pick(r, ['stand', 'phone', 'photo', 'guitar', 'read', 'icecream', 'sweep']));
    maybe('tree', u + 190, v + 150, { seed: seed() }, 0); maybe('lamp', u - 60, v + 150); maybe('cart', u + 60, v + 175, { seed: seed(), col: hue(), flowers: 1 }); maybe('bench', u - 110, v + 152);
    walk([u - 180, v + 200], [u + 170, v + 200], rand(24, 40), who(pick(r, ['walk', 'bags', 'dogwalk', 'carry'])));
  }

  // ---- Green hill
  put('castle', 760, -80); put('windmill', 1580, -760); put('windmill', 1640, 170);
  scatter('hill', 9, (u, v) => maybe('picnic', u, v, { col: hue() }, 26)); scatter('hill', 9, (u, v) => maybe('tent', u, v, { col: hue() }, 20)); scatter('hill', 4, (u, v) => maybe('fire', u, v, {}, 20));
  const pond = (u, v) => Math.hypot(u - 1330, v + 40) < 150;
  scatter('hill', 74, (u, v) => !pond(u, v) && maybe(pick(r, ['tree', 'tree', 'pine', 'tree']), u, v, { seed: seed(), fruit: r() < 0.35 ? pick(r, [C.red, C.orange, C.yellow]) : 0 }, 14));
  scatter('hill', 26, (u, v) => !pond(u, v) && maybe('sheep', u, v, { p: rand(0, 9), goat: r() < 0.3, foot: [34, 34] }, 8)); scatter('hill', 26, (u, v) => !pond(u, v) && maybe('bush', u, v, { seed: seed() }, 6));
  scatter('hill', 14, (u, v) => !pond(u, v) && maybe('fence', u, v, {}, 6)); scatter('hill', 12, (u, v) => !pond(u, v) && maybe('hen', u, v, { col: pick(r, [C.white, C.orange, C.tan]), p: rand(0, 9) }, 4));
  scatter('hill', 92, (u, v) => !pond(u, v) && person(u, v, pick(r, ['read', 'yoga', 'guitar', 'cheer', 'paint', 'photo', 'juggle', 'binoc', 'bubbles', 'sit', 'dance', 'hoop', 'stand', 'wave', 'trumpet'])));
  for (let i = 0; i < 8; i++) { const u = rand(500, 1800), v = rand(-1500, 300); if (seen(u, v, -80) && zone(u, v) === 'hill') walk([u, v], [u + rand(120, 260), v], rand(20, 36), who(pick(r, ['walk', 'dogwalk']))); }

  // ---- Lanes: rows of houses fill whatever land is left
  const WALLS = [C.white, C.pink, C.yellow, C.sky, C.orange, C.sage, C.cream, C.tan, '#9bd8ee', '#f0857a'], ROOFS = [C.terra, '#cf5b36', '#9c3f35', '#e08a3c', C.green, C.blue];
  const ok = (u, v, w, d) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].every(([a, c]) => zone(u + (a * w) / 2, v + (c * d) / 2) === 'lanes');
  const rows = [];
  for (let v = 940; v > -3900; v -= 345) {
    let run = 0, prev = null;
    for (let u = 60 + ((v * 7) % 90); u < 4700;) {
      const w = rand(118, 188), d = rand(118, 146), cu = u + w / 2; u += w + rand(4, 12); run += w;
      if (run > 620) { run = 0; u += 178; }
      if (!ok(cu, v, w, d + 60) || !seen(cu, v, 130)) { prev = null; continue; }
      const roof = pick(r, ['gable', 'gable', 'gable', 'hip', 'flat']), o = { w, d, h: rand(80, 136), roof, turn: r() < 0.4, chim: r() < 0.5 && roof === 'gable', shop: r() < 0.36 ? 1 + 2 * (r() < 0.5) : 0, awn: hue(), col: pick(r, WALLS), rc: pick(r, ROOFS), trim: pick(r, [C.green, C.blue, C.dark, C.red, C.plum]), seed: seed() };
      const e = maybe('house', cu, v, o, 0); if (!e) { prev = null; continue; }
      rows.push(e);
      if (o.chim && r() < 0.7) { const [x, y] = T.chimneyTop(o); sky.push({ ...make('smoke', cu, v, { p: r() }), x: e.x + x, y: e.y + y }); }
      if (roof === 'flat') { const h = o.h; maybe(pick(r, ['tank', 'planter', 'bush', 'deckchair']), cu - 20, v - 10, { z: h, base: e, seed: seed(), col: hue() }, 0); maybe('person', cu + 34, v + 20, who(pick(r, ['water', 'sweep', 'yoga', 'phone']), { z: h, base: e }), 0); }
      else if (r() < 0.22) { const z = o.h + (roof === 'hip' ? 0 : 0.42 * (o.turn ? w : d)); if (roof === 'gable') maybe(pick(r, ['gull', 'cat', 'gull']), o.turn ? cu : cu + w * 0.25, o.turn ? v + d * 0.25 : v, { z, base: e, col: pick(r, [C.orange, C.bark, C.white]), p: rand(0, 9) }, 0); }
      const front = v + d / 2;
      if (prev && r() < 0.55) maybe('laundry', cu, v + 172, { axis: 'v', len: 176, h: 104, seed: seed(), air: 1 }, 0);
      prev = e;
      if (r() < 0.8) maybe(pick(r, ['planter', 'bench', 'cart', 'barrels', 'lamp', 'cafe', 'crates', 'tree', 'planter']), cu - w * 0.25, front + 34, { seed: seed(), col: hue(), flowers: r() < 0.5 }, 0);
      if (r() < 0.95) person(cu + rand(0, w * 0.4), front + rand(16, 52), pick(r, ['stand', 'sweep', 'read', 'phone', 'guitar', 'wave', 'paint', 'water', 'hammer', 'accordion', 'juggle', 'photo', 'sit']));
      if (r() < 0.6) person(cu + rand(-w * 0.4, w * 0.3), front + rand(60, 90), pick(r, ['stand', 'icecream', 'phone', 'dance', 'balloons', 'hoop', 'bubbles', 'cheer']));
      if (r() < 0.3) maybe(pick(r, ['cat', 'pigeons', 'dog', 'hen']), cu + rand(-50, 50), front + rand(14, 90), { col: pick(r, [C.orange, C.tan, C.white]), p: rand(0, 9) });
    }
  }
  for (const e of rows) if (r() < 0.42 && zone(e.u + 230, e.v + 172) === 'lanes') walk([e.u - 30, e.v + 172], [e.u + 230, e.v + 172], rand(22, 40), who(pick(r, ['walk', 'bags', 'carry', 'pram', 'dogwalk', 'walk'])));
  scatter('lanes', 60, (u, v) => maybe('tree', u, v, { seed: seed() }, 12)); scatter('lanes', 70, (u, v) => person(u, v, pick(r, ['stand', 'phone', 'photo', 'read', 'wave', 'icecream'])));
  // The paper plane rests on a ridge in the northern lanes.
  { const e = rows.filter((q) => q.roof === 'gable' && !q.chim && q.y < 900 && q.y > 300 && Math.abs(q.x - 2900) < 700).sort((a, c) => Math.abs(a.x - 2900) - Math.abs(c.x - 2900))[0]; put('item', e.u, e.v, { id: 'plane', z: e.h + 0.42 * (e.turn ? e.w : e.d) + 10, base: e, foot: [10, 10] }); }
  // Walkers would hide things they cross, so keep them off the sight line to every item.
  T.movers = movers.filter((m) => !items.some((i) => { for (let k = 0; k <= 20; k++) { const u = m.a[0] + ((m.to[0] - m.a[0]) * k) / 20, v = m.a[1] + ((m.to[1] - m.a[1]) * k) / 20, [x, y] = P(u, v); if (covers({ x, y, k: m.k, b: m.b }, i, m.k === 'tram' ? undefined : [-40, -90, 60, 20])) return true; } return false; }));

  // ---- Overhead
  [[900, 2500, 170], [1500, 3000, 210], [400, 1900, 150], [2500, 3350, 190], [3300, 3750, 160], [5200, 3000, 220], [5900, 2350, 170], [4300, 3500, 190], [3200, 1200, 200], [1500, 700, 180], [5400, 900, 210]].forEach(([cx, cy, rad], i) => { for (let j = 0; j < 3; j++) sky.push({ ...make('flyer', 0, 0, { p: i + j }), cx, cy, rad: rad - j * 34, spin: (i % 2 ? 1 : -1) * (0.32 + j * 0.05), at: j * 2.1 + i }); });
  [[700, 420, C.red, C.yellow], [2480, 640, C.sky, C.orange], [5750, 2750, C.pink, C.sage], [330, 3330, C.green, C.yellow]].forEach(([x, y, a, c], i) => sky.push({ ...make('balloon', 0, 0, { a, b: c, p: i, crew: who('wave') }), x, y }));
  [[1560, 420, C.red], [1020, 820, C.sky], [2050, 330, C.pink], [5230, 2050, C.yellow], [4700, 2650, C.orange]].forEach(([x, y, col], i) => sky.push({ ...make('kite', 0, 0, { col, p: i }), x, y }));

  // ---- Breathing room. Where people stand shoulder to shoulder, every other one goes home; quiet streets keep everybody.
  // This runs last so that thinning a crowd never shifts a building or a hidden object.
  { const ROOM = 72, kept = [], near = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.5) < ROOM, crowded = new Set(list.filter((e) => e.k === 'person' && e.act !== 'sip' && (kept.some((q) => near(e, q)) || !kept.push(e))));
    for (let i = list.length; i--;) if (crowded.has(list[i])) list.splice(i, 1); }
  // Accessories and poses extend past the placement bounds in both character styles.
  const personArt = T.heads ? [-98, -168, 112, 46] : [-112, -166, 116, 48];
  for (const e of [...list, ...movers]) if (e.k === 'person') e.b = personArt;

  // ---- Painter's order, solved once. Moving things find their slot each frame.
  const order = [], mark = new Set(), byDepth = [...list].sort((a, c) => a.u + a.v - c.u - c.v);
  const meet = (a, c) => a.x + a.b[0] < c.x + c.b[2] && a.x + a.b[2] > c.x + c.b[0] && a.y + a.b[1] < c.y + c.b[3] && a.y + a.b[3] > c.y + c.b[1];
  const visit = (o) => { if (mark.has(o)) return; mark.add(o); for (const q of byDepth) if (!mark.has(q) && q !== o && meet(o, q) && T.behind(q, o)) visit(q); order.push(o); };
  byDepth.forEach(visit); T.list = order; order.forEach((o, i) => { o.i = i; }); T.meet = meet;

  // ---- Ground
  const R = (u0, v0, u1, v1, fill, lw = 0) => D.poly(F([u0, v0], [u1, v0], [u1, v1], [u0, v1]), fill, lw);
  const PAVE = { quay: '#c9bfc4', market: '#f4c98c', roofs: '#e7b48c', lanes: '#eebb80', fair: '#f3b3a0', promenade: '#ec9a72', beach: C.sand, point: '#a9a3ab', hill: '#1fae78', sea: '#38a5d3' };
  const specks = [], rs = T.rng(77);
  for (let i = 0; i < 9000; i++) { const x = rs() * W, y = rs() * H, z = zone(...uv(x, y)); if (z !== 'sea') specks.push([x, y, z, rs()]); }
  const waves = (T.waves = []); for (let i = 0; i < 620; i++) { const x = rs() * W, y = rs() * H, [u, v] = uv(x, y); if ((u > SEA + 80 || v > QUAY + 80) && !PIERS.some(([p, len]) => Math.abs(u - p) < 90 && v < QUAY + len + 30)) waves.push([x, y, rs() * 6, 12 + rs() * 16]); }
  // Rounded lawns tucked into the open corners of town.
  const GREENS = []; for (let i = 0; i < 900 && GREENS.length < 90; i++) { const u = rs() * 4700, v = rs() * 5000 - 3900, a = 46 + rs() * 74, c = 40 + rs() * 50, z = zone(u, v), q = 1.15; if ((z === 'lanes' || z === 'roofs' || z === 'market') && seen(u, v, 0) && [[-q, -q], [q, -q], [-q, q], [q, q]].every(([m, n]) => zone(u + a * m, v + c * n) === z) && !GREENS.some((g) => Math.hypot(g[0] - u, g[1] - v) < 230)) GREENS.push([u, v, a, c]); }
  const PATHS = [[[1980, -300], [1500, -330], [1180, -280], [1000, -60], [830, 130]], [[1500, -330], [1560, -560], [1400, -1000], [1500, -1500]], [[1500, -330], [1560, -60], [1600, 90]]], KNOLLS = [[760, -80, 460, 420], [1580, -760, 290, 260], [1640, 170, 200, 170]];
  const within = ([a, b, m, n], u, v) => ((u - a) / m) ** 2 + ((v - b) / n) ** 2 < 1;
  const onPath = (u, v) => { const [x, y] = P(u, v); return PATHS.some((p) => p.some((q, i) => { if (!i) return false; const [ax, ay] = P(...p[i - 1]), [bx, by] = P(...q), dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(ax + dx * k - x, ay + dy * k - y) < 21; })); };
  // Shadows are the ground's own colour darkened once, so overlapping ones stay a single flat patch.
  T.shadeAt = (u, v, base) => {
    const z = zone(u, v), pier = z === 'sea' && PIERS.some(([p, len]) => Math.abs(u - p) < 54 && v < QUAY + len);
    const col = base && base.rc ? base.rc : pier ? C.tan : z === 'hill' ? (onPath(u, v) ? C.tan : KNOLLS.some((q) => within(q, u, v)) ? '#0b9466' : PAVE.hill) : z === 'point' ? (u < 5400 && v < 1500 ? '#1fae78' : C.grey) : GREENS.some((q) => within(q, u, v)) ? '#1fae78' : PAVE[z];
    return T.mix(col, '#1c1028', 0.24);
  };
  for (const o of T.list) o.tone = T.shadeAt(o.u, o.v, o.z ? o.base : 0);
  T.ground = (x0, y0, x1, y1) => {
    const near = (x, y, m = 40) => x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m;
    D.rect(x0, y0, x1 - x0, y1 - y0, PAVE.sea, 0);
    R(-900, QUAY + 620, 7600, 7000, '#2588ba'); R(SEA + 520, -6000, 9000, 7000, '#2588ba');
    const shore = (d) => { const p = []; for (let v = -4300; v <= QUAY + d * 0.4; v += 60) p.push(...P(SEA + d + S(v * 0.012) * 22, v)); return p; };
    D.poly([...shore(38), ...P(4800, QUAY + 20), ...P(4800, -4300)], FOAMY, 0); D.poly([...shore(0), ...P(4800, QUAY), ...P(4800, -4300)], C.sand, 3);
    for (const z of [...ZONES].reverse()) if (z[0] !== 'beach' && z[0] !== 'point') R(z[1] - (z[0] === 'lanes' ? 900 : 0), z[2], z[3], z[4], PAVE[z[0]], z[0] === 'lanes' ? 0 : 2.6);
    // Hill
    const blob = (u, v, a, c, col, lw) => { const p = []; for (let i = 0; i < 18; i++) { const q = (i / 18) * 6.283, k = 1 + S(i * 2.3 + u) * 0.09; p.push(...P(u + Math.cos(q) * a * k, v + S(q) * c * k)); } D.soft(p, col, lw); };
    blob(760, -80, 460, 420, '#0b9466', 0); blob(1580, -760, 290, 260, '#0b9466', 0); blob(1640, 170, 200, 170, '#0b9466', 0);
    for (const c of [[INK, 63.5], [C.tan, 42]]) for (const p of PATHS) D.line(F(...p), ...c);
    blob(1330, -40, 128, 116, PAVE.sea, 2.4);
    // Rocky point
    const rocks = []; for (let i = 0; i <= 12; i++) rocks.push(...P(4800 + i * 56, QUAY + 30 + (i % 2) * 34)); for (let i = 1; i <= 12; i++) rocks.push(...P(SEA + 30 + (i % 2) * 30, QUAY - i * 46)); D.poly([...rocks, ...P(4800, 1010)], C.grey, 3); R(4815, 1030, 5400, 1500, '#1fae78', 2.4);
    // Quay wall, piers
    D.poly(F([900, QUAY, 0], [4800, QUAY, 0], [4800, QUAY, -30], [900, QUAY, -30]), '#9c8f98', 2.2); R(900, QUAY - 26, 4800, QUAY, C.stone, 2.4);
    for (let u = 900; u < 4800; u += 78) { const [x, y] = P(u, QUAY); if (near(x, y)) { D.line(F([u, QUAY - 26], [u, QUAY]), INK, 1.6); for (let q = 0; q < 6; q++) { const a = u + (q % 3) * 26 + (q > 2 ? 12 : 0), z = q > 2 ? -16 : -2; D.poly(F([a + 1, QUAY, z], [a + 24, QUAY, z], [a + 24, QUAY, z - 12], [a + 1, QUAY, z - 12]), '#b9aeb5', 1.2); } } }
    for (const [u, len] of PIERS) {
      const a = u - 52, c = u + 52, e = QUAY + len; for (let v = QUAY + 40; v <= e; v += 90) D.limb(F([a + 4, v, 0], [a + 4, v, -34]), C.brown, 7);
      D.poly(F([a, e, 0], [c, e, 0], [c, e, -14], [a, e, -14]), C.brown, 2.4); D.poly(F([c, QUAY, 0], [c, e, 0], [c, e, -14], [c, QUAY, -14]), C.bark, 2.4); R(a, QUAY - 2, c, e, C.tan, 2.8);
      for (let v = QUAY + 14; v < e; v += 16) { const [x, y] = P(u, v); if (near(x, y, 90)) { D.line(F([a, v], [c, v]), C.brown, 1.8); } }
    }
    // Paving: square flags in busy places, cobbles in the lanes, boards on the promenade
    const [ua] = uv(x0, y0), [ub] = uv(x1, y1), [, va] = uv(x1, y0), [, vb] = uv(x0, y1), hash = (a, b) => { const q = S(a * 12.99 + b * 78.23) * 43758.5; return q - Math.floor(q); };
    // A few clusters of rounded stones, all in one colour per district.
    const cobble = (z, s, tone) => {
      const [, u0, v0, u1, v1] = ZONES.find((q) => q[0] === z);
      for (let j = Math.floor(Math.max(v0, va - s) / s); j * s < Math.min(v1, vb + s); j++) for (let i = Math.floor(Math.max(u0, ua - s) / s) - 1; i * s < Math.min(u1, ub + s); i++) {
        if (hash(Math.floor(i / 3) + 5, Math.floor(j / 2)) > 0.2 || hash(i + 2, j + 7) > 0.72) continue; const k = hash(i, j), e = 2.4 + k * 1.6, a = Math.max(u0, i * s + (j % 2 ? s / 2 : 0) + e), c = Math.min(u1, i * s + (j % 2 ? s / 2 : 0) + s - hash(j, i) * 2.4), b = Math.max(v0, j * s + e), d = Math.min(v1, j * s + s - hash(i + 9, j) * 2.4);
        if (c - a < 5 || d - b < 5) continue; const [x, y] = P((a + c) / 2, (b + d) / 2);
        if (!near(x, y, s) || zone((a + c) / 2, (b + d) / 2) !== z) continue;
        const m = s * 0.26; D.soft(F([a + m, b], [c - m, b], [c, b + m], [c, d - m], [c - m, d], [a + m, d], [a, d - m], [a, b + m]), tone, 0);
      }
    };
    cobble('quay', 44, '#d8d0d4'); cobble('market', 38, '#f9d9a6'); cobble('lanes', 34, '#f5cb97');
    cobble('fair', 48, '#f9c7b7'); cobble('promenade', 40, '#f3ae8a'); cobble('roofs', 46, '#efc6a3');
    for (const [u, v, a, c] of GREENS) { const [x, y] = P(u, v); if (!near(x, y, 260)) continue; blob(u, v, a, c, '#1fae78', 2.4); }
    for (const du of [-16, 16]) { D.tube(F([4785 + du, -4200], [4785 + du, 1168]), C.stone, 2.4); }
    D.tube(F([4866, -4200, 26], [4866, 1000, 26]), C.white, 3); for (let v = -4000; v < 1000; v += 44) { const [x, y] = P(4866, v); if (near(x, y)) D.limb(F([4866, v, 0], [4866, v, 26]), C.white, 2.6); }
    for (const [x, y, z, k] of specks) {
      if (!near(x, y, 12)) continue;
      if (z === 'lanes') { if (k < 0.16) { D.line([x - 3, y - 5, x, y, x + 1, y - 7, x + 3, y, x + 6, y - 4], '#0b8c60', 2.4); if (k < 0.07) D.bloom(x + 2, y - 7, 2.4, T.BLOOM[Math.floor(k * 100)]); } }
      else if (z === 'hill') { if (k < 0.66) D.line([x - 4, y - 7, x - 1, y, x + 1, y - 9, x + 3, y, x + 7, y - 6], '#0a7d56', 2.4); else for (const [a, b] of [[0, 0], [9, 4], [-6, 6]]) D.bloom(x + a, y + b, 3.2, k < 0.78 ? C.white : k < 0.88 ? C.yellow : '#f0708c'); }
      else if (z === 'beach') { if (k < 0.8) continue; if (k < 0.9) D.line([x - 7, y, x, y - 3, x + 7, y], '#dfab55', 2); else D.arc(x, y, 5, Math.PI, 0, k < 0.95 ? C.pink : C.white, 1.4); }
      else if (z === 'quay') { if (k < 0.1) D.line([x - 8, y, x + 8, y - 2], '#9c8f98', 2.4); }
    }
  };
  const FOAMY = '#f4fcff', g = (c, w) => { const x = D.ctx(); x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
})();
