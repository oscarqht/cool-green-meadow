// Plays the real game in Chromium. Usage: npm run test:play (screenshots go to outputs/)
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

const port = 20000 + Math.floor(Math.random() * 20000), url = `http://localhost:${port}/`;
const server = spawn(process.execPath, ['tools/serve.mjs'], { env: { ...process.env, PORT: port }, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((ok) => server.stdout.once('data', ok));
mkdirSync('outputs', { recursive: true });
const browser = await chromium.launch({ channel: 'chromium' });
const errors = [];
const open = async (opts) => { const ctx = await browser.newContext(opts), page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text())); await page.goto(url); await page.waitForTimeout(500); return page; };
const step = (name) => console.log('ok  ' + name);
const cam = (p) => p.evaluate(() => ({ ...Town.game.view, found: Town.game.found.size }));
const spot = (p, id) => p.evaluate((q) => { const i = Town.items.find((o) => o.id === q), v = Town.game.view, r = document.querySelector('#town').getBoundingClientRect(); return [r.left + (i.x - v.x) * v.scale, r.top + (i.y - v.y) * v.scale]; }, id);
const goTo = (p, id) => p.evaluate((q) => { const i = Town.items.find((o) => o.id === q); Town.game.center(i.x, i.y); }, id);

try {
  const page = await open({ viewport: { width: 1440, height: 900 } });

  // How much of each object survives whatever is drawn in front of it, over time
  const shown = await page.evaluate(() => {
    const T = Town, c = document.querySelector('#town'), g = c.getContext('2d'), out = {};
    for (const it of T.items) {
      T.game.center(it.x, it.y); const v = T.game.view, k = c.width / v.w, s = Math.round(50 * k), x = Math.round((it.x - v.x) * k - s / 2), y = Math.round((it.y - v.y) * k - s / 2);
      const grab = (t) => { T.game.render(t, performance.now()); return g.getImageData(x, y, s, s).data; }, i = T.list.indexOf(it); let worst = 1, contrast = 0;
      for (const t of [1, 4.7, 9.3, 15.1, 22.9, 31.4, 47.2, 60.5]) {
        const real = grab(t); T.list.splice(i, 1); const none = grab(t); T.list.push(it); const top = grab(t); T.list.pop(); T.list.splice(i, 0, it);
        let a = 0, b = 0, d = 0; for (let p = 0; p < top.length; p += 4) { const diff = (m, n) => Math.abs(m[p] - n[p]) + Math.abs(m[p + 1] - n[p + 1]) + Math.abs(m[p + 2] - n[p + 2]); const q = diff(top, none); if (q > 60) { b++; d += q; if (diff(real, none) > 60 && diff(real, top) < 60) a++; } }
        worst = Math.min(worst, a / b); contrast = Math.max(contrast, d / b / 3);
      }
      out[it.id] = [Math.round(worst * 100), Math.round(contrast)];
    }
    return out;
  });
  console.log('    visible %, contrast:', JSON.stringify(shown));
  for (const [id, [pct]] of Object.entries(shown)) assert.ok(pct >= 60, `${id} is only ${pct}% visible`);
  step('every object stays at least 60% visible');

  await page.evaluate(() => Town.game.center(2905, 1960));
  const a = await cam(page); await page.mouse.move(700, 400); await page.mouse.down(); await page.mouse.move(400, 250, { steps: 8 }); await page.waitForTimeout(150); await page.mouse.up();
  const b = await cam(page); assert.ok(Math.abs((b.x - a.x) * a.scale - 300) < 25 && Math.abs((b.y - a.y) * a.scale - 150) < 25, JSON.stringify([a, b])); step('mouse drag pans the map');
  await page.mouse.move(700, 400); for (let i = 0; i < 9; i++) { await page.mouse.down(); await page.mouse.move(1400, 700, { steps: 4 }); await page.mouse.up(); await page.mouse.move(700, 400); } await page.waitForTimeout(600);
  const edge = await cam(page); assert.ok(edge.x === 0 && edge.y >= 0); step('panning stops at the map edge');

  // Dragging above was the first gesture, so the music should be playing by now.
  const level = () => page.evaluate(() => (Town.music.gain ? Town.music.gain.gain.value : 0)), music = () => page.getAttribute('#music', 'aria-pressed');
  await page.waitForFunction(() => Town.music.state === 'running' && Town.music.gain.gain.value > 0.4, null, { timeout: 8000 }); assert.equal(await music(), 'true'); step('music starts after the first touch');
  await page.click('#music'); await page.waitForTimeout(700); assert.ok((await level()) < 0.01); assert.equal(await music(), 'false'); await page.click('#music'); await page.waitForTimeout(1500); assert.ok((await level()) > 0.4); step('the music button mutes and unmutes');

  await goTo(page, 'duck'); let p = await spot(page, 'duck'); await page.mouse.move(...p); await page.mouse.down(); await page.mouse.move(p[0] + 60, p[1], { steps: 4 }); await page.waitForTimeout(120); await page.mouse.up(); assert.equal((await cam(page)).found, 0); step('a drag that starts on an object does not collect it');
  await goTo(page, 'duck'); p = await spot(page, 'duck'); await page.mouse.click(p[0] + 150, p[1] + 120); assert.equal((await cam(page)).found, 0); step('a wrong click changes nothing');
  await page.mouse.click(...p); await page.mouse.click(...p); assert.equal((await cam(page)).found, 1); assert.equal(await page.textContent('#count'), '1'); assert.ok(await page.locator('[data-item=duck].found').count()); step('a correct click counts once');
  await page.waitForTimeout(700); await page.screenshot({ path: 'outputs/desktop-found.png' });

  const ids = await page.evaluate(() => Town.ITEMS.map((i) => i.id));
  for (const id of ids.filter((i) => i !== 'duck')) { assert.equal(await page.locator('#win[open]').count(), 0); await goTo(page, id); await page.mouse.click(...(await spot(page, id))); }
  assert.equal(await page.textContent('#count'), '16'); await page.waitForSelector('#win[open]', { timeout: 4000 }); await page.waitForTimeout(700); await page.screenshot({ path: 'outputs/desktop-win.png' }); step('the last object opens the win screen');
  await page.click('#replay'); assert.equal((await cam(page)).found, 0); assert.equal(await page.locator('.found').count(), 0); assert.equal(await page.locator('#win[open]').count(), 0); step('Play again resets the hunt');
  await goTo(page, 'duck'); await page.mouse.click(...(await spot(page, 'duck'))); await page.click('#restart'); await page.click('#again-no'); assert.equal((await cam(page)).found, 1); await page.click('#restart'); await page.click('#again-yes'); assert.equal((await cam(page)).found, 0); step('Restart asks first, then resets');

  const speed = await page.evaluate(async () => { const out = {}; for (const [n, x, y] of [['harbour', 1500, 2850], ['market', 2905, 1960], ['roofs', 4700, 700], ['fair', 4400, 1900], ['beach', 5100, 2500], ['hill', 1200, 500]]) { Town.game.center(x, y); await new Promise((r) => setTimeout(r, 300)); const t0 = performance.now(); let f = 0; await new Promise((ok) => { const tick = () => { f++; performance.now() - t0 > 1200 ? ok() : requestAnimationFrame(tick); }; requestAnimationFrame(tick); }); out[n] = Math.round((f * 1000) / (performance.now() - t0)); } return out; });
  console.log('    frames per second:', JSON.stringify(speed));
  for (const [n, x, y] of [['harbour', 1500, 2850], ['market', 2905, 1960], ['roofs', 4700, 700], ['fair', 4400, 1900], ['beach', 5100, 2500], ['hill', 1200, 500], ['lanes', 2700, 900]]) { await page.evaluate(([q, w]) => Town.game.center(q, w), [x, y]); await page.waitForTimeout(350); await page.screenshot({ path: `outputs/desktop-${n}.png` }); }

  const phone = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const fit = await phone.evaluate(() => ({ over: document.documentElement.scrollWidth > innerWidth, tray: [...document.querySelectorAll('#list button')].map((q) => q.getBoundingClientRect()).every((r) => r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.width >= 38), stage: document.querySelector('#stage').clientHeight }));
  assert.ok(!fit.over && fit.tray && fit.stage > 550, JSON.stringify(fit)); step('phone layout shows the whole checklist and progress');
  const cdp = await phone.context().newCDPSession(phone), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const m0 = await cam(phone); await touch('touchStart', 300, 400); for (let i = 1; i <= 8; i++) await touch('touchMove', 300 - i * 20, 400 - i * 10); await phone.waitForTimeout(150); await touch('touchEnd'); const m1 = await cam(phone);
  assert.ok(m1.x - m0.x > 150 && m1.y - m0.y > 70, JSON.stringify([m0, m1])); step('touch swipe pans the map');
  await goTo(phone, 'duck'); await phone.touchscreen.tap(...(await spot(phone, 'duck'))); assert.equal((await cam(phone)).found, 1); await phone.waitForTimeout(700); step('touch tap collects an object'); await phone.screenshot({ path: 'outputs/phone.png' });

  assert.deepEqual(errors, []); step('no page errors');
} finally { await browser.close(); server.kill(); }
