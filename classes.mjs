
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR', colorScheme: 'light' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
console.log(JSON.stringify(await page.evaluate(() => {
  const cibles = ['Libre', 'Consultez et gérez'];
  return cibles.map(m => {
    const el = Array.from(document.querySelectorAll('*')).find(e => e.children.length === 0 && e.textContent.trim().startsWith(m));
    if (!el) return { m, absent: true };
    return { m, balise: el.tagName, classe: (el.className || '').toString(), couleur: getComputedStyle(el).color,
             parent: el.parentElement?.className?.toString().slice(0, 60) };
  });
}), null, 1));
await nav.close();

