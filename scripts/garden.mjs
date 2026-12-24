import { INK, rng, n, path, circ, flowers, leaf, g, pol } from './lib.mjs';
import { lerp, pick, mass, bush, spruce, trunk, patch, tuft, fernery, star, spur, burdock, roses, LEAF, leafAt } from './forest.mjs';
import * as st from './statues.mjs';

export const TONES = {
  wine: ['#a63a26', '#c65b3e', '#e0b060'],
  bone: ['#ece2c6', '#d3c6a6', '#c79a45'],
  rose: ['#d49a84', '#e6bda6', '#a63a26'],
  mauve: ['#877a90', '#aa9cac', '#ece2c6'],
  slate: ['#66809f', '#92a8bf', '#ece2c6'],
};
const OLIVE = ['#4f5b38', '#707848'], MOSS = ['#3d4d38', '#566548'], TEAL = ['#304a47', '#4a675d'], STRAW = ['#6b6a40', '#8f8a56'];

// ---- Garden plants with a shape of their own; foot at 0,0 ------------
const stalk = (h, bend, green, w = 7) => path(`M0 0Q${n(bend * 0.2)} ${n(-h * 0.5)} ${n(bend)} ${n(-h)}`, 'none', w + 4) + path(`M0 0Q${n(bend * 0.2)} ${n(-h * 0.5)} ${n(bend)} ${n(-h)}`, 'none', w, green);
const along = (h, bend, t) => [2 * (1 - t) * t * bend * 0.2 + t * t * bend, -h * t];
const lobed = (r, a, b) => { let d = ''; for (let i = 0; i <= 5; i++) { const t = -2.7 + i * 1.08 - Math.PI / 2 + 0.01, x = Math.cos(t), y = Math.sin(t); d += i ? `Q${n(x * r * 1.25 - y * -r * 0.35)} ${n(y * r * 1.25 + x * -r * 0.35)} ${n(x * r)} ${n(y * r)}` : `M0 ${n(r * 0.4)}L${n(x * r)} ${n(y * r)}`; } return path(d + 'Z', a, 2.2) + path(`M0 ${n(r * 0.4)}V${n(-r * 0.8)}M0 0L${n(-r * 0.7)} ${n(-r * 0.4)}M0 0L${n(r * 0.7)} ${n(-r * 0.4)}`, 'none', 1.4, b); };

