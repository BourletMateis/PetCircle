
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
for (const [nom, chemin] of [['Assistant','/conversation'], ['Mes notes','/notes'], ['Administration','/conversation/admin']]) {
  await page.goto('http://localhost:8000' + chemin, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  console.log('=== ' + nom + ' ===');
  console.log(JSON.stringify(await page.evaluate(() => Array.from(document.querySelectorAll('h1')).map(h => ({
    texte: h.textContent.trim().replace(/\s+/g, ' ').slice(0, 50),
    visible: h.offsetParent !== null,
    classe: h.className.slice(0, 40),
    parent: h.parentElement?.tagName + '.' + (h.parentElement?.className || '').split(' ')[0],
  }))), null, 1));
  if (nom === 'Assistant') {
    console.log('bouton sans nom :', JSON.stringify(await page.evaluate(() =>
      Array.from(document.querySelectorAll('button')).filter(b => !b.textContent.trim() && !b.getAttribute('aria-label') && !b.getAttribute('title'))
        .map(b => ({ id: b.id, classe: b.className.slice(0, 70), html: b.innerHTML.slice(0, 80) })))));
  }
}
await nav.close();

