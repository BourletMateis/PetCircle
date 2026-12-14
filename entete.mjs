
import { chromium } from 'playwright';
const nav = await chromium.launch();
async function voir(largeur, mobile, chemin) {
  const ctx = await nav.newContext({ viewport: { width: largeur, height: mobile ? 844 : 900 }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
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
  await page.waitForTimeout(900);
  const lien = await page.evaluate(() => document.querySelector('.atelier-ligne')?.dataset.page);
  await page.goto(lien, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  const h1 = await page.evaluate(() => { const h = document.querySelector('h1'); return { taille: getComputedStyle(h).fontSize, hauteur: Math.round(h.getBoundingClientRect().height) }; });
  console.log(largeur + 'px | titre ' + h1.taille + ', hauteur ' + h1.hauteur + 'px | debordement ' + await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
  console.log('  intitule du dossier visible :', await page.locator('label[for="ranger-ce-document"]').isVisible().catch(() => 'absent'));
  console.log('  erreurs JS :', erreurs.length);
  await page.screenshot({ path: chemin });
  await ctx.close();
}
await voir(1440, false, '/tmp/doc-entete.png');
await voir(390, true, '/tmp/doc-entete-mobile.png');
await nav.close();

