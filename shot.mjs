import { chromium } from 'playwright';

const pages = process.argv[2] ? process.argv[2].split(',') : ['index'];
const width = Number(process.argv[3] || 1440);
const full  = process.argv[4] !== 'fold';

const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width, height: 900 },
  deviceScaleFactor: 1,
});
const page = await ctx.newPage();

for (const name of pages) {
  const file = name === 'index' ? '' : name + '.html';
  await page.goto(`http://localhost:5183/${file}?static`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  // force every lazy image to load before capturing
  await page.evaluate(async () => {
    document.querySelectorAll('img[loading="lazy"]').forEach(i => i.loading = 'eager');
    await Promise.all([...document.images].map(i => i.complete ? 1 : i.decode().catch(() => 1)));
  });
  await page.waitForTimeout(500);
  const out = `shots/${name}-${width}${full ? '' : '-fold'}.png`;
  await page.screenshot({ path: out, fullPage: full });
  console.log(out);
}

await browser.close();
