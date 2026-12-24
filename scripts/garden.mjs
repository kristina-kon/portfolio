import { INK, rng, n, path, circ, flowers, leaf, g, pol } from './lib.mjs';
import { lerp, pick, mass, fir, trunk, patch, tuft, fernery, star, spur, burdock, roses, toadstool, thicket, blot, smooth, LEAF, leafAt } from './forest.mjs';
import * as st from './statues.mjs';

// A garden seen by the moon: whites, wine and dusk, and very little else.
export const TONES = {
  wine: ['#7a2a2a', '#99433a', '#c79a45'],
  bone: ['#d3c9b0', '#aba48f', '#a98a4a'],
  rose: ['#97706a', '#b2928a', '#6b3a3c'],
  mauve: ['#62587a', '#837a98', '#c9bfa8'],
  slate: ['#4a6079', '#6f869c', '#d3c9b0'],
  gold: ['#b98a3c', '#a07432', '#5a3f20'],
};
const OLIVE = ['#38432b', '#55603a'], MOSS = ['#2b3d2f', '#425640'], TEAL = ['#213735', '#36524c'], STRAW = ['#4c4a2e', '#6b663e'];
const LEAVES = { back: ['#15211f', '#1a2926', '#1f2f29'], mid: ['#22332b', '#2b3e31', '#374a35'], near: ['#33462f', '#47573a', '#5d6641'] };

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

// Night in bands, with long torn clouds.
function sky(rnd, W, hor, [mx, my, mr]) {
  let s = `<rect width="${W}" height="${hor + 160}" fill="#101722"/>`;
  for (const [c, t] of [['#15202c', 0.2], ['#1c2a37', 0.38], ['#263642', 0.55], ['#33434b', 0.7], ['#444f52', 0.83], ['#5a5b55', 0.94]]) {
    let d = `M-10 ${hor + 160}V${n(hor * t)}`;
    for (let x = 0; x <= W; x += W / 6) d += `q${n(W / 24)} ${n(-10 - rnd() * 22)} ${n(W / 12)} 0t${n(W / 12)} 0`;
    s += path(d + `V${hor + 160}Z`, c, 1);
  }
  for (let i = 0; i < 30; i++) s += `<circle cx="${n(rnd() * W)}" cy="${n(rnd() * hor * 0.5)}" r="${n(1 + rnd() * 1.7)}" fill="#b9ab8a"/>`;
  s += circ(mx, my, mr * 1.7, '#1f2e3a', 0, 'none') + circ(mx, my, mr * 1.32, '#2b3c47', 0, 'none') + circ(mx, my, mr, '#d9cda9', 1.6) + path(`M${mx - mr * 0.5} ${my - mr * 0.3}q${mr * 0.3} ${-mr * 0.35} ${mr * 0.55} ${-mr * 0.05}t${mr * 0.5} ${mr * 0.35}q${-mr * 0.3} ${mr * 0.3} ${-mr * 0.6} ${mr * 0.1}t${-mr * 0.45} ${-mr * 0.4}Z`, '#c2b48e', 0, 'none');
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
    s += path(`M${c.join('L')}Z`, pick(rnd, ['#454a4b', '#4d504e', '#3e4447', '#565650', '#4a4a4c']), 1.5) + (rnd() > 0.72 ? path(`M${c.join('L')}Z`, 'url(#hatch)', 0, 'none') : '');
  }
  s += path(Q(Z0, -0.075, Z1, 0), '#6a6b65', 2.6) + path(Q(Z0, -0.02, Z1, 0), '#3f4344', 1.2);
  const [px, pf] = wallAt(Z1 - 0.02, 1), pt = wallAt(Z1, 0)[1] - 40;
  s += path(`M${n(px - 32)} ${n(pf + 6)}V${n(pt)}H${n(px + 32)}V${n(pf + 6)}Z`, '#5f615c', 2.8) + path(`M${n(px + 6)} ${n(pf + 6)}V${n(pt)}H${n(px + 32)}V${n(pf + 6)}Z`, '#3f4344', 0, 'none') + path(`M${n(px - 44)} ${n(pt)}h88v-17h-88Z`, '#77776e', 2.6) + circ(px, pt - 42, 25, '#77776e', 2.8) + path(`M${n(px + 5)} ${n(pt - 66)}A25 25 0 0 1 ${n(px + 5)} ${n(pt - 18)}Q${n(px + 20)} ${n(pt - 42)} ${n(px + 5)} ${n(pt - 66)}Z`, '#4b4f4e', 0, 'none');
  // ivy lies on the coping in a thick fringe and lets down long ragged tongues
  const fall = (z) => 0.13 + 0.2 * Math.max(0, Math.sin(z * 13 + 0.6)) + 0.26 * Math.max(0, Math.sin(z * 5.3 + 1.2)) ** 2 + (z > 2.05 ? 0.4 : 0) + (z < 1.1 ? 0.45 : 0);
  for (const [count, tones, reach, ink] of [[420, LEAVES.back, 1.12, 0], [420, LEAVES.mid, 1, 1.5], [230, [...LEAVES.near, '#4b5637'], 0.8, 1.2]]) for (let i = 0; i < count; i++) {
    const z = lerp(0.96, 2.36, rnd() ** 0.85), v = -0.12 + rnd() ** 1.2 * fall(z) * reach * 1.25, [x, y] = wallAt(z, v), list = [];
    for (let k = 0; k < 4; k++) list.push(leafAt(LEAF.ivy, x + (rnd() - 0.5) * 34 / z, y + k * 13 / z, 180 + (rnd() - 0.5) * 110, (0.72 / z) * (0.7 + rnd() * 0.6)));
    s += mass(list, pick(rnd, tones), ink);
  }
  return s;
}