const PLANTS = {
  // bells down one tall stem, open at the foot, closed at the tip
  foxglove(h, r, T, G, rnd) {
    const bend = (rnd() - 0.5) * h * 0.16; let s = stalk(h, bend, G[0], 6), f = '';
    for (let i = 0; i < 7; i++) { const m = i % 2 ? 1 : -1; s += g(0, -h * 0.03 * i, m > 0 ? -22 - i * 4 : -158 + i * 4, 1, leaf(r * (3 - i * 0.22), r * 0.6 * m, G[0], G[1])); }
    for (let i = 21; i >= 0; i--) { const t = lerp(0.36, 1, i / 21), [x, y] = along(h, bend, t), k = r * (1.05 - (i / 21) * 0.8) / 40, m = i % 2 ? 1 : -1;
      f += g(x, y, m * (-34 - rnd() * 14), k, path('M-7 0C-15 14 -15 34 -22 48Q-20 58 -10 56Q0 64 10 56Q20 58 22 48C15 34 15 14 7 0Z', i % 3 ? T[0] : T[1], 2.6 / Math.max(0.5, k)) + `<ellipse cx="0" cy="50" rx="15" ry="7" fill="${T[2]}"/>` + path('M-5 8L-8 38M5 8L8 38', 'none', 1.6)); }
    return s + f;
  },
  // white trumpets, the flower of old monastery gardens
  lily(h, r, T, G, rnd) {
    const bend = (rnd() - 0.5) * h * 0.18; let s = stalk(h, bend, G[1], 5);
    for (let i = 0; i < 12; i++) { const [x, y] = along(h, bend, 0.08 + i * 0.062); s += g(x, y, i % 2 ? -34 : -146, 1, leaf(r * (1.7 - i * 0.07), r * 0.17 * (i % 2 ? 1 : -1), G[0], G[1])); }
    const pet = (a, L, c) => g(0, 0, a, 1, path(`M0 0C${n(-L * 0.34)} ${n(-L * 0.35)} ${n(-L * 0.24)} ${n(-L * 0.8)} 0 ${n(-L * 1.06)}C${n(L * 0.24)} ${n(-L * 0.8)} ${n(L * 0.34)} ${n(-L * 0.35)} 0 0Z`, c, 1.9) + path(`M0 ${n(-L * 0.12)}V${n(-L * 0.9)}`, 'none', 1.1));
    const bloom = (x, y, a, k) => g(x, y, a, k, [0, 120, 240].map((v) => pet(v + 60, r, T[1])).join('') + [0, 120, 240].map((v) => pet(v, r * 1.05, T[0])).join('') + [-40, -14, 14, 40, 0].map((v) => { const [px, py] = pol(r * 0.5, ((v - 90) * Math.PI) / 180); return path(`M0 0L${px} ${py}`, 'none', 1.5, '#8a7a5c') + circ(px, py, r * 0.055, '#6b3b25', 1); }).join(''));
    return s + path(`M${n(bend)} ${n(-h)}Q${n(bend - r)} ${n(-h - 4)} ${n(bend - r * 1.1)} ${n(-h + r * 0.4)}M${n(bend)} ${n(-h)}Q${n(bend + r)} ${n(-h)} ${n(bend + r * 1.1)} ${n(-h + r * 0.7)}`, 'none', 4, G[0]) + bloom(bend - r * 1.05, -h + r * 0.5, -40, 0.8) + bloom(bend + r * 1.1, -h + r * 0.8, 46, 0.84) + bloom(bend, -h - r * 0.4, 4, 1);
  },
  iris(h, r, T, G, rnd) {
    const bend = (rnd() - 0.5) * h * 0.1; let s = '';
    for (let i = 0; i < 5; i++) { const a = -90 + (i - 2) * 11; s += g((i - 2) * 6, 0, a, 1, leaf(h * (0.62 + rnd() * 0.3), r * 0.26, G[0], G[1])); }
    const pet = (a, L, c) => g(0, 0, a, 1, path(`M0 0C${n(-L * 0.42)} ${n(-L * 0.4)} ${n(-L * 0.36)} ${n(-L)} 0 ${n(-L)}C${n(L * 0.36)} ${n(-L)} ${n(L * 0.42)} ${n(-L * 0.4)} 0 0Z`, c, 2) + path(`M0 ${n(-L * 0.15)}V${n(-L * 0.8)}M0 ${n(-L * 0.3)}L${n(-L * 0.16)} ${n(-L * 0.65)}M0 ${n(-L * 0.3)}L${n(L * 0.16)} ${n(-L * 0.65)}`, 'none', 1.2));
    return s + stalk(h, bend, G[1], 5) + g(bend, -h, 0, 1, pet(-22, r * 1.2, T[1]) + pet(22, r * 1.2, T[1]) + pet(0, r * 1.25, T[0]) + pet(-112, r * 1.2, T[0]) + pet(112, r * 1.2, T[0]) + pet(180, r * 1.15, T[1]) + path(`M0 ${n(r * 0.1)}V${n(r * 0.62)}`, 'none', 6, T[2]));
  },
};
const put = (rnd, name, x, y, h, r, tone, green, k = 1) => g(x, y, 0, k, PLANTS[name](h, r, TONES[tone], green, rnd));

// Dusk in bands, as he printed it: slate, mauve, then a last warm strip.
function sky(rnd, W, hor) {
  let s = `<rect width="${W}" height="${hor + 80}" fill="#2b3a50"/>`;
  for (const [c, t] of [['#384a62', 0.2], ['#4d5a74', 0.38], ['#6c6880', 0.54], ['#8e7a86', 0.67], ['#b48f84', 0.78], ['#d0a67c', 0.88], ['#e0bd86', 0.96]]) {
    let d = `M-10 ${hor + 80}V${n(hor * t)}`;
    for (let x = 0; x < W; x += W / 7) d += `q${n(W / 28)} ${n(-12 - rnd() * 16)} ${n(W / 14)} 0t${n(W / 14)} 0`;
    s += path(d + `V${hor + 80}Z`, c, 1);
  }
  for (let i = 0; i < 22; i++) s += `<path d="${pol(1, 0) && 'M0 -5L1.2 -1.2L5 0L1.2 1.2L0 5L-1.2 1.2L-5 0L-1.2 -1.2Z'}" transform="translate(${n(rnd() * W)} ${n(rnd() * hor * 0.3)}) scale(${n(0.6 + rnd() * 0.7)})" fill="#e8dcb8"/>`;
  return s;
}
// Clouds as long tapering streaks lying on each other.
function cloudBank(rnd, x, y, w, fill, light) {
  const list = []; let hi = '';
  for (let i = 0; i < 7; i++) {
    const L = w * (0.45 + rnd() * 0.6) * (1 - Math.abs(i - 3) * 0.1), a = x + (w - L) * rnd(), b = y + (i - 3) * 13, h = 9 + rnd() * 8, m = 0.3 + rnd() * 0.4;
    list.push(`<path d="M${n(a)} ${n(b)}Q${n(a + L * m * 0.6)} ${n(b - h * 1.7)} ${n(a + L * m)} ${n(b - h)}T${n(a + L)} ${n(b - 2)}Q${n(a + L * 0.7)} ${n(b + h)} ${n(a + L * 0.5)} ${n(b + h * 0.8)}T${n(a)} ${n(b)}Z"/>`);
    hi += `M${n(a + L * 0.2)} ${n(b)}Q${n(a + L * 0.45)} ${n(b - h * 0.5)} ${n(a + L * 0.75)} ${n(b)}`;
  }
  return mass(list, fill, 1.3) + path(hi, 'none', 1.4, light);
}

