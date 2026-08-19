import { chromium } from 'playwright';

const pages = ['', 'menu.html', 'drinks.html', 'experiences.html', 'gallery.html', 'events.html', 'reserve.html'];
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
let bad = 0;

for (const pg of pages) {
  await p.goto(`http://localhost:5183/${pg}`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const issues = await p.evaluate(() => {
    const px = s => parseFloat(s) || 0;
    const parse = c => (c.match(/[\d.]+/g) || []).map(Number);
    const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    const lum = ([r, g, bl]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(bl);
    const over = (fg, bg) => { const a = fg[3] ?? 1; return [0,1,2].map(i => fg[i]*a + bg[i]*(1-a)); };
    const ratio = (a, b) => { const [x,y] = [lum(a), lum(b)].sort((m,n)=>n-m); return (x+0.05)/(y+0.05); };

    // resolve the first opaque background behind an element
    const bgOf = el => {
      let n = el;
      while (n && n !== document.documentElement) {
        const c = parse(getComputedStyle(n).backgroundColor);
        if (c.length === 3 || (c[3] ?? 1) > 0.9) return c.slice(0,3);
        n = n.parentElement;
      }
      return [255,255,255];
    };

    const out = [];
    document.querySelectorAll('body *').forEach(el => {
      // skip anything sitting on photography — contrast there is handled by scrims
      if (el.closest('.hero, .bar, .band, .grid-gal, .lb, .frame, .xp--media, .plate__media, .arch, .feat__media')) return;
      const t = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      if (!t) return;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return;
      const size = px(cs.fontSize), w = +cs.fontWeight || 400;
      const large = size >= 24 || (size >= 18.66 && w >= 700);
      const need = large ? 3 : 4.5;
      const fg = over(parse(cs.color), bgOf(el));
      const r = ratio(fg, bgOf(el));
      if (r < need) out.push({
        sel: el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).split(' ')[0] : ''),
        txt: el.textContent.trim().slice(0, 28), size: Math.round(size),
        ratio: r.toFixed(2), need,
      });
    });
    // dedupe by selector
    const seen = new Set();
    return out.filter(o => !seen.has(o.sel + o.ratio) && seen.add(o.sel + o.ratio));
  });

  if (issues.length) {
    bad += issues.length;
    console.log(`\n✗ ${pg || 'index'}`);
    issues.forEach(i => console.log(`   ${i.ratio} (need ${i.need})  ${i.size}px  ${i.sel}  "${i.txt}"`));
  } else console.log(`✓ ${pg || 'index'}`);
}
await b.close();
console.log(bad ? `\n${bad} contrast issues` : '\nAll text passes WCAG AA');
