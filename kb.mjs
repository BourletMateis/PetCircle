
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
console.log('boutons/liens de creation :', JSON.stringify(await page.evaluate(() =>
  Array.from(document.querySelectorAll('button, a')).filter(e => /nouvelle base|créer|creer|ajouter une base/i.test(e.textContent))
    .map(e => e.tagName + ' « ' + e.textContent.trim().slice(0,30) + ' » → ' + (e.getAttribute('href') || e.getAttribute('@click') || '')))));
console.log('bases existantes :', JSON.stringify(await page.evaluate(() =>
  Array.from(document.querySelectorAll('a[href*="/conversation/knowledge/"]')).map(a => a.textContent.trim().split('\n')[0].slice(0,30)).slice(0,6))));
await nav.close();

