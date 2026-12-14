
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
  ['Mon profil', '/profil'],
];

// Contraste relatif entre deux couleurs rgb.
const SONDE = () => {
  const lum = (c) => {
    const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const rgb = (s) => { const m = s.match(/\d+(\.\d+)?/g); return m ? m.slice(0, 3).map(Number) : null; };
  const fondDe = (el) => {
    let n = el;
    while (n && n !== document.documentElement) {
      const s = getComputedStyle(n);
      const c = rgb(s.backgroundColor);
      if (c && !/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor)) return c;
      n = n.parentElement;
    }
    return [255, 255, 255];
  };
  const visible = (el) => {
    const s = getComputedStyle(el);
    return s.visibility !== 'hidden' && s.display !== 'none' && el.offsetParent !== null
      && !(el.closest('dialog') && !el.closest('dialog').open)
      && el.textContent.trim().length > 1;
  };

  const faibles = [];
  const vus = new Set();
  for (const el of document.querySelectorAll('p, span, a, button, li, td, th, h1, h2, h3, label, div')) {
    if (el.children.length > 0) continue;
    if (!visible(el)) continue;
    const s = getComputedStyle(el);
    const t = rgb(s.color); const f = fondDe(el);
    if (!t || !f) continue;
    const l1 = lum(t), l2 = lum(f);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const taille = parseFloat(s.fontSize);
    const gras = parseInt(s.fontWeight) >= 700;
    const seuil = (taille >= 24 || (taille >= 18.66 && gras)) ? 3 : 4.5;
    if (ratio < seuil) {
      const cle = el.textContent.trim().slice(0, 20) + s.color;
      if (vus.has(cle)) continue;
      vus.add(cle);
      faibles.push({ texte: el.textContent.trim().replace(/\s+/g,' ').slice(0, 30),
                     ratio: Math.round(ratio * 10) / 10, seuil, couleur: s.color, fond: 'rgb(' + f.join(',') + ')' });
    }
  }
  return faibles;
};

const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'fr-FR', colorScheme: 'light' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);

for (const [nom, chemin] of PAGES) {
  try {
    await page.goto('http://localhost:8000' + chemin, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.evaluate(() => document.documentElement.setAttribute('data-fr-theme', 'light'));
    await page.waitForTimeout(1500);
  } catch (e) { console.log(nom + ' : TIMEOUT'); continue; }
  const theme = await page.evaluate(() => document.documentElement.getAttribute('data-fr-theme'));
  const faibles = await page.evaluate(SONDE);
  console.log('— ' + nom + ' (thème ' + theme + ') : ' + (faibles.length ? faibles.length + ' texte(s) sous le seuil' : 'aucun contraste insuffisant'));
  for (const f of faibles.slice(0, 5)) {
    console.log('      ' + f.ratio + ':1 (seuil ' + f.seuil + ') « ' + f.texte + ' » ' + f.couleur + ' sur ' + f.fond);
  }
}
await nav.close();

