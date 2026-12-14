
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
for (const [nom, chemin] of [['Assistant','/conversation'], ['Bases','/conversation/knowledge'], ['Notes','/notes'], ['Guide','/conversation/guide'], ['Admin','/conversation/admin']]) {
  await page.goto('http://localhost:8000' + chemin, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1600);
  const b = page.locator('[aria-label="Ouvrir le menu"]').first();
  const n = await page.locator('[aria-label="Ouvrir le menu"]').count();
  let taille = null, visible = false;
  if (n) { visible = await b.isVisible(); const r = await b.boundingBox(); taille = r ? Math.round(r.width)+'x'+Math.round(r.height) : null; }
  let ouvre = null;
  if (visible) {
    await b.click();
    await page.waitForTimeout(700);
    ouvre = await page.evaluate(() => Math.round(document.querySelector('aside#chat-sidebar').getBoundingClientRect().x));
  }
  console.log(nom + ' → boutons:' + n + ' visible:' + visible + ' taille:' + taille + ' barre après clic x=' + ouvre);
  if (nom === 'Bases' && visible) await page.screenshot({ path: '/tmp/mobile-menu-ouvert.png' });
}
await nav.close();

