
import { chromium } from 'playwright';
const nav = await chromium.launch();
async function ouvrir(page) {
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
}
async function mesurerTitre(page) {
  return await page.evaluate(() => {
    const t = document.getElementById('atelier-panneau-titre');
    const r = t.getBoundingClientRect();
    const lignes = Math.round(r.height / parseFloat(getComputedStyle(t).lineHeight));
    return { texte: t.textContent, largeur: Math.round(r.width), lignes };
  });
}
const erreurs = [];
// Bureau
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
page.on('pageerror', (e) => erreurs.push('bureau: ' + e));
await ouvrir(page);
await page.locator('.atelier-ligne').nth(2).press('Enter');
await page.waitForTimeout(1600);
console.log('bureau, titre :', JSON.stringify(await mesurerTitre(page)));
console.log('bureau, debordement :', await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
await page.screenshot({ path: '/tmp/revue-bureau-final.png' });
await ctx.close();
// Mobile
const ctx2 = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const page2 = await ctx2.newPage();
page2.on('pageerror', (e) => erreurs.push('mobile: ' + e));
await ouvrir(page2);
await page2.locator('.atelier-ligne').nth(4).press('Enter');
await page2.waitForTimeout(1600);
console.log('mobile, titre :', JSON.stringify(await mesurerTitre(page2)));
console.log('mobile, debordement :', await page2.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
await page2.screenshot({ path: '/tmp/revue-mobile-final.png' });
console.log('erreurs JS :', erreurs.length ? erreurs : 'aucune');
await nav.close();

