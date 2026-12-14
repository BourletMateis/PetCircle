
import { chromium } from 'playwright';
import fs from 'fs';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
const base = fs.readFileSync('/tmp/base-url.txt', 'utf8');
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
console.log('documents dans l atelier :', await page.locator('.atelier-ligne').count());
const nouveaux = await page.evaluate(() => Array.from(document.querySelectorAll('.atelier-ligne'))
  .map(l => l.cells[0].textContent.trim())
  .filter(n => /SOMME|Décision|decision-n2026|FAQ|Guide pratique|Rapport annuel|double/i.test(n)));
console.log('retrouvés :', JSON.stringify(nouveaux, null, 1));
console.log('--- alertes doublons / familles ---');
console.log((await page.locator('.fr-alert__title').allTextContents()).join(' | '));
await page.screenshot({ path: '/tmp/audit-atelier.png' });
await nav.close();

