// Street, market, hillside and rooftop scenery.
// Kind options: still = cache key for unchanging art, sway = sprite leans in the wind,
// over = moving parts drawn on top of cached art, foot = footprint [along u, along v].
(() => {
  const T = globalThis.Town, { D, C, INK, P, F, kind, pick, dark, light } = T, S = Math.sin, PI = Math.PI;
  const by = (T.by = (...keys) => (o) => keys.map((k) => o[k]).join());
  const on = (T.on = (u, v, z, fn, rot, s) => D.at(...P(u, v, z), fn, rot, s));
  const FRUIT = [C.red, C.yellow, C.lime, C.orange, C.pink, C.plum];

  // ---- Greenery
  const LEAF = ['#06a574', '#12935f', '#3bb56b', '#0f8a68', '#5cbf5a'], BLOOM = T.BLOOM;
  kind('tree', [-56, -140, 56, 14], (o) => {
    const r = T.rng(o.seed), col = o.col || LEAF[o.seed % 5], blossom = !o.fruit && o.seed % 6 === 0;
    D.shade(0, 2, 38, 12);
    D.soft([-12, 4, -5, -4, -6, -56, 7, -56, 5, -4, 13, 4], C.brown, 2.4); D.limb([1, -30, 8, -46, 16, -58], C.brown, 3); D.limb([-1, -36, -8, -48, -15, -58], C.brown, 2.4);
    // One cloud-shaped crown: a single outline around a single green.
    const j = () => (r() - 0.5) * 7, crown = [[-24 + j(), -66, 19, 17], [24 + j(), -66, 19, 17], [0, -62, 22, 15], [-17, -90 + j(), 21, 20], [18, -90 + j(), 21, 20], [0, -106, 22, 19], [0, -84, 28, 24]];
    D.blobs(crown, col, 2.4);
    for (const [x, y] of [[-6, -80], [14, -68], [-28, -60], [2, -96]]) D.line([x - 6, y, x, y + 4, x + 6, y], INK, 1.7, 40);
    if (o.fruit) for (const [x, y] of [[-26, -68], [-12, -92], [8, -104], [24, -84], [6, -74], [28, -62], [-6, -60]]) { D.circ(x + j(), y, 5.4, o.fruit, 2); }
    if (blossom) for (const [x, y] of [[-28, -66], [-20, -94], [-2, -110], [18, -100], [28, -74], [6, -84], [-10, -76], [12, -62]]) D.bloom(x + j(), y, 5.2, T.BLOOM[0]);
  }, { still: by('seed', 'fruit', 'col'), sway: 0.026, foot: [22, 22] });
  kind('pine', [-42, -150, 42, 14], () => {
    D.shade(0, 2, 28, 9); D.rect(-5, -24, 10, 24, C.brown, 2.2);
    for (let i = 0; i < 4; i++) { const w = 35 - i * 7, y = -18 - i * 27; D.soft([-w - 4, y + 3, -w * 0.5, y + 8, 0, y + 3, w * 0.5, y + 8, w + 4, y + 3, 3, y - 48, -3, y - 48], C.dark, 2.4); }
  }, { still: by(), sway: 0.02, foot: [20, 20] });
  kind('palm', [-72, -170, 72, 14], () => {
    D.shade(0, 2, 26, 8); D.limb([0, 0, 4, -50, 12, -112], C.tan, 9);
    for (let i = 0; i < 6; i++) D.line([-1 + i * 1.8, -14 - i * 16, 9 + i * 1.8, -16 - i * 16], INK, 1.5);
    for (const a of [-2.7, -0.4, -2.2, -0.95, -1.6]) D.at(12, -114, () => D.soft([0, 5, 22, -12, 58, 12, 30, 2, 8, 9], C.green, 2.3), a + 0.35);
    D.circ(6, -108, 5, C.brown, 1.8); D.circ(17, -106, 5, C.brown, 1.8);
  }, { still: by(), sway: 0.03, foot: [18, 18] });
  kind('bush', [-34, -42, 34, 10], (o) => {
    const r = T.rng(o.seed), col = LEAF[o.seed % 5], form = [[-14, -10, 14, 11], [14, -10, 14, 11], [0, -20, 16, 14]]; D.shade(0, 1, 30, 9); D.blobs(form, col, 2.4);
    const c = pick(r, BLOOM); for (const [x, y] of [[-17, -11], [-6, -23], [8, -27], [18, -13], [2, -10]]) D.bloom(x, y, 4.4, c);
  }, { still: by('seed'), sway: 0.02, foot: [26, 26] });

  // ---- Street furniture
  kind('lamp', [-24, -122, 24, 8], () => {
    D.shade(0, 1, 9, 4); D.rect(-5, -8, 10, 8, C.bark, 2); D.limb([0, -8, 0, -92], C.dark, 2.6);
    D.poly([-8, -112, 8, -112, 6, -92, -6, -92], C.yellow, 2.2); D.poly([-11, -111, 11, -111, 0, -120], C.dark, 2.2);
  }, { still: by(), foot: [10, 10] });
  kind('bench', [-46, -60, 46, 30], () => {
    D.shade(0, 4, 32, 10);
    T.box(52, 5, 14, 34, C.sage, 0, 0, -9); T.box(4, 16, 0, 13, C.bark, 0, -20); T.box(4, 16, 0, 13, C.bark, 0, 20); T.box(54, 17, 12, 16, C.tan, 0, 0, 2);
  }, { still: by(), foot: [54, 22] });
  kind('planter', [-46, -50, 46, 30], (o) => {
    const r = T.rng(o.seed); T.box(48, 18, 0, 17, C.terra, C.bark);
    const c = pick(r, BLOOM);
    const form = [-20, -7, 7, 20].map((u, i) => { const [x, y] = P(u, 0, 24); return [x, y - (i % 2) * 5, 11, 10]; }); D.blobs(form, LEAF[o.seed % 5], 2.4);
    form.forEach(([x, y]) => { D.bloom(x - 4, y - 4, 4.4, c); D.bloom(x + 5, y + 2, 4.4, pick(r, BLOOM)); });
  }, { still: by('seed'), foot: [48, 20] });
  kind('crates', [-60, -90, 60, 42], (o) => {
    const r = T.rng(o.seed), crate = (u, v, z, c) => {
      T.box(30, 30, z, z + 25, c, 0, u, v);
      on(u, v, z, () => { for (const side of [T.left, T.right]) side(30, 30, () => { for (const y of [-17, -9]) D.line([1, y, 29, y], INK, 1.6); }); });
    };
    crate(-17, -17, 0, C.tan); crate(-17, -17, 25, pick(r, [C.orange, C.sage, C.tan])); crate(17, -17, 0, pick(r, [C.tan, C.sky])); crate(-17, 17, 0, C.orange);
    if (r() < 0.6) crate(17, 17, 0, C.tan); else for (let i = 0; i < 5; i++) { const [x, y] = P(8 + r() * 18, 8 + r() * 18); D.circ(x, y - 5, 5.5, pick(r, FRUIT), 1.6); }
  }, { still: by('seed'), foot: [66, 66] });
  const barrel = (x, y, c) => D.at(x, y, () => { D.soft([-13, 2, -17, -16, -11, -36, 11, -36, 17, -16, 13, 2], c, 2.2); D.ell(0, -30, 11, 4.5, c, 1.8); for (const x of [-5, 5]) D.line([x, -34, x * 1.3, -16, x, 0], INK, 1.1); for (const q of [-22, -8]) D.line([-15, q, 0, q + 2.5, 15, q], '#a9a3a6', 3); });
  kind('barrels', [-42, -56, 44, 22], (o) => { D.shade(0, 4, 34, 13); barrel(-15, 0, C.brown); barrel(17, -3, o.col || C.tan); barrel(3, 12, C.terra); }, { still: by('col'), foot: [40, 40] });
  kind('cart', [-62, -84, 62, 40], (o) => {
    const r = T.rng(o.seed); D.shade(0, 6, 46, 15);
    T.box(66, 34, 14, 32, o.col || C.sky, C.brown);
    for (let i = 0; i < 26; i++) { const [x, y] = P(-26 + (i % 9) * 6.5, -10 + Math.floor(i / 9) * 9, 34); if (o.flowers) { D.line([x, y, x, y - 12], C.dark, 1.8); D.ell(x + 3, y - 7, 4, 2.4, C.green, 0, 0.6); D.bloom(x, y - 14 - r() * 4, 4.6, pick(r, BLOOM)); } else D.circ(x, y - 4, 5.2, pick(r, FRUIT), 1.5); }
    for (const u of [-20, 20]) on(u, 18, 11, () => { D.circ(0, 0, 12, C.white, 2.4); D.circ(0, 0, 3, INK, 0); D.line([-11, 0, 11, 0], INK, 1.5); D.line([0, -11, 0, 11], INK, 1.5); });
  }, { still: by('seed', 'col', 'flowers'), foot: [70, 40] });
  kind('cafe', [-62, -122, 62, 40], (o) => {
    D.shade(0, 6, 44, 18);
    for (const [u, v] of [[-34, 0], [34, 0]]) T.box(16, 16, 8, 13, C.brown, C.orange, u, v);
    D.limb([0, 6, 0, -96], C.white, 2.6); D.ell(0, -23, 21, 11, C.white, 2.4); D.rect(-12, -32, 7, 7, C.sky, 1.5); D.ell(8, -24, 7, 3.6, C.tan, 1.5); D.circ(8, -28, 3.6, C.pink, 1.2);
    parasol(0, -78, 50, o.col || C.red);
  }, { still: by('col'), foot: [76, 34] });
  function parasol(x, y, r, col) {
    for (let i = 0; i < 6; i++) { const a = -r + (i * r) / 3, b = a + r / 3; D.poly([x + a, y + 5 * S((i / 6) * PI), x + b, y + 5 * S(((i + 1) / 6) * PI), x, y - r * 0.62], i % 2 ? col : C.white, 2); }
    D.circ(x, y - r * 0.64, 3, col, 1.6);
  }
  T.parasol = parasol;
  kind('signpost', [-44, -96, 44, 6], (o) => {
    D.shade(0, 1, 9, 4); D.limb([0, 0, 0, -86], C.brown, 3.4);
    (o.text || 'HARBOUR,MARKET,BEACH').split(',').forEach((s, i) => { const y = -80 + i * 19, k = i % 2 ? -1 : 1; D.poly([-32 * k, y - 8, 28 * k, y - 8, 38 * k, y, 28 * k, y + 8, -32 * k, y + 8], [C.white, C.yellow, C.pink][i % 3], 2); D.text(s, 0, y + 0.5, 10, INK); });
  }, { still: by('text'), foot: [12, 12] });

  // ---- Strung across streets: axis 'u' or 'v'
  const span = (o, n, fn) => {
    const at = (k) => { const l = (k - 0.5) * o.len, z = o.h - S(k * PI) * (o.sag || 14); return o.axis === 'u' ? P(l, 0, z) : P(0, l, z); };
    const pts = []; for (let i = 0; i <= 10; i++) pts.push(...at(i / 10)); D.line(pts, INK, 2);
    for (let i = 0; i < n; i++) fn(...at((i + 0.7) / (n + 0.4)), i);
  };
  const box2 = (o) => { const x = o.len * 0.41 + 24, y = o.len * 0.287; return [-x, -y - o.h - 12, x, y - o.h + 74]; };
  kind('laundry', box2, (o, t) => {
    const r = T.rng(o.seed);
    span(o, Math.floor(o.len / 27), (x, y) => {
      const c = pick(r, [C.white, C.sky, C.pink, C.yellow, C.red, C.sage, C.orange]), kindOf = r(), ph = r() * 1.2 + x * 0.012, k = S(t * 1.7 - ph) * 0.16 + S(t * 3.1 - ph * 1.7) * 0.06, g = D.ctx();
      g.save(); g.translate(x, y); g.transform(1, 0, k, 1, 0, 0);
      if (kindOf < 0.35) { D.poly([-7, 0, 7, 0, 15, 8, 10, 14, 7, 11, 7, 29, -7, 29, -7, 11, -10, 14, -15, 8], c, 2); D.line([-7, 18, 7, 18], C.white, 2.2); }
      else if (kindOf < 0.6) D.poly([-8, 0, 8, 0, 9, 32, 2, 32, 0, 12, -2, 32, -9, 32], c, 2);
      else if (kindOf < 0.8) { D.rect(-12, 0, 24, 31, c, 2); D.line([-11, 23, 11, 23], INK, 3); }
      else for (const d of [-6, 6]) D.poly([d - 3, 0, d + 3, 0, d + 3, 11, d + 8, 14, d + 7, 18, d - 3, 17], c, 1.8);
      D.line([-5, -3, -5, 4], C.tan, 2.4); D.line([5, -3, 5, 4], C.tan, 2.4);
      g.restore();
    });
  }, { live: 1, foot: (o) => (o.axis === 'u' ? [o.len, 8] : [8, o.len]) });
  kind('bunting', box2, (o, t) => {
    const cs = [C.red, C.yellow, C.sky, C.white, C.lime];
    span(o, Math.floor(o.len / 19), (x, y, i) => { const k = S(t * 2.4 - i * 0.55) * 4 + S(t * 4.3 - i * 0.9) * 1.4; D.poly([x - 8, y, x + 8, y, x + k, y + 19], cs[i % 5], 2); });
  }, { live: 1, foot: (o) => (o.axis === 'u' ? [o.len, 8] : [8, o.len]) });
  kind('smoke', [-22, -100, 60, 12], (o, t) => {
    for (let i = 0; i < 5; i++) { const u = (t * 0.22 + o.p + i / 5) % 1; const f = Math.min(1, u * 6) * T.ease((1 - u) * 2.2); D.puff(u * 34 + S(t + i) * 3, -u * 78, (4 + u * 11) * f, (4 + u * 10) * f, 6, C.white, 2, i); }
  }, { live: 1, foot: [6, 6] });

  // ---- Market
  const GOODS = {
    fruit: (x, y, r) => D.circ(x, y - 4, 5.4, pick(r, FRUIT), 1.6),
    fish: (x, y, r) => T.fish(x, y - 3, 0.72, pick(r, [C.sky, C.grey, C.pink, C.blue])),
    bread: (x, y) => { D.ell(x, y - 4, 8, 5, C.tan, 1.7, -0.3); D.line([x - 3, y - 7, x - 1, y - 3], C.brown, 1.4); D.line([x + 1, y - 7, x + 3, y - 3], C.brown, 1.4); },
    cheese: (x, y) => { D.poly([x - 8, y, x + 7, y, x + 7, y - 8, x - 8, y - 3], C.yellow, 1.7); D.circ(x + 2, y - 3, 1.4, C.orange, 0); },
    flowers: (x, y, r) => { D.line([x, y, x, y - 9], C.dark, 2); D.ell(x, y - 5, 6, 3, C.green, 1); D.bloom(x - 4, y - 10, 4.2, pick(r, BLOOM)); D.bloom(x + 4, y - 12, 4.2, pick(r, BLOOM)); },
    pots: (x, y, r) => { D.rr(x - 6, y - 12, 12, 12, 4, pick(r, [C.blue, C.terra, C.white, C.sage]), 1.7); D.line([x - 4, y - 7, x + 4, y - 7], C.yellow, 1.6); },
    hats: (x, y, r) => { const c = pick(r, [C.yellow, C.tan, C.pink, C.sky]); D.ell(x, y - 2, 9, 4, c, 1.6); D.arc(x, y - 3, 5.5, PI, 0, c, 1.6); },
  };
  T.WARES = Object.keys(GOODS);
  kind('stall', [-100, -184, 100, 56], (o, t) => {
    D.shade(4, 10, 74, 28);
    const post = (u, v, z) => D.limb(F([u, v, 0], [u, v, z]), C.white, 2.6);
    post(-52, -30, 120); post(52, -30, 120);
    on(-4, -14, 0, () => D.at(T.heads ? 18 : 0, T.heads ? 3 : 0, () => T.person({ ...o.vendor, noShade: 1 }, t))); // a head stands where the awning leaves a gap
    T.cached('stall' + o.wares + o.col + o.seed, [-86, -72, 72, 56], () => {
      const r = T.rng(o.seed); T.box(108, 30, 0, 28, o.col, C.cream, 0, 14);
      on(0, 14, 0, () => T.left(108, 30, () => { for (let i = 1; i < 5; i++) D.line([i * 21.6, -25, i * 21.6, -3], INK, 2); }));
      for (let j = 0; j < 2; j++) for (let i = 0; i < 7; i++) GOODS[o.wares](...P(-45 + i * 15, 7 + j * 13, 28), r);
      for (const u of [-50, 50]) { const [x, y] = P(u, 34, 0), c = pick(r, BLOOM); D.blobs([[x - 5, y - 16, 7, 6], [x + 5, y - 16, 7, 6], [x, y - 21, 7, 6]], C.green, 2); for (const [a, b] of [[-6, -17], [1, -23], [6, -16]]) D.bloom(x + a, y + b, 3.6, c); D.poly([x - 8, y - 12, x + 8, y - 12, x + 6, y, x - 6, y], C.terra, 1.7); }
    });
    post(-52, 32, 102); post(52, 32, 102);
    const n = 9, w = 118 / n, edge = (i) => 104 + S(t * 3 + i * 0.8 + o.seed) * 1.8;
    const bk = [], fr = []; for (let i = 0; i <= n; i++) { bk.push(P(-59 + i * w, -36, 124)); fr.push(P(-59 + i * w, 38, edge(i))); }
    const hem = (q, i) => { const [ax, ay] = fr[i], [bx, by] = fr[i + 1]; q.lineTo(bx, by + 5); q.quadraticCurveTo((ax + bx) / 2 + 2, (ay + by) / 2 + 21, ax, ay + 5); };
    for (let i = 0; i < n; i++) { const c = i % 2 ? C.white : o.awn; D.poly([...bk[i], ...bk[i + 1], ...fr[i + 1], ...fr[i]], c, 0); D.shape((q) => { q.moveTo(...fr[i]); q.lineTo(...fr[i + 1]); hem(q, i); q.closePath(); }, c, 2); }
    D.poly([...bk[0], ...bk[n], ...fr[n], ...fr[0]], 0, 2.4);
    const [sx, sy] = P(0, 38, 112); T.cached('sign' + o.wares, [sx - 24, sy - 22, sx + 24, sy + 14], () => { D.rr(sx - 19, sy - 17, 38, 26, 8, C.cream, 2.2); GOODS[o.wares](sx, sy + 2, T.rng(5)); });
  }, { live: 1, foot: [120, 78], placement: [-100, -150, 100, 56] });
  kind('fountain', [-120, -170, 120, 76], (o, t) => {
    T.cached('fountain', [-120, -120, 120, 76], () => {
      D.shade(0, 6, 112, 66); T.prism(T.ring(84, 16), 0, 24, C.stone, C.white); D.poly(T.ring(72, 16).flatMap((p) => P(...p, 24)), C.sky, 2.2);
      T.prism(T.ring(14, 10), 24, 62, C.stone); T.prism(T.ring(38, 14), 60, 72, C.stone, C.sky, { taper: 0.5 }); T.prism(T.ring(8, 8), 72, 98, C.white);
    });
    for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; const g = D.ctx(); D.ell(0, -23, 24 + u * 60, 14 + u * 34, 0, 0); g.strokeStyle = C.white; g.lineWidth = 3 * (1 - u) + 0.1; g.stroke(); }
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * PI * 2, cx = Math.cos(a), cy = S(a), pts = [];
      for (let k = 0; k <= 6; k++) { const u = k / 6; pts.push(cx * u * 54, -98 - S(u * 2.6) * 38 + u * (76 + cy * 24)); }
      D.tube(pts, '#bfe9f7', 3.6);
      const u = (t * 1.3 + i * 0.37) % 1; D.circ(cx * (54 + u * 12), -23 + cy * 26 - S(u * PI) * 14, 3.4, '#eafaff', 1.6);
    }
  }, { live: 1, foot: [170, 170] });
  kind('hall', [-116, -400, 116, 76], () => {
    T.prism(T.quad(118, 118), 0, 14, C.stone); T.prism(T.quad(104, 104), 14, 226, C.white, C.orange); T.prism(T.quad(116, 116), 222, 234, C.orange);
    on(0, 0, 14, () => {
      const deco = () => { D.rr(35, -58, 34, 58, 16, C.brown, 2.4); D.line([52, -54, 52, -2], INK, 1.6); for (const y of [-92, -138]) for (const x of [16, 44, 72]) { D.rr(x, y - 26, 17, 30, 8, C.navy, 2); D.line([x, y - 10, x + 17, y - 10], INK, 1.4); } D.line([4, -76, 100, -76], C.orange, 4); };
      T.left(104, 104, deco); T.right(104, 104, () => { deco(); });
    });
    const top = P(0, 0, 330), e = 64; D.poly([...F([-e, e, 230], [e, e, 230]), ...top], C.green, 2.6); D.poly([...F([e, e, 230], [e, -e, 230]), ...top], C.dark, 2.6);
    for (let i = 1; i < 5; i++) { const k = i / 5, w = e * (1 - k), z = 230 + 100 * k; D.line(F([-w, w, z], [w, w, z], [w, -w, z]), INK, 1.5); }
    D.limb([0, -330, 0, -372], C.yellow, 3);
  }, { still: by(), foot: [122, 122], over(o, t) {
    on(0, 0, 14, () => { for (const side of [T.left, T.right]) side(104, 104, () => { D.circ(52, -188, 19, C.cream, 2.6); D.line([52, -188, 52 + Math.cos(t * 0.5) * 14, -188 + S(t * 0.5) * 14], INK, 2.6); D.line([52, -188, 52 + Math.cos(t * 0.05) * 9, -188 + S(t * 0.05) * 9], C.red, 3); }); });
    D.flag(0, -372, 44, 22, C.red, t, C.yellow);
  } });
  kind('bandstand', [-120, -190, 120, 78], (o, t) => {
    T.prism(T.ring(82, 8), 0, 22, C.pink, C.tan);
    const ps = T.ring(74, 8); ps.filter((p) => p[0] + p[1] < 0).forEach((p) => D.limb(F([...p, 22], [...p, 112]), C.white, 3));
    [['drum', -30, -26], ['accordion', 24, -34], ['trumpet', -32, 28], ['guitar', 26, 22]].forEach(([act, u, v], i) => on(u, v, 22, () => T.person({ ...o.band[i], act }, t)));
    ps.filter((p) => p[0] + p[1] >= 0).forEach((p) => D.limb(F([...p, 22], [...p, 112]), C.white, 3));
    T.cached('bandroof', [-120, -190, 120, 0], () => { const r = T.ring(94, 8), top = P(0, 0, 166); r.map((a, i) => [a, r[(i + 1) % 8], i]).sort((p, q) => p[0][0] + p[0][1] - q[0][0] - q[0][1]).forEach(([a, b, i]) => D.poly([...F([...a, 112], [...b, 112]), ...top], i % 2 ? C.white : C.green, 2.4)); D.circ(top[0], top[1] - 4, 6, C.yellow, 2.2); });
  }, { live: 1, foot: [168, 168] });

  // ---- Green hill
  kind('windmill', [-112, -262, 112, 44], () => {
    D.shade(0, 4, 56, 28); T.prism(T.ring(38, 12).map((p) => p), 0, 126, C.white, C.stone, { taper: 1.28 }); D.rr(-12, 2, 24, 34, 11, C.red, 2.4); D.rr(-9, -62, 18, 24, 8, C.navy, 2);
    D.poly([-35, -128, 35, -128, 0, -178], C.terra, 2.6); for (let i = 1; i < 4; i++) D.line([-35 + i * 9, -128 - i * 12, 35 - i * 9, -128 - i * 12], INK, 1.5);
  }, { still: by(), foot: [92, 92], over(o, t) {
    D.at(0, -136, () => { for (let i = 0; i < 4; i++) D.at(0, 0, () => { D.limb([0, 0, 0, -98], C.brown, 3); D.poly([3, -28, 25, -28, 25, -97, 3, -97], C.cream, 2); for (let k = 1; k < 4; k++) D.line([3, -28 - k * 17, 25, -28 - k * 17], INK, 1.4); D.line([14, -28, 14, -97], INK, 1.4); }, t * 0.7 + (i * PI) / 2); D.circ(0, 0, 8, C.red, 2.4); });
  } });
  const tower = (u, v, r, h) => on(u, v, 0, () => {
    const z = 16; T.prism(T.ring(r, 12), 0, h, C.stone); T.prism(T.ring(r + 7, 12), h - 6, h + 8, C.stone, C.grey);
    T.ring(r + 1, 9).sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach(([a, b]) => T.box(11, 11, h + 8, h + 8 + z, C.stone, C.white, a, b));
    D.rr(-6, -h * 0.62, 12, 24, 6, INK, 1.5); for (const [x, y] of [[-20, -30], [8, -44], [-14, -80], [14, -92], [-3, -12]]) if (-y < h - 14) D.line([x, y, x + 11, y], C.grey, 2.2);
  });
  kind('castle', [-210, -320, 210, 138], () => {
    tower(-92, -92, 34, 150); T.box(150, 24, 0, 78, C.stone, C.grey, 0, -96); T.box(24, 150, 0, 78, C.stone, C.grey, -96, 0);
    tower(92, -92, 32, 120); T.box(76, 76, 0, 136, C.white, C.grey, -8, -8); on(-8, -8, 0, () => { T.left(76, 76, () => { for (const y of [-70, -112]) for (const x of [14, 48]) D.rr(x, y, 14, 24, 7, C.navy, 2); }); T.right(76, 76, () => { for (const x of [14, 48]) D.rr(x, -112, 14, 24, 7, C.navy, 2); }); });
    const q = P(-8, -8, 194); D.poly([...F([-52, 36, 132], [36, 36, 132]), ...q], C.terra, 2.5); D.poly([...F([36, 36, 132], [36, -52, 132]), ...q], dark(C.terra), 2.5);
    T.box(24, 160, 0, 62, C.stone, C.grey, 96, 0); tower(-92, 92, 32, 104); T.box(150, 24, 0, 62, C.stone, C.grey, 0, 96);
    on(0, 96, 0, () => T.left(150, 24, () => { D.rr(54, -48, 42, 48, 20, C.brown, 2.6); for (let i = 0; i < 3; i++) D.line([64 + i * 11, -46, 64 + i * 11, -2], INK, 2); D.line([54, -24, 96, -24], INK, 2); })); tower(92, 92, 32, 92);
  }, { still: by(), foot: [262, 262], over(o, t) { [[-92, -92, 166, C.red], [92, -92, 136, C.yellow], [-8, -8, 194, C.green]].forEach(([u, v, z, c]) => on(u, v, z, () => { D.limb([0, 0, 0, -34], C.brown, 2.4); D.flag(0, -34, 36, 17, c, t + u, C.white); })); } });
  kind('picnic', [-62, -44, 62, 44], (o) => {
    D.poly(F([-34, -34], [34, -34], [34, 34], [-34, 34]), C.white, 2.4); T.top(0, () => { for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) D.rect(-34 + i * 11.3, -34 + j * 11.3, 11.3, 11.3, o.col || C.red, 0); }); D.poly(F([-34, -34], [34, -34], [34, 34], [-34, 34]), 0, 2.4);
    D.ell(-6, -2, 13, 7, C.white, 1.8); D.circ(-9, -6, 4, C.red, 1.4); D.circ(-3, -5, 4, C.lime, 1.4); T.box(16, 16, 0, 13, C.tan, C.brown, 14, -14); D.ell(12, 12, 9, 5, C.yellow, 1.7);
  }, { still: by('col'), foot: [70, 70] });
  kind('tent', [-66, -80, 66, 42], (o) => {
    D.shade(0, 8, 56, 22); D.poly(F([-34, 36, 0], [34, 36, 0], [0, 36, 56]), o.col, 2.5); D.poly(F([-8, 36, 0], [12, 36, 0], [0, 36, 44]), INK, 1); D.poly(F([34, 36, 0], [34, -36, 0], [0, -36, 56], [0, 36, 56]), dark(o.col), 2.5); D.line(F([17, 36, 28], [17, -36, 28]), INK, 1.8);
  }, { still: by('col'), foot: [72, 76] });
  kind('fire', [-26, -56, 26, 14], (o, t) => {
    D.limb([-14, 2, 12, -5], C.brown, 4); D.limb([14, 2, -12, -5], C.brown, 4); const k = S(t * 7) * 3 + S(t * 11.3) * 1.6, j = S(t * 5.4 + 1) * 4 + S(t * 9.1) * 1.4;
    D.soft([-13, -2, -12, -22 + j, -3 + k, -44 - j, 9, -24 + k, 13, -2], C.orange, 2.2); D.soft([-6, -2, -5, -14 + k, 1, -26 + j, 6, -2], C.yellow, 1.6);
  }, { live: 1, foot: [26, 26] });
  kind('fence', [-52, -60, 52, 42], () => { for (const z of [10, 21]) D.limb(F([-44, 0, z], [44, 0, z]), C.tan, 3.4); for (let i = -2; i < 3; i++) D.limb(F([i * 21, 0, 0], [i * 21, 0, 28]), C.white, 4); }, { still: by(), foot: [92, 6] });

  // ---- Rooftops
  kind('veg', [-60, -62, 60, 44], (o) => {
    const r = T.rng(o.seed); T.box(74, 44, 0, 13, C.brown, C.bark);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const [x, y] = P(-30 + i * 12, -14 + j * 14, 13); if ((o.seed + j) % 3 === 0) { D.puff(x, y - 4, 6, 5, 6, C.lime, 1.5); D.arc(x, y - 4, 3, 0, 4, 0, 1.2); } else if ((o.seed + j) % 3 === 1) { for (const k of [-0.5, 0, 0.5]) D.line([x, y, x + k * 12, y - 12], C.green, 3); D.circ(x, y - 2, 3.4, C.orange, 1.4); } else { D.line([x, y, x, y - 17], C.dark, 2.4); D.circ(x - 3, y - 9, 3.8, C.red, 1.4); D.circ(x + 3, y - 14, 3.8, r() < 0.5 ? C.red : C.lime, 1.4); } }
  }, { still: by('seed'), foot: [76, 46] });
  kind('greenhouse', [-88, -108, 88, 58], () => {
    const G = 0, a = 48, b = 36; T.box(96, 72, 0, 10, C.white, C.bark);
    for (let i = 0; i < 12; i++) { const [x, y] = P(-34 + (i % 4) * 23, -22 + Math.floor(i / 4) * 21, 10); D.puff(x, y - 13, 10, 11, 7, i % 2 ? C.green : C.lime, 1.7); D.circ(x + 3, y - 15, 3.4, FRUIT[i % 6], 1.2); }
    D.poly(F([-a, b, 10], [a, b, 10], [a, b, 48], [-a, b, 48]), G, 2.4); D.poly(F([a, b, 10], [a, -b, 10], [a, -b, 48], [a, 0, 72], [a, b, 48]), G, 2.4); D.poly(F([-a, b, 48], [a, b, 48], [a, 0, 72], [-a, 0, 72]), G, 2.4);
    for (let i = 1; i < 5; i++) { const u = -a + i * 19.2; D.line(F([u, b, 10], [u, b, 48], [u, 0, 72]), C.white, 2.4); }
  }, { still: by(), foot: [98, 74] });
  kind('hive', [-36, -64, 40, 18], (o, t) => {
    D.shade(0, 2, 20, 8); T.spot('bee', 0, -22, 26, 26, o); [[15, 0], [14, -10], [11, -20], [7, -28]].forEach(([w, y]) => D.rr(-w, y - 10, w * 2, 12, 5, C.yellow, 2)); D.circ(0, -4, 4, INK, 0);
    for (let i = 0; i < 5; i++) { const a = t * (1.8 + i * 0.3) + i * 2, x = Math.cos(a) * (20 + i * 3), y = -24 + S(a * 1.7) * 20; D.ell(x, y - 3, 3, 2.4, C.white, 1); D.ell(x, y, 3.6, 2.5, C.yellow, 1.3); }
  }, { live: 1, foot: [28, 28] });
  kind('tank', [-42, -128, 42, 30], () => { for (const [u, v] of [[-18, -18], [18, -18], [-18, 18], [18, 18]]) D.limb(F([u, v, 0], [u, v, 38]), C.bark, 3.4); T.prism(T.ring(29, 12), 36, 84, C.terra); for (const z of [50, 70]) D.line(T.ring(29, 12).filter((p) => p[0] + p[1] > -8).sort((p, q) => p[0] - p[1] - q[0] + q[1]).flatMap((p) => P(...p, z)), INK, 2.6); D.poly([-36, -84, 36, -84, 0, -116], C.sage, 2.4); D.arc(0, -83, 36, 0.2, PI - 0.2, 0, 0); }, { still: by(), foot: [60, 60] });
  kind('solar', [-52, -72, 52, 38], () => { D.shade(0, 6, 40, 16); D.poly(F([-34, 20, 6], [34, 20, 6], [34, -20, 36], [-34, -20, 36]), C.navy, 2.5); for (let i = 1; i < 4; i++) D.line(F([-34 + i * 17, 20, 6], [-34 + i * 17, -20, 36]), C.sky, 1.8); D.line(F([-34, 0, 21], [34, 0, 21]), C.sky, 1.8); }, { still: by(), foot: [70, 44] });
  kind('deckchair', [-32, -48, 36, 22], (o) => { D.shade(2, 4, 26, 9); D.limb([-20, 6, 16, -30], C.tan, 3); D.limb([20, 8, -8, -20], C.tan, 3); D.poly([-15, 0, 13, -30, 23, -24, -2, 7], o.col, 2.2); D.line([-8, 3, 18, -27], C.white, 4); }, { still: by('col'), foot: [34, 26] });
  kind('pool', [-124, -90, 124, 86], (o, t) => {
    T.box(150, 110, 0, 9, C.white, C.sky); T.top(9, () => { for (let i = 0; i < 6; i++) { const x = -58 + ((i * 41) % 104), y = -38 + i * 14 + S(t * 2 + i) * 2; D.line([x, y, x + 7, y - 4, x + 14, y, x + 21, y - 4], C.white, 2.4); } });
    on(-20 + S(t * 0.6) * 20, 4, 9, () => { D.ell(0, 0, 17, 9, C.pink, 2.2); D.ell(0, -1, 8, 4, C.sky, 1.8); T.face(0, -15, 1, 4, t); });
  }, { live: 1, foot: [152, 112] });
  kind('lights', box2, (o, t) => span(o, Math.floor(o.len / 20), (x, y, i) => { const lit = T.ease(S(t * 2 + i * 2.1) * 0.9 + 0.7); D.circ(x, y + 6, 5, T.mix(C.orange, C.yellow, Math.round(lit * 8) / 8), 2); }), { live: 1, foot: (o) => (o.axis === 'u' ? [o.len, 8] : [8, o.len]) });
  kind('pole', [-8, -112, 8, 6], (o) => D.limb([0, 0, 0, -(o.h || 80)], C.white, 3), { still: by('h'), foot: [6, 6] });
})();
