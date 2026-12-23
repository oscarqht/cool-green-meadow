// Working harbour, beach and funfair scenery.
(() => {
  const T = globalThis.Town, { D, C, INK, P, F, kind, pick, dark, light, by, on } = T, S = Math.sin, PI = Math.PI;
  const FOAM = '#e6f8ff';
  const swap = (pts, turn) => (turn ? pts.map(([u, v]) => [v, u]).reverse() : pts);
  const hull = (l, w) => [[-l / 2, -w / 2], [l * 0.28, -w / 2], [l / 2, 0], [l * 0.28, w / 2], [-l / 2, w / 2]];
  const ripple = (l, w, turn, t) => { for (let i = 0; i < 2; i++) { const u = (t * 0.35 + i / 2) % 1; D.poly(swap(hull(l + 14 + u * 30, w + 14 + u * 30), turn).flatMap((p) => P(...p)), 0, 0); D.ctx().strokeStyle = FOAM; D.ctx().lineWidth = 3.4 * (1 - u) * Math.min(1, u * 6) + 0.1; D.ctx().stroke(); } };
  // Everything on a boat is placed by distance along and across the deck.
  const deck = (o) => (a, b, z, fn) => on(o.turn ? b : a, o.turn ? a : b, z, fn);
  const slab = (o, a, b, l, w, z0, z1, col, top) => T.box(o.turn ? w : l, o.turn ? l : w, z0, z1, col, top, o.turn ? b : a, o.turn ? a : b);
  const bob = (o, t, size, fn) => D.at(0, S(t * 1.5) * size, fn, S(t * 1.1) * 0.022);

  kind('boat', [-130, -186, 130, 78], (o, time) => {
    const t = time + o.p, at = deck(o); ripple(156, 54, o.turn, t);
    bob(o, t, 4, () => {
      T.cached('boat' + o.col + o.cab + !!o.turn + o.name, [-118, -176, 118, 78], () => {
        T.prism(swap(hull(156, 54), o.turn), -10, 20, o.col, C.tan, { taper: 0.86 }); T.prism(swap(hull(158, 56), o.turn), 18, 26, C.white, C.tan);
        slab(o, -36, 0, 46, 34, 26, 62, C.white, o.cab); slab(o, -36, 0, 54, 42, 62, 68, o.cab);
        const side = o.turn ? T.right : T.left, end = o.turn ? T.left : T.right;
        at(-36, 0, 26, () => { const [w, d] = o.turn ? [34, 46] : [46, 34]; side(w, d, () => { D.rect(6, -28, 14, 14, C.sky, 2); D.rect(26, -28, 14, 14, C.sky, 2); }); end(w, d, () => D.rect(8, -28, 18, 15, C.sky, 2)); });
        const [mx, my] = o.turn ? P(0, 14, 26) : P(14, 0, 26); D.limb([mx, my, mx, my - 112], C.brown, 3.6); D.line([mx, my - 108, ...(o.turn ? P(0, 76, 28) : P(76, 0, 28))], INK, 1.7); D.line([mx, my - 108, ...(o.turn ? P(0, -76, 28) : P(-76, 0, 28))], INK, 1.7);
        slab(o, 34, -6, 20, 18, 26, 38, C.sky, C.white); at(34, -6, 40, () => { T.fish(-3, -1, 0.7, C.grey); T.fish(4, 3, 0.7, C.pink); });
        D.at(...(o.turn ? P(0, 14, 78) : P(14, 0, 78)), () => D.soft([0, 0, 16, 6, 14, 42, 2, 50, -10, 40, -8, 8], C.sage, 2));
        const n = o.turn ? P(28, -34, 5) : P(-34, 28, 5); D.ctx().save(); D.ctx().translate(...n); D.ctx().transform(T.A, o.turn ? -T.B : T.B, 0, 1, 0, 0); D.text(o.name, 0, 2, 12, C.white); D.ctx().restore();
      });
      const m = o.turn ? P(0, 14, 138) : P(14, 0, 138); D.flag(...m, 30, 15, o.cab, t, C.white);
      if (o.crew) at(56, 0, 26, () => T.person({ ...o.crew, noShade: 1 }, time));
    });
  }, { live: 1, foot: (o) => (o.turn ? [62, 166] : [166, 62]), placement: [-118, -186, 118, 78] });
  kind('rowboat', [-90, -104, 90, 52], (o, time) => {
    const t = time + o.p, at = deck(o), k = S(t * 2.4); ripple(84, 34, o.turn, t);
    bob(o, t, 3, () => {
      T.prism(swap(hull(84, 34), o.turn), -7, 12, o.col, C.bark, { taper: 0.84 }); slab(o, -22, 0, 9, 30, 10, 13, C.tan); slab(o, 10, 0, 9, 30, 10, 13, C.tan);
      at(-4, 0, 9, () => T.person({ ...o.crew, act: 'sit', noShade: 1 }, time));
      for (const s of [-1, 1]) { const a = P(o.turn ? s * 14 : 0, o.turn ? 0 : s * 14, 16), b = P(o.turn ? s * 46 : k * 16, o.turn ? k * 16 : s * 46, -4 + Math.max(0, S(t * 2.4 + 1.5)) * 14); D.limb([...a, ...b], C.tan, 3); D.ell(...b, 7, 4, C.tan, 1.8, 0.5); }
    });
  }, { live: 1, foot: (o) => (o.turn ? [50, 88] : [88, 50]) });
  kind('yacht', [-104, -228, 92, 56], (o, time) => {
    const t = time + o.p, k = S(t * 1.2) * 7; ripple(110, 38, 0, t);
    bob(o, t, 4, () => {
      T.prism(hull(110, 38), -8, 18, o.col, C.tan, { taper: 0.84 }); D.limb([0, -14, 0, -206], C.white, 3.4);
      D.soft([4, -200, 4, -200, 30 + k, -110, 62, 0, 62, 0, 4, -34, 4, -34], C.white, 2.5); D.poly([5, -96, 30 + k, -86, 36 + k, -66, 5, -78], o.sail, 1.8); D.soft([-5, -186, -5, -186, -30 + k * 0.6, -96, -58, -40, -58, -40, -5, -34, -5, -34], o.sail, 2.5);
      on(-34, 4, 16, () => T.person({ ...o.crew, act: 'binoc', noShade: 1 }, time)); D.flag(0, -206, 26, 12, C.red, t);
    });
  }, { live: 1, foot: [120, 50] });
  kind('steamer', [-246, -262, 236, 142], (o, time) => {
    const t = time + o.p; ripple(390, 104, 0, t);
    bob(o, t, 3, () => {
      T.cached('steamer', [-226, -214, 226, 142], () => {
        const windows = (w, d, z, round) => on(-14, 0, z, () => { T.left(w, d, () => { for (let x = 14; x < w - 8; x += 25) round ? D.circ(x, -14, 6, C.sky, 2) : D.rect(x - 7, -25, 15, 15, C.sky, 2); }); T.right(w, d, () => { for (let x = 14; x < d - 6; x += 22) D.rect(x - 6, -25, 13, 15, C.sky, 2); }); });
        T.prism(hull(390, 104), -12, 34, C.navy, C.tan, { taper: 0.9 }); T.prism(hull(392, 106), 32, 40, C.red, C.tan);
        T.box(250, 78, 40, 74, C.white, C.tan, -14, 0); windows(250, 78, 40, 0); T.box(170, 54, 74, 106, C.white, C.yellow, -14, 0); windows(170, 54, 74, 0);
        for (const u of [-64, 0]) on(u, 0, 106, () => { T.prism(T.ring(16, 12), 0, 52, C.red); T.prism(T.ring(16.5, 12), 34, 52, INK, C.bark); });
        T.box(34, 44, 106, 128, C.white, C.red, 52, 0); D.limb(F([146, 0, 40], [146, 0, 150]), C.brown, 3.4);
        for (const u of [-90, -50, -10, 30]) on(u, 52, 14, () => D.circ(0, 0, 8, 0, 6)); on(-10, 53, 4, () => { D.ctx().transform(T.A, T.B, 0, 1, 0, 0); D.text('SEA BISCUIT', 0, 6, 16, C.white); });
      });
      for (const u of [-64, 0]) on(u, 0, 160, () => T.K.smoke.d({ p: u * 0.1 }, t));
      o.crew.forEach((c, i) => on(108 - i * (T.heads ? 30 : 19), 47, 40, () => D.at(0, 0, () => T.person({ ...c, noShade: 1 }, time), 0, 0.72)));
      on(146, 0, 150, () => D.flag(0, 0, 34, 17, C.yellow, t, C.red));
    });
  }, { live: 1, foot: [394, 112] });
  kind('buoy', [-26, -64, 26, 18], (o, time) => { const t = time + o.p; D.ell(0, 2, 21, 8, 0, 0); D.at(0, S(t * 1.7) * 4, () => { D.poly([-15, 0, 15, 0, 6, -32, -6, -32], C.red, 2.4); D.poly([-11, -11, 11, -11, 8, -21, -8, -21], C.white, 1.8); D.line([0, -32, 0, -42], INK, 3); D.circ(0, -46, 6, T.mix(C.orange, C.yellow, Math.round(T.ease(S(t * 2.4) + 0.5) * 8) / 8), 2); D.ell(0, 0, 19, 7, C.red, 2.4); }, S(t * 1.3) * 0.14); }, { live: 1, foot: [26, 26] });
  kind('whale', [-130, -170, 130, 42], (o, time) => {
    const u = ((time + o.p) * 0.12) % 1, up = Math.min(1, S(u * PI) * 1.8), g = D.ctx();
    g.save(); g.beginPath(); g.rect(-130, -170, 260, 180); g.clip();
    D.at(0, (1 - up) * 76, () => { T.spot('whale', -4, -16, 90, 40, o); D.soft([-92, 30, -80, -30, -20, -62, 44, -50, 84, -8, 80, 40], C.blue, 2.8); D.soft([10, 30, 30, -6, 76, -4, 78, 40], C.white, 2.2); D.circ(48, -20, 4, C.white, 1.8); D.circ(49, -20, 2, INK, 0); D.arc(62, -14, 14, 0.5, 2.2, 0, 2.2); D.at(-88, 4, () => { D.soft([0, 0, -30, -40, -12, -42, 0, -24, 12, -46, 28, -38, 8, 6], C.blue, 2.5); }, S(time * 2) * 0.2 - 0.3); });
    if (up > 0.95) for (let i = 0; i < 9; i++) { const k = (time * 0.9 + i / 9) % 1, s = (i % 3) - 1; D.circ(6 + s * k * 34, -50 - S(k * 2.4) * 82, 6 - k * 2, FOAM, 1.8); }
    g.restore(); D.ell(0, 8, 96, 14, 0, 0); g.strokeStyle = FOAM; g.lineWidth = 5; g.stroke();
  }, { live: 1, foot: [150, 60] });

  kind('crane', [-206, -300, 190, 130], (o, time) => {
    const t = time + o.p, a = S(t * 0.35) * 0.95 + 0.4, dir = [S(a), Math.cos(a)], tip = P(dir[0] * 150, dir[1] * 150, 236), drop = 96 + S(t * 0.7) * 44, sw = S(t * 1.6) * 7;
    T.cached('crane' + o.col, [-60, -225, 60, 50], () => {
      T.box(66, 66, 0, 18, C.stone, C.grey); const c = [[-20, -20], [20, -20], [20, 20], [-20, 20]], n = 6;
      for (let i = 0; i < n; i++) for (const [p, q] of [[c[0], c[1]], [c[0], c[3]], [c[3], c[2]], [c[2], c[1]]]) { const z0 = 18 + i * 29; D.limb(F([...p, z0], [...q, z0 + 29]), o.col, 2.4); D.limb(F([...p, z0 + 29], [...q, z0 + 29]), o.col, 2.4); }
      for (const p of c) D.limb(F([...p, 18], [...p, 194]), o.col, 4.4);
    });
    const jib = () => { const base = P(0, 0, 206), back = P(-dir[0] * 56, -dir[1] * 56, 214), peak = P(0, 0, 276); D.limb([...back, ...base], o.col, 6); D.limb([...base, ...peak], o.col, 5); D.limb([...base, ...tip], o.col, 6); D.line([...peak, ...tip], INK, 2); D.line([...peak, ...back], INK, 2); D.at(...back, () => D.rr(-14, -8, 28, 22, 3, C.grey, 2.4)); };
    T.box(52, 52, 194, 226, o.col, C.white); on(0, 0, 194, () => { T.left(52, 52, () => D.rect(8, -26, 34, 17, C.sky, 2)); T.right(52, 52, () => D.rect(8, -26, 34, 17, C.sky, 2)); }); jib();
    D.line([tip[0], tip[1], tip[0] + sw, tip[1] + drop], INK, 2.4); D.at(tip[0] + sw, tip[1] + drop, () => { D.line([-24, 22, 0, 0, 24, 22], INK, 2.2); D.rect(-25, 22, 50, 30, C.yellow, 2.6); for (let i = 1; i < 4; i++) D.line([-25 + i * 12.5, 24, -25 + i * 12.5, 50], INK, 1.6); });
  }, { live: 1, foot: [70, 70] });
  kind('container', [-84, -102, 84, 60], (o) => { D.poly(F([-54, 38], [66, 38], [66, -22], [-54, -22]), D.tone, 0); T.box(112, 50, 0, 50, o.col); T.left(112, 50, () => { for (let i = 1; i < 11; i++) D.line([i * 10.2, -47, i * 10.2, -3], INK, 2); }); T.right(112, 50, () => { D.line([25, -48, 25, -2], INK, 2.2); D.line([18, -30, 18, -18], C.white, 3); D.line([32, -30, 32, -18], C.white, 3); }); }, { still: by('col'), foot: [116, 54] });
  kind('pots', [-48, -60, 48, 30], () => { const pot = (x, y) => D.at(x, y, () => { D.arc(0, -8, 15, PI, 0, C.tan, 2.4); D.rect(-15, -8, 30, 9, C.tan, 2.2); for (let i = -1; i < 2; i++) { D.line([i * 8, -20, i * 8, 0], INK, 1.3); } D.line([-14, -12, 14, -12], INK, 1.3); D.circ(0, -4, 4, INK, 0); }); D.shade(0, 4, 40, 13); pot(-19, 0); pot(16, -4); pot(-1, 10); pot(-2, -21); D.circ(32, 8, 6, C.red, 2); }, { still: by(), foot: [50, 40] });
  kind('net', [-52, -30, 52, 26], (o) => { D.soft([-46, 6, -26, -18, 0, -10, 24, -20, 46, 2, 28, 18, -18, 18], o.col, 2.3); for (let i = -3; i < 4; i++) { D.line([i * 11 - 5, -7, i * 11 + 5, 11], INK, 1.2); D.line([i * 11 + 5, -7, i * 11 - 5, 11], INK, 1.2); } for (let i = 0; i < 5; i++) D.circ(-34 + i * 17, 10 - (i % 2) * 14, 4.5, C.orange, 1.7); }, { still: by('col'), foot: [60, 40] });
  kind('bollard', [-16, -34, 16, 10], () => { D.shade(0, 1, 12, 5); D.rect(-8, -22, 16, 22, C.bark, 2.3); D.ell(0, -23, 12, 6, C.grey, 2.3); D.line([-9, -10, 9, -7], C.tan, 5); }, { still: by(), foot: [16, 16] });
  kind('fishtable', [-74, -60, 74, 50], (o) => { const r = T.rng(o.seed); D.shade(2, 8, 54, 20); T.box(84, 40, 0, 20, C.white, FOAM); for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) { const [x, y] = P(-32 + i * 16, -12 + j * 12, 21); T.fish(x, y, 0.72, pick(r, [C.sky, C.grey, C.pink, C.orange])); } }, { still: by('seed'), foot: [88, 44] });
  kind('lighthouse', [-150, -400, 150, 60], () => {
    T.prism(T.ring(62, 14), -6, 16, C.grey, C.stone); const seg = (z0, z1, a, b, c) => { const n = 16, r0 = T.ring(a, n), r1 = T.ring(b, n); D.poly([-a * 1.16, -z0, -b * 1.16, -z1, b * 1.16, -z1, a * 1.16, -z0], c, 2.6); D.ell(0, -z1, b * 1.16, b * 0.8, c, 2.4); return r0 && r1; };
    D.ell(0, -16, 47, 32, C.white, 2.6); for (let i = 0; i < 6; i++) seg(16 + i * 40, 56 + i * 40, 41 - i * 2.8, 38.2 - i * 2.8, i % 2 ? C.red : C.white);
    D.rr(-12, -30, 24, 42, 12, C.navy, 2.5); for (const z of [110, 190]) D.rr(-7, -z - 22, 14, 22, 7, C.navy, 2.2); D.ell(0, -256, 40, 24, C.bark, 2.6); D.rect(-20, -304, 40, 46, C.yellow, 2.6); D.line([0, -304, 0, -258], INK, 2); D.line([-34, -270, 34, -270], INK, 3); for (let i = -3; i < 4; i++) D.line([i * 11, -270, i * 11, -254], INK, 2); D.poly([-27, -304, 27, -304, 0, -340], C.red, 2.6); D.circ(0, -344, 6, C.yellow, 2.2);
  }, { still: by(), foot: [126, 126], over(o, t) { const a = t * 0.8, x = Math.cos(a), w = 20 + Math.abs(S(a)) * 10; D.poly([0, -282, x * 146, -282 - w, x * 146, -282 + w], '#ffe98f', 0); D.circ(0, -282, 9 + S(t * 3) * 1.5, '#fffbe0', 2.2); } });
  kind('rock', [-50, -52, 50, 24], (o) => { const r = T.rng(o.seed), h = 24 + r() * 20; D.poly([-42, 8, -34, -h * 0.6, -8, -h, 16, -h * 0.8, 40, -4, 30, 16, -20, 18], C.grey, 2.6); D.poly([-8, -h, 16, -h * 0.8, 6, 0, -14, -6], C.stone, 1.8); D.line([-24, 12, -10, 14], C.dark, 4); }, { still: by('seed'), foot: [60, 50] });

  // ---- Beach
  kind('shade', [-64, -112, 72, 44], (o) => { D.poly(F([-20, -8], [46, -8], [46, 26], [-20, 26]), o.towel, 2.3); D.line(F([-20, 9], [46, 9]), C.white, 5); D.shade(0, 3, 40, 13); D.limb([-8, 0, 0, -84], C.white, 3); T.parasol(1, -64, 52, o.col); }, { still: by('col', 'towel'), foot: [72, 46] });
  kind('sunbather', [-56, -68, 56, 34], (o, t) => { D.poly(F([-38, -16], [38, -16], [38, 16], [-38, 16]), o.towel, 2.3); D.at(0, -6, () => { if (T.heads) { D.rr(-24, -14, 34, 17, 7, C.white, 2.1); D.at(-7, -20, () => { T.face(0, 0, 1.45, o, t); D.rr(-5.6, -7, 11, 7, 3, INK, 1); D.rr(7.6, -7, 9, 7, 3, INK, 1); }, -0.42 + S(t * 1.1 + o.p) * 0.07, 0.86); return; } const k = S(t * 2 + o.p) * 2; D.limb([8, 4, 28, 14 + k], o.skin, 6); D.limb([8, 0, 32, 11 - k], o.skin, 6); D.ell(-2, -2, 15, 8, o.top, 2.2, 0.55); D.at(-21, -14, () => { T.face(0, 0, 0.92, o, t); D.rr(-3.6, -4.6, 7, 5, 2, INK, 1); D.rr(5, -4.6, 6, 5, 2, INK, 1); }, -0.5); }); }, { live: 1, foot: [78, 34], placement: [-56, -34, 56, 34] });
  kind('hut', [-62, -128, 58, 50], (o) => {
    D.poly(F([-34, 38], [42, 38], [42, -28], [-34, -28]), D.tone, 0); T.box(64, 56, 0, 66, o.col); T.left(64, 56, () => { for (let i = 1; i < 6; i++) D.line([i * 10.6, -64, i * 10.6, -2], C.white, 3.4); D.rr(20, -46, 24, 46, 3, C.white, 2.3); D.circ(38, -22, 2.4, INK, 0); });
    D.poly(F([-32, 28, 66], [32, 28, 66], [0, 28, 98]), o.col, 2.4); D.poly(F([36, 32, 63], [36, -32, 63], [0, -32, 102], [0, 32, 102]), C.stone, 2.5); D.poly(F([-36, 32, 63], [0, 32, 102], [36, 32, 63], [30, 32, 63], [0, 32, 94], [-30, 32, 63]), C.white, 2);
  }, { still: by('col'), foot: [68, 60] });
  kind('sandcastle', [-60, -86, 60, 40], () => { const s = C.sand, tw = (u, v, r, h) => on(u, v, 0, () => { T.prism(T.ring(r, 10), 0, h, s, s, { taper: 1.15 }); T.ring(r - 1, 6).forEach(([a, b]) => T.box(5, 5, h, h + 6, s, s, a, b)); }); D.shade(0, 6, 50, 24); tw(-20, -20, 13, 40); T.box(42, 8, 0, 22, s, s, 0, -20); tw(22, -20, 12, 32); T.box(24, 24, 0, 46, s, s); tw(-22, 20, 12, 30); T.box(42, 8, 0, 20, s, s, 0, 22); on(0, 27, 0, () => D.arc(0, 0, 6, PI, 0, INK, 0)); tw(22, 22, 12, 26); D.line([0, -46, 0, -66], INK, 2.2); D.poly([0, -66, 15, -61, 0, -56], C.red, 1.8); }, { still: by(), foot: [74, 74] });
  kind('bucket', [-26, -38, 34, 14], (o) => { D.shade(4, 1, 20, 6); D.poly([-15, -22, 9, -22, 6, 0, -12, 0], o.col, 2.2); D.ell(-3, -22, 12, 4, C.sand, 1.9); D.arc(-3, -22, 12, PI, 0, 0, 1.6); D.limb([15, 2, 24, -18], C.yellow, 3); D.ell(14, 3, 6, 4, C.yellow, 1.8); }, { still: by('col'), foot: [30, 20] });
  kind('volley', [-120, -150, 120, 80], (o, t) => {
    D.limb(F([0, -78, 0], [0, -78, 92]), C.white, 4); const net = F([0, -78, 88], [0, 78, 88], [0, 78, 52], [0, -78, 52]); D.poly(net, 0, 2.4); for (let i = 1; i < 10; i++) D.line(F([0, -78 + i * 15.6, 88], [0, -78 + i * 15.6, 52]), INK, 1); for (const z of [64, 76]) D.line(F([0, -78, z], [0, 78, z]), INK, 1); D.limb(F([0, 78, 0], [0, 78, 92]), C.white, 4);
    const u = (t * 0.55) % 2, k = u < 1 ? u : 2 - u; on(-66 + k * 132, 0, 62 + S((u % 1) * PI) * 58, () => { D.circ(0, 0, 10, C.white, 2.3); D.arc(-4, 0, 9, -1, 1, 0, 1.6); D.arc(5, 0, 9, 2.1, 4.2, 0, 1.6); });
  }, { live: 1, foot: [14, 160] });
  kind('lifeguard', [-46, -166, 46, 34], (o, t) => { for (const [u, v] of [[-18, -18], [18, -18], [-18, 18], [18, 18]]) D.limb(F([u * 1.3, v * 1.3, 0], [u, v, 62]), C.white, 4); D.limb(F([-22, 22, 26], [22, 22, 40]), C.white, 3); T.box(46, 46, 62, 68, C.red, C.tan); on(0, -4, 68, () => T.person({ ...o.crew, act: 'binoc', noShade: 1 }, t)); T.box(44, 4, 72, 88, C.white, C.red, 0, 21); }, { live: 1, foot: [54, 54] });
  kind('surfboard', [-20, -92, 22, 10], (o) => { D.shade(0, 0, 14, 5); D.ell(0, -42, 12, 43, o.col, 2.5, 0.06); D.line([-2, -80, 3, -6], C.white, 4); }, { still: by('col'), foot: [16, 12] });
  kind('swimmer', [-46, -60, 46, 34], (o, time) => {
    const t = time + o.p, k = S(t * 3); D.at(0, S(t * 1.8) * 3, () => {
      if (o.ring) { D.ell(0, 0, 24, 11, o.ring, 2.4); D.ell(0, -1, 12, 5, C.sky, 1.8); if (!T.heads) D.limb([-8, -8, -18, -10 + k * 3], o.skin, 4.4); if (!T.heads) D.limb([8, -8, 18, -10 - k * 3], o.skin, 4.4); }
      else if (!T.heads) { D.limb([-8, -2, -26, -14 - k * 10], o.skin, 4.6); D.limb([8, -2, 26, -14 + k * 10], o.skin, 4.6); }
      if (T.heads) D.at(0, 0, () => T.face(0, -17, 1.2, o, time), k * 0.1); else T.face(0, -17, 1.05, o, time);
    }); D.arc(0, 1, 26, 0.3, PI - 0.3, 0, 0); D.ctx().strokeStyle = FOAM; D.ctx().lineWidth = 3; D.ctx().stroke();
  }, { live: 1, foot: [40, 30] });
  kind('surfer', [-66, -110, 66, 30], (o, time) => { const t = time + o.p; D.soft([-60, 12, -40, -18, 0, -24, 44, -6, 60, 14, 0, 22], FOAM, 2.3); D.at(0, -16 + S(t * 2) * 4, () => { D.ell(0, 3, 38, 6, o.board, 2.4); T.person({ ...o.crew, act: 'dance', noShade: 1 }, time); }, S(t * 1.6) * 0.12); for (let i = 0; i < 5; i++) { const u = (t * 0.9 + i / 5) % 1; D.circ(-44 - u * 14, 2 - S(u * PI) * 22, 3.4, C.white, 1.3); } }, { live: 1, foot: [70, 40] });

  // ---- Funfair
  kind('wheel', [-222, -448, 222, 60], (o, t) => {
    const R = 176, cy = -238, cols = [C.red, C.yellow, C.sky, C.pink, C.lime, C.orange], n = 12, g = D.ctx();
    D.shade(0, 8, 130, 34); D.limb([-34, -22, 0, cy], C.dark, 7); D.limb([64, -22, 0, cy], C.dark, 7);
    D.at(0, cy, () => {
      const ring = (r, w, c) => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.strokeStyle = INK; g.lineWidth = w + T.LINE * 2; g.stroke(); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
      for (let i = 0; i < n; i++) { const a = t * 0.16 + (i / n) * PI * 2; D.limb([0, 0, Math.cos(a) * R, S(a) * R], C.white, 2.6); }
      ring(R, 6, C.red); ring(R - 24, 3, C.yellow);
      for (let i = 0; i < n * 2; i++) { const a = t * 0.16 + (i / n) * PI; D.circ(Math.cos(a) * (R - 12), S(a) * (R - 12), 4.4, T.mix(C.white, C.yellow, Math.round(T.ease(S(t * 2.4 + i * 2) + 0.5) * 8) / 8), 1.6); }
    });
    for (let i = 0; i < n; i++) {
      const a = t * 0.16 + (i / n) * PI * 2, c = cols[i % 6];
      D.at(Math.cos(a) * R, cy + S(a) * R, () => { D.line([0, 0, -17, 14], INK, 2); D.line([0, 0, 17, 14], INK, 2); for (const s of [-8, 8]) T.face(s, 11, 0.74, i * 2 + (s > 0 ? 1 : 0), t); D.soft([-23, 18, 23, 18, 20, 40, -20, 40], c, 2.3); D.poly([-21, 1, 21, 1, 0, -12], c, 2.2); }, S(t * 1.6 + i) * 0.08);
    }
    D.limb([-64, 24, 0, cy], C.green, 8); D.limb([34, 24, 0, cy], C.green, 8); D.circ(0, cy, 19, C.yellow, 3); D.puff(0, cy, 9, 9, 6, C.red, 2); T.box(130, 40, 0, 16, C.pink, C.white, 10, 10);
  }, { live: 1, foot: [150, 80] });
  kind('carousel', [-128, -250, 128, 82], (o, t) => {
    T.prism(T.ring(94, 16), 0, 14, C.red, C.cream); const cols = [C.white, C.tan, C.sky, C.pink, C.yellow, C.white, C.sage, C.orange], list = [];
    for (let i = 0; i < 8; i++) { const a = t * 0.6 + (i / 8) * PI * 2; list.push({ u: Math.cos(a) * 72, v: S(a) * 72, i }); }
    const horse = ({ u, v, i }) => on(u, v, 14, () => { const up = 16 + S(t * 2.6 + i * 1.7) * 9; D.limb([0, 0, 0, -122], C.yellow, 3); D.at(0, -up, () => { T.spot('horse', 0, -16, 26, 18, { p: i }); for (const x of [-11, -6, 8, 13]) D.limb([x, -8, x + 5, 5], cols[i], 3); D.rr(-17, -22, 34, 16, 8, cols[i], 2.2); D.soft([9, -16, 14, -40, 30, -36, 28, -26, 19, -24, 18, -12], cols[i], 2.2); D.line([10, -20, 12, -38], [C.red, C.bark][i % 2], 5); D.soft([-16, -20, -28, -14, -24, 2, -17, -8], [C.red, C.bark][i % 2], 1.8); D.rect(-6, -25, 13, 8, C.red, 1.8); D.circ(23, -33, 1.4, INK, 0); if (i % 2) { if (T.heads) T.face(1, -39, 1, i, t); else { D.rr(-5, -42, 11, 18, 5, C.sky, 2); T.face(1, -50, 0.78, i, t); } } }, 0, -S(t * 0.6 + (i / 8) * PI * 2) + Math.cos(t * 0.6 + (i / 8) * PI * 2) > 0 ? -1 : 1); });
    list.sort((a, b) => a.u + a.v - b.u - b.v); list.filter((h) => h.u + h.v < 0).forEach(horse); T.prism(T.ring(22, 12), 14, 134, C.pink); for (let i = 0; i < 4; i++) D.circ(-15 + i * 10, -70 + (i % 2) * 14, 6, C.sky, 1.8); list.filter((h) => h.u + h.v >= 0).forEach(horse);
    const n = 16, top = P(0, 0, 206), rim = Array.from({ length: n }, (_, i) => { const a = t * 0.6 + (i / n) * PI * 2; return [Math.cos(a) * 104, S(a) * 104]; });
    rim.map((a, i) => [a, rim[(i + 1) % n], i]).sort((p, q) => p[0][0] + p[0][1] - q[0][0] - q[0][1]).forEach(([a, b, i]) => { D.poly([...F([...a, 142], [...b, 142]), ...top], i % 2 ? C.white : C.red, 2.2); if (a[0] + a[1] + b[0] + b[1] > 0) { const p = P(...a, 142), q = P(...b, 142); D.poly([...p, ...q, q[0], q[1] + 9, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 17, p[0], p[1] + 9], C.yellow, 1.8); } });
    D.circ(top[0], top[1] - 4, 7, C.yellow, 2.3); D.flag(top[0], top[1] - 32, 26, 14, C.sky, t); D.line([top[0], top[1] - 10, top[0], top[1] - 32], INK, 2.6);
  }, { live: 1, foot: [192, 192] });
  kind('slide', [-86, -290, 86, 58], () => {
    D.shade(0, 6, 74, 32); const n = 9; for (let i = 0; i < n; i++) { const a = 48 - i * 3, b = a - 3, y = -i * 22; D.poly([-a, y, a, y, b, y - 22, -b, y - 22], i % 2 ? C.white : C.red, 2.2); }
    for (let i = 0; i < 4; i++) { const y = -168 + i * 48, w = 36 + i * 7; const p = [-w, y, -w * 0.4, y + 22, w * 0.5, y + 26, w + 6, y + 14]; D.tube(p, C.sky, 12.4, 40); } D.tube([-58, 18, -20, 30], C.sky, 11.5);
    D.poly([-34, -198, 34, -198, 0, -250], C.yellow, 2.6); D.rr(-9, -224, 18, 22, 8, INK, 1.5); D.rr(-12, -30, 24, 30, 11, C.navy, 2.3);
  }, { still: by(), foot: [100, 100], over: (o, t) => { D.line([0, -250, 0, -276], INK, 3); D.flag(0, -278, 34, 16, C.red, t, C.white); } });
  kind('bigtop', [-128, -220, 128, 94], (o, t) => {
    T.cached('bigtop' + o.col, [-128, -190, 128, 94], () => { const n = 12, r = T.ring(92, n), r2 = T.ring(100, n), top = P(0, 0, 150); D.poly(T.ring(104, n).flatMap((p) => P(p[0] + 8, p[1] + 4)), D.tone, 0); T.prism(r, 0, 62, C.white); r.forEach((a, i) => { const b = r[(i + 1) % n]; if (i % 2 && a[0] + a[1] + b[0] + b[1] > 0) D.poly(F([...a, 0], [...b, 0], [...b, 62], [...a, 62]), o.col, 2); }); r2.map((a, i) => [a, r2[(i + 1) % n], i]).sort((p, q) => p[0][0] + p[0][1] - q[0][0] - q[0][1]).forEach(([a, b, i]) => { D.poly([...F([...a, 60], [...b, 60]), ...top], i % 2 ? o.col : C.white, 2.3); }); D.poly([-20, 66, 20, 66, 0, 8], INK, 2); D.poly([-20, 66, 0, 8, -8, 64], o.col, 2); D.poly([20, 66, 0, 8, 8, 64], o.col, 2); });
    D.line([0, -150, 0, -186], INK, 3.4); D.flag(0, -188, 38, 19, C.yellow, t, C.red);
  }, { live: 1, foot: [184, 184] });
  kind('swingship', [-134, -200, 128, 48], (o, t) => {
    const a = S(t * 1.5) * 0.62; D.shade(0, 6, 90, 22); D.limb([-56, -12, 0, -178], C.plum, 7); D.limb([56, -12, 0, -178], C.plum, 7);
    D.at(0, -178, () => { D.limb([0, 0, -46, 112], C.yellow, 3.4); D.limb([0, 0, 46, 112], C.yellow, 3.4); for (let i = 0; i < 5; i++) { const x = -44 + i * 22; T.face(x, 97 - (T.heads ? Math.abs(S(t * 3 + i)) * 4 : 0), 0.86, i + 3, t); if (!T.heads) D.limb([x - 4, 112, x - 9, 88 - Math.abs(a) * 14], [C.red, C.sky, C.white][i % 3], 3); } D.soft([-88, 88, -60, 112, 60, 112, 88, 88, 62, 146, -62, 146], C.terra, 2.6); D.line([-62, 122, 62, 122], C.yellow, 4); D.puff(86, 90, 8, 8, 6, C.yellow, 2); }, a);
    D.limb([-72, 18, 0, -178], C.plum, 7.5); D.limb([72, 18, 0, -178], C.plum, 7.5); D.circ(0, -178, 11, C.yellow, 2.6);
  }, { live: 1, foot: [150, 70] });
  kind('booth', [-60, -128, 60, 44], (o, t) => {
    T.box(62, 50, 0, 68, o.col, C.white); T.left(62, 50, () => { D.rect(6, -58, 50, 30, INK, 2); D.rect(4, -28, 54, 5, C.white, 1.8); D.rr(4, -20, 54, 15, 3, C.white, 1.8); D.text(o.text, 31, -12, 11, C.red); });
    on(0, 24, 30, () => { const g = D.ctx(); g.save(); g.beginPath(); g.rect(-19, -30, 38, 32); g.clip(); D.at(T.heads ? -10 : 0, T.heads ? 10 : 32, () => T.person({ ...o.vendor, noShade: 1 }, t), 0, T.heads ? 0.72 : 1); g.restore(); });
    for (let i = 0; i < 6; i++) { const a = -34 + i * 11.4; D.poly(F([a, -28, 86], [a + 11.4, -28, 86], [a + 11.4, 38, 70], [a, 38, 70]), i % 2 ? C.white : o.awn, 2); }
    if (o.pop) for (let i = 0; i < 6; i++) { const u = (t * 0.8 + i / 6) % 1; D.circ(-14 + i * 6 + u * 6, -88 - S(u * PI) * 28, 4.4, C.cream, 1.6); }
  }, { live: 1, foot: [68, 62] });
  kind('van', [-86, -124, 86, 56], (o, t) => {
    T.cached('van', [-86, -124, 86, 56], () => { D.shade(4, 8, 66, 24); T.box(104, 46, 10, 40, C.pink); T.box(76, 46, 40, 78, C.white, C.pink, -14, 0); on(-14, 0, 40, () => T.left(76, 46, () => { D.rect(10, -32, 50, 25, C.navy, 2.2); D.rect(6, -7, 58, 5, C.white, 1.8); })); T.right(104, 46, () => { D.poly([4, -39, 42, -39, 42, -44, 4, -44], C.sky, 2); D.circ(9, -22, 5, C.yellow, 2); D.circ(37, -22, 5, C.yellow, 2); }); for (const u of [-30, 34]) on(u, 23, 10, () => { D.circ(0, 0, 11, INK, 2); D.circ(0, 0, 5, C.white, 1.5); }); on(-14, 0, 78, () => { D.poly([-11, -8, 11, -8, 0, 14], C.tan, 2.3); D.puff(0, -18, 12, 9, 7, C.pink, 2.3); D.circ(2, -31, 4, C.red, 1.8); }); });
    on(-18, 23, 44, () => { const g = D.ctx(); g.save(); g.beginPath(); g.rect(-16, -32, 32, 28); g.clip(); D.at(T.heads ? -15 : 0, T.heads ? 5 : 30, () => T.person({ ...o.vendor, noShade: 1 }, t), 0, T.heads ? 0.55 : 1); g.restore(); });
    for (let i = 0; i < 6; i++) { const a = -50 + i * 11.5; D.poly(F([a, 23, 78], [a + 11.5, 23, 78], [a + 11.5, 42, 68 + S(t * 3 + i)], [a, 42, 68 + S(t * 3 + i)]), i % 2 ? C.white : C.red, 1.9); }
  }, { live: 1, foot: [110, 56] });
  const TRAM_BOUNDS = [-160, -180, 160, 104];
  kind('tram', TRAM_BOUNDS, (o, t) => {
    T.cached('tram' + o.col, TRAM_BOUNDS, () => { D.poly(F([-6, 118], [36, 118], [36, -118], [-6, -118]), D.tone, 0); T.box(50, 232, 8, 44, o.col); T.box(50, 232, 44, 80, C.white, 0); T.box(56, 240, 80, 90, o.col, C.cream); T.right(50, 232, () => { for (let i = 0; i < 6; i++) { D.rect(10 + i * 37, -74, 28, 25, C.sky, 2.2); D.ctx().save(); D.ctx().beginPath(); D.ctx().rect(11 + i * 37, -73, 26, 23); D.ctx().clip(); T.face(24 + i * 37, -57, 0.82, i + 1, 0); D.ctx().restore(); } D.line([4, -30, 228, -30], C.yellow, 4); for (const x of [34, 72, 160, 198]) D.circ(x, -6, 9, INK, 1.5); D.text('PROMENADE', 116, -18, 13, C.white); }); T.left(50, 232, () => { D.rect(7, -74, 36, 27, C.sky, 2.2); D.circ(25, -24, 6, C.yellow, 2.2); }); });
    D.line([0, -90, 14, -112, 0, -122], INK, 3); if (S(t * 7) > 0.7) D.puff(0, -122, 5, 5, 6, C.yellow, 1.4);
  }, { live: 1, foot: [56, 240], placement: [-160, -128, 160, 104] });

  // ---- In the sky
  kind('balloon', [-86, -240, 86, 30], (o, t) => D.at(0, S(t * 0.7 + o.p) * 12, () => {
    const cs = [o.a, C.white, o.b, C.white, o.a]; D.line([-46, -92, -15, -14], INK, 2); D.line([46, -92, 15, -14], INK, 2); D.circ(0, -150, 76, o.a, 2.8);
    [76, 46, 16].forEach((w, i) => D.ell(0, -150, w, 76, cs[i], 2.4)); D.poly([-54, -97, 54, -97, 16, -58, -16, -58], o.a, 2.6); D.poly([-22, -97, 22, -97, 7, -58, -7, -58], o.b, 2.2);
    D.at(0, T.heads ? -12 : 8, () => T.person({ ...o.crew, act: 'wave', noShade: 1 }, t), 0, 0.72); D.rr(-20, -16, 40, 28, 5, C.tan, 2.6); D.line([-19, -7, 19, -7], INK, 1.6); D.line([-19, 2, 19, 2], INK, 1.6);
  }), { live: 1 });
  kind('kite', [-70, -44, 60, 210], (o, t) => { const x = S(t * 1.3 + o.p) * 14, y = Math.cos(t * 1.7 + o.p) * 9; D.line([x, y, x * 0.4 - 14, y + 90, -40, 200], INK, 1.4); D.at(x, y, () => { D.poly([0, -32, 22, 0, 0, 34, -22, 0], o.col, 2.4); D.line([0, -31, 0, 33], INK, 1.6); D.line([-21, 0, 21, 0], INK, 1.6); const p = []; for (let i = 0; i < 7; i++) p.push(S(t * 5 + i) * 6, 34 + i * 9); D.line(p, INK, 1.8); for (let i = 1; i < 7; i += 2) D.poly([p[i * 2] - 6, p[i * 2 + 1] - 4, p[i * 2] + 6, p[i * 2 + 1] + 4, p[i * 2] + 6, p[i * 2 + 1] - 4, p[i * 2] - 6, p[i * 2 + 1] + 4], C.yellow, 1.4); }, 0.3 + S(t + o.p) * 0.15); }, { live: 1 });
})();
