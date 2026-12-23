// Camera, renderer, input and game rules.
(() => {
  const T = globalThis.Town, { D, C, INK, K, W, H, ITEMS } = T, S = Math.sin, PI = Math.PI;
  const $ = (s) => document.querySelector(s), stage = $('#stage'), canvas = $('#town'), main = canvas.getContext('2d', { alpha: false });
  const CHUNK = 512, START = [2905, 1960], calm = matchMedia('(prefers-reduced-motion: reduce)');
  const view = { x: 0, y: 0, w: 0, h: 0, scale: 1 }, found = new Map(), puffs = [];
  const glide = { x: 0, y: 0 }, push = { x: 0, y: 0 }; // wheel distance still to travel, and eased arrow-key speed
  let ratio = 1, k = 1, clock = 0, last = 0, vx = 0, vy = 0, won = 0, slow = 0, winTimer = 0, scene = []; // scene: everything on screen, furthest first

  // ---- Offscreen art, kept most-recently-used first
  function cache(limit) {
    const m = new Map();
    return { clear: () => m.clear(), has: (key) => m.has(key), get(key, build) { let v = m.get(key); if (v) m.delete(key); else v = build(); m.set(key, v); if (m.size > limit) m.delete(m.keys().next().value); return v; } };
  }
  const art = cache(260), chunks = cache(30);
  function paint(x, y, w, h, fn) {
    const c = document.createElement('canvas'), before = D.ctx(); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
    const g = c.getContext('2d'); g.scale(k, k); g.translate(-x, -y); D.use(g); fn(); if (before) D.use(before); return c;
  }
  T.cached = (key, b, fn) => { if (T.probe) { fn(); return; } const c = art.get(key, () => paint(b[0], b[1], b[2] - b[0], b[3] - b[1], fn)); const g = D.ctx(), m = g.getTransform();
    if (m.b || Math.abs(m.a - k) > 1e-6 || Math.abs(m.d - k) > 1e-6) { g.drawImage(c, b[0], b[1], c.width / k, c.height / k); return; }
    const x = m.e + b[0] * k + m.c * b[1]; g.setTransform(1, 0, m.c / k, 1, m.c ? x : Math.round(x), Math.round(m.f + b[1] * k)); g.drawImage(c, 0, 0); g.setTransform(m); // whole pixels keep flat colours crisp
  };

  // ---- Camera
  const clamp = (v, lo, hi) => (hi < lo ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)));
  const moveTo = (x, y) => { view.x = clamp(x, 0, W - view.w); view.y = clamp(y, 0, H - view.h); };
  const halt = () => { vx = vy = glide.x = glide.y = 0; };
  const center = (x, y) => { halt(); moveTo(x - view.w / 2, y - view.h / 2); };
  function resize() {
    const cx = view.x + view.w / 2, cy = view.y + view.h / 2, bw = stage.clientWidth, bh = stage.clientHeight, small = Math.min(bw, bh);
    view.scale = small < 520 ? 0.95 : small > 1000 ? 1.6 : 1.35; k = view.scale * ratio;
    canvas.width = Math.round(bw * ratio); canvas.height = Math.round(bh * ratio); view.w = bw / view.scale; view.h = bh / view.scale;
    art.clear(); chunks.clear(); moveTo(cx - view.w / 2, cy - view.h / 2);
  }

  // ---- Drawing
  const inView = (o, m = 0) => o.x + o.b[2] > view.x - m && o.x + o.b[0] < view.x + view.w + m && o.y + o.b[3] > view.y - m && o.y + o.b[1] < view.y + view.h + m;
  function draw(o, t) {
    const kind = K[o.k], g = D.ctx(); D.tone = o.tone || T.shadeAt(o.u, o.v);
    g.save(); g.translate(o.x, o.y + (o.float ? S(t * 1.6) * 3 : 0));
    if (o.float) { D.ell(0, 14, 24 + S(t * 2) * 2, 8, 0, 0); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.stroke(); }
    if (kind.still) {
      if (kind.sway) g.transform(1, 0, (S(t * 1.1 - o.x * 0.006) + S(t * 2.3 - o.x * 0.011) * 0.4) * kind.sway, 1, 0, 0); // a breeze crossing the map
      T.cached(o.k + kind.still(o) + D.tone, o.b, () => kind.d(o)); if (kind.over) kind.over(o, t);
    } else kind.d(o, t);
    g.restore();
  }
  function place(m, t) {
    const len = Math.hypot(m.to[0] - m.a[0], m.to[1] - m.a[1]), run = ((t + m.start) * m.speed) / len, leg = Math.floor(run) % 2, f = leg ? 1 - (run % 1) : run % 1;
    m.u = m.a[0] + (m.to[0] - m.a[0]) * f; m.v = m.a[1] + (m.to[1] - m.a[1]) * f; [m.x, m.y] = T.P(m.u, m.v);
    const edge = (Math.min(run % 1, 1 - (run % 1)) * len) / m.speed; // seconds from the nearest turning point
    m.dir = (m.to[0] - m.a[0] - m.to[1] + m.a[1] > 0 ? 1 : -1) * (leg ? -1 : 1) * (0.12 + 0.88 * T.ease(edge / 0.22));
  }
  function water(t) {
    main.lineWidth = 3; main.strokeStyle = '#f0fbff';
    for (const [x, y, p, w] of T.waves) {
      if (x < view.x - 40 || x > view.x + view.w + 40 || y < view.y - 10 || y > view.y + view.h + 10) continue;
      const a = S(t * 1.2 + p), f = T.ease((a + 0.5) / 1.3); if (f < 0.04) continue;
      const q = x + a * 8, d = w * f; main.beginPath(); main.moveTo(q - d, y); main.bezierCurveTo(q - d * 0.55, y - 7 * f, q - d * 0.35, y - 7 * f, q, y); main.bezierCurveTo(q + d * 0.35, y + 6 * f, q + d * 0.55, y + 6 * f, q + d, y); main.stroke();
    }
    // Surf creeping up the sand
    const pts = []; for (let v = -4260; v < 1000; v += 60) { const [x, y] = T.P(5470 + S(v * 0.012) * 22 + 10 - (S(t * 0.9 + v * 0.002) + 1) * 13, v); if (x > view.x - 90 && x < view.x + view.w + 90 && y > view.y - 90 && y < view.y + view.h + 90) pts.push(x, y); }
    if (pts.length > 3) { D.line(pts, '#ffffff', 9); }
  }
  function star(x, y, r, a, col) { const p = []; for (let i = 0; i < 10; i++) { const q = a + (i * PI) / 5, d = i % 2 ? r * 0.45 : r; p.push(x + Math.cos(q) * d, y + S(q) * d); } D.poly(p, col, 1.9); }
  function marks(now) {
    for (const [id, at] of found) {
      const o = T.items.find((i) => i.id === id), age = (now - at) / 1000; if (!inView(o, 60)) continue;
      const grow = calm.matches ? 1 : age < 0.5 ? 1 + S((age / 0.5) * PI) * 0.45 : 1;
      D.at(o.x, o.y, () => {
        for (const [c, w] of [[T.edge(C.yellow), 7], [C.yellow, 4.4]]) { main.beginPath(); main.arc(0, 0, 31, -1.3, -1.3 + PI * 2 * Math.min(1, age * 3 + 0.05)); main.strokeStyle = c; main.lineWidth = w; main.stroke(); }
        D.circ(23, -23, 11, C.green, 2.4); D.line([17.5, -23, 21.5, -18.5, 28.5, -28], '#ffffff', 3.2);
        if (age < 0.9 && !calm.matches) for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; star(Math.cos(a) * (34 + age * 60), S(a) * (34 + age * 60) + age * age * 50, 8 * (1 - age), a + age * 4, [C.red, C.yellow, C.sky][i % 3]); }
      }, 0, grow);
    }
    for (let i = puffs.length; i--;) { const p = puffs[i], a = (now - p.at) / 420; if (a > 1) { puffs.splice(i, 1); continue; } D.circ(p.x, p.y, 8 + a * 18, 0, 0); for (const [c, w] of [[INK, 5], [C.white, 2.6]]) { main.strokeStyle = c; main.lineWidth = w * (1 - a); main.stroke(); } }
  }
  function render(t, now) {
    D.use(main); main.setTransform(1, 0, 0, 1, 0, 0);
    const ox = Math.round(view.x * k), oy = Math.round(view.y * k), size = Math.round(CHUNK * k), pad = 2 / k;
    for (let j = Math.floor(oy / size); j * size < oy + canvas.height; j++) for (let i = Math.floor(ox / size); i * size < ox + canvas.width; i++) {
      const x = (i * size) / k, y = (j * size) / k, s = size / k;
      main.drawImage(chunks.get(i + ',' + j, () => paint(x, y, s + pad, s + pad, () => T.ground(x, y, x + s + pad, y + s + pad))), i * size - ox, j * size - oy);
    }
    main.setTransform(k, 0, 0, k, -ox, -oy); water(t);
    const seen = T.list.filter((o) => inView(o)), slots = new Map();
    const moving = T.movers.filter((m) => { place(m, t); return inView(m); }).sort((a, b) => a.u + a.v - b.u - b.v);
    for (const m of moving) { let s = -1; seen.forEach((o, i) => { if (T.meet(o, m) && T.behind(o, m)) s = i; }); if (!slots.has(s)) slots.set(s, []); slots.get(s).push(m); }
    scene = [...(slots.get(-1) || [])]; seen.forEach((o, i) => scene.push(o, ...(slots.get(i) || [])));
    for (const o of T.sky) { if (o.rad) { const a = t * o.spin + o.at; o.x = o.cx + Math.cos(a) * o.rad; o.y = o.cy + S(a) * o.rad * 0.5; o.dir = -S(a) * o.spin > 0 ? 1 : -1; } if (inView(o)) scene.push(o); }
    for (const o of scene) draw(o, t);
    marks(now);
    if (won && !calm.matches) { const age = (now - won) / 1000; if (age < 9) for (let i = 0; i < 90; i++) { const x = view.x + ((i * 97.3) % view.w) + S(age * 2 + i) * 22, y = view.y - 40 + age * (110 + (i % 7) * 26) - (i % 11) * 60; if (y > view.y - 20) D.at(x, y, () => D.rect(-5, -4, 10, 8, [C.red, C.yellow, C.sky, C.pink, C.lime][i % 5], 1.5), age * 3 + i); } }
  }
  // Paint ground just outside the view, one tile per frame, so panning never waits for it.
  function ahead() {
    const size = Math.round(CHUNK * k), pad = 2 / k, i0 = Math.floor((view.x * k) / size), j0 = Math.floor((view.y * k) / size), i1 = Math.floor(((view.x + view.w) * k) / size), j1 = Math.floor(((view.y + view.h) * k) / size);
    if ((i1 - i0 + 3) * (j1 - j0 + 3) > 30) return;
    for (let j = j0 - 1; j <= j1 + 1; j++) for (let i = i0 - 1; i <= i1 + 1; i++) {
      const x = (i * size) / k, y = (j * size) / k, s = size / k; if (i < 0 || j < 0 || x > W || y > H || chunks.has(i + ',' + j)) continue;
      chunks.get(i + ',' + j, () => paint(x, y, s + pad, s + pad, () => T.ground(x, y, x + s + pad, y + s + pad))); return;
    }
  }
  function frame(now) {
    const gap = Math.min(100, now - last), dt = gap / 1000; last = now; if (!calm.matches) clock += dt;
    if (!drag && (Math.abs(vx) > 6 || Math.abs(vy) > 6)) { moveTo(view.x + vx * dt, view.y + vy * dt); const f = Math.exp(-4.6 * dt); vx *= f; vy *= f; }
    const soft = 1 - Math.exp(-9 * dt), held = (a, b) => (keys.has(a) ? 1 : 0) - (keys.has(b) ? 1 : 0);
    push.x += (held('ArrowRight', 'ArrowLeft') * 900 - push.x) * soft; push.y += (held('ArrowDown', 'ArrowUp') * 900 - push.y) * soft;
    const near = calm.matches ? 1 : 1 - Math.exp(-16 * dt), gx = glide.x * near, gy = glide.y * near; glide.x -= gx; glide.y -= gy;
    if (Math.abs(push.x) + Math.abs(push.y) > 2 || Math.abs(gx) + Math.abs(gy) > 0.01) moveTo(view.x + push.x * dt + gx, view.y + push.y * dt + gy);
    render(clock, now); ahead();
    // Trade sharpness for smoothness on screens that cannot keep up.
    slow = gap > 34 ? slow + 1 : Math.max(0, slow - 0.5); if (slow > 45 && ratio > 1) { ratio = Math.max(1, ratio - 0.5); slow = 0; resize(); }
    requestAnimationFrame(frame);
  }

  // ---- Rules
  const slotOf = (id) => $(`[data-item="${id}"]`), say = $('#say');
  let sayTimer = 0;
  function tell(text) { say.textContent = text; say.classList.add('show'); clearTimeout(sayTimer); sayTimer = setTimeout(() => say.classList.remove('show'), 3600); }
  function sync() {
    $('#count').textContent = found.size; $('#bar').style.transform = `scaleX(${found.size / ITEMS.length})`;
    for (const it of ITEMS) { const b = slotOf(it.id), yes = found.has(it.id); b.classList.toggle('found', yes); b.setAttribute('aria-label', `${it.name}, ${yes ? 'found' : 'not found yet. Show clue'}`); }
  }
  // Who is under the finger? Replay the scene onto a single pixel at that spot: whatever paints over it hides what is behind.
  const pin = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); pin.canvas.width = pin.canvas.height = 1;
  function whoIsAt(x, y) {
    const slack = 12 / view.scale; let hit = null, near = null;
    try {
      for (const o of scene) {
        if (x < o.x + o.b[0] - slack || x > o.x + o.b[2] + slack || y < o.y + o.b[1] - slack || y > o.y + o.b[3] + slack) continue;
        let on = null, by = null;
        T.probe = (voice, cx, cy, rx, ry, who) => {
          const m = D.ctx().getTransform(), p = new DOMPoint(0.5, 0.5).matrixTransform(m.inverse()), away = Math.hypot((p.x - cx) / rx, (p.y - cy) / ry), gap = ((away - 1) * Math.min(rx, ry) * Math.hypot(m.a, m.b)) / k;
          if (away <= 1) on = { voice, who }; else if (gap < slack && (!by || gap < by.gap)) by = { voice, who, gap };
        };
        pin.setTransform(1, 0, 0, 1, 0, 0); pin.clearRect(0, 0, 1, 1); pin.setTransform(k, 0, 0, k, 0.5 - x * k, 0.5 - y * k); D.use(pin); draw(o, clock);
        if (pin.getImageData(0, 0, 1, 1).data[3] > 127) hit = near = null;
        if (on) hit = on; else if (by && (!near || by.gap < near.gap)) near = by;
      }
    } finally { T.probe = null; D.use(main); }
    return hit || near;
  }
  function tap(x, y) {
    const reach = Math.max(28, 24 / view.scale), hit = T.items.map((o) => [Math.hypot(o.x - x, o.y - y), o]).filter(([d]) => d <= reach).sort((a, b) => a[0] - b[0])[0];
    if (!hit || found.has(hit[1].id)) { const it = whoIsAt(x, y); if (it) T.voices.hear(it.voice, it.who); if (!hit) puffs.push({ x, y, at: performance.now() }); return false; }
    const { id } = hit[1], item = T.itemById[id];
    found.set(id, performance.now()); sync(); tell(`${item.name} found!`);
    if (found.size === ITEMS.length) { won = performance.now(); winTimer = setTimeout(() => $('#win').showModal(), 1100); }
    return true;
  }
  function restart() { clearTimeout(winTimer); found.clear(); puffs.length = 0; won = 0; $('#win').close(); $('#again').close(); sync(); center(...START); tell('Everything is hidden again. Good luck!'); }

  // ---- Input
  let drag = null; const keys = new Set();
  const spot = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / view.scale + view.x, (e.clientY - r.top) / view.scale + view.y]; };
  canvas.addEventListener('pointerdown', (e) => { if (drag || e.button) return; canvas.setPointerCapture(e.pointerId); halt(); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, at: e.timeStamp, moved: false }; });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 8) return;
    drag.moved = true; canvas.classList.add('dragging');
    const dx = (drag.x - e.clientX) / view.scale, dy = (drag.y - e.clientY) / view.scale, dt = Math.max(4, e.timeStamp - drag.at) / 1000;
    vx = vx * 0.6 + (dx / dt) * 0.4; vy = vy * 0.6 + (dy / dt) * 0.4; moveTo(view.x + dx, view.y + dy); drag.x = e.clientX; drag.y = e.clientY; drag.at = e.timeStamp;
  });
  const drop = (e, cancel) => { if (!drag || e.pointerId !== drag.id) return; if (!drag.moved && !cancel) tap(...spot(e)); if (cancel || calm.matches || e.timeStamp - drag.at > 90) vx = vy = 0; const top = 2600; vx = clamp(vx, -top, top); vy = clamp(vy, -top, top); drag = null; canvas.classList.remove('dragging'); };
  canvas.addEventListener('pointerup', (e) => drop(e)); canvas.addEventListener('pointercancel', (e) => drop(e, true));
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); vx = vy = 0; const u = e.deltaMode ? 30 : 1; glide.x += (e.deltaX * u) / view.scale; glide.y += (e.deltaY * u) / view.scale; }, { passive: false });
  addEventListener('keydown', (e) => { if (e.key.startsWith('Arrow') && !document.querySelector('dialog[open]')) { e.preventDefault(); keys.add(e.key); } });
  addEventListener('keyup', (e) => keys.delete(e.key)); addEventListener('blur', () => keys.clear());

  // ---- Checklist and dialogs
  const icon = (it, size) => { const c = document.createElement('canvas'), z = 2; c.width = c.height = size * z; const g = c.getContext('2d'), old = D.ctx(); D.use(g); g.scale(z * (size / 52), z * (size / 52)); g.translate(26, 26); it.draw(); if (old) D.use(old); c.setAttribute('aria-hidden', 'true'); return c; };
  for (const it of ITEMS) {
    const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.dataset.item = it.id; b.title = it.name; b.append(icon(it, 52));
    b.addEventListener('click', () => tell(found.has(it.id) ? `${it.name}: already found.` : `${it.name}. ${it.clue}`)); li.append(b); $('#list').append(li); $('#parade').append(icon(it, 52));
  }
  $('#total').textContent = ITEMS.length;
  $('#restart').addEventListener('click', () => { if (found.size) $('#again').showModal(); else restart(); });
  $('#again-yes').addEventListener('click', restart); $('#again-no').addEventListener('click', () => $('#again').close());
  $('#replay').addEventListener('click', restart); $('#stay').addEventListener('click', () => $('#win').close());

  ratio = Math.min(2, devicePixelRatio || 1); new ResizeObserver(resize).observe(stage); resize(); center(...START); sync(); tell('Drag to explore. Tap anything on your list.');
  T.game = { view, found, center, render, whoIsAt, get scene() { return scene; }, get time() { return clock; } };
  requestAnimationFrame((n) => { last = n; frame(n); });
})();
