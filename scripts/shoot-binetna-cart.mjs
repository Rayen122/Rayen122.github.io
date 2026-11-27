import puppeteer from 'puppeteer-core';
import { setTimeout as sleep } from 'node:timers/promises';

const OUT = '/Users/rayen/portfillio/public/shots';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = 'https://binetna-theta.vercel.app';

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  defaultViewport: { width: 1600, height: 1000, deviceScaleFactor: 2 },
  args: ['--hide-scrollbars', '--disable-gpu'],
});
const page = await browser.newPage();
await page.setUserAgent((await browser.userAgent()).replace('HeadlessChrome', 'Chrome'));

// Seed the cart (same shape the site stores) so the drawer shows a real item. The
// add-to-cart button is animation-gated and never fires in headless, so we pre-fill
// localStorage instead of clicking it.
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('binetna-cart-v1', JSON.stringify([{ file: 'C3.png', size: 'L', qty: 1, color: 'Bordeaux' }]));
});

await page.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 60000 }).catch(() => {});
await sleep(3500);

// Hide the PWA install banner, then open the cart drawer (toggle — no trusted event needed).
await page.evaluate(() => {
  window.scrollTo({ top: 0, behavior: 'instant' });
  for (const el of document.querySelectorAll('*')) {
    const st = getComputedStyle(el);
    if ((st.position === 'fixed' || st.position === 'sticky') && /INSTALLER|Application BINETNA/i.test(el.textContent || '')) el.style.display = 'none';
  }
  const btn = [...document.querySelectorAll('button')].find(b => /^panier/i.test((b.textContent || '').trim()));
  if (btn) btn.click();
});
await sleep(1600);

const open = await page.evaluate(() =>
  [...document.querySelectorAll('h1,h2,h3')].map(e => (e.textContent || '').trim()).find(t => /PANIER/i.test(t)));
console.log('drawer heading:', open);

await page.screenshot({ path: `${OUT}/binetna-4.png` });
console.log('shot binetna-4');

await browser.close();
console.log('done');
