
import { chromium } from 'playwright';
import fs from 'fs';
const SORTIE = '/Users/mateisbourlet/Developer/ragv1/src/frontend/public/images/releases/';
const base = fs.readFileSync('/tmp/base-demo.txt', 'utf8');
const nav = await chromium.launch();

async function session(theme) {
  const ctx = await nav.newContext({ viewport: { width: 1360, height: 980 }, locale: 'fr-FR', colorScheme: theme, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="email"]', 'root@gmail.com');
  await page.fill('input[name="password"]', 'Dev-2026!');
  await page.press('input[name="password"]', 'Enter');
  await page.waitForTimeout(3000);
  return { ctx, page };
}
async function preparer(page, theme) {
  await page.evaluate((t) => {
    document.documentElement.setAttribute('data-fr-theme', t);
    const p = document.querySelector('.sidebar-collapse-btn'); if (p) p.style.display = 'none';
  }, theme);
  await page.waitForTimeout(600);
}
async function zone(page) {
  return await page.evaluate(() => {
    const r = (document.querySelector('.chat-main-area') || document.querySelector('.chat-content')).getBoundingClientRect();
    return { x: Math.round(r.x), largeur: Math.round(r.width) };
  });
}
async function captureEntre(page, nom, theme, hautSel, basSel, plafond = 440) {
  const z = await zone(page);
  const h = await page.locator(hautSel).first().boundingBox();
  const b = await page.locator(basSel).last().boundingBox();
  const y = Math.max(0, Math.round(h.y) - 14);
  const hauteur = Math.min(plafond, Math.round(b.y + b.height - y) + 14);
  const suffixe = theme === 'dark' ? '-sombre' : '';
  await page.screenshot({ path: SORTIE + nom + suffixe + '.png', clip: { x: z.x + 2, y, width: z.largeur - 4, height: hauteur } });
  console.log('  ' + nom + suffixe + '.png  ' + (z.largeur - 4) + 'x' + hauteur);
}

for (const theme of ['light', 'dark']) {
  const { ctx, page } = await session(theme);
  console.log('=== ' + theme + ' ===');

  // A. La page d'une base : le bouton d'export en tête.
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await preparer(page, theme);
  await page.waitForTimeout(1200);
  await captureEntre(page, 'export-liste', theme, 'h1', 'a:has-text("Exporter la liste")', 300);

  // B. Un document ouvert : on tombe sur son contenu.
  await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
  await preparer(page, theme);
  await page.waitForTimeout(1000);
  const ligne = page.locator('.atelier-ligne').filter({ hasText: 'Guide pratique' }).first();
  const ref = await ligne.getAttribute('data-ref');
  const refBase = base.split('/knowledge/')[1];
  await page.goto('http://localhost:8000/conversation/document/' + ref + '/' + refBase, { waitUntil: 'domcontentloaded' });
  await preparer(page, theme);
  await page.waitForTimeout(1800);
  await captureEntre(page, 'document-contenu', theme, 'h1, .fr-breadcrumb', 'h1, .fr-breadcrumb', 440);
  await page.screenshot({ path: '/tmp/doc-' + theme + '.png' });

  await ctx.close();
}
await nav.close();

