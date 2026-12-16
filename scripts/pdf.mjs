// Régénère les PDF du CV (FR et EN) depuis le serveur local. Usage : npm run dev -- --port 5183, puis node scripts/pdf.mjs public (nécessite playwright).
import { chromium } from 'playwright';
const [out] = process.argv.slice(2);
const b = await chromium.launch();
for (const [lang, file] of [['fr', 'cv-sebastien-demange.pdf'], ['en', 'cv-sebastien-demange-en.pdf']]) {
  const ctx = await b.newContext();
  const p = await ctx.newPage();
  await p.goto(`http://localhost:5183/cv.html?lang=${lang}`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(800);
  await p.pdf({ path: `${out}/${file}`, format: 'A4', printBackground: true, preferCSSPageSize: true });
  console.log('ok', file);
  await ctx.close();
}
await b.close();
