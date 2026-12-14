
import { chromium } from 'playwright';
const nav = await chromium.launch();
for (const [theme, etiquette] of [['light','clair'], ['dark','sombre']]) {
  const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'fr-FR', colorScheme: theme });
  const page = await ctx.newPage();
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(String(e)));
  await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="email"]', 'root@gmail.com');
  await page.fill('input[name="password"]', 'Dev-2026!');
  await page.press('input[name="password"]', 'Enter');
  await page.waitForTimeout(3000);
  for (const [nom, chemin] of [['nouveautes','/conversation/nouveautes'], ['conversation','/conversation']]) {
    await page.goto('http://localhost:8000' + chemin, { waitUntil: 'domcontentloaded' });
    await page.evaluate((t) => document.documentElement.setAttribute('data-fr-theme', t), theme);
    await page.waitForTimeout(1500);
    const barres = await page.locator('.barre-mobile, [class*=mobile-header], .md\\:tw-hidden').count();
    const chevauche = await page.evaluate(() => {
      const t = document.querySelector('.nouveaute__titre');
      const b = document.querySelector('[aria-label="Ouvrir le menu"]');
      if (!t || !b) return 'sans objet';
      const rt = t.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return !(rb.right < rt.left || rb.left > rt.right || rb.bottom < rt.top || rb.top > rt.bottom);
    });
    console.log(etiquette + ' / ' + nom + ' — menus:' + await page.locator('[aria-label="Ouvrir le menu"]').count()
      + ' — chevauchement titre:' + chevauche
      + ' — debordement:' + await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
    await page.screenshot({ path: '/tmp/final-' + nom + '-' + etiquette + '.png' });
  }
  console.log('erreurs ' + etiquette + ' :', erreurs.length ? erreurs : 'aucune');
  await ctx.close();
}
await nav.close();

