
import { chromium } from 'playwright';
import openpyxlStub from 'fs';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
// L'adresse relevee dans le classeur telecharge
const url = process.argv[2];
const reponse = await page.goto(url, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);
console.log('code HTTP :', reponse.status());
console.log('page :', (await page.title()));
console.log('titre affiche :', await page.evaluate(() => document.querySelector('h1,h2')?.innerText.trim().slice(0,70)));
await page.screenshot({ path: '/tmp/lien-document.png' });
await nav.close();

