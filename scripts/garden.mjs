import fs from 'node:fs';
import sharp from 'sharp';
import { INK, rng, n, path, circ, g } from './lib.mjs';
import { pick, mass, fir, spruce, trunk, patch, tuft, blot, smooth, star } from './forest.mjs';
import * as F from './flora.mjs';
import { VIEW } from './sculpt.mjs';
const { DYE, lerp } = F;

const MOSS = ['#3a4a30', '#5a673c'];

// Night in bands, with long torn clouds.
function sky(rnd, W, hor, [mx, my, mr]) {
  let s = `<rect width="${W}" height="${hor + 160}" fill="#16242f"/>`;
  for (const [c, t] of [['#1f303e', 0.3], ['#2c4350', 0.58], ['#46595c', 0.84]]) {
    let d = `M-10 ${hor + 160}V${n(hor * t)}`;
    for (let x = 0; x <= W; x += W / 6) d += `q${n(W / 24)} ${n(-10 - rnd() * 22)} ${n(W / 12)} 0t${n(W / 12)} 0`;
    s += path(d + `V${hor + 160}Z`, c, 1);
  }
  for (let i = 0; i < 30; i++) s += `<circle cx="${n(rnd() * W)}" cy="${n(rnd() * hor * 0.5)}" r="${n(1 + rnd() * 1.7)}" fill="#b9ab8a"/>`;
  s += circ(mx, my, mr, '#e6d6a4', 2.4) + path(`M${mx - mr * 0.5} ${my - mr * 0.3}q${mr * 0.3} ${-mr * 0.35} ${mr * 0.55} ${-mr * 0.05}t${mr * 0.5} ${mr * 0.35}q${-mr * 0.3} ${mr * 0.3} ${-mr * 0.6} ${mr * 0.1}t${-mr * 0.45} ${-mr * 0.4}Z`, '#d2bf8a', 0, 'none');
  for (const [x, y, w, f, l] of [[700, 210, 640, '#202e3a', '#4d5c62'], [1290, 372, 620, '#33434c', '#66706e'], [820, 470, 520, '#3d4a4f', '#6f746c'], [1700, 170, 560, '#1d2a36', '#45545c']]) {
    const list = []; let hi = '';
    for (let i = 0; i < 9; i++) { const L = w * (0.35 + rnd() * 0.6), a = x + (w - L) * rnd(), b = y + (i - 4) * 12, h = 8 + rnd() * 9, m = 0.3 + rnd() * 0.4; list.push(`<path d="M${n(a)} ${n(b)}Q${n(a + L * m * 0.6)} ${n(b - h * 1.7)} ${n(a + L * m)} ${n(b - h)}T${n(a + L)} ${n(b - 2)}Q${n(a + L * 0.7)} ${n(b + h)} ${n(a + L * 0.5)} ${n(b + h * 0.8)}T${n(a)} ${n(b)}Z"/>`); hi += `M${n(a + L * 0.2)} ${n(b)}Q${n(a + L * 0.45)} ${n(b - h * 0.5)} ${n(a + L * 0.75)} ${n(b)}`; }
    s += mass(list, f, 1.1) + path(hi, 'none', 1.2, l);
  }
  return s;
}

