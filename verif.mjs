
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 1200 }, locale: 'fr-FR' });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(String(e)));
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
await page.goto('http://localhost:8000/conversation/nouveautes', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);
console.log('captures affichees :', await page.locator('.nouveaute__image').count());
console.log('ordre des actions :', JSON.stringify(await page.evaluate(() =>
  Array.from(document.querySelector('.nouveaute__actions').children).map(e => e.textContent.trim()))));
console.log('debordement :', await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
// On descend jusqu'à la première capture.
await page.locator('.nouveaute__image').first().scrollIntoViewIfNeeded();
await page.waitForTimeout(600);
await page.screenshot({ path: '/tmp/blog-avec-captures.png' });
console.log('erreurs :', erreurs.length ? erreurs : 'aucune');
await nav.close();

