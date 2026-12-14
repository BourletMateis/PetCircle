
import { chromium } from 'playwright';
const nav = await chromium.launch();
for (const theme of ['light', 'dark']) {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 1100 }, locale: 'fr-FR', colorScheme: theme });
  const page = await ctx.newPage();
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(String(e).slice(0,120)));
  await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="email"]', 'root@gmail.com');
  await page.fill('input[name="password"]', 'Dev-2026!');
  await page.press('input[name="password"]', 'Enter');
  await page.waitForTimeout(3000);
  await page.goto('http://localhost:8000/conversation/nouveautes', { waitUntil: 'domcontentloaded' });
  await page.evaluate((t) => document.documentElement.setAttribute('data-fr-theme', t), theme);
  await page.waitForTimeout(2000);
  const e = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('.nouveaute__image'));
    return {
      captures: imgs.length,
      cassees: imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src').split('/').pop()),
      variantesSombres: imgs.filter(i => i.dataset.srcSombre).length,
      servies: imgs.map(i => i.src.split('/').pop()),
      debordement: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
  console.log(theme + ' → ' + JSON.stringify(e));
  console.log('  erreurs :', erreurs.length ? erreurs : 'aucune');
  await ctx.close();
}
await nav.close();

