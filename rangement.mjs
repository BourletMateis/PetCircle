
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', e => erreurs.push(String(e)));
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
await page.goto('http://localhost:8000/conversation/knowledge', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1200);
const base = await page.evaluate(() => document.querySelector('a[href*="/conversation/knowledge/"]')?.getAttribute('href'));
await page.goto(base + '/atelier', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(900);
const lien = await page.evaluate(() => document.querySelector('.atelier-ligne')?.dataset.page);
await page.goto(lien, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1800);

const options = await page.evaluate(() => Array.from(document.querySelectorAll('#ranger-ce-document option')).map(o => o.textContent.trim() + '=' + o.value));
console.log('options :', JSON.stringify(options));
const cible = await page.evaluate(() => Array.from(document.querySelectorAll('#ranger-ce-document option')).find(o => o.value !== '')?.value);
console.log('valeur avant :', await page.inputValue('#ranger-ce-document'));

await page.selectOption('#ranger-ce-document', cible);
await page.waitForTimeout(2500);
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1800);
console.log('valeur apres rechargement :', await page.inputValue('#ranger-ce-document'), '(attendu ' + cible + ')');

// on remet comme avant
await page.selectOption('#ranger-ce-document', '');
await page.waitForTimeout(2500);
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
console.log('remis a :', JSON.stringify(await page.inputValue('#ranger-ce-document')));
console.log('erreurs JS :', erreurs.length, erreurs.slice(0,2));
await nav.close();

