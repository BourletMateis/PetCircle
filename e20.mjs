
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
await page.waitForLoadState('domcontentloaded');
await page.waitForTimeout(3000);
console.log('URL apres connexion :', page.url());
const decl = await page.locator('[data-conversation-menu], .conversation-item button, [aria-haspopup]').count();
console.log('declencheurs potentiels :', decl);
const html = await page.evaluate(() => {
  const els = [...document.querySelectorAll('[aria-haspopup], .dropdown-trigger, button')].slice(0, 40);
  return els.map(e => (e.className||'') + ' | ' + (e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,40)).join('\n');
});
console.log(html);
await page.screenshot({ path: '/tmp/e20-accueil.png' });
await nav.close();

