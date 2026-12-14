
import { chromium } from 'playwright';
const nav = await chromium.launch();
async function shot(largeur, mobile, chemin) {
  const ctx = await nav.newContext({ viewport: { width: largeur, height: mobile ? 844 : 900 }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
  const page = await ctx.newPage();
  await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="email"]', 'root@gmail.com');
  await page.fill('input[name="password"]', 'Dev-2026!');
  await page.press('input[name="password"]', 'Enter');
  await page.waitForTimeout(3500);
  const deb = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log(largeur + 'px — debordement :', deb, '— modale :', JSON.stringify(await page.locator('#dialogue-tchap').boundingBox()));
  await page.screenshot({ path: chemin });
  await ctx.close();
}
await shot(1440, false, '/tmp/tchap-final-desktop.png');
await shot(390, true, '/tmp/tchap-final-mobile.png');
await nav.close();

