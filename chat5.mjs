
import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'fr-FR' });
const page = await ctx.newPage();
await page.goto('http://localhost:8000/openwebui/login', { waitUntil: 'domcontentloaded' });
await page.fill('input[name="email"]', 'root@gmail.com');
await page.fill('input[name="password"]', 'Dev-2026!');
await page.press('input[name="password"]', 'Enter');
await page.waitForTimeout(3500);
await page.goto('http://localhost:8000/conversation?new=true&mode=knowledge', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);
const options = await page.evaluate(() => {
  const s = document.querySelector('select');
  return s ? Array.from(s.options).map(o => o.textContent.trim() + ' = ' + o.value.slice(0,10)) : 'aucun select';
});
console.log('bases proposees :', JSON.stringify(options));
const s = page.locator('select').first();
if (await s.count()) {
  const val = await page.evaluate(() => { const s = document.querySelector('select'); const o = Array.from(s.options).find(o => o.value); return o ? o.value : null; });
  if (val) { await s.selectOption(val); await page.waitForTimeout(1200); }
}
await page.locator('textarea').first().fill('Bonjour, réponds simplement « oui » pour confirmer que tu me reçois.');
await page.waitForTimeout(400);
await page.locator('.send-btn').click();
for (let i = 0; i < 12; i++) {
  await page.waitForTimeout(5000);
  const t = await page.evaluate(() => document.body.innerText.length);
  const url = page.url();
  console.log('  ' + ((i+1)*5) + 's → texte:' + t + ' | url:' + (url.includes('chat_id') ? 'conversation creee' : 'pas encore'));
  if (url.includes('chat_id')) break;
}
await page.screenshot({ path: '/tmp/chat-test.png' });
await nav.close();

