
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
await page.goto('http://localhost:8000/conversation/journal', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);
console.log(JSON.stringify(await page.evaluate(() => {
  const liens = Array.from(document.querySelectorAll('nav a, [role=navigation] a'))
    .filter(a => /page|Previous|Next|suivant|précédent/i.test(a.getAttribute('aria-label') || a.textContent))
    .map(a => {
      const r = a.getBoundingClientRect();
      return { nom: (a.getAttribute('aria-label') || a.textContent.trim()).slice(0, 30),
               t: Math.round(r.width) + 'x' + Math.round(r.height),
               x: Math.round(r.x), y: Math.round(r.y) };
    });
  const nav_ = document.querySelector('nav[aria-label], nav');
  return { liens, nav_label: nav_?.getAttribute('aria-label'), html: nav_?.outerHTML.slice(0, 400) };
}), null, 1));
await page.screenshot({ path: '/tmp/journal-pagination.png', clip: { x: 300, y: 600, width: 900, height: 250 } });
await nav.close();