// Old apple tree: its fruit is gold, and it is counted every night.
function appleTree(rnd) {
  let s = path('M-128 10C-88 -4 -66 -40 -52 -110C-40 -190 -70 -250 -44 -330C-26 -396 -70 -470 -170 -530L-150 -560C-80 -536 -20 -480 4 -446C10 -510 50 -570 132 -620L154 -590C100 -546 58 -470 52 -390C40 -290 74 -220 64 -130C62 -66 96 -24 168 6C120 14 88 0 56 2C30 6 10 18 -20 8C-50 0 -86 18 -128 10Z', '#4a3f40', 3.4)
    + path('M24 4C44 -60 28 -130 32 -200C34 -280 20 -330 32 -400C44 -480 84 -546 142 -604L154 -590C100 -546 58 -470 52 -390C40 -290 74 -220 64 -130C62 -66 96 -24 168 6C120 14 88 0 56 2Z', '#2c2830', 0, 'none');
  let bark = ''; for (let i = 0; i < 90; i++) { const y = -10 - rnd() * 410, x = -36 + rnd() * 82; bark += `M${n(x)} ${n(y)}q${n((rnd() - 0.5) * 16)} ${n(-16)} ${n((rnd() - 0.5) * 12)} ${n(-24 - rnd() * 40)}`; }
  s += path(bark, 'none', 1.5) + path('M-14 -214C-32 -226 -30 -262 -8 -266C14 -262 16 -228 -14 -214Z', INK, 2) + path('M-26 -204C-46 -224 -42 -276 -8 -280C26 -276 28 -222 -8 -202', 'none', 1.6);
  for (const d of ['M-150 -545Q-250 -600 -330 -560', 'M-90 -520Q-180 -640 -270 -700', 'M132 -600Q240 -620 300 -560', 'M60 -520Q80 -690 180 -780', 'M0 -450Q-40 -640 -90 -790']) s += path(d, 'none', 17) + path(d, 'none', 11, '#4a3f40');
  s += thicket(rnd, 170, (r) => { const a = r() * 6.283, q = Math.sqrt(r()); return [Math.cos(a) * q * 440, -720 + Math.sin(a) * q * 250]; }, LEAVES.back, { r: 15, L: 90, ink: 0 });
  s += thicket(rnd, 150, (r) => { const a = r() * 6.283, q = Math.sqrt(r()); return [Math.cos(a) * q * 440, -725 + Math.sin(a) * q * 245]; }, LEAVES.mid, { r: 14, L: 84, ink: 1.5 });
  s += thicket(rnd, 60, (r) => { const a = r() * 6.283, q = Math.sqrt(r()); return [-90 + Math.cos(a) * q * 330, -760 + Math.sin(a) * q * 200]; }, LEAVES.near.slice(0, 2), { r: 13, L: 76, ink: 1.4 });
  for (const [x, y] of [[-350, -590], [-226, -520], [-120, -640], [-300, -740], [20, -560], [70, -700], [210, -540], [-60, -820], [180, -800]]) s += path(`M${x} ${y - 32}q3 -14 -2 -26`, 'none', 2.4) + g(x, y, 0, 1, st.apple(18));
  return s;
}

