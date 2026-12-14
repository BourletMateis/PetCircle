
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(String(e)));
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const base = await page.evaluate(() => document.querySelector('a[href*="/conversation/knowledge/"]')?.getAttribute('href'));
console.log('base :', base);
await page.goto(base, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
// Ce que la page propose pour déposer
console.log('champs fichier :', await page.locator('input[type=file]').count());
console.log('boutons visibles :', JSON.stringify(await page.evaluate(() =>
  Array.from(document.querySelectorAll('button, a.fr-btn')).map(b => b.textContent.trim().replace(/\s+/g,' ')).filter(t => t).slice(0, 25))));
await page.screenshot({ path: '/tmp/audit-base.png' });
console.log('erreurs :', erreurs.length ? erreurs : 'aucune');
await nav.close();

