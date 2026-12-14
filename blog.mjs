
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 1100 }, locale: 'fr-FR' });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') erreurs.push('console: ' + m.text().slice(0,140)); });
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
const rep = await page.goto('http://localhost:8000/conversation/nouveautes', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1800);
console.log('statut :', rep.status());
console.log('articles :', await page.locator('.nouveaute').count());
console.log('corrections repliées :', await page.locator('.corrections__bloc').count());
console.log('débordement :', await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
console.log('premier article :', (await page.locator('.nouveaute__titre').first().textContent())?.trim());
const lien = await page.locator('.nouveaute__titre a').first().getAttribute('href');
console.log('adresse du premier :', lien);
await page.screenshot({ path: '/tmp/blog-haut.png' });
await page.evaluate(() => document.querySelector('.nouveautes').scrollTop = 1400);
await page.waitForTimeout(500);
await page.screenshot({ path: '/tmp/blog-milieu.png' });
console.log('erreurs :', erreurs.length ? erreurs : 'aucune');
await nav.close();

