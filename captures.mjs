
import { chromium } from 'playwright';
import fs from 'fs';

const SORTIE = '/Users/mateisbourlet/Developer/ragv1/src/frontend/public/images/releases/';
const base = fs.readFileSync('/tmp/base-demo.txt', 'utf8');
const nav = await chromium.launch();

async function session(theme) {
  const ctx = await nav.newContext({ viewport: { width: 1280, height: 900 }, locale: 'fr-FR', colorScheme: theme, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="email"]', 'root@gmail.com');
  await page.fill('input[name="password"]', 'Dev-2026!');
  await page.press('input[name="password"]', 'Enter');
  await page.waitForTimeout(3000);
  return { ctx, page };
}

async function capture(page, nom, theme, boite) {
  const suffixe = theme === 'dark' ? '-sombre' : '';
  await page.screenshot({ path: SORTIE + nom + suffixe + '.png', clip: boite });
  console.log('  ' + nom + suffixe + '.png');
}

for (const theme of ['light', 'dark']) {
  const { ctx, page } = await session(theme);
  const poser = async () => { await page.evaluate((t) => document.documentElement.setAttribute('data-fr-theme', t), theme); await page.waitForTimeout(600); };
  console.log('=== ' + theme + ' ===');

  // 1. L'atelier : la liste dense, en tête d'écran.
  await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
  await poser();
  await page.waitForTimeout(900);
  await capture(page, 'atelier', theme, { x: 232, y: 0, width: 1048, height: 700 });

  // 2. Le filtre : on tape comme on parle.
  await page.fill('#atelier-filtre', 'note frais mission');
  await page.waitForTimeout(500);
  await capture(page, 'atelier-filtre', theme, { x: 232, y: 96, width: 1048, height: 420 });
  await page.fill('#atelier-filtre', '');
  await page.waitForTimeout(400);

  // 3. Les versions repérées.
  const bouton = page.locator('button:has-text("Voir lesquelles")');
  if (await bouton.count()) {
    await bouton.click();
    await page.waitForTimeout(600);
    const b = await page.locator('.fr-alert--info').first().boundingBox();
    if (b) await capture(page, 'atelier-versions', theme, { x: b.x - 8, y: b.y - 8, width: Math.min(1040, b.width + 16), height: Math.min(360, b.height + 16) });
  }

  // 4. Le suivi des relectures.
  if (await page.locator('#atelier-revue-bascule').getAttribute('aria-pressed') !== 'true') {
    await page.click('#atelier-revue-bascule');
    await page.waitForTimeout(1400);
  }
  await capture(page, 'atelier-relectures', theme, { x: 232, y: 0, width: 1048, height: 620 });
  await page.click('#atelier-revue-bascule');
  await page.waitForTimeout(1000);

  // 5. La page des nouveautés elle-même.
  await page.goto('http://localhost:8000/conversation/nouveautes', { waitUntil: 'domcontentloaded' });
  await poser();
  await page.waitForTimeout(900);
  await capture(page, 'nouveautes-journal', theme, { x: 232, y: 0, width: 1048, height: 660 });

  await ctx.close();
}
await nav.close();

