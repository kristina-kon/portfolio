import { INK, rng, n, path, circ, cloud, fir, plant, flowers, leaf, g, firebird } from './lib.mjs';

const TONES = {
  coral: ['#d9654a', '#e99a7e', '#dda23a'],
  red: ['#ae3529', '#cf5f48', '#dda23a'],
  peach: ['#eab48c', '#f4d3ae', '#ae3529'],
  pink: ['#d88d98', '#eebfbe', '#dda23a'],
  lilac: ['#9180c2', '#bfb0e0', '#e6b455'],
  gold: ['#d69732', '#edc273', '#ae3529'],
  blue: ['#3a589c', '#8096ca', '#f1dcb0'],
  cream: ['#f1dfbe', '#e4c594', '#d69732'],
};
const TYPES = ['aster', 'ranunculus', 'rosette', 'fan', 'tulip', 'thistle', 'umbel', 'bells'];

function birch(x, y0, y1, w, rnd) {
  const lean = (rnd() - 0.5) * 50;
  let s = path(`M${n(x - w / 2)} ${y1}Q${n(x - w * 0.4 + lean)} ${(y0 + y1) / 2} ${n(x - w * 0.36)} ${y0}L${n(x + w * 0.36)} ${y0}Q${n(x + w * 0.45 + lean)} ${(y0 + y1) / 2} ${n(x + w / 2)} ${y1}Z`, '#e9e2ee', 3);
  for (let y = y0 + 20; y < y1; y += 26 + rnd() * 38) {
    const t = (y - y0) / (y1 - y0), cx = x + lean * 2 * t * (1 - t), left = rnd() > 0.5, L = w * (0.2 + rnd() * 0.4);
    const x0 = left ? cx - w * 0.4 : cx + w * 0.4;
    s += path(`M${n(x0)} ${n(y - 5)}Q${n(x0 + (left ? L : -L))} ${n(y)} ${n(x0)} ${n(y + 6)}Z`, INK, 1.5);
  }
  return s;
}

function branch(pts, w, rnd, { apples = 0, leafA = '#3f7d56', leafB = '#79a85a' } = {}) {
  const [a, b, c] = pts;
  const at = (t) => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1]];
  const d = `M${a}Q${b} ${c}`;
  let back = '', front = '';
  for (let t = 0.04; t <= 1; t += 0.045) {
    const [x, y] = at(t), up = rnd() > 0.5;
    back += g(x, y, (up ? -60 : 70) + (rnd() - 0.5) * 80, 1, leaf(62 + rnd() * 34, 17, leafA, leafB));
  }
  for (let i = 0; i < apples; i++) {
    const [x, y] = at((i + 0.6) / apples);
    front += path(`M${n(x)} ${n(y)}q6 18 0 34`, 'none', 3) + circ(x, y + 60, 27, '#f0ab33', 2.8) +
      path(`M${n(x - 15)} ${n(y + 54)}q3 -11 13 -13`, 'none', 3, '#ffe2a0') + path(`M${n(x - 6)} ${n(y + 36)}q6 5 12 0`, 'none', 2);
  }
  return back + path(d, 'none', w + 5) + path(d, 'none', w, '#6d4a5e') + front;
}

function row(rnd, W, base, count, hMin, hMax, rMin, rMax, greens, tones, opts = {}) {
  let s = '';
  const order = [...Array(count).keys()].sort(() => rnd() - 0.5);
  for (const i of order) {
    const x = ((i + 0.5) / count) * (W + 160) - 80 + (rnd() - 0.5) * (W / count) * 0.7;
    const edge = opts.valley ? 1 + opts.valley * Math.abs((x / W) * 2 - 1) ** 2 : 1;
    s += plant({ x, y: base, h: (hMin + rnd() * (hMax - hMin)) * edge, lean: (rnd() - 0.5) * 110, r: rMin + rnd() ** 1.8 * (rMax - rMin),
      type: TYPES[(i * 3 + Math.floor(rnd() * 3)) % TYPES.length], tones: TONES[tones[Math.floor(rnd() * tones.length)]],
      green: greens[Math.floor(rnd() * greens.length)], rnd, sw: opts.sw ?? 6, leafy: opts.leafy ?? 1 });
  }
  return s;
}

const DARK = [['#1b4d47', '#28635a'], ['#1f4a4d', '#2f6a66'], ['#1a4440', '#255a4f']];
const MID = [['#2c6350', '#4f8355'], ['#3a6b45', '#728f4b'], ['#23584f', '#437d68']];
const LIT = [['#47794a', '#93a755'], ['#2c6f59', '#659a78'], ['#66803f', '#a9b25d']];

