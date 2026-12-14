
import { chromium } from 'playwright';
const nav = await chromium.launch();

// 1. Le parcours qui compte : un lien collé dans Tchap, ouvert sans session.
{
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'fr-FR' });
  const page = await ctx.newPage();
  const cible = 'http://localhost:8000/conversation/nouveautes/lassistant-peut-repondre-par-un-schema';
  await page.goto(cible, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  console.log('=== LIEN PARTAGE, SANS SESSION ===');
  console.log('arrive sur :', page.url().replace('http://localhost:8000',''));
  await page.fill('input[name="email"]', 'root@gmail.com');
  await page.fill('input[name="password"]', 'Dev-2026!');
  await page.press('input[name="password"]', 'Enter');
  await page.waitForTimeout(3500);
  console.log('apres connexion :', page.url().replace('http://localhost:8000',''));
  console.log('titre affiche :', (await page.locator('.nouveaute__titre').first().textContent())?.trim());
  console.log('autres nouveautes proposees :', await page.locator('.nouveautes__suite-liste li').count());
  await page.screenshot({ path: '/tmp/blog-article.png' });
  await ctx.close();
}

// 2. Un intitulé qui n'existe plus doit ramener sur le blog, pas sur une erreur.
{
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
  const page = await ctx.newPage();
  await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="email"]', 'root@gmail.com');
  await page.fill('input[name="password"]', 'Dev-2026!');
  await page.press('input[name="password"]', 'Enter');
  await page.waitForTimeout(3000);
  const rep = await page.goto('http://localhost:8000/conversation/nouveautes/un-titre-qui-a-change-depuis', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  console.log('\n=== LIEN PERIME ===');
  console.log('statut :', rep.status(), '| arrive sur :', page.url().replace('http://localhost:8000',''));

  // 3. Le bouton de copie.
  await page.goto('http://localhost:8000/conversation/nouveautes', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.locator('.nouveaute__copier').first().click();
  await page.waitForTimeout(600);
  console.log('\n=== COPIE ===');
  console.log('libelle apres clic :', (await page.locator('.nouveaute__copier').first().textContent())?.trim());
  console.log('presse-papiers :', (await page.evaluate(() => navigator.clipboard.readText())).replace('http://localhost:8000',''));
  await ctx.close();
}

// 4. Rendu : deux thèmes, deux largeurs.
for (const [theme, largeur, etiquette] of [['light',1440,'bureau-clair'], ['dark',1440,'bureau-sombre'], ['light',390,'mobile-clair'], ['dark',390,'mobile-sombre']]) {
  const ctx = await nav.newContext({ viewport: { width: largeur, height: largeur < 500 ? 844 : 1100 }, isMobile: largeur < 500, locale: 'fr-FR', colorScheme: theme });
  const page = await ctx.newPage();
  await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="email"]', 'root@gmail.com');
  await page.fill('input[name="password"]', 'Dev-2026!');
  await page.press('input[name="password"]', 'Enter');
  await page.waitForTimeout(3000);
  await page.goto('http://localhost:8000/conversation/nouveautes', { waitUntil: 'domcontentloaded' });
  await page.evaluate((t) => document.documentElement.setAttribute('data-fr-theme', t), theme);
  await page.waitForTimeout(1500);
  const deb = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log('\n' + etiquette + ' — debordement ' + deb);
  await page.screenshot({ path: '/tmp/blog-' + etiquette + '.png' });
  await ctx.close();
}
await nav.close();

