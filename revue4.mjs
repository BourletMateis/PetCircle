
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const page = await ctx.newPage();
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
await page.evaluate(() => document.querySelector('.tw-flex-1.tw-overflow-y-auto')?.scrollBy(0, 400));
await page.waitForTimeout(500);
const largeurs = await page.evaluate(() => {
  const l = document.querySelectorAll('.atelier-ligne')[3];
  return Array.from(l.cells).filter(c => getComputedStyle(c).display !== 'none')
    .map(c => ({ t: c.textContent.trim().slice(0, 30), w: Math.round(c.getBoundingClientRect().width), coupe: c.scrollWidth > c.clientWidth + 1 }));
});
console.log(JSON.stringify(largeurs, null, 1));
await page.screenshot({ path: '/tmp/revue-mobile-lignes.png' });
await page.locator('.atelier-ligne').nth(5).click();
await page.waitForTimeout(1500);
console.log('bouton relu visible :', await page.locator('#atelier-panneau-revu').isVisible());
console.log('cible :', JSON.stringify(await page.locator('#atelier-panneau-revu').boundingBox()));
await page.screenshot({ path: '/tmp/revue-mobile-panneau.png' });
await nav.close();

