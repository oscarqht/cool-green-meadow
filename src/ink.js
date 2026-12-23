// Shared pen: one flat, solid colour per shape, one even dark outline with rounded corners, plus seeded randomness.
(() => {
  const T = (globalThis.Town = {});
  const INK = (T.INK = '#17110f'); // the one outline colour
  T.EYE = INK;
  T.C = {
    green: '#06a574', dark: '#0a6b4e', sage: '#6cc4a1', lime: '#a5cf45',
    white: '#fbf6ee', stone: '#dcd5d4', grey: '#b3abb2', tan: '#e5a262',
    terra: '#b3533a', orange: '#ee7a3a', brown: '#8f4d2f', bark: '#593425',
    sky: '#54b6de', blue: '#2f83c0', navy: '#285377', yellow: '#f8ca3c',
    pink: '#f2a29b', red: '#dd4632', sand: '#f6d588', cream: '#fff0d2', plum: '#8c62ad',
  };
  T.BLOOM = ['#f0708c', '#f7a7b4', '#fffaf0', '#f8ca3c', '#a983d0', '#ee6a4a', '#f0708c'];
  const memo = new Map();
  T.mix = (a, b, k) => {
    const key = a + b + k;
    if (!memo.has(key)) {
      const ch = (s, i) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
      memo.set(key, '#' + [0, 1, 2].map((i) => Math.round(ch(a, i) * (1 - k) + ch(b, i) * k).toString(16).padStart(2, '0')).join(''));
    }
    return memo.get(key);
  };
  const dark = (T.dark = (c, k = 0.24) => T.mix(c, '#321a2c', k)), light = (T.light = (c, k = 0.3) => T.mix(c, '#fff7de', k));
  T.edge = () => INK;
  // Motion helpers. ease: smooth 0..1. pulse: a soft bump lasting `part` of every `every` seconds.
  const ease = (T.ease = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); });
  T.pulse = (t, every, part) => { const u = (((t / every) % 1) + 1) % 1 / part; return u < 1 ? ease(1 - Math.abs(u * 2 - 1)) : 0; };
  T.rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let v = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v;
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };
  T.pick = (r, list) => list[Math.floor(r() * list.length)];

  let g; const S = Math.sin;
  const LINE = (T.LINE = 1.15), pen = (lw) => (lw >= 1.9 ? LINE : lw >= 1.3 ? LINE * 0.84 : LINE * 0.68) * D.weight; // few weights, so the drawing reads as one hand
  // Append points with every corner rounded; long runs of points become one flowing curve.
  function flow(q, p, close, r) {
    const n = p.length / 2, X = (i) => p[((i + n) % n) * 2], Y = (i) => p[((i + n) % n) * 2 + 1];
    if (!close && n > 3) {
      q.moveTo(X(0), Y(0));
      for (let i = 1; i < n - 2; i++) q.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2);
      q.quadraticCurveTo(X(n - 2), Y(n - 2), X(n - 1), Y(n - 1)); return;
    }
    if (!r || n < 3) { for (let i = 0; i < n; i++) i ? q.lineTo(X(i), Y(i)) : q.moveTo(X(i), Y(i)); if (close) q.closePath(); return; }
    for (let i = 0; i < n; i++) {
      const x = X(i), y = Y(i);
      if (!close && (i === 0 || i === n - 1)) { i ? q.lineTo(x, y) : q.moveTo(x, y); continue; }
      const ax = X(i - 1) - x, ay = Y(i - 1) - y, bx = X(i + 1) - x, by = Y(i + 1) - y, la = Math.hypot(ax, ay) || 1, lb = Math.hypot(bx, by) || 1, k = Math.min(r, la * 0.42, lb * 0.42);
      const sx = x + (ax / la) * k, sy = y + (ay / la) * k;
      i ? q.lineTo(sx, sy) : q.moveTo(sx, sy); q.quadraticCurveTo(x, y, x + (bx / lb) * k, y + (by / lb) * k);
    }
    if (close) q.closePath();
  }
  const D = (T.D = {
    use(ctx) { g = ctx; g.lineJoin = g.lineCap = 'round'; },
    ctx: () => g,
    weight: 1, // hidden objects raise this so they stay readable among fine lines
    tone: '#c39c6d', // solid shadow colour for whatever ground is underneath, set before each thing is drawn
    path() { g.beginPath(); return g; },
    ink(fill, lw = 2.4) {
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (lw) { g.lineWidth = pen(lw); g.strokeStyle = INK; g.stroke(); }
    },
    poly(p, fill, lw, r = 2) { const q = D.path(); flow(q, p, true, lw === 0 ? 0 : r); D.ink(fill, lw); },
    // Any hand-built outline: fn adds to the path it is given.
    shape(fn, fill, lw) { const q = D.path(); fn(q); D.ink(fill, lw); },
    rect(x, y, w, h, fill, lw) { const q = D.path(); lw === 0 ? q.rect(x, y, w, h) : q.roundRect(x, y, w, h, Math.min(2.6, w * 0.3, h * 0.3)); D.ink(fill, lw); },
    rr(x, y, w, h, r, fill, lw) { const q = D.path(); q.roundRect(x, y, w, h, r); D.ink(fill, lw); },
    circ(x, y, r, fill, lw) { const q = D.path(); q.arc(x, y, r, 0, 7); D.ink(fill, lw); },
    ell(x, y, rx, ry, fill, lw, rot = 0) { const q = D.path(); q.ellipse(x, y, rx, ry, rot, 0, 7); D.ink(fill, lw); },
    arc(x, y, r, a, b, fill, lw) { const q = D.path(); q.arc(x, y, r, a, b); D.ink(fill, lw); },
    line(p, col = INK, lw = 2, r = 6) { const q = D.path(); flow(q, p, false, r); g.strokeStyle = col; g.lineWidth = col === INK ? (lw > 3 ? lw * 0.7 : Math.max(0.8, lw * 0.5)) : lw; g.stroke(); },
    // A coloured line with the same fine outline as everything else.
    tube(p, col, w, r = 6) { const q = D.path(); flow(q, p, false, r); for (const [c, d] of [[INK, w + LINE * 2 * D.weight], [col, w]]) { g.strokeStyle = c; g.lineWidth = d; g.stroke(); } },
    limb(p, col, w) { D.tube(p, col, w + 1.4, 40); },
    // Several round forms sharing one unbroken outline: list of [x, y, rx, ry].
    blobs(list, col, lw = 2.4) {
      const each = () => { for (const [x, y, rx, ry] of list) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); lined ? g.stroke() : g.fill(); } };
      let lined = true; if (lw) { g.strokeStyle = INK; g.lineWidth = pen(lw) * 2; each(); } lined = false; g.fillStyle = col; each();
    },
    // Closed curve through the midpoints of p, so there are no corners at all.
    soft(p, fill, lw) {
      const n = p.length, q = D.path();
      q.moveTo((p[0] + p[n - 2]) / 2, (p[1] + p[n - 1]) / 2);
      for (let i = 0; i < n; i += 2) {
        const j = (i + 2) % n;
        q.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[j]) / 2, (p[i + 1] + p[j + 1]) / 2);
      }
      q.closePath(); D.ink(fill, lw);
    },
    // Scalloped foliage or cloud outline.
    puff(x, y, rx, ry, n, fill, lw, turn = 0) {
      const q = D.path();
      for (let i = 0; i <= n; i++) {
        const a = turn + (i / n) * Math.PI * 2, m = a - Math.PI / n;
        const px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry;
        if (i) q.quadraticCurveTo(x + Math.cos(m) * rx * 1.38, y + Math.sin(m) * ry * 1.38, px, py);
        else q.moveTo(px, py);
      }
      q.closePath(); D.ink(fill, lw);
    },
    at(x, y, fn, rot = 0, sx = 1, sy = Math.abs(sx)) {
      g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(sx, sy); fn(); g.restore();
    },
    shade(x, y, rx, ry) { D.ell(x, y, rx, ry, D.tone, 0); },
    // A small five-petalled flower in one solid colour; a contrasting centre would blur into a gradient at this size.
    bloom(x, y, r, col) { D.blobs([0, 1, 2, 3, 4].map((i) => { const a = i * 1.2566 - 1.5708; return [x + Math.cos(a) * r * 0.62, y + S(a) * r * 0.62, r * 0.54, r * 0.54]; }).concat([[x, y, r * 0.4, r * 0.4]]), col, 1.2); },
    text(s, x, y, size, fill, weight = 700) {
      g.font = `${weight} ${size}px ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", system-ui, sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle'; if (fill === T.C.white) { g.lineWidth = 2.4; g.strokeStyle = INK; g.strokeText(s, x, y); }
      g.fillStyle = fill; g.fillText(s, x, y);
    },
    // Cloth pinned along its left edge: a travelling wave that grows toward the free end.
    flag(x, y, w, h, col, t, stripe) {
      const at = (u, dy) => [x + w * u, y + dy + S(t * 4.2 - u * 4.4) * h * 0.3 * u + S(t * 2.3 - u * 3) * h * 0.12 * u], n = 6;
      const edge = (q, dy, back) => { for (let i = 1; i <= n; i++) { const a = back ? 1 - i / n : i / n, m = back ? a + 0.5 / n : a - 0.5 / n; q.quadraticCurveTo(...at(m, dy), ...at(a, dy)); } };
      D.shape((q) => { q.moveTo(...at(0, 0)); edge(q, 0, false); q.lineTo(...at(1, h)); edge(q, h, true); q.closePath(); }, col, 2);
      if (stripe) { const p = []; for (let i = 0; i <= n; i++) p.push(...at(0.04 + (i / n) * 0.92, h / 2)); D.line(p, stripe, h / 4); }
    },
  });
  // Drawable kinds: b = bounds [left, top, right, bottom], c = cacheable still image, d = draw.
  T.K = {};
  // Marks something that makes a sound when tapped: its voice, then an oval around it. Only noticed while a tap is being looked up.
  T.probe = null; T.spot = (...mark) => { if (T.probe) T.probe(...mark); };
  T.kind = (name, b, d, opt = {}) => { T.K[name] = { b, d, ...opt }; };
})();