// Flagstones bending away towards the fountain, half gone under the moss.
const wayX = (z) => 1040 + 255 * Math.min(1, (z - 0.95) / 1.05) ** 0.75, wayY = (z) => VP[1] + 850 / z;
function mossyPath(rnd) {
  const P = (u, z) => [wayX(z) + (u * 330) / z, wayY(z)];
  const edge = (m) => Array.from({ length: 16 }, (_, i) => { const z = lerp(0.95, 2.15, i / 15); return P(m * (1.06 + rnd() * 0.1), z).map(n).join(' '); });
  let s = path(`M${edge(-1).join('L')}L${edge(1).reverse().join('L')}Z`, '#28352a', 2.4);
  for (let r = 0, z = 0.95; z < 2.1; r++) {
    const deep = 0.085 + rnd() * 0.05, k = 3 + (r % 2); let u = -1 + rnd() * 0.12;
    for (let i = 0; i < k && u < 0.94; i++) {
      const w = (2 / k) * (0.72 + rnd() * 0.5), u1 = Math.min(1, u + w), J = () => (rnd() - 0.5) * 0.09, a = [[u + 0.05, z + 0.008], [(u + u1) / 2, z - 0.004], [u1 - 0.05, z + 0.01], [u1 - 0.03, z + deep * 0.5], [u1 - 0.07, z + deep], [(u + u1) / 2, z + deep * 1.05], [u + 0.07, z + deep * 0.98], [u + 0.03, z + deep * 0.5]].map(([p, q]) => P(p + J() * 0.6, q + J() * 0.1));
      if (rnd() > 0.1) s += path(smooth(a), pick(rnd, ['#4d5251', '#565650', '#454b4d', '#5f5c54', '#4a4c49']), 2) + (rnd() > 0.55 ? path(smooth(a), 'url(#hatch)', 0, 'none') : '');
      u = u1;
    }
    z += deep + 0.022;
  }
  // moss creeps in from the edges and lies in cushions on the stones
  for (const [count, tones, k] of [[240, ['#25362a', '#2d4130', '#354a34'], 1], [130, ['#3c5036', '#485a3a', '#56643e'], 0.62]]) for (let i = 0; i < count; i++) {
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
  for (const [x, y] of at) { const t = (y - y0) / (y1 - y0); if (skip(x, y)) continue; s += rnd() > 0.62 ? patch(rnd, x, y, (90 + rnd() * 170) * (0.6 + t), 14 + t * 22, pick(rnd, ['#263529', '#2d3e2d', '#354630', '#3f4c31', '#22302a']), 0.7 + t * 0.6) : tuft(rnd, x, y, 16 + t * 30 + rnd() * 12, pick(rnd, [['#33462f', '#425338'], ['#28392e', '#3a4c36'], ['#47502f', '#5c6240']]), 6); }
  return s;
}

// Wisteria: hanging racemes, wide at the top and thinning to a point.
function raceme(L, rnd, [a, b]) {
  let s = path(`M0 0Q6 ${n(L * 0.5)} 0 ${n(L)}`, 'none', 2);
  for (let i = 0; i < 92; i++) {
    const t = (i / 92) ** 0.85, w = L * 0.15 * (1 - t) ** 0.7 + 3, x = (rnd() - 0.5) * 2 * w, r = 12.5 * (1 - t * 0.6);
    s = `${s}${g(x, L * t, x * 2, 1, path(`M0 ${n(-r * 0.3)}C${n(-r)} ${n(-r * 0.7)} ${n(-r)} ${n(r * 0.6)} 0 ${n(r * 0.8)}C${n(r)} ${n(r * 0.6)} ${n(r)} ${n(-r * 0.7)} 0 ${n(-r * 0.3)}Z`, rnd() > t * 0.7 + 0.15 ? a : b, 1.7))}`;
  }
  return s;
}
export function wisteria(pts, rnd, k, len = 170) {
  let s = st.vine(pts, rnd, { size: 19, gap: 11, w: 10 });
  for (let i = 0; i < k; i++) {
    const t = ((i + 0.5) / k) * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(t)), f = t - j;
    s += g(lerp(pts[j][0], pts[j + 1][0], f), lerp(pts[j][1], pts[j + 1][1], f) + 10, (rnd() - 0.5) * 8, 1, raceme(len * (0.7 + rnd() * 0.6), rnd, i % 3 ? TONES.mauve : ['#9a94a6', '#c2bbc4']));
  }
  return s;
}

