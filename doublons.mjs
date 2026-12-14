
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
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
console.log('bandeau doublons :', await page.locator('text=groupes de fichiers identiques').count(), '|', await page.locator('.fr-alert--warning h3').first().innerText().catch(() => 'aucun'));
await page.click('button:has-text("Voir lesquels")');
await page.waitForTimeout(500);
console.log('groupes deplies :', await page.locator('#atelier-doublons > div').count());
console.log('exemplaires listes :', await page.locator('[data-doublon]').count());
console.log('boutons supprimer :', await page.locator('.atelier-supprimer').count());
await page.screenshot({ path: '/tmp/doublons-atelier.png' });
console.log('erreurs JS :', erreurs.length, erreurs.slice(0,2));
await nav.close();

