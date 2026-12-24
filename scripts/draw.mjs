// Redraws every illustration into src/assets/art. Run: npm run draw
import fs from 'node:fs';
import sharp from 'sharp';
import { night, print, thing, svg, finer, PLACES } from './garden.mjs';
import { door, DOOR, rail, hinge, plate } from './door.mjs';
import { heads, keySvg, mainSvg } from './keys.mjs';
import { objects, seabed, frame, initial } from './objects.mjs';

const OUT = 'src/assets/art/', INC = 'src/_includes/art/';
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(INC, { recursive: true });

const [garden, leaf] = await Promise.all([print(sharp, night(), 2400, 1500, [[1392, 268, 520, '#c9c7b6', 0.22], [1700, 1180, 300, '#d08a3c', 0.2], [990, 1235, 230, '#d08a3c', 0.34], [1200, 760, 700, '#8fa3b0', 0.16], [520, 650, 380, '#a9b3b8', 0.12], [2000, 760, 340, '#a9b3b8', 0.1]]),
  print(sharp, door(), ...DOOR, [[450, 480, 520, '#e8c890', 0.16]])]);
const [sea, W, H] = seabed();
await Promise.all([
  garden.webp({ quality: 76 }).toFile(OUT + 'garden.webp'),
  leaf.webp({ quality: 78 }).toFile(OUT + 'door.webp'),
  (await print(sharp, sea, W, H, [[800, 480, 520, '#d08a3c', 0.18]])).webp({ quality: 80 }).toFile(OUT + 'cambrian-hero.webp'),
]);

// Yuma still uses its drawing; the others were replaced by photos and are kept in archive/.
fs.writeFileSync(OUT + 'yuma.svg', objects.yuma());
// Keys, flat. site.js puts the solid ones (scripts/keys3d.js) in their place.
for (const k of Object.keys(heads)) fs.writeFileSync(INC + 'key-' + k + '.svg', keySvg(k));
fs.writeFileSync(INC + 'key-main.svg', mainSvg());
fs.writeFileSync(INC + 'key-close.svg', mainSvg(true));
fs.writeFileSync(OUT + 'rail.svg', rail('#a63a26', '#e0b060', '#26363a'));
fs.writeFileSync(OUT + 'hinge.svg', hinge());
fs.writeFileSync(OUT + 'plate.svg', plate());
fs.writeFileSync(OUT + 'frame.svg', frame('#6f2219', '#e9dfc9', '#b98a3c'));
fs.writeFileSync(OUT + 'initial.svg', initial());

// The outline of each thing you can open, used as a mask so it can light up
// on its own, and its place in the picture in percent.
const spots = {};
await Promise.all(Object.keys(PLACES).map(async (id) => {
  const { x, y, k, box: [bx, by, bw, bh] } = PLACES[id];
  const [X, Y, BW, BH] = [x + bx * k, y + by * k, bw * k, bh * k].map(Math.round);
  const infront = { fountain: ['easel', 'samovar'], samovar: ['book'] }[id] || [];
  const shape = await sharp(Buffer.from(svg(2400, 1500, `<g filter="url(#hand)">${thing(id)}</g>`))).composite(infront.map((o) => ({ input: Buffer.from(svg(2400, 1500, `<g filter="url(#hand)">${thing(o)}</g>`)), blend: 'dest-out' }))).png().toBuffer();
  await sharp(shape).extract({ left: X, top: Y, width: BW, height: BH }).webp({ quality: 60, alphaQuality: 80 }).toFile(OUT + 'spot-' + id + '.webp');
  const pc = (v, of) => Math.round((v / of) * 1e4) / 100;
  spots[id] = { x: pc(X, 2400), y: pc(Y, 1500), w: pc(BW, 2400), h: pc(BH, 1500), bx: pc(X, 2400 - BW), by: pc(Y, 1500 - BH) };
}));
fs.writeFileSync('src/_data/spots.json', JSON.stringify(Object.fromEntries(Object.keys(PLACES).map((id) => [id, spots[id]])), null, 2) + '\n');
