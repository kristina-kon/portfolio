// The garden, from the drawings in drawings/garden: the complete picture, the
// same picture without the objects, and each object on its own.
// Writes the scene, each object exactly as it stands in it (so it can light up
// alone, behind the plants that grow in front of it), each object whole for the
// page it opens, and _data/spots.json. Run: npm run draw
import fs from 'node:fs';
import sharp from 'sharp';

const IN = 'drawings/garden/', OUT = 'src/assets/art/';
const W = 2688, H = 1532;
// Where each cut-out stands in the picture: left, top, scale; and what is nearer.
const PLACES = {
  bust: [357, 542, 1],
  wolf: [2062, 641, 1],
  fountain: [1050, 628, 0.466, ['easel', 'samovar']],
  easel: [789, 918, 1, [], 6],
  samovar: [1703, 964, 1, ['book'], 6],
  book: [1428, 1384, 0.475],
};
// The cut-outs were redrawn: they differ from the picture by up to this many pixels.
const REACH = 14;
// Those whose page shows the drawing; the bust and the easel open on photos.
const WHOLE = ['wolf', 'fountain', 'samovar', 'book'];

const pixels = (f) => sharp(IN + f).removeAlpha().raw().toBuffer();
const [full, bare] = await Promise.all([pixels('complete.jpeg'), pixels('background.jpeg')]);
const grey = (data, w = W, h = H) => sharp(data, { raw: { width: w, height: h, channels: 1 } });
const one = (img) => img.extractChannel(0).raw().toBuffer();

// Whatever differs between the two pictures belongs to an object.
const diff = Buffer.alloc(W * H);
for (let i = 0; i < W * H; i++) diff[i] = Math.min(255, 5 * Math.max(...[0, 1, 2].map((c) => Math.abs(full[i * 3 + c] - bare[i * 3 + c]))));
const soft = await one(grey(diff).blur(3));

// Specks are plants that shifted a little between the two pictures, not objects.
function tidy(m) {
  const seen = new Uint8Array(m.length);
  for (let i = 0; i < m.length; i++) {
    if (!m[i] || seen[i]) continue;
    const part = [i]; seen[i] = 1;
    for (let j = 0; j < part.length; j++) for (const q of [part[j] - 1, part[j] + 1, part[j] - W, part[j] + W]) if (m[q] && !seen[q]) { seen[q] = 1; part.push(q); }
    if (part.length < 700) for (const q of part) m[q] = 0;
  }
  return m;
}

const cover = {};
await Promise.all(Object.entries(PLACES).map(async ([id, [left, top, k, , reach = REACH]]) => {
  const { width, height } = await sharp(IN + id + '.webp').metadata();
  const w = Math.min(Math.round(width * k), W - left), h = Math.min(Math.round(height * k), H - top);
  const shape = await sharp(IN + id + '.webp').resize(Math.round(width * k), Math.round(height * k)).extract({ left: 0, top: 0, width: w, height: h }).extractChannel(3).toBuffer();
  const sheet = await one(sharp({ create: { width: W, height: H, channels: 3, background: '#000' } }).composite([{ input: shape, left, top }]));
  const near = await one(grey(sheet).blur(reach / 2));
  const m = Buffer.alloc(W * H);
  for (let i = 0; i < W * H; i++) if (near[i] > 8 && soft[i] > 70) m[i] = 255;
  cover[id] = tidy(m);
}));

const spots = {};
await Promise.all(Object.entries(PLACES).map(async ([id, [, , , front = []]]) => {
  const m = Buffer.from(cover[id]);
  for (const o of front) for (let i = 0; i < m.length; i++) if (cover[o][i]) m[i] = 0;
  const alpha = await one(grey(m).blur(1.2));
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (alpha[y * W + x] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const box = { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
  const cut = await sharp(full, { raw: { width: W, height: H, channels: 3 } }).joinChannel(alpha, { raw: { width: W, height: H, channels: 1 } }).png().toBuffer();
  await sharp(cut).extract(box).webp({ quality: 82 }).toFile(OUT + 'spot-' + id + '.webp');
  if (WHOLE.includes(id)) await sharp(IN + id + '.webp').resize({ width: 1400, height: 1200, fit: 'inside', withoutEnlargement: true }).webp({ quality: 86 }).toFile(OUT + 'thing-' + id + '.webp');
  const pc = (v, of) => Math.round((v / of) * 1e4) / 100;
  spots[id] = { x: pc(x0, W), y: pc(y0, H), w: pc(box.width, W), h: pc(box.height, H) };
}));

const scene = () => sharp(IN + 'complete.jpeg');
await Promise.all([
  scene().webp({ quality: 80 }).toFile(OUT + 'garden.webp'),
  scene().resize(1600).webp({ quality: 80 }).toFile(OUT + 'garden-1600.webp'),
]);
fs.writeFileSync('src/_data/spots.json', JSON.stringify(Object.fromEntries(Object.keys(PLACES).map((id) => [id, spots[id]])), null, 2) + '\n');
