
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', e => erreurs.push(String(e)));
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
const base = await page.evaluate(() => document.querySelector('a[href*="/conversation/knowledge/"]')?.getAttribute('href'));
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
const m = await page.evaluate(() => {
  const html = document.documentElement.outerHTML.length;
  const lignes = document.querySelectorAll('.atelier-ligne').length;
  const uneLigne = document.querySelector('.atelier-ligne')?.outerHTML.length || 0;
  return { html, lignes, uneLigne, extrapolation: Math.round((html - lignes*uneLigne + 500*uneLigne)/1024) };
});
console.log('une ligne :', m.uneLigne, 'octets (avant : 2478)');
console.log('page :', Math.round(m.html/1024), 'Ko pour', m.lignes, 'lignes');
console.log('extrapolation 500 documents :', m.extrapolation, 'Ko (avant : 1297 Ko)');
console.log('erreurs JS :', erreurs.length, erreurs.slice(0,2));
await nav.close();

