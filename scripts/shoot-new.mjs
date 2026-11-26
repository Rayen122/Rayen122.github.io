import puppeteer from 'puppeteer-core';
import { setTimeout as sleep } from 'node:timers/promises';

const OUT = '/Users/rayen/portfillio/public/shots';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  defaultViewport: { width: 1600, height: 1000, deviceScaleFactor: 2 },
  args: ['--hide-scrollbars', '--disable-gpu'],
});
const page = await browser.newPage();
await page.setUserAgent((await browser.userAgent()).replace('HeadlessChrome', 'Chrome'));

const BASE = 'https://binetna-theta.vercel.app';
const shots = [
  ['binetna-1', 0],
  ['binetna-2', 1200],
  ['binetna-3', 2600],
];
for (const [name, scroll] of shots) {
  await page.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 60000 }).catch(() => {});
  await sleep(2000);
  // Dismiss the "Installer l'app" PWA banner so it stays out of the frame.
  await page.evaluate(() => {
    for (const b of document.querySelectorAll('button, [role=button], a')) {
      const s = (b.getAttribute('aria-label') || b.textContent || '').trim().toLowerCase();
      if (s === '×' || s === 'x' || s === 'fermer' || s === 'close' || s === 'plus tard') { b.click(); return; }
    }
    // fallback: hide any fixed install banner
    for (const el of document.querySelectorAll('*')) {
      if (/INSTALLER/i.test(el.textContent || '') && getComputedStyle(el).position === 'fixed') { el.style.display = 'none'; }
    }
  }).catch(() => {});
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), scroll);
  // Let the lazy product images load in.
  await sleep(4500);
  // Hide the PWA install banner right before the frame (it reappears on a timer).
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('*')) {
      const st = getComputedStyle(el);
      if ((st.position === 'fixed' || st.position === 'sticky') && /INSTALLER|Application BINETNA/i.test(el.textContent || '')) {
        el.style.display = 'none';
      }
    }
  }).catch(() => {});
  await sleep(300);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log(name);
}

await browser.close();
console.log('done');
