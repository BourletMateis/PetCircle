
import { chromium } from 'playwright';
const nav = await chromium.launch();
for (const [theme, etq] of [['light','clair'], ['dark','sombre']]) {
  const ctx = await nav.newContext({ viewport: { width: 1360, height: 1150 }, locale: 'fr-FR', colorScheme: theme });
  const page = await ctx.newPage();
  await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="email"]', 'root@gmail.com');
  await page.fill('input[name="password"]', 'Dev-2026!');
  await page.press('input[name="password"]', 'Enter');
  await page.waitForTimeout(3000);
  await page.goto('http://localhost:8000/conversation/nouveautes', { waitUntil: 'domcontentloaded' });
  await page.evaluate((t) => document.documentElement.setAttribute('data-fr-theme', t), theme);
  await page.waitForTimeout(1600);
  await page.locator('.nouveaute__image').first().scrollIntoViewIfNeeded();
  await page.evaluate(() => document.querySelector('.nouveautes').scrollBy(0, -260));
  await page.waitForTimeout(600);
  await page.screenshot({ path: '/tmp/rendu-' + etq + '.png' });
  await ctx.close();
}
await nav.close();

