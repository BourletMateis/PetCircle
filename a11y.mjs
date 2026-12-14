
import { chromium } from 'playwright';
import fs from 'fs';

const PAGES = [
  ['Assistant', '/conversation'],
  ['Bases de connaissances', '/conversation/knowledge'],
  ['Recherche de documents', '/conversation/recherche-documents'],
  ['Mes notes', '/notes'],
  ['Guide', '/conversation/guide'],
  ['Nouveautés', '/conversation/nouveautes'],
  ['Contact et retours', '/mes-retours'],
  ['Administration', '/conversation/admin'],
  ['Statistiques', '/conversation/analytics'],
  ['Journal des actions', '/conversation/journal'],
  ['Retours utilisateur', '/feedback/list'],
  ['Import en masse', '/admin/import-masse'],
  ['Comptes', '/admin/users'],
  ['Groupes', '/admin/groups'],
  ['Mon profil', '/profil'],
];

const SONDE = () => {
  const visible = (el) => {
    const s = getComputedStyle(el);
    return s.visibility !== 'hidden' && s.display !== 'none' && el.offsetParent !== null
      && !el.closest('[aria-hidden="true"], [hidden], [inert]')
      && !(el.closest('dialog') && !el.closest('dialog').open);
  };
  const nom = (el) => (el.getAttribute('aria-label') || el.getAttribute('title')
    || el.textContent.trim() || (el.querySelector('img')?.alt ?? '')
    || (el.getAttribute('aria-labelledby') ? 'via labelledby' : '')).trim();

  const sansNom = [];
  for (const el of document.querySelectorAll('button, a[href], [role=button]')) {
    if (!visible(el)) continue;
    if (nom(el) === '') {
      sansNom.push({ balise: el.tagName, classe: (el.className || '').toString().slice(0, 50), id: el.id });
    }
  }
  const petitesCibles = [];
  for (const el of document.querySelectorAll('button, a[href], input[type=checkbox], input[type=radio]')) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && (r.width < 24 || r.height < 24)) {
      petitesCibles.push({ nom: nom(el).slice(0, 26) || '(sans nom)', t: Math.round(r.width) + 'x' + Math.round(r.height) });
    }
  }
  const champsSansLabel = Array.from(document.querySelectorAll('input:not([type=hidden]), select, textarea'))
    .filter(visible)
    .filter(c => !c.getAttribute('aria-label') && !c.getAttribute('aria-labelledby')
      && !(c.id && document.querySelector('label[for="' + CSS.escape(c.id) + '"]')) && !c.closest('label'))
    .map(c => ({ type: c.type || c.tagName, nom: c.name || '', placeholder: (c.placeholder || '').slice(0, 30) }));

  return { sansNom, petitesCibles, champsSansLabel };
};

const nav = await chromium.launch();
for (const [largeur, etiquette] of [[1440, 'bureau'], [390, 'mobile']]) {
  const ctx = await nav.newContext({ viewport: { width: largeur, height: 900 }, isMobile: largeur < 500 });
  const page = await ctx.newPage();
  await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="email"]', 'root@gmail.com');
  await page.fill('input[name="password"]', 'Dev-2026!');
  await page.press('input[name="password"]', 'Enter');
  await page.waitForTimeout(3000);
  console.log('########## ' + etiquette.toUpperCase() + ' ##########');
  for (const [nom, chemin] of PAGES) {
    try {
      await page.goto('http://localhost:8000' + chemin, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await page.waitForTimeout(1500);
    } catch (e) { console.log(nom + ' : TIMEOUT'); continue; }
    const r = await page.evaluate(SONDE);
    const lignes = [];
    if (r.sansNom.length) lignes.push('sans nom : ' + JSON.stringify(r.sansNom.slice(0, 4)));
    if (r.petitesCibles.length) lignes.push('cibles < 24px : ' + JSON.stringify(r.petitesCibles.slice(0, 4)));
    if (r.champsSansLabel.length) lignes.push('champs sans label : ' + JSON.stringify(r.champsSansLabel.slice(0, 4)));
    if (lignes.length) { console.log('— ' + nom); for (const l of lignes) console.log('    ' + l); }
  }
  await ctx.close();
}
await nav.close();

