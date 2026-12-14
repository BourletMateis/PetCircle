
import { chromium } from 'playwright';
const nav = await chromium.launch();

async function session(nom) {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="email"]', 'root@gmail.com');
  await page.fill('input[name="password"]', 'Dev-2026!');
  await page.press('input[name="password"]', 'Enter');
  await page.waitForTimeout(3500);
  return { ctx, page };
}

// Session 1 : on coche la case puis on ferme
let { ctx, page } = await session('1');
console.log('session 1, annonce :', await page.evaluate(() => !!document.querySelector('#dialogue-tchap[open]')));
await page.check('#tchap-ne-plus-proposer');
await page.click('[data-tchap-fermer]');
await page.waitForTimeout(1200);
await ctx.close();

// Session 2 : plus rien ne doit solliciter
({ ctx, page } = await session('2'));
console.log('session 2, annonce :', await page.evaluate(() => !!document.querySelector('#dialogue-tchap')));
await page.goto('http://localhost:8000/conversation/nouveautes', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
console.log('session 2, encart :', await page.locator('text=Une question, un défaut, une idée ?').count());
console.log('session 2, lien permanent :', await page.locator('a:has-text("Salon Tchap")').count());
await nav.close();

