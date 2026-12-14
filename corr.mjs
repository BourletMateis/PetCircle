
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 800 }, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
await page.goto('http://localhost:8000/conversation/nouveautes', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
await page.locator('.corrections').scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
await page.locator('.corrections').screenshot({ path: '/tmp/corrections-fermees.png' });
await page.locator('.corrections__titre').click();
await page.waitForTimeout(500);
const boite = await page.locator('.corrections').boundingBox();
await page.screenshot({ path: '/tmp/corrections-ouvertes.png', clip: { x: boite.x, y: Math.max(0, boite.y), width: boite.width, height: Math.min(600, 800 - Math.max(0, boite.y)) } });
console.log('ok');
await nav.close();

