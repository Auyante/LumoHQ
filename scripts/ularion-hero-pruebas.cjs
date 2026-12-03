/**
 * Visual + functional test of the Ularion hero animation, before vs after.
 * Run through scripts/ularion-hero-pruebas.sh (outside Claude's sandbox: needs ports and Chrome).
 *
 *   BASE=http://127.0.0.1:3123 [BASE_ANTES=http://127.0.0.1:3124] node scripts/ularion-hero-pruebas.cjs
 *
 * For each viewport (320 → 1920) it captures the hero on open, mid-assembly and assembled, and measures:
 *   - horizontal overflow of the page
 *   - assembled mark (canvas data-mark) overlapping the headline, lede or buttons
 *   - mark clipped by its canvas
 *   - stage (phones/tablets) overlapping the copy above it
 *   - cumulative layout shift during load
 *   - scroll smoothness: rAF frame times during a scripted scroll with 4× CPU throttling (phones)
 * Plus reduced-motion shots. Output: docs/ularion/pruebas-hero/ (PNG + informe.json + informe.md).
 * Chrome only: real Safari/iOS is not covered here (see informe.md).
 */
const path = require('path');
const fs = require('fs');

const puppeteer = require(process.env.PUPPETEER_CORE || path.join(process.env.HOME, 'proyectos/lab-3d/node_modules/puppeteer-core'));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = process.env.BASE || 'http://127.0.0.1:3123';
const BASE_ANTES = process.env.BASE_ANTES || '';
const OUT = path.join(__dirname, '..', 'docs', 'ularion', 'pruebas-hero');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const IOS_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

const VIEWPORTS = [
  [320, 568], [375, 667], [390, 844], [430, 932], [768, 1024], [1024, 768], [1280, 720], [1440, 900], [1920, 1080],
];

async function open(browser, url, [w, h], { reduce = false } = {}) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const mobile = w <= 430;
  if (mobile) await page.setUserAgent(IOS_UA);
  await page.setViewport({ width: w, height: h, deviceScaleFactor: mobile ? 3 : w < 1100 ? 2 : 1, isMobile: mobile, hasTouch: w < 1100 });
  if (reduce) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.evaluateOnNewDocument(() => {
    window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 90000 });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await wait(1800);
  return { page, errors };
}

/** Scroll so the hero reaches assembly `p` (new layout: stage on <1024, pinned panel on ≥1024; old: always pinned). */
async function scrollToP(page, p) {
  await page.evaluate((p) => {
    const sec = document.getElementById('top');
    const lg = matchMedia('(min-width: 1024px) and (min-height: 700px)').matches;
    const stage = sec.querySelector('canvas').parentElement;
    const pinned = sec.offsetHeight > innerHeight * 1.3; // old layout pins at every width
    let y;
    if (lg || pinned) {
      const sticky = sec.firstElementChild;
      const span = sec.offsetHeight - (sticky.offsetHeight + 64);
      y = sec.offsetTop + span * 0.85 * p;
    } else {
      const r = stage.getBoundingClientRect();
      const top0 = r.top + scrollY, vh = document.documentElement.clientHeight;
      const start = vh, end = vh * 0.45 - r.height / 2;
      y = top0 - (start - p * (start - end));
    }
    scrollTo(0, Math.max(0, Math.round(y)));
  }, p);
  await wait(1600);
}