// The garden wall runs to a point behind the fountain, as the ground does.
const VP = [1290, 640], wallAt = (z, v) => [VP[0] - 1330 / z, VP[1] + (-560 + v * 1250) / z];
function gardenWall(rnd) {
  const Q = (z0, v0, z1, v1) => `M${wallAt(z0, v0).map(n)}L${wallAt(z1, v0).map(n)}L${wallAt(z1, v1).map(n)}L${wallAt(z0, v1).map(n)}Z`, Z0 = 0.96, Z1 = 2.3;
  let s = path(Q(Z0, 0, Z1, 1), '#23272b', 3);
  const rows = 17, dz = 0.085;
  for (let r = 0; r < rows; r++) for (let z = Z0 - (r % 2) * dz * 0.5; z < Z1;) {
    const L = dz * (0.75 + rnd() * 0.6), a = Math.max(Z0, z) + 0.004 * z, b = Math.min(Z1, z + L) - 0.004 * z, j = () => (rnd() - 0.5) * 0.012; z += L; if (b - a < 0.02) continue;
    const c = [[a, r + 0.07], [b, r + 0.07], [b, r + 0.93], [a, r + 0.93]].map(([p, q]) => wallAt(p + j(), q / rows + j() * 0.7).map(n));
    s += path(`M${c.join('L')}Z`, pick(rnd, ['#5d6466', '#666a68', '#565e62', '#6e6c66']), 1.5) + (rnd() > 0.72 ? path(`M${c.join('L')}Z`, 'url(#hatch)', 0, 'none') : '');
  }
  s += path(Q(Z0, -0.075, Z1, 0), '#6a6b65', 2.6) + path(Q(Z0, -0.02, Z1, 0), '#3f4344', 1.2);
  const [px, pf] = wallAt(Z1 - 0.02, 1), pt = wallAt(Z1, 0)[1] - 40;
  s += path(`M${n(px - 32)} ${n(pf + 6)}V${n(pt)}H${n(px + 32)}V${n(pf + 6)}Z`, '#5f615c', 2.8) + path(`M${n(px + 6)} ${n(pf + 6)}V${n(pt)}H${n(px + 32)}V${n(pf + 6)}Z`, '#3f4344', 0, 'none') + path(`M${n(px - 44)} ${n(pt)}h88v-17h-88Z`, '#77776e', 2.6) + circ(px, pt - 42, 25, '#77776e', 2.8) + path(`M${n(px + 5)} ${n(pt - 66)}A25 25 0 0 1 ${n(px + 5)} ${n(pt - 18)}Q${n(px + 20)} ${n(pt - 42)} ${n(px + 5)} ${n(pt - 66)}Z`, '#4b4f4e', 0, 'none');
  // ivy lies on the coping in a thick fringe and lets down long ragged tongues
  const fall = (z) => 0.13 + 0.2 * Math.max(0, Math.sin(z * 13 + 0.6)) + 0.26 * Math.max(0, Math.sin(z * 5.3 + 1.2)) ** 2 + (z > 2.05 ? 0.4 : 0) + (z < 1.1 ? 0.45 : 0);
  const lobes = [];
  for (let z = 0.95; z < 2.4; z += 0.075 * z) { const [x, y] = wallAt(z, -0.06), h = (fall(z) * 1250) / z; lobes.push([x, -y - h * 0.42, 0, 82 / z + 14, h * 0.62 + 26]); }
  s += F.crown(rnd, lobes, 0, { size: 25, kind: 'ivy' });
  return s;
}

const apple = (r) => circ(0, -r, r, '#d39a3c', 2) + path(`M${n(-r * 0.86)} ${n(-r * 0.6)}A${r} ${r} 0 0 0 ${n(r * 0.8)} ${n(-r * 0.4)}Q0 ${n(-r * 0.25)} ${n(-r * 0.86)} ${n(-r * 0.6)}Z`, '#a86f2c', 0, 'none') + path(`M0 ${n(-r * 1.8)}q1 -8 6 -12`, 'none', 2);

// Old apple tree: its fruit is gold, and it is counted every night.
function appleTree(rnd) {
  let s = path('M-128 10C-88 -4 -66 -40 -52 -110C-40 -190 -70 -250 -44 -330C-26 -396 -70 -470 -170 -530L-150 -560C-80 -536 -20 -480 4 -446C10 -510 50 -570 132 -620L154 -590C100 -546 58 -470 52 -390C40 -290 74 -220 64 -130C62 -66 96 -24 168 6C120 14 88 0 56 2C30 6 10 18 -20 8C-50 0 -86 18 -128 10Z', '#6a5a58', 3.6)
    + path('M24 4C44 -60 28 -130 32 -200C34 -280 20 -330 32 -400C44 -480 84 -546 142 -604L154 -590C100 -546 58 -470 52 -390C40 -290 74 -220 64 -130C62 -66 96 -24 168 6C120 14 88 0 56 2Z', '#4b4146', 0, 'none');
  let bark = ''; for (let i = 0; i < 90; i++) { const y = -10 - rnd() * 410, x = -36 + rnd() * 82; bark += `M${n(x)} ${n(y)}q${n((rnd() - 0.5) * 16)} ${n(-16)} ${n((rnd() - 0.5) * 12)} ${n(-24 - rnd() * 40)}`; }
  s += path(bark, 'none', 1.5) + path('M-14 -214C-32 -226 -30 -262 -8 -266C14 -262 16 -228 -14 -214Z', INK, 2) + path('M-26 -204C-46 -224 -42 -276 -8 -280C26 -276 28 -222 -8 -202', 'none', 1.6);
  for (const d of ['M-150 -545Q-250 -600 -330 -560', 'M-90 -520Q-180 -640 -270 -700', 'M132 -600Q240 -620 300 -560', 'M60 -520Q80 -690 180 -780', 'M0 -450Q-40 -640 -90 -790']) s += path(d, 'none', 17) + path(d, 'none', 11, '#6a5a58');
  s += F.crown(rnd, [[-60, 700, -60, 400, 190], [-280, 660, 0, 190, 130], [-90, 800, 40, 240, 150], [170, 740, 40, 220, 170], [-190, 750, 80, 150, 100], [30, 640, 90, 170, 90]], 0, { size: 30 });
  for (const [x, y] of [[-350, -590], [-226, -520], [-120, -640], [-300, -740], [20, -560], [70, -700], [210, -540], [-60, -820], [180, -800]]) s += path(`M${x} ${y - 32}q3 -14 -2 -26`, 'none', 2.4) + g(x, y, 0, 1, apple(18));
  return s;
}

