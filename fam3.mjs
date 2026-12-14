
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 1100 } });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', e => erreurs.push(String(e)));
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
// La base « Mon espace personnel » qui contient rapport-final / rapport-final_1
await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
const liens = await page.evaluate(() => [...document.querySelectorAll('a[href*="/conversation/knowledge/"]')].map(a => a.getAttribute('href')));
let trouve = false;
for (const lien of liens) {
  await page.goto(lien + '/atelier', { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(700);
  if (await page.locator('.fr-alert--info h3').count() > 0) {
    console.log('bandeau :', await page.locator('.fr-alert--info h3').first().innerText());
    await page.click('button:has-text("Voir lesquelles")');
    await page.waitForTimeout(500);
    console.log('familles depliees :', await page.locator('#atelier-familles > div').count());
    console.log('versions listees :', await page.locator('#atelier-familles [data-doublon]').count());
    await page.screenshot({ path: '/tmp/familles.png' });
    trouve = true;
    break;
  }
}
console.log('bandeau trouve :', trouve, '| erreurs JS :', erreurs.length);
await nav.close();

