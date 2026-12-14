
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const premier = await page.evaluate(() => document.querySelector('a[href*="/conversation/knowledge/"]')?.getAttribute('href'));
await page.goto(premier, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);
const bouton = page.locator('a:has-text("Exporter la liste")');
await bouton.first().scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
const boite = await bouton.first().boundingBox();
const debordement = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
console.log('bouton :', JSON.stringify(boite));
console.log('debordement horizontal :', debordement, 'px');
await page.screenshot({ path: '/tmp/export-mobile.png' });
await nav.close();

