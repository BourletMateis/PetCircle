
import { chromium } from 'playwright';
import fs from 'fs';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
const base = fs.readFileSync('/tmp/base-url.txt', 'utf8');
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const ref = base.split('/knowledge/')[1];
const cible = await page.evaluate(() => {
  const l = Array.from(document.querySelectorAll('.atelier-ligne')).find(x => /faq-agents/.test(x.cells[0].textContent));
  return l?.dataset.ref;
});
const texte = await page.evaluate(async ([r, k]) => {
  const rep = await fetch('/api/document/' + r + '/' + k + '/content', { headers: { Accept: 'application/json' } });
  const d = await rep.json();
  return d.markdownContent || JSON.stringify(d).slice(0, 300);
}, [cible, ref]);
fs.writeFileSync('/tmp/doc-faq.md', texte);
console.log(texte.split('\n').slice(0, 24).map((l, i) => String(i+1).padStart(3) + ' | ' + l.slice(0, 110)).join('\n'));
await nav.close();

