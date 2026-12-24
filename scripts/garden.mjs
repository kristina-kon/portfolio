import { INK, rng, n, path, circ, cloud, fir, plant, flowers, leaf, fern, church, izba, g, firebird } from './lib.mjs';

// A small, dark palette, close to khokhloma lacquer: brick, ochre and bone on
// near-black, with two cold tones to keep it night.
export const TONES = {
  brick: ['#8f3022', '#ab4c36', '#c08a3a'],
  ochre: ['#a97a2c', '#caa054', '#5f241b'],
  bone: ['#c4b592', '#9b8965', '#8f3022'],
  rose: ['#8a5550', '#b08274', '#c08a3a'],
  mauve: ['#5d5069', '#857590', '#c08a3a'],
  slate: ['#3d4e68', '#687b92', '#c4b592'],
};

const DARK = [['#131f1f', '#1b2b29'], ['#16221f', '#22332c'], ['#111b1d', '#192829']];
const MID = [['#1c2b24', '#2c3f30'], ['#25301f', '#3a452c'], ['#18282a', '#263b3a']];
const NEAR = [['#26352a', '#3d4d35'], ['#333a22', '#525633'], ['#1e3230', '#31493f']];

function birch(x, y0, y1, w, rnd) {
  const lean = (rnd() - 0.5) * 50;
  let s = path(`M${n(x - w / 2)} ${y1}Q${n(x - w * 0.4 + lean)} ${(y0 + y1) / 2} ${n(x - w * 0.36)} ${y0}L${n(x + w * 0.36)} ${y0}Q${n(x + w * 0.45 + lean)} ${(y0 + y1) / 2} ${n(x + w / 2)} ${y1}Z`, '#a8a394', 3);
  s += path(`M${n(x + w * 0.1)} ${y1}Q${n(x + w * 0.1 + lean)} ${(y0 + y1) / 2} ${n(x + w * 0.06)} ${y0}L${n(x + w * 0.36)} ${y0}Q${n(x + w * 0.45 + lean)} ${(y0 + y1) / 2} ${n(x + w / 2)} ${y1}Z`, '#77766f', 0, 'none');
  for (let y = y0 + 20; y < y1; y += 22 + rnd() * 34) {
    const t = (y - y0) / (y1 - y0), cx = x + lean * 2 * t * (1 - t), left = rnd() > 0.5, L = w * (0.2 + rnd() * 0.5);
    const x0 = left ? cx - w * 0.4 : cx + w * 0.4;
    s += path(`M${n(x0)} ${n(y - 6)}Q${n(x0 + (left ? L : -L))} ${n(y)} ${n(x0)} ${n(y + 7)}Z`, INK, 1.5);
  }
  return s;
}

// Rowan: feathered leaves and hanging berries.
function rowanBranch([a, b, c], w, rnd, clusters) {
  const at = (t) => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1]];
  const d = `M${a}Q${b} ${c}`;
  let back = '', front = '';
  for (let t = 0.12; t <= 1.01; t += 0.12) {
    const [x, y] = at(t);
    back += g(x, y, 60 + (rnd() - 0.5) * 70, 1, fern(120 + rnd() * 40, '#28382a', '#4a4f2e')) + g(x, y, -50 + (rnd() - 0.5) * 60, 1, fern(100 + rnd() * 30, '#22322c', '#3a452c'));
  }
  for (let i = 0; i < clusters; i++) { const [x, y] = at((i + 0.7) / clusters); front += g(x, y + 44, 180, 1, flowers.rowan(40 + rnd() * 10, ['#8f3022', '#b5512f'])); }
  return back + path(d, 'none', w + 5) + path(d, 'none', w, '#3a2d2e') + front;
}

function row(rnd, W, base, count, hMin, hMax, rMin, rMax, greens, tones, types, valley, sw = 6) {
  let s = '';
  const order = [...Array(count).keys()].sort(() => rnd() - 0.5);
  for (const i of order) {
    const x = ((i + 0.5) / count) * (W + 160) - 80 + (rnd() - 0.5) * (W / count);
    const edge = 1 + valley * Math.abs((x / W) * 2 - 1) ** 2;
    s += plant({ x, y: base, h: (hMin + rnd() * (hMax - hMin)) * edge, lean: (rnd() - 0.5) * 120, r: rMin + rnd() ** 1.6 * (rMax - rMin),
      type: types[Math.floor(rnd() * types.length)], tones: TONES[tones[Math.floor(rnd() * tones.length)]],
      green: greens[Math.floor(rnd() * greens.length)], rnd, sw });
  }
  return s;
}

