
import { chromium } from 'playwright';
import fs from 'fs';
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
const bases = await page.evaluate(() => Array.from(document.querySelectorAll('h2, h3, .fr-card__title, [class*=titre]'))
  .map(e => e.textContent.trim().slice(0, 50)).filter(t => t.length > 2).slice(0, 20));
console.log('titres vus :', JSON.stringify(bases, null, 1));
const liens = await page.evaluate(() => Array.from(document.querySelectorAll('a[href*="/conversation/knowledge/"]'))
  .map(a => ({ href: a.getAttribute('href').slice(-30), texte: a.textContent.trim().replace(/\s+/g,' ').slice(0,40) })).slice(0, 10));
console.log('liens :', JSON.stringify(liens, null, 1));
await page.screenshot({ path: '/tmp/bases-apres.png' });
await nav.close();

