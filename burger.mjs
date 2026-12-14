
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1526, height: 863 }, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
for (const [nom, url] of [['notes','/notes'], ['bases','/conversation/knowledge'], ['guide','/conversation/guide'], ['nouveautes','/conversation/nouveautes']]) {
  await page.goto('http://localhost:8000' + url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1400);
  const info = await page.evaluate(() => {
    const b = document.querySelector('.barre-mobile');
    if (!b) return { presente: false };
    const s = getComputedStyle(b);
    // Quelle règle gagne ?
    const regles = [];
    for (const feuille of document.styleSheets) {
      let list;
      try { list = feuille.cssRules; } catch (e) { continue; }
      for (const r of list) {
        if (r.type === CSSRule.STYLE_RULE && /\.barre-mobile(\s|,|$|\{)/.test(r.selectorText || '') && r.style.display) {
          regles.push({ media: '(aucun)', sel: r.selectorText, display: r.style.display, source: (feuille.href || 'inline').split('/').pop() });
        }
        if (r.type === CSSRule.MEDIA_RULE) {
          for (const sr of r.cssRules) {
            if (sr.selectorText && /\.barre-mobile/.test(sr.selectorText) && sr.style.display) {
              regles.push({ media: r.conditionText, sel: sr.selectorText, display: sr.style.display, source: (feuille.href || 'inline').split('/').pop() });
            }
          }
        }
      }
    }
    return { presente: true, display: s.display, largeur: window.innerWidth, regles };
  });
  console.log(nom + ' → ' + JSON.stringify(info, null, 1));
}
await nav.close();

