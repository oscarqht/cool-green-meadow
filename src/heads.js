// Townsfolk as heads only: they hop, wobble and do their jobs with their mouths, foreheads and hats.
// Add ?bodies to the address to see the older full figures instead.
(() => {
  const T = globalThis.Town, { D, C, INK, ease, pulse, kind } = T, S = Math.sin, PI = Math.PI, TAU = PI * 2;
  T.heads = !/[?&]bodies\b/.test(globalThis.location ? globalThis.location.search : '');
  if (!T.heads) return;
  const SIZE = 0.85, K = 1.6, HOP = 30, MX = 8, MY = -7; // overall size with props, head scale, ground covered per hop, where the mouth is

  // One hop: crouch, fly, land. sq is squash (positive is flatter), k runs 0-1-0 while airborne.
  const hop = (t, every, h) => {
    const u = ((t / every) % 1 + 1) % 1;
    if (u < 0.22) return { up: 0, sq: S((u / 0.22) * PI) * 0.14, k: 0 };
    if (u < 0.74) { const k = (u - 0.22) / 0.52; return { up: 4 * k * (1 - k) * h, sq: -S(k * PI) * 0.09, k: S(k * PI) }; }
    return { up: 0, sq: S(((u - 0.74) / 0.26) * PI) * 0.16, k: 0 };
  };
  const curve = (pts, col, w) => D.tube(pts, col, w, 40);
  const idle = (t) => ({ tilt: S(t * 1.5) * 0.09, sq: S(t * 3 + 0.6) * 0.018 });
  const note = (x, y, col) => { D.line([x + 3.4, y, x + 3.4, y - 12, x + 9, y - 9], INK, 2.6); D.ell(x, y, 3.8, 3, col, 1.5, -0.3); };
  const notes = (t, x, y, col) => { for (let i = 0; i < 2; i++) { const u = (t * 0.45 + i / 2) % 1, s = Math.min(1, u * 5, (1 - u) * 5); D.at(x + S(u * 7 + i * 2) * 5 + u * 8, y - u * 34, () => note(0, 0, col), 0, s); } };

  // Each action moves the head: up lift, sq squash, tilt wobble about the chin, dx slide, sway hair drag.
  // back is drawn behind the head, held turns with the head, prop stays on the ground in front.
  const A = {
    stand: idle,
    walk(t, o) {
      // Hops cover the same ground the walker does, so nobody slides; the head rocks to a new side each time.
      const c = o.speed ? (t * o.speed) / (HOP * (o.size || 1)) : t * 1.1, a = Math.abs(S(c * PI)), land = (1 - a) ** 3;
      return { up: a * 9, sq: land * 0.13 - a * 0.04, tilt: Math.cos(c * PI) * 0.15 + 0.05, sway: S(c * TAU - 0.9) * 2 - 1 };
    },
    wave(t) {
      const on = ease(Math.min(1, S(t * 0.9) * 2 + 1.4)), k = S(t * 6.2) * on;
      return { tilt: k * 0.2 + (1 - on) * S(t * 1.5) * 0.08, up: Math.abs(k) * 4, sway: -k * 3, back() { if (on > 0.4) for (const s of [-1, 1]) for (const r of [27, 33]) D.arc(0, -24, r, s > 0 ? -0.5 : PI - 0.2, s > 0 ? 0.2 : PI + 0.5, 0, 2.2); } };
    },
    cheer(t) { const j = hop(t, 0.95, 20); return { ...j, tilt: S(t * 3.3) * 0.12, sway: j.k * 2 }; },
    dance(t) { const b = S(t * 4.4); return { tilt: b * 0.27, dx: b * 5, up: Math.abs(Math.cos(t * 4.4)) * 7, sq: 0.05 - Math.abs(Math.cos(t * 4.4)) * 0.1, sway: -S(t * 4.4 - 0.7) * 5, back() { notes(t, 20, -26, C.pink); } }; },
    sweep(t) {
      const k = S(t * 3.2), l = S(t * 3.2 - 0.5);
      return { tilt: k * 0.13, dx: k * 3, sway: -l * 3, prop() { const x = 31 + k * 9; curve([MX + k * 4, MY, x, 3], C.tan, 3.4); D.soft([x - 6, -1, x + 5, -3, x + 12 + l * 3, 11, x + 1, 13, x - 11 + l * 3, 11], C.yellow, 2.1); D.line([x - 2, 5, x - 3 + l * 2, 10], INK, 1.5); D.line([x + 4, 4, x + 5 + l * 2, 10], INK, 1.5); } };
    },
    fish(t) {
      const k = S(t * 1.4) * 3, tug = pulse(t, 5.3, 0.22) * 9, y = -46 + k + tug;
      return { tilt: -0.06 + tug * 0.022 + S(t * 1.4) * 0.03, sq: tug * 0.006, prop() { curve([MX, MY, 34, -36 + k * 0.3, 50, y], C.brown, 3); D.line([50, y, 55, 20], INK, 1.2); D.circ(55, 22 + k + tug * 0.6, 4.6, C.red, 1.9); } };
    },
    guitar(t) {
      const b = S(t * 4.5);
      return { tilt: b * 0.14, up: Math.abs(b) * 3, prop() { D.at(29, 5, () => { D.limb([0, -14, 0, -43], C.brown, 3); D.rr(-3.4, -50, 7, 9, 2, C.bark, 1.8); D.blobs([[0, -16, 7.6, 7], [0, -4, 11, 9.6]], C.orange, 2.4); D.circ(0, -11, 3.2, INK, 0); D.line([-1, -40, -1, -2], C.cream, 1); }, 0.16 + b * 0.05); notes(t, 40, -30, C.sky); } };
    },
    accordion(t) {
      const w = 14 + S(t * 3) * 7;
      return { tilt: S(t * 1.5) * 0.13, sq: S(t * 3) * 0.03, prop() { D.rr(-w, 0, w * 2, 16, 3, C.red, 2.1); for (let i = -2; i < 3; i++) D.line([i * w * 0.34, 2.6, i * w * 0.34, 13.4], INK, 1.6); for (const x of [-w - 5, w - 4]) D.rr(x, -1.4, 9, 19, 3, C.white, 2.1); notes(t, 27, -22, C.yellow); } };
    },
    trumpet: (t) => ({ tilt: -0.12 + S(t * 3.4) * 0.12, sq: S(t * 6.8) * 0.03, held() { const b = 1 + pulse(t, 0.92, 0.5) * 0.2; D.limb([MX, MY, 25, MY - 4], C.yellow, 3); D.rr(13, MY - 1, 9, 6, 2.6, C.yellow, 1.7); D.at(24, MY - 4, () => D.soft([-3, -4, 3, -5, 13, -12, 15, 0, 13, 12, 3, 5, -3, 4], C.yellow, 2.1), -0.12, b); }, prop() { notes(t, 42, -24, C.red); } }),
    drum(t) { // Bouncing on the drum is the drumming.
      const a = Math.abs(S(t * 4.6)), d = (1 - a) ** 4;
      return { up: 15 + a * 13 - d * 2, sq: d * 0.14 - a * 0.04, tilt: S(t * 2.3) * 0.12, shade: 1, back() { D.rr(-19, -14 + d * 2, 38, 19 - d * 2, 6, C.red, 2.1); for (let i = -2; i < 2; i++) D.line([i * 9 + 1, -10, i * 9 + 8, 2], C.yellow, 2.2); D.ell(0, -14 + d * 2, 19, 6, C.white, 2.1); } };
    },
    juggle(t) {
      const c = t * 0.95;
      return { tilt: S(c * TAU) * 0.14, dx: S(c * TAU) * 4, sq: Math.max(0, Math.cos(c * TAU * 2)) * 0.05, back() { for (let i = 0; i < 3; i++) { const u = (c * 0.5 + i / 3) % 1, right = u < 0.5, v = (right ? u : u - 0.5) * 2; D.circ((right ? -1 : 1) * (22 - 44 * v), -40 - 4 * v * (1 - v) * 44, 6.2, [C.red, C.yellow, C.sky][i], 2.1); } } };
    },
    carry(t, o) { const w = A.walk(t, o); return { ...w, tilt: w.tilt * 0.5, bare: 1, held() { const b = w.sq * 10; D.circ(-9, -62 + b, 6.4, C.red, 1.9); D.circ(10, -62 + b, 6.4, C.yellow, 1.9); D.circ(1, -65 + b * 1.4, 7, C.lime, 1.9); D.rr(-20, -60, 40, 18, 4, C.tan, 2.4); D.line([-19, -51, 19, -51], INK, 1.6); } }; },
    read(t) {
      const turn = pulse(t, 5, 0.16), k = S(t * 1.3);
      return { tilt: 0.05 + k * 0.05, sq: 0.02, dx: k * 1.5, prop() { D.at(3, 34, () => { D.soft([-19, -37, -9, -35, 0, -33, 0, -33, 0, -17, 0, -17, -9, -20, -20, -21], C.white, 2.1); D.soft([19, -37, 9, -35, 0, -33, 0, -33, 0, -17, 0, -17, 9, -20, 20, -21], C.white, 2.1); for (const y of [-30, -25.4]) { D.line([-14, y - 1, -5, y + 1], C.grey, 1.8); D.line([5, y + 1, 14, y - 1], C.grey, 1.8); } if (turn) D.soft([0, -33, 0, -33, 17 - turn * 17, -38 - turn * 8, 17 - turn * 17, -21 - turn * 8, 0, -17, 0, -17], C.cream, 1.6); }); } };
    },
    photo(t) {
      const f = pulse(t + 0.2, 3.6, 0.08), d = pulse(t, 3.6, 0.3);
      return { tilt: 0.06 + S(t * 1.9) * 0.08 + d * 0.05, sq: d * 0.05, prop() { for (const x of [21, 31, 41]) D.limb([31, -14, x, 6 - Math.abs(x - 31) * 0.2], C.bark, 1.4); D.rr(20, -29, 20, 15, 3.6, C.navy, 2.1); D.rr(25, -33, 8, 5, 2, C.navy, 1.7); D.rr(39, -26, 7, 9, 2.4, C.sky, 2); if (f) D.puff(47, -31, 13 * f, 13 * f, 8, C.white, 1.6); } };
    },
    paint(t) {
      const x = S(t * 2.6) * 6, y = S(t * 1.7) * 6;
      return { tilt: 0.05 + S(t * 1.7) * 0.07, dx: x * 0.4, back() { D.limb([34, 5, 43, -47], C.brown, 2); D.limb([56, 5, 45, -47], C.brown, 2); D.rr(29, -48, 34, 34, 3, C.white, 2.4); D.soft([31, -31, 40, -36, 49, -29, 61, -34, 61, -16, 31, -16], C.green, 0); D.circ(52, -40, 4, C.yellow, 0); }, prop() { const bx = 36 + x, by = -26 + y; curve([MX + x * 0.4, MY, bx, by], C.tan, 2.6); D.ell(bx + 1, by - 0.6, 3.6, 2.6, C.red, 1.5, -0.7); } };
    },
    hammer(t) {
      // Slow lift, quick strike, small rebound.
      const u = (t * 1.15) % 1, k = u < 0.62 ? ease(u / 0.62) : u < 0.78 ? 1 - ease((u - 0.62) / 0.16) : S(((u - 0.78) / 0.22) * PI) * 0.12;
      return { tilt: 0.14 - k * 0.42, sq: (1 - k) * 0.05, back() { D.rr(22, 0, 32, 8, 2, C.tan, 2.1); D.line([42, 0, 42, -5 - k * 2], INK, 3.4); }, held() { D.limb([MX, MY, 40, MY - 6], C.tan, 3); D.rr(35, MY - 17, 10, 18, 3, C.grey, 2.1); } };
    },
    water(t) {
      const l = S(t * 1.2) * 0.07;
      return { tilt: 0.1 + l, held() { D.at(24, MY + 1, () => { D.limb([6, 2, 17, -8], C.sage, 2.4); D.rr(-8, -8, 17, 15, 4, C.sage, 2.1); D.arc(-9, -1, 6, PI * 0.5, PI * 1.5, 0, 2.4); }); }, prop() { for (let i = 0; i < 6; i++) { const u = (t * 1.3 + i / 6) % 1; D.ell(45 + u * 9, -11 + u * u * 24, 2.2 * (1 - u * 0.4), 3.4 * (1 - u * 0.4), C.sky, 0); } } };
    },
    icecream(t) { const l = pulse(t, 2.6, 0.55); return { tilt: S(t * 1.5) * 0.06 + l * 0.12, sq: l * 0.03, prop() { D.at(26 - l * 3, 6, () => { D.poly([-6.4, -14, 6.4, -14, 0, 3], C.tan, 2); D.line([-3.6, -9, 2.6, -5], INK, 1.3); D.circ(0, -19, 8, C.pink, 2.1); D.circ(1, -28, 5.8, C.cream, 1.9); }, -0.24); } }; },
    balloons(t) { // Light enough to float a little.
      const up = 7 + S(t * 1.1) * 5;
      return { up, tilt: S(t * 1.1 - 0.5) * 0.12, back() { [[-20, -90, C.red], [2, -106, C.yellow], [24, -92, C.sky], [12, -80, C.pink]].forEach(([x, y, col], i) => { const k = S(t * 1.1 + i * 0.6) * 5, q = S(t * 1.7 + i * 1.3) * 2 - up; D.line([0, -40 - up, (x + k) * 0.35, y * 0.5 - 20 - up, x + k, y + 13 + q], INK, 1.3, 40); D.at(x + k, y + q, () => { D.ell(0, 0, 11, 13, col, 2.4); D.line([-5, -4, -3, -8], C.white, 2.4); }, k * 0.03); }); } };
    },
    binoc: (t) => ({ tilt: S(t * 0.7) * 0.15, held() { D.rr(-3, -26, 24, 9, 3.6, C.navy, 2); D.rr(5, -20, 20, 10, 3.6, C.navy, 2); D.rr(19, -27, 5, 11, 2, C.grey, 1.7); D.rr(23, -21, 5, 12, 2, C.grey, 1.7); } }),
    bubbles: (t) => ({ tilt: S(t * 1.2) * 0.08, sq: S(t * 2.4) * 0.025, held() { D.line([MX, MY, 21, MY - 6], INK, 3.4); D.circ(24, MY - 8, 4.4, 0, 2.2); }, prop() { for (let i = 0; i < 6; i++) { const u = (t * 0.22 + i / 6) % 1, r = (3 + ((i * 5) % 6)) * Math.min(1, u * 5) * (u > 0.93 ? (1 - u) / 0.07 : 1); D.circ(26 + u * 42 + S(t * 1.6 + i) * 5, -17 - ease(u) * 44, r, '#d6f3ff', 1.4); } } }),
    hoop(t) {
      const ring = (a, b) => D.at(S(t * 5) * 4, -10 + Math.cos(t * 5) * 1.5, () => { const g = D.ctx(); g.beginPath(); g.ellipse(0, 0, 29, 8, S(t * 5 + 1) * 0.1, a, b); for (const [c, w] of [[INK, 4 + T.LINE * 2], [C.yellow, 4]]) { g.strokeStyle = c; g.lineWidth = w; g.stroke(); } });
      return { tilt: S(t * 5) * 0.12, dx: -S(t * 5) * 3, sway: S(t * 5 - 0.8) * 3, back() { ring(PI, TAU); }, prop() { ring(0, PI); } };
    },
    yoga: (t) => ({ up: 11 + S(t * 0.9) * 4, tilt: S(t * 0.45) * 0.06, calm: 1, back() { D.ell(0, 3, 27, 8, C.plum, 2.1); D.ell(0, 3, 17, 4.4, D.tone, 0); } }), // floating over the mat, eyes shut
    phone: (t) => ({ tilt: 0.1 + S(t * 1.1) * 0.08, held() { D.rr(16, -29, 8, 24, 3, C.navy, 1.9); }, back() { const u = pulse(t, 3.1, 0.5); if (u) for (const r of [6, 11]) D.arc(24, -30, r * u, -1.2, 0.3, 0, 2); } }),
    spear: (t) => { const j = hop(t, 1.7, 7); return { ...j, tilt: 0.05 + S(t * 1.8) * 0.06, prop() { D.limb([29, 6, 29, -48], C.tan, 2.6); D.at(29, -54, () => T.fish(0, 0, 1, C.sky), -1.4 + S(t * 4) * 0.14 + S(t * 9) * 0.05); } }; },
    dogwalk: (t, o) => { const w = A.walk(t, o); return { ...w, prop() { const k = S(t * 2.1) * 3; curve([MX + 2, MY - w.up, 32, 1 + k, 47, -16], C.red, 1.6); D.at(57, 2, () => T.dog(C.tan, t, 1)); } }; },
    pram(t, o) { const w = A.walk(t, o), a = (t * (o.speed || 20)) / 6; return { ...w, tilt: 0.1 + w.tilt * 0.4, prop() { D.line([17, -21, 27, -19], INK, 3.4); D.arc(47, -23, 13, PI, PI * 1.98, C.blue, 2.4); D.soft([24, -26, 60, -26, 56, -8, 40, -6, 28, -8], C.sky, 2.4); for (const x of [33, 50]) { D.circ(x, -2, 5.6, C.white, 2.1); D.line([x - Math.cos(a) * 4, -2 - S(a) * 4, x + Math.cos(a) * 4, -2 + S(a) * 4], INK, 1.6); } } }; },
    bags(t, o) { const w = A.walk(t, o); return { ...w, held() { D.at(MX + 6, MY, () => { D.arc(0, 4, 6, PI, 0, 0, 2.6); D.rr(-10, 3, 20, 18, 3, o.p % 1 < 0.5 ? C.yellow : C.pink, 2.1); D.circ(0, 12, 3.6, C.white, 0); }, -w.tilt * 1.4 - (w.sway || 0) * 0.05); } }; },
    sit: (t) => ({ tilt: S(t * 0.9) * 0.1, sq: 0.03 + S(t * 1.8) * 0.02 }),
    sip(t) { const l = pulse(t, 4.2, 0.6); return { tilt: 0.05 + l * 0.12 + S(t * 1.3) * 0.03, sq: l * 0.03, prop() { D.line([15, -9 + l * 2, 21, -13, 25, 2], INK, 4.4); D.line([15, -9 + l * 2, 21, -13, 25, 2], C.red, 2.4); D.poly([18, -4, 33, -4, 31, 13, 20, 13], C.white, 2.1); D.poly([19.4, 3 + l * 3, 31.6, 3 + l * 3, 30.4, 11.4, 20.6, 11.4], C.orange, 0); } }; },
  };

  T.person = (o, time) => {
    const t = time + o.p, a = (A[o.act] || A.stand)(t, o), q = T.traitsOf(o), child = (o.size || 1) < 0.8, z = (o.size || 1) * (o.noShade ? 1 : 1.1) * SIZE, up = a.up || 0, sq = a.sq || 0, sw = a.sway === undefined ? S(t * 1.1) * 0.7 : a.sway;
    const hat = a.bare && o.hat !== 'long' && o.hat !== 'bun' ? '' : o.hat, who = { ...o, hat, calm: a.calm }, style = hat === 'long' || hat === 'bun' ? hat : q.style, k = child ? K * 1.12 : K;
    if (!o.noShade && !a.shade) { const m = 1 - Math.min(0.45, up * 0.024); D.shade(1, 1, 20 * z * m, 6 * z * m); }
    D.at(0, 0, () => {
      if (a.back) a.back();
      D.at(a.dx || 0, -up, () => {
        D.at(0, 0, () => D.at(0, -q.face.C * k, () => {
          D.weight = 0.72; // the head is drawn enlarged, so its line is thinned to match its surroundings
          if (style === 'long') D.soft([-12, -73, 5, -74, 15, -61, 14.6 - sw * 0.4, -46, 10 - sw, -39.4, -9 - sw * 1.4, -38.6, -18 - sw * 1.6, -42, -18.6 - sw * 0.6, -56], o.hair, 2.2);
          if (style === 'pony') D.soft([-7, -63, -15, -66, -22 - sw * 0.8, -57, -20 - sw * 1.6, -46, -16 - sw * 1.8, -42, -14 - sw, -52, -8, -56], o.hair, 2);
          T.headOf(who, t, q, style, child); D.weight = 1;
        }, 0, k), 0, 1 + sq, 1 - sq);
        if (a.held) a.held();
      }, a.tilt || 0);
      if (a.prop) a.prop();
    }, 0, (o.dir || 1) * z, z);
  };
  kind('person', [-75, -132, 80, 36], T.person, { live: 1 });
})();
