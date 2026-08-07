import sharp from 'sharp';

// hero-palms: the source frame has banquet chairs across its lower third.
// Crop to the top 56% — palms, dusk sky and the cabana tops only.
const src = 'raw/p23.jpg';
const { width, height } = await sharp(src).metadata();
await sharp(src).rotate()
  .extract({ left: 0, top: 0, width, height: Math.round(height * 0.56) })
  .resize(2600, 1140, { fit: 'cover' })
  .jpeg({ quality: 80, progressive: true, mozjpeg: true })
  .toFile('public/images/hero-palms.jpg');

for (const [s, name, w, h, q] of [
  ['p21.jpg', 'hero-lights', 1600, 900, 82],
  ['p30.jpg', 'hero-sand',   1499, 843, 84],
]) {
  await sharp(`raw/${s}`).rotate()
    .resize(w, h, { fit: 'cover', position: 'top', withoutEnlargement: true })
    .jpeg({ quality: q, progressive: true, mozjpeg: true })
    .toFile(`public/images/${name}.jpg`);
}
console.log('hero frames rebuilt');
