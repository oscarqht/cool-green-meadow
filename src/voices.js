// The sounds the town makes when you tap it: animal calls, laughs and little tunes, all synthesised on first use.
(() => {
  const T = globalThis.Town, { RATE, VOICES } = T.tune, PI2 = Math.PI * 2, S = Math.sin;
  const noise = (seed) => { const r = T.rng(seed * 7919 + 13); return () => r() * 2 - 1; };
  const hz = (m) => 440 * 2 ** ((m - 69) / 12), mix = (a, b, k) => a + (b - a) * k;
  // Reads a list of [when, value] points as a smooth curve.
  const curve = (...pts) => (u) => { let i = 1; while (i < pts.length - 1 && u > pts[i][0]) i++; const [a, x] = pts[i - 1], [b, y] = pts[i]; return mix(x, y, T.ease(Math.max(0, Math.min(1, (u - a) / (b - a))))); };
  const level = (s, top) => { let peak = 1e-6; for (const v of s) peak = Math.max(peak, Math.abs(v)); for (let i = 0; i < s.length; i++) s[i] *= top / peak; return s; };

  // ---- A throat: a buzz plus breath, shaped by the resonances of a mouth.
  // hz and loud run over 0-1; mouth gives [frequency, width, strength] for each resonance.
  function sing(secs, pitch, loud, mouth, { breath = 0.05, rough = 0, bright = 2600, seed = 1 } = {}) {
    const n = Math.round(secs * RATE), out = new Float32Array(n), r = noise(seed), dull = 1 - Math.exp((-PI2 * bright) / RATE), state = mouth(0).map(() => [0, 0]);
    let phase = 0, low = 0, wander = 0, f = 0, a = 0, set = [];
    for (let i = 0; i < n; i++) {
      if (i % 32 === 0) {
        const u = i / n; f = pitch(u, i / RATE); a = Math.max(0, loud(u, i / RATE)); wander = wander * 0.8 + r() * rough;
        set = mouth(u).map(([c, w, k]) => { const g = Math.tan((Math.PI * Math.min(c, RATE * 0.45)) / RATE), q = w / c, d = 1 / (1 + g * (g + q)); return [d, g * d, g * g * d, k * q]; });
      }
      const step = (f * (1 + wander)) / RATE; phase = (phase + step) % 1; let v = 2 * phase - 1;
      if (phase < step) { const x = phase / step; v -= x + x - x * x - 1; } else if (phase > 1 - step) { const x = (phase - 1) / step; v -= x * x + x + x + 1; } // smooth the saw's edge
      low += (v - low) * dull; const src = (low * (1 - breath) + r() * breath) * a; let sum = 0;
      for (let b = 0; b < set.length; b++) { const s = state[b], [d, e, h, k] = set[b], x = src - s[1], bp = d * s[0] + e * x, lp = s[1] + e * s[0] + h * x; s[0] = 2 * bp - s[0]; s[1] = 2 * lp - s[1]; sum += bp * k; }
      out[i] = sum * Math.min(1, i / 90, (n - i) / 300);
    }
    return level(out, 1);
  }
  const make = (secs, fn) => { const n = Math.round(secs * RATE), out = new Float32Array(n); for (let i = 0; i < n; i++) out[i] = fn(i / RATE, i / n) * Math.min(1, i / 60, (n - i) / 300); return out; };
  // Lays sounds along a timeline: [seconds, samples, loudness]
  function lay(parts, top = 0.8) { const out = new Float32Array(Math.max(...parts.map(([at, s]) => Math.round(at * RATE) + s.length))); for (const [at, s, k = 1] of parts) { const from = Math.round(at * RATE); for (let i = 0; i < s.length; i++) out[from + i] += s[i] * k; } return level(out, top); }
  const echo = (s, gap, k, times = 4) => lay(Array.from({ length: times }, (_, i) => [i * gap, s, k ** i]));
  const still = (...list) => () => list;

  // ---- Animals. Each take is a slightly different call.
  const ANIMALS = {
    cat(take) {
      const top = [880, 770, 900][take], secs = [0.85, 0.95, 0.78][take], f = curve([0, top * 0.74], [0.33, top], [0.65, top * 0.95], [1, top * 0.9]);
      const one = curve([0, [470, 365, 456][take]], [0.45, [1000, 1500, 1350][take]], [1, 750]), two = curve([0, [2520, 2540, 1730][take]], [0.4, 2600], [1, 950]);
      return lay([[0, sing(secs, f, curve([0, 0.1], [0.16, 0.75], [0.45, 1], [0.8, 0.5], [1, 0]), (u) => [[one(u), 100, 1], [two(u), 150, 1.3], [3700, 500, 0.2]], { breath: 0.04, bright: 5800, seed: take + 1 })]]);
    },
    dog(take) {
      const [base, up, secs, gap, one, two, w] = [[237, 1.74, 0.26, 0.13, 1150, 1910, 380], [225, 1.85, 0.27, 0.14, 1150, 1900, 365], [260, 1.82, 0.23, 0.19, 1060, 1660, 187]][take];
      const woof = (k, seed) => sing(secs, (u) => base * k * curve([0, 1.1], [0.22, up], [1, 1.04])(u), curve([0, 0.4], [0.1, 1], [0.45, 0.6], [1, 0]), (u) => [[one * curve([0, 0.5], [0.25, 1], [1, 0.5])(u), w, 1], [two * curve([0, 0.6], [0.25, 1], [1, 0.6])(u), w * 1.4, 0.8], [2900, 700, 0.3]], { breath: 0.09, rough: 0.14, bright: 2600, seed }).map((v) => Math.tanh(v * 2.3));
      return lay([[0, woof(1, 4)], [secs + gap, woof(1.06, 10), 0.95]]);
    },
    gull(take) {
      const [a, m, c, secs, gap, f, w, breath, rough, flutter, rate] = [[1030, 1150, 970, 0.29, 0.19, [1200, 2920], 320, 0.19, 0.03, 0.22, 33], [660, 1230, 1030, 0.5, 0.15, [2150, 2960], 300, 0.25, 0.09, 0.44, 23], [1040, 1270, 980, 0.35, 0.2, [1260, 3000], 317, 0.17, 0.03, 0.42, 66]][take];
      const cry = (i) => sing(secs, (u) => curve([0, a], [0.25, m], [0.6, m * 0.9], [1, c])(u) * (1 - i * 0.02), (u, t) => curve([0, 0.2], [0.15, 1], [0.65, 0.8], [1, 0])(u) * (1 - flutter * (0.5 + 0.5 * S(t * PI2 * rate))), still([f[0], w, 1], [f[1], w * 1.3, 0.9], [4800, 1200, 0.4]), { breath, rough, bright: 7200, seed: i + 2 });
      return lay([0, 1, 2, 3].slice(0, 4 - (take > 0)).map((i) => [i * (secs + gap), cry(i), 1 - i * 0.1]));
    },
    pigeon(take) {
      const base = [280, 287, 307][take], [d1, d2, d3] = [[0.31, 0.57, 0.37], [0.38, 0.58, 0.17], [0.34, 0.62, 0.38]][take], gap = 0.14;
      const coo = (secs, a, b, roll) => { let p = 0; return make(secs, (t, u) => { const e = S(u * Math.PI); p += (PI2 * base * mix(a, b, e)) / RATE; return (S(p) + S(2 * p) * 0.48 + S(3 * p) * 0.05) * e ** 0.6 * (1 - roll * (0.5 + 0.5 * S(t * PI2 * 21))); }); };
      return lay([[0, coo(d1, 0.8, 1, 0.72), 0.7], [d1 + gap, coo(d2, 0.8, 1.04, 0.58)], [d1 + d2 + gap * 2, coo(d3, 0.8, 1, 0.36), 0.75], [d1 + d2 + d3 + gap * 3, coo(d3, 0.76, 0.96, 0.36), 0.65]]);
    },
    sheep(take) {
      const base = [235, 200, 290][take], secs = [1, 1.2, 0.8][take];
      return lay([[0, sing(secs, (u, t) => base * curve([0, 0.9], [0.2, 1.08], [1, 0.9])(u) * (1 + S(t * PI2 * 7.5) * 0.045), (u, t) => curve([0, 0.3], [0.12, 1], [0.7, 0.8], [1, 0])(u) * (0.68 + 0.32 * S(t * PI2 * 7.5)), (u) => [[curve([0, 320], [0.16, 760], [1, 680])(u), 170, 1], [curve([0, 1100], [0.16, 1750], [1, 1650])(u), 260, 0.8], [2750, 380, 0.5]], { breath: 0.07, rough: 0.05, bright: 3200, seed: 21 + take })]]);
    },
    goat(take) {
      const base = [345, 370, 400][take], secs = [0.97, 1.05, 0.85][take], shake = [12.3, 11.1, 11.7][take];
      return lay([[0, sing(secs, (u, t) => base * curve([0, 0.92], [0.2, 1.12], [1, 0.86])(u) * (1 + S(t * PI2 * shake) * 0.08), (u, t) => curve([0, 0.4], [0.1, 1], [0.75, 0.75], [1, 0])(u) * (0.8 + 0.2 * S(t * PI2 * shake)), still([730, 125, 1], [2230, 175, 1], [3100, 450, 0.6]), { breath: 0.2, rough: 0.12, bright: 4000, seed: 31 + take })]]);
    },
    hen(take) {
      const cluck = (i) => sing(0.1, (u) => curve([0, 300], [0.3, 460], [1, [410, 520, 450][take]])(u) * (1 + i * 0.015), curve([0, 0.6], [0.15, 1], [1, 0]), still([940, 170, 1], [2400, 240, 0.7], [3200, 700, 0.4]), { breath: 0.18, rough: 0.2, bright: 6400, seed: 41 + i });
      const squawk = () => sing(0.45, curve([0, 480], [0.35, 860], [0.7, 790], [1, 520]), curve([0, 0.4], [0.3, 1], [0.7, 0.9], [1, 0]), still([1070, 180, 1], [2800, 260, 0.9], [3500, 700, 0.5]), { breath: 0.3, rough: 0.11, bright: 3000, seed: 47 });
      return lay([...[0, 1, 2, 3].map((i) => [i * [0.205, 0.24, 0.22][take], cluck(i), 0.8]), ...(take === 2 ? [[0.9, squawk(), 0.4]] : [])]);
    },
    horse(take) {
      const [base, a, m, c, secs, rate, deep, one, two] = [[1310, 0.73, 0.88, 0.52, 1.7, 7.9, 0.09, 800, 2140], [1400, 0.81, 0.91, 0.43, 1.9, 8.6, 0.09, 800, 1850], [1290, 0.62, 1.04, 0.35, 1.8, 10.4, 0.05, 890, 2190]][take];
      return lay([[0, sing(secs, (u, t) => base * curve([0, a], [0.15, 1.1], [0.5, m], [1, c])(u) * (1 + S(t * PI2 * rate) * deep * Math.min(1, u * 4)), (u, t) => curve([0, 0.3], [0.1, 1], [0.7, 0.7], [1, 0])(u) * (0.73 + 0.27 * S(t * PI2 * rate + 1)), still([one, 250, 1], [two, 350, 0.8], [3600, 900, 0.4]), { breath: 0.35, rough: 0.01, bright: 5500, seed: 51 + take })]]);
    },
    crab(take) { // crabs have no voice, so their claws do the talking
      const r = noise(61 + take), clack = (f) => make(0.07, (t) => (S(PI2 * f * t) + S(PI2 * f * 1.53 * t) * 0.6 + r() * 0.35) * Math.exp(-75 * t));
      return lay([[0, 0.1, 0.2, 0.4, 0.5], [0, 0.14, 0.21, 0.42], [0, 0.08, 0.16, 0.24, 0.32, 0.5]][take].map((at, i) => [at, clack(i % 2 ? 1650 : 2150), 1 - (i % 3) * 0.12]));
    },
    whale(take) {
      const [a, b, c, secs] = [[272, 554, 693, 2.05], [285, 570, 680, 2.2], [262, 540, 710, 1.95]][take];
      return echo(sing(secs, curve([0, a], [0.4, b], [1, c]), (u, t) => S(u * Math.PI) ** 0.7 * (0.82 + 0.18 * S(t * PI2 * 23.6)), still([317, 100, 1], [2040, 150, 0.6]), { breath: 0.15, rough: 0.148, bright: 2020, seed: 1 }), 0.34, 0.33);
    },
    bee: (take) => lay([[0, sing(1.2, (u, t) => [215, 235, 200][take] * (1 + S(t * 9) * 0.05 + S(t * 23) * 0.03), (u, t) => S(u * Math.PI) ** 0.5 * (0.8 + 0.2 * S(t * 41)), still([450, 400, 1], [1300, 800, 0.8], [2600, 1200, 0.5]), { breath: 0.04, rough: 0.06, bright: 5000, seed: 71 + take })]], 0.6),
  };

  // ---- People. Vowels are mouth shapes; size shortens the throat for children.
  const VOWELS = { a: [800, 1250, 2700], e: [530, 1850, 2550], i: [300, 2300, 3000], o: [480, 870, 2500], u: [340, 760, 2300] };
  const say = (vowel, size, from = vowel, wide = 1) => (u) => VOWELS[vowel].map((v, i) => [mix(VOWELS[from][i], v, Math.min(1, u * 3)) * size, [100, 130, 200][i] * wide, [1, 0.6, 0.3][i]]);
  // One "ha" after another: a puff of breath, then a vowel that falls as the air runs out.
  function laugh(vowel, { base, count, gap, from, to, size, puff, held, breath, rough = 0.03, bright, wide, drop, end }) {
    const parts = [], shape = say(vowel, size, vowel, wide);
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1), f = base * mix(from, to, u), at = i * gap * (1 + u * 0.18), loud = mix(1, end, u);
      parts.push([at, sing(gap * 0.45, () => 1, (q) => S(q * Math.PI), shape, { breath: 1, seed: 5 + i }), loud * puff]);
      parts.push([at + gap * 0.24, sing(gap * held, (q) => f * mix(1.08, drop, q), curve([0, 0.3], [0.2, 1], [0.6, 0.7], [1, 0]), shape, { breath, rough, bright, seed: 55 + i }), loud]);
    }
    return lay(parts);
  }
  const LAUGHS = {
    haha: (kid) => laugh('a', kid ? { base: 480, count: 6, gap: 0.164, from: 1.42, to: 0.68, size: 1.04, puff: 0.31, held: 0.7, breath: 0.28, bright: 3680, wide: 1.89, drop: 0.9, end: 0.37 } : { base: 159, count: 7, gap: 0.153, from: 1.24, to: 0.785, size: 1.12, puff: 0.12, held: 0.72, breath: 0.22, rough: 0.07, bright: 3860, wide: 1.6, drop: 0.7, end: 0.27 }),
    hoho: (kid) => laugh('o', { base: kid ? 330 : 163, count: 7, gap: 0.236, from: 1.05, to: 0.93, size: 1.29, puff: 0.1, held: 0.64, breath: 0.1, rough: 0.02, bright: 1770, wide: 0.9, drop: 0.67, end: 0.26 }),
    hehe: (kid) => laugh('e', { base: kid ? 420 : 260, count: 8, gap: 0.18, from: 1.54, to: 0.78, size: 1.13, puff: 0.4, held: 0.75, breath: 0.11, rough: 0.02, bright: 2110, wide: 1.1, drop: 0.82, end: 0.36 }),
    heehee: (kid) => laugh('i', { base: kid ? 520 : 340, count: 8, gap: 0.15, from: 1.35, to: 0.85, size: kid ? 1.25 : 1.14, puff: 0.2, held: 0.66, breath: 0.12, bright: 2600, wide: 1, drop: 0.86, end: 0.5 }),
  };

  // ---- Little tunes, in the same key as the background music: [beat, note, beats]
  const riff = (beat, notes, play) => lay(notes.map(([at, m, len = 1, k = 1]) => [at * beat, play(m, len * beat), k]));
  const brass = (m, secs) => sing(secs, (u, t) => hz(m) * (1 + S(t * 34) * 0.006 * Math.min(1, t * 4)) * (1 - 0.05 * Math.exp(-t * 50)), curve([0, 0.2], [0.12, 1], [0.8, 0.8], [1, 0]), still([700, 800, 0.9], [1300, 900, 1], [2500, 1300, 0.6]), { breath: 0.015, bright: 5200 });
  const reed = (m, secs) => lay([0.994, 1.006].map((d, i) => [0, sing(secs, () => hz(m) * d, curve([0, 0.2], [0.1, 1], [0.85, 0.9], [1, 0]), still([600, 700, 1], [1700, 1100, 0.8], [3200, 1500, 0.5]), { breath: 0.01, bright: 6000, seed: i + 1 })]));
  const thump = (f) => make(0.3, (t) => S(PI2 * (f * t + 2.2 * (1 - Math.exp(-26 * t)))) * Math.exp(-12 * t)), splash = () => { const r = noise(83); let old = 0; return make(0.8, (t) => { const v = r(), hi = v - old; old = v; return hi * Math.exp(-6 * t); }); };
  const TUNES = {
    trumpet: () => riff(0.15, [[0, 67, 0.9], [1, 72, 0.9], [2, 76, 0.9], [3, 79, 1.8], [5, 76, 0.9], [6, 79, 3.4]], brass),
    accordion: () => riff(0.17, [[0, 72], [1, 76], [2, 79], [3, 76], [4, 77], [5, 74], [6, 72, 2.6], [0, 60, 1, 0.7], [2, 64, 1, 0.6], [2, 67, 1, 0.6], [4, 59, 1, 0.7], [6, 60, 2.6, 0.6], [6, 64, 2.6, 0.6]], reed),
    guitar: () => lay([[0, [60, 64, 67, 72]], [0.3, [60, 64, 67, 72]], [0.45, [65, 69, 72, 77]], [0.75, [67, 71, 74, 79]], [1.05, [60, 67, 72, 76]]].flatMap(([at, chord]) => chord.map((m, i) => [at + i * 0.014, VOICES.uke(m)]))),
    drum: () => lay([[0, thump(150)], [0.17, thump(150), 0.8], [0.34, thump(95)], [0.62, splash(), 0.55], [0.62, thump(70)]]),
    marimba: () => riff(0.11, [[0, 72], [1, 76], [2, 79], [3, 84], [4, 81], [5, 79], [6, 84, 1, 1.1]], (m) => VOICES.marimba(m)),
    whistle: () => { let p = 0; const f = curve([0, 520], [0.42, 1500], [0.55, 1420], [1, 380]); return lay([[0, make(1.1, (t, u) => { p += (PI2 * f(u) * (1 + S(t * 38) * 0.012)) / RATE; return (S(p) + S(2 * p) * 0.1) * Math.min(1, u * 14, (1 - u) * 6); })]], 0.55); },
    horn: () => lay([[0, 0.16], [0.24, 0.34]].map(([at, secs]) => [at, sing(secs, (u) => 233 * curve([0, 0.86], [0.15, 1], [1, 0.9])(u), curve([0, 0.3], [0.1, 1], [0.8, 0.8], [1, 0]), still([620, 260, 1], [1250, 380, 0.9], [2300, 700, 0.5]), { rough: 0.02, bright: 5000 })])),
  };

  T.voices = { RATE, ANIMALS, LAUGHS, TUNES, last: null };
  if (!globalThis.document) return;

  // ---- Playback
  const button = document.querySelector('#sound'), SAVED = 'saltwhistle-sound', kept = new Map(), live = new Set(), any = (l) => l[Math.floor(Math.random() * l.length)];
  let on = true, ctx = null, gain = null, bag = [], before = '';
  try { on = localStorage.getItem(SAVED) !== 'off'; } catch { /* storage may be blocked */ }
  const show = () => { button.setAttribute('aria-pressed', on); button.title = on ? 'Turn sounds off' : 'Turn sounds on'; };
  function play(key, build, rate = 1) {
    if (!ctx) { const Audio = globalThis.AudioContext || globalThis.webkitAudioContext; if (!Audio) return; ctx = new Audio(); gain = ctx.createGain(); gain.connect(ctx.destination); }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    if (!kept.has(key)) { const s = build(), b = ctx.createBuffer(1, s.length, RATE); b.copyToChannel(s, 0); kept.set(key, b); }
    if (live.size > 3) { const [old] = live; old.stop(); live.delete(old); } // quick tapping should not pile up
    const source = ctx.createBufferSource(); source.buffer = kept.get(key); source.playbackRate.value = rate; source.connect(gain); source.onended = () => live.delete(source); live.add(source); source.start();
  }
  // Never the same thing twice running
  const fresh = (list) => { const l = list.filter((x) => x !== before); return (before = any(l.length ? l : list)); };
  // voice is an animal's name, or "head" with who it belongs to
  T.voices.hear = (voice, who = {}) => {
    if (!on) return;
    const own = 0.94 + (((who.p || 0) * 7.3) % 1) * 0.12; // everyone keeps their own pitch
    if (voice !== 'head') { const take = Math.floor(Math.random() * 3); T.voices.last = { kind: 'animal', name: voice }; play(`${voice} ${take}`, () => ANIMALS[voice](take), own); return; }
    if (!bag.length) bag = ['laugh', 'tune'].sort(() => Math.random() - 0.5);
    const kind = bag.pop(), kid = !!who.child;
    const name = kind === 'tune' ? (TUNES[who.act] ? who.act : fresh(Object.keys(TUNES))) : fresh(Object.keys(LAUGHS)); // musicians play their own instrument
    T.voices.last = { kind, name }; play(`${name} ${kind === 'laugh' && kid}`, () => (kind === 'tune' ? TUNES[name]() : LAUGHS[name](kid)), kind === 'tune' ? 1 : own);
  };
  button.addEventListener('click', () => { on = !on; show(); if (!on) { for (const s of live) s.stop(); live.clear(); } try { localStorage.setItem(SAVED, on ? 'on' : 'off'); } catch { /* storage may be blocked */ } });
  show();
})();