// A white town on the hill, its windows lit.
function town(rnd) {
  const wall = '#c9a894', shade = '#9a7f86', roof = '#5f4c5c', red = '#a63a26', lit = '#f0a04a';
  const tower = (x, y, w, h, kind) => {
    let t = path(`M${x - w / 2} ${y}V${y - h}H${x + w / 2}V${y}Z`, wall, 2.4) + path(`M${x + w * 0.16} ${y}V${y - h}H${x + w / 2}V${y}Z`, shade, 0, 'none') + path(`M${x - w * 0.58} ${y - h}h${w * 1.16}v${-w * 0.16}h${-w * 1.16}Z`, red, 2) + path(`M${x - w * 0.5} ${n(y - h * 0.55)}h${w}`, 'none', 2);
    const top = y - h - w * 0.16;
    if (kind) t += path(`M${x - w * 0.58} ${top}L${x} ${top - w * 1.7}L${x + w * 0.58} ${top}Z`, kind === 2 ? '#c79a45' : roof, 2.4) + path(`M${x} ${top - w * 1.7}v-14M${x} ${top - w * 1.7 - 14}l14 4l-14 4`, 'none', 2) + path(`M${x - w * 0.2} ${top}L${x} ${top - w * 1.6}L${x + w * 0.2} ${top}`, 'none', 1.3);
    else t += path(`M${x - w * 0.3} ${top}v${-w * 0.4}h${w * 0.6}v${w * 0.4}Z`, wall, 2) + path(`M${x - w * 0.3} ${top - w * 0.4}C${x - w * 0.75} ${top - w * 0.95} ${x - w * 0.1} ${top - w * 1.25} ${x} ${top - w * 1.75}C${x + w * 0.1} ${top - w * 1.25} ${x + w * 0.75} ${top - w * 0.95} ${x + w * 0.3} ${top - w * 0.4}Z`, '#c79a45', 2.4) + path(`M${x} ${top - w * 1.75}v-20m-6 7h12`, 'none', 2.4);
    for (const q of [0.76, 0.32]) t += path(`M${x - w * 0.18} ${n(y - h * q + 12)}v-13q${n(w * 0.09)} -8 ${n(w * 0.18)} 0v13Z`, lit, 1.6);
    return t;
  };
  let s = path('M640 740C760 640 900 628 1010 634C1100 610 1300 606 1390 630C1500 624 1660 650 1780 740Z', '#6d6c4a', 2.6) + path('M1010 640C1100 612 1300 608 1390 634C1340 650 1300 690 1330 740H1040C1080 690 1070 660 1010 640Z', '#a08c56', 1.6);
  let cren = 'M850 650V596'; for (let x = 850; x < 1560; x += 20) cren += `h7v-9h6v9h7`; s += path(cren + 'V650Z', wall, 2.2) + path('M850 622H1570', 'none', 1.4);
  for (const x of [900, 960, 1490, 1540]) s += path(`M${x} 648v-14q6 -8 12 0v14Z`, roof, 1.4);
  return s + tower(870, 652, 50, 88, 1) + tower(955, 644, 44, 120, 0) + tower(1010, 642, 62, 146, 0) + tower(1420, 642, 60, 132, 2) + tower(1486, 646, 42, 96, 0) + tower(1562, 654, 50, 92, 1);
}

