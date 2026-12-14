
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
await page.waitForTimeout(1800);
const bases = await page.evaluate(() => Array.from(document.querySelectorAll('h2, h3'))
  .map(e => e.textContent.trim()).filter(t => t.length > 1 && t.length < 60));
console.log('bases restantes :', JSON.stringify(bases));
console.log('base de demonstration encore la :', bases.some(b => /Frais de mission/.test(b)));
await nav.close();

