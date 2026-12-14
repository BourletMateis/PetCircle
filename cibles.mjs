
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'fr-FR', colorScheme: 'dark' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
for (const [nom, url, motif] of [
  ['Connaissance', 'http://localhost:8000/conversation', 'Connaissance'],
  ['courriel', 'http://localhost:8000/feedback/list', 'root@gmail.com'],
  ['alerte stats', 'http://localhost:8000/conversation/analytics', 'requêtes en attente'],
]) {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => document.documentElement.setAttribute('data-fr-theme', 'dark'));
  await page.waitForTimeout(1500);
  const info = await page.evaluate((m) => {
    const el = Array.from(document.querySelectorAll('*')).find(e => e.children.length === 0 && e.textContent.trim().includes(m));
    if (!el) return null;
    const chaine = [];
    let n = el;
    for (let i = 0; i < 3 && n; i++) { chaine.push(n.tagName + '.' + (n.className || '').toString().split(' ').slice(0,3).join('.')); n = n.parentElement; }
    return { texte: el.textContent.trim().slice(0, 30), chaine, couleur: getComputedStyle(el).color, html: el.outerHTML.slice(0, 200) };
  }, motif);
  console.log('=== ' + nom + ' ===');
  console.log(JSON.stringify(info, null, 1));
}
await nav.close();

