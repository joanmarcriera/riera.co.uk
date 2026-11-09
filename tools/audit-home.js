// tools/audit-home.js: Playwright + axe review of a local riera.co.uk page.
// Usage: NODE_PATH=<npx node_modules> CHROME_PATH=<chromium> node tools/audit-home.js <url> <outdir> [widths]
// widths: comma list, default 390,1280; the first is the phone width (focus, anchors, links).
// Checks: 390 px horizontal scroll, heading outline, axe (WCAG 2.x AA), tab order
// (first 8 focus stops with a visible outline), anchors, external link status.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const [url, out = '.', wl = '390,1280'] = process.argv.slice(2);
const widths = wl.split(',').map(Number).filter(n => Number.isFinite(n) && n > 0);
if (!url || !widths.length) { console.error('usage: node tools/audit-home.js <url> <outdir> [390,1280]'); process.exit(2); }
const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
(async () => {
  const exe = process.env.CHROME_PATH;
  const browser = await chromium.launch({ executablePath: exe });
  const res = {};
  for (const w of widths) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 } });
    await page.goto(url, { waitUntil: 'networkidle' });
    const r = {};
    r.scroll = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    await page.addScriptTag({ content: axeSrc });
    const axe = await page.evaluate(async () => {
      const x = await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] });
      return x.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, t: v.nodes.slice(0, 3).map(n => n.target.join(' ')) }));
    });
    r.axe = axe;
    if (w === widths[0]) {
      r.headings = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h => h.tagName + ' ' + h.textContent.trim().slice(0, 60)));
      r.anchors = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href')).filter(h => h.length > 1 && !document.querySelector(h)));
      r.links = await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href]')].map(a => a.href))]);
      const focus = [];
      for (let i = 0; i < 8; i++) {
        await page.keyboard.press('Tab');
        focus.push(await page.evaluate(() => {
          const e = document.activeElement; const s = getComputedStyle(e);
          return (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 30) + ' | outline ' + s.outlineStyle + ' ' + s.outlineWidth;
        }));
      }
      r.focus = focus;
    }
    await page.screenshot({ path: path.join(out, `home-${w}.png`), fullPage: true });
    res[w] = r;
    await page.close();
  }
  await browser.close();
  console.log(JSON.stringify(res, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
