
import { chromium } from 'playwright';
import fs from 'fs';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(String(e)));
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3000);
const base = fs.readFileSync('/tmp/base-url.txt', 'utf8');
await page.goto(base, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
const dossier = '/tmp/audit-corpus';
const fichiers = fs.readdirSync(dossier).map(f => dossier + '/' + f);
await page.click('a:has-text("Ajouter un document")');
await page.waitForTimeout(1000);
await page.setInputFiles('input[type=file]', fichiers);
await page.waitForTimeout(1000);
await page.click('#depot-envoyer');
await page.waitForTimeout(6000);
console.log('dépôt de', fichiers.length, 'fichiers lancé');
console.log('erreurs :', erreurs.length ? erreurs : 'aucune');
await nav.close();

