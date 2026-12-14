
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
  ['Open WebUI (admin)', '/conversation/openwebui-admin'],
];

const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);

const rapport = [];
for (const [nom, chemin] of PAGES) {
  const erreurs = [];
  const ecouteur = (e) => erreurs.push(String(e).slice(0, 160));
  const console_ = (m) => { if (m.type() === 'error') erreurs.push('console: ' + m.text().slice(0, 140)); };
  page.on('pageerror', ecouteur);
  page.on('console', console_);
  let statut = '?';
  try {
    const rep = await page.goto('http://localhost:8000' + chemin, { waitUntil: 'domcontentloaded', timeout: 20000 });
    statut = rep ? rep.status() : '?';
    await page.waitForTimeout(1800);
  } catch (e) { statut = 'TIMEOUT'; }
  const mesures = await page.evaluate(() => ({
    debordement: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    titre: document.querySelector('h1')?.textContent?.trim().replace(/\s+/g, ' ').slice(0, 60) || '(aucun h1)',
    h1: document.querySelectorAll('h1').length,
    images_sans_alt: Array.from(document.images).filter(i => !i.hasAttribute('alt')).length,
    boutons_sans_nom: Array.from(document.querySelectorAll('button')).filter(b =>
      !b.textContent.trim() && !b.getAttribute('aria-label') && !b.getAttribute('title')).length,
  }));
  rapport.push({ nom, chemin, statut, ...mesures, erreurs });
  page.off('pageerror', ecouteur);
  page.off('console', console_);
}
fs.writeFileSync('/tmp/rapport-pages.json', JSON.stringify(rapport, null, 1));
for (const r of rapport) {
  console.log([
    String(r.statut).padEnd(8),
    r.nom.padEnd(26),
    ('deb:' + r.debordement).padEnd(8),
    ('h1:' + r.h1).padEnd(6),
    ('alt:' + r.images_sans_alt).padEnd(7),
    ('btn:' + r.boutons_sans_nom).padEnd(7),
    r.erreurs.length ? 'ERREURS ' + r.erreurs.length : '',
  ].join(' '));
  for (const e of r.erreurs.slice(0, 2)) console.log('        ' + e);
}
await nav.close();

