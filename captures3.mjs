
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

// La poignée de repli flotte au-dessus du contenu : elle n'appartient pas à
// ce qu'on montre.
async function preparer(page, theme) {
  await page.evaluate((t) => {
    document.documentElement.setAttribute('data-fr-theme', t);
    const p = document.querySelector('.sidebar-collapse-btn');
    if (p) p.style.display = 'none';
  }, theme);
  await page.waitForTimeout(600);
}

async function zone(page) {
  return await page.evaluate(() => {
    const r = (document.querySelector('.chat-main-area') || document.querySelector('.chat-content')).getBoundingClientRect();
    return { x: Math.round(r.x), largeur: Math.round(r.width) };
  });
}

async function captureEntre(page, nom, theme, hautSel, basSel, marge = 14) {
  const z = await zone(page);
  const h = await page.locator(hautSel).first().boundingBox();
  const b = await page.locator(basSel).last().boundingBox();
  const y = Math.max(0, Math.round(h.y) - marge);
  const hauteur = Math.min(440, Math.round(b.y + b.height - y) + marge);
  const suffixe = theme === 'dark' ? '-sombre' : '';
  await page.screenshot({ path: SORTIE + nom + suffixe + '.png', clip: { x: z.x + 2, y, width: z.largeur - 4, height: hauteur } });
  console.log('  ' + nom + suffixe + '.png  ' + (z.largeur - 4) + 'x' + hauteur);
}

const passe = process.argv[2];

if (passe === 'A') {
  for (const theme of ['light', 'dark']) {
    const { ctx, page } = await session(theme);
    console.log('=== A / ' + theme + ' ===');
    await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
    await preparer(page, theme);
    await page.waitForTimeout(800);
    await page.locator('button:has-text("Voir lesquelles")').click();
    await page.waitForTimeout(700);
    await captureEntre(page, 'atelier-versions', theme, '.fr-alert--info', '#atelier-familles [data-doublon]:last-child');
    await ctx.close();
  }
} else {
  for (const theme of ['light', 'dark']) {
    const { ctx, page } = await session(theme);
    console.log('=== B / ' + theme + ' ===');
    await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
    await preparer(page, theme);
    await page.waitForTimeout(800);
    if (await page.locator('#atelier-revue-bascule').getAttribute('aria-pressed') === 'true') {
      await page.click('#atelier-revue-bascule'); await page.waitForTimeout(1200);
    }
    // L'atelier : du titre aux premières lignes.
    await captureEntre(page, 'atelier', theme, 'h1', '.atelier-ligne:nth-child(4)');

    // Le filtre : le champ rempli, et ce qu'il trouve.
    await page.fill('#atelier-filtre', 'rapport annuel');
    await page.waitForTimeout(600);
    await captureEntre(page, 'atelier-filtre', theme, 'label[for="atelier-filtre"]', '.atelier-ligne:not([hidden])');
    await page.fill('#atelier-filtre', '');
    await page.waitForTimeout(500);

    // Le suivi des relectures.
    await page.click('#atelier-revue-bascule');
    await page.waitForTimeout(1400);
    await captureEntre(page, 'atelier-relectures', theme, '#atelier-revue-bascule', '.atelier-ligne:nth-child(5)');
    await page.click('#atelier-revue-bascule');
    await page.waitForTimeout(900);

    // Le journal des nouveautés.
    await page.goto('http://localhost:8000/conversation/nouveautes', { waitUntil: 'domcontentloaded' });
    await preparer(page, theme);
    await page.waitForTimeout(900);
    await captureEntre(page, 'nouveautes-journal', theme, '.nouveautes__titre', '.nouveaute__texte');
    await ctx.close();
  }
}
await nav.close();

