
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
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
console.log('documents :', await page.locator('.atelier-ligne').count());
console.log('noms retrouvés :');
console.log(JSON.stringify(await page.evaluate(() => Array.from(document.querySelectorAll('.atelier-ligne'))
  .map(l => l.cells[0].textContent.trim())
  .filter(x => /SOMME|somme|Décision|decision|FAQ|faq|Guide|guide-pratique|Rapport|rapport-annuel|double|Note/i.test(x))), null, 1));
console.log('alertes :', (await page.locator('.fr-alert__title').allTextContents()).map(t=>t.trim().replace(/\s+/g,' ')).join(' | '));
await page.click('button:has-text("Voir lesquelles")');
await page.waitForTimeout(500);
console.log('familles :', JSON.stringify(await page.evaluate(() =>
  Array.from(document.querySelectorAll('#atelier-familles [data-doublon] .tw-font-medium')).map(e => e.textContent.trim()))));
await page.screenshot({ path: '/tmp/audit-noms.png' });
console.log('erreurs :', erreurs.length ? erreurs : 'aucune');
await nav.close();

