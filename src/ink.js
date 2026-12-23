// Shared pen: soft pastel fills, each outlined in a deeper tint of its own colour, plus seeded randomness.
(() => {
  const T = (globalThis.Town = {});
  const INK = (T.INK = '#80594a'); // warm brown, for details; outlines are tinted per shape
  T.EYE = '#4f3931';
  T.C = {
    green: '#96b86c', dark: '#74996a', sage: '#a9c3a0', lime: '#c0d37f',
    white: '#fffaf0', stone: '#ecdfcf', grey: '#c9c2bf', tan: '#e8c496',
    terra: '#e0906d', orange: '#f0aa7c', brown: '#b88d69', bark: '#9a7d6e',
    sky: '#a3d3dc', blue: '#84adc8', navy: '#708daa', yellow: '#f8d782',
    pink: '#f6bdbb', red: '#e88a7c', sand: '#fae7c0', cream: '#fdf1da', plum: '#bb9dc2',
  };
  T.BLOOM = ['#f3a3bb', '#f8c3d0', '#fffaf0', '#f8d782', '#c9b0de', '#f0a09a', '#f3a3bb'];
  const memo = new Map();
  T.mix = (a, b, k) => {
    const key = a + b + k;
    if (!memo.has(key)) {
      const ch = (s, i) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
      memo.set(key, '#' + [0, 1, 2].map((i) => Math.round(ch(a, i) * (1 - k) + ch(b, i) * k).toString(16).padStart(2, '0')).join(''));
    }
    return memo.get(key);
  };
  const dark = (T.dark = (c, k = 0.22) => T.mix(c, '#8f6068', k)), light = (T.light = (c, k = 0.3) => T.mix(c, '#fffdf6', k));
  const tints = new Map();
  const edge = (T.edge = (c) => { let v = tints.get(c); if (!v) tints.set(c, (v = c[0] === '#' ? T.mix(c, '#74463a', 0.5) : INK)); return v; });
  T.rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let v = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v;
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };
  T.pick = (r, list) => list[Math.floor(r() * list.length)];

  let g; const S = Math.sin;
  const D = (T.D = {
    use(ctx) { g = ctx; g.lineJoin = g.lineCap = 'round'; },
    ctx: () => g,
    rich: false, // gentle top-to-bottom shading, on for art that is drawn once and kept
    ink(fill, lw = 2.4, y0 = 0, y1 = 0) {
      if (fill) {
        if (D.rich && y1 - y0 > 9 && fill[0] === '#') {
          const s = g.createLinearGradient(0, y0, 0, y1); s.addColorStop(0, light(fill, 0.26)); s.addColorStop(0.55, fill); s.addColorStop(1, dark(fill, 0.13)); g.fillStyle = s;
        } else g.fillStyle = fill;
        g.fill();
      }
      if (lw) { g.lineWidth = Math.max(0.9, lw * 0.64); g.strokeStyle = fill ? edge(fill) : INK; g.stroke(); }
    },
    shadeFill(p, fill, lw) { let a = 1e9, b = -1e9; if (D.rich) for (let i = 1; i < p.length; i += 2) { a = Math.min(a, p[i]); b = Math.max(b, p[i]); } D.ink(fill, lw, a, b); },
    trace(p, close) {
      g.beginPath();
      for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      if (close) g.closePath();
    },
    poly(p, fill, lw) { D.trace(p, true); D.shadeFill(p, fill, lw); },
    rect(x, y, w, h, fill, lw) { g.beginPath(); g.rect(x, y, w, h); D.ink(fill, lw, y, y + h); },
    rr(x, y, w, h, r, fill, lw) { g.beginPath(); g.roundRect(x, y, w, h, r); D.ink(fill, lw, y, y + h); },
    circ(x, y, r, fill, lw) { g.beginPath(); g.arc(x, y, r, 0, 7); D.ink(fill, lw, y - r, y + r); },
    ell(x, y, rx, ry, fill, lw, rot = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); D.ink(fill, lw, y - ry, y + ry); },
    arc(x, y, r, a, b, fill, lw) { g.beginPath(); g.arc(x, y, r, a, b); D.ink(fill, lw); },
    line(p, col = INK, lw = 2) { D.trace(p); g.strokeStyle = col; g.lineWidth = col === INK ? lw * 0.8 : lw; g.stroke(); },
    limb(p, col, w) { D.line(p, edge(col), w + 2.7); D.line(p, col, w + 0.7); },
    // Closed curve through the midpoints of p, so corners become soft.
    soft(p, fill, lw) {
      const n = p.length;
      g.beginPath();
      g.moveTo((p[0] + p[n - 2]) / 2, (p[1] + p[n - 1]) / 2);
      for (let i = 0; i < n; i += 2) {
        const j = (i + 2) % n;
        g.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[j]) / 2, (p[i + 1] + p[j + 1]) / 2);
      }
      D.shadeFill(p, fill, lw);
    },
    // Scalloped foliage or cloud outline.
    puff(x, y, rx, ry, n, fill, lw, turn = 0) {
      g.beginPath();
      for (let i = 0; i <= n; i++) {
        const a = turn + (i / n) * Math.PI * 2, m = a - Math.PI / n;
        const px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry;
        if (i) g.quadraticCurveTo(x + Math.cos(m) * rx * 1.38, y + Math.sin(m) * ry * 1.38, px, py);
        else g.moveTo(px, py);
      }
      D.ink(fill, lw, y - ry, y + ry);
    },
    at(x, y, fn, rot = 0, sx = 1, sy = Math.abs(sx)) {
      g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(sx, sy); fn(); g.restore();
    },
    shade(x, y, rx, ry) { D.ell(x, y, rx, ry, 'rgba(122,84,104,.2)', 0); },
    // A small open flower.
    bloom(x, y, r, col) { D.circ(x, y, r, col, 1.4); D.circ(x, y, r * 0.36, col === '#f8d782' ? '#e8a765' : '#fbe3a0', 0); },
    // Loose leaves scattered over an ellipse.
    leaves(x, y, rx, ry, n, col, r) {
      const tones = [light(col, 0.42), light(col, 0.22), dark(col, 0.16), dark(col, 0.28)];
      for (let i = 0; i < n; i++) { const a = r() * 6.283, q = Math.sqrt(r()), dy = S(a) * q; D.ell(x + Math.cos(a) * q * rx, y + dy * ry, 4, 2.3, tones[dy < 0 ? (i % 3) : 1 + (i % 3)], 0, r() * 3); }
    },
    text(s, x, y, size, fill, weight = 700) {
      g.font = `${weight} ${size}px "Iowan Old Style", Palatino, Georgia, serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle'; if (fill === T.C.white) { g.lineWidth = 2.4; g.strokeStyle = INK; g.strokeText(s, x, y); }
      g.fillStyle = fill; g.fillText(s, x, y);
    },
    // Cloth pinned along its left edge.
    flag(x, y, w, h, col, t, stripe) {
      const top = [], bot = [];
      for (let i = 0; i <= 5; i++) {
        const u = i / 5, d = Math.sin(t * 5 - u * 5) * 4 * u;
        top.push(x + w * u, y + d); bot.unshift(x + w * u, y + h + d);
      }
      const rev = [];
      for (let i = 0; i < bot.length; i += 2) rev.push(bot[i], bot[i + 1]);
      D.poly(top.concat(rev), col, 2);
      if (stripe) D.line(top.map((v, i) => (i % 2 ? v + h / 2 : v)), stripe, h / 4);
    },
  });
  // Drawable kinds: b = bounds [left, top, right, bottom], c = cacheable still image, d = draw.
  T.K = {};
  T.kind = (name, b, d, opt = {}) => { T.K[name] = { b, d, ...opt }; };
})();
