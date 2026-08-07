import sharp from 'sharp';

// Santorini, Greece — Unsplash License (free, commercial use, no attribution
// required). Credits kept in the README. These are evocative island frames,
// not the Miami Beach venue; the venue photography stays everywhere else.
const jobs = [
  ['sant-e', 'aegean-domes',  2600, 1463, 80],  // three blue domes over the caldera
  ['sant-b', 'aegean-oia',    2600, 1463, 80],  // Oia at dusk, caldera beyond
  ['sant-f', 'aegean-bells',  2600, 1463, 80],  // bell towers over deep blue water
  ['sant-d', 'aegean-dome',   1100, 1500, 84],  // single dome + bell tower, portrait
];

for (const [src, name, w, h, q] of jobs) {
  await sharp(`stock/${src}.jpg`)
    .resize(w, h, { fit: 'cover' })
    // lift the Cycladic blue and keep the whitewash genuinely white
    .modulate({ saturation: 1.14, brightness: 1.03 })
    .linear(1.06, -8)
    .jpeg({ quality: q, progressive: true, mozjpeg: true })
    .toFile(`public/images/${name}.jpg`);
  console.log(name.padEnd(16), `${w}x${h}`);
}

// Portrait crops for phones. A 16:9 frame cover-cropped into a tall
// viewport loses the domes entirely, so the hero gets art-directed
// variants rather than a different object-position.
const portrait = [
  ['sant-e', 'aegean-domes-p'],
  ['sant-b', 'aegean-oia-p'],
  ['sant-f', 'aegean-bells-p'],
];
for (const [src, name] of portrait) {
  await sharp(`stock/${src}.jpg`)
    // ~1:2, close to a phone viewport — a 1200x1700 crop is still wide
    // enough that cover leaves a third of the frame as empty sky
    .resize(1000, 2000, { fit: 'cover' })
    .modulate({ saturation: 1.14, brightness: 1.03 })
    .linear(1.06, -8)
    .jpeg({ quality: 82, progressive: true, mozjpeg: true })
    .toFile(`public/images/${name}.jpg`);
  console.log(name.padEnd(16), '1200x1700');
}
