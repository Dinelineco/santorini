import fs from 'fs';
const picks = [
  ['sant-a', 'https://images.unsplash.com/photo-1720630941637-19875699aae7', 'Veronica Lybbert'],
  ['sant-b', 'https://images.unsplash.com/photo-1724075700355-e54bf35dc5be', 'Petros Kaltsis'],
  ['sant-c', 'https://images.unsplash.com/photo-1743427495409-bf19fdaa4c16', 'Travis Fish'],
  ['sant-d', 'https://images.unsplash.com/photo-1669842550664-6696b383029c', 'Larry Ebbs'],
  ['sant-e', 'https://images.unsplash.com/photo-1720630941687-337d7c37fa31', 'Veronica Lybbert'],
  ['sant-f', 'https://images.unsplash.com/photo-1623682177466-0cb7f8ae59d3', 'The Paris Photographer'],
  ['sant-g', 'https://images.unsplash.com/photo-1724759683259-b74f1be2a966', 'Rodrigo Rodrigues'],
  ['sant-h', 'https://images.unsplash.com/photo-1719607526486-96f27a995fcc', 'Mushvig Niftaliyev'],
];
for (const [name, base] of picks) {
  const url = `${base}?fm=jpg&q=85&w=3000&fit=max`;
  const r = await fetch(url);
  if (!r.ok) { console.log('FAIL', name, r.status); continue; }
  fs.writeFileSync(`stock/${name}.jpg`, Buffer.from(await r.arrayBuffer()));
  console.log(name, Math.round(fs.statSync(`stock/${name}.jpg`).size / 1024) + 'KB');
}
