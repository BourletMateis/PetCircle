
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
console.log('--- filtre par mots ---');
for (const t of ['decision frais', 'frais decision', 'mission 2026-14', 'annuel rapport']) {
  await page.fill('#atelier-filtre', t);
  await page.waitForTimeout(300);
  console.log('  « ' + t + ' » → ' + (await page.locator('#atelier-compteur').textContent()).trim());
}
await page.fill('#atelier-filtre', '');
await page.waitForTimeout(300);

console.log('\n--- recherche dans le contenu ---');
await page.fill('#atelier-recherche', 'delai de remboursement des frais de mission');
await page.click('#atelier-chercher');
await page.waitForTimeout(9000);
console.log('titre :', (await page.locator('#atelier-resultats h2').textContent())?.trim());
console.log('résumé :', (await page.locator('#atelier-resultats p').first().textContent())?.trim());
console.log('documents trouvés :', JSON.stringify(await page.evaluate(() =>
  Array.from(document.querySelectorAll('#atelier-resultats article h3')).map(e => e.textContent.trim())), null, 1));
await page.screenshot({ path: '/tmp/audit-recherche.png', fullPage: false });
console.log('erreurs :', erreurs.length ? erreurs : 'aucune');
fs.writeFileSync('/tmp/audit-etat.txt', 'ok');
await nav.close();

