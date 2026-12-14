
import { chromium } from 'playwright';
import fs from 'fs';
const SORTIE = '/Users/mateisbourlet/Developer/ragv1/src/frontend/public/images/releases/';
const base = fs.readFileSync('/tmp/base-demo.txt', 'utf8');
const nav = await chromium.launch();
for (const theme of ['light', 'dark']) {
  const ctx = await nav.newContext({ viewport: { width: 1360, height: 980 }, locale: 'fr-FR', colorScheme: theme, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="email"]', 'root@gmail.com');
  await page.fill('input[name="password"]', 'Dev-2026!');
  await page.press('input[name="password"]', 'Enter');
  await page.waitForTimeout(3000);
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.evaluate((t) => {
    document.documentElement.setAttribute('data-fr-theme', t);
    const p = document.querySelector('.sidebar-collapse-btn'); if (p) p.style.display = 'none';
  }, theme);
  await page.waitForTimeout(1500);
  const bouton = page.locator('a:has-text("Exporter la liste")').first();
  await bouton.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const b = await bouton.boundingBox();
  const z = await page.evaluate(() => {
    const r = (document.querySelector('.chat-main-area') || document.querySelector('.chat-content')).getBoundingClientRect();
    return { x: Math.round(r.x), largeur: Math.round(r.width) };
  });
  const suffixe = theme === 'dark' ? '-sombre' : '';
  const y = Math.max(0, Math.round(b.y) - 70);
  await page.screenshot({ path: SORTIE + 'export-liste' + suffixe + '.png', clip: { x: z.x + 2, y, width: z.largeur - 4, height: 330 } });
  console.log('  export-liste' + suffixe + '.png (bouton a y=' + Math.round(b.y) + ')');
  await ctx.close();
}
await nav.close();

