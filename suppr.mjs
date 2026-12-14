
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', e => erreurs.push(String(e)));
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
const base = await page.evaluate(() => document.querySelector('a[href*="/conversation/knowledge/"]')?.getAttribute('href'));

// L'appel de suppression est intercepte : aucune donnee n'est touchee.
await page.addInitScript(() => {
  window.__appels = [];
  const vraiFetch = window.fetch;
  window.fetch = (url, options) => {
    if (typeof url === 'string' && url.includes('/deleteDocument/')) {
      window.__appels.push({ url, methode: options?.method });
      return Promise.resolve(new Response('{"success":true}', { status: 200, headers: { 'Content-Type': 'application/json' } }));
    }
    return vraiFetch(url, options);
  };
});
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
await page.click('button:has-text("Voir lesquels")');
await page.waitForTimeout(400);

const avantGroupe = await page.locator('[data-doublon]').count();
const avantTable = await page.locator('.atelier-ligne').count();
await page.locator('.atelier-supprimer').first().click();
await page.waitForTimeout(600);
console.log('confirmation affichee :', await page.locator('text=Cette action est irréversible').count() > 0);
console.log('texte :', (await page.locator('dialog').last().innerText()).replace(/\n/g, ' ').slice(0, 110));
await page.locator('dialog button:has-text("Supprimer")').last().click();
await page.waitForTimeout(1200);
console.log('appel emis :', JSON.stringify(await page.evaluate(() => window.__appels)).slice(0, 120));
console.log('exemplaires : ' + avantGroupe + ' -> ' + await page.locator('[data-doublon]').count());
console.log('lignes du tableau : ' + avantTable + ' -> ' + await page.locator('.atelier-ligne').count());
console.log('erreurs JS :', erreurs.length, erreurs.slice(0,2));
await nav.close();

