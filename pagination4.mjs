
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
await page.goto('http://localhost:8000/conversation/journal', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);
await page.locator('nav.fr-pagination').scrollIntoViewIfNeeded();
await page.waitForTimeout(500);
await page.locator('nav.fr-pagination').screenshot({ path: '/tmp/pagination-zoom.png' });
console.log('langue du document :', await page.evaluate(() => document.documentElement.lang));
console.log('champs date :', JSON.stringify(await page.evaluate(() =>
  Array.from(document.querySelectorAll('input[type=date]')).map(i => ({ nom: i.name, type: i.type })))));
// mode sombre
await page.evaluate(() => document.documentElement.setAttribute('data-fr-theme', 'dark'));
await page.waitForTimeout(600);
await page.locator('nav.fr-pagination').screenshot({ path: '/tmp/pagination-sombre.png' });
console.log('ok');
await nav.close();

