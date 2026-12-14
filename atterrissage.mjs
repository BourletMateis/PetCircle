
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/conversation/nouveautes/lassistant-peut-repondre-par-un-schema', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
console.log('arrive sur :', page.url().replace('http://localhost:8000',''));
console.log('champ email present :', await page.locator('input[name=email]').count());
console.log('liens de connexion :', JSON.stringify(await page.evaluate(() =>
  Array.from(document.querySelectorAll('a')).filter(a => /connexion|connecter|login/i.test(a.textContent + a.href)).map(a => a.textContent.trim().slice(0,30) + ' → ' + a.getAttribute('href')).slice(0,5))));
await page.screenshot({ path: '/tmp/atterrissage.png' });
await nav.close();