// The garden wall runs to the same point on the horizon as the path does.
const VP = [1200, 660], wallAt = (z, v) => [1200 - 1200 / z, 660 + (-590 + v * 1250) / z];
function gardenWall(rnd) {
  const Q = (z0, v0, z1, v1) => `M${wallAt(z0, v0).map(n)}L${wallAt(z1, v0).map(n)}L${wallAt(z1, v1).map(n)}L${wallAt(z0, v1).map(n)}Z`, Z0 = 0.94, Z1 = 2.42;
  let s = path(Q(Z0, 0, Z1, 1), '#3b363a', 3);
  const rows = 15, dz = 0.092;
  for (let r = 0; r < rows; r++) for (let z = Z0 - (r % 2) * dz * 0.5; z < Z1; z += dz) {
    const a = Math.max(Z0, z) + 0.004 * z, b = Math.min(Z1, z + dz) - 0.004 * z; if (b - a < 0.02) continue;
    s += path(Q(a, (r + 0.06 + rnd() * 0.05) / rows, b, (r + 0.95 - rnd() * 0.05) / rows), pick(rnd, ['#7a7074', '#867a7a', '#6c636a', '#8d8079', '#766b69']), 1.7);
  }
  // plaster still clinging on in places
  for (const [z, v, k] of [[1.06, 0.3, 1.2], [1.62, 0.55, 1], [2.02, 0.35, 1.1], [1.5, 0.86, 0.8]]) { let d = ''; for (let i = 0; i < 15; i++) { const a = (i / 15) * 6.283, q = (0.7 + rnd() * 0.5) * k, p = wallAt(z + Math.cos(a) * 0.11 * q * z * 0.8, v + Math.sin(a) * 0.12 * q); d += (i ? 'L' : 'M') + p.map(n); } s += path(d + 'Z', '#a8979a', 1.8); }
  // coping, and piers that keep the rhythm of the perspective
  s += path(Q(Z0, -0.075, Z1, 0), '#a8979a', 3) + path(Q(Z0, -0.02, Z1, 0), '#6f6675', 1.4);
  // a small door nobody has opened for years
  const D = (u, v) => wallAt(lerp(1.2, 1.46, u), v), arc = Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1 - i / 12); return D(0.5 + Math.cos(a) * 0.5, 0.6 - Math.sin(a) * 0.13).map(n).join(' '); }), big = Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1 - i / 12); return D(0.5 + Math.cos(a) * 0.64, 0.6 - Math.sin(a) * 0.175).map(n).join(' '); });
  s += path(`M${D(-0.14, 1).map(n)}L${big.join('L')}L${D(1.14, 1).map(n)}Z`, '#b9a79f', 2.8) + path(`M${D(0, 1).map(n)}L${arc.join('L')}L${D(1, 1).map(n)}Z`, '#5a4334', 2.8);
  for (let i = 1; i < 6; i++) s += path(`M${D(i / 6, 1).map(n)}L${D(i / 6, 0.6 - Math.sin(Math.acos((i / 6 - 0.5) * 2)) * 0.13).map(n)}`, 'none', 1.8);
  for (const v of [0.62, 0.86]) s += path(`M${D(0.02, v).map(n)}L${D(0.62, v).map(n)}L${D(0.74, v - 0.018).map(n)}L${D(0.7, v + 0.012).map(n)}L${D(0.74, v + 0.042).map(n)}L${D(0.62, v + 0.024).map(n)}L${D(0.02, v + 0.024).map(n)}Z`, '#2a282c', 1.4);
  { const [x, y] = D(0.86, 0.75); s += path(`M${n(x - 11)} ${n(y - 18)}h22v36h-22Z`, '#c79a45', 2) + `<path d="M${n(x)} ${n(y - 9)}a5 5 0 0 1 3 9l3 11h-12l3 -11a5 5 0 0 1 3 -9Z" fill="${INK}"/>`; }
  // the far pier, with its stone ball
  const [px, pf] = wallAt(Z1 - 0.02, 1), pt = wallAt(Z1, 0)[1] - 44;
  s += path(`M${n(px - 34)} ${n(pf + 6)}V${n(pt)}H${n(px + 34)}V${n(pf + 6)}Z`, '#a8979a', 3) + path(`M${n(px + 8)} ${n(pf + 6)}V${n(pt)}H${n(px + 34)}V${n(pf + 6)}Z`, '#7b7180', 0, 'none') + path(`M${n(px - 46)} ${n(pt)}h92v-18h-92Z`, '#b9a79f', 2.8) + circ(px, pt - 46, 28, '#b9a79f', 3) + path(`M${n(px + 6)} ${n(pt - 73)}A28 28 0 0 1 ${n(px + 6)} ${n(pt - 19)}Q${n(px + 22)} ${n(pt - 46)} ${n(px + 6)} ${n(pt - 73)}Z`, '#7b7180', 0, 'none');
  // ivy: thick on the coping, falling in tongues, smaller as it goes away
  const ivy = (count, tone, ink, reach, seedy) => {
    const list = [];
    for (let i = 0; i < count; i++) {
      const u = rnd(), z = lerp(0.95, 2.45, u ** 0.8), door = Math.exp(-(((z - 1.33) / 0.13) ** 2)), tongue = 0.24 + 0.24 * Math.sin(z * 15 + 1) + 0.18 * Math.sin(z * 37) + (z > 2.1 ? 0.3 : 0) + (z < 1.08 ? 0.5 : 0), v = -0.13 + rnd() ** (seedy ? 1.6 : 1.1) * Math.max(0.16, tongue * reach * (1 - door * 0.55)), [x, y] = wallAt(z, v);
      list.push(leafAt(LEAF.ivy, x + (rnd() - 0.5) * 22 / z, y, 180 + (rnd() - 0.5) * 80, (1.35 / z) * (0.75 + rnd() * 0.5)));
    }
    return mass(list, tone, ink);
  };
  return s + ivy(620, '#2b3a31', 2.8, 1.25) + ivy(330, '#435540', 1.5, 1.15) + ivy(210, '#5f6d47', 1.2, 0.95, true) + ivy(70, '#8a8650', 1.1, 0.7, true);
}

