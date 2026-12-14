
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 950 }, locale: 'fr-FR' });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(String(e).slice(0,120)));
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
await page.goto('http://localhost:8000/conversation?new=true&mode=free', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);
console.log('champ de saisie :', await page.locator('textarea, [contenteditable=true]').count());
console.log('selecteurs de modele :', JSON.stringify(await page.evaluate(() =>
  Array.from(document.querySelectorAll('select, [role=combobox], button')).filter(e => /modele|modèle|choisir/i.test(e.textContent + (e.getAttribute('aria-label')||'')))
    .map(e => e.tagName + ':' + e.textContent.trim().slice(0,30)).slice(0,6))));
await page.screenshot({ path: '/tmp/chat-vide.png' });
console.log('erreurs :', erreurs.length ? erreurs : 'aucune');
await nav.close();

