import { chromium } from 'playwright';

const REF = process.env.REF_ATELIER;
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(String(e)));

await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);

const url = 'http://localhost:8000/conversation/knowledge/' + REF + '/atelier';

// ── 1. Chargement de la page ────────────────────────────────────────────
let poids = 0;
page.on('response', async (r) => {
  if (r.url() === url) { try { poids = (await r.body()).length; } catch {} }
});

const t0 = Date.now();
await page.goto(url, { waitUntil: 'load' });
const tCharge = Date.now() - t0;

const mesures = await page.evaluate(() => {
  const n = performance.getEntriesByType('navigation')[0] || {};
  return {
    reponseServeur: Math.round(n.responseStart - n.requestStart),
    telechargement: Math.round(n.responseEnd - n.responseStart),
    domInteractif: Math.round(n.domInteractive),
    chargeComplete: Math.round(n.loadEventEnd),
    noeuds: document.getElementsByTagName('*').length,
    lignes: document.querySelectorAll('#atelier-table tbody tr').length,
    debordement: document.documentElement.scrollWidth > window.innerWidth + 1,
  };
});

console.log('== Chargement de l atelier');
console.log('   poids HTML            :', (poids / 1024).toFixed(0), 'Ko');
console.log('   reponse serveur       :', mesures.reponseServeur, 'ms');
console.log('   telechargement        :', mesures.telechargement, 'ms');
console.log('   DOM interactif        :', mesures.domInteractif, 'ms');
console.log('   page chargee          :', mesures.chargeComplete, 'ms   (mesure bout en bout', tCharge, 'ms)');
console.log('   noeuds DOM            :', mesures.noeuds);
console.log('   lignes de tableau     :', mesures.lignes);
console.log('   debordement horizontal:', mesures.debordement);

// ── 2. Filtre au clavier sur toute la base ───────────────────────────────
const champFiltre = page.locator('#atelier-filtre, input[type="search"]').first();
const idFiltre = await champFiltre.getAttribute('id');
const tFiltre = await page.evaluate((id) => {
  const champ = document.getElementById(id);
  const debut = performance.now();
  champ.value = 'marchés';
  champ.dispatchEvent(new Event('input', { bubbles: true }));
  return Math.round(performance.now() - debut);
}, idFiltre);
const visibles = await page.evaluate(() =>
  Array.from(document.querySelectorAll('#atelier-table tbody tr')).filter((l) => l.offsetParent !== null).length);
console.log('\n== Filtre au clavier (champ #' + idFiltre + ')');
console.log('   temps de filtrage     :', tFiltre, 'ms pour', mesures.lignes, 'lignes  →', visibles, 'visibles');

await page.evaluate((id) => {
  const champ = document.getElementById(id);
  champ.value = '';
  champ.dispatchEvent(new Event('input', { bubbles: true }));
}, idFiltre);

// ── 3. Consultation du document de 200 pages ─────────────────────────────
const gros = page.locator('#atelier-table tbody tr', { hasText: 'Recueil des actes administratifs' }).first();
const existe = await gros.count();
if (existe) {
  let poidsJson = 0;
  page.on('response', async (r) => {
    if (r.url().includes('/content')) { try { poidsJson = (await r.body()).length; } catch {} }
  });
  const tClic = Date.now();
  await gros.click();
  await page.waitForFunction(() => {
    const c = document.getElementById('atelier-panneau-contenu');
    return c && c.children.length > 0;
  }, { timeout: 120000 });
  const tPanneau = Date.now() - tClic;
  const detail = await page.evaluate(() => {
    const c = document.getElementById('atelier-panneau-contenu');
    return { noeuds: c.getElementsByTagName('*').length, signes: c.textContent.length };
  });
  console.log('\n== Consultation du document de 200 pages');
  console.log('   JSON recu             :', (poidsJson / 1024).toFixed(0), 'Ko');
  console.log('   clic → texte affiche  :', tPanneau, 'ms');
  console.log('   noeuds ajoutes        :', detail.noeuds, '   signes :', detail.signes);
  await page.keyboard.press('Escape');
}

// ── 4. Recherche par contenu ─────────────────────────────────────────────
const champRecherche = page.locator('#atelier-recherche');
await champRecherche.fill('Au bout de combien de temps un agent est-il payé après avoir rendu son dossier ?');
const tRech = Date.now();
await champRecherche.press('Enter');
await page.waitForSelector('#atelier-resultats *', { timeout: 60000 }).catch(() => {});
await page.waitForTimeout(1500);
const tRecherche = Date.now() - tRech;
const resultats = await page.evaluate(() => {
  const z = document.getElementById('atelier-resultats');
  return { texte: (z?.textContent || '').replace(/\s+/g, ' ').slice(0, 400) };
});
console.log('\n== Recherche par contenu');
console.log('   aller-retour          :', tRecherche, 'ms');
console.log('   resume affiche        :', resultats.texte);

console.log('\nerreurs JS :', erreurs.length ? erreurs : 'aucune');
await page.screenshot({ path: '/tmp/atelier-echelle.png', fullPage: false });
await nav.close();