// Where everything you can open stands: x, y of the foot, scale, and the box
// the hotspot covers (relative to the foot, before scaling).
export const PLACES = {
  bust: { x: 520, y: 1150, k: 0.98, box: [-184, -790, 372, 800] },
  fountain: { x: 1290, y: 1046, k: 0.98, box: [-335, -575, 670, 620] },
  wolf: { x: 2010, y: 1130, k: 0.9, box: [-178, -622, 366, 632] },
  easel: { x: 850, y: 1290, k: 0.8, box: [-200, -475, 360, 500] },
  samovar: { x: 1700, y: 1316, k: 0.92, box: [-190, -500, 380, 520] },
  book: { x: 1450, y: 1384, k: 0.92, box: [-170, -140, 340, 160] },
};
export const thing = (id, seed = 4) => { const p = PLACES[id]; return g(p.x, p.y, 0, p.k, st[id](rng(seed))); };

export function night() {
  const W = 2400, H = 1500, hor = 660, rnd = rng(23);
  let s = sky(rnd, W, hor, [1392, 268, 88]);
  // forest behind the garden: flat, black, uneven
  for (let x = -20; x < W + 40; x += 26 + rnd() * 34) { const e = Math.min(1, Math.abs(x - 1290) / 900); s += fir(rnd, x, hor + 130, 190 + rnd() * 150 + 330 * e, rnd() > 0.5 ? '#16252a' : '#101a1d', 0.24); }
  s += `<rect y="${hor + 90}" width="${W}" height="${H}" fill="#131d1c"/>`;
  for (const [x, w, y] of [[610, 26, 900], [690, 17, 880], [1862, 24, 900], [1800, 15, 880], [2392, 34, 1000]]) s += trunk(rnd, x, w, y, ['#6f7a7b', '#454f56'], { birch: true });
  // the hedge at the end of the lawn, and what flowers against it
  const line = (y0, y1) => (r) => { const x = 500 + r() * 1950; return [x, lerp(y0, y1, r())]; };
  s += thicket(rnd, 330, line(680, 900), LEAVES.back, { r: 13, L: 74, ink: 0 }) + thicket(rnd, 230, line(700, 900), LEAVES.mid.slice(0, 2), { r: 12, L: 66, ink: 1.3 });
  for (let i = 0; i < 17; i++) { const x = 660 + i * 76 + (rnd() - 0.5) * 60; if (x > 1090 && x < 1500) continue; s += i % 3 ? g(x, 905, 0, 1, spur(rnd, 150 + rnd() * 110, 12, TONES[pick(rnd, ['slate', 'mauve', 'bone'])], TEAL)) : put(rnd, 'foxglove', x, 905, 190 + rnd() * 90, 17, pick(rnd, ['rose', 'mauve', 'bone']), TEAL); }
  s += `<rect width="${W}" height="${hor + 290}" fill="url(#air)"/>`;
  s += gardenWall(rng(31));
  // lawn
  s += path(`M-10 1290Q340 1080 712 915Q980 880 1290 885T2410 915V${H}H-10Z`, '#1f2d26', 1.6);
  const overWall = (x, y) => y - 40 < VP[1] + (VP[0] - x) * 0.52;
  s += turf(rnd, W, 905, 1130, 260, overWall);
  s += mossyPath(rng(8));
  s += g(1290, 925, 0, 1, st.arch(760, 800, rng(9)));
  s += g(2235, 1080, 0, 1.08, appleTree(rng(12)));
  // shrubs that things stand in, behind them
  const clump = (x, y, rx, ry, k, tones, o = {}) => thicket(rnd, k, (r) => { const a = r() * 6.283, q = Math.sqrt(r()); return [x + Math.cos(a) * q * rx, y - ry * 0.4 + Math.sin(a) * q * ry]; }, tones, { r: 13, L: 66, ink: 1.4, ...o });
  s += clump(470, 960, 250, 150, 80, LEAVES.back, { ink: 0 }) + clump(480, 990, 230, 120, 60, LEAVES.mid) + clump(860, 960, 130, 80, 46, LEAVES.mid) + clump(1700, 960, 150, 90, 50, LEAVES.mid) + clump(2010, 985, 260, 110, 80, LEAVES.mid);
  for (const [x, y, h, r, t] of [[330, 1130, 330, 27, 'rose'], [386, 1110, 280, 24, 'bone'], [704, 1040, 290, 24, 'mauve'], [2120, 1070, 330, 26, 'bone'], [2180, 1090, 270, 24, 'mauve'], [1770, 1000, 260, 22, 'rose']]) s += put(rnd, 'foxglove', x, y, h, r, t, OLIVE);
  for (const [x, y, h, r, t] of [[742, 1060, 250, 17, 'slate'], [790, 1050, 200, 15, 'bone'], [1650, 1010, 240, 17, 'slate'], [1712, 1020, 200, 15, 'bone'], [1838, 1040, 270, 18, 'slate']]) s += g(x, y, 0, 1, spur(rnd, h, r, TONES[t], MOSS));
  s += thing('fountain');
  s += thing('bust') + thing('wolf');
  s += turf(rnd, W, 1080, 1330, 300, (x, y) => overWall(x, y - 60) || Math.abs(x - wayX((850 / (y - VP[1])))) < 330 / (850 / (y - VP[1])) + 20 || (Math.abs(x - 1290) < 370 && y < 1100));
  // undergrowth closes over the feet of the plinths and the basin
  for (const [x, y, L, t] of [[372, 1190, 130, MOSS], [650, 1165, 120, OLIVE], [930, 1090, 90, TEAL], [1640, 1090, 96, MOSS], [1880, 1165, 120, OLIVE], [2150, 1180, 140, TEAL], [2330, 1170, 150, MOSS]]) s += fernery(rnd, x, y, L, t, 6);
  s += clump(420, 1185, 80, 34, 14, LEAVES.near) + clump(610, 1175, 70, 30, 12, LEAVES.mid) + clump(955, 1070, 60, 34, 12, LEAVES.near) + clump(1610, 1076, 56, 32, 12, LEAVES.near) + clump(1905, 1150, 70, 30, 12, LEAVES.near) + clump(2120, 1160, 80, 34, 16, LEAVES.mid);
  for (const [x, y, r, t] of [[540, 1200, 74, OLIVE], [2040, 1190, 78, STRAW], [1690, 1130, 60, MOSS]]) s += g(x, y, 0, 1, burdock(rnd, r, t));
  for (const [x, y, h, r, t] of [[300, 1230, 130, 20, 'bone'], [676, 1185, 110, 18, 'wine'], [2240, 1210, 130, 19, 'wine'], [1960, 1200, 90, 16, 'bone']]) s += g(x, y, 0, 1, roses(rnd, h, r, TONES[t], MOSS));
  s += thing('easel') + thing('samovar') + thing('book');
  // a few apples have come down; a lantern was left by the path
  for (const [x, y, r] of [[2216, 1262, 15], [2290, 1290, 16], [2130, 1296, 15], [1900, 1330, 15]]) s += g(x, y, 0, 1, st.apple(r)) + tuft(rnd, x + 10, y + 6, 22, MOSS, 5);
  s += g(990, 1270, 0, 0.78, st.lantern()) + tuft(rnd, 958, 1276, 26, OLIVE, 6) + tuft(rnd, 1026, 1278, 22, MOSS, 6);
  for (const [x, y, k] of [[1530, 1290, 1], [1566, 1304, 0.7], [1500, 1308, 0.6], [640, 1300, 0.9], [606, 1312, 0.6]]) s += g(x, y, 0, k, toadstool(46, 24, '#9a3d2a')) + tuft(rnd, x - 12, y + 4, 18, MOSS, 4);
  const taken = (x, y) => Object.values(PLACES).some(({ x: a, y: b, k, box: [l, t, w, h] }) => x > a + l * k - 20 && x < a + (l + w) * k + 20 && y > b + t * k && y < b + (t + h) * k);
  for (let i = 0; i < 190; i++) { const y = lerp(1000, 1440, rnd()), x = rnd() * W; if (overWall(x, y - 70) || taken(x, y)) continue; const z = 850 / (y - VP[1]); if (Math.abs(x - wayX(z)) < 340 / z) continue; s += g(x, y, 0, 1, star(rnd, 4 + ((y - 1000) / 440) * 6, TONES[pick(rnd, ['bone', 'bone', 'bone', 'gold', 'slate'])])); }
  for (const [x, y] of [[752, 1290], [800, 1308], [905, 1300], [950, 1290], [1600, 1322], [1660, 1332], [1740, 1334], [1800, 1326], [1372, 1386], [1420, 1396], [1480, 1392], [1530, 1384]]) s += tuft(rnd, x, y, 34 + rnd() * 16, pick(rnd, [OLIVE, MOSS, STRAW]), 7);
  // foreground: nearly black, taller at the sides, flowers standing out of it
  const rise = (x) => Math.max(0, Math.abs((x - 1130) / 1200) - 0.18);
  s += thicket(rnd, 260, (r) => { const x = r() * W, e = rise(x); return [x, H + 10 - r() * (30 + e * 230)]; }, LEAVES.back, { r: 17, L: 96, ink: 0 });
  for (let i = 0; i < 24; i++) { const x = (i / 23) * W, e = rise(x); if (e < 0.12) continue; s += fernery(rnd, x + rnd() * 40, H + 20 - e * 60, 110 + e * 170, pick(rnd, [MOSS, TEAL, ['#22332b', '#33473a']]), 6); }
  for (let i = 0; i < 30; i++) { const x = (i / 29) * W + (rnd() - 0.5) * 50, e = rise(x); if (e < 0.2 || (x > 1540 && x < 1890)) continue; const h = 190 + e * 260 + rnd() * 60, y = H + 10 - rnd() * 40; s += i % 4 === 0 ? put(rnd, 'foxglove', x, y, h * 1.05, 26, pick(rnd, ['wine', 'bone', 'mauve', 'rose']), OLIVE) : i % 4 === 1 ? g(x, y, 0, 1, spur(rnd, h, 19, TONES[pick(rnd, ['slate', 'bone', 'mauve'])], MOSS)) : i % 4 === 2 ? g(x, y, 0, 1, roses(rnd, h * 0.7, 24, TONES[pick(rnd, ['wine', 'bone', 'wine', 'rose'])], OLIVE)) : put(rnd, pick(rnd, ['lily', 'iris']), x, y, h * 0.85, 30, pick(rnd, ['bone', 'mauve']), OLIVE); }
  s += thicket(rnd, 120, (r) => { const x = r() * W, e = rise(x); return [x, H + 20 - r() * (16 + e * 130)]; }, LEAVES.mid, { r: 15, L: 84, ink: 1.4 });
  for (let i = 0; i < 100; i++) { const x = rnd() * W; s += tuft(rnd, x, H + 12, 44 + rise(x) * 80, ['#141f1c', '#1c2923', '#25342a'], 6); }
  // wisteria over the wall, and a little from the tree's side
  s += wisteria([[-40, 40], [120, 8], [300, 50], [470, 18], [640, 66]], rng(8), 9, 200) + wisteria([[2440, 30], [2300, 4], [2170, 36]], rng(15), 3, 140);
  return finer(svg(W, H, `<rect width="100%" height="100%" fill="#101722"/><g filter="url(#hand)">${s}</g>`), 0.8);
}

