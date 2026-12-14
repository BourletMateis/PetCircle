
import { chromium } from 'playwright';
import fs from 'fs';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(String(e)));
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
const base = fs.readFileSync('/tmp/base-url.txt', 'utf8');
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
await page.fill('#atelier-recherche', 'delai de remboursement des frais de mission');
await page.click('#atelier-chercher');
await page.waitForTimeout(9000);
const t0 = Date.now();
await page.click('button:has-text("Comparer ces passages")');
await page.waitForTimeout(2000);
for (let i = 0; i < 12; i++) {
  const txt = (await page.locator('#atelier-constat').textContent()) || '';
  if (!/relit les passages/.test(txt) && txt.trim().length > 0) break;
  await page.waitForTimeout(3000);
}
console.log('durée : ' + Math.round((Date.now() - t0)/1000) + ' s');
console.log('--- constat ---');
console.log((await page.locator('#atelier-constat').textContent())?.replace(/\s+/g, ' ').trim().slice(0, 2000));
await page.screenshot({ path: '/tmp/audit-constat.png' });
console.log('erreurs :', erreurs.length ? erreurs : 'aucune');
await nav.close();

