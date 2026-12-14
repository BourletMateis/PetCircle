
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(4000);
const info = await page.evaluate(() => {
  const menus = [...document.querySelectorAll('.dropdown-menu')];
  const items = [...document.querySelectorAll('[class*="conversation"]')].slice(0,15)
     .map(e => e.tagName + '.' + e.className.slice(0,60));
  return { nbMenus: menus.length, items,
    texteBarre: (document.querySelector('aside')||document.body).innerText.slice(0,600) };
});
console.log(JSON.stringify(info, null, 1));
await nav.close();