// Arching foliage that closes the ground between stems.
function brush(rnd, W, y, len, tones, k, valley = 0) {
  let s = `<rect x="-10" y="${y - len * 0.3}" width="${W + 20}" height="900" fill="${tones[0][0]}"/>`;
  for (let i = 0; i < k; i++) {
    const x = rnd() * (W + 100) - 50, edge = 1 + valley * Math.abs((x / W) * 2 - 1) ** 2;
    const [a, b] = tones[Math.floor(rnd() * tones.length)], L = len * (0.6 + rnd() * 0.7) * edge;
    s += g(x, y + rnd() * len * 0.5, -90 + (rnd() - 0.5) * 110, 1, leaf(n(L), L * 0.17, a, b, 2));
  }
  return s;
}
// Small blossoms scattered through the brush.
function sprinkle(rnd, W, y0, y1, k, r, tones) {
  let s = '';
  for (let i = 0; i < k; i++) s += g(rnd() * W, y0 + rnd() * (y1 - y0), rnd() * 90, 1, flowers[rnd() > 0.5 ? 'rosette' : 'aster'](r * (0.7 + rnd() * 0.6), TONES[tones[i % tones.length]]));
  return s;
}

function sky(rnd, W, H, hor, moonX, moonY, moonR) {
  let s = `<rect width="${W}" height="${H}" fill="#1b3f63"/>`;
  const bands = [['#1b3f63', 0], ['#22506f', 0.3], ['#31687a', 0.52], ['#5c8a86', 0.7], ['#a9ac8f', 0.85], ['#e9b98d', 0.95]];
  for (const [c, t] of bands.slice(1)) {
    let d = `M-10 ${hor + 60}V${n(hor * t)}`;
    for (let x = 0; x <= W; x += W / 5) d += `q${n(W / 20)} ${n(-14 - rnd() * 14)} ${n(W / 10)} 0t${n(W / 10)} 0`;
    s += path(d + `V${hor + 60}Z`, c, 1.6);
  }
  for (let i = 0; i < 34; i++) { const x = rnd() * W, y = rnd() * hor * 0.5, r = 3 + rnd() * 5; s += `<path d="M${n(x)} ${n(y - r)}L${n(x + r * 0.25)} ${n(y - r * 0.25)}L${n(x + r)} ${n(y)}L${n(x + r * 0.25)} ${n(y + r * 0.25)}L${n(x)} ${n(y + r)}L${n(x - r * 0.25)} ${n(y + r * 0.25)}L${n(x - r)} ${n(y)}L${n(x - r * 0.25)} ${n(y - r * 0.25)}Z" fill="#fbe3b0"/>`; }
  s += circ(moonX, moonY, moonR * 1.28, '#2b5f78', 1.6) + circ(moonX, moonY, moonR, '#fbd9a6', 3);
  s += path(`M${moonX - moonR * 0.5} ${moonY - moonR * 0.3}q20 -14 44 0M${moonX - moonR * 0.1} ${moonY + moonR * 0.35}q26 14 50 -4M${moonX + moonR * 0.2} ${moonY - moonR * 0.5}q16 6 18 22`, 'none', 2, '#e0a878');
  return s;
}

function land(rnd, W, H, hor) {
  let s = path(`M-10 ${hor + 10}Q${W * 0.18} ${hor - 70} ${W * 0.4} ${hor}T${W * 0.75} ${hor - 26}T${W + 10} ${hor - 40}V${H}H-10Z`, '#4d7f83', 2.4);
  for (let x = -20; x < W + 40; x += 24 + rnd() * 20) s += fir(x, hor + 26 + rnd() * 8, 60 + rnd() * 80 + 60 * Math.abs((x / W) * 2 - 1), rnd() > 0.5 ? '#235a5e' : '#1f4c57');
  s += path(`M-10 ${hor + 18}H${W + 10}V${H}H-10Z`, '#8fb6bd', 2.4);
  for (let i = 0; i < 40; i++) { const y = hor + 30 + rnd() * 130, x = rnd() * W; s += path(`M${n(x)} ${n(y)}h${n(40 + rnd() * 150)}`, 'none', 2.4, rnd() > 0.4 ? '#cfe0da' : '#4d7f83'); }
  s += path(`M${W * 0.27} ${hor + 34}h120M${W * 0.255} ${hor + 52}h170M${W * 0.28} ${hor + 72}h90M${W * 0.262} ${hor + 94}h140`, 'none', 6, '#fbd9a6');
  return s;
}

