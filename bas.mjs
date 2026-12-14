
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 1250 }, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
await page.goto('http://localhost:8000/conversation/nouveautes', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
// Bas de page : la liste « Précédemment » et les corrections repliées.
await page.locator('.corrections__titre').scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
await page.locator('.corrections__titre').click();
await page.waitForTimeout(400);
await page.locator('.nouveautes__suite-titre').scrollIntoViewIfNeeded();
await page.waitForTimeout(500);
await page.screenshot({ path: '/tmp/final-bas.png' });
await nav.close();

