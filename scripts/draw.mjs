// Redraws every illustration into src/assets/art. Run: npm run draw
import fs from 'node:fs';
import sharp from 'sharp';
import { night, print, thing, svg, finer, PLACES } from './garden.mjs';
import { pale, post, keyhole, TILE } from './climbers.mjs';
import { keys, keySvg, mainKey, objects, seabed, frame, initial } from './objects.mjs';

const OUT = 'src/assets/art/', INC = 'src/_includes/art/';
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(INC, { recursive: true });

const garden = await print(sharp, night(), 2400, 1500, [[1330, 262, 520, '#c9c7b6', 0.26], [1330, 1140, 330, '#d08a3c', 0.36], [1200, 760, 620, '#8fa3b0', 0.2], [610, 620, 330, '#a9b3b8', 0.14], [1770, 720, 330, '#a9b3b8', 0.12]]);
const [sea, W, H] = seabed();
await Promise.all([
  garden.webp({ quality: 78 }).toFile(OUT + 'garden.webp'),
  (await print(sharp, sea, W, H, [[800, 480, 520, '#d08a3c', 0.18]])).webp({ quality: 80 }).toFile(OUT + 'cambrian-hero.webp'),
]);

// Yuma still uses its drawing; the others were replaced by photos and are kept in archive/.
for (const k of Object.keys(objects)) fs.writeFileSync((k === 'yuma' ? OUT : 'archive/illustrations/') + k + '.svg', objects[k]());
// The divider of "what I offer" is a key: head and bit are drawn, the stem is as long as the text.
fs.writeFileSync(INC + 'key-head.svg', keySvg('works').replace(/viewBox="[^"]*"/, 'viewBox="0 0 160 207"'));
fs.writeFileSync(INC + 'key-bit.svg', keySvg('works').replace(/viewBox="[^"]*"/, 'viewBox="40 284 80 80"'));
for (const k of Object.keys(keys)) fs.writeFileSync(INC + 'key-' + k + '.svg', keySvg(k));
// The key to the garden, and the same key, simplified, as the cursor inside it.
fs.writeFileSync(INC + 'key-main.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 340" fill="currentColor" aria-hidden="true">${mainKey()}</svg>`);
for (const k of [1, 2]) {
  const shape = mainKey(true), at = `transform="translate(6 6) rotate(45) scale(.098) translate(-650 -170) rotate(180 650 170)"`;
  const body = `<g ${at} style="color:#15132e" fill="#15132e" stroke="#15132e" stroke-width="42" stroke-linejoin="round">${shape}</g><g ${at} style="color:#f3ead6" fill="#f3ead6">${shape}</g>`;
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${64 * k}" height="${64 * k}" viewBox="0 0 64 64">${body}</svg>`)).png().toFile(OUT + `cursor-key${k === 2 ? '@2x' : ''}.png`);
}
// Climbing plants, twice their size on screen.
const big = (text, w, h) => sharp(Buffer.from(text), { density: 144 }).resize(w, h).webp({ quality: 82 });
await Promise.all([
  big(pale(3), TILE.w * 2, TILE.h * 2).toFile(OUT + 'climber-near.webp'),
  big(pale(11, true), TILE.w * 2, TILE.h * 2).toFile(OUT + 'climber-far.webp'),
  big(post(), 600, 1800).toFile(OUT + 'climber-post.webp'),
]);
fs.writeFileSync(OUT + 'keyhole.svg', keyhole());
fs.writeFileSync(OUT + 'frame.svg', frame('#6f2219', '#e9dfc9', '#b98a3c'));
fs.writeFileSync(OUT + 'initial.svg', initial());

// The outline of each thing you can open, used as a mask so it can light up
// on its own, and its place in the picture in percent.
const spots = {};
for (const id of Object.keys(PLACES)) {
  const { x, y, k, box: [bx, by, bw, bh] } = PLACES[id];
  const [X, Y, BW, BH] = [x + bx * k, y + by * k, bw * k, bh * k].map(Math.round);
  const infront = { fountain: ['easel', 'samovar', 'bust', 'wolf'] }[id] || [];
  const shape = await sharp(Buffer.from(svg(2400, 1500, thing(id)))).composite(infront.map((o) => ({ input: Buffer.from(svg(2400, 1500, thing(o))), blend: 'dest-out' }))).png().toBuffer();
  await sharp(shape).extract({ left: X, top: Y, width: BW, height: BH }).webp({ quality: 60, alphaQuality: 80 }).toFile(OUT + 'spot-' + id + '.webp');
  const pc = (v, of) => Math.round((v / of) * 1e4) / 100;
  spots[id] = { x: pc(X, 2400), y: pc(Y, 1500), w: pc(BW, 2400), h: pc(BH, 1500), bx: pc(X, 2400 - BW), by: pc(Y, 1500 - BH) };
}
fs.writeFileSync('src/_data/spots.json', JSON.stringify(spots, null, 2) + '\n');
