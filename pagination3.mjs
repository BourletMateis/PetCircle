
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(String(e)));
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
await page.goto('http://localhost:8000/conversation/journal', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);
const info = await page.evaluate(() => {
  const nav_ = document.querySelector('nav.fr-pagination');
  if (!nav_) return { absente: true };
  const liens = Array.from(nav_.querySelectorAll('a, span[role=link]')).map(a => {
    const r = a.getBoundingClientRect();
    return { nom: (a.getAttribute('aria-label') || a.textContent.trim()).slice(0, 24),
             t: Math.round(r.width) + 'x' + Math.round(r.height) };
  });
  const r = nav_.getBoundingClientRect();
  return { liens, bloc: Math.round(r.width) + 'x' + Math.round(r.height), y: Math.round(r.y) };
});
console.log(JSON.stringify(info, null, 1));
console.log('clé brute encore affichée :', (await page.content()).includes('pagination.next') || (await page.content()).includes('pagination.previous'));
console.log('libellé anglais encore présent :', (await page.content()).includes('Go to page'));
if (!info.absente) {
  await page.evaluate((y) => window.scrollTo(0, y - 300), info.y);
  await page.waitForTimeout(400);
  await page.screenshot({ path: '/tmp/pagination-dsfr.png' });
}
console.log('erreurs :', erreurs.length ? erreurs : 'aucune');
await nav.close();

