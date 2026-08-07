import sharp from 'sharp';
const src = process.argv[2];
const tag = process.argv[3] || 'sl';
const H = Number(process.argv[4] || 1500);
const m = await sharp(src).metadata();
const n = Math.ceil(m.height / H);
for (let i = 0; i < n; i++) {
  const top = i * H;
  const h = Math.min(H, m.height - top);
  await sharp(src).extract({ left: 0, top, width: m.width, height: h })
    .resize({ width: 900 }).jpeg({ quality: 74 }).toFile(`shots/${tag}-${i}.jpg`);
}
console.log(n, 'slices', m.width + 'x' + m.height);
