// A cheerful 32-bar seaside tune, synthesised once and looped without a gap. No audio files needed.
(() => {
  const T = globalThis.Town = globalThis.Town || {};
  const RATE = 32000, BPM = 116, BEAT = 60 / BPM, BARS = 32, PI2 = Math.PI * 2;
  const LENGTH = Math.round(BARS * 4 * BEAT * RATE), SWING = 0.58; // where the off-beat falls within a beat

  // ---- The tune: one string per bar, eight half-beats each. "-" lets the last note ring.
  const VERSE = ['E5 - G5 - E5 G5 A5 -', 'G5 - E5 - C5 D5 E5 -', 'F5 - A5 - F5 A5 C6 -', 'B5 - A5 - G5 - - -', 'E5 - G5 - E5 G5 A5 -', 'G5 - E5 - C5 D5 E5 -'];
  const MELODY = [
    ...VERSE, 'F5 - A5 F5 D5 - B4 -', 'C5 - E5 D5 C5 - - -',
    ...VERSE, 'A5 G5 F5 A5 G5 F5 D5 B4', 'C5 - G4 - C5 - - -',
    'A5 - - C6 - - A5 -', 'B5 - - A5 - - G5 -', 'G5 - - B5 - - G5 -', 'A5 - G5 - E5 - - -', 'F5 - - A5 - - F5 -', 'G5 - F5 - D5 - B4 -', 'E5 - D5 - C5 - E5 -', 'D5 - G5 - A5 - B5 -',
    ...VERSE, 'A5 G5 F5 A5 G5 F5 D5 B4', 'C5 - G4 - C5 - - -',
  ].map((bar) => bar.split(' '));
  const A = ['C', 'Am', 'F', 'G', 'C', 'Am', 'F G', 'C'], CHORDS = [...A, ...A, 'F', 'G', 'Em', 'Am', 'Dm', 'G', 'C', 'G', ...A];
  const SHAPES = { C: [36, 60, 64, 67, 72], Am: [45, 60, 64, 69, 72], F: [41, 60, 65, 69, 72], G: [43, 59, 62, 67, 74], Em: [40, 59, 64, 67, 71], Dm: [38, 62, 65, 69, 74] };
  const pitch = (n) => 12 * (+n[1] + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[n[0]];

  // ---- Instruments: each makes one note as an array of samples
  const make = (secs, fn) => { const out = new Float32Array(Math.round(secs * RATE)), end = out.length; for (let i = 0; i < end; i++) out[i] = fn(i / RATE, i) * Math.min(1, i / 60, (end - i) / 500); return out; };
  const noise = (seed) => () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x3fffffff - 1; };
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  const VOICES = {
    marimba: (m) => { const f = hz(m) * PI2; return make(0.75, (t) => Math.sin(f * t) * Math.exp(-6 * t) + Math.sin(f * 4 * t) * 0.22 * Math.exp(-22 * t) + Math.sin(f * 2 * t) * 0.12 * Math.exp(-10 * t)); },
    whistle: (m, secs) => { const f = hz(m) * PI2; return make(secs, (t) => { const k = Math.min(1, t / 0.05, (secs - t) / 0.09); return (Math.sin(f * t + Math.sin(PI2 * 5.4 * t) * 0.5 * Math.min(1, t * 3)) + Math.sin(f * 2 * t) * 0.08) * k; }); },
    bell: (m) => { const f = hz(m) * PI2; return make(0.9, (t) => Math.sin(f * t) * Math.exp(-5 * t) + Math.sin(f * 2.76 * t) * 0.2 * Math.exp(-14 * t)); },
    uke: (m) => { // plucked string
      const n = Math.round(RATE / hz(m) - 0.5), ring = new Float32Array(n), r = noise(m * 97); let soft = 0; for (let i = 0; i < n; i++) ring[i] = soft = soft * 0.55 + r() * 0.45;
      return make(0.5, (t, i) => { const a = i % n, v = ring[a]; ring[a] = (v + ring[(a + 1) % n]) * 0.4965; return v * 1.5 * Math.exp(-3 * t); });
    },
    bass: (m) => { const f = hz(m) * PI2; return make(0.55, (t) => (Math.sin(f * t) + Math.sin(f * 2 * t) * 0.35 * Math.exp(-6 * t) + Math.sin(f * 3 * t) * 0.12 * Math.exp(-12 * t)) * Math.exp(-3.6 * t)); },
    kick: () => make(0.22, (t) => Math.sin(PI2 * (52 * t + 3.2 * (1 - Math.exp(-28 * t)))) * Math.exp(-15 * t)),
    shaker: () => { const r = noise(7); let old = 0; return make(0.07, (t) => { const v = r(), hi = v - old; old = v; return hi * 0.5 * Math.min(1, t * 90) * Math.exp(-52 * t); }); },
    block: () => make(0.09, (t) => (Math.sin(PI2 * 1180 * t) + Math.sin(PI2 * 1770 * t) * 0.4) * Math.exp(-52 * t)),
  };

  // ---- The band: [bar, half-beat, voice, midi, loudness, left-right, seconds]
  function score() {
    const notes = [], add = (...n) => notes.push(n);
    for (let b = 0; b < BARS; b++) {
      const part = Math.floor(b / 8), roots = CHORDS[b].split(' ');
      MELODY[b].forEach((n, i) => {
        if (n === '-') return; let held = 1; while (i + held < 8 && MELODY[b][i + held] === '-') held++;
        add(b, i, 'marimba', pitch(n), i % 4 ? 0.3 : 0.35, -0.15);
        if (part === 2) add(b, i, 'whistle', pitch(n), 0.11, 0.2, held * BEAT * 0.5 * 0.94);
      });
      for (let i = 0; i < 8; i++) {
        const c = SHAPES[roots.length > 1 && i > 3 ? roots[1] : roots[0]];
        if (i === 0 || i === 4) add(b, i, 'bass', roots.length > 1 || i === 0 ? c[0] : c[0] + (c[0] > 40 ? -5 : 7), 0.36, 0);
        if (i === 2 || i === 6 || i === 7) c.slice(1).forEach((m, s) => add(b, i, 'uke', m, i === 7 ? 0.1 : 0.16, 0.35, s * 0.011));
        if (part === 3 && i % 2) add(b, i, 'bell', c[1 + ((i >> 1) % 4)] + 24, 0.05, -0.45);
        add(b, i, 'shaker', 0, i % 2 ? 0.09 : 0.05, 0.4);
      }
      add(b, 0, 'kick', 0, 0.34, 0); add(b, 4, 'kick', 0, 0.28, 0); add(b, 2, 'block', 0, 0.07, -0.35); add(b, 6, 'block', 0, 0.07, -0.35); if (b % 4 === 3) add(b, 7, 'block', 0, 0.05, -0.35);
    }
    return notes;
  }

  // Mixes bar by bar, so a caller can pause between bars. Tails past the end wrap to the start: that is the seamless loop.
  function* mix() {
    const left = new Float32Array(LENGTH), right = new Float32Array(LENGTH), kept = new Map(); let bar = 0;
    for (const [b, i, voice, midi, loud, pan, extra = 0] of score()) {
      if (b !== bar) { bar = b; yield null; }
      const key = `${voice} ${midi} ${voice === 'whistle' ? extra : ''}`; if (!kept.has(key)) kept.set(key, VOICES[voice](midi, extra));
      const s = kept.get(key), late = voice === 'uke' ? extra : 0, at = Math.round((b * 4 + (i >> 1) + (i % 2 ? SWING : 0)) * BEAT * RATE + late * RATE), l = loud * Math.min(1, 1 - pan), r = loud * Math.min(1, 1 + pan);
      for (let n = 0, p = at % LENGTH; n < s.length; n++) { left[p] += s[n] * l; right[p] += s[n] * r; if (++p === LENGTH) p = 0; }
    }
    yield [left, right];
  }
  T.tune = { RATE, LENGTH, BARS, MELODY, CHORDS, VOICES, mix };
  if (!globalThis.document) return;

  // ---- Playback: browsers only allow sound after the first tap, click or key press
  const button = document.querySelector('#music'), LEVEL = 0.5, SAVED = 'saltwhistle-music';
  let on = true, ctx = null, gain = null;
  try { on = localStorage.getItem(SAVED) !== 'off'; } catch { /* storage may be blocked */ }
  const show = () => { button.setAttribute('aria-pressed', on); button.title = on ? 'Turn music off' : 'Turn music on'; };
  async function load() {
    let made = null; for (const step of mix()) { made = step; await new Promise((ok) => setTimeout(ok)); }
    const buffer = ctx.createBuffer(2, LENGTH, RATE), source = ctx.createBufferSource(); made.forEach((d, i) => buffer.copyToChannel(d, i));
    source.buffer = buffer; source.loop = true; source.connect(gain); source.start(); fade();
  }
  const fade = () => { const now = ctx.currentTime; gain.gain.cancelScheduledValues(now); gain.gain.setTargetAtTime(on ? LEVEL : 0, now, on ? 0.25 : 0.06); };
  const running = () => ctx && ctx.state === 'running';
  function wake() {
    if (!on || document.hidden) return;
    if (!ctx) { const Audio = globalThis.AudioContext || globalThis.webkitAudioContext; if (!Audio) return; ctx = new Audio(); gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination); load(); }
    if (!running()) ctx.resume().catch(() => {});
  }
  for (const type of ['pointerdown', 'pointerup', 'keydown']) addEventListener(type, (e) => { if (!running() && !button.contains(e.target)) wake(); }, true);
  button.addEventListener('click', () => {
    on = !on || !running(); show(); wake(); if (ctx) fade(); // a first click on the button starts the music rather than muting silence
    try { localStorage.setItem(SAVED, on ? 'on' : 'off'); } catch { /* storage may be blocked */ }
  });
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else wake(); });
  T.music = { get on() { return on; }, get state() { return ctx ? ctx.state : 'waiting'; }, get gain() { return gain; } };
  show();
})();
