
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(String(e)));
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
const base = await page.evaluate(() => document.querySelector('a[href*="/conversation/knowledge/"]')?.getAttribute('href'));
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
if (await page.locator('#atelier-revue-bascule').getAttribute('aria-pressed') !== 'true') {
  await page.click('#atelier-revue-bascule');
  await page.waitForTimeout(1200);
}
await page.evaluate(() => document.querySelector('.tw-flex-1.tw-overflow-y-auto')?.scrollBy(0, 420));
await page.waitForTimeout(500);
console.log('largeurs :', JSON.stringify(await page.evaluate(() => {
  const l = document.querySelectorAll('.atelier-ligne')[3];
  return Array.from(l.cells).filter(c => getComputedStyle(c).display !== 'none')
    .map(c => ({ t: c.textContent.trim().slice(0, 26), w: Math.round(c.getBoundingClientRect().width) }));
})));
console.log('debordement :', await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
await page.screenshot({ path: '/tmp/revue-mobile-lignes.png' });
// Clic sur une ligne au milieu du cadre, comme le ferait un doigt
await page.locator('.atelier-ligne').nth(4).press('Enter');
await page.waitForTimeout(1600);
console.log('bouton relu visible :', await page.locator('#atelier-panneau-revu').isVisible());
console.log('cible du bouton relu :', JSON.stringify(await page.locator('#atelier-panneau-revu').boundingBox()));
await page.screenshot({ path: '/tmp/revue-mobile-panneau.png' });
console.log('erreurs JS :', erreurs.length ? erreurs : 'aucune');
await nav.close();

