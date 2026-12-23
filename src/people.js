// Townsfolk and animals. Origin is at the feet; people are about 68 units tall.
(() => {
  const T = globalThis.Town, { D, C, INK, EYE, ease, pulse, kind, pick } = T, S = Math.sin, PI = Math.PI, TAU = PI * 2;
  const SKIN = ['#f3b08a', '#dd8f5c', '#a85a35', '#6e3a25', '#f8cbb0'];
  const HAIR = ['#2b1a18', '#6a3420', '#f2b93b', '#c4512c', '#efe6df', '#4a2a4f'];
  const TOPS = [C.red, C.yellow, C.sky, C.white, C.pink, C.orange, C.blue, C.sage, C.plum, C.green];
  const LEGS = [C.navy, C.bark, C.blue, C.tan, C.white, C.terra];
  const HATS = ['', '', '', 'straw', 'cap', 'sailor', 'bun', 'long', 'long', 'scarf', 'beanie'];
  T.look = (r) => ({
    skin: pick(r, SKIN), hair: pick(r, HAIR), top: pick(r, TOPS), leg: pick(r, LEGS), hat: pick(r, HATS),
    stripe: r() < 0.28, dress: r() < 0.3, beard: r() < 0.16, size: r() < 0.2 ? 0.76 : 0.94 + r() * 0.16, p: r() * 9,
  });

  // One hop: crouch, fly, land. Returns lift and squash (positive is squashed).
  const hop = (t, every, h) => {
    const u = ((t / every) % 1 + 1) % 1;
    if (u < 0.24) return { up: 0, sq: S((u / 0.24) * PI) * 0.1, k: 0 };
    if (u < 0.76) { const k = (u - 0.24) / 0.52; return { up: 4 * k * (1 - k) * h, sq: -S(k * PI) * 0.05, k: S(k * PI) }; }
    return { up: 0, sq: S(((u - 0.76) / 0.24) * PI) * 0.12, k: 0 };
  };
  // One foot through a stride: planted while the body passes over it, then lifted forward.
  const STRIDE = 18;
  const foot = (u) => { u = ((u % 1) + 1) % 1; if (u < 0.5) return [STRIDE / 2 - u * 2 * STRIDE, 0, 0]; const k = u * 2 - 1; return [-STRIDE / 2 + ease(k) * STRIDE, -S(k * PI) * 7.5, S(k * TAU) * 0.42]; };
  const curve = (pts, col, w) => { w ? D.tube(pts, col, w + 1, 40) : D.line(pts, col, 1.7, 40); };

  // Each action moves hands/feet and may draw something in front of the body (prop).
  // up lift, sq squash, lean whole-body tilt, tilt head tilt, nod head drop, sway skirt and hair drag.
  const A = {
    stand: (t) => ({ lh: [-14, -23 + S(t * 1.6)], rh: [14, -23 + S(t * 1.6 + 0.5)], lean: S(t * 0.8) * 0.02 }),
    walk(t, o) {
      // Cadence follows ground speed, so planted feet stay put on the pavement.
      const c = o.speed ? (t * o.speed) / (STRIDE * 2 * (o.size || 1)) : t * 0.8, a = foot(c), b = foot(c + 0.5), s = S(c * TAU + PI / 2);
      return { lf: [a[0] - 2, a[1], a[2]], rf: [b[0] + 2, b[1], b[2]], lh: [-9 - s * 9, -22 - s * s * 3], rh: [9 + s * 9, -22 - s * s * 3],
        up: 1.1 - Math.cos(c * TAU * 2) * 1.1, nod: S(c * TAU * 2 - 0.4) * 0.9, lean: 0.045, tilt: S(c * TAU - 0.5) * 0.04, sway: S(c * TAU - 0.9) * 2.6 - 1.4 };
    },
    wave(t) {
      const on = ease(Math.min(1, S(t * 0.9) * 2 + 1.4)), k = S(t * 6.5) * on;
      return { rh: [15 + on * 6 + k * 6, -23 - on * 41 + Math.abs(k) * 1.5], lh: [-14, -23 + S(t * 1.6)], lean: on * 0.03 + k * 0.02, tilt: k * 0.06 };
    },
    cheer(t) { const j = hop(t, 0.95, 13); return { ...j, rh: [18 - j.k * 3, -50 - j.k * 20], lh: [-18 + j.k * 3, -50 - j.k * 20], sway: j.k * 2, tilt: S(t * 3.3) * 0.05 }; },
    dance(t) {
      const b = S(t * 4.4), c = S(t * 4.4 - 0.7);
      return { rh: [20, -45 + c * 19], lh: [-20, -45 - c * 19], up: (1 - Math.cos(t * 8.8)) * 1.6, sq: Math.cos(t * 8.8) * 0.03, lean: b * 0.1, tilt: -c * 0.13, sway: c * 5, rf: [6 + Math.max(0, b) * 4, -Math.max(0, b) * 5], lf: [-6 + Math.min(0, b) * 4, Math.min(0, b) * 5] };
    },
    sweep(t) {
      const k = S(t * 3.2) * 9, l = S(t * 3.2 - 0.5) * 9;
      return { rh: [12 + k * 0.5, -34], lh: [7 + k * 0.75, -24], lean: k * 0.006, sway: -l * 0.3, prop() { D.limb([8 + k * 0.3, -50, 18 + k, -7], C.tan, 2); D.soft([12 + k, -11, 24 + k, -11, 31 + k + l * 0.3, 4, 20 + k, 2, 7 + k + l * 0.3, 4], C.yellow, 2.1); } };
    },
    fish(t) {
      const k = S(t * 1.4) * 3, tug = pulse(t, 5.3, 0.22) * 9, y = -66 + k + tug;
      return { rh: [14, -31 - tug * 0.3], lh: [11, -25], lean: -tug * 0.008, prop() { curve([9, -26, 34, -58 + k * 0.3, 47, y], C.brown, 1.6); D.line([47, y, 52, 22], INK, 1.2); D.circ(52, 22 + k + tug * 0.6, 4.4, C.red, 1.9); } };
    },
    guitar(t) {
      const k = S(t * 9);
      return { rh: [4 + k * 1.2, -26 + k * 4], lh: [-21, -39 + S(t * 2.2) * 1.5], up: (1 - Math.cos(t * 4.5)) * 1, lean: S(t * 2.25) * 0.05, tilt: S(t * 2.25 - 0.6) * 0.1, front: 1, prop() { D.limb([-24, -41, 2, -29], C.brown, 3); D.blobs([[4, -28, 9, 8], [12, -23.5, 11, 9.5]], C.orange, 2.4); D.circ(8, -26, 3.2, EYE, 0); } };
    },
    accordion(t) {
      const w = 14 + S(t * 3) * 6;
      return { rh: [w + 4, -30], lh: [-w - 4, -30], lean: S(t * 1.5) * 0.05, tilt: S(t * 1.5 - 0.5) * 0.08, prop() { D.rr(-w, -39, w * 2, 19, 3, C.red, 2.1); for (let i = -2; i < 3; i++) D.line([i * w * 0.34, -36, i * w * 0.34, -23], INK, 1.6); D.rr(-w - 4, -40, 8, 21, 3, C.white, 2.1); D.rr(w - 4, -40, 8, 21, 3, C.white, 2.1); } };
    },
    trumpet: (t) => ({ rh: [18, -46], lh: [13, -43], lean: -0.05 + S(t * 3.4) * 0.07, sq: S(t * 6.8) * 0.02, prop() { const b = 1 + pulse(t, 0.92, 0.5) * 0.18; D.limb([12, -47, 28, -50], C.yellow, 2.6); D.at(27, -50, () => D.soft([-3, -4, 3, -5, 13, -12, 15, 0, 13, 12, 3, 5, -3, 4], C.yellow, 2.1), -0.1, b); } }),
    drum(t) { const a = Math.max(0, S(t * 7)), b = Math.max(0, -S(t * 7)); return { rh: [11, -26 - a * a * 14], lh: [-11, -26 - b * b * 14], nod: Math.abs(S(t * 7)) * 1.4, lean: S(t * 3.5) * 0.03, prop() { D.rr(-15, -23, 30, 17, 5, C.red, 2.1); D.ell(0, -23, 15, 4.6, C.white, 2.1); } }; },
    juggle(t) {
      const c = t * 0.95, a = S(c * TAU * 2);
      return { rh: [15 - a * 2, -32 + Math.cos(c * TAU * 2) * 4], lh: [-15 - a * 2, -32 - Math.cos(c * TAU * 2) * 4], tilt: S(c * TAU) * 0.05, nod: -1.5, prop() { for (let i = 0; i < 4; i++) { const u = (c * 0.5 + i / 4) % 1, right = u < 0.5, v = (right ? u : u - 0.5) * 2; D.circ((right ? -1 : 1) * (15 - 30 * v), -36 - 4 * v * (1 - v) * 58, 5.6, [C.red, C.yellow, C.sky, C.pink][i], 2.1); } } };
    },
    carry: (t, o) => { const w = A.walk(t, o), k = w.nod; return { ...w, rh: [15, -70 + k], lh: [-15, -70 + k], prop() { D.circ(-9, -95 + k * 1.6, 6, C.red, 1.9); D.circ(10, -95 + k * 1.4, 6, C.yellow, 1.9); D.circ(1, -97 + k * 1.8, 6.4, C.lime, 1.9); D.rr(-19, -93 + k, 38, 22, 4, C.tan, 2.4); D.line([-18, -82 + k, 18, -82 + k], INK, 1.6); } }; },
    read(t) {
      const turn = pulse(t, 5, 0.16);
      return { rh: [12, -30], lh: [-12, -30], nod: 2, tilt: S(t * 0.7) * 0.05, prop() { D.soft([-17, -45, -8, -43, 0, -41, 0, -41, 0, -19, 0, -19, -8, -22, -17, -23], C.white, 2.1); D.soft([17, -45, 8, -43, 0, -41, 0, -41, 0, -19, 0, -19, 8, -22, 17, -23], C.white, 2.1); D.line([-11, -35, -5, -34], C.grey, 1.8); D.line([-11, -29, -5, -28], C.grey, 1.8); D.line([5, -34, 11, -35], C.grey, 1.8); if (turn) D.soft([0, -41, 0, -41, 15 - turn * 15, -46 - turn * 7, 15 - turn * 15, -25 - turn * 7, 0, -19, 0, -19], C.cream, 1.6); } };
    },
    photo(t) {
      const f = pulse(t + 0.2, 3.6, 0.08), d = pulse(t, 3.6, 0.3);
      return { rh: [15, -53 + d], lh: [-8, -53 + d], lean: d * 0.05, prop() { D.at(1, -6, () => { D.rr(-8, -57 + d, 23, 16, 4, C.navy, 2.1); D.circ(4, -49 + d, 5, C.sky, 2); if (f) D.puff(18, -60, 11 * f, 11 * f, 8, C.white, 1.6); }); } };
    },
    paint(t) {
      const x = S(t * 2.6) * 7, y = S(t * 1.7) * 7;
      return { rh: [27 + x, -38 + y], lh: [-13, -27], tilt: S(t * 0.9) * 0.08, prop() { D.limb([30, 0, 39, -58], C.brown, 2); D.limb([52, 0, 41, -58], C.brown, 2); D.rr(26, -59, 32, 34, 3, C.white, 2.4); D.soft([28, -42, 37, -47, 46, -40, 56, -45, 56, -27, 28, -27], C.green, 0); D.circ(48, -50, 4, C.yellow, 0); D.line([27 + x, -38 + y, 33 + x, -43 + y], INK, 2.4); D.ell(-15, -27, 9, 6, C.tan, 2); D.circ(-17, -28, 1.7, C.red, 0); D.circ(-12, -27, 1.7, C.sky, 0); } };
    },
    hammer(t) {
      // Slow lift, quick strike, small rebound.
      const u = (t * 1.15) % 1, k = u < 0.62 ? ease(u / 0.62) : u < 0.78 ? 1 - ease((u - 0.62) / 0.16) : S(((u - 0.78) / 0.22) * PI) * 0.12;
      return { rh: [19 - k * 4, -26 - k * 28], lh: [-12, -26], lean: 0.05 - k * 0.1, sq: (1 - k) * 0.02, prop() { D.at(19 - k * 4, -26 - k * 28, () => { D.limb([0, 0, 0, -15], C.tan, 2.4); D.rr(-8, -23, 17, 9, 3, C.grey, 2.1); }, 1.45 - k * 1.7); } };
    },
    water(t) {
      const l = S(t * 1.2) * 0.12;
      return { rh: [17, -29], lh: [11, -25], lean: 0.03 + l * 0.2, prop() { D.at(19, -27, () => { D.limb([5, 2, 17, -8], C.sage, 2); D.rr(-8, -8, 16, 15, 4, C.sage, 2.1); D.arc(-1, -9, 6, PI, 0, 0, 2); }, l); for (let i = 0; i < 6; i++) { const u = (t * 1.3 + i / 6) % 1; D.ell(37 + u * 10, -35 + u * u * 36, 1.9 * (1 - u * 0.4), 3.2 * (1 - u * 0.4), C.sky, 0); } } };
    },
    icecream(t) { const l = pulse(t, 2.6, 0.55), y = -35 - l * 9; return { rh: [12 - l * 1.5, y], lh: [-14, -23 + S(t * 1.6)], tilt: l * 0.1, nod: l, prop() { const x = 13 - l * 1.5; D.poly([x - 5, y - 2, x + 5, y - 2, x, y + 12], C.tan, 2); D.circ(x, y - 6, 6.6, C.pink, 2.1); } }; },
    balloons(t) {
      return { rh: [14, -40 + S(t * 1.1)], lh: [-14, -23], up: (1 + S(t * 1.1)) * 0.8, prop() { [[-17, -101, C.red], [2, -116, C.yellow], [21, -101, C.sky], [35, -113, C.pink], [12, -92, C.lime]].forEach(([x, y, col], i) => { const k = S(t * 1.1 + i * 0.6) * 5, q = S(t * 1.7 + i * 1.3) * 2; D.line([14, -40, 14 + (x - 14) * 0.35 - k * 0.5, y * 0.5 - 14, x + k, y + 13 + q], INK, 1.3, 40); D.at(x + k, y + q, () => { D.ell(0, 0, 11, 13, col, 2.4); D.line([-5, -4, -3, -8], C.white, 2.4); }, k * 0.03); }); } };
    },
    binoc: (t) => ({ rh: [16, -55], lh: [-4, -54], lean: S(t * 0.6) * 0.07, tilt: S(t * 0.6 - 0.4) * 0.08, prop() { D.rr(4, -63, 15, 8, 3.5, C.navy, 2); D.rr(2, -57.6, 17, 9, 3.5, C.navy, 2); D.rr(16, -58.6, 5, 11, 2, C.grey, 1.7); } }),
    bubbles: (t) => ({ rh: [14, -46 + S(t * 1.2)], lh: [-14, -23], tilt: S(t * 1.2) * 0.05, prop() { D.line([14, -46, 20, -52], INK, 2.4); for (let i = 0; i < 6; i++) { const u = (t * 0.22 + i / 6) % 1, r = (3 + ((i * 5) % 6)) * Math.min(1, u * 5) * (u > 0.93 ? (1 - u) / 0.07 : 1); D.circ(20 + u * 44 + S(t * 1.6 + i) * 5, -53 - ease(u) * 38, r, '#d6f3ff', 1.4); } } }),
    hoop: (t) => ({ rh: [19, -47 + S(t * 5) * 2], lh: [-19, -47 - S(t * 5) * 2], lean: S(t * 5) * 0.05, tilt: -S(t * 5 - 0.6) * 0.08, sway: S(t * 5 - 0.8) * 3, prop() { D.at(S(t * 5) * 4, -25 + Math.cos(t * 5) * 1.5, () => { const g = D.ctx(); g.beginPath(); g.ellipse(0, 0, 25, 7, S(t * 5 + 1) * 0.08, 0, 7); g.strokeStyle = INK; g.lineWidth = 3.6 + T.LINE * 2; g.stroke(); g.strokeStyle = C.yellow; g.lineWidth = 3.6; g.stroke(); }); } }),
    yoga: (t) => ({ rh: [3, -79 + S(t * 0.9) * 2], lh: [-3, -79 + S(t * 0.9) * 2], rf: [-3, -14], lean: S(t * 0.9) * 0.035, tilt: -S(t * 0.9) * 0.03 }),
    phone: (t) => ({ rh: [13, -52], lh: [-14 - pulse(t, 3.1, 0.5) * 4, -23 - pulse(t, 3.1, 0.5) * 11], tilt: 0.06 + S(t * 1.1) * 0.05, prop() { D.rr(10, -62, 7, 14, 2.5, C.navy, 1.9); } }),
    spear: (t) => ({ rh: [16, -36], lh: [-12, -26], prop() { D.limb([16, -2, 16, -70], C.tan, 2.4); D.at(16, -76, () => T.fish(0, 0, 0.9, C.sky), -1.4 + S(t * 4) * 0.14 + S(t * 9) * 0.05); } }),
    dogwalk: (t, o) => ({ ...A.walk(t, o), rh: [15, -28], prop() { const k = S(t * 2.1) * 3; curve([15, -28, 32, -12 + k, 47, -19], C.red, 0.4); D.at(56, 0, () => T.dog(C.tan, t, 1)); } }),
    pram(t, o) { const w = A.walk(t, o), a = (t * (o.speed || 20)) / 6; return { ...w, rh: [18, -29], lh: [16, -26], prop() { D.line([18, -29, 28, -21], INK, 3.4); D.arc(47, -23, 13, PI, PI * 1.98, C.blue, 2.4); D.soft([24, -26, 60, -26, 56, -8, 40, -6, 28, -8], C.sky, 2.4); for (const x of [33, 50]) { D.circ(x, -4, 5.6, C.white, 2.1); D.line([x - Math.cos(a) * 4, -4 - S(a) * 4, x + Math.cos(a) * 4, -4 + S(a) * 4], INK, 1.6); } } }; },
    bags(t, o) { const w = A.walk(t, o), bag = (h, l, c) => D.at(h[0], h[1], () => { D.arc(0, 4, 4, PI, 0, 0, 2); D.rr(-8, 4, 16, 17, 3, c, 2.1); D.circ(0, 12, 3, C.white, 0); }, l); return { ...w, prop() { bag(w.lh, -w.sway * 0.05, C.yellow); bag(w.rh, -w.sway * 0.05, C.pink); } }; },
    sit: (t) => ({ lf: [8, -4], rf: [15, -4 - pulse(t, 2.4, 0.4) * 3], rh: [13, -24 + S(t * 1.4) * 2], lh: [-11, -20], sit: 1, lean: S(t * 0.9) * 0.03 }),
    sip(t) { const l = pulse(t, 4.2, 0.6), y = -28 - l * 13; return { lf: [8, -4], rf: [15, -4], sit: 1, lh: [-11, -20], rh: [15 - l * 2, y], tilt: -l * 0.1, prop() { D.at(15 - l * 2, y - 4, () => { D.arc(5, 0, 3, -1.4, 1.4, 0, 2); D.rr(-5, -5, 10, 10, 3, C.white, 2.1); }, -l * 0.5); } }; },
  };
  T.ACTIONS = Object.keys(A);

  // A bent arm or leg as one curve; the joint pushes toward (bx, by) and straightens as the limb reaches.
  const bend = (x, y, hx, hy, len, bx, by) => {
    const dx = hx - x, dy = hy - y, d = Math.hypot(dx, dy) || 1, b = Math.sqrt(Math.max(0, len * len - d * d)) * 0.55, s = Math.max(-1, Math.min(1, ((-dy * bx + dx * by) / d) * 2.5));
    return [x, y, x + dx / 2 + (-dy / d) * b * s, y + dy / 2 + (dx / d) * b * s, hx, hy];
  };
  // ---- Figure drawing
  // Everyone's build, face, hair and clothes come from one number, so a person looks the same on every visit.
  const BUILDS = [{ s: 7, b: 7.6, h: 8.6 }, { s: 8.4, b: 13.6, h: 11.4 }, { s: 6.6, b: 9.6, h: 13 }, { s: 11.4, b: 10, h: 8.4 }, { s: 8, b: 9.4, h: 9.4 }];
  const FACES = [{ T: -64, C: -41.6, w: 9.6, j: 6.4 }, { T: -66, C: -39.8, w: 8.8, j: 5.4 }, { T: -64, C: -41, w: 9.4, j: 9 }, { T: -62.8, C: -42, w: 10.6, j: 7.6 }, { T: -64.6, C: -40.8, w: 9, j: 8 }];
  const NOSES = [[3.2, -55.4, 5, -52, 7.4, -49.2, 5, -47.8, 2.9, -49], [3.6, -51, 6.4, -51.4, 6.6, -48.6, 3.8, -48.2], [1.8, -49, 2.8, -51.4, 7, -51.6, 8, -49.2, 5.2, -48], [3.6, -55, 7.4, -52, 7.6, -49.2, 4.4, -48.8]];
  const STYLES = ['crop', 'part', 'bob', 'afro', 'curls', 'pony', 'quiff', 'bald', 'part', 'bob'], WEAR = ['collar', 'coat', 'overalls', 'jumper', 'collar', 'shirt'];
  const traits = new Map();
  const traitsOf = (o) => {
    let q = traits.get(o.p); if (q) return q;
    const r = T.rng(Math.floor(o.p * 99991) + 7), one = (l) => pick(r, l);
    q = { build: one(BUILDS), face: one(FACES), nose: one(NOSES), style: one(STYLES), wear: one(WEAR), alt: one([C.white, C.yellow, C.navy, C.red, C.cream, C.pink]), shoe: one([C.bark, C.red, C.navy, C.yellow, C.white, C.terra]),
      ring: r() < 0.6, glasses: r() < 0.14, shorts: r() < 0.26, short: r() < 0.42, tash: r() < 0.14, print: Math.floor(r() * 3), phase: r() * 9 };
    traits.set(o.p, q); return q;
  };
  // A limb that narrows from shoulder to wrist: p is start, bend point, end.
  const taper = ([x0, y0, cx, cy, x1, y1], w0, w1, col, from = 0, to = 1) => {
    const g = D.ctx(), L = [], R = [], n = 8; let a0 = 0, a1 = 0;
    for (let i = 0; i <= n; i++) {
      const u = from + ((to - from) * i) / n, v = 1 - u, x = v * v * x0 + 2 * v * u * cx + u * u * x1, y = v * v * y0 + 2 * v * u * cy + u * u * y1;
      const dx = v * (cx - x0) + u * (x1 - cx), dy = v * (cy - y0) + u * (y1 - cy), a = Math.atan2(dy, dx), w = (w0 + ((w1 - w0) * i) / n) / 2;
      if (!i) a0 = a; a1 = a; L.push([x - S(a) * w, y + Math.cos(a) * w]); R.push([x + S(a) * w, y - Math.cos(a) * w]);
      if (!i) L.start = [x, y]; if (i === n) L.end = [x, y];
    }
    g.beginPath(); g.moveTo(...L[0]); for (const q of L) g.lineTo(...q); g.arc(L.end[0], L.end[1], w1 / 2, a1 + PI / 2, a1 - PI / 2, true);
    for (let i = n; i >= 0; i--) g.lineTo(...R[i]); g.arc(L.start[0], L.start[1], w0 / 2, a0 - PI / 2, a0 - PI * 1.5, true); g.closePath(); D.ink(g, col, 2);
  };
  // Mitten with a thumb; open hands spread their fingers.
  const hand = ([, , cx, cy, x, y], skin, side, open) => {
    const g = D.ctx(), a = Math.atan2(y - cy, x - cx), parts = open ? [[1, 0, 3.7, 3.5, 0], [5.4, -2.7, 2.7, 1.45, -0.34], [6.2, 0, 2.8, 1.5, 0], [5.4, 2.7, 2.7, 1.45, 0.34], [1.6, -4.2 * side, 2.8, 1.5, -1.05 * side]] : [[1.2, 0, 4.1, 3.4, 0], [1.8, -3 * side, 2.7, 1.6, -0.6 * side]];
    g.save(); g.translate(x, y); g.rotate(a);
    for (const line of [1, 0]) for (const [px, py, rx, ry, rot] of parts) { g.beginPath(); g.ellipse(px, py, rx, ry, rot, 0, 7); if (line) { g.strokeStyle = INK; g.lineWidth = T.LINE * 2; g.stroke(); } else { g.fillStyle = skin; g.fill(); } }
    g.restore();
  };
  const shoe = (f, col, back) => D.at(f[0], f[1], () => {
    D.soft([-5.6, -8.4, 1.6, -8.6, 5.4, -5.6, 12.4, -4.6, 12.6, 1.4, -6.4, 1.4], col, 1.9);
    D.line([-4.2, -0.5, 10.6, -0.5], col === C.white ? C.red : C.white, 1.5);
  }, f[2] || 0);
  // A garment: flat fill, details kept inside its edge, then one unbroken outline.
  const cloth = (pts, col, inside) => { const g = D.ctx(); D.soft(pts, col, 0); g.save(); g.clip(); inside(g); g.restore(); D.soft(pts, 0, 2.2); };

  const OPEN = { wave: 1, cheer: 1, dance: 1 }, JOLLY = { wave: 1, cheer: 1, dance: 1, balloons: 1, hoop: 1, guitar: 1, accordion: 1, juggle: 1 };
  T.person = (o, time) => {
    const t = time + o.p, a = (A[o.act] || A.stand)(t, o), q = traitsOf(o), child = (o.size || 1) < 0.8, z = (o.size || 1) * (o.noShade ? 1 : 1.1), sq = a.sq || 0, dir = o.dir || 1;
    const sw = a.sway === undefined ? S(t * 1.1) * 0.7 : a.sway, breath = S(t * 1.7) * 0.5, d = a.sit ? 6 : 0, { s, b, h } = q.build, wear = o.dress ? 'dress' : o.stripe ? 'stripe' : q.wear;
    const lf = a.lf || [-6, 0], rf = a.rf || [5, 0], top = o.top, alt = q.alt === top ? (top === C.white ? C.red : C.white) : q.alt, hip = -20.4 + d, sh = -38 + d * 0.4 + breath * 0.5, bare = o.dress || q.shorts, short = q.short && wear !== 'coat';
    if (!o.noShade) { const k = 1 - Math.min(0.4, (a.up || 0) * 0.025); D.shade(1, 1, 19 * z * k, 5.4 * z * k); }
    D.at(0, -(a.up || 0) * z, () => {
      const style = o.hat === 'long' || o.hat === 'bun' ? o.hat : q.style, neck = -45.6 + d * 0.6 + (a.nod || 0) + breath * 0.4, tilt = (a.tilt || 0) + S(t * 0.7 + q.phase) * 0.03;
      const onHead = (fn) => { const g = D.ctx(), k = child ? 1.32 : 1.1; g.save(); g.translate(0, neck); g.rotate(tilt); g.scale(k, k); g.translate(0, 44); fn(); g.restore(); };
      if (style === 'long') D.soft([-12, -73, 5, -74, 14, -60, 12 - sw, -42, 5 - sw * 1.6, -27, -5 - sw * 2, -31, -15 - sw * 1.6, -26, -19 - sw, -44, -18, -62], o.hair, 2.2);
      if (style === 'pony') onHead(() => D.soft([-7, -63, -15, -66, -22 - sw * 0.8, -57, -20 - sw * 1.6, -44, -16 - sw * 1.8, -40, -14 - sw, -52, -8, -56], o.hair, 2));
      const arm = (side, to) => bend(side * (s + 0.6), sh + 1.4, to[0], to[1], 27, side, 0.5), far = arm(-1, a.lh || [-14, -23]), near = arm(1, a.rh || [14, -23]);
      const sleeve = (p, col, back) => {
        const c = col;
        if (short) { taper(p, 6, 5, o.skin); taper(p, 9.6, 9, c, 0, 0.44); } else { taper(p, 8.8, 6.6, c, 0, 0.93); if (wear === 'jumper' || wear === 'coat') taper(p, 7.4, 7.2, alt, 0.8, 0.92); }
      };
      hand(far, o.skin, -1, OPEN[o.act]); sleeve(far, top, true);
      for (const [x, f, back] of [[-4.6, lf, 1], [4.6, rf, 0]]) {
        const p = bend(x, hip, f[0], f[1] - 5, 18, 1, 0), c = o.leg;
        if (bare) { taper(p, 7, 5.4, o.skin); taper(p, 6.6, 6.6, C.white, 0.72, 0.95); if (!o.dress) taper(p, 10.6, 10, c, 0, 0.42); } else taper(p, 10, 7, c);
        shoe(f, q.shoe, back);
      }
      if (!o.dress) D.ell(0, hip + 0.6, Math.max(9, h), 6, o.leg, 2);
      D.tube([0, sh + 1, 0, neck + 1], o.skin, 7.6);
      // Shoulders, belly and hem are one shape; each build has its own proportions.
      const long = wear === 'dress' ? 7.6 : wear === 'coat' ? 2.4 : 0, hem = (wear === 'dress' ? -9 : wear === 'coat' ? -11 : -17.6) + d * (long ? 0.6 : 1), l = long ? sw : 0, w = h + long;
      const body = [-s * 0.86, sh - 5.4, s * 0.86, sh - 5.4, s + 4.4, -35 + d, b + 3 + breath * 0.4, -26 + d, w + 2.6 - l, hem, w * 0.6 - l * 1.3, hem + 3, -w * 0.6 - l * 1.3, hem + 3, -w - 2.6 - l, hem, -b - 3 - breath * 0.4, -26 + d, -s - 4.4, -35 + d];
      cloth(body, top, () => {
        if (wear === 'stripe') for (let i = 0; i < 5; i++) { const y = -36.6 + i * 6 + d; D.line([-22, y - 1.6, 0, y + 1.6, 22, y - 1.6], top === C.white ? C.blue : C.white, 3, 60); }
        else if (wear === 'dress') {
          const print = top === C.white ? C.red : C.white;
          if (q.print === 0) for (let j = 0; j < 5; j++) for (let i = -3; i < 4; i++) D.circ(i * 7.4 + (j % 2) * 3.7 - l * j * 0.25, -37 + j * 7 + d, 1.7, print, 0);
          else if (q.print === 1) for (const y of [-15, -9.6]) D.line([-30, y + d, -l, y + 3 + d, 30, y + d], print, 2.8, 60);
          else for (let i = -3; i < 4; i++) D.line([i * 3, -27 + d, i * 7.4 - l * 1.2, -2 + d], INK, 2);
          D.line([-20, -28.4 + d, 0, -26.4 + d, 20, -28.4 + d], alt, 3.6, 60);
        } else if (wear === 'coat') {
          D.poly([-3, sh - 7, 7, sh - 7, 8.6 - l, 0, -1 - l, 0], alt, 1.6); D.line([-1.6, -30 + d, -2 - l, 0], INK, 1.6);
          for (const y of [-30, -23]) D.circ(-5, y + d, 1.5, alt, 1.2); D.line([-13, -19 + d, -7, -18 + d], INK, 1.8);
        } else if (wear === 'overalls') { D.rr(-8, -31 + d, 17, 26, 3.4, o.leg, 1.9); for (const x of [-6, 7]) { D.tube([x, -30 + d, x * 1.1, sh - 8], o.leg, 3.4); D.circ(x, -28.6 + d, 1.4, C.yellow, 0); } D.rr(-3.6, -25 + d, 8, 6, 2, o.leg, 1.4); }
        else if (wear === 'jumper') { D.soft([-20, -46 + d, 20, -46 + d, 20, -34 + d, 0, -29 + d, -20, -34 + d], alt, 1.7); for (let i = -2; i < 3; i++) D.circ(i * 5.2 + 0.6, -31.6 + d - Math.abs(i) * 1.4, 1.2, top, 0); D.line([-20, hem - 1.6, 0, hem, 20, hem - 1.6], alt, 3.4, 60); }
        else { D.line([1.6, -36 + d, 2.4, hem], INK, 1.6); for (const y of [-31, -25.4, -19.8]) D.circ(4.4, y + d, 1.2, alt, 0); if (wear === 'shirt') D.rr(-8.6, -32 + d, 6.4, 6.4, 1.6, top, 1.4); }
      });
      if (wear === 'collar' || wear === 'shirt') { D.soft([-7.4, sh - 5, 1, sh - 4.6, 1.8, sh + 1.4, -5.4, sh + 2.2], alt, 1.5); D.soft([8.6, sh - 5, 2, sh - 4.6, 2, sh + 1.4, 7.6, sh + 1.8], alt, 1.5); }
      if (o.apron) { D.line([-6, -32 + d, -6.6, sh - 3], INK, 1.8); D.line([7, -32 + d, 7.4, sh - 3], INK, 1.8); D.soft([-7, -34 + d, 8, -34 + d, 11.4, -25 + d, 12, -7 + d, -11, -7 + d, -10.4, -25 + d], o.apron, 2); D.rr(-4.4, -21 + d, 10, 7, 2.4, o.apron, 1.5); }
      onHead(() => head(o, t, q, style, child));
      if (a.prop && !a.front) a.prop();
      sleeve(near, top); D.circ(s - 1.6, sh + 2.4, 3.6, top, 0); // joins sleeve and body into one shape
      if (a.front) a.prop();
      hand(near, o.skin, 1, OPEN[o.act]);
    }, a.lean || 0, dir * z * (1 + sq), z * (1 - sq));
  };

  // Head in three-quarter view, looking right. Drawn around (0, -52).
  function head(o, t, q, style, child) {
    T.spot('head', 0, -55, 17, 16, { p: o.p, act: o.act, child });
    const { T: up, C: chin, w, j } = q.face, k = w / 9.6, hair = o.hair, hat = o.hat === 'long' || o.hat === 'bun' ? '' : o.hat, g = D.ctx(), fit = (fn) => { g.save(); g.translate(0, up + 64); g.scale(k, 1); fn(); g.restore(); };
    fit(() => {
      if (style === 'bob') D.soft([-12, -67, 10, -67, 15.4, -58, 13.4, -45, 9, -41, -9, -40, -15.4, -44, -16, -58], hair, 2);
      if (style === 'afro') hat ? D.puff(-1, -53, 13, 8, 9, hair, 2) : D.puff(-0.8, -60, 13.6, 12, 9, hair, 2);
      if (style === 'bun') D.circ(-5, -71, 6.2, hair, 2);
    });
    D.ell(-w * 1.02, -52, 2.7, 3.6, o.skin, 1.6);
    D.soft([-w * 0.76, up, w * 0.76, up, w * 1.12, -57, w * 1.08, -48.6, j, chin, -j, chin, -w * 1.08, -48.6, -w * 1.12, -57], o.skin, 2);
    D.line([-w * 1.06, -53.4, -w * 0.94, -51.6], INK, 1.3);
    // Face: eyes follow whatever catches their attention, with a blink now and then.
    const u = (t * 0.27) % 1, lid = o.calm ? 0.1 : u > 0.955 ? Math.max(0.1, Math.abs(u - 0.9775) / 0.0225) : 1, gx = Math.max(-1, Math.min(1, S(t * 0.55 + q.phase) * 3)), lift = pulse(t + q.phase, 5.7, 0.2) * 1.2, red = T.mix(o.skin, '#e03a30', 0.32);
    D.ell(-2.6, -48.4, 2.7, 1.8, red, 0); D.ell(w * 0.92, -48.4, 1.5, 1.6, red, 0);
    if (o.beard && !child) D.soft([-w * 1.1, -55, -w * 0.72, -49, 0, -48.6, 5, -49.6, w * 0.8, -48.8, w * 1.12, -52, w * 1.02, -42, 3, chin + 5.4, -5, chin + 3.6, -w * 1.06, -45], hair, 1.9);
    for (const [x, rx] of [[0.1, 2.5], [7.3, 2.1]]) {
      if (q.ring) { D.ell(x, -53.6, rx, 3 * lid, '#ffffff', 1.2); if (lid > 0.4) D.ell(x + 0.5 + gx * 0.75, -53.3, 1.25, 1.6 * lid, EYE, 0); }
      else D.ell(x + gx * 0.3, -53.4, 1.45, 2.1 * lid, EYE, 0);
    }
    D.line([-2.6, -58 - lift, -0.2, -59.3 - lift, 2, -58.5 - lift], INK, 2.1, 60); D.line([5.8, -58.5 - lift, 7.6, -59.2 - lift, 9.2, -58.1 - lift], INK, 2.1, 60);
    D.line(q.nose, INK, 1.7);
    if (JOLLY[o.act]) { D.shape((m) => { m.moveTo(0.6, -46.4); m.quadraticCurveTo(4.2, -45.6, 7.8, -46.6); m.quadraticCurveTo(7.4, -41.8, 4.2, -41.8); m.quadraticCurveTo(1, -41.8, 0.6, -46.4); m.closePath(); }, '#7c1f2c', 1.4); D.ell(4.4, -43.3, 1.9, 1, '#ef7f78', 0); }
    else D.line([1.4, -45.6, 4.4, -44, 7.2, -45.8], INK, 1.7, 60);
    if (q.tash && !child) D.soft([-1.6, -45.6, 1.6, -48.6, 4.8, -47.4, 8, -48.6, 10.4, -45.8, 7, -45.4, 4.8, -46.2, 2, -45.2], hair, 1.5);
    if (q.glasses) { D.ell(0.1, -53.4, 4, 4, 0, 1.5); D.ell(7.6, -53.4, 3.3, 4, 0, 1.5); D.line([-3.8, -54, -w, -54.6], INK, 1.5); }
    fit(() => { if (hat) { if (style !== 'bald') D.soft([-11.6, -46, -13, -58, -4, -63, 11, -61.6, 11.4, -56, 8, -59.8, -4, -60, -7.6, -55, -8.4, -46.6], hair, 1.8); hats(hat, t, q); } else locks(style, hair, t); });
  }
  // Hair as a few big shapes, each with a hairline that frames the face.
  function locks(style, col, t) {
    if (style === 'bald') { D.soft([-12.4, -46, -13.4, -56, -10, -59, -8, -52, -9, -46], col, 1.8); return; }
    if (style === 'afro') { D.soft([-12, -50, -12, -62, -4, -66, 6, -66, 13, -60, 10.6, -57, 5, -61, -3, -61, -7, -57, -8.4, -50], col, 0); return; }
    if (style === 'curls') { D.puff(-0.6, -64, 11.4, 5.4, 8, col, 2); D.puff(-10.4, -56, 3.4, 5.6, 5, col, 2); D.soft([-9.4, -53, -9.4, -64, 8, -64, 8, -61.4, -4, -61.4, -7.6, -56], col, 0); return; }
    if (style === 'quiff') { D.soft([-11.6, -48, -13, -58, -11, -65, -5, -72, 7, -77, 15.4, -71, 13, -63, 10.8, -57, 8, -61, -2, -61, -7, -57, -8.4, -48], col, 2); return; }
    if (style === 'bob') { D.soft([-12, -44, -14, -59, -6, -69.6, 6, -69.6, 14, -60, 12.4, -49, 10, -56, 8, -60.4, -4, -60.4, -8, -57, -8.6, -45], col, 2); return; }
    if (style === 'long') { D.soft([-12, -44, -14, -59, -7, -69.4, 5, -69.8, 14, -61, 13, -48, 10.2, -55, 5, -61, 1, -64, -5, -60, -8.6, -46], col, 2); D.bloom(-9.6, -61.4, 3.2, '#f0708c'); return; }
    if (style === 'part') { D.soft([-11.8, -47, -13.6, -59, -8, -69.6, 5, -70, 14, -62, 11.6, -54.6, 8.6, -60, 2, -61.6, -3, -65, -6.4, -58, -8.4, -47.6], col, 2); return; }
    D.soft([-11.6, -48, -13, -59, -7, -69, 5, -69.4, 13.4, -61.6, 11, -56, 7, -60.6, -3, -60.8, -7.2, -56, -8.4, -48], col, 2);
  }
  function hats(h, t, q) {
    if (h === 'straw') { D.at(0, -61.6, () => { D.ell(0, 0, 20, 5.6, C.yellow, 2); D.soft([-11.4, 0.6, -10.6, -11, -4, -14.4, 6, -14, 11, -10, 11.4, 0.6, 0, 3], C.yellow, 2); D.line([-10.4, -2.6, 0, -0.4, 10.4, -2.6], C.red, 3.6, 60); D.line([13, 1.4, 17, 0.4], INK, 1.3); D.line([-17, 0.6, -13, 1.8], INK, 1.3); }, -0.07); }
    else if (h === 'cap') { const c = q.alt === C.white ? C.blue : q.alt; D.soft([5, -62.4, 14, -63.4, 21, -59, 19, -56.6, 11, -58, 3, -58], c, 1.9); D.soft([-12.6, -57.4, -13, -69, -3, -74, 8, -71.6, 13, -62, 11, -57.6, 0, -59.4], c, 2); D.circ(-1, -71.6, 1.6, c, 1.2); D.line([-1, -71, 3.6, -66.6, 4.6, -60.4], INK, 1.3, 60); }
    else if (h === 'sailor') { D.soft([-9.4, -62, -9, -71.6, 0, -74, 9, -71.6, 9.6, -62], C.white, 2); D.soft([-13.4, -57.6, -14, -66.4, 0, -63.6, 14, -66.8, 13.4, -58, 0, -59], C.white, 2); D.line([-11, -59.6, 0, -60.6, 11, -60], C.blue, 1.8, 60); }
    else if (h === 'captain') { D.soft([-14.6, -67, -13, -76, 0, -77.6, 14, -76, 15.6, -67, 0, -64.4], C.white, 2); D.soft([6, -60, 14.6, -61.4, 17.6, -57.2, 9, -56.2, 1, -57.4], INK, 1.4); D.soft([-12.6, -58, -12.6, -67, 0, -65, 12.6, -67, 12.6, -58.6, 0, -58.6], C.navy, 1.9); D.circ(4, -64.4, 2.7, C.yellow, 1.3); }
    else if (h === 'chef') { D.puff(-0.6, -75.6, 10.6, 7, 6, C.white, 2); D.soft([-11, -58.4, -11, -70, 0, -68.6, 11, -70, 11, -58.4, 0, -59.8], C.white, 2); for (const x of [-4, 3]) D.line([x, -74, x * 1.1, -69.4], C.grey, 1.6); }
    else if (h === 'beanie') { const c = q.alt === C.white ? C.green : q.alt; D.circ(-1, -76, 4, C.white, 1.8); D.soft([-12, -60, -12.6, -71, -3, -76, 7, -74.6, 13, -65, 12, -60], c, 2); for (const x of [-5, 1, 7]) D.line([x, -73.4 + Math.abs(x - 1) * 0.3, x * 1.16, -65], INK, 1.6); D.soft([-13.6, -57, -13.6, -65.6, 0, -63.8, 13.6, -65.6, 13.4, -57.4, 0, -59], c, 2); }
    else if (h === 'scarf') { const k = S(t * 1.8); D.soft([-9, -45, -17, -45 + k, -20 - k, -36 + k, -13, -38, -8, -42], C.red, 1.8); D.soft([-8, -41, -14.4, -46, -15, -60, -7, -70.4, 6, -70.4, 14.4, -61, 10.6, -57.6, 4, -61.4, -4, -60, -8, -53], C.red, 2); for (const [x, y] of [[-9.6, -60], [-3, -66], [5, -66.4], [-10.8, -51]]) D.circ(x, y, 1.4, C.white, 0); }
    else if (h === 'helmet') { D.soft([-12.6, -58.4, -13, -70, -3, -75.6, 7, -74, 13.4, -64, 12.4, -58.4], C.yellow, 2); D.soft([-14.4, -57, -14.4, -61, 0, -60, 17, -61.4, 18, -57.4, 0, -57], C.yellow, 1.9); D.line([-1, -74, 1.4, -67.6, 1.8, -61.6], INK, 1.5, 60); }
    else if (h === 'party') { D.soft([-9, -60, -1.4, -82, 1.4, -82, 9.6, -61, 0, -58.6], C.pink, 2); D.line([-5.6, -66, 0, -64.4, 6.6, -66.4], C.white, 2.4, 60); D.line([-3.2, -73, 0, -72, 3.4, -73.2], C.white, 2.2, 60); D.circ(0, -82, 3.4, C.yellow, 1.7); }
  }
  T.headOf = head; T.traitsOf = traitsOf;
  // Just a head, for people seen in windows, on rides and in the water. (x, y) is the centre of the face.
  const EXTRAS = SKIN.flatMap((skin, i) => [0, 1].map((n) => ({ skin, hair: HAIR[(i * 2 + n * 3) % 6], hat: ['', 'long', '', 'bun', ''][(i + n) % 5], p: i * 1.37 + n * 0.61 + 0.2, act: n ? 'wave' : '' })));
  T.face = (x, y, size, who, t, dir = 1) => { const o = typeof who === 'number' ? EXTRAS[who % EXTRAS.length] : who, q = traitsOf(o); D.at(x, y, () => D.at(0, 52, () => head(o, t + o.p, q, o.hat === 'long' || o.hat === 'bun' ? o.hat : q.style, false)), 0, dir * size, size); };
  kind('person', [-75, -132, 80, 36], T.person, { live: 1 });

  T.fish = (x, y, s, col) => D.at(x, y, () => { D.soft([-6, 0, -12, -1, -21, -10, -17, 0, -21, 10, -12, 1], col, 1.9); D.soft([-13, 0, -5, -8.5, 6, -8.5, 15, 0, 6, 8.5, -5, 8.5], col, 1.9); D.circ(6.4, -1.4, 1.7, EYE, 0); D.line([0.6, -4, 2, 0, 0.6, 4], INK, 1.5, 40); }, 0, s);
  T.dog = (col, t, walk) => {
    const c = t * 1.7, bob = walk ? S(c * TAU * 2) * 1.1 : S(t * 1.8) * 0.5, wag = S(t * 9) * 6, deep = col;
    D.shade(0, 1, 19, 4); T.spot('dog', 3, -19, 27, 20);
    const leg = (x, u, k) => { const f = walk ? foot(u) : [0, 0]; D.limb([x, -10 + bob, x + f[0] * 0.55, -2 + f[1] * 0.6], k, 3.4); };
    leg(-7, c + 0.5, deep); leg(10, c, deep);
    D.limb([-13, -15 + bob, -20, -19, -21 + wag * 0.6, -28 - Math.abs(wag) * 0.2], col, 3);
    D.soft([-19, -17 + bob, -13, -24 + bob, 8, -23 + bob, 17, -21 + bob, 17, -8 + bob, 4, -6 + bob, -14, -6 + bob, -19, -10 + bob], col, 2.4);
    leg(-11, c, col); leg(7, c + 0.5, col);
    D.at(14, -26 + bob, () => { D.soft([-9, -7, 0, -11, 9, -7, 17, -3, 17, 5, 6, 8, -8, 7], col, 2.4); D.soft([-7, -8, 0, -8, 2, 3 + bob, -3, 9 + bob, -9, 3], C.brown, 2); D.circ(6, -3, 1.7, EYE, 0); D.ell(15, -1.4, 3, 2.4, EYE, 0); }, S(t * 1.3) * 0.08);
  };
  kind('dog', [-34, -44, 36, 8], (o, t) => T.dog(o.col, t + o.p, o.act === 'walk'), { live: 1 });
  kind('cat', [-38, -52, 24, 8], (o, t) => {
    t += o.p; const k = S(t * 1.8) * 6, l = S(t * 1.8 - 0.9) * 7, u = (t * 0.23) % 1, lid = u > 0.94 ? Math.max(0.12, Math.abs(u - 0.97) / 0.03) : 1;
    D.shade(0, 1, 15, 4); T.spot('cat', -2, -20, 19, 22, o);
    D.limb([-8, -4, -21, -6, -20 + k * 0.4, -18, -23 + l, -28], o.col, 3.4);
    D.soft([-15, 1, -13, -20, -3, -27, 9, -25, 14, -10, 14, 1], o.col, 2.4);
    D.at(3, -29, () => { D.poly([-10, -2, -10, -14, -1, -8, 1, -8, 10, -14, 10, -2], o.col, 2.4); D.ell(0, 0, 11, 9, o.col, 2.4); D.poly([-8.6, -3, -8.6, -9, -3, -6, 3, -6, 8.6, -9, 8.6, -3], o.col, 0); D.ell(-3.6, -0.6, 1.6, 2.2 * lid, EYE, 0); D.ell(4, -0.6, 1.6, 2.2 * lid, EYE, 0); D.ell(0.2, 2.8, 1.8, 1.2, C.red, 0); D.line([8, 3, 16, 1], INK, 1.3); D.line([8, 4.6, 16, 5.6], INK, 1.3); }, S(t * 0.8) * 0.1);
  }, { live: 1 });
  T.gullSit = (x, y, t) => D.at(x, y, () => {
    const n = pulse(t, 3.4, 0.3) * 6, b = S(t * 1.6) * 0.4; T.spot('gull', 0, -15, 25, 15);
    D.line([-2, -6, -2, 0], C.orange, 2.6); D.line([4, -6, 4, 0], C.orange, 2.6);
    D.soft([-24, -13, -6, -20 - b, 5, -19, 6, -28 + n, 17, -28 + n, 17, -14 + n * 0.4, 9, -3, -8, -3], C.white, 2.4); D.soft([-25, -14, -6, -18 - b, 4, -12, -8, -7], C.grey, 2);
    D.soft([14, -25 + n, 25, -20 + n * 1.2, 14, -18 + n], C.yellow, 1.9); D.circ(11, -22 + n, 1.6, EYE, 0);
  });
  kind('gull', [-28, -36, 28, 6], (o, t) => T.gullSit(0, 0, t + o.p), { live: 1 });
  kind('pigeons', [-60, -28, 60, 14], (o, t) => {
    for (let i = 0; i < 4; i++) {
      const u = t * 0.5 + o.p + i * 1.7, x = (i - 1.5) * 21 + S(u) * 6, y = (i % 2) * 9, n = ease(S(u * 7) * 1.4) * 8, f = Math.cos(u) * 5, face = Math.max(0.2, Math.min(1, Math.abs(f))) * (f > 0 ? 1 : -1);
      D.at(x, y, () => { T.spot('pigeon', 0, -10, 15, 11, { p: i }); D.line([0, -5, 0, 0], C.orange, 2.2); D.line([4, -5, 4, 0], C.orange, 2.2); D.soft([-16, -9, -4, -15, 4, -14, 4, -20 + n, 12, -20 + n, 12, -10 + n * 0.5, 7, -3, -4, -3], i % 2 ? C.grey : C.blue, 2); D.circ(8, -15.4 + n, 1.3, EYE, 0); D.line([12, -14 + n, 16, -12.6 + n], C.yellow, 2.4); }, 0, face, 1);
    }
  }, { live: 1 });
  kind('flyer', [-48, -44, 48, 40], (o, t) => {
    // Flap in bursts, then glide; wing tips trail the wrists.
    const burst = 0.25 + 0.75 * ease(S(t * 0.9 + o.p) + 0.7), f = t * 7 + o.p, k = S(f) * 14 * burst, l = S(f - 0.9) * 19 * burst;
    D.at(0, -k * 0.2, () => {
      T.spot('gull', 0, -3, 36, 14, o);
      for (const s of [-1, 1]) { D.soft([s * 2, -4, s * 17, -13 - k, s * 32, -9 - l, s * 44, -4 - l, s * 24, -2 - k * 0.8, s * 6, 5], C.white, 2.4); D.line([s * 29, -7.6 - l * 0.96, s * 38, -5.4 - l], C.grey, 3.6); }
      D.soft([-20, 0, -8, -7, 8, -8, 17, -3, 14, 5, -6, 6], C.white, 2.4); D.soft([13, -4, 24, 1, 13, 4], C.yellow, 1.9); D.circ(9, -2, 1.6, EYE, 0);
    }, S(t * 0.9 + o.p) * 0.08, o.dir || 1);
  }, { live: 1 });
  kind('crab', [-32, -30, 32, 6], (o, t) => {
    t += o.p; const k = S(t * 6), x = S(t * 0.9) * 5, snap = pulse(t, 1.9, 0.3) * 0.5;
    D.at(x, 0, () => {
      T.spot('crab', 0, -12, 23, 15, o);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) D.line([s * 7, -7, s * 16, -9 + i * 3, s * (17 + i), 1 - Math.max(0, S(t * 9 + i * 2 + s)) * 3], INK, 2.6, 40);
      for (const s of [-1, 1]) D.at(s * 16, -17 - k * s * 1.5, () => { D.arc(0, 0, 5.6, -PI / 2 + 0.3 + snap, PI * 1.5 - 0.3 - snap, C.red, 2.1); }, 0);
      D.soft([-15, -10, -8, -17, 8, -17, 15, -10, 10, -1, -10, -1], C.red, 2.4);
      for (const s of [-3.6, 4.4]) { D.line([s, -14, s, -20], INK, 2); D.circ(s, -21, 3, C.white, 1.9); D.circ(s + 0.6, -21, 1.2, EYE, 0); }
    });
  }, { live: 1 });
  kind('sheep', [-32, -50, 36, 8], (o, t) => {
    t += o.p; const n = ease(S(t * 0.8) * 1.6 + 0.4) * 12, chew = S(t * 5) * 0.8 * (n / 12), col = o.goat ? C.tan : C.white, face = o.goat ? C.cream : C.bark;
    D.shade(0, 1, 24, 5); T.spot(o.goat ? 'goat' : 'sheep', 1, -20, 29, 20, o); for (const x of [-11, -5, 7, 12]) D.line([x, -10, x, -1], INK, 4.4);
    if (o.goat) D.soft([-23, -20, -18, -30, 14, -29, 21, -24, 19, -8, -20, -7], col, 2.4); else D.puff(-1, -19, 18, 11, 9, col, 2.4);
    D.at(19, -26 + n, () => {
      if (o.goat) { D.line([-4, -7, -8, -12, -14, -15], INK, 3.4, 40); D.line([0, -8, -3, -14, -8, -18], INK, 3.4, 40); D.line([2, 8, 1, 14 + chew], INK, 3); }
      D.soft([-8, -9, 6, -10, 10, 3, 5, 11 + chew, -4, 9, -9, 0], face, 2.4); if (!o.goat) D.soft([-6, -6, -15, -5, -14, 2, -6, 0], face, 2); D.circ(2, -2, 1.8, o.goat ? EYE : C.white, 0);
    }, n * 0.02);
  }, { live: 1 });
  kind('hen', [-20, -34, 20, 6], (o, t) => {
    t += o.p; const n = pulse(t, 1.5, 0.34) * 11 + pulse(t + 0.45, 1.5, 0.34) * 9; T.spot('hen', 0, -15, 19, 17, o);
    D.line([-2, -6, -2, 0], C.orange, 2.4); D.line([4, -6, 4, 0], C.orange, 2.4);
    D.circ(9, -29 + n, 3, C.red, 1.6);
    D.soft([-20, -25, -12, -16, 3, -17, 4, -28 + n, 14, -28 + n, 14, -12 + n * 0.3, 9, -2, -9, -2, -17, -10], o.col, 2.4); D.soft([-9, -13, 3, -13, 0, -6, -7, -7], o.col, 1.6);
    D.soft([12, -25 + n, 21, -20 + n, 12, -18 + n], C.yellow, 1.6); D.circ(10, -22 + n, 1.4, EYE, 0);
  }, { live: 1 });
})();
