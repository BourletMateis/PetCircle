
import { chromium } from 'playwright';
import fs from 'fs';

const SORTIE = '/Users/mateisbourlet/Developer/ragv1/src/frontend/public/images/releases/';
const base = fs.readFileSync('/tmp/base-demo.txt', 'utf8');
const nav = await chromium.launch();

async function session(theme) {
  const ctx = await nav.newContext({ viewport: { width: 1360, height: 950 }, locale: 'fr-FR', colorScheme: theme, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="email"]', 'root@gmail.com');
  await page.fill('input[name="password"]', 'Dev-2026!');
  await page.press('input[name="password"]', 'Enter');
  await page.waitForTimeout(3000);
  return { ctx, page };
}

// Bord gauche réel de la zone de contenu, mesuré plutôt que deviné.
async function zoneContenu(page) {
  return await page.evaluate(() => {
    const c = document.querySelector('.chat-main-area') || document.querySelector('.chat-content');
    const r = c.getBoundingClientRect();
    return { x: Math.round(r.x), largeur: Math.round(r.width) };
  });
}

async function capture(page, nom, theme, y, hauteur) {
  const z = await zoneContenu(page);
  const suffixe = theme === 'dark' ? '-sombre' : '';
  await page.screenshot({ path: SORTIE + nom + suffixe + '.png', clip: { x: z.x + 1, y, width: z.largeur - 2, height: hauteur } });
  console.log('  ' + nom + suffixe + '.png  (' + (z.largeur - 2) + 'x' + hauteur + ')');
}

for (const theme of ['light', 'dark']) {
  const { ctx, page } = await session(theme);
  const poser = async () => { await page.evaluate((t) => document.documentElement.setAttribute('data-fr-theme', t), theme); await page.waitForTimeout(600); };
  console.log('=== ' + theme + ' ===');

  await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
  await poser();
  await page.waitForTimeout(900);

  // Le mode relecture doit être éteint pour les trois premières.
  if (await page.locator('#atelier-revue-bascule').getAttribute('aria-pressed') === 'true') {
    await page.click('#atelier-revue-bascule');
    await page.waitForTimeout(1200);
  }

  // 1. L'atelier : le tableau, qui est le sujet.
  const tableau = await page.locator('#atelier-table').boundingBox();
  await capture(page, 'atelier', theme, Math.max(0, Math.round(tableau.y) - 130), 400);

  // 2. Le filtre : on tape comme on parle.
  await page.fill('#atelier-filtre', 'note frais mission');
  await page.waitForTimeout(600);
  const t2 = await page.locator('#atelier-table').boundingBox();
  await capture(page, 'atelier-filtre', theme, Math.max(0, Math.round(t2.y) - 160), 380);
  await page.fill('#atelier-filtre', '');
  await page.waitForTimeout(500);

  // 3. Les versions repérées, dépliées.
  const bouton = page.locator('button:has-text("Voir lesquelles")');
  if (await bouton.count()) {
    await bouton.click();
    await page.waitForTimeout(700);
    const b = await page.locator('.fr-alert--info').first().boundingBox();
    await page.evaluate((y) => { const s = document.querySelector('.tw-shrink-0.tw-bg-white') || window; window.scrollTo(0, 0); }, 0);
    await capture(page, 'atelier-versions', theme, Math.max(0, Math.round(b.y) - 10), Math.min(400, Math.round(b.height) + 20));
  }

  // 4. Le suivi des relectures, allumé.
  await page.reload({ waitUntil: 'domcontentloaded' });
  await poser();
  await page.waitForTimeout(800);
  await page.click('#atelier-revue-bascule');
  await page.waitForTimeout(1400);
  const t4 = await page.locator('#atelier-table').boundingBox();
  await capture(page, 'atelier-relectures', theme, Math.max(0, Math.round(t4.y) - 80), 400);
  await page.click('#atelier-revue-bascule');
  await page.waitForTimeout(1000);

  // 5. Le journal des nouveautés.
  await page.goto('http://localhost:8000/conversation/nouveautes', { waitUntil: 'domcontentloaded' });
  await poser();
  await page.waitForTimeout(900);
  await capture(page, 'nouveautes-journal', theme, 150, 420);

  await ctx.close();
}
await nav.close();

