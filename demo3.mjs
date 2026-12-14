
import { chromium } from 'playwright';
import fs from 'fs';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
const base = fs.readFileSync('/tmp/base-demo.txt', 'utf8');
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
console.log(JSON.stringify(await page.evaluate(() => Array.from(document.querySelectorAll('.atelier-ligne')).map(l => l.cells[0].textContent.trim())), null, 1));
console.log('alertes :', (await page.locator('.fr-alert__title').allTextContents()).map(t=>t.trim().replace(/\s+/g,' ')).join(' | '));
await nav.close();

