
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
  await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  const ref = await page.locator('.atelier-ligne').filter({ hasText: 'Guide pratique' }).first().getAttribute('data-ref');
  await page.goto('http://localhost:8000/conversation/document/' + ref + '/' + refBase, { waitUntil: 'domcontentloaded' });
  await page.evaluate((t) => {
    document.documentElement.setAttribute('data-fr-theme', t);
    const p = document.querySelector('.sidebar-collapse-btn'); if (p) p.style.display = 'none';
  }, theme);
  await page.waitForTimeout(2000);
  const z = await page.evaluate(() => {
    const r = (document.querySelector('.chat-main-area') || document.querySelector('.chat-content')).getBoundingClientRect();
    return { x: Math.round(r.x), largeur: Math.round(r.width) };
  });
  const suffixe = theme === 'dark' ? '-sombre' : '';
  await page.screenshot({ path: SORTIE + 'document-contenu' + suffixe + '.png', clip: { x: z.x + 2, y: 40, width: z.largeur - 4, height: 420 } });
  console.log('  document-contenu' + suffixe + '.png');
  console.log('   en-tête technique encore visible :', (await page.evaluate(() => document.body.innerText.includes('Transcription Accessible'))));
  await ctx.close();
}
await nav.close();

