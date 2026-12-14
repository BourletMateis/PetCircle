
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1526, height: 863 }, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
await page.goto('http://localhost:8000/notes', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
for (const echelle of ['1', '1.15', '1.3', '1.6', '2']) {
  await page.evaluate((e) => {
    const r = document.documentElement;
    r.style.setProperty('--a11y-font-scale', e);
    r.setAttribute('data-a11y-font-scale', e);
  }, echelle);
  await page.waitForTimeout(350);
  const etat = await page.evaluate(() => {
    const b = document.querySelector('.barre-mobile');
    const aside = document.querySelector('aside#chat-sidebar');
    return {
      racine: getComputedStyle(document.documentElement).fontSize,
      barre: getComputedStyle(b).display,
      barreLaterale: Math.round(aside.getBoundingClientRect().x) >= 0 ? 'visible' : 'hors écran',
    };
  });
  console.log('échelle ' + echelle + ' → racine ' + etat.racine + ' | barre mobile : ' + etat.barre + ' | barre latérale : ' + etat.barreLaterale);
}
await page.screenshot({ path: '/tmp/burger-echelle.png' });
await nav.close();

