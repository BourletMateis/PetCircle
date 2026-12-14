
import { chromium } from 'playwright';
import fs from 'fs';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1360, height: 900 }, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
const base = fs.readFileSync('/tmp/base-demo.txt', 'utf8');
const ref = base.split('/knowledge/')[1];
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const cible = await page.evaluate(() => {
  const l = Array.from(document.querySelectorAll('.atelier-ligne')).find(x => x.cells[0].textContent.trim() === 'note-de-service-n2026-14-frais-de-mission_1.txt');
  return l ? { nom: l.cells[0].textContent.trim(), ref: l.dataset.ref } : null;
});
console.log('cible :', JSON.stringify(cible));
if (cible) {
  const jeton = await page.evaluate(() => document.querySelector('meta[name=csrf-token]')?.content);
  const code = await page.evaluate(async ([r, k, t]) => {
    const rep = await fetch('/deleteDocument/' + r + '/' + k, { method: 'DELETE', headers: { 'X-CSRF-TOKEN': t, Accept: 'application/json' } });
    return rep.status;
  }, [cible.ref, ref, jeton]);
  console.log('suppression :', code);
}
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1800);
console.log('documents restants :', await page.locator('.atelier-ligne').count());
console.log('alertes :', (await page.locator('.fr-alert__title').allTextContents()).join(' | ') || 'aucune');
await nav.close();

