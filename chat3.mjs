
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
await page.goto('http://localhost:8000/conversation?new=true&mode=free', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);
console.log('boutons pres du champ :', JSON.stringify(await page.evaluate(() => {
  const t = document.querySelector('textarea');
  const f = t.closest('form, div');
  return Array.from(f.querySelectorAll('button')).map(b => ({
    type: b.type, aria: b.getAttribute('aria-label'), titre: b.getAttribute('title'),
    id: b.id, classe: (b.className||'').toString().slice(0,50),
    html: b.innerHTML.replace(/\s+/g,' ').slice(0, 60),
  }));
}), null, 1));
await nav.close();