// Flagstones bending away towards the fountain, half gone under the moss.
const wayX = (z) => 1040 + 255 * Math.min(1, (z - 0.95) / 1.05) ** 0.75, wayY = (z) => VP[1] + 850 / z;
function mossyPath(rnd) {
  const P = (u, z) => [wayX(z) + (u * 330) / z, wayY(z)];
  const edge = (m) => Array.from({ length: 16 }, (_, i) => { const z = lerp(0.95, 2.15, i / 15); return P(m * (1.06 + rnd() * 0.1), z).map(n).join(' '); });
  let s = path(`M${edge(-1).join('L')}L${edge(1).reverse().join('L')}Z`, '#46512f', 2.4);
  for (let r = 0, z = 0.95; z < 2.1; r++) {
    const deep = 0.085 + rnd() * 0.05, k = 3 + (r % 2); let u = -1 + rnd() * 0.12;
    for (let i = 0; i < k && u < 0.94; i++) {
      const w = (2 / k) * (0.72 + rnd() * 0.5), u1 = Math.min(1, u + w), J = () => (rnd() - 0.5) * 0.09, a = [[u + 0.05, z + 0.008], [(u + u1) / 2, z - 0.004], [u1 - 0.05, z + 0.01], [u1 - 0.03, z + deep * 0.5], [u1 - 0.07, z + deep], [(u + u1) / 2, z + deep * 1.05], [u + 0.07, z + deep * 0.98], [u + 0.03, z + deep * 0.5]].map(([p, q]) => P(p + J() * 0.6, q + J() * 0.1));
      if (rnd() > 0.1) s += path(smooth(a), pick(rnd, ['#7d8079', '#8a867a', '#747a78', '#938c7c']), 2) + (rnd() > 0.55 ? path(smooth(a), 'url(#hatch)', 0, 'none') : '');
      u = u1;
    }
    z += deep + 0.022;
  }
  // moss creeps in from the edges and lies in cushions on the stones
  for (const [count, tones, k] of [[240, ['#3f4d2e', '#4a5933', '#56633a'], 1], [130, ['#56643a', '#646f40', '#737a48'], 0.62]]) for (let i = 0; i < count; i++) {
    const z = 0.95 + rnd() ** 1.2 * 1.2, side = rnd(), u = side > 0.42 ? (rnd() > 0.5 ? 1 : -1) * (0.72 + rnd() * 0.42) : (rnd() - 0.5) * 1.7, [x, y] = P(u, z), R = ((side > 0.42 ? 34 : 19) * k * (0.6 + rnd() * 0.9)) / z ** 0.7;
    s += `<g transform="translate(${n(x)} ${n(y)}) scale(1 .42)">${path(blot(rnd, R * 1.5, 6), pick(rnd, tones), 1.4)}</g>`;
    if (rnd() > 0.6) s += tuft(rnd, x, y + 3, (20 + rnd() * 16) / z, tones, 5);
  }
  return s;
}

// Low growth: short curved blades in tufts, as he drew every forest floor.
function turf(rnd, W, y0, y1, count, skip) {
  let s = '';
  const at = Array.from({ length: count }, () => [rnd() * (W + 80) - 40, lerp(y0, y1, rnd())]).sort((a, b) => a[1] - b[1]);
  for (const [x, y] of at) { const t = (y - y0) / (y1 - y0); if (skip(x, y)) continue; s += rnd() > 0.62 ? patch(rnd, x, y, (90 + rnd() * 170) * (0.6 + t), 14 + t * 22, pick(rnd, ['#4b5a35', '#57643a', '#636d3f', '#6f7545', '#414f31']), 0.7 + t * 0.6) : tuft(rnd, x, y, 16 + t * 30 + rnd() * 12, pick(rnd, [['#3c4c2f', '#56643a'], ['#2f4030', '#45573a'], ['#6a6d3e', '#858250']]), 6); }
  return s;
}

