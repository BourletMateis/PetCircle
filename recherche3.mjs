
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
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
await page.waitForTimeout(900);
console.log('debordement avant :', await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
await page.fill('#atelier-recherche', 'remboursement des frais de repas');
await page.click('#atelier-chercher');
await page.waitForTimeout(4000);
console.log('documents :', await page.locator('#atelier-resultats article').count());
console.log('debordement apres :', await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
console.log('erreurs JS :', erreurs.length);
await page.screenshot({ path: '/tmp/recherche-mobile.png' });
await nav.close();

