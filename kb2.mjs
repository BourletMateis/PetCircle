
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
// Création via la route d'administration.
const jeton = await page.evaluate(() => document.querySelector('meta[name=csrf-token]')?.content);
const res = await page.evaluate(async (t) => {
  const f = new FormData();
  f.append('name', 'Frais de mission et déplacements');
  f.append('description', 'Textes de référence sur les ordres de mission, le remboursement des frais et les déplacements professionnels.');
  const r = await fetch('/admin/knowledge', { method: 'POST', headers: { 'X-CSRF-TOKEN': t, Accept: 'application/json' }, body: f });
  return { statut: r.status, corps: (await r.text()).slice(0, 300) };
}, jeton);
console.log(JSON.stringify(res, null, 1));
await nav.close();

