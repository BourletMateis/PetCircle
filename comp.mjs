
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 1000 } });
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
const liens = await page.evaluate(() => [...document.querySelectorAll('a[href*="/conversation/knowledge/"]')].map(a => a.getAttribute('href')));
for (const lien of liens) {
  await page.goto(lien + '/atelier', { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(700);
  if (await page.locator('.fr-alert--info h3').count() === 0) continue;
  await page.click('button:has-text("Voir lesquelles")');
  await page.waitForTimeout(400);
  console.log('bouton comparer :', await page.locator('.atelier-comparer').count());
  await page.click('.atelier-comparer');
  await page.waitForTimeout(4000);
  console.log('titre du panneau :', await page.locator('#atelier-panneau-titre').innerText());
  const texte = await page.locator('#atelier-panneau-contenu').innerText();
  console.log('--- comparatif ---');
  console.log(texte.slice(0, 600));
  console.log('lignes retirees :', await page.locator('.comparatif__ligne--retiree').count(), '| ajoutees :', await page.locator('.comparatif__ligne--ajoutee').count(), '| sauts :', await page.locator('.comparatif__saut').count());
  await page.screenshot({ path: '/tmp/comparatif.png' });
  break;
}
console.log('erreurs JS :', erreurs.length, erreurs.slice(0,2));
await nav.close();

