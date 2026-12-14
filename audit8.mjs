
import { chromium } from 'playwright';
import fs from 'fs';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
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
console.log('alertes :', (await page.locator('.fr-alert__title').allTextContents()).map(t=>t.trim().replace(/\s+/g,' ')).join(' | '));
// Déplier les familles
const bouton = page.locator('#atelier-familles').locator('xpath=preceding-sibling::button[1]');
if (await page.locator('#atelier-familles').count()) {
  await page.locator('button:has-text("Voir lesquelles")').click();
  await page.waitForTimeout(600);
  console.log('familles :', JSON.stringify(await page.evaluate(() =>
    Array.from(document.querySelectorAll('#atelier-familles [data-doublon] .tw-font-medium')).map(e => e.textContent.trim())), null, 1));
  await page.screenshot({ path: '/tmp/audit-familles.png' });
}
console.log('--- filtre ---');
for (const terme of ['rapport annuel', 'rapport-annuel', 'decision frais', 'Décision', 'note double espace', 'frais de mission']) {
  await page.fill('#atelier-filtre', terme);
  await page.waitForTimeout(300);
  console.log('  « ' + terme + ' » → ' + (await page.locator('#atelier-compteur').textContent()).trim());
}
console.log('erreurs :', erreurs.length ? erreurs : 'aucune');
await nav.close();

