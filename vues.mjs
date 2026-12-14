
import { chromium } from 'playwright';
const nav = await chromium.launch();
for (const theme of ['light', 'dark']) {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR', colorScheme: theme });
  const page = await ctx.newPage();
  await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="email"]', 'root@gmail.com');
  await page.fill('input[name="password"]', 'Dev-2026!');
  await page.press('input[name="password"]', 'Enter');
  await page.waitForTimeout(3000);
  for (const [nom, chemin] of [['bases','/conversation/knowledge'], ['guide','/conversation/guide'], ['admin','/conversation/admin']]) {
    await page.goto('http://localhost:8000' + chemin, { waitUntil: 'domcontentloaded' });
    await page.evaluate((t) => document.documentElement.setAttribute('data-fr-theme', t), theme);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: '/tmp/vue-' + nom + '-' + theme + '.png' });
  }
  await ctx.close();
}
const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
console.log('débordement mobile :', await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
console.log('bouton menu :', JSON.stringify(await page.evaluate(() => {
  const b = document.querySelector('[aria-label="Ouvrir le menu"]');
  const r = b?.getBoundingClientRect();
  return b ? { nom: b.getAttribute('aria-label'), etat: b.getAttribute('aria-expanded'), taille: Math.round(r.width)+'x'+Math.round(r.height) } : null;
})));
await page.screenshot({ path: '/tmp/vue-mobile.png' });
await nav.close();

