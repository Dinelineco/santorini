import sharp from 'sharp';
import fs from 'fs';

const OUT = 'public/images';
fs.mkdirSync(OUT, { recursive: true });

// [source, output name, target width, target height|null, quality]
const jobs = [
  // ── plates: the strongest assets. tall portraits, kept tall.
  ['p40.jpg', 'octopus',          1100, 1700, 82],
  ['p51.jpg', 'octopus-alt',      1100, 1700, 82],
  ['p41.jpg', 'prawns',           1100, 1700, 82],
  ['p39.jpg', 'salmon',           1100, 1700, 82],
  ['p37.jpg', 'shrimp-mykonos',   1100, 1700, 82],
  ['p34.jpg', 'sprouts-wine',     1100, 1700, 82],
  ['p35.jpg', 'zucchini',         1100, 1700, 82],
  ['p42.jpg', 'dolmades',         1100, 1700, 82],
  ['p44.jpg', 'salad-mango',      1100, 1700, 82],
  ['p36.jpg', 'dessert',          1100, 1700, 82],
  ['p38.jpg', 'saganaki',         1100, 1700, 82],
  // ── plates: landscape
  ['p33.jpg', 'grill',             735,  550, 84],
  ['p43.jpg', 'keftedes',         1500, 1125, 82],
  ['p50.jpg', 'mezze',            1900, 1267, 80],
  // ── setting / atmosphere
  ['p21.jpg', 'gale-night',       1600, 1068, 80],
  ['p30.jpg', 'beach-club',       1499, 1001, 80],
  ['p17.jpg', 'south-beach',      1242,  830, 82],
  ['p01.jpg', 'terrace',          2000, 1206, 78],
  ['p48.jpg', 'entrance',         2000, 1333, 78],
  ['p49.png', 'dining-room',      2000, 1263, 78],
  ['p45.jpg', 'dining-blue',      2000, 1333, 78],
  ['p46.jpg', 'counter',          2000, 1333, 78],
  ['p47.jpg', 'interior',         2000, 1333, 78],
  // ── entertainment
  ['p25.png', 'dancer-fire',      1638, 1132, 82],
  ['p27.jpg', 'dancer-wings',     1100, 1700, 82],
  ['p22.jpg', 'musicians',        1100, 1466, 82],
  // ── events
  ['p23.jpg', 'events-sunset',    2000, 1500, 78],
  ['p18.jpg', 'events-rooftop',   2000, 1335, 78],
  ['p07.jpg', 'events-beach',      600,  399, 86],
  ['p08.jpg', 'events-detail',    1100, 1650, 82],
];

let total = 0;
for (const [src, name, w, h, q] of jobs) {
  const file = `${OUT}/${name}.jpg`;
  await sharp(`raw/${src}`)
    .rotate()                                    // honour EXIF orientation
    .resize(w, h, { fit: 'cover', withoutEnlargement: true })
    .jpeg({ quality: q, progressive: true, mozjpeg: true })
    .toFile(file);
  const kb = Math.round(fs.statSync(file).size / 1024);
  total += kb;
  console.log(`${name.padEnd(16)} ${String(w).padStart(4)}x${String(h).padEnd(4)}  ${String(kb).padStart(4)}KB`);
}
console.log(`\n${jobs.length} images · ${(total / 1024).toFixed(1)}MB total`);
