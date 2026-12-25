// Draws the doors, key, roundels, frames and case art into src/assets/art. Run: npm run draw
import fs from 'node:fs';
import sharp from 'sharp';
import { print } from './print.mjs';
import { door, DOOR, hinge, plate } from './door.mjs';
import { mainSvg } from './keys.mjs';
import { roundels, roundel } from './roundels.mjs';
import { objects, frame, initial } from './objects.mjs';

const OUT = 'src/assets/art/', INC = 'src/_includes/art/';
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(INC, { recursive: true });

// The garden has its own script, garden.mjs. Two separate parts, so they can be drawn at the same time.
const part = process.argv[2] || 'all', want = (p) => part === 'all' || part === p;
if (want('door')) await (await print(sharp, door(), ...DOOR, [[900, 196, 620, '#e8d8a0', 0.2]])).webp({ quality: 78 }).toFile(OUT + 'door.webp');
if (want('rest')) {
// Yuma still uses its drawing; the others were replaced by photos and are kept in archive/.
fs.writeFileSync(OUT + 'yuma.svg', objects.yuma());
for (const k of Object.keys(roundels)) await sharp(Buffer.from(roundel(k)), { density: 80 }).resize(560).webp({ quality: 86, alphaQuality: 90 }).toFile(OUT + `roundel-${k}.webp`);
// The key, flat. site.js puts the solid one (scripts/keys3d.js) in its place.
fs.writeFileSync(INC + 'key-main.svg', mainSvg());
fs.writeFileSync(INC + 'key-close.svg', mainSvg(true));
fs.writeFileSync(OUT + 'hinge.svg', hinge());
fs.writeFileSync(OUT + 'plate.svg', plate());
fs.writeFileSync(OUT + 'frame.svg', frame('#6f2219', '#e9dfc9', '#b98a3c'));
fs.writeFileSync(OUT + 'initial.svg', initial());
}