// Old apple tree: its fruit is gold, and it is counted every night.
function appleTree(rnd) {
  let s = path('M-92 6C-58 -10 -52 -60 -44 -120C-38 -200 -66 -260 -40 -340C-24 -400 -60 -470 -150 -540L-128 -566C-70 -536 -20 -480 4 -446C14 -510 60 -560 132 -606L152 -578C100 -540 58 -470 52 -390C40 -290 70 -220 62 -130C62 -60 84 -20 130 4C90 10 70 -4 50 -2C30 0 10 14 -14 4C-40 -4 -60 12 -92 6Z', '#7b6d70', 4)
    + path('M20 0C40 -60 28 -130 30 -200C30 -280 20 -330 30 -400C40 -480 80 -540 142 -592L152 -578C100 -540 58 -470 52 -390C40 -290 70 -220 62 -130C62 -60 84 -20 130 4C90 10 70 -4 50 -2Z', '#54494f', 0, 'none');
  let bark = ''; for (let i = 0; i < 70; i++) { const y = -20 - rnd() * 400, x = -34 + rnd() * 78; bark += `M${n(x)} ${n(y)}q${n((rnd() - 0.5) * 14)} ${n(-16)} ${n((rnd() - 0.5) * 10)} ${n(-26 - rnd() * 34)}`; }
  s += path(bark, 'none', 1.8) + path('M-14 -214C-32 -226 -30 -262 -8 -266C14 -262 16 -228 -14 -214Z', '#2a2226', 2.6) + path('M-24 -206C-44 -224 -40 -274 -8 -278C24 -274 26 -222 -8 -204', 'none', 2);
  s += st.vine([[-70, 0], [-40, -110], [-56, -220], [-10, -330]], rnd, { size: 22, gap: 18 });
  const tones = ['#2f3d2e', '#4c5b3a', '#727a48'];
  for (const [x, y, rx, ry] of [[-250, -600, 170, 100], [230, -620, 200, 120], [-60, -760, 260, 130], [120, -860, 230, 120], [-230, -820, 170, 95], [20, -590, 130, 66]]) s += bush(rnd, x, y, rx, ry, { size: 1.25, tones, kind: 'round' });
  for (const [x, y] of [[-300, -560], [-170, -690], [-60, -556], [70, -650], [200, -560], [-330, -740], [-20, -790], [300, -690], [150, -780]]) s += path(`M${x} ${y - 30}v-20`, 'none', 2.6) + g(x, y, 0, 1, st.apple(23));
  return s;
}

// Where everything you can open stands: x, y of the foot, scale, and the box
// the hotspot covers (relative to the foot, before scaling).
export const PLACES = {
  bust: { x: 610, y: 1130, k: 1.02, box: [-184, -786, 344, 800] },
  fountain: { x: 1200, y: 1010, k: 1.06, box: [-335, -555, 670, 600] },
  wolf: { x: 1800, y: 1120, k: 0.98, box: [-178, -622, 366, 632] },
  easel: { x: 905, y: 1290, k: 0.86, box: [-140, -465, 280, 480] },
  samovar: { x: 1500, y: 1262, k: 0.9, box: [-160, -375, 290, 390] },
  book: { x: 1200, y: 1330, k: 1.02, box: [-132, -46, 264, 96] },
};
export const thing = (id, seed = 4) => { const p = PLACES[id]; return g(p.x, p.y, 0, p.k, st[id](rng(seed))); };