// Night light and paper grain, laid over the flat colour.
export async function print(sharp, svgText, W, H, light) {
  const shade = svg(W, H, `<defs><radialGradient id="r" cx=".46" cy=".46" r=".78"><stop offset=".3" stop-color="#fff"/><stop offset="1" stop-color="#6b6d84"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#r)"/>`);
  const glow = svg(W, H, `<defs>${light.map(([x, y, r, c, o], i) => `<radialGradient id="g${i}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}</defs>${light.map((_, i) => `<rect width="100%" height="100%" fill="url(#g${i})"/>`).join('')}`);
  const rnd = rng(5), px = Buffer.alloc(W * H * 4);
  for (let i = 0; i < px.length; i += 4) { const v = 128 + (rnd() + rnd() - 1) * 74; px[i] = px[i + 1] = px[i + 2] = v; px[i + 3] = 255; }
  const grain = await sharp(px, { raw: { width: W, height: H, channels: 4 } }).blur(0.6).png().toBuffer();
  // Watercolour never dries flat.
  const wash = svg(W, H, `<filter id="v" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".007" numOctaves="4" seed="8"/><feColorMatrix values=".62 0 0 0 .2  .62 0 0 0 .2  .62 0 0 0 .2  0 0 0 0 1"/></filter><rect width="100%" height="100%" filter="url(#v)"/>`);
  return sharp(await sharp(Buffer.from(svgText)).resize(W, H).modulate({ saturation: 0.86 }).png().toBuffer()).composite([
    { input: Buffer.from(svg(W, H, '<rect width="100%" height="100%" fill="#efe6cf"/>')), blend: 'multiply' }, { input: Buffer.from(shade), blend: 'multiply' }, { input: Buffer.from(glow), blend: 'screen' }, { input: Buffer.from(wash), blend: 'soft-light' }, { input: grain, blend: 'soft-light' }]);
}

// Thin ink: closer to an engraving than to a colouring book.
export const finer = (s, k = 0.56) => s.replace(/stroke-width="([\d.]+)"/g, (m, w) => (w > 4.2 ? m : `stroke-width="${Math.round(w * k * 100) / 100}"`));

const hatch = (id, gap, w) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0H${gap}" stroke="${INK}" stroke-width ="${w}" opacity=".55"/></pattern>`;
// Nothing drawn by hand is quite straight: every contour wanders a little.
const HAND = '<filter id="hand" filterUnits="userSpaceOnUse" x="0" y="0" width="2400" height="1500"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>';
const DEFS = `<defs>${HAND}${hatch('hatch', 6, 1.5)}${hatch('hatch-head', 17, 4)}<linearGradient id="air" x2="0" y2="1"><stop offset=".3" stop-color="#141d2a" stop-opacity="0"/><stop offset=".72" stop-color="#141d2a" stop-opacity=".62"/><stop offset="1" stop-color="#141d2a" stop-opacity=".1"/></linearGradient></defs>`;
export const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${DEFS}${body}</svg>`;
