
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
for (const [nom, chemin] of [['Assistant','/conversation'], ['Bases','/conversation/knowledge'], ['Notes','/notes'], ['Guide','/conversation/guide']]) {
  await page.goto('http://localhost:8000' + chemin, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const info = await page.evaluate(() => {
    const ouvreurs = Array.from(document.querySelectorAll('button, a')).filter(b => {
      const s = getComputedStyle(b);
      if (s.display === 'none' || s.visibility === 'hidden' || !b.offsetParent) return false;
      return /sidebarOpen\s*=\s*true/.test(b.getAttribute('@click') || b.getAttribute('x-on:click') || '');
    });
    const barre = document.querySelector('aside#chat-sidebar');
    const r = barre?.getBoundingClientRect();
    return {
      ouvreurs: ouvreurs.map(b => ({ nom: b.getAttribute('aria-label') || b.textContent.trim().slice(0,20) || '(sans nom)' })),
      barre_visible: r ? (r.x > -50) : null,
      barre_x: r ? Math.round(r.x) : null,
    };
  });
  console.log(nom + ' → ' + JSON.stringify(info));
}
await nav.close();

