
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', e => erreurs.push(String(e)));
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
const liens = await page.evaluate(() => [...document.querySelectorAll('a[href*="/conversation/knowledge/"]')].map(a => a.getAttribute('href')));
for (const lien of liens) {
  await page.goto(lien + '/atelier', { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(700);
  if (await page.locator('.fr-alert--info h3').count() === 0) continue;
  await page.click('button:has-text("Voir lesquelles")');
  await page.waitForTimeout(400);
  await page.click('.atelier-comparer');
  await page.waitForTimeout(4000);
  console.log('debordement mobile :', await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
  console.log('panneau plein ecran :', JSON.stringify(await page.locator('#atelier-panneau').boundingBox()));
  await page.screenshot({ path: '/tmp/comparatif-mobile.png' });
  break;
}
console.log('erreurs JS :', erreurs.length);
await nav.close();