// Everything you can open was sculpted (sculpt.mjs) for the exact spot where it
// stands. Its box is the part of the picture that is not empty.
const load = async (id) => {
  const { foot, left, w, h, below = 30 } = VIEW[id], top = foot[1] + below - h;
  const png = await sharp(`scripts/${id}.webp`).resize(w, h).png().toBuffer(), { data } = await sharp(png).extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  let [x0, y0, x1, y1] = [w, h, 0, 0]; for (let o = 0; o < w * h; o++) if (data[o] > 90) { const x = o % w, y = (o - x) / w; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return [id, { left, top, w, h, png, box: [left + x0, top + y0, x1 - x0 + 1, y1 - y0 + 1] }];
};
export const PLACES = Object.fromEntries(await Promise.all(['bust', 'fountain', 'wolf', 'easel', 'samovar', 'book'].map(load)));
export const thing = (id) => { const p = PLACES[id]; return `<image x="${p.left}" y="${p.top}" width="${p.w}" height="${p.h}" href="data:image/png;base64,${p.png.toString('base64')}"/>`; };

// Wooden arch: two hoops, rungs between them.
function arch(x, y, w, h) {
  const hoop = (dx, dy, k) => Array.from({ length: 33 }, (_, i) => { const t = i / 32, leg = 0.3, a = ((t - leg) / (1 - 2 * leg)) * Math.PI, R = w / 2; return t < leg ? [x - R * k + dx, -(y + dy) + (h - R) * (t / leg), 0] : t > 1 - leg ? [x + R * k + dx, -(y + dy) + (h - R) * ((1 - t) / leg), 0] : [x - Math.cos(a) * R * k + dx, -(y + dy) + h - R + Math.sin(a) * R * k, 0]; });
  const a = hoop(0, 0, 1), b = hoop(0, -14, 0.92); let s = F.stem(b, 15, DYE.bark, 0, 1).s;
  for (let i = 1; i < 32; i += 1) s += F.stem([b[i], a[i]], 8, DYE.bark, 0, 1).s;
  return { s: s + F.stem(a, 19, DYE.bark, 0, 1).s, a };
}

// Water going over the rims, each thread on its own fall.
function falls(rnd) {
  let s = '';
  for (const [r0, y0, r1, y1, k] of [[101, 664, 136, 804, 5], [180, 811, 236, 1000, 7]]) for (const m of [-1, 1]) {
    for (let i = 0; i < k; i++) { const e = i / (k - 1), a = r0 * (1 - 0.05 * e), b = r1 - 26 * e + rnd() * 6, yy = y1 + e * 10; s += path(`M${n(1290 + m * a)} ${n(y0 + e * 6)}C${n(1290 + m * (a + (b - a) * 0.7))} ${n(y0 + 4)} ${n(1290 + m * b)} ${n(lerp(y0, yy, 0.35))} ${n(1290 + m * b)} ${n(yy)}`, 'none', 1.8 - e * 0.7, pick(rnd, ['#a9bcbb', '#c9d2c6', '#7f9aa0'])); }
    for (const q of [1, 1.8, 2.7]) s += `<ellipse cx="${n(1290 + m * (r1 - 12))}" cy="${n(y1 + 6)}" rx="${n(13 * q)}" ry="${n(3.4 * q)}" fill="none" stroke="#b9c7c0" stroke-width="1" opacity="${n(1.1 - q * 0.3)}"/>`;
  }
  return s;
}

// Ivy and moss on old stone: runners down a corner, moss along the ledges.
function overgrown(rnd, runs, ledges) {
  const list = []; let moss = '';
  for (const [x, y, dx, len, k] of runs) { const p = F.curve([x, -y, 40], [x + dx * 0.2, -y - len * 0.5, 44], [x + dx, -y - len, 42], 12); list.push(F.stem(p, 4, DYE.bark, 38, 0.4)); for (let i = 0; i < k; i++) { const q = p[Math.floor(rnd() * 13)]; list.push(F.blade(rnd, { o: [q[0] + (rnd() - 0.5) * 34, q[1] + (rnd() - 0.5) * 22, 45 + rnd() * 20], dir: [(rnd() - 0.5) * 2, -1 + rnd() * 0.7, 0.3], up: [(rnd() - 0.5) * 0.8, 0.6, 0.8], L: 17 + rnd() * 13, w: 0.45, shape: 'heart', droop: 0.3, fold: 0.25, dye: rnd() > 0.4 ? DYE.leaf : DYE.deep, bias: rnd() * 0.16 - 0.14, sw: 0.9 })); } }
  for (const [x0, y0, x1, y1, k] of ledges) for (let i = 0; i < k; i++) { const t = rnd(); moss += g(lerp(x0, x1, t), lerp(y0, y1, t) + rnd() * 5, 0, 1, `<g transform="scale(1 .5)">${path(blot(rnd, 7 + rnd() * 9, 6), pick(rnd, ['#33452f', '#425338', '#525f3a']), 0.9)}</g>`); }
  return moss + F.flat(list);
}

export async function night() {
  const W = 2400, H = 1500, hor = 660, rnd = rng(23), out = [];
  // each layer is either wobbled a little by hand, or left exactly as it is
  const hand = (s) => out.push(`<g filter="url(#hand)">${s}</g>`), clean = (s) => out.push(s);
  const at = (x, y, s, k = 1) => g(x, y, 0, k, s);
  let s = sky(rnd, W, hor, [1392, 268, 88]);
  // far wood, one blue shape; then black spruces, open only where the moon is
  for (let x = -20; x < W + 40; x += 30 + rnd() * 30) s += fir(rnd, x, hor + 130, 200 + rnd() * 130 + 260 * Math.min(1, Math.abs(x - 1290) / 900), rnd() > 0.5 ? '#24393f' : '#1d3036', 0.24);
  s += `<rect y="${hor + 90}" width="${W}" height="${H}" fill="#101918"/>`;
  hand(s);
  const spruces = (list) => list.map(([x, h, c]) => spruce(rnd, x, 930, h, c, 0.26)).join('');
  s = spruces([[905, 560, '#17282a'], [1688, 600, '#17282a'], [1010, 330, '#1b2e2e'], [1560, 360, '#1b2e2e'], [1120, 250, '#1b2e2e'], [1470, 260, '#1b2e2e']]);
  // tall trunks run out of the top of the picture, close together at the sides
  for (const [x, w, y, c, birch] of [[560, 40, 900, ['#5f5358', '#43393f']], [640, 24, 900, ['#8b979a', '#66747a'], 1], [742, 52, 920, ['#6b5b56', '#4a3d3e']], [838, 20, 910, ['#8b979a', '#66747a'], 1], [1756, 22, 910, ['#8b979a', '#66747a'], 1], [1828, 56, 930, ['#6b5b56', '#4a3d3e']], [1930, 26, 920, ['#8b979a', '#66747a'], 1], [2040, 44, 930, ['#5f5358', '#43393f']], [2330, 60, 930, ['#6b5b56', '#4a3d3e']], [2392, 26, 930, ['#8b979a', '#66747a'], 1]]) s += trunk(rnd, x, w, y, c, { birch: !!birch, boughs: birch ? 0 : 7, fill: pick(rnd, ['#14211f', '#1a2b27']) });
  s += spruces([[690, 430, '#14211f'], [800, 330, '#1d312b'], [1762, 390, '#1d312b'], [1880, 470, '#14211f'], [2100, 520, '#14211f']]);
  hand(s);
  // the trees' own leaves close the top corners
  clean(F.crown(rnd, [[420, 60, 0, 230, 120], [640, -20, 0, 210, 110], [820, 20, 0, 130, 70], [1730, 20, 0, 150, 80], [1880, -40, 0, 190, 120], [2060, -20, 0, 200, 130]], 0, { size: 30, kind: 'oak', dye: [DYE.deep, DYE.blue] }));
  // a deep hedge at the end of the lawn, high at both sides and low under the moon
  const hedge = []; for (let x = 620; x < 2440; x += 74) { const e = Math.min(1, Math.max(0, Math.abs(x - 1290) - 160) / 420); hedge.push([x + (rnd() - 0.5) * 40, -(880 - 110 * e + (rnd() - 0.5) * 40), rnd() * 60, 84 + rnd() * 26, 80 + 90 * e + rnd() * 40]); }
  s = F.crown(rnd, hedge, 0, { size: 25, kind: 'oak', dye: [DYE.deep, DYE.blue] });
  for (let i = 0; i < 22; i++) { const x = 690 + i * 60 + (rnd() - 0.5) * 50; if (x > 1090 && x < 1500) continue; s += at(x, 940, F.spire(rnd, 170 + rnd() * 130, 14, pick(rnd, [DYE.dusk, DYE.mauve, DYE.bone, DYE.dusk]))); }
  clean(s);
  hand(gardenWall(rng(31)) + path(`M-10 1290Q340 1080 712 915Q980 880 1290 885T2410 915V${H}H-10Z`, '#525e38', 2.2));
  const overWall = (x, y) => y - 40 < VP[1] + (VP[0] - x) * 0.52;
  hand(turf(rnd, W, 905, 1130, 260, overWall) + mossyPath(rng(8)));

  // Bougainvillea glabra comes over the wall and falls in sheets behind the bust
  const over = (z, dz, drop, w = 6) => { const [x, y] = wallAt(z, 0), [x2, y2] = wallAt(z + dz, 0); return [[x, -y - 10, 0], [(x + x2) / 2 + 20, -(y + y2) / 2 + 95 / z, 10], [x2 + 12, -y2 - drop / z, 20], w]; };
  clean(F.bougainvillea(rng(5), [over(0.96, 0.12, 330, 9), over(1.02, 0.16, 210, 8), over(1.12, 0.2, 330), over(1.24, 0.22, 170), over(1.36, 0.26, 300), over(1.5, 0.3, 190), over(1.66, 0.36, 300), over(1.86, 0.4, 170)], { r: 21, dens: 0.8 }));

  // the arch, with white roses
  const { s: wood, a: hoop } = arch(1290, 930, 770, 820), r2 = rng(9); s = wood;
  const grow = (a, b, o) => F.roseCane(r2, hoop.slice(a, b).map((p, i) => [p[0] + Math.sin(i * 1.7) * 14, p[1] + Math.cos(i * 1.3) * 8, 0]), o);
  s += grow(0, 12, { r: 21, blooms: 8, leaves: 2 }) + grow(9, 24, { r: 22, blooms: 13, leaves: 2.4 }) + grow(21, 33, { r: 21, blooms: 7, leaves: 2 }) + grow(4, 30, { r: 17, blooms: 6, dye: DYE.wine });
  clean(s);
  hand(at(2235, 1080, appleTree(rng(12)), 1.08));

  // shrubs and flowers that things stand in, behind them
  s = F.crown(rnd, [[330, -1010, 0, 120, 90], [470, -960, 20, 130, 110], [640, -985, 0, 120, 120], [760, -975, 0, 110, 95], [250, -1060, 0, 130, 130]], 0, { size: 28 }) + F.crown(rnd, [[1690, -980, 0, 120, 95], [1830, -950, 20, 130, 130], [1960, -985, 0, 140, 110], [2170, -960, 0, 130, 130], [2320, -960, 0, 150, 160]], 0, { size: 28 });
  for (const [x, y, h, r, d] of [[318, 1130, 400, 23, 'mauve'], [372, 1130, 330, 21, 'bone'], [706, 1060, 330, 20, 'dusk'], [752, 1070, 260, 18, 'bone'], [664, 1070, 270, 18, 'mauve'], [1640, 1030, 250, 17, 'bone'], [1690, 1040, 320, 20, 'dusk'], [1760, 1050, 270, 18, 'mauve'], [2176, 1100, 350, 22, 'dusk'], [2230, 1110, 280, 20, 'bone']]) s += at(x, y, F.spire(rnd, h, r, DYE[d]));
  s += at(1800, 1080, F.lily(rnd, 230, 40, { heads: 3 })) + at(800, 1090, F.lily(rnd, 210, 38, { heads: 3 }));
  clean(s + thing('fountain') + falls(rng(3)) + thing('bust') + thing('wolf') + overgrown(rng(6), [[362, 900, -6, 210, 46], [610, 896, 16, 120, 26], [664, 890, 4, 250, 50], [2146, 944, 6, 160, 40], [1872, 930, 10, 110, 26], [1990, 942, 26, 76, 18]], [[352, 902, 480, 902, 16], [380, 1112, 600, 1112, 26], [1880, 1088, 2120, 1096, 26], [1960, 944, 2140, 946, 18], [1000, 1080, 1180, 1100, 26], [1440, 1098, 1590, 1072, 22]]));
  hand(turf(rnd, W, 1080, 1330, 300, (x, y) => overWall(x, y - 60) || Math.abs(x - wayX((850 / (y - VP[1])))) < 330 / (850 / (y - VP[1])) + 20 || (Math.abs(x - 1290) < 380 && y < 1130)));
  // undergrowth closes over the feet of the plinths and the basin
  s = '';
  for (const [x, y, R] of [[330, 1200, 120], [700, 1180, 105], [905, 1110, 84], [1668, 1112, 84], [1810, 1170, 96], [2210, 1190, 125], [2330, 1190, 130]]) s += at(x, y, F.fern(rnd, R, 7, rnd() > 0.5 ? DYE.leaf : DYE.blue, -0.06));
  s = F.crown(rnd, [[250, -1180, 0, 130, 100], [390, -1215, 0, 100, 56], [660, -1165, 0, 110, 66], [1840, -1190, 0, 90, 60], [2160, -1180, 0, 120, 80], [2300, -1170, 0, 150, 110]], 0, { size: 27, kind: 'oak' }) + s;
  for (const [x, y, R] of [[470, 1200, 62], [2040, 1190, 66]]) s += at(x, y, F.burdock(rnd, R, 6));
  for (const [x, y, k, d] of [[600, 1200, 1, 'bone'], [1930, 1185, 1, 'wine'], [2130, 1200, 0.9, 'bone'], [390, 1235, 0.9, 'wine']]) for (const m of [-1, 0, 1]) s += at(x, y, F.roseCane(rnd, F.curve([0, 0, 0], [m * 14, 60, 0], [m * 62 * k, 74 + (m ? 0 : 26), 0]), { r: 17 * k, blooms: 2, dye: DYE[d] }));
  clean(s);
  s = '';
  for (let i = 0; i < 120; i++) { const x = 640 + rnd() * 1300, y = 1120 + rnd() ** 0.8 * 340, q = (y - 640) / 850; if (Math.abs(x - 1290) < 370 && y < 1140) continue; s += at(x, y, star(rnd, 11 * q, pick(rnd, [['#ddd2b0', '#ddd2b0', '#c98f3a'], ['#c99a44', '#c99a44', '#7d4a24'], ['#8f8bb0', '#8f8bb0', '#ddd2b0']]))); }
  hand(s);
  clean(thing('easel') + thing('samovar') + thing('book'));
  s = '';
  for (const [x, y, r] of [[2216, 1262, 15], [2290, 1290, 16], [2130, 1296, 15], [1930, 1330, 15]]) s += at(x, y, apple(r)) + tuft(rnd, x + 10, y + 6, 22, MOSS, 5);
  for (const [x, y] of [[738, 1296], [800, 1262], [900, 1304], [960, 1286], [1040, 1300], [1560, 1350], [1620, 1366], [1700, 1372], [1790, 1364], [1846, 1346], [1330, 1420], [1380, 1436], [1450, 1440], [1530, 1434], [1590, 1420]]) s += tuft(rnd, x, y, 34 + rnd() * 16, pick(rnd, [['#38432b', '#55603a'], MOSS, ['#4c4a2e', '#6b663e']]), 7);
  hand(s);

  // Foreground: large plants, close to you, framing the picture on both sides
  s = F.crown(rnd, [[-10, -1130, 0, 130, 210], [20, -1340, 0, 230, 210], [230, -1430, 20, 230, 140], [430, -1490, 0, 170, 80], [2420, -1110, 0, 130, 220], [2390, -1340, 0, 230, 210], [2180, -1430, 20, 230, 140], [1990, -1490, 0, 170, 80]], 0, { size: 42, kind: 'oak', dye: [DYE.deep, DYE.leaf] });
  s += at(96, 1520, F.hogweed(rnd, 760, 128, 30, -0.03)) + at(2300, 1530, F.hogweed(rnd, 690, 122, -40, -0.03));
  for (const [x, h, r, d] of [[250, 520, 30, 'dusk'], [330, 430, 28, 'mauve'], [2110, 450, 28, 'dusk'], [2170, 540, 30, 'bone'], [410, 330, 24, 'bone']]) s += at(x, 1520, F.spire(rnd, h, r, DYE[d], undefined, -0.03));
  s += at(500, 1530, F.lily(rnd, 350, 66, { heads: 3 })) + at(1985, 1530, F.lily(rnd, 330, 64, { heads: 3, lean: -14 }));
  s += at(330, 1540, F.fern(rnd, 290, 8, DYE.leaf, -0.1)) + at(2110, 1545, F.fern(rnd, 290, 8, DYE.leaf, -0.1));
  s += at(70, 1560, F.burdock(rnd, 270, 7, DYE.leaf, -0.1)) + at(2330, 1560, F.burdock(rnd, 280, 7, DYE.leaf, -0.1));
  for (const [x, R] of [[600, 170], [780, 130], [960, 110], [1180, 96], [1640, 120], [1800, 160], [1400, 90]]) s += at(x, 1532, F.fern(rnd, R, 7, DYE.blue, -0.14));
  // and a bough of bougainvillea hanging in from the top, nearest of all
  s += F.bougainvillea(rng(14), [[[-60, 30, 0], [120, 40, 0], [330, -110, 20], 13], [[-60, -10, 0], [90, -40, 0], [150, -300, 30], 10], [[60, 40, 0], [330, 30, 0], [560, -60, 0], 9]], { r: 33, dens: 0.75, leafy: 1.4 });
  s += F.bougainvillea(rng(21), [[[2470, 20, 0], [2330, 10, 0], [2190, -110, 20], 11], [[2470, -30, 0], [2400, -90, 0], [2350, -270, 20], 10]], { r: 31, dens: 0.7, leafy: 1.4 });
  clean(s);
  // the layers are rendered side by side and laid on top of each other
  const sheets = await Promise.all(out.map((l) => sharp(Buffer.from(finer(svg(W, H, l), 1)), { unlimited: true }).png({ compressionLevel: 1 }).toBuffer()));
  return sharp({ create: { width: W, height: H, channels: 3, background: '#101722' } }).composite(sheets.map((input) => ({ input }))).png({ compressionLevel: 1 }).toBuffer();
}

// Night light and paper grain, laid over the flat colour. The garden is printed
// plainer (flat) than the doors and the seabed.
export async function print(sharp, svgText, W, H, light, flat = false) {
  const [from, edge, rough, wa, wb, sat] = flat ? ['.5', '#a9aab4', 52, 0.3, 0.35, 0.95] : ['.3', '#6b6d84', 74, 0.62, 0.2, 0.86];
  const shade = svg(W, H, `<defs><radialGradient id="r" cx=".46" cy=".46" r=".78"><stop offset="${from}" stop-color="#fff"/><stop offset="1" stop-color="${edge}"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#r)"/>`);
  const glow = svg(W, H, `<defs>${light.map(([x, y, r, c, o], i) => `<radialGradient id="g${i}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}</defs>${light.map((_, i) => `<rect width="100%" height="100%" fill="url(#g${i})"/>`).join('')}`);
  const rnd = rng(5), px = Buffer.alloc(W * H * 4);
  for (let i = 0; i < px.length; i += 4) { const v = 128 + (rnd() + rnd() - 1) * rough; px[i] = px[i + 1] = px[i + 2] = v; px[i + 3] = 255; }
  const grain = await sharp(px, { raw: { width: W, height: H, channels: 4 } }).blur(0.6).png().toBuffer();
  // Watercolour never dries flat.
  const wash = svg(W, H, `<filter id="v" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".007" numOctaves="4" seed="8"/><feColorMatrix values="${`${wa} 0 0 0 ${wb}  `.repeat(3)}0 0 0 0 1"/></filter><rect width="100%" height="100%" filter="url(#v)"/>`);
  return sharp(await sharp(Buffer.from(svgText), { unlimited: true }).resize(W, H).modulate({ saturation: sat }).png().toBuffer()).composite([
    { input: Buffer.from(svg(W, H, '<rect width="100%" height="100%" fill="#efe6cf"/>')), blend: 'multiply' }, { input: Buffer.from(shade), blend: 'multiply' }, { input: Buffer.from(glow), blend: 'screen' }, { input: Buffer.from(wash), blend: 'soft-light' }, { input: grain, blend: 'soft-light' }]);
}

// Thin ink: closer to an engraving than to a colouring book.
export const finer = (s, k = 0.56) => s.replace(/stroke-width="([\d.]+)"/g, (m, w) => (w > 4.2 ? m : `stroke-width="${Math.round(w * k * 100) / 100}"`));

const hatch = (id, gap, w) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0H${gap}" stroke="${INK}" stroke-width ="${w}" opacity=".55"/></pattern>`;
// Nothing drawn by hand is quite straight: every contour wanders a little.
const HAND = '<filter id="hand" filterUnits="userSpaceOnUse" x="0" y="0" width="2400" height="1500"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>';
const DEFS = `<defs>${HAND}${hatch('hatch', 6, 1.5)}${hatch('hatch-head', 17, 4)}</defs>`;
export const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${DEFS}${body}</svg>`;
