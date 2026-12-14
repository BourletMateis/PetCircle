
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
await page.goto('http://localhost:8000/conversation', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1800);
console.log(JSON.stringify(await page.evaluate(() => {
  const etat = (el) => {
    const s = getComputedStyle(el);
    return {
      display: s.display, visibility: s.visibility, opacity: s.opacity,
      cache_par_ancetre: !!el.closest('[aria-hidden="true"], [hidden], [inert]'),
      dans_dialog_ferme: !!(el.closest('dialog') && !el.closest('dialog').open),
      balise_conteneur: el.closest('dialog, [role=dialog], .fr-modal')?.tagName || 'aucun',
      id_conteneur: el.closest('dialog, [role=dialog], .fr-modal')?.id || '',
    };
  };
  return Array.from(document.querySelectorAll('h1')).map(h => ({
    texte: h.textContent.trim().replace(/\s+/g,' ').slice(0, 40) || '(VIDE)',
    ...etat(h),
  }));
}), null, 1));
console.log('--- modales présentes ---');
console.log(JSON.stringify(await page.evaluate(() => Array.from(document.querySelectorAll('.fr-modal, dialog, [role=dialog]')).map(m => ({
  balise: m.tagName, id: m.id, ouvert: m.open ?? null,
  display: getComputedStyle(m).display,
  aria_hidden: m.getAttribute('aria-hidden'),
  labelledby: m.getAttribute('aria-labelledby'),
}))), null, 1));
await nav.close();

