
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
await page.goto(base, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
console.log(JSON.stringify(await page.evaluate(() =>
  Array.from(document.querySelectorAll('button,a')).filter(e => /Ajouter/i.test(e.textContent))
    .map(e => ({ balise: e.tagName, texte: e.textContent.trim().replace(/\s+/g,' '), id: e.id, classe: e.className.slice(0,60), visible: e.offsetParent !== null }))), null, 1));
// État des documents en échec
console.log('cartes en échec :', await page.locator('text=/Échec/').count());
await nav.close();

