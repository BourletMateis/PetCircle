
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
// On s'assure que le mode est allume, quel que soit l'etat laisse par un essai precedent.
if (await page.locator('#atelier-revue-bascule').getAttribute('aria-pressed') !== 'true') {
  await page.click('#atelier-revue-bascule');
  await page.waitForTimeout(1200);
}
console.log('colonne :', await page.locator('th[data-tri=\"revue\"]').count());
console.log('resume :', (await page.locator('#atelier-revue-resume').textContent())?.trim());
console.log('debordement :', await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
console.log('colonne revue :', JSON.stringify(await page.locator('th[data-tri="revue"]').boundingBox()));
console.log('cible du bouton :', JSON.stringify(await page.locator('#atelier-revue-bascule').boundingBox()));
await page.screenshot({ path: '/tmp/revue-mobile.png' });
await page.locator('.atelier-ligne').nth(1).click();
await page.waitForTimeout(1500);
console.log('bouton relu visible en mobile :', await page.locator('#atelier-panneau-revu').isVisible());
console.log('cible du bouton relu :', JSON.stringify(await page.locator('#atelier-panneau-revu').boundingBox()));
await page.screenshot({ path: '/tmp/revue-mobile-panneau.png' });
console.log('erreurs JS :', erreurs.length ? erreurs : 'aucune');
await nav.close();

