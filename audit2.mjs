
import { chromium } from 'playwright';
import fs from 'fs';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(String(e)));
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const base = await page.evaluate(() => document.querySelector('a[href*="/conversation/knowledge/"]')?.getAttribute('href'));
await page.goto(base, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
fs.writeFileSync('/tmp/base-url.txt', base);

const dossier = '/tmp/audit-corpus';
const fichiers = fs.readdirSync(dossier).map(f => dossier + '/' + f);
console.log('a deposer :', fichiers.length);

await page.click('button:has-text("Ajouter un document")');
await page.waitForTimeout(800);
await page.setInputFiles('input[type=file]', fichiers);
await page.waitForTimeout(800);
await page.screenshot({ path: '/tmp/audit-avant-depot.png' });
await page.click('button:has-text("Ajouter les fichiers")');
await page.waitForTimeout(6000);
await page.screenshot({ path: '/tmp/audit-apres-depot.png' });
console.log('message :', (await page.locator('.fr-alert, [role=alert]').allTextContents()).join(' | ').slice(0, 400));
console.log('erreurs :', erreurs.length ? erreurs : 'aucune');
await nav.close();

