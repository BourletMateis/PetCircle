
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 1000 } });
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
const m = await page.evaluate(async () => {
  const t0 = performance.now();
  const r = await fetch(window.location.pathname.replace('/atelier','/comparer') + '?q=' + encodeURIComponent('remboursement des frais de repas'), { headers: { Accept: 'application/json' } });
  const d = await r.json();
  return { ms: Math.round(performance.now() - t0), divergences: d.divergences.length, accords: d.accords.length, dispo: d.disponible };
});
console.log('comparaison :', m.ms, 'ms |', m.divergences, 'divergence(s),', m.accords, 'accord(s), disponible=' + m.dispo);
// un seul document trouve : le bouton doit etre inactif
await page.fill('#atelier-recherche', 'organigramme');
await page.click('#atelier-chercher');
await page.waitForTimeout(3000);
const nb = await page.locator('#atelier-resultats article').count();
const desactive = await page.locator('button:has-text("Comparer ces passages")').isDisabled().catch(() => 'absent');
console.log('documents :', nb, '| bouton comparer desactive :', desactive);
await nav.close();

