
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
await page.waitForTimeout(900);
console.log('erreurs au chargement :', erreurs.length, erreurs.slice(0,1));

await page.fill('#atelier-recherche', 'congés');
const t0 = Date.now();
await page.click('#atelier-chercher');
await page.waitForTimeout(6000);
console.log('duree :', Date.now() - t0, 'ms');
console.log('resultats visibles :', await page.locator('#atelier-resultats').isVisible());
console.log('liste masquee :', await page.locator('#atelier-liste').isHidden());
console.log('resume :', (await page.locator('#atelier-resultats p').first().innerText()).slice(0,120));
console.log('documents trouves :', await page.locator('#atelier-resultats article').count());
await page.screenshot({ path: '/tmp/recherche-1.png' });
console.log('erreurs JS :', erreurs.length, erreurs.slice(0,2));
await nav.close();