export function night() {
  const W = 2400, H = 1500, hor = 660, rnd = rng(23);
  const TREE = [['#3a4048', '#282d36'], ['#4a4650', '#34323d'], ['#554b4e', '#3d363d']];
  let s = sky(rnd, W, hor);
  s += cloudBank(rnd, 700, 236, 520, '#59607a', '#8d8aa0') + cloudBank(rnd, 1390, 330, 470, '#77708a', '#b3a0ac') + cloudBank(rnd, 850, 424, 330, '#8b7b8c', '#c4aeb0');
  s += circ(1330, 230, 104, '#5d6880', 0, 'none') + circ(1330, 230, 80, '#f0e3bd', 2.6) + path('M1296 196q26 -18 44 2t30 34q-40 14 -52 -10t-22 -26Z', '#dccb9c', 0, 'none');
  s += cloudBank(rnd, 1230, 292, 300, '#666a84', '#a59cb0') + town(rnd);
  // the forest closes in from both sides, darker as it comes nearer
  for (let x = 560; x < 1900; x += 34 + rnd() * 26) { const e = Math.abs(x - 1200) / 640; if (e > 0.3) s += spruce(rnd, x, 790, 110 + e * 190 + rnd() * 70, '#26352f', 0.2); }
  s += `<rect x="-10" y="180" width="650" height="800" fill="#1b2526"/><rect x="1790" y="120" width="620" height="860" fill="#1b2526"/>`;
  for (let i = 0; i < 13; i++) { const L = i % 2, x = L ? 1690 + rnd() * 700 : 20 + rnd() * 690; s += trunk(rnd, x, 26 + rnd() * 26, 900, pick(rnd, TREE), { boughs: 5 }); }
  for (const x of [600, 690, 1720, 1800]) s += spruce(rnd, x, 900, 380 + rnd() * 120, '#1f2c29', 0.22);
  for (const [x, w] of [[655, 34], [1750, 36], [1880, 30], [2330, 44]]) s += trunk(rnd, x, w, 930, ['#93a0a6', '#6d7a86'], { birch: true });
  s += `<rect y="${hor + 90}" width="${W}" height="${H}" fill="#2c3a30"/>`;
  for (let i = 0; i < 15; i++) s += bush(rnd, 20 + i * 170, 800 + rnd() * 30, 120, 62 + rnd() * 26, { size: 0.8, tones: [['#27352f', '#3d4d3c', '#566548'], ['#2a3b38', '#3f5650', '#5c7566'], ['#39402c', '#585c38', '#7b7848']][i % 3], kind: i % 2 ? 'oak' : 'round', k: 0.8 });
  // back border, pale against the hedge
  for (let i = 0; i < 17; i++) { const x = 740 + i * 100 + (rnd() - 0.5) * 50; if (x > 960 && x < 1440 && i % 2) continue; s += g(x, 890, 0, 1, spur(rnd, 170 + rnd() * 90, 17, TONES[pick(rnd, ['slate', 'mauve', 'bone', 'rose'])], TEAL)); }
  s += gardenWall(rng(31));
  // lawn in ragged islands
  s += path(`M-10 1330L716 930L1000 880H1400L2410 920V${H}H-10Z`, '#3f4a30', 2);
  for (let i = 0; i < 74; i++) { const t = i / 74, y = lerp(905, 1510, t) , w = lerp(120, 460, t) * (0.7 + rnd() * 0.6), L = rnd() > 0.5, edge = 190 + ((y - 900) / 600) * 400, x = L ? lerp(-120, 1200 - edge - w * 0.5, rnd()) : lerp(1200 + edge - w * 0.4, 2420, rnd()); if (!L || y - 26 > 660 + (1200 - x) * 0.55) s += patch(rnd, x, y, w, 26 + t * 34, pick(rnd, ['#56623a', '#657042', '#465336', '#3d4b36', '#77794a']), 0.8 + t * 0.7); }
  // paving: every joint runs to the vanishing point or lies flat
  const px = (u, z) => VP[0] + (u * 590) / z, py = (z) => VP[1] + 850 / z;
  s += path(`M${px(-1.03, 0.98)} ${n(py(0.98))}L${n(px(-1.03, 3.7))} ${n(py(3.7))}H${n(px(1.03, 3.7))}L${px(1.03, 0.98)} ${n(py(0.98))}Z`, '#2c2a2c', 3);
  for (let r = 0, z = 0.99; z < 3.6; r++, z += 0.19) { const k = 5, o = (r % 2) * 0.5; for (let i = -1; i < k; i++) { const a = Math.max(-1, ((i + o) / k) * 2 - 1), b = Math.min(1, ((i + 1 + o) / k) * 2 - 1); if (b - a < 0.08) continue; const G = 0.013 * z, z1 = z + 0.012 * z, z2 = z + 0.19 - 0.004 * z, j = () => (rnd() - 0.5) * 5 / z; s += path(`M${n(px(a + G, z1) + j())} ${n(py(z1) + j())}L${n(px(b - G, z1) + j())} ${n(py(z1) + j())}L${n(px(b - G, z2) + j())} ${n(py(z2) + j())}L${n(px(a + G, z2) + j())} ${n(py(z2) + j())}Z`, pick(rnd, ['#8a7f74', '#978a7a', '#7b7169', '#a39480', '#837771']), 2.2); } }
  for (let i = 0; i < 40; i++) { const z = 1 + rnd() * 2.2, m = rnd() > 0.5 ? 1 : -1; s += tuft(rnd, px(m * (1 + rnd() * 0.05), z), py(z) + 6, 46 / z, ['#465336', '#657042', '#77794a'], 6); }

  s += g(1200, 915, 0, 1, st.arch(880, 830, rng(9)));
  s += g(2180, 1090, 0, 1.12, appleTree(rng(12)));
  for (const [x, y, rx, ry, i] of [[800, 910, 92, 58, 0], [1610, 915, 96, 60, 1], [2000, 1010, 130, 74, 0], [300, 1240, 130, 56, 1], [2370, 1050, 120, 90, 1]]) s += bush(rnd, x, y, rx, ry, { size: 0.95, tones: i ? ['#33453f', '#4a675d', '#75876a'] : ['#3d4730', '#5d683e', '#868651'] });
  for (const [x, y, h, r, t] of [[716, 960, 300, 26, 'slate'], [770, 985, 230, 24, 'bone'], [1662, 960, 290, 26, 'mauve'], [1612, 990, 220, 22, 'bone'], [1990, 1050, 330, 28, 'slate'], [2052, 1070, 270, 26, 'bone']]) s += g(x, y, 0, 1, spur(rnd, h, r, TONES[t], MOSS));
  s += put(rnd, 'foxglove', 402, 1150, 360, 34, 'rose', OLIVE) + put(rnd, 'foxglove', 448, 1130, 280, 30, 'bone', MOSS);
  // small stars scattered in the grass
  for (let i = 0; i < 120; i++) { const t = rnd(), y = lerp(1000, 1440, t), edge = 230 + ((y - 900) / 600) * 400, x = rnd() > 0.5 ? rnd() * (1200 - edge) : 1200 + edge + rnd() * (1200 - edge); if (y - 20 > 660 + (1200 - x) * 0.55 || x > 1200) s += g(x, y, 0, 1, path('M0 0v12', 'none', 1.6) + star(rnd, 7 + t * 8, TONES[pick(rnd, ['bone', 'bone', 'slate', 'wine'])])); }
  s += thing('fountain') + thing('bust') + thing('wolf');
  // ferns and burdock round the plinths
  for (const [x, y, L, t] of [[430, 1190, 170, MOSS], [780, 1160, 130, OLIVE], [1640, 1165, 130, TEAL], [1960, 1190, 170, OLIVE], [2230, 1200, 180, MOSS]]) s += fernery(rnd, x, y, L, t, 6);
  for (const [x, y, r, t] of [[505, 1200, 116, OLIVE], [712, 1190, 92, MOSS], [1905, 1195, 112, STRAW], [1700, 1185, 84, OLIVE], [2110, 1180, 100, MOSS]]) s += g(x, y, 0, 1, burdock(rnd, r, t));
  for (const [x, y, h, r, t] of [[360, 1230, 150, 27, 'bone'], [2060, 1240, 170, 28, 'wine'], [2300, 1250, 160, 28, 'bone']]) s += g(x, y, 0, 1, roses(rnd, h, r, TONES[t], MOSS));
  // things left lying about
  s += g(1340, 1190, 0, 0.8, st.lantern());
  for (const [x, y, r] of [[1985, 1306, 19], [2058, 1332, 20], [1408, 1350, 17]]) s += g(x, y, 0, 1, st.apple(r));
  s += thing('easel') + thing('samovar') + thing('book');
  for (const [x, y, rx, ry] of [[60, 1470, 260, 170], [420, 1520, 230, 110], [2340, 1470, 260, 180], [1980, 1520, 230, 110]]) s += bush(rnd, x, y, rx, ry, { size: 1.1, tones: ['#1c2724', '#28352d', '#3b4834'], kind: 'round', k: 0.8 });
  // foreground: high at the sides, low in the middle, darkest at the very front
  for (let i = 0; i < 24; i++) { const x = (i / 23) * (W + 60) - 30, e = Math.abs((x / W) * 2 - 1); if (e < 0.34) continue; const h = 210 + e * 170; s += g(x, H - 10 - e * 60 + rnd() * 40, 0, 1, i % 3 === 0 ? spur(rnd, h * 1.1, 32, TONES[pick(rnd, ['bone', 'slate', 'mauve', 'bone'])], MOSS) : i % 3 === 1 ? roses(rnd, h * 0.66, 36, TONES[pick(rnd, ['wine', 'bone', 'rose', 'wine'])], OLIVE) : PLANTS[pick(rnd, ['iris', 'lily', 'foxglove'])](h * 0.9, 38, TONES[pick(rnd, ['bone', 'mauve', 'rose'])], MOSS, rnd)); }
  for (let i = 0; i < 15; i++) { const x = (i / 14) * W, e = Math.abs((x / W) * 2 - 1); s += i % 2 ? g(x, H + 30, 0, 1, burdock(rnd, 90 + e * 110, pick(rnd, [OLIVE, MOSS, STRAW]))) : fernery(rnd, x, H + 30, 100 + e * 190, pick(rnd, [MOSS, TEAL, OLIVE]), 7); }
  for (let i = 0; i < 90; i++) { const x = rnd() * W, e = Math.abs((x / W) * 2 - 1); s += tuft(rnd, x, H + 14, 60 + e * 70, ['#1d2824', '#26342b', '#313f2f'], 6); }
  // dark boughs hang into the corners and close the picture
  s += trunk(rng(3), 18, 74, 1500, ['#5d5054', '#3b343b'], { boughs: 6, side: 1, fill: '#18211f' }) + trunk(rng(5), 2392, 70, 1500, ['#4d454b', '#332e36'], { boughs: 6, side: -1, fill: '#18211f' });
  return finer(svg(W, H, `<rect width="100%" height="100%" fill="#1d2422"/><g filter="url(#hand)">${s}</g>`), 0.8);
}