async function measure(page) {
  return page.evaluate(() => {
    const R = (el) => { const b = el.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; };
    const hit = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
    const sec = document.getElementById('top');
    const canvas = sec.querySelector('canvas');
    const C = R(canvas);
    const copy = [sec.querySelector('h1'), ...sec.querySelectorAll('h1 ~ p, h1 ~ div a')].filter(Boolean);
    const out = {
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      assembly: (sec.textContent.match(/(\d{3})%/) || [])[1] || null,
      cls: Number(window.__cls.toFixed(4)),
      markOverCopy: [], markClipped: false, stageOverCopy: false,
    };
    const m = (canvas.dataset.mark || '').split(',').map(Number);
    if (m.length === 3 && m.every(Number.isFinite)) {
      const [x, y, ms] = m;
      const M = { l: C.l + x - 0.78 * ms, r: C.l + x + 0.78 * ms, t: C.t + y - 0.95 * ms, b: C.t + y + 0.95 * ms };
      out.markClipped = M.l < C.l - 1 || M.r > C.r + 1 || M.t < C.t - 1 || M.b > C.b + 1;
      out.markOverCopy = copy.filter((el) => hit(M, R(el))).map((el) => el.tagName + ':' + el.textContent.trim().slice(0, 24));
    }
    // Pinned panel: copy (incl. buttons) must end above the HUD, or it is clipped.
    const hud = sec.querySelector('[aria-hidden="true"].grid');
    out.copyUnderHud = matchMedia('(min-width: 1024px) and (min-height: 700px)').matches && !!hud && Math.max(...copy.map((el) => R(el).b)) > R(hud).t + 1;
    if (!matchMedia('(min-width: 1024px) and (min-height: 700px)').matches) {
      const lastCopy = Math.max(...copy.map((el) => R(el).b), R(sec.querySelector('h1 ~ p:last-of-type') || sec.querySelector('h1')).b);
      // The top 9% of the stage is a fade-in mask, so a touch there is not a collision.
      out.stageOverCopy = C.t + (C.b - C.t) * 0.09 < lastCopy - 1;
    }
    return out;
  });
}

/** Scripted touch-like scroll through the hero with 4× CPU throttling; returns frame-time stats. */
async function smoothness(page) {
  const cdp = await page.target().createCDPSession();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.evaluate(() => scrollTo(0, 0));
  await wait(600);
  const r = await page.evaluate(() => new Promise((res) => {
    const total = Math.min(document.getElementById('top').offsetHeight + 400, 2400), dur = 2200;
    const t0 = performance.now(); let last = t0; const dts = [];
    const step = (now) => {
      dts.push(now - last); last = now;
      const k = Math.min(1, (now - t0) / dur);
      scrollTo(0, total * (1 - Math.pow(1 - k, 3))); // momentum-like ease-out
      if (k < 1) requestAnimationFrame(step); else {
        dts.shift(); dts.sort((a, b) => a - b);
        const avg = dts.reduce((s, v) => s + v, 0) / dts.length;
        res({ fps: Math.round(1000 / avg), p95ms: Math.round(dts[Math.floor(dts.length * 0.95)]), longFrames: dts.filter((d) => d > 50).length, frames: dts.length });
      }
    };
    requestAnimationFrame(step);
  }));
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  return r;
}

