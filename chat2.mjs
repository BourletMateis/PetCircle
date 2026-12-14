
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'fr-FR' });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(String(e).slice(0,120)));
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
await page.goto('http://localhost:8000/conversation?new=true&mode=free', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);
await page.click('button:has-text("Libre"), [role=tab]:has-text("Libre")').catch(() => {});
await page.waitForTimeout(1500);
console.log('modele choisi :', await page.evaluate(() => document.body.innerText.slice(0, 200).replace(/\n+/g,' | ')));
const champ = page.locator('textarea').first();
await champ.fill("Fais-moi un schéma du circuit de validation d'un ordre de mission : l'agent remplit le formulaire, le supérieur hiérarchique valide, le contrôle financier vérifie au-delà de 1 500 euros, la direction signe, puis l'ordre est transmis à l'agent.");
await page.waitForTimeout(400);
await champ.press('Enter');
console.log('envoyé, on attend la réponse...');
for (let i = 0; i < 18; i++) {
  await page.waitForTimeout(5000);
  const etat = await page.evaluate(() => ({
    schemas: document.querySelectorAll('svg[id^=schema-]').length,
    messages: document.querySelectorAll('[class*=message]').length,
    texte: document.body.innerText.length,
  }));
  console.log('  ' + ((i+1)*5) + 's → schemas:' + etat.schemas + ' texte:' + etat.texte);
  if (etat.schemas > 0) break;
}
await page.screenshot({ path: '/tmp/chat-schema.png' });
console.log('url :', page.url().slice(0, 60));
console.log('erreurs :', erreurs.length ? erreurs.slice(0,3) : 'aucune');
await nav.close();

