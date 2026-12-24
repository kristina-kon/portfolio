// Redraws every illustration into src/assets/art. Run: npm run draw
import fs from 'node:fs';
import sharp from 'sharp';
import { wide, tall, print } from './garden.mjs';
import { keys, keySvg, objects, seabed, jungle, frame, initial } from './objects.mjs';

const OUT = 'src/assets/art/', INC = 'src/_includes/art/';
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(INC, { recursive: true });

const w = await print(sharp, wide(), 2400, 1500, [[690, 300, 620, '#f6c58a', 0.38], [1900, 480, 640, '#e88a4a', 0.28]]);
await w.webp({ quality: 80 }).toFile(OUT + 'garden.webp');
const t = await print(sharp, tall(), 1500, 2100, [[430, 330, 560, '#f6c58a', 0.38]]);
await t.webp({ quality: 80 }).toFile(OUT + 'garden-tall.webp');

// The openings from the case study sketch: 100px tiles on a 1440 x 800 hero.
export const CLOSED = [[0,0],[1,0],[2,0],[12,0],[13,0],[14,0],[0,1],[2,1],[3,1],[12,1],[3,2],[0,4],[1,4],[4,4],[0,5],[4,5],[0,6],[5,6],[11,6],[12,6],[12,7],[13,7],[14,7]];
for (const [name, [text, W, H]] of [['cambrian', seabed()], ['aeneis', jungle()]]) {
  const img = await (await print(sharp, text, W * 2, H * 2, [])).png().toBuffer();
  const holes = CLOSED.map(([c, r]) => `<rect x="${c * 200}" y="${r * 200}" width="200" height="200"/>`).join('');
  await sharp(img).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W * 2}" height="${H * 2}">${holes}</svg>`), blend: 'dest-out' }])
    .webp({ quality: 78 }).toFile(OUT + name + '-hero.webp');
}

for (const k of Object.keys(objects)) fs.writeFileSync(OUT + k + '.svg', objects[k]());
for (const k of Object.keys(keys)) fs.writeFileSync(INC + 'key-' + k + '.svg', keySvg(k));
fs.writeFileSync(OUT + 'frame-red.svg', frame('#c23327', '#f7ead2', '#f0b84a'));
fs.writeFileSync(OUT + 'frame-green.svg', frame('#17453f', '#ecd9a8', '#e0654a'));
fs.writeFileSync(OUT + 'initial.svg', initial());
console.log(fs.readdirSync(OUT).map((f) => `${f} ${Math.round(fs.statSync(OUT + f).size / 1024)}kB`).join('\n'));
