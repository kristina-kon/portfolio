// Draws the doors, key, roundels and case art into src/assets/art. Run: npm run draw
import fs from 'node:fs';
import sharp from 'sharp';
import { hinge, plate } from './door.mjs';
import { heads, keySvg, mainSvg } from './keys.mjs';
import { roundels, roundel } from './roundels.mjs';
import { objects, initial } from './objects.mjs';

const OUT = 'src/assets/art/', INC = 'src/_includes/art/';
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(INC, { recursive: true });

// The garden has its own script, garden.mjs.
// Yuma still uses its drawing; the others were replaced by photos and are kept in archive/.
fs.writeFileSync(OUT + 'yuma.svg', objects.yuma());
for (const k of roundels) await (await roundel(sharp, k)).webp({ quality: 90, alphaQuality: 95 }).toFile(OUT + `roundel-${k}.webp`);
// Keys, flat. site.js puts the solid ones (scripts/keys3d.js) in their place.
for (const k of Object.keys(heads)) fs.writeFileSync(INC + 'key-' + k + '.svg', keySvg(k));
fs.writeFileSync(INC + 'key-main.svg', mainSvg());
fs.writeFileSync(INC + 'key-close.svg', mainSvg(true));
fs.writeFileSync(OUT + 'hinge.svg', hinge());
fs.writeFileSync(OUT + 'plate.svg', plate());
fs.writeFileSync(OUT + 'initial.svg', initial());
