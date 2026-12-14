
import { chromium } from 'playwright';
import fs from 'fs';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') erreurs.push('console: ' + m.text()); });
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
const base = fs.readFileSync('/tmp/base-url.txt', 'utf8');
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);

console.log('=== COMPARATIF DE DEUX VERSIONS ===');
await page.click('button:has-text("Voir lesquelles")');
await page.waitForTimeout(500);
await page.click('button:has-text("Voir ce qui change")');
await page.waitForTimeout(3000);
console.log('titre du panneau :', (await page.locator('#atelier-panneau-titre').textContent())?.trim());
const diff = (await page.locator('#atelier-panneau-contenu').textContent())?.replace(/\s+/g,' ').trim();
console.log('comparatif :', diff?.slice(0, 700));
await page.screenshot({ path: '/tmp/audit-diff.png' });
await page.click('#atelier-panneau-fermer');
await page.waitForTimeout(400);

console.log('\n=== SUIVI DES RELECTURES ===');
if (await page.locator('#atelier-revue-bascule').getAttribute('aria-pressed') !== 'true') {
  await page.click('#atelier-revue-bascule');
  await page.waitForTimeout(1200);
}
console.log('résumé :', (await page.locator('#atelier-revue-resume').textContent())?.trim());
await page.fill('#atelier-filtre', 'faq agents');
await page.waitForTimeout(400);
await page.locator('.atelier-ligne:not([hidden])').first().press('Enter');
await page.waitForTimeout(2000);
console.log('titre :', (await page.locator('#atelier-panneau-titre').textContent())?.trim());
console.log('aperçu :', (await page.locator('#atelier-panneau-contenu').textContent())?.replace(/\s+/g,' ').trim().slice(0, 200));
await page.click('#atelier-panneau-revu');
await page.waitForTimeout(1500);
console.log('après marquage :', (await page.locator('#atelier-panneau-revu').textContent())?.trim());
await page.screenshot({ path: '/tmp/audit-revue.png' });

console.log('\n=== EXPORT ===');
const tele = page.waitForEvent('download');
await page.click('a:has-text("Exporter la liste")');
const fichier = await tele;
const chemin = '/tmp/audit-export.xlsx';
await fichier.saveAs(chemin);
console.log('fichier :', fichier.suggestedFilename(), '—', fs.statSync(chemin).size, 'octets');

console.log('\nerreurs :', erreurs.length ? erreurs : 'aucune');
await nav.close();

