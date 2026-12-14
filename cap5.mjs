
import { chromium } from 'playwright';
import fs from 'fs';
const SORTIE = '/Users/mateisbourlet/Developer/ragv1/src/frontend/public/images/releases/';
const base = fs.readFileSync('/tmp/base-demo.txt', 'utf8');
const refBase = base.split('/knowledge/')[1];
const nav = await chromium.launch();

for (const theme of ['light', 'dark']) {
  const ctx = await nav.newContext({ viewport: { width: 1360, height: 980 }, locale: 'fr-FR', colorScheme: theme, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="email"]', 'root@gmail.com');
  await page.fill('input[name="password"]', 'Dev-2026!');
  await page.press('input[name="password"]', 'Enter');
  await page.waitForTimeout(3000);
  const poser = async () => {
    await page.evaluate((t) => {
      document.documentElement.setAttribute('data-fr-theme', t);
      const p = document.querySelector('.sidebar-collapse-btn'); if (p) p.style.display = 'none';
    }, theme);
    await page.waitForTimeout(600);
  };
  const z = async () => await page.evaluate(() => {
    const r = (document.querySelector('.chat-main-area') || document.querySelector('.chat-content')).getBoundingClientRect();
    return { x: Math.round(r.x), largeur: Math.round(r.width) };
  });
  const suffixe = theme === 'dark' ? '-sombre' : '';

  // Le nom d'origine, en tête de la page du document.
  await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
  await poser();
  await page.waitForTimeout(1000);
  const ref = await page.locator('.atelier-ligne').filter({ hasText: 'Note de service' }).first().getAttribute('data-ref');
  await page.goto('http://localhost:8000/conversation/document/' + ref + '/' + refBase, { waitUntil: 'domcontentloaded' });
  await poser();
  await page.waitForTimeout(1800);
  let c = await z();
  await page.screenshot({ path: SORTIE + 'document-nom' + suffixe + '.png', clip: { x: c.x + 2, y: 40, width: c.largeur - 4, height: 200 } });
  console.log('  document-nom' + suffixe + '.png');

  // Le journal des nouveautés.
  await page.goto('http://localhost:8000/conversation/nouveautes', { waitUntil: 'domcontentloaded' });
  await poser();
  await page.waitForTimeout(1200);
  c = await z();
  const bas = await page.locator('.nouveaute__actions').first().boundingBox();
  await page.screenshot({ path: SORTIE + 'nouveautes-journal' + suffixe + '.png',
    clip: { x: c.x + 2, y: 120, width: c.largeur - 4, height: Math.min(430, Math.round(bas.y + bas.height) - 120 + 12) } });
  console.log('  nouveautes-journal' + suffixe + '.png');
  await ctx.close();
}
await nav.close();

