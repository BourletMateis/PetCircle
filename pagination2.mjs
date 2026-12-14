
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
const html = await page.evaluate(() => {
  const a = Array.from(document.querySelectorAll('a')).find(x => /pagination\.next/.test(x.textContent));
  return a?.closest('nav, div')?.outerHTML?.slice(0, 1800) || 'introuvable';
});
console.log(html.replace(/\n\s+/g, '\n'));
const boite = await page.evaluate(() => {
  const a = Array.from(document.querySelectorAll('a')).find(x => /pagination\.next/.test(x.textContent));
  const c = a?.closest('nav, div');
  const r = c?.getBoundingClientRect();
  return r ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } : null;
});
console.log('bloc :', JSON.stringify(boite));
if (boite) {
  await page.evaluate((b) => window.scrollTo(0, b.y - 200), boite);
  await page.waitForTimeout(400);
  await page.screenshot({ path: '/tmp/pagination-vue.png' });
}
await nav.close();

