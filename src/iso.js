// Isometric helpers and buildings. u runs down-right, v runs down-left, z is up.
(() => {
  const T = globalThis.Town, { D, C, INK, kind, pick } = T, S = Math.sin;
  const A = (T.A = 0.82), B = (T.B = 0.574);
  const P = (T.P = (u, v, z = 0) => [(u - v) * A, (u + v) * B - z]);
  const F = (T.F = (...pts) => pts.flatMap((p) => P(...p)));

  const { dark, light } = T;

  // Convex prism: far sides first, then near sides, then the lid.
  T.prism = (pts, z0, z1, col, top, { taper = 1, lw = 2.2 } = {}) => {
    const sides = pts.map((a, i) => {
      const b = pts[(i + 1) % pts.length], [mx, my] = P((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      return { a, b, mx, my };
    }).filter((s) => s.my > -1).sort((p, q) => p.my - q.my);
    for (const { a, b, mx } of sides) {
      D.poly(F([a[0] * taper, a[1] * taper, z0], [b[0] * taper, b[1] * taper, z0], [b[0], b[1], z1], [a[0], a[1], z1]), mx < 0 ? col : dark(col), lw);
    }
    D.poly(pts.flatMap((p) => P(p[0], p[1], z1)), top || light(col), lw);
  };
  const quad = (T.quad = (w, d, u = 0, v = 0) => [[u - w / 2, v - d / 2], [u + w / 2, v - d / 2], [u + w / 2, v + d / 2], [u - w / 2, v + d / 2]]);
  T.ring = (r, n = 14) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * 6.2832) * r, Math.sin((i / n) * 6.2832) * r]);
  T.box = (w, d, z0, z1, col, top, u = 0, v = 0) => {
    const [x, y] = P(u, v);
    D.at(x, y, () => T.prism(quad(w, d), z0, z1, col, top));
  };

  // Draw in the plane of a wall (x along the wall, negative y is up) or a roof.
  const plane = (m, fn) => { const g = D.ctx(); g.save(); g.transform(...m); fn(); g.restore(); };
  T.left = (w, d, fn) => plane([A, B, 0, 1, (-w - d) / 2 * A, (d - w) / 2 * B], fn);
  T.right = (w, d, fn) => plane([A, -B, 0, 1, (w - d) / 2 * A, (w + d) / 2 * B], fn);
  T.top = (z, fn) => plane([A, B, -A, B, 0, -z], fn);

  // Hanging signs carry pictures, never words.
  const SIGNS = [
    () => T.fish(1, 0, 0.62, C.blue),
    () => { D.ell(0, 0, 11, 5, C.tan, 1.6, -0.15); for (const x of [-4, 0, 4]) D.line([x - 1, -3, x + 1, 1], C.brown, 1.3); },
    () => { D.circ(0, 1, 6, C.red, 1.6); D.line([0, -5, 1, -8], INK, 1.4); D.ell(4, -7, 3, 1.6, C.green, 1, -0.5); },
    () => { D.line([0, 1, 0, 8], C.dark, 1.8); D.soft([-5, -7, -2, -4, 0, -8, 2, -4, 5, -7, 4, 3, -4, 3], '#f3a3bb', 1.5); },
    () => { D.rr(-6, -3, 11, 9, 2, C.sky, 1.5); D.arc(6, 1, 3, -1.4, 1.4, 0, 1.6); D.line([-3, -6, -2, -8], C.grey, 1.4); D.line([1, -6, 2, -8], C.grey, 1.4); },
    () => { D.poly([-9, -5, 0, -3, 9, -5, 9, 5, 0, 7, -9, 5], C.white, 1.5); D.line([0, -3, 0, 7], INK, 1.3); },
    () => { D.poly([-6, -2, 6, -2, 0, 8], C.tan, 1.5); D.circ(0, -4, 5, C.pink, 1.5); },
  ];
  // Climbing plant: leaves up the wall, then blossom.
  function vine(x, h, reach, r) {
    const spots = [], col = pick(r, ['#a3be78', '#96b77a', '#b0c67c']), petal = pick(r, ['#f3a3bb', '#f3a3bb', '#c9b0de', '#fffaf0', '#f0a09a']);
    for (let y = 0; y < h; y += 5) spots.push([x + S(y * 0.07 + x) * 5, -y]);
    for (let i = 0; i < Math.abs(reach); i += 5) spots.push([x + Math.sign(reach) * i, -h + S(i * 0.1) * 5]);
    D.line(spots.flat(), C.brown, 1.8);
    for (const [a, b] of spots) for (let i = 0; i < 3; i++) D.ell(a + (r() - 0.5) * 19, b + (r() - 0.5) * 9, 4.4, 2.8, [col, light(col, 0.3), dark(col, 0.2)][i], i ? 0 : 1.2, r() * 3);
    for (const [a, b] of spots) if (r() < 0.8) D.bloom(a + (r() - 0.5) * 18, b + (r() - 0.5) * 9, 2.2 + r() * 1.6, r() < 0.25 ? light(petal, 0.5) : petal);
  }
  function pot(x, r) {
    for (let i = 0; i < 9; i++) D.ell(x + (r() - 0.5) * 20, -15 - r() * 11, 4.6, 3, [C.green, C.lime, C.dark][i % 3], i % 3 ? 0 : 1.1, r() * 3);
    const c = pick(r, T.BLOOM); for (let i = 0; i < 7; i++) D.bloom(x + (r() - 0.5) * 19, -16 - r() * 12, 3, c);
    D.poly([x - 8, -12, x + 8, -12, x + 6, 1, x - 6, 1], C.terra, 1.8); D.rr(x - 9, -14, 18, 5, 2, light(C.terra, 0.2), 1.5);
  }
  const stripes = (x, y, w, h, a, b, n) => {
    for (let i = 0; i < n; i++) {
      const s = w / n;
      D.poly([x + i * s, y, x + (i + 1) * s, y, x + (i + 1) * s, y + h, x + (i + 0.5) * s, y + h + 5, x + i * s, y + h], i % 2 ? a : b, 1.6);
    }
  };
  function pane(x, y, o, r) {
    const glass = r() < 0.2 ? '#fbe3a0' : pick(r, ['#a9cfdb', '#94bdd0', '#bfdfe2']), arch = r() < 0.6 ? 10 : 3;
    D.rr(x - 13, y - 34, 26, 36, [arch + 3, arch + 3, 2, 2], light(o.col, 0.55), 1.3);
    D.rr(x - 10, y - 31, 20, 31, [arch, arch, 1, 1], glass, 1.7);
    if (r() < 0.5) { const c = pick(r, ['#fffaf0', '#fbdcdc', '#fdf1da']); D.soft([x - 9, y - 28, x - 1, y - 28, x - 4, y - 14, x - 9, y - 4], c, 1); D.soft([x + 9, y - 28, x + 1, y - 28, x + 4, y - 14, x + 9, y - 4], c, 1); }
    D.line([x, y - 30, x, y - 1], C.white, 1.8); D.line([x - 9, y - 16, x + 9, y - 16], C.white, 1.8);
    for (const q of [x - 22, x + 13]) { D.rr(q, y - 31, 9, 31, 1.5, o.trim, 1.5); for (let i = 0; i < 5; i++) D.line([q + 2, y - 26 + i * 5.4, q + 7, y - 26 + i * 5.4], dark(o.trim, 0.3), 1); }
    D.rr(x - 14, y, 28, 4, 1.5, C.white, 1.3);
    if (r() < 0.6) {
      const c = pick(r, T.BLOOM);
      for (let i = 0; i < 9; i++) D.ell(x - 13 + i * 3.3, y - 4 - r() * 5, 3.6, 2.6, i % 2 ? C.green : C.lime, i % 3 ? 0 : 1, r() * 3);
      for (let i = 0; i < 8; i++) D.bloom(x - 13 + i * 3.8, y - 5 - r() * 6, 2.7, r() < 0.25 ? C.white : c);
      D.rr(x - 15, y - 2, 30, 8, 2, C.terra, 1.6);
    }
  }
  function wall(len, o, r, shop) {
    const n = Math.max(1, Math.floor((len - 14) / 48)), gap = len / n;
    D.rect(0, -8, len, 8, dark(o.col, 0.22), 1.2); for (let x = 12; x < len; x += 15) D.line([x, -7, x, -1], dark(o.col, 0.4), 1);
    for (let i = 0; i < 9; i++) { const x = 5 + r() * (len - 20), y = -16 - r() * (o.h - 24); D.rr(x, y, 9, 5, 2, i % 2 ? dark(o.col, 0.1) : light(o.col, 0.4), 0); }
    if (shop) {
      D.rr(10, -43, len - 54, 33, 4, '#bfdfe2', 1.8);
      for (let i = 0; i < (len - 60) / 13; i++) {
        const c = pick(r, [C.red, C.yellow, C.lime, C.orange, C.pink, C.white]);
        if (i % 2) D.circ(18 + i * 13, -16, 6, c, 1.4); else D.rr(12 + i * 13, -27, 9, 16, 2, c, 1.4);
      }
      D.line([12, -30, len - 46, -30], C.white, 1.8);
      D.rr(len - 36, -44, 24, 44, [11, 11, 0, 0], o.trim, 1.8); D.rr(len - 31, -37, 14, 16, [7, 7, 1, 1], '#cfe6e6', 1.2); D.circ(len - 16, -18, 1.8, C.yellow, 1);
      stripes(5, -58, len - 10, 13, o.awn, C.white, Math.floor(len / 14));
      if (o.h > 100) { D.rr(len / 2 - 19, -87, 38, 25, 6, C.cream, 2); D.at(len / 2, -75, pick(r, SIGNS)); }
    } else {
      const door = Math.floor(r() * n);
      for (let i = 0; i < n; i++) {
        const x = gap * (i + 0.5);
        if (i === door) { D.rr(x - 17, -50, 34, 50, [16, 16, 0, 0], light(o.col, 0.5), 1.5); D.rr(x - 13, -45, 26, 45, [13, 13, 0, 0], o.trim, 2); D.line([x, -44, x, -3], dark(o.trim, 0.35), 1.3); D.circ(x + 4, -20, 1.8, C.yellow, 1); D.rr(x - 18, -4, 36, 5, 2, C.stone, 1.4); if (r() < 0.7) pot(x + (r() < 0.5 ? -24 : 24), r); }
        else pane(x, -16, o, r);
      }
    }
    for (let y = shop && o.h > 100 ? 98 : 72; y + 34 < o.h; y += 52) for (let i = 0; i < n; i++) pane(gap * (i + 0.5), -y, o, r);
    if (r() < 0.5) { const side = r() < 0.5; vine(side ? 7 : len - 7, o.h * (0.5 + r() * 0.42), (side ? 1 : -1) * (12 + r() * len * 0.4), r); }
  }
  const rise = (o) => (o.roof === 'flat' ? 0 : (o.turn ? o.w : o.d) * 0.42);
  kind('house', (o) => { const x = (o.w + o.d) / 2 * A + 22, y = (o.w + o.d) / 2 * B; return [-x, -y - o.h - rise(o) - 34, x, y + 24]; }, (o) => {
    const { w, d, h } = o, r = T.rng(o.seed), R = rise(o), e = 9, a = w / 2, b = d / 2;
    D.poly(F([-a, b + 14, 0], [a + 14, b + 14, 0], [a + 14, -b, 0], [a, -b, 0], [a, b, 0], [-a, b, 0]), 'rgba(122,84,104,.2)', 0);
    T.prism(quad(w, d), 0, h, o.col, o.rc);
    T.left(w, d, () => wall(w, o, r, o.shop & 1));
    T.right(w, d, () => { wall(d, o, r, o.shop & 2); D.rect(0, -h, d, h, 'rgba(150,92,110,.12)', 0); });
    if (o.roof === 'flat') {
      D.poly(quad(w, d).flatMap((p) => P(...p, h)), C.white, 2.4);
      D.poly(quad(w - 18, d - 18).flatMap((p) => P(...p, h)), o.rc, 2);
      const tick = dark(o.rc, 0.16);
      T.top(h, () => { for (let i = 1; i < 5; i++) { D.line([-a + 12, -b + (i * d) / 5, a - 12, -b + (i * d) / 5], tick, 1.3); D.line([-a + (i * w) / 5, -b + 12, -a + (i * w) / 5, b - 12], tick, 1.3); } });
      return;
    }
    const lo = h - 5, hi = h + R;
    const slope = (p, q, s, t, col) => { // p,q along the eave; s,t along the ridge
      D.poly(F(p, q, t, s), col, 2.4);
      const mid = (m, n, k) => m.map((v, i) => v + (n[i] - v) * k), rows = 8, cols = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 11), g = D.ctx();
      const tile = (i, j) => P(...mid(mid(p, s, i / rows), mid(q, t, i / rows), j / cols));
      for (let i = 0; i < 26; i++) { const a = Math.floor(r() * (rows - 1)), c = Math.floor(r() * (cols - 1)); D.poly([...tile(a, c), ...tile(a, c + 1), ...tile(a + 1, c + 1), ...tile(a + 1, c)], i % 2 ? light(col, 0.22) : dark(col, 0.13), 0); }
      g.beginPath(); for (let i = 1; i < rows; i++) for (let j = 0; j < cols; j++) { const a = tile(i, j), b = tile(i, j + 1); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 6, ...b); }
      g.strokeStyle = dark(col, 0.46); g.lineWidth = 1.2; g.stroke();
      g.beginPath(); for (let j = 1; j < cols; j++) { g.moveTo(...tile(0, j)); g.lineTo(...tile(rows, j)); } g.strokeStyle = dark(col, 0.2); g.lineWidth = 0.9; g.stroke();
    };
    if (o.roof === 'hip') {
      const top = [0, 0, hi];
      slope([-a - e, b + e, lo], [a + e, b + e, lo], top, top, o.rc);
      slope([a + e, b + e, lo], [a + e, -b - e, lo], top, top, dark(o.rc, 0.16));
      D.circ(...P(0, 0, hi + 5), 5, C.yellow, 2);
    } else if (o.turn) {
      D.poly(F([-a, b, h], [a, b, h], [0, b, hi]), o.col, 2.2); D.circ(...P(0, b, h + R * 0.4), 8, C.navy, 2);
      slope([a + e, b + e, lo], [a + e, -b - e, lo], [0, b + e, hi], [0, -b - e, hi], dark(o.rc, 0.12));
      const edge = F([-a - e, b + e, lo], [0, b + e, hi], [a + e, b + e, lo]); D.line(edge, INK, 8); D.line(edge, C.white, 4);
    } else {
      D.poly(F([a, b, h], [a, -b, h], [a, 0, hi]), dark(o.col), 2.2); D.circ(...P(a, 0, h + R * 0.4), 8, C.navy, 2);
      slope([-a - e, b + e, lo], [a + e, b + e, lo], [-a - e, 0, hi], [a + e, 0, hi], o.rc);
      const edge = F([a + e, b + e, lo], [a + e, 0, hi], [a + e, -b - e, lo]); D.line(edge, INK, 8); D.line(edge, C.white, 4);
    }
    if (o.chim) D.at(...P(o.turn ? 0 : -w * 0.2, o.turn ? -d * 0.2 : 0), () => { T.prism(quad(18, 18), hi - 14, hi + 20, C.orange, C.bark); T.prism(quad(24, 24), hi + 16, hi + 22, C.stone, C.bark); });
  }, { still: (o) => 'house' + o.seed });
  T.chimneyTop = (o) => P(o.turn ? 0 : -o.w * 0.2, o.turn ? -o.d * 0.2 : 0, o.h + rise(o) + 24);
})();
