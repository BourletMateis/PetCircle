
import { chromium } from 'playwright';
import fs from 'fs';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
const base = fs.readFileSync('/tmp/base-url.txt', 'utf8');
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
console.log('documents :', await page.locator('.atelier-ligne').count());
console.log('alertes :', (await page.locator('.fr-alert__title').allTextContents()).map(t=>t.trim()).join(' | '));
console.log('--- noms complets des nouveaux ---');
console.log(JSON.stringify(await page.evaluate(() => Array.from(document.querySelectorAll('.atelier-ligne'))
  .map(l => ({ nom: l.cells[0].textContent.trim(), taille: l.cells[2].textContent.trim() }))
  .filter(x => /somme|decision|faq|guide|rapport-annuel|note-double/i.test(x.nom))), null, 1));
// Le filtre, sur un accent que le nom ne porte plus
for (const terme of ['décision', 'decision', 'SOMME', 'rapport annuel', 'rapport-annuel']) {
  await page.fill('#atelier-filtre', terme);
  await page.waitForTimeout(300);
  const visibles = await page.evaluate(() => Array.from(document.querySelectorAll('.atelier-ligne:not([hidden])')).length);
  console.log('filtre « ' + terme + ' » → ' + visibles + ' résultat(s) — compteur : ' + await page.locator('#atelier-compteur').textContent());
}
await nav.close();

