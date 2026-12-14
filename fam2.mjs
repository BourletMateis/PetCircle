
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 1100 } });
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
let avecFamilles = null;
for (const lien of liens.slice(0, 5)) {
  await page.goto(lien + '/atelier', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const base = await page.locator('h1').first().innerText().catch(() => '(inaccessible)');
  const docs = await page.locator('.atelier-ligne').count();
  const doublons = await page.locator('.fr-alert--warning h3').first().innerText().catch(() => 'aucun');
  const familles = await page.locator('.fr-alert--info h3').first().innerText().catch(() => 'aucune');
  console.log(base.slice(0,24).padEnd(26), docs + ' docs |', doublons.padEnd(32), '|', familles);
  if (familles !== 'aucune' && ! avecFamilles) avecFamilles = lien;
}
if (avecFamilles) {
  await page.goto(avecFamilles + '/atelier', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(900);
  await page.click('button:has-text("Voir lesquelles")');
  await page.waitForTimeout(500);
  console.log('familles depliees :', await page.locator('#atelier-familles > div').count());
  await page.screenshot({ path: '/tmp/familles.png' });
}
console.log('erreurs JS :', erreurs.length, erreurs.slice(0,2));
await nav.close();

