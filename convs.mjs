
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
const convs = await page.evaluate(() => Array.from(document.querySelectorAll('a[href*="chat_id="], a[href*="/conversation"]'))
  .map(a => ({ t: a.textContent.trim().replace(/\s+/g,' ').slice(0, 45), h: a.getAttribute('href') }))
  .filter(x => x.h && x.h.includes('chat_id=')).slice(0, 15));
console.log('conversations :', JSON.stringify(convs, null, 1));
await nav.close();

