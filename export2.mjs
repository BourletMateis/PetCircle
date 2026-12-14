
import { chromium } from 'playwright';
import fs from 'fs';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', e => erreurs.push(String(e)));
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);
const premier = await page.evaluate(() => {
  const a = document.querySelector('a[href*="/conversation/knowledge/"]');
  return a ? a.getAttribute('href') : null;
});
await page.goto(premier, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);
const titre = await page.evaluate(() => document.querySelector('h1,h2')?.innerText.trim().slice(0,60));
console.log('base ouverte :', titre);
const bouton = page.locator('a:has-text("Exporter la liste")');
console.log('bouton present :', await bouton.count());
await page.screenshot({ path: '/tmp/export-desktop.png', fullPage: false });

const dl = page.waitForEvent('download', { timeout: 15000 });
await bouton.first().click();
const fichier = await dl;
const chemin = '/tmp/' + fichier.suggestedFilename();
await fichier.saveAs(chemin);
const contenu = fs.readFileSync(chemin, 'utf8');
console.log('fichier :', fichier.suggestedFilename());
console.log('taille :', contenu.length, 'octets');
console.log('--- 6 premieres lignes ---');
console.log(contenu.split('\n').slice(0, 6).join('\n'));
console.log('--- nombre de lignes :', contenu.trim().split('\n').length);
console.log('erreurs JS :', erreurs.length, erreurs.slice(0,2));
await nav.close();