(async () => {
  fs.mkdirSync(path.join(OUT, 'despues'), { recursive: true });
  fs.mkdirSync(path.join(OUT, 'antes'), { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars'] });
  const report = { fecha: new Date().toISOString(), despues: {}, antes: {}, reducido: {} };

  for (const lang of ['es', 'en']) {
    for (const vp of VIEWPORTS) {
      if (lang === 'en' && ![390, 1440].includes(vp[0])) continue; // EN: one phone + one desktop
      const name = `${lang}-${vp[0]}x${vp[1]}`;
      const { page, errors } = await open(browser, `${BASE}/`, vp);
      if (lang === 'en') { await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'EN'); b && b.click(); }); await wait(800); }
      const res = { errors };
      res.abrir = await measure(page);
      await page.screenshot({ path: path.join(OUT, 'despues', `${name}-1-abrir.png`) });
      await scrollToP(page, 0.5);
      res.medio = await measure(page);
      await page.screenshot({ path: path.join(OUT, 'despues', `${name}-2-medio.png`) });
      await scrollToP(page, 1);
      res.final = await measure(page);
      await page.screenshot({ path: path.join(OUT, 'despues', `${name}-3-final.png`) });
      if (vp[0] <= 430 || vp[0] === 1440) res.fluidez = await smoothness(page);
      report.despues[name] = res;
      const f = res.final;
      console.log(`${name}: ensamble ${res.abrir.assembly}%→${f.assembly}% · overflowX ${f.overflowX || res.abrir.overflowX} · isotipo sobre texto ${f.markOverCopy.length ? f.markOverCopy.join(' | ') : 'no'} · isotipo recortado ${f.markClipped} · escenario sobre texto ${f.stageOverCopy} · texto bajo HUD ${f.copyUnderHud} · CLS ${res.abrir.cls}${res.fluidez ? ` · ${res.fluidez.fps} fps (CPU 4×), p95 ${res.fluidez.p95ms} ms, cuadros >50 ms ${res.fluidez.longFrames}` : ''}${errors.length ? ' · ERRORES ' + errors.join(' | ') : ''}`);
      await page.close();
    }
  }

  for (const vp of [[390, 844], [1440, 900]]) {
    const { page, errors } = await open(browser, `${BASE}/`, vp, { reduce: true });
    await page.screenshot({ path: path.join(OUT, 'despues', `es-${vp[0]}x${vp[1]}-reducido.png`) });
    report.reducido[`${vp[0]}`] = { ...(await measure(page)), errors };
    console.log(`reducido ${vp[0]}: ensamble ${report.reducido[`${vp[0]}`].assembly}%${errors.length ? ' · ERRORES ' + errors.join(' | ') : ''}`);
    await page.close();
  }

  if (BASE_ANTES) {
    for (const vp of VIEWPORTS) {
      const name = `es-${vp[0]}x${vp[1]}`;
      const { page } = await open(browser, `${BASE_ANTES}/`, vp);
      await page.screenshot({ path: path.join(OUT, 'antes', `${name}-1-abrir.png`) });
      await scrollToP(page, 0.5);
      await page.screenshot({ path: path.join(OUT, 'antes', `${name}-2-medio.png`) });
      await scrollToP(page, 1);
      await page.screenshot({ path: path.join(OUT, 'antes', `${name}-3-final.png`) });
      if (vp[0] <= 430) report.antes[name] = { fluidez: await smoothness(page) };
      console.log(`antes ${name}: capturado${report.antes[name] ? ` · ${report.antes[name].fluidez.fps} fps (CPU 4×)` : ''}`);
      await page.close();
    }
  }

  await browser.close();
  fs.writeFileSync(path.join(OUT, 'informe.json'), JSON.stringify(report, null, 2));
  const fails = Object.entries(report.despues).filter(([, r]) => ['abrir', 'medio', 'final'].some((k) => r[k].overflowX || r[k].copyUnderHud || r[k].markOverCopy.length || r[k].markClipped || r[k].stageOverCopy) || r.errors.length);
  fs.writeFileSync(path.join(OUT, 'informe.md'), [
    '# Pruebas del hero de Ularion', '', `Fecha: ${report.fecha}`, '',
    `Viewports: ${VIEWPORTS.map((v) => v.join('×')).join(', ')} (ES) + 390 y 1440 (EN) + movimiento reducido.`,
    'Motor: Chrome headless con emulación móvil (UA de iPhone, táctil, DPR 3). **No cubre Safari/WebKit real**: probar en iPhone físico.', '',
    fails.length ? `**Fallos:** ${fails.map(([n]) => n).join(', ')}` : '**Sin fallos** en desbordamiento, colisiones, recortes ni errores de consola.', '',
    '```json', JSON.stringify(report, null, 2), '```',
  ].join('\n'));
  console.log(`\nInforme: ${path.join(OUT, 'informe.md')}${fails.length ? ` · FALLOS: ${fails.map(([n]) => n).join(', ')}` : ' · sin fallos'}`);
})().catch((e) => { console.error(e); process.exit(1); });
