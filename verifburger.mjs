
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1526, height: 863 }, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
for (const [nom, url] of [['conversation','/conversation'], ['notes','/notes'], ['bases','/conversation/knowledge'], ['guide','/conversation/guide'], ['nouveautes','/conversation/nouveautes'], ['admin','/conversation/admin'], ['profil','/profil']]) {
  await page.goto('http://localhost:8000' + url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  const e = await page.evaluate(() => {
    const visibles = Array.from(document.querySelectorAll('[aria-label="Ouvrir le menu"]'))
      .filter(b => { const s = getComputedStyle(b); return s.display !== 'none' && s.visibility !== 'hidden' && b.getBoundingClientRect().width > 0; });
    return { boutonsVisibles: visibles.length, largeur: window.innerWidth };
  });
  console.log(nom.padEnd(14) + ' → bouton menu visible : ' + e.boutonsVisibles);
}
console.log('--- a 700 px, ou la barre laterale se cache ---');
await page.setViewportSize({ width: 700, height: 863 });
await page.goto('http://localhost:8000/notes', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
console.log('notes en 700 px → bouton menu visible :', await page.locator('[aria-label="Ouvrir le menu"]').first().isVisible());
await nav.close();

