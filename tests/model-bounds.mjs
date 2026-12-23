// Rasterize onto a roomier canvas so a bad declared bound cannot hide the evidence.
export async function modelBounds(page) {
  return page.evaluate(() => {
    const T = Town, { D, K } = T, previous = D.ctx(), cached = T.cached;
    const makeContext = () => document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const model = makeContext(), layer = makeContext(), issues = {}, kinds = new Set(), layers = new Set();
    const objects = [...T.list, ...T.movers, ...T.sky];
    const placedKinds = new Set(objects.map((o) => o.k));
    const fixtures = { signpost: {}, lights: { len: 140, h: 100, axis: 'v' } };
    for (const [k, o] of Object.entries(fixtures)) if (!placedKinds.has(k)) {
      const b = typeof K[k].b === 'function' ? K[k].b(o) : K[k].b;
      objects.push({ ...o, k, u: 0, v: 0, b });
    }
    let name;
    function check(g, b, label, draw) {
      const pad = 128, x = Math.floor(b[0]) - pad, y = Math.floor(b[1]) - pad;
      const w = Math.ceil(b[2]) + pad - x, h = Math.ceil(b[3]) + pad - y;
      if (g.canvas.width !== w || g.canvas.height !== h) { g.canvas.width = w; g.canvas.height = h; }
      g.resetTransform(); g.clearRect(0, 0, w, h); g.translate(-x, -y);
      const old = D.ctx(); D.use(g); draw(); D.use(old);
      const pixels = g.getImageData(0, 0, w, h).data;
      let l = w, t = h, r = 0, d = 0;
      for (let j = 0, p = 3; j < h; j++) for (let i = 0; i < w; i++, p += 4) if (pixels[p]) {
        l = Math.min(l, i); t = Math.min(t, j); r = Math.max(r, i + 1); d = Math.max(d, j + 1);
      }
      if (l === w) throw new Error(`No artwork for ${label}`);
      const over = [b[0] - (x + l), b[1] - (y + t), x + r - b[2], y + d - b[3]];
      if (over.some((n) => n > 0.99)) issues[label] = over.map((n, i) => Math.max(issues[label]?.[i] || 0, Math.ceil(n)));
    }
    const checked = new Set();
    T.cached = (key, b, fn) => {
      if (!checked.has(key)) {
        checked.add(key); layers.add(name);
        check(layer, b, `${name} (cache)`, fn);
      }
      fn();
    };
    try {
      for (const o of objects) {
        name = o.k;
        const kind = K[name]; kinds.add(name);
        D.tone = o.tone || T.shadeAt(o.u, o.v);
        if (kind.still) check(model, o.b, `${name} (still cache)`, () => kind.d(o));
        if (kind.still && !kind.sway && !kind.over) continue;
        for (const time of kind.sway ? [-1, 1] : [0, 0.37, 0.7, 1.3, 2.4, 3.8, 6.3, 9.2, 12.1]) {
          check(model, o.b, name, () => {
            const bob = o.float ? Math.sin(time * 1.6) * 3 : 0;
            const dir = o.to || o.rad ? (time < 2 ? -1 : 1) : o.dir;
            if (kind.sway) model.transform(1, 0, time * kind.sway * 1.4, 1, 0, 0);
            model.translate(0, bob); kind.d({ ...o, dir }, time); kind.over?.(o, time);
          });
        }
      }
    } finally { T.cached = cached; D.use(previous); }
    return { count: objects.length, kinds: kinds.size, unused: Object.keys(K).filter((k) => !kinds.has(k)), layers: layers.size, issues };
  });
}
