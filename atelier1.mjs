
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
await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const base = await page.evaluate(() => document.querySelector('a[href*="/conversation/knowledge/"]')?.getAttribute('href'));
const t0 = Date.now();
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
console.log('chargement :', Date.now() - t0, 'ms');
console.log('titre :', await page.evaluate(() => document.querySelector('h1')?.innerText));
console.log('lignes :', await page.locator('.atelier-ligne').count());
console.log('compteur :', await page.locator('#atelier-compteur').innerText());
await page.screenshot({ path: '/tmp/atelier-1.png' });
console.log('erreurs JS :', erreurs.length, erreurs.slice(0,2));
await nav.close();

