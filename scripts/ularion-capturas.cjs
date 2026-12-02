/**
 * Screenshots of the Ularion home (and optionally the previous Lumo HP home for comparison).
 * Needs a running server and puppeteer-core + Chrome. Run it through scripts/ularion-capturas.sh.
 *
 *   BASE=http://127.0.0.1:3123 [BASE_ANTES=http://127.0.0.1:3124] node scripts/ularion-capturas.cjs
 *
 * Writes PNGs to docs/ularion/capturas/. Uses only the public pages; no data is submitted.
 */
const path = require('path');
const fs = require('fs');

const PUP = process.env.PUPPETEER_CORE || path.join(process.env.HOME, 'proyectos/lab-3d/node_modules/puppeteer-core');
const puppeteer = require(PUP);
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = process.env.BASE || 'http://127.0.0.1:3123';
const BASE_ANTES = process.env.BASE_ANTES || '';
const OUT = path.join(__dirname, '..', 'docs', 'ularion', 'capturas');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function shoot(browser, { url, file, width, height, mobile = false, reduce = false, scrollTo = null, fullPage = false, hover = null }) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.setViewport({ width, height, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
  if (reduce) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
  await wait(1500);
  if (hover) { await page.mouse.move(hover[0], hover[1]); await wait(600); }
  if (scrollTo !== null) {
    await page.evaluate((y) => window.scrollTo(0, typeof y === 'number' ? y : document.querySelector(y).getBoundingClientRect().top + window.scrollY - 64), scrollTo);
    await wait(2200);
  }
  if (fullPage) {
    // Trigger every reveal before a full-page shot.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
      window.scrollTo(0, 0);
    });
    await wait(1500);
  }
  await page.screenshot({ path: path.join(OUT, file), fullPage });
  await page.close();
  return errors;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars'] });
  const report = {};
  const jobs = [
    { file: 'ularion-desktop-hero.png', url: `${BASE}/`, width: 1440, height: 900, hover: [980, 420] },
    { file: 'ularion-desktop-hero-ensamblado.png', url: `${BASE}/`, width: 1440, height: 900, scrollTo: 1500 },
    { file: 'ularion-desktop-servicio.png', url: `${BASE}/`, width: 1440, height: 900, scrollTo: '#servicio' },
    { file: 'ularion-desktop-metodo.png', url: `${BASE}/`, width: 1440, height: 900, scrollTo: '#metodo' },
    { file: 'ularion-desktop-casos.png', url: `${BASE}/`, width: 1440, height: 900, scrollTo: '#casos' },
    { file: 'ularion-desktop-precio.png', url: `${BASE}/`, width: 1440, height: 900, scrollTo: '#precio' },
    { file: 'ularion-desktop-reglas.png', url: `${BASE}/`, width: 1440, height: 900, scrollTo: '#reglas' },
    { file: 'ularion-desktop-contacto.png', url: `${BASE}/`, width: 1440, height: 900, scrollTo: '#contacto' },
    { file: 'ularion-desktop-completa.png', url: `${BASE}/`, width: 1440, height: 900, reduce: true, fullPage: true },
    { file: 'ularion-movil-hero.png', url: `${BASE}/`, width: 390, height: 844, mobile: true },
    { file: 'ularion-movil-completa.png', url: `${BASE}/`, width: 390, height: 844, mobile: true, reduce: true, fullPage: true },
    { file: 'ularion-tablet-hero.png', url: `${BASE}/`, width: 820, height: 1180 },
    { file: 'ularion-login.png', url: `${BASE}/login`, width: 1440, height: 900 },
  ];
  if (BASE_ANTES) {
    jobs.push(
      { file: 'lumo-antes-desktop-hero.png', url: `${BASE_ANTES}/`, width: 1440, height: 900 },
      { file: 'lumo-antes-desktop-completa.png', url: `${BASE_ANTES}/`, width: 1440, height: 900, reduce: true, fullPage: true },
      { file: 'lumo-antes-movil-hero.png', url: `${BASE_ANTES}/`, width: 390, height: 844, mobile: true },
    );
  }
  for (const j of jobs) {
    try {
      report[j.file] = await shoot(browser, j);
      console.log('ok  ', j.file, report[j.file].length ? `(${report[j.file].length} errores de consola)` : '');
    } catch (e) {
      report[j.file] = [`FALLÓ: ${e.message}`];
      console.log('FAIL', j.file, e.message);
    }
  }
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'consola.json'), JSON.stringify(report, null, 2));
  console.log(`Capturas en ${OUT}`);
})();