// Night light and paper grain, laid over the flat colour.
export async function print(sharp, svgText, W, H, light) {
  const shade = svg(W, H, `<defs><radialGradient id="r" cx=".46" cy=".46" r=".78"><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#8d88a0"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#r)"/>`);
  const glow = svg(W, H, `<defs>${light.map(([x, y, r, c, o], i) => `<radialGradient id="g${i}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}</defs>${light.map((_, i) => `<rect width="100%" height="100%" fill="url(#g${i})"/>`).join('')}`);
  const rnd = rng(5), px = Buffer.alloc(W * H * 4);
  for (let i = 0; i < px.length; i += 4) { const v = 128 + (rnd() + rnd() - 1) * 74; px[i] = px[i + 1] = px[i + 2] = v; px[i + 3] = 255; }
  const grain = await sharp(px, { raw: { width: W, height: H, channels: 4 } }).blur(0.6).png().toBuffer();
  // Watercolour never dries flat.
  const wash = svg(W, H, `<filter id="v" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".007" numOctaves="4" seed="8"/><feColorMatrix values=".62 0 0 0 .2  .62 0 0 0 .2  .62 0 0 0 .2  0 0 0 0 1"/></filter><rect width="100%" height="100%" filter="url(#v)"/>`);
  return sharp(await sharp(Buffer.from(svgText)).resize(W, H).modulate({ saturation: 0.86 }).png().toBuffer()).composite([
    { input: Buffer.from(svg(W, H, '<rect width="100%" height="100%" fill="#e9dabb"/>')), blend: 'multiply' }, { input: Buffer.from(shade), blend: 'multiply' }, { input: Buffer.from(glow), blend: 'screen' }, { input: Buffer.from(wash), blend: 'soft-light' }, { input: grain, blend: 'soft-light' }]);
}

// Thin ink: closer to an engraving than to a colouring book.
export const finer = (s, k = 0.56) => s.replace(/stroke-width="([\d.]+)"/g, (m, w) => (w > 4.2 ? m : `stroke-width="${Math.round(w * k * 100) / 100}"`));

const hatch = (id, gap, w) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0H${gap}" stroke="${INK}" stroke-width ="${w}" opacity=".55"/></pattern>`;
// Nothing drawn by hand is quite straight: every contour wanders a little.
const HAND = '<filter id="hand" filterUnits="userSpaceOnUse" x="0" y="0" width="2400" height="1500"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>';
const DEFS = `<defs>${HAND}${hatch('hatch', 6, 1.5)}${hatch('hatch-head', 17, 4)}<linearGradient id="air" x2="0" y2="1"><stop offset=".3" stop-color="#141d2a" stop-opacity="0"/><stop offset=".72" stop-color="#141d2a" stop-opacity=".62"/><stop offset="1" stop-color="#141d2a" stop-opacity=".1"/></linearGradient></defs>`;
export const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${DEFS}${body}</svg>`;
