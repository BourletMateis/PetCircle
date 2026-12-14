
import { chromium } from 'playwright';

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
  ['Nouveautés', '/conversation/nouveautes'],
  ['Article', '/conversation/nouveautes/lassistant-peut-repondre-par-un-schema'],
];

const SONDE = () => {
  const lum = (c) => {
    const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const parse = (s) => {
    const m = s.match(/[\d.]+/g);
    if (!m) return null;
    return { c: m.slice(0, 3).map(Number), a: m.length > 3 ? Number(m[3]) : 1 };
  };
  // Fond effectif : on empile les couches en composant leur transparence.
  const fondDe = (el) => {
    const couches = [];
    let n = el;
    while (n && n !== document.documentElement.parentElement) {
      const p = parse(getComputedStyle(n).backgroundColor);
      if (p && p.a > 0) { couches.push(p); if (p.a === 1) break; }
      n = n.parentElement;
    }
    let fond = [255, 255, 255];
    for (let i = couches.length - 1; i >= 0; i--) {
      const { c, a } = couches[i];
      fond = [0, 1, 2].map(k => c[k] * a + fond[k] * (1 - a));
    }
    return fond;
  };
  const visible = (el) => {
    const s = getComputedStyle(el);
    return s.visibility !== 'hidden' && s.display !== 'none' && el.offsetParent !== null
      && !(el.closest('dialog') && !el.closest('dialog').open)
      && el.textContent.trim().length > 1 && parseFloat(s.opacity) > 0.3;
  };

  const faibles = [];
  const vus = new Set();
  for (const el of document.querySelectorAll('p, span, a, button, li, td, th, h1, h2, h3, label, div, dd, dt')) {
    if (el.children.length > 0 || !visible(el)) continue;
    const s = getComputedStyle(el);
    const t = parse(s.color); const f = fondDe(el);
    if (!t) continue;
    const couleur = [0,1,2].map(k => t.c[k] * t.a + f[k] * (1 - t.a));
    const l1 = lum(couleur), l2 = lum(f);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const taille = parseFloat(s.fontSize);
    const gras = parseInt(s.fontWeight) >= 700;
    const seuil = (taille >= 24 || (taille >= 18.66 && gras)) ? 3 : 4.5;
    if (ratio < seuil) {
      const cle = el.textContent.trim().slice(0, 20) + s.color;
      if (vus.has(cle)) continue;
      vus.add(cle);
      faibles.push({ texte: el.textContent.trim().replace(/\s+/g,' ').slice(0, 30),
                     ratio: Math.round(ratio * 10) / 10, seuil,
                     couleur: s.color, fond: 'rgb(' + f.map(Math.round).join(',') + ')' });
    }
  }
  return faibles;
};

const nav = await chromium.launch();
for (const theme of ['light', 'dark']) {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'fr-FR', colorScheme: theme });
  const page = await ctx.newPage();
  await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="email"]', 'root@gmail.com');
  await page.fill('input[name="password"]', 'Dev-2026!');
  await page.press('input[name="password"]', 'Enter');
  await page.waitForTimeout(3000);
  console.log('########## THÈME ' + theme.toUpperCase() + ' ##########');
  for (const [nom, chemin] of PAGES) {
    try {
      await page.goto('http://localhost:8000' + chemin, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await page.evaluate((t) => document.documentElement.setAttribute('data-fr-theme', t), theme);
      await page.waitForTimeout(1400);
    } catch (e) { console.log(nom + ' : TIMEOUT'); continue; }
    const faibles = await page.evaluate(SONDE);
    if (!faibles.length) { console.log('— ' + nom + ' : OK'); continue; }
    console.log('— ' + nom + ' : ' + faibles.length);
    for (const f of faibles.slice(0, 6)) {
      console.log('      ' + f.ratio + ':1 « ' + f.texte + ' » ' + f.couleur + ' sur ' + f.fond);
    }
  }
  await ctx.close();
}
await nav.close();

