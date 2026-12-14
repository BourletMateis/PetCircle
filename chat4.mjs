
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
await page.goto('http://localhost:8000/conversation?new=true&mode=free', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);
await page.locator('textarea').first().fill("Fais-moi un schéma du circuit de validation d'un ordre de mission : l'agent remplit le formulaire, le supérieur hiérarchique valide, le contrôle financier vérifie au-delà de 1 500 euros, la direction signe, puis l'ordre est transmis à l'agent.");
await page.waitForTimeout(400);
await page.locator('.send-btn').click();
console.log('envoyé');
for (let i = 0; i < 20; i++) {
  await page.waitForTimeout(5000);
  const e = await page.evaluate(() => ({
    schemas: document.querySelectorAll('svg[id^=schema-]').length,
    enConstruction: document.body.innerText.includes('en cours de construction'),
    longueur: document.body.innerText.length,
  }));
  console.log('  ' + ((i+1)*5) + 's → schémas:' + e.schemas + ' | construction:' + e.enConstruction + ' | texte:' + e.longueur);
  if (e.schemas > 0) break;
}
await page.screenshot({ path: '/tmp/chat-schema2.png' });
console.log('url :', page.url().slice(0, 70));
await nav.close();

