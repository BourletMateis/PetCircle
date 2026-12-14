
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', e => erreurs.push(String(e)));
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
const base = await (async () => { await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1200); return page.evaluate(() => document.querySelector('a[href*="/conversation/knowledge/"]')?.getAttribute('href')); })();
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);

const visibles = () => page.evaluate(() => document.querySelectorAll('.atelier-ligne:not([hidden])').length);

// FILTRE
await page.fill('#atelier-filtre', 'note');
await page.waitForTimeout(300);
console.log('filtre "note" :', await visibles(), '| compteur :', await page.locator('#atelier-compteur').innerText());
// sans accents
await page.fill('#atelier-filtre', 'declaration');
await page.waitForTimeout(300);
console.log('filtre "declaration" :', await visibles());
await page.fill('#atelier-filtre', 'zzzz');
await page.waitForTimeout(300);
console.log('filtre sans resultat :', await visibles(), '| message :', await page.locator('#atelier-vide').isVisible());
await page.fill('#atelier-filtre', '');
await page.waitForTimeout(300);
console.log('filtre vide :', await visibles());

// TRI
const premier = () => page.evaluate(() => document.querySelector('.atelier-ligne')?.dataset.titre);
console.log('premier (nom) :', await premier());
await page.click('#atelier-table th[data-tri="taille"] .atelier-tri');
await page.waitForTimeout(200);
console.log('premier (taille croissante) :', await premier());
await page.click('#atelier-table th[data-tri="taille"] .atelier-tri');
await page.waitForTimeout(200);
console.log('premier (taille decroissante) :', await premier());
console.log('aria-sort :', await page.getAttribute('#atelier-table th[data-tri="taille"]', 'aria-sort'));
await nav.close();

