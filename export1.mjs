
import { chromium } from 'playwright';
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
await page.waitForTimeout(2500);
const bases = await page.evaluate(() => [...document.querySelectorAll('a[href*="/conversation/knowledge/"]')]
   .map(a => ({ href: a.getAttribute('href'), texte: a.innerText.trim().slice(0,50) })).slice(0, 10));
console.log(JSON.stringify(bases, null, 1));
console.log('erreurs JS :', erreurs.length);
await nav.close();

