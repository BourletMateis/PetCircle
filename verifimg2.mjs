
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 1100 }, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
await page.goto('http://localhost:8000/conversation/nouveautes', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const n = await page.locator('.nouveaute__image').count();
for (let i = 0; i < n; i++) {
  await page.locator('.nouveaute__image').nth(i).scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
}
await page.waitForTimeout(1200);
console.log(JSON.stringify(await page.evaluate(() => {
  const imgs = Array.from(document.querySelectorAll('.nouveaute__image'));
  return imgs.map(i => ({ f: i.src.split('/').pop(), charge: i.complete && i.naturalWidth > 0, dim: i.naturalWidth + 'x' + i.naturalHeight }));
}), null, 1));
await page.locator('.nouveaute__image').nth(4).scrollIntoViewIfNeeded();
await page.evaluate(() => document.querySelector('.nouveautes').scrollBy(0, -300));
await page.waitForTimeout(600);
await page.screenshot({ path: '/tmp/blog-final.png' });
await nav.close();

