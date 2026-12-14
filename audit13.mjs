
import { chromium } from 'playwright';
import fs from 'fs';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(String(e)));
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
const base = fs.readFileSync('/tmp/base-url.txt', 'utf8');
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
await page.click('button:has-text("Voir lesquelles")');
await page.waitForTimeout(500);
await page.click('button:has-text("Voir ce qui change")');
await page.waitForTimeout(3000);
console.log('comparatif :');
console.log((await page.locator('#atelier-panneau-contenu').textContent())?.replace(/\s+/g,' ').trim().slice(0, 800));
await page.screenshot({ path: '/tmp/audit-diff2.png' });
console.log('erreurs :', erreurs.length ? erreurs : 'aucune');
await nav.close();

