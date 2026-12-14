
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const premier = await page.evaluate(() => document.querySelector('a[href*="/conversation/knowledge/"]')?.getAttribute('href'));
await page.goto(premier, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);
const dl = page.waitForEvent('download', { timeout: 20000 });
await page.locator('a:has-text("Exporter la liste")').first().click();
const fichier = await dl;
await fichier.saveAs('/tmp/export-reel.xlsx');
console.log('fichier :', fichier.suggestedFilename());
await nav.close();

