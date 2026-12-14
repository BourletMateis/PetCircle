
import { chromium } from 'playwright';
const nav = await chromium.launch();
async function ouvrir(ctx) {
  const page = await ctx.newPage();
  await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="email"]', 'root@gmail.com');
  await page.fill('input[name="password"]', 'Dev-2026!');
  await page.press('input[name="password"]', 'Enter');
  await page.waitForTimeout(3500);
  return page;
}
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ouvrir(ctx);
const boite = await page.locator('#dialogue-tchap').boundingBox();
console.log('dimensions de la modale :', JSON.stringify(boite));
await page.screenshot({ path: '/tmp/tchap-modale2.png' });
// Operabilite au clavier de la case
await page.focus('#tchap-ne-plus-proposer');
await page.keyboard.press('Space');
console.log('case cochee au clavier :', await page.isChecked('#tchap-ne-plus-proposer'));
await page.keyboard.press('Space');
console.log('decochee :', !(await page.isChecked('#tchap-ne-plus-proposer')));
// Clic sur le libelle, comme un utilisateur
await page.click('label[for="tchap-ne-plus-proposer"]');
console.log('cochee par le libelle :', await page.isChecked('#tchap-ne-plus-proposer'));
await page.click('[data-tchap-fermer]');
await page.waitForTimeout(1500);
await ctx.close();
// Nouvelle session : plus rien
const ctx2 = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page2 = await ouvrir(ctx2);
console.log('session suivante, annonce :', await page2.evaluate(() => !!document.querySelector('#dialogue-tchap')));
await page2.goto('http://localhost:8000/conversation/nouveautes', { waitUntil: 'domcontentloaded' });
await page2.waitForTimeout(1500);
console.log('session suivante, encart :', await page2.locator('text=Une question, un défaut').count());
console.log('session suivante, lien permanent :', await page2.locator('a:has-text("Salon Tchap")').count());
await nav.close();

