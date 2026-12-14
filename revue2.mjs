
import { chromium } from 'playwright';
const nav = await chromium.launch();
async function connexion(page) {
  await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="email"]', 'root@gmail.com');
  await page.fill('input[name="password"]', 'Dev-2026!');
  await page.press('input[name="password"]', 'Enter');
  await page.waitForTimeout(3500);
  await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  return await page.evaluate(() => document.querySelector('a[href*="/conversation/knowledge/"]')?.getAttribute('href'));
}
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') erreurs.push('console: ' + m.text()); });
const base = await connexion(page);
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
console.log('mode retenu au chargement (aria-pressed) :', await page.locator('#atelier-revue-bascule').getAttribute('aria-pressed'));
console.log('colonne rendue :', await page.locator('th[data-tri=\"revue\"]').count());
console.log('resume :', (await page.locator('#atelier-revue-resume').textContent())?.trim());
// On consulte un document et on le declare a jour
await page.locator('.atelier-ligne').nth(2).click();
await page.waitForTimeout(1500);
console.log('bouton relu visible :', await page.locator('#atelier-panneau-revu').isVisible());
console.log('libelle :', (await page.locator('#atelier-panneau-revu').textContent())?.trim());
await page.screenshot({ path: '/tmp/revue-panneau.png' });
await page.click('#atelier-panneau-revu');
await page.waitForTimeout(1500);
console.log('apres marquage, libelle :', (await page.locator('#atelier-panneau-revu').textContent())?.trim());
console.log('resume mis a jour :', (await page.locator('#atelier-revue-resume').textContent())?.trim());
const cellule = await page.evaluate(() => {
  const l = document.querySelectorAll('.atelier-ligne')[2];
  const c = l.querySelector('.atelier-cellule-revue');
  return { texte: c?.textContent, classe: c?.className, bulle: c?.title };
});
console.log('cellule de la ligne :', JSON.stringify(cellule));
await page.screenshot({ path: '/tmp/revue-marque.png' });
// tri sur la colonne
await page.click('th[data-tri="revue"] .atelier-tri');
await page.waitForTimeout(400);
console.log('tri applique, aria-sort :', await page.locator('th[data-tri="revue"]').getAttribute('aria-sort'));
console.log('premiere ligne apres tri :', (await page.locator('.atelier-ligne').first().locator('.atelier-cellule-revue').textContent())?.trim());
// on eteint
await page.click('#atelier-panneau-fermer');
await page.click('#atelier-revue-bascule');
await page.waitForTimeout(1000);
console.log('--- eteint ---');
console.log('colonne :', await page.locator('th[data-tri=\"revue\"]').count(), '| resume visible :', await page.locator('#atelier-revue-resume').isVisible());
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
console.log('apres rechargement, aria-pressed :', await page.locator('#atelier-revue-bascule').getAttribute('aria-pressed'));
console.log('debordement :', await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
console.log('erreurs JS :', erreurs.length ? erreurs : 'aucune');
await ctx.close();
await nav.close();

