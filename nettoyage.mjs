
import { chromium } from 'playwright';
import fs from 'fs';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
const base = fs.readFileSync('/tmp/base-url.txt', 'utf8');
const refBase = base.split('/knowledge/')[1];
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1800);
const aSupprimer = [
  '=SOMME(A1:A9).txt',
  'Décision n°2026-14 — frais de mission.txt',
  'decision-n2026-14-frais-de-mission_1.txt',
  'FAQ agents - questions frequentes.txt',
  'Guide pratique du deplacement professionnel.md',
  'Note double espace.txt',
  'Rapport annuel 2025.txt',
  'Rapport annuel 2026.txt',
];
const avant = await page.locator('.atelier-ligne').count();
const cibles = await page.evaluate((noms) => Array.from(document.querySelectorAll('.atelier-ligne'))
  .filter(l => noms.includes(l.cells[0].textContent.trim()))
  .map(l => ({ nom: l.cells[0].textContent.trim(), ref: l.dataset.ref })), aSupprimer);
console.log('avant : ' + avant + ' documents — correspondances : ' + cibles.length + '/' + aSupprimer.length);
if (cibles.length !== aSupprimer.length) {
  console.log('ARRET — trouvés : ' + JSON.stringify(cibles.map(c => c.nom)));
  await nav.close(); process.exit(1);
}
const jeton = await page.evaluate(() => document.querySelector('meta[name=csrf-token]')?.content);
for (const c of cibles) {
  const code = await page.evaluate(async ([ref, kb, t]) => {
    const r = await fetch('/deleteDocument/' + ref + '/' + kb, { method: 'DELETE', headers: { 'X-CSRF-TOKEN': t, Accept: 'application/json' } });
    return r.status;
  }, [c.ref, refBase, jeton]);
  console.log('  ' + c.nom + ' → ' + code);
}
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);
console.log('après : ' + await page.locator('.atelier-ligne').count() + ' documents');
await nav.close();

