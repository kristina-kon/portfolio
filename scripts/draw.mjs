// Redraws every illustration into src/assets/art. Run: npm run draw
import fs from 'node:fs';
import sharp from 'sharp';
import { night, print } from './garden.mjs';
import { keys, keySvg, objects, seabed, frame, initial } from './objects.mjs';

const OUT = 'src/assets/art/', INC = 'src/_includes/art/';
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(INC, { recursive: true });

const garden = await print(sharp, night(), 2400, 1500, [[1010, 330, 520, '#cdb98e', 0.22], [1900, 520, 520, '#b5512f', 0.3], [1010, 760, 420, '#d08a3c', 0.16]]);
const [sea, W, H] = seabed();
await Promise.all([
  garden.webp({ quality: 78 }).toFile(OUT + 'garden.webp'),
  (await print(sharp, sea, W, H, [[800, 480, 520, '#d08a3c', 0.18]])).webp({ quality: 80 }).toFile(OUT + 'cambrian-hero.webp'),
]);

for (const k of Object.keys(objects)) fs.writeFileSync(OUT + k + '.svg', objects[k]());
for (const k of Object.keys(keys)) fs.writeFileSync(INC + 'key-' + k + '.svg', keySvg(k));
fs.writeFileSync(OUT + 'frame.svg', frame('#6f2219', '#e9dfc9', '#b98a3c'));
fs.writeFileSync(OUT + 'initial.svg', initial());
