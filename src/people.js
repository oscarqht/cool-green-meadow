// Townsfolk and animals. Origin is at the feet; people are about 62 units tall.
(() => {
  const T = globalThis.Town, { D, C, INK, EYE, kind, pick } = T, S = Math.sin, PI = Math.PI;
  const SKIN = ['#fadcc2', '#f0c39c', '#d3a07a', '#ae7c5e', '#fce6d3'];
  const HAIR = ['#6d4c40', '#94674b', '#e3bd7c', '#c98a62', '#ece4dc', '#83644f'];
  const TOPS = [C.red, C.yellow, C.sky, C.white, C.pink, C.orange, C.blue, C.sage, C.plum, '#f29b38'];
  const LEGS = [C.navy, C.bark, C.blue, C.tan, C.white, C.terra];
  const HATS = ['', '', '', 'straw', 'cap', 'sailor', 'bun', 'long', 'long', 'scarf', 'beanie'];
  T.look = (r) => ({
    skin: pick(r, SKIN), hair: pick(r, HAIR), top: pick(r, TOPS), leg: pick(r, LEGS), hat: pick(r, HATS),
    stripe: r() < 0.28, dress: r() < 0.3, beard: r() < 0.16, size: r() < 0.2 ? 0.76 : 0.94 + r() * 0.16, p: r() * 9,
  });

  // Each action moves hands/feet and may draw something behind (back) or in front (prop).
  const A = {
    stand: (t) => ({ lh: [-14, -23 + S(t * 2)], rh: [14, -23 - S(t * 2)] }),
    walk(t) {
      const k = S(t * 7);
      return { lf: [-3 + k * 8, -Math.max(0, S(t * 7 + 1.5)) * 5], rf: [3 - k * 8, -Math.max(0, -S(t * 7 + 1.5)) * 5],
        lh: [-10 - k * 9, -23], rh: [10 + k * 9, -23], up: Math.abs(S(t * 7)) * 2 };
    },
    wave: (t) => ({ rh: [20 + S(t * 8) * 6, -62], lh: [-14, -23] }),
    cheer: (t) => ({ rh: [17, -64 + S(t * 9) * 4], lh: [-17, -64 - S(t * 9) * 4], up: Math.abs(S(t * 5)) * 9 }),
    dance: (t) => ({ rh: [18, -44 + S(t * 6) * 18], lh: [-18, -44 - S(t * 6) * 18], up: Math.abs(S(t * 6)) * 5, lean: S(t * 3) * 0.14, rf: [5 + S(t * 6) * 5, 0] }),
    sweep(t) {
      const k = S(t * 4) * 7;
      return { rh: [11 + k * 0.5, -33], lh: [7 + k * 0.7, -25], prop() { D.line([8 + k * 0.4, -48, 18 + k, -6], INK, 5); D.line([8 + k * 0.4, -48, 18 + k, -6], C.tan, 2.4); D.poly([13 + k, -9, 23 + k, -9, 28 + k * 1.3, 2, 9 + k * 1.3, 2], C.yellow, 2); } };
    },
    fish(t) {
      const k = S(t * 1.6) * 3;
      return { rh: [14, -31], lh: [11, -26], prop() { D.line([9, -26, 46, -66 + k], INK, 3); D.line([46, -66 + k, 52, 22], INK, 1); D.circ(52, 22 + k, 4, C.red, 1.6); } };
    },
    guitar(t) {
      return { rh: [3 + S(t * 11) * 3, -26], lh: [-20, -37], up: Math.abs(S(t * 4)) * 2, prop() { D.limb([-22, -39, 2, -29], C.brown, 3); D.ell(6, -26, 11, 8, C.tan, 2.2, -0.4); D.circ(5, -27, 2.6, EYE, 0); }, front: 1 };
    },
    accordion(t) {
      const w = 13 + S(t * 4) * 5;
      return { rh: [w + 3, -30], lh: [-w - 3, -30], prop() { D.rect(-w, -38, w * 2, 17, C.red, 2); for (let i = -2; i < 3; i++) D.line([i * w * 0.33, -37, i * w * 0.33, -22], INK, 1.3); D.rect(-w - 4, -39, 6, 19, C.white, 2); D.rect(w - 2, -39, 6, 19, C.white, 2); } };
    },
    trumpet: (t) => ({ rh: [16, -47], lh: [12, -44], lean: -0.05 + S(t * 5) * 0.05, prop() { D.limb([9, -48, 26, -50], C.yellow, 2.6); D.poly([25, -53, 36, -59, 36, -42, 25, -47], C.yellow, 2); } }),
    drum: (t) => ({ rh: [10, -25 - Math.abs(S(t * 9)) * 10], lh: [-10, -25 - Math.abs(S(t * 9 + 1.6)) * 10], prop() { D.rect(-14, -22, 28, 15, C.red, 2); D.ell(0, -22, 14, 4, C.white, 2); } }),
    juggle(t) {
      return { rh: [14, -31 + S(t * 8) * 3], lh: [-14, -31 - S(t * 8) * 3], prop() { for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1; D.circ(-14 + 28 * u, -34 - Math.sin(u * PI) * 56, 5, [C.red, C.yellow, C.sky, C.pink][i], 1.8); } } };
    },
    carry: (t) => ({ ...A.walk(t), rh: [13, -60], lh: [-13, -60], prop() { D.rect(-17, -82, 34, 20, C.tan, 2.2); D.line([-17, -72, 17, -72], INK, 1.4); D.circ(-8, -84, 5, C.red, 1.6); D.circ(2, -85, 5, C.lime, 1.6); D.circ(11, -84, 5, C.yellow, 1.6); } }),
    read: (t) => ({ rh: [11, -31], lh: [-11, -31], prop() { D.poly([-15, -43, 0, -40, 15, -43, 15, -23, 0, -20, -15, -23], C.white, 2); D.line([0, -40, 0, -21], INK, 1.3); for (let i = 0; i < 3; i++) { D.line([-11, -37 + i * 5, -4, -36 + i * 5], C.grey, 1.3); D.line([4, -36 + i * 5, 11, -37 + i * 5], C.grey, 1.3); } } }),
    photo(t) {
      const f = (t * 0.5) % 1 > 0.93;
      return { rh: [11, -49], lh: [-7, -49], prop() { D.rr(-6, -56, 19, 13, 3, C.bark, 2); D.circ(4, -49.5, 4, C.sky, 1.6); if (f) D.puff(16, -58, 9, 9, 8, '#fffbe0', 1.5); } };
    },
    paint(t) {
      return { rh: [24 + S(t * 5) * 4, -36 + S(t * 3) * 6], lh: [-12, -28], prop() { D.line([28, 0, 38, -58], C.brown, 3); D.line([50, 0, 40, -58], C.brown, 3); D.rect(27, -54, 28, 30, C.white, 2); D.rect(29, -38, 24, 12, C.sky, 0); D.circ(46, -46, 4, C.yellow, 0); D.ell(-14, -28, 8, 5, C.tan, 1.6); } };
    },
    hammer(t) {
      const k = Math.abs(S(t * 6));
      return { rh: [18, -30 - k * 20], lh: [-12, -26], prop() { D.at(18, -30 - k * 20, () => { D.limb([0, 0, 0, -15], C.tan, 2.4); D.rect(-6, -21, 13, 7, C.grey, 2); }, 1.2 - k); } };
    },
    water(t) {
      return { rh: [16, -29], lh: [10, -26], prop() { D.poly([12, -34, 26, -34, 24, -20, 14, -20], C.sage, 2); D.limb([25, -24, 36, -33], C.sage, 2); for (let i = 0; i < 4; i++) { const u = (t * 1.6 + i / 4) % 1; D.ell(37 + u * 9, -32 + u * u * 32, 1.6, 2.8, C.sky, 0.8); } } };
    },
    icecream: (t) => ({ rh: [10, -39 + S(t * 2.2) * 5], lh: [-14, -23], prop() { const y = -40 + S(t * 2.2) * 5; D.poly([6, y, 14, y, 10, y + 13], C.tan, 1.8); D.circ(10, y - 3, 6, C.pink, 1.8); } }),
    balloons(t) {
      return { rh: [13, -40], lh: [-14, -23], prop() { [[-16, -98, C.red], [2, -112, C.yellow], [20, -98, C.sky], [34, -110, C.pink], [12, -88, C.lime]].forEach(([x, y, col], i) => { const k = S(t * 1.5 + i) * 4; D.line([13, -40, x + k, y + 12], INK, 1.1); D.ell(x + k, y, 10, 12, col, 2); D.arc(x + k - 3, y - 4, 4, 3, 4.6, 0, 1.2); }); } };
    },
    binoc: (t) => ({ rh: [11, -51], lh: [-5, -51], lean: S(t * 0.8) * 0.06, prop() { D.rr(1, -56, 13, 6, 2, C.bark, 1.8); D.rr(1, -50, 13, 6, 2, C.bark, 1.8); } }),
    bubbles: (t) => ({ rh: [13, -46], lh: [-14, -23], prop() { D.line([13, -46, 18, -51], INK, 2); for (let i = 0; i < 6; i++) { const u = (t * 0.28 + i / 6) % 1; D.circ(18 + u * 46 + S(t * 2 + i) * 4, -52 - u * 36, 3 + ((i * 5) % 6), 'rgba(255,255,255,.55)', 1.2); } } }),
    hoop: (t) => ({ rh: [18, -46], lh: [-18, -46], lean: S(t * 7) * 0.06, prop() { D.at(0, -25, () => { const g = D.ctx(); g.beginPath(); g.ellipse(S(t * 7) * 4, 0, 23, 6, 0, 0, 7); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.strokeStyle = C.yellow; g.lineWidth = 2.2; g.stroke(); }); } }),
    yoga: (t) => ({ rh: [3, -76 + S(t) * 2], lh: [-3, -76 + S(t) * 2], rf: [-3, -15], lean: S(t * 1.3) * 0.04 }),
    phone: (t) => ({ rh: [9, -52], lh: [-14, -23 + S(t * 3) * 3], prop() { D.rr(7, -59, 5, 11, 2, INK, 1); } }),
    spear: (t) => ({ rh: [15, -36], lh: [-12, -26], prop() { D.limb([15, -2, 15, -68], C.tan, 2.4); D.at(15, -72, () => T.fish(0, 0, 0.8, C.sky), -1.4 + S(t * 8) * 0.12); } }),
    dogwalk(t) {
      return { ...A.walk(t), rh: [14, -28], prop() { D.line([14, -28, 34, -16, 46, -17], C.red, 2); D.at(54, 0, () => T.dog(C.tan, t, 1)); } };
    },
    pram(t) {
      return { ...A.walk(t), rh: [17, -28], lh: [15, -26], prop() { D.line([17, -28, 26, -20], INK, 3); D.poly([24, -22, 56, -22, 50, -8, 30, -8], C.sky, 2.2); D.arc(46, -22, 11, PI, PI * 1.98, C.blue, 2.2); D.circ(32, -3, 5, C.white, 2); D.circ(48, -3, 5, C.white, 2); } };
    },
    bags: (t) => ({ ...A.walk(t), prop() { D.rect(-23, -24, 13, 16, C.yellow, 2); D.rect(12, -24, 13, 16, C.pink, 2); } }),
    sit: (t) => ({ lf: [6, -4], rf: [12, -4], rh: [12, -26 + S(t * 2) * 2], lh: [-9, -22], sit: 1 }),
    sip: (t) => ({ lf: [6, -4], rf: [12, -4], sit: 1, lh: [-9, -22], rh: [11, -34 + S(t * 1.3) * 8], prop() { D.rect(9, -40 + S(t * 1.3) * 8, 7, 8, C.white, 1.6); } }),
  };
  T.ACTIONS = Object.keys(A);

  T.person = (o, time) => {
    const t = time + o.p, a = (A[o.act] || A.stand)(t), z = o.size || 1;
    const lh = a.lh || [-14, -24], rh = a.rh || [14, -24], lf = a.lf || [-5, 0], rf = a.rf || [5, 0];
    if (!o.noShade) D.shade(0, 1, 15 * z, 4.5 * z);
    D.at(0, -(a.up || 0) * z, () => {
      const hipY = a.sit ? -14 : -20, top = o.top, deep = T.dark(top, 0.2);
      D.limb([-4.5, hipY, lf[0], lf[1] - 2], o.leg, 4.6); D.limb([4.5, hipY, rf[0], rf[1] - 2], o.leg, 4.6);
      for (const f of [lf, rf]) D.ell(f[0] + 2, f[1] - 1.4, 5, 2.7, '#a87b62', 1.7);
      if (o.hat === 'long') D.soft([-9, -62, 5, -62, 10, -50, 9, -34, 0, -31, -12, -33, -12, -50], o.hair, 1.9);
      D.limb([-7.5, -37, (-8 + lh[0]) / 2 - 3, (-37 + lh[1]) / 2 + 2, lh[0], lh[1]], deep, 3.8); D.circ(lh[0], lh[1], 2.8, o.skin, 1.5);
      D.line([0, -44, 0, -40], o.skin, 6);
      if (o.dress) { D.soft([-6, -43, 6, -43, 9, -34, 16, -10, 8, -8, 0, -7, -8, -8, -16, -10, -9, -34], top, 2.1); for (const [x, y] of [[-7, -14], [0, -18], [7, -13], [-4, -25], [4, -28]]) D.circ(x, y, 1.3, top === C.white ? C.pink : C.white, 0); }
      else { D.rr(-9, -43, 18, 24, [7, 7, 4, 4], top, 2.1); D.line([-6, -21, 6, -21], deep, 2); }
      if (o.stripe && !o.dress) for (let i = 0; i < 4; i++) D.line([-7.4, -38 + i * 4.6, 7.4, -38 + i * 4.6], top === C.white ? C.blue : C.white, 1.8);
      if (o.apron) { D.rr(-6.5, -34, 13, 20, 3, o.apron, 1.7); D.line([-5, -34, -5, -42], o.apron, 1.8); D.line([5, -34, 5, -42], o.apron, 1.8); }
      D.circ(0, -52, 9.2, o.skin, 2); D.circ(-3, -50.5, 1.6, o.skin, 1);
      const blink = (t * 0.31) % 1 > 0.96;
      if (blink) { D.line([1, -52.6, 3, -52.6], EYE, 1.1); D.line([5.6, -52.6, 7.4, -52.6], EYE, 1.1); }
      else { D.ell(2.2, -52.8, 1.05, 1.5, EYE, 0); D.ell(6.6, -52.8, 1.05, 1.5, EYE, 0); }
      const g = D.ctx(); g.beginPath(); g.arc(4.6, -49.4, 2.1, 0.25, 2.7); g.strokeStyle = '#a85d52'; g.lineWidth = 1.1; g.stroke();
      D.ell(0.8, -49.4, 2.1, 1.4, 'rgba(238,120,112,.42)', 0); D.ell(7.6, -49.4, 1.3, 1.3, 'rgba(238,120,112,.36)', 0);
      if (o.beard) D.soft([-7, -52, -3, -47, 2, -48.4, 5, -46.8, 8, -51, 8, -44, 2, -40, -6, -43], o.hair, 1.6);
      hat(o);
      if (a.prop && !a.front) a.prop();
      D.limb([7.5, -37, (8 + rh[0]) / 2 + 3, (-37 + rh[1]) / 2 + 2, rh[0], rh[1]], top, 3.8);
      if (a.front) a.prop();
      D.circ(rh[0], rh[1], 2.8, o.skin, 1.5);
    }, a.lean || 0, (o.dir || 1) * z, z);
  };
  function hat(o) {
    const h = o.hat, fringe = () => D.soft([-9, -47, -12, -57, -7, -64.5, 3, -65.5, 11, -60, 9.8, -53.5, 5, -58, -2, -57, -5.6, -52], o.hair, 1.9), cap = (col) => (col === o.hair ? fringe() : (fringe(), D.arc(-0.6, -56, 10.2, PI, PI * 2, col, 2)));
    if (h === 'straw') { fringe(); D.ell(0, -59, 16.5, 4.4, C.yellow, 2); D.arc(0, -60, 9, PI, 0, C.yellow, 2); D.line([-8.4, -61.4, 8.4, -61.4], C.pink, 2.6); }
    else if (h === 'cap') { cap(C.blue); D.limb([6, -56.6, 14, -56], C.blue, 1.6); }
    else if (h === 'sailor') { cap(o.hair); D.rr(-10, -66, 20, 7, 3, C.white, 2); D.line([-8, -60, 9, -60], C.navy, 3); }
    else if (h === 'captain') { cap(C.white); D.rr(-11, -70, 22, 9, 4, C.white, 2); D.rect(-10, -62, 20, 4, C.navy, 1.6); D.circ(0, -64, 2.4, C.yellow, 1); }
    else if (h === 'chef') { D.puff(0, -72, 10, 7, 6, C.white, 2); D.rect(-8, -68, 16, 9, C.white, 2); }
    else if (h === 'beanie') { cap(C.sage); D.circ(-1, -66, 3.5, C.yellow, 1.8); }
    else if (h === 'scarf') { cap(C.pink); D.limb([-10, -54, -15, -47], C.pink, 2); }
    else if (h === 'bun') { D.circ(-4, -65, 5.5, o.hair, 2); cap(o.hair); }
    else if (h === 'helmet') { cap(C.yellow); D.line([-12, -56, 12, -56], T.edge(C.yellow), 2); }
    else if (h === 'party') { cap(o.hair); D.poly([-7, -61, 7, -61, 0, -78], C.pink, 2); D.circ(0, -79, 3, C.yellow, 1.5); }
    else if (h === 'long') { fringe(); D.bloom(-8, -60, 2.6, '#f3a3bb'); }
    else cap(o.hair);
  }
  kind('person', [-75, -132, 80, 36], T.person, { live: 1 });

  T.fish = (x, y, s, col) => D.at(x, y, () => { D.poly([-10, 0, -19, -7, -19, 7], col, 1.8); D.ell(0, 0, 12, 6.5, col, 1.8); D.circ(6, -1.5, 1.5, EYE, 0); D.line([0, -3, 0, 3], INK, 1); }, 0, s);
  T.dog = (col, t, walk) => {
    const k = walk ? S(t * 11) * 5 : 0;
    D.shade(0, 1, 16, 3.5);
    D.limb([-13, -15, -20, -23 + S(t * 13) * 4], col, 2.6);
    [[-9, k], [-5, -k], [7, k], [11, -k]].forEach(([x, d]) => D.limb([x, -9, x + d, -1], col, 2.6));
    D.rr(-14, -20, 28, 13, 6, col, 2.2); D.rr(8, -31, 17, 14, 6, col, 2.2); D.ell(11, -26, 3.5, 6.5, C.brown, 1.8, 0.3);
    D.circ(19, -26, 1.5, EYE, 0); D.circ(25, -23, 2.2, EYE, 0);
  };
  kind('dog', [-28, -44, 32, 8], (o, t) => T.dog(o.col, t + o.p, o.act === 'walk'), { live: 1 });
  kind('cat', [-26, -50, 24, 8], (o, t) => {
    t += o.p; const k = S(t * 2.2) * 7;
    D.shade(0, 1, 13, 3.5);
    D.limb([-9, -4, -18, -9, -19 + k, -23], o.col, 3);
    D.soft([-12, 0, -9, -21, 6, -23, 11, 0], o.col, 2.2);
    D.poly([-6, -29, -5, -39, 1, -33, 6, -33, 11, -39, 12, -29], o.col, 2.2); D.ell(3, -28, 9.5, 8, o.col, 2.2);
    if ((t * 0.27) % 1 > 0.93) { D.line([-1, -29, 2, -29], INK, 1.4); D.line([5, -29, 8, -29], INK, 1.4); } else { D.circ(0, -29, 1.6, EYE, 0); D.circ(7, -29, 1.6, EYE, 0); }
    D.circ(3.5, -26, 1.3, C.pink, 0.8); D.line([10, -26, 17, -28], INK, 0.9); D.line([10, -25, 17, -24], INK, 0.9);
  }, { live: 1 });
  T.gullSit = (x, y, t) => D.at(x, y, () => {
    const n = (t * 0.4) % 1 > 0.8 ? 5 : 0;
    D.line([-2, -5, -2, 0], C.orange, 2); D.line([3, -5, 3, 0], C.orange, 2);
    D.soft([-19, -11, -4, -19, 10, -17, 10, -4, -6, -4], C.white, 2); D.soft([-20, -12, -4, -17, 3, -10, -8, -8], C.grey, 1.6);
    D.circ(9, -20 + n, 6, C.white, 2); D.poly([14, -21 + n, 22, -18 + n, 14, -17 + n], C.yellow, 1.5); D.circ(11, -21 + n, 1.2, EYE, 0);
  });
  kind('gull', [-26, -34, 28, 6], (o, t) => T.gullSit(0, 0, t + o.p), { live: 1 });
  kind('pigeons', [-46, -26, 46, 14], (o, t) => {
    for (let i = 0; i < 4; i++) {
      const u = t * 0.5 + o.p + i * 1.7, x = (i - 1.5) * 21 + S(u) * 6, y = (i % 2) * 9, n = S(u * 9) > 0.2 ? 6 : 0;
      D.at(x, y, () => { D.line([0, -4, 0, 0], C.orange, 1.8); D.soft([-12, -8, 0, -14, 8, -10, 4, -2], i % 2 ? C.grey : '#b3bfca', 1.8); D.circ(6, -13 + n, 4, C.blue, 1.6); D.line([9, -12 + n, 13, -11 + n], INK, 2); }, 0, Math.cos(u) > 0 ? 1 : -1);
    }
  }, { live: 1 });
  kind('flyer', [-44, -40, 44, 40], (o, t) => {
    const k = S(t * 6 + o.p) * 13;
    D.at(0, 0, () => {
      D.poly([-4, 0, -17, -10 - k, -36, -4 - k * 1.3, -18, -1 - k * 0.6], C.white, 2); D.poly([4, 0, 17, -10 - k, 36, -4 - k * 1.3, 18, -1 - k * 0.6], C.white, 2);
      D.line([-29, -6 - k * 1.2, -36, -4 - k * 1.3], INK, 4); D.line([29, -6 - k * 1.2, 36, -4 - k * 1.3], INK, 4);
      D.ell(0, 0, 13, 6, C.white, 2); D.poly([12, -2, 20, 1, 12, 3], C.yellow, 1.5); D.circ(8, -2, 1.3, EYE, 0);
    }, 0, o.dir || 1);
  }, { live: 1 });
  kind('crab', [-24, -26, 24, 6], (o, t) => {
    const k = S(t * 9 + o.p) * 2;
    for (let i = -1; i < 2; i++) { D.line([-8, -6, -17, -3 + i * 3 + k], INK, 2); D.line([8, -6, 17, -3 + i * 3 - k], INK, 2); }
    D.circ(-15, -15 - k, 4.6, C.red, 2); D.circ(15, -15 + k, 4.6, C.red, 2); D.ell(0, -8, 12, 7.5, C.red, 2);
    D.line([-3, -14, -3, -19], INK, 1.6); D.line([4, -14, 4, -19], INK, 1.6); D.circ(-3, -20, 2, C.white, 1.3); D.circ(4, -20, 2, C.white, 1.3);
  }, { live: 1 });
  kind('sheep', [-32, -44, 36, 8], (o, t) => {
    const n = S(t * 1.2 + o.p) > 0 ? 8 : 0, col = o.goat ? C.tan : C.white;
    D.shade(0, 1, 22, 4.5); [-11, -5, 7, 12].forEach((x) => D.line([x, -9, x, 0], INK, 3.4));
    if (o.goat) D.rr(-18, -26, 34, 18, 8, col, 2.2); else D.puff(-1, -18, 17, 10, 9, col, 2.2);
    D.ell(19, -25 + n, 7, 8.5, o.goat ? C.cream : C.bark, 2); D.circ(20, -27 + n, 1.4, C.white, 0);
    if (o.goat) { D.line([15, -33 + n, 9, -41 + n], INK, 2.6); D.line([19, -34 + n, 15, -42 + n], INK, 2.6); D.line([20, -17 + n, 20, -12 + n], INK, 2.4); } else D.line([13, -28 + n, 9, -25 + n], INK, 4);
  }, { live: 1 });
  kind('hen', [-18, -32, 20, 6], (o, t) => {
    const n = S(t * 7 + o.p) > 0.3 ? 9 : 0;
    D.line([-2, -6, -2, 0], C.orange, 2); D.line([3, -6, 3, 0], C.orange, 2);
    D.soft([-17, -21, -6, -13, 8, -20, 9, -3, -9, -3], o.col, 2); D.circ(9, -20 + n, 5, o.col, 2); D.circ(9, -26 + n, 2.6, C.red, 1.2); D.poly([13, -21 + n, 18, -19 + n, 13, -17 + n], C.yellow, 1.2); D.circ(10.5, -21 + n, 1.1, EYE, 0);
  }, { live: 1 });
})();
