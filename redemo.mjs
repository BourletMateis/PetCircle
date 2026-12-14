
import { chromium } from 'playwright';
import fs from 'fs';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1800);
const base = await page.evaluate(() => {
  const t = Array.from(document.querySelectorAll('*')).find(e => e.children.length === 0 && e.textContent.trim() === 'Frais de mission et déplacements');
  let n = t;
  for (let i = 0; i < 6 && n; i++) { const a = n.querySelector?.('a[href*="/conversation/knowledge/"]'); if (a) return a.getAttribute('href'); n = n.parentElement; }
  return null;
});
console.log('base :', base ? 'trouvee' : 'INTROUVABLE');
fs.writeFileSync('/tmp/base-demo.txt', base || '');
if (base) {
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const f = fs.readdirSync('/tmp/demo-corpus').filter(x => !x.includes('_1')).map(x => '/tmp/demo-corpus/' + x);
  await page.click('a:has-text("Ajouter un document")');
  await page.waitForTimeout(1000);
  await page.setInputFiles('input[type=file]', f);
  await page.waitForTimeout(1000);
  await page.click('#depot-envoyer');
  await page.waitForTimeout(6000);
  console.log('depot :', f.length, 'fichiers');
}
await nav.close();

