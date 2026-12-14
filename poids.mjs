
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
const base = await page.evaluate(() => document.querySelector('a[href*="/conversation/knowledge/"]')?.getAttribute('href'));
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(900);
const m = await page.evaluate(() => {
  const html = document.documentElement.outerHTML.length;
  const lignes = document.querySelectorAll('.atelier-ligne').length;
  const uneLigne = document.querySelector('.atelier-ligne')?.outerHTML.length || 0;
  return { html, lignes, uneLigne };
});
console.log('page entiere :', Math.round(m.html/1024), 'Ko pour', m.lignes, 'lignes');
console.log('une ligne :', m.uneLigne, 'octets');
console.log('extrapolation 500 documents :', Math.round((m.html - m.lignes*m.uneLigne + 500*m.uneLigne)/1024), 'Ko');
// cout du filtre
const t = await page.evaluate(() => {
  const lignes = Array.from(document.querySelectorAll('.atelier-ligne'));
  const debut = performance.now();
  for (let i = 0; i < 10; i++) for (const l of lignes) l.hidden = ! l.dataset.nom.includes('note');
  return (performance.now() - debut) / 10;
});
console.log('un passage de filtre sur', m.lignes, 'lignes :', t.toFixed(2), 'ms → estime a 500 :', (t*500/m.lignes).toFixed(1), 'ms');
await nav.close();

