import { chromium } from 'playwright-core';
import fs from 'node:fs';
const out = 'C:/Users/DOMAIN/AppData/Local/Temp/opencode/shots9';
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const errors = [];
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on('pageerror', (e) => errors.push('desktop pageerror: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error') errors.push('desktop console: ' + m.text()); });
await p.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts && document.fonts.ready);
await p.waitForTimeout(800);
const cfg = await p.evaluate(() => window.__wonders.film.config);
console.log('CONFIG', JSON.stringify({ totalVh: cfg.totalVh, openingVh: cfg.openingVh, subtitles: cfg.subtitles }));
const go = async (vh, name) => {
  await p.evaluate((y) => window.__wonders.smooth.lenis.scrollTo(y, { immediate: true, force: true, lock: false }), vh * 9);
  await p.waitForTimeout(500);
  if (name) await p.screenshot({ path: `${out}/${name}.png` });
};
await go(96 * 0.55, 'line0');
await go(96 * 1.55, 'line1');
await go(96 * 5.55, 'line5');
await go(96 * 8.55, 'line8');
// real wheel sanity: single tick moves gently
const y0 = await p.evaluate(() => Math.round(scrollY));
await p.mouse.wheel(0, 100);
await p.waitForTimeout(900);
const y1 = await p.evaluate(() => Math.round(scrollY));
console.log('single 100px wheel tick moved', y1 - y0, 'px');

// mobile load + programmatic scroll
const m = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
m.on('pageerror', (e) => errors.push('mobile pageerror: ' + e.message));
await m.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
await m.evaluate(() => document.fonts && document.fonts.ready);
await m.waitForTimeout(700);
await m.evaluate(() => window.__wonders.smooth.lenis.scrollTo(3000, { immediate: true, force: true }));
await m.waitForTimeout(500);
console.log('mobile scrollY after scrollTo', await m.evaluate(() => Math.round(scrollY)), 'overflow', await m.evaluate(() => document.documentElement.scrollWidth - innerWidth));
console.log('ERRORS', errors.length ? errors.join(' | ') : 'none');
await b.close();
