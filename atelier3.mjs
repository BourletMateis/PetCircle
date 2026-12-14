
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
await page.waitForTimeout(1000);

// PANNEAU
await page.click('.atelier-ligne:nth-child(2)');
await page.waitForTimeout(2500);
console.log('panneau ouvert :', await page.locator('#atelier-panneau').isVisible());
console.log('titre panneau :', await page.locator('#atelier-panneau-titre').innerText());
const texte = await page.locator('#atelier-panneau-contenu').innerText();
console.log('contenu charge :', texte.length, 'caracteres | extrait :', JSON.stringify(texte.slice(0, 70)));
console.log('etat masque :', await page.locator('#atelier-panneau-etat').isHidden());
await page.screenshot({ path: '/tmp/atelier-panneau.png' });

// CLAVIER : fleche bas puis Entree
await page.keyboard.press('Escape');
await page.waitForTimeout(300);
console.log('ferme par Echap :', await page.locator('#atelier-panneau').isHidden());
await page.locator('.atelier-ligne').first().focus();
await page.keyboard.press('ArrowDown');
await page.keyboard.press('ArrowDown');
console.log('focus apres 2 fleches :', await page.evaluate(() => document.activeElement.dataset?.titre));
await page.keyboard.press('Enter');
await page.waitForTimeout(2000);
console.log('ouvert au clavier :', await page.locator('#atelier-panneau-titre').innerText());
console.log('erreurs JS :', erreurs.length, erreurs.slice(0,2));
await nav.close();

