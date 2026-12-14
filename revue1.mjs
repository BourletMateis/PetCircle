
import { chromium } from 'playwright';
const nav = await chromium.launch();
async function aller(page) {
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
  return base;
}
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') erreurs.push('console: ' + m.text()); });
const base = await aller(page);
console.log('base :', base);
console.log('documents :', await page.locator('.atelier-ligne').count());
console.log('--- mode eteint ---');
console.log('colonne revue presente :', await page.locator('th[data-tri="revue"]').count());
console.log('resume visible :', await page.locator('#atelier-revue-resume').isVisible());
console.log('aria-pressed :', await page.locator('#atelier-revue-bascule').getAttribute('aria-pressed'));
await page.screenshot({ path: '/tmp/revue-eteint.png' });
console.log('--- on allume ---');
await page.click('#atelier-revue-bascule');
await page.waitForTimeout(1200);
console.log('colonne revue presente :', await page.locator('th[data-tri="revue"]').count());
console.log('resume :', (await page.locator('#atelier-revue-resume').textContent())?.trim());
console.log('aria-pressed :', await page.locator('#atelier-revue-bascule').getAttribute('aria-pressed'));
console.log('premiere cellule :', (await page.locator('.atelier-cellule-revue').first().textContent())?.trim());
console.log('debordement :', await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
await page.screenshot({ path: '/tmp/revue-allume.png' });
console.log('erreurs JS :', erreurs.length ? erreurs : 'aucune');
await ctx.close();
await nav.close();

