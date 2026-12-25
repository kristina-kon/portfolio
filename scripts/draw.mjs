// Draws the doors, keys, frames and case art into src/assets/art. Run: npm run draw
import fs from 'node:fs';
import sharp from 'sharp';
import { print } from './print.mjs';
import { door, DOOR, rail, hinge, plate } from './door.mjs';
import { heads, keySvg, mainSvg } from './keys.mjs';
import { objects, seabed, frame, initial } from './objects.mjs';

const OUT = 'src/assets/art/', INC = 'src/_includes/art/';
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(INC, { recursive: true });

// The garden has its own script, garden.mjs. Two separate parts, so they can be drawn at the same time.
const part = process.argv[2] || 'all', want = (p) => part === 'all' || part === p;
if (want('door')) await (await print(sharp, door(), ...DOOR, [[450, 480, 520, '#e8c890', 0.16]])).webp({ quality: 78 }).toFile(OUT + 'door.webp');
if (want('rest')) {
const [sea, W, H] = seabed();
await (await print(sharp, sea, W, H, [[800, 480, 520, '#d08a3c', 0.18]])).webp({ quality: 80 }).toFile(OUT + 'cambrian-hero.webp');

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
}
