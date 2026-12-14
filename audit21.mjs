
import { chromium } from 'playwright';
import fs from 'fs';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
const base = fs.readFileSync('/tmp/base-url.txt', 'utf8');
for (let i = 0; i < 7; i++) {
  await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  const n = await page.locator('.atelier-ligne').count();
  const nouveaux = await page.evaluate(() => Array.from(document.querySelectorAll('.atelier-ligne'))
    .map(l => l.cells[0].textContent.trim())
    .filter(x => /SOMME|Décision|decision|FAQ|Guide|Rapport annuel|rapport-annuel|double|somme/i.test(x)));
  console.log('essai ' + (i+1) + ' — ' + n + ' documents — ' + JSON.stringify(nouveaux));
  if (nouveaux.length >= 8) break;
  await page.waitForTimeout(11000);
}
await nav.close();

