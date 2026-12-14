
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
const ouverte = await page.evaluate(() => !!document.querySelector('#dialogue-tchap[open]'));
console.log('annonce ouverte apres connexion :', ouverte);
await page.screenshot({ path: '/tmp/tchap-modale.png' });
// Echap doit fermer, sans refus puisque la case n'est pas cochee
await page.keyboard.press('Escape');
await page.waitForTimeout(500);
console.log('fermee par Echap :', !(await page.evaluate(() => !!document.querySelector('#dialogue-tchap[open]'))));
// Navigation : elle ne doit pas revenir dans la meme session
await page.goto('http://localhost:8000/conversation/nouveautes', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
console.log('revient apres navigation :', await page.evaluate(() => !!document.querySelector('#dialogue-tchap')));
console.log('encart present sur Nouveautes :', await page.locator('text=Une question, un défaut, une idée ?').count());
console.log('lien permanent dans la barre :', await page.locator('a:has-text("Salon Tchap")').count());
await page.screenshot({ path: '/tmp/tchap-encart.png' });
console.log('erreurs JS :', erreurs.length, erreurs.slice(0,2));
await nav.close();

