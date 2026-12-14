
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
const base = await page.evaluate(() => document.querySelector('a[href*="/conversation/knowledge/"]')?.getAttribute('href'));
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(900);

for (const requete of ['congés', 'remboursement des frais de repas', 'zzzz qwerty poulet volant']) {
  const mesure = await page.evaluate(async (q) => {
    const url = document.querySelector('#atelier-recherche-forme') ? null : null;
    const t0 = performance.now();
    const r = await fetch(window.location.pathname.replace('/atelier', '/recherche') + '?q=' + encodeURIComponent(q), { headers: { Accept: 'application/json' } });
    const d = await r.json();
    return { ms: Math.round(performance.now() - t0), docs: d.documents.length, passages: d.passages, approx: d.approximatif };
  }, requete);
  console.log(JSON.stringify(requete), '→', mesure.ms + ' ms,', mesure.docs, 'documents,', mesure.passages, 'passages, approximatif=' + mesure.approx);
}
// etat vide affiche
await page.fill('#atelier-recherche', 'zzzz qwerty poulet volant');
await page.click('#atelier-chercher');
await page.waitForTimeout(4000);
console.log('message vide :', (await page.locator('#atelier-resultats p').first().innerText()));
await page.click('#atelier-resultats button:has-text("Revenir à la liste")');
await page.waitForTimeout(400);
console.log('retour a la liste :', await page.locator('#atelier-liste').isVisible(), '| champ vide :', JSON.stringify(await page.inputValue('#atelier-recherche')));
await nav.close();

