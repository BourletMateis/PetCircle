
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
const refBase = base.split('/knowledge/')[1];
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);

const aSupprimer = [
  'decision-n2026-14-frais-de-mission.md',
  'decision-n2026-14-frais-de-mission-1.md',
  'faq-agents-questions-frequentes.md',
  'guide-pratique-du-deplacement-professionnel.md',
  'note-double-espace.md',
  'rapport-annuel-2025.md',
  'rapport-annuel-2026.md',
  'sommea1a9.md',
];

const avant = await page.locator('.atelier-ligne').count();
console.log('documents avant :', avant);

const cibles = await page.evaluate((noms) => Array.from(document.querySelectorAll('.atelier-ligne'))
  .filter(l => noms.includes(l.cells[0].textContent.trim()))
  .map(l => ({ nom: l.cells[0].textContent.trim(), ref: l.dataset.ref })), aSupprimer);
console.log('correspondances exactes :', cibles.length, '/', aSupprimer.length);
if (cibles.length !== aSupprimer.length) { console.log('ARRET : correspondance incomplète'); await nav.close(); process.exit(1); }

const jeton = await page.evaluate(() => document.querySelector('meta[name=csrf-token]')?.content);
for (const c of cibles) {
  const code = await page.evaluate(async ([ref, kb, t]) => {
    const r = await fetch('/deleteDocument/' + ref + '/' + kb, {
      method: 'DELETE', headers: { 'X-CSRF-TOKEN': t, Accept: 'application/json' },
    });
    return r.status;
  }, [c.ref, refBase, jeton]);
  console.log('  ' + c.nom + ' → HTTP ' + code);
}

await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);
console.log('documents après :', await page.locator('.atelier-ligne').count());
console.log('alertes restantes :', (await page.locator('.fr-alert__title').allTextContents()).map(t=>t.trim().replace(/\s+/g,' ')).join(' | '));
console.log('erreurs :', erreurs.length ? erreurs : 'aucune');
await nav.close();

