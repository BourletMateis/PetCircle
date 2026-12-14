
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
  await page.waitForTimeout(1000);
}
// Bureau
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await aller(page);
await page.click('.atelier-ligne:nth-child(2)');
await page.waitForTimeout(2500);
console.log('colonne auteur masquee :', await page.locator('.atelier-colonne-auteur').first().isHidden());
const h1 = await page.evaluate(() => { const h = document.querySelector('#atelier-panneau-contenu h1'); return h ? getComputedStyle(h).fontSize : 'aucun'; });
console.log('taille des titres dans le panneau :', h1);
await page.screenshot({ path: '/tmp/atelier-final.png' });
await ctx.close();
// Mobile
const ctx2 = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const page2 = await ctx2.newPage();
await aller(page2);
console.log('debordement mobile :', await page2.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
await page2.screenshot({ path: '/tmp/atelier-mobile.png' });
await page2.locator('.atelier-ligne').nth(1).click();
await page2.waitForTimeout(2500);
console.log('panneau plein ecran :', JSON.stringify(await page2.locator('#atelier-panneau').boundingBox()));
await page2.screenshot({ path: '/tmp/atelier-mobile-panneau.png' });
await nav.close();