// Foliage and ferns that close the ground between stems.
function brush(rnd, W, y, len, tones, k, valley = 0) {
  let s = `<rect x="-10" y="${y - len * 0.3}" width="${W + 20}" height="900" fill="${tones[0][0]}"/>`;
  for (let i = 0; i < k; i++) {
    const x = rnd() * (W + 100) - 50, edge = 1 + valley * Math.abs((x / W) * 2 - 1) ** 2;
    const [a, b] = tones[Math.floor(rnd() * tones.length)], L = len * (0.6 + rnd() * 0.7) * edge;
    const ang = -90 + (rnd() - 0.5) * 110;
    const left = ang < -90;
    s += i % 3 ? g(x, y + rnd() * len * 0.5, ang, 1, leaf(n(L), L * 0.15, a, b, 2))
      : `<g transform="translate(${n(x)} ${n(y + rnd() * len * 0.4)}) rotate(${n(ang)})${left ? ' scale(1 -1)' : ''}">${fern(L * 1.25, a, b)}</g>`;
  }
  return s;
}

function sky(rnd, W, hor, mx, my, mr) {
  let s = `<rect width="${W}" height="${hor + 60}" fill="#0f141d"/>`;
  for (const [c, t] of [['#141c27', 0.22], ['#1b2631', 0.42], ['#27333a', 0.6], ['#3c4241', 0.75], ['#5d5243', 0.87], ['#8b6240', 0.955]]) {
    let d = `M-10 ${hor + 60}V${n(hor * t)}`;
    for (let x = 0; x <= W; x += W / 5) d += `q${n(W / 20)} ${n(-14 - rnd() * 14)} ${n(W / 10)} 0t${n(W / 10)} 0`;
    s += path(d + `V${hor + 60}Z`, c, 1.4);
  }
  for (let i = 0; i < 26; i++) s += `<circle cx="${n(rnd() * W)}" cy="${n(rnd() * hor * 0.45)}" r="${n(1 + rnd() * 1.8)}" fill="#b9ab8a"/>`;
  return s + circ(mx, my, mr * 1.22, '#232f38', 1.4) + circ(mx, my, mr, '#cdb98e', 2.6);
}