export function wide() {
  const W = 2400, H = 1500, hor = 760, rnd = rng(19);
  const all = ['coral', 'pink', 'lilac', 'cream', 'red', 'blue', 'gold', 'peach'];
  let s = sky(rnd, W, H, hor, 690, 300, 128);
  s += cloud(640, 400, 640, rnd, '#d9aea2', '#f0cfbd') + cloud(1290, 170, 700, rnd, '#6d8c9c', '#a3bac0') + cloud(1500, 590, 620, rnd, '#cf9287', '#ecbda9') + cloud(200, 190, 480, rnd, '#6d8c9c', '#a3bac0') + cloud(1010, 520, 460, rnd, '#a99bb8', '#d3c6da');
  s += land(rnd, W, H, hor);
  s += brush(rnd, W, hor + 190, 110, DARK, 170, 0.9);
  s += row(rnd, W, hor + 330, 34, 170, 300, 24, 46, DARK, ['lilac', 'blue', 'pink', 'coral'], { valley: 0.6 });
  s += birch(150, -10, H, 92, rnd) + birch(345, -10, H - 200, 58, rnd) + birch(2300, -10, H, 104, rnd);
  s += branch([[-20, 60], [260, 40], [620, 170]], 16, rnd) + branch([[-20, 330], [90, 300], [270, 380]], 11, rnd);
  s += branch([[2440, 40], [2160, 60], [1960, 200]], 16, rnd, { apples: 2 });
  s += branch([[2440, 600], [2080, 680], [1640, 480]], 24, rnd, { apples: 3 });
  s += g(1870, 410, 0, 1.08, firebird());
  s += brush(rnd, W, hor + 380, 150, MID, 150, 0.8);
  s += sprinkle(rnd, W, hor + 270, hor + 420, 26, 17, ['cream', 'pink', 'blue', 'gold']);
  s += row(rnd, W, hor + 570, 30, 230, 420, 34, 78, MID, ['coral', 'red', 'peach', 'pink', 'lilac', 'gold'], { valley: 0.6, sw: 8 });
  s += brush(rnd, W, hor + 620, 210, LIT, 120, 0.3);
  s += sprinkle(rnd, W, hor + 480, hor + 650, 26, 24, ['cream', 'lilac', 'coral', 'blue']);
  s += row(rnd, W, H + 60, 24, 190, 420, 50, 112, LIT, all, { valley: 0.25, sw: 10 });
  return svg(W, H, s);
}

export function tall() {
  const W = 1500, H = 2100, hor = 700, rnd = rng(78);
  const all = ['coral', 'pink', 'lilac', 'cream', 'red', 'blue', 'gold', 'peach'];
  let s = sky(rnd, W, H, hor, 430, 330, 120);
  s += cloud(420, 430, 540, rnd, '#d9aea2', '#f0cfbd') + cloud(1040, 230, 620, rnd, '#6d8c9c', '#a3bac0') + cloud(930, 540, 500, rnd, '#cf9287', '#ecbda9');
  s += land(rnd, W, H, hor) + brush(rnd, W, hor + 190, 110, DARK, 110, 0.7);
  s += row(rnd, W, hor + 380, 24, 200, 370, 24, 50, DARK, ['lilac', 'blue', 'pink', 'coral'], { valley: 0.5 });
  s += birch(1370, -10, H - 100, 96, rnd) + birch(110, -10, H - 400, 70, rnd);
  s += branch([[1540, 70], [1200, 40], [860, 190]], 18, rnd, { apples: 3 }) + branch([[-30, 150], [160, 90], [420, 180]], 14, rnd);
  s += brush(rnd, W, hor + 440, 150, MID, 100, 0.5) + sprinkle(rnd, W, hor + 340, hor + 520, 18, 18, ['cream', 'pink', 'blue', 'gold']);
  s += row(rnd, W, hor + 740, 20, 280, 480, 36, 82, MID, all, { valley: 0.4, sw: 8 });
  s += brush(rnd, W, hor + 800, 200, MID, 100, 0.2) + sprinkle(rnd, W, hor + 700, hor + 860, 18, 24, ['cream', 'lilac', 'coral', 'gold']);
  s += row(rnd, W, hor + 1130, 17, 280, 480, 44, 100, LIT, all, { sw: 10 });
  s += brush(rnd, W, hor + 1180, 230, LIT, 90, 0) + sprinkle(rnd, W, hor + 1060, hor + 1240, 18, 26, ['cream', 'lilac', 'blue', 'peach']);
  s += row(rnd, W, H + 60, 16, 170, 420, 54, 118, LIT, all, { sw: 11 });
  return svg(W, H, s);
}

// Dusk light and paper grain, laid over the flat colour.
export async function print(sharp, svgText, W, H, light) {
  const shade = svg(W, H, `<defs><linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9b6dd"/><stop offset=".45" stop-color="#fff"/><stop offset=".72" stop-color="#efe6e0"/><stop offset="1" stop-color="#8d86ad"/></linearGradient><radialGradient id="r" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#8b86b4"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#v)"/><rect width="100%" height="100%" fill="url(#r)" style="mix-blend-mode:multiply"/>`);
  const glow = svg(W, H, `<defs>${light.map(([x, y, r, c, o], i) => `<radialGradient id="g${i}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}</defs>${light.map((_, i) => `<rect width="100%" height="100%" fill="url(#g${i})"/>`).join('')}`);
  const rnd = rng(5), px = Buffer.alloc(W * H * 4);
  for (let i = 0; i < px.length; i += 4) { const v = 128 + (rnd() + rnd() - 1) * 62; px[i] = px[i + 1] = px[i + 2] = v; px[i + 3] = 255; }
  const grain = await sharp(px, { raw: { width: W, height: H, channels: 4 } }).blur(0.6).png().toBuffer();
  return sharp(Buffer.from(svgText)).resize(W, H).composite([
    { input: Buffer.from(shade), blend: 'multiply' }, { input: Buffer.from(glow), blend: 'screen' }, { input: grain, blend: 'soft-light' }]);
}

const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
export { TONES, MID, LIT, svg };