export function night() {
  const W = 2400, H = 1500, hor = 780, rnd = rng(23);
  let s = sky(rnd, W, hor, 1010, 330, 150);
  s += cloud(1190, 420, 760, rnd, '#2b343b', '#4f585b') + cloud(520, 210, 700, rnd, '#202a33', '#3e4a52') + cloud(1720, 210, 620, rnd, '#202a33', '#3e4a52') + cloud(640, 590, 620, rnd, '#4e453e', '#76675a') + cloud(1760, 610, 560, rnd, '#5c483b', '#87694f');
  // far bank
  s += path(`M-10 ${hor - 20}Q${W * 0.2} ${hor - 90} ${W * 0.42} ${hor - 26}T${W * 0.78} ${hor - 40}T${W + 10} ${hor - 70}V${H}H-10Z`, '#1d2a2e', 2.2);
  for (let x = -20; x < W + 40; x += 22 + rnd() * 22) { const e = Math.abs((x / W) * 2 - 1); if (Math.abs(x - 1010) > 210 && Math.abs(x - 1370) > 90) s += fir(x, hor + 14 + rnd() * 8, 70 + rnd() * 70 + 130 * e, rnd() > 0.5 ? '#16211f' : '#121b1d'); }
  s += izba(1370, hor + 14, 0.92) + izba(690, hor + 14, 0.78) + church(1010, hor + 16, 0.98);
  for (const [x, h] of [[790, 120], [1220, 150], [1262, 104], [1478, 130]]) s += fir(x, hor + 18, h, '#16211f');
  // river, with the lit windows lying in it
  s += path(`M-10 ${hor + 14}H${W + 10}V${H}H-10Z`, '#26343c', 2.2);
  for (let i = 0; i < 46; i++) { const y = hor + 26 + rnd() * 150, x = rnd() * W; s += path(`M${n(x)} ${n(y)}h${n(50 + rnd() * 190)}`, 'none', 2, rnd() > 0.5 ? '#3d4e55' : '#182229'); }
  for (const [x, w, c, k] of [[1010, 130, '#cdb98e', 9], [1010, 40, '#d99a48', 6], [1370, 80, '#c98a42', 5], [690, 66, '#c98a42', 5], [890, 26, '#c98a42', 4], [1126, 26, '#c98a42', 4]])
    for (let i = 0; i < k; i++) { const ww = w * (0.35 + rnd() * 0.75); s += path(`M${n(x - ww / 2 + (rnd() - 0.5) * 20)} ${n(hor + 28 + i * 15 + rnd() * 5)}h${n(ww)}`, 'none', 3.4, c); }

  // near bank
  s += brush(rnd, W, hor + 200, 120, DARK, 170, 1.1);
  s += row(rnd, W, hor + 350, 18, 190, 300, 20, 34, DARK, ['slate', 'mauve', 'rose', 'bone'], ['thistle', 'umbel', 'aster'], 0.7);
  for (const [x, h] of [[-10, 980], [250, 760], [2130, 720], [2420, 1040]]) s += fir(x, hor + 420, h, '#0f1817');
  s += birch(128, -10, H, 88, rnd) + birch(372, -10, H - 260, 50, rnd) + birch(2290, -10, H, 100, rnd);
  s += rowanBranch([[-30, 40], [260, 20], [640, 190]], 15, rnd, 4) + rowanBranch([[2440, 30], [2200, 30], [1900, 150]], 15, rnd, 3);
  const bough = 'M2440 640Q2080 700 1640 520';
  s += path(bough, 'none', 29) + path(bough, 'none', 23, '#3a2d2e') + g(1700, 540, 150, 1, fern(130, '#28382a', '#4a4f2e')) + g(1760, 560, 60, 1, fern(120, '#22322c', '#3a452c'));
  s += g(1850, 452, 0, 1.02, firebird());
  s += brush(rnd, W, hor + 390, 160, MID, 150, 0.9);
  s += row(rnd, W, hor + 580, 15, 230, 420, 30, 62, MID, ['brick', 'ochre', 'bone', 'mauve', 'rose'], ['thistle', 'umbel', 'fan', 'rowan', 'aster'], 0.7, 7);
  s += brush(rnd, W, hor + 620, 230, NEAR, 120, 0.4);
  s += row(rnd, W, H + 60, 12, 220, 440, 46, 88, NEAR, ['brick', 'bone', 'ochre', 'brick', 'slate', 'rose'], ['thistle', 'fan', 'rowan', 'aster', 'umbel'], 0.4, 9);
  s += brush(rnd, W, H + 70, 220, NEAR, 60, 0.3).replace(/<rect[^>]*>/, '');
  return svg(W, H, s);
}

// Night light and paper grain, laid over the flat colour.
export async function print(sharp, svgText, W, H, light) {
  const shade = svg(W, H, `<defs><radialGradient id="r" cx=".46" cy=".46" r=".78"><stop offset=".3" stop-color="#fff"/><stop offset="1" stop-color="#6b6880"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#r)"/>`);
  const glow = svg(W, H, `<defs>${light.map(([x, y, r, c, o], i) => `<radialGradient id="g${i}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}</defs>${light.map((_, i) => `<rect width="100%" height="100%" fill="url(#g${i})"/>`).join('')}`);
  const rnd = rng(5), px = Buffer.alloc(W * H * 4);
  for (let i = 0; i < px.length; i += 4) { const v = 128 + (rnd() + rnd() - 1) * 74; px[i] = px[i + 1] = px[i + 2] = v; px[i + 3] = 255; }
  const grain = await sharp(px, { raw: { width: W, height: H, channels: 4 } }).blur(0.6).png().toBuffer();
  return sharp(Buffer.from(svgText)).resize(W, H).composite([
    { input: Buffer.from(shade), blend: 'multiply' }, { input: Buffer.from(glow), blend: 'screen' }, { input: grain, blend: 'soft-light' }]);
}

export const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
