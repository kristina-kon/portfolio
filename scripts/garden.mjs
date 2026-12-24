import { INK, rng, n, path, circ, cloud, fir, plant, flowers, leaf, fern, g, pol, scallop } from './lib.mjs';
import * as st from './statues.mjs';

// A garden seen by the moon: whites, wine and dusk, and very little else.
export const TONES = {
  wine: ['#5e1f26', '#7c353a', '#3f151c'],
  bone: ['#cfc6b2', '#a59c89', '#8a7a5c'],
  rose: ['#83605c', '#a08480', '#5e3a3c'],
  mauve: ['#4e4660', '#726a86', '#a59c89'],
  slate: ['#3a4a61', '#61738a', '#a9b0ae'],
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
  let s = st.vine(pts, rnd, { size: 26, gap: 17, w: 11 });
  for (let i = 0; i < k; i++) {
    const t = ((i + 0.5) / k) * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(t)), f = t - j;
    s += g(lerp(pts[j][0], pts[j + 1][0], f), lerp(pts[j][1], pts[j + 1][1], f) + 10, (rnd() - 0.5) * 8, 1, raceme(len * (0.7 + rnd() * 0.6), rnd, i % 3 ? TONES.mauve : ['#8f889a', '#b9b2bd']));
  }
  return s;
}

// An old garden wall with ivy pouring over the coping. Right edge at x1.
function ivyWall(rnd, x1, top, foot) {
  let s = path(`M-20 ${foot}V${top}H${x1}V${foot}Z`, '#4a4b4a', 3);
  for (let y = top, r = 0; y < foot; y += 46, r++) for (let x = -20 - (r % 2) * 60; x < x1; x += 112 + ((r * 37) % 30)) {
    const a = Math.max(-20, x), b = Math.min(x1, x + 108);
    if (b - a > 14) s += path(`M${a + 2} ${n(y + 3 + rnd() * 2)}H${n(b - 2)}V${n(y + 43 - rnd() * 3)}H${a + 2}Z`, ['#5d5d59', '#555652', '#66655f', '#4f514f'][Math.floor(rnd() * 4)], 1.8) + (rnd() > 0.45 ? path(`M${a + 2} ${y + 4}H${n(b - 2)}V${y + 42}H${a + 2}Z`, 'url(#hatch)', 0, 'none') : '');
  }
  s += path(`M-20 ${top - 30}H${x1 + 16}V${top}H-20Z`, '#7b7a72', 3) + path(`M-20 ${top - 12}H${x1 + 16}V${top}H-20Z`, 'url(#hatch)', 0, 'none');
  // pillar with a stone ball
  s += path(`M${x1 - 78} ${foot}V${top - 60}H${x1 + 8}V${foot}Z`, '#6d6c66', 3) + path(`M${x1 - 28} ${foot}V${top - 60}H${x1 + 8}V${foot}Z`, 'url(#hatch)', 0, 'none');
  for (let y = top - 6; y < foot; y += 58) s += path(`M${x1 - 78} ${y}H${x1 + 8}`, 'none', 2);
  s += path(`M${x1 - 92} ${top - 84}H${x1 + 22}V${top - 58}H${x1 - 92}Z`, '#8b897f', 3) + path(`M${x1 - 54} ${top - 84}Q${x1 - 48} ${top - 98} ${x1 - 54} ${top - 106}H${x1 - 16}Q${x1 - 22} ${top - 98} ${x1 - 16} ${top - 84}Z`, '#7b7a72', 2.6) + circ(x1 - 35, top - 138, 36, '#8b897f', 3) + path(`M${x1 - 30} ${top - 173}A36 36 0 0 1 ${x1 - 30} ${top - 103}Q${x1 - 6} ${top - 138} ${x1 - 30} ${top - 173}Z`, 'url(#hatch)', 0, 'none');
  // ivy: thick along the top, thinning in tongues towards the ground
  const tongues = [0.95, 0.7, 0.88, 0.5, 0.74, 0.36, 0.55, 0.3], leaves = [];
  for (let i = 0; i < 1150; i++) {
    const u = rnd(), x = u * (x1 + 26) - 16, d = tongues[Math.min(7, Math.floor(u * 8))] * lerp(0.8, 1, Math.sin(u * 50) * 0.5 + 0.5), v = rnd() ** 1.35 * d;
    leaves.push([v, x, top - 34 + v * (foot - top)]);
  }
  const greens = [['#20352b', '#2f4838'], ['#273d2e', '#3b553c'], ['#1a2d28', '#263e34'], ['#34462f', '#4d5f3d']];
  for (const [v, x, y] of leaves.sort((a, b) => b[0] - a[0])) s += g(x, y, 180 + (rnd() - 0.5) * 90, 0.7 + rnd() * 0.5, st.ivyLeaf(27, ...greens[Math.floor(rnd() * 4)]));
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
  for (const [c, t] of [['#141c27', 0.22], ['#1b2631', 0.42], ['#27333a', 0.6], ['#323a3e', 0.75], ['#434646', 0.87], ['#575149', 0.955]]) {
    let d = `M-10 ${hor + 60}V${n(hor * t)}`;
    for (let x = 0; x <= W; x += W / 5) d += `q${n(W / 20)} ${n(-14 - rnd() * 14)} ${n(W / 10)} 0t${n(W / 10)} 0`;
    s += path(d + `V${hor + 60}Z`, c, 1.4);
  }
  for (let i = 0; i < 26; i++) s += `<circle cx="${n(rnd() * W)}" cy="${n(rnd() * hor * 0.45)}" r="${n(1 + rnd() * 1.8)}" fill="#b9ab8a"/>`;
  return s + circ(mx, my, mr * 1.5, '#1d2731', 0) + circ(mx, my, mr * 1.22, '#26323b', 0) + circ(mx, my, mr, '#cbc2a8', 1.4) + path(`M${mx - mr * 0.3} ${my - mr * 0.5}q${mr * 0.3} ${-mr * 0.2} ${mr * 0.5} 0t${mr * 0.3} ${mr * 0.5}q${-mr * 0.5} ${mr * 0.1} ${-mr * 0.6} ${-mr * 0.2}Z`, '#b9b098', 0);
}

// ---- Garden plants with a shape of their own; foot at 0,0 ------------
const lerp = (a, b, t) => a + (b - a) * t;
const stalk = (h, bend, green, w = 7) => path(`M0 0Q${n(bend * 0.2)} ${n(-h * 0.5)} ${n(bend)} ${n(-h)}`, 'none', w + 4) + path(`M0 0Q${n(bend * 0.2)} ${n(-h * 0.5)} ${n(bend)} ${n(-h)}`, 'none', w, green);
const along = (h, bend, t) => [2 * (1 - t) * t * bend * 0.2 + t * t * bend, -h * t];
const lobed = (r, a, b) => { let d = ''; for (let i = 0; i <= 5; i++) { const t = -2.7 + i * 1.08 - Math.PI / 2 + 0.01, x = Math.cos(t), y = Math.sin(t); d += i ? `Q${n(x * r * 1.25 - y * -r * 0.35)} ${n(y * r * 1.25 + x * -r * 0.35)} ${n(x * r)} ${n(y * r)}` : `M0 ${n(r * 0.4)}L${n(x * r)} ${n(y * r)}`; } return path(d + 'Z', a, 2.2) + path(`M0 ${n(r * 0.4)}V${n(-r * 0.8)}M0 0L${n(-r * 0.7)} ${n(-r * 0.4)}M0 0L${n(r * 0.7)} ${n(-r * 0.4)}`, 'none', 1.4, b); };

const PLANTS = {
  // the flower of every village fence
  hollyhock(h, r, T, G, rnd) {
    const bend = (rnd() - 0.5) * h * 0.12; let s = stalk(h, bend, G[0], 8), f = '';
    for (let i = 0; i < 5; i++) { const m = i % 2 ? 1 : -1, [x, y] = along(h, bend, 0.06 + i * 0.09); s += g(x + m * r * 1.1, y, m * (50 - i * 6), 1, lobed(r * (1.5 - i * 0.16), G[0], G[1])); }
    for (let i = 0; i < 9; i++) { const t = 0.42 + i * 0.062, [x, y] = along(h, bend, t), k = r * (1.05 - i * 0.085), m = i % 2 ? 1 : -1;
      f += g(x + m * k * 0.55, y, m * 14, 1, i > 6 ? circ(0, 0, k * 0.6, G[1]) + path(`M${n(-k * 0.3)} 0q${n(k * 0.3)} ${n(-k * 0.5)} ${n(k * 0.6)} 0`, 'none', 1.4) : path(scallop(k * 0.86, 5, 0.34, i), T[0], 2.2) + path(scallop(k * 0.56, 5, 0.3, i), T[1], 1.4) + path([0, 1, 2, 3, 4].map((v) => `M0 0L${pol(k * 0.8, i + v * 1.257 + 0.63).join(' ')}`).join(''), 'none', 1.2) + circ(0, 0, k * 0.2, T[2], 1.4)); }
    return s + f;
  },
  delphinium(h, r, T, G, rnd) {
    const bend = (rnd() - 0.5) * h * 0.14; let s = stalk(h, bend, G[0], 6);
    for (let i = 0; i < 7; i++) { const m = i % 2 ? 1 : -1, [x, y] = along(h, bend, 0.05 + i * 0.05); s += g(x, y, m > 0 ? -25 : -155, 1, leaf(r * 2, r * 0.4 * m, G[0], G[1])); }
    for (let i = 0; i < 19; i++) { const t = lerp(0.38, 1, i / 18), [x, y] = along(h, bend, t), w = r * 0.85 * (1 - (i / 19) ** 1.6) + 3;
      for (const m of i % 2 ? [-1, 1] : [0]) s += g(x + m * w * 0.62, y, m * 20, 1, [0, 72, 144, 216, 288].map((a) => g(0, 0, a, 1, path(`M0 0C${n(-w * 0.3)} ${n(-w * 0.25)} ${n(-w * 0.2)} ${n(-w * 0.62)} 0 ${n(-w * 0.62)}C${n(w * 0.2)} ${n(-w * 0.62)} ${n(w * 0.3)} ${n(-w * 0.25)} 0 0Z`, a % 144 ? T[0] : T[1], 1.4))).join('') + circ(0, 0, w * 0.13, T[2], 1.2)); }
    return s;
  },
  // heavy, many-petalled, slightly bowed
  peony(h, r, T, G, rnd) {
    const bend = (rnd() - 0.5) * h * 0.4; let s = stalk(h, bend, G[0], 6);
    for (let i = 0; i < 6; i++) { const m = i % 2 ? 1 : -1, [x, y] = along(h, bend, 0.2 + i * 0.12); for (const q of [-26, 0, 26]) s += g(x, y, (m > 0 ? -24 : -156) + q, 1, leaf(r * (1.5 - i * 0.08), r * 0.24 * m, G[0], G[1])); }
    let f = '';
    for (let i = 0; i < 9; i++) f += g(0, 0, i * 40, 1, path(`M0 0C${n(-r * 0.55)} ${n(-r * 0.4)} ${n(-r * 0.5)} ${n(-r * 1.12)} ${n(-r * 0.08)} ${n(-r * 1.08)}Q0 ${n(-r)} ${n(r * 0.08)} ${n(-r * 1.08)}C${n(r * 0.5)} ${n(-r * 1.12)} ${n(r * 0.55)} ${n(-r * 0.4)} 0 0Z`, i % 2 ? T[1] : T[0], 2) + path(`M0 ${n(-r * 0.4)}V${n(-r * 0.9)}M${n(-r * 0.12)} ${n(-r * 0.5)}L${n(-r * 0.2)} ${n(-r * 0.9)}M${n(r * 0.12)} ${n(-r * 0.5)}L${n(r * 0.2)} ${n(-r * 0.9)}`, 'none', 1.1));
    for (const [k, l, c] of [[0.72, 9, 0], [0.58, 8, 1], [0.44, 7, 0], [0.3, 6, 1], [0.16, 5, 2]]) f += path(scallop(r * k, l, 0.24, k * 9), T[c], 1.8);
    return s + g(bend, -h, bend * 0.12, 1, f);
  },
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
  hosta(h, r, T, G, rnd) {
    let s = '';
    for (let i = 0; i < 9; i++) { const a = [-168, -12, -150, -30, -130, -50, -110, -70, -90][i], L = h * (0.75 + rnd() * 0.3); s += g(0, 0, a, 1, leaf(L, L * 0.36, G[1], '#6d7a4c', 2.4) + path(`M${n(L * 0.2)} ${n(-L * 0.12)}Q${n(L * 0.6)} ${n(-L * 0.26)} ${n(L * 0.9)} ${n(-L * 0.04)}M${n(L * 0.2)} ${n(L * 0.1)}Q${n(L * 0.6)} ${n(L * 0.2)} ${n(L * 0.9)} ${n(L * 0.03)}`, 'none', 1.3)); }
    return s;
  },
  hydrangea(h, r, T, G, rnd) {
    let s = '';
    for (let i = 0; i < 10; i++) s += g((rnd() - 0.5) * r * 2, -h * rnd() * 0.6, -170 + rnd() * 160, 1, leaf(r * 1.7, r * 0.5, G[0], G[1]));
    for (const [x, y, k] of [[-0.9, 0.55, 0.8], [0.95, 0.6, 0.85], [0, 1, 1]]) { let b = circ(0, 0, r * k, T[0]); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = r * k * Math.sqrt((i + 0.5) / 26); b += g(Math.cos(a) * q, Math.sin(a) * q, i * 40, r * k * 0.0105, [0, 90, 180, 270].map((v) => g(0, 0, v, 1, path('M0 0C-14 -8 -14 -24 0 -26C14 -24 14 -8 0 0Z', i % 3 ? T[1] : T[0], 2.6))).join('') + circ(0, 0, 4, T[2], 1.6)); } s += g(x * r, -h * y, 0, 1, b); }
    return s;
  },
};
const COLD = ['slate', 'mauve'], WARM = ['wine', 'rose', 'bone'];
const put = (rnd, name, x, y, h, r, tone, green, k = 1) => g(x, y, 0, k, PLANTS[name](h, r, TONES[tone], green, rnd));

// Old apple tree with golden apples.
function appleTree(rnd) {
  let s = path('M-60 0C-34 -120 -58 -230 -20 -330C10 -410 -30 -480 -110 -560L-84 -574C-20 -520 20 -480 26 -440C50 -500 110 -530 170 -560L184 -540C110 -490 62 -430 56 -350C40 -230 60 -110 88 0Z', '#3f3232', 4) + path('M-30 -20C-10 -140 -30 -220 4 -330M30 -10C20 -120 20 -230 36 -340M50 -20C44 -80 38 -120 38 -160', 'none', 2.4) + path('M-10 -210C-24 -224 -20 -250 -4 -252C12 -250 14 -224 -10 -210Z', INK, 2);
  s += st.vine([[-52, 0], [-30, -110], [-46, -220], [6, -330], [-20, -430], [-80, -540]], rnd, { size: 24, gap: 15 }) + st.vine([[70, 0], [48, -90], [66, -190], [30, -300]], rnd, { size: 22, gap: 17 });
  let l = path('M-370 -640C-420 -800 -230 -900 -90 -900C60 -960 260 -900 340 -790C420 -690 330 -560 230 -560C140 -480 -40 -500 -120 -500C-260 -470 -350 -540 -370 -640Z', '#14211e', 0), f = '';
  for (let i = 0; i < 330; i++) { const a = rnd() * 6.3, q = Math.sqrt(rnd()), x = Math.cos(a) * q * 380, y = -690 + Math.sin(a) * q * 235; const [c, d] = [['#1d3029', '#2b4334'], ['#253a2c', '#3a4f36'], ['#182924', '#263b30']][i % 3]; l += g(x, y, rnd() * 360, 1, leaf(58 + rnd() * 26, 17, c, d, 1.8)); }
  for (const [x, y] of [[-270, -590], [-150, -740], [-60, -580], [90, -650], [210, -600], [-330, -700], [20, -510]]) f += g(x, y + 40, 0, 1, st.apple(20));
  return s + l + f;
}

function hedge(rnd, x0, x1, y, h, step) {
  let d = `M${x0} ${y}V${y - h}`, l = '';
  for (let x = x0; x < x1; x += step) d += `Q${x + step / 2} ${n(y - h - 26 - rnd() * 14)} ${x + step} ${y - h}`;
  for (let i = 0; i < (x1 - x0) * h / 520; i++) l += g(x0 + rnd() * (x1 - x0), y - rnd() * h, rnd() * 360, 1, leaf(24 + rnd() * 12, 8, '#1f332b', '#2d4636', 1.2));
  return path(d + `V${y}Z`, '#1a2b26', 3) + l;
}

// Where everything you can open stands: x, y of the foot, scale, and the box
// the hotspot covers (relative to the foot, before scaling).
export const PLACES = {
  bust: { x: 610, y: 1130, k: 1.02, box: [-165, -745, 330, 760] },
  fountain: { x: 1200, y: 1010, k: 1.06, box: [-335, -555, 670, 600] },
  wolf: { x: 1800, y: 1120, k: 0.98, box: [-170, -615, 350, 625] },
  easel: { x: 905, y: 1290, k: 0.86, box: [-140, -465, 280, 480] },
  samovar: { x: 1500, y: 1262, k: 0.9, box: [-160, -375, 290, 390] },
  book: { x: 1200, y: 1330, k: 1.02, box: [-132, -46, 264, 96] },
};
export const thing = (id, seed = 4) => { const p = PLACES[id]; return g(p.x, p.y, 0, p.k, st[id](rng(seed))); };

export function night() {
  const W = 2400, H = 1500, hor = 700, rnd = rng(23);
  const pick = (list) => list[Math.floor(rnd() * list.length)];
  const green = (set, a, b) => set[Math.floor(rnd() * 3)].map((c, j) => (j ? b : a));
  let s = sky(rnd, W, hor, 1330, 262, 92);
  s += cloud(1500, 330, 620, rnd, '#262f37', '#454e52') + cloud(640, 200, 700, rnd, '#1d2730', '#37424a') + cloud(1980, 190, 560, rnd, '#1d2730', '#37424a') + cloud(860, 470, 560, rnd, '#2f363a', '#50555a');
  for (let x = -20; x < W + 40; x += 30 + rnd() * 30) { const e = Math.abs((x / W) * 2 - 1); s += fir(x, hor + 60, 150 + rnd() * 120 + 260 * e, rnd() > 0.5 ? '#141e1f' : '#10191c'); }
  s += `<rect y="${hor}" width="${W}" height="${H - hor}" fill="#1a2b26"/>`;
  s += hedge(rnd, -20, W + 20, hor + 140, 170, 74);
  for (const [x, w] of [[74, 38], [262, 28]]) s += `<g opacity=".5">${birch(x, -10, 900, w, rnd)}</g>`;
  // back border, then a veil of night air to push it away
  for (let i = 0; i < 26; i++) { const x = 20 + i * 94 + (rnd() - 0.5) * 40, e = Math.abs((x / W) * 2 - 1); s += put(rnd, ['foxglove', 'hollyhock', 'delphinium', 'foxglove'][i % 4], x, hor + 200, 230 + rnd() * 90 + e * 80, 25, pick([...COLD, ...WARM]), green(DARK, '#22342c', '#33493a')); }
  s += `<rect width="${W}" height="${hor + 260}" fill="url(#air)"/>`;
  s += ivyWall(rng(31), 452, 430, 985);
  // lawn and paving
  s += path(`M-10 ${hor + 250}Q300 ${hor + 262} 600 ${hor + 200}Q900 ${hor + 168} 1200 ${hor + 176}T${W + 10} ${hor + 190}V${H}H-10Z`, '#1a2a26', 2.4);
  for (let i = 0; i < 620; i++) { const x = rnd() * W, y = hor + 230 + rnd() * 600; s += path(`M${n(x)} ${n(y)}q-3 -12 -8 -18M${n(x)} ${n(y)}q1 -14 4 -22M${n(x)} ${n(y)}q5 -9 11 -13`, 'none', 2, rnd() > 0.5 ? '#273c31' : '#334634'); }
  s += path(`M1040 ${hor + 200}C1000 ${hor + 420} 860 ${hor + 560} 640 ${H + 10}H1790C1560 ${hor + 560} 1420 ${hor + 420} 1360 ${hor + 200}Z`, '#23282a', 3);
  for (let r = 0; r < 11; r++) { const t = r / 11, t2 = (r + 1) / 11, y = lerp(hor + 208, H + 20, t ** 1.35), y2 = lerp(hor + 208, H + 20, t2 ** 1.35) - 6, e = (v) => [lerp(1050, 660, v ** 1.7), lerp(1350, 1770, v ** 1.7)], [a, b] = e(t), [c, d] = e(t2), k = 5 + (r % 2);
    for (let i = 0; i < k; i++) { const j = (v) => (v + (r % 2 ? 0 : 0.12)) / (k + 0.12), p = (l, r2, v) => lerp(l, r2, Math.min(1, j(v))), G = 4; const d2 = `M${n(p(a, b, i) + G)} ${n(y + rnd() * 5)}L${n(p(a, b, i + 1) - G)} ${n(y + rnd() * 5)}L${n(p(c, d, i + 1) - G)} ${n(y2 - rnd() * 5)}L${n(p(c, d, i) + G)} ${n(y2 - rnd() * 5)}Z`; s += path(d2, pick(['#4b4c4a', '#434646', '#555450', '#474642']), 2.4) + (rnd() > 0.5 ? path(d2, 'url(#hatch)', 0, 'none') : ''); } }
  // arch with climbing roses, the fountain inside it
  s += g(1200, 915, 0, 1, st.arch(880, 830, rng(9)));
  s += g(2190, 1080, 0, 1.12, appleTree(rng(12)));
  for (const [nm, x, y, h, r, t] of [['hydrangea', 800, 925, 110, 44, 'slate'], ['hydrangea', 1600, 925, 110, 44, 'mauve'], ['iris', 700, 960, 210, 40, 'mauve'], ['foxglove', 400, 1010, 430, 40, 'rose'], ['foxglove', 330, 1030, 350, 36, 'bone'], ['foxglove', 482, 985, 380, 36, 'mauve'], ['hollyhock', 1945, 985, 350, 36, 'wine'], ['lily', 1660, 985, 260, 38, 'bone'], ['foxglove', 2050, 1010, 400, 38, 'bone'], ['foxglove', 2110, 1030, 330, 34, 'mauve']]) s += put(rnd, nm, x, y, h, r, t, green(MID, '#263c30', '#3b5439'));
  s += thing('fountain') + thing('bust') + thing('wolf');
  // beds around the plinths
  for (const [x0, x1, y] of [[20, 500, 1200], [730, 800, 1150], [1610, 1690, 1150], [1950, 2400, 1200]]) for (let x = x0; x < x1; x += 62) s += put(rnd, pick(['peony', 'iris', 'peony', 'lily', 'hydrangea']), x, y + rnd() * 40, 120 + rnd() * 110, 34, pick([...WARM, 'bone', 'mauve', 'slate']), green(MID, '#283e31', '#435a3c'));
  s += put(rnd, 'hosta', 500, 1190, 120, 0, 'bone', NEAR[0]) + put(rnd, 'hosta', 1930, 1190, 130, 0, 'bone', NEAR[2]) + put(rnd, 'hosta', 720, 1180, 90, 0, 'bone', NEAR[2]) + put(rnd, 'hosta', 1690, 1180, 90, 0, 'bone', NEAR[0]);
  // things left lying about
  s += g(1330, 1190, 0, 0.8, st.lantern());
  for (const [x, y, r] of [[1985, 1296, 18], [2058, 1322, 19], [1408, 1350, 17]]) s += g(x, y, 0, 1, st.apple(r));
  s += thing('easel') + thing('samovar');
  // foreground, high at the sides and low in the middle
  const near = [];
  for (let i = 0; i < 46; i++) { const x = (i / 45) * (W + 80) - 40, e = Math.abs((x / W) * 2 - 1), nm = ['hosta', 'peony', 'iris', 'lily', 'hydrangea', 'peony', 'foxglove', 'delphinium'][Math.floor(rnd() * (e > 0.62 ? 8 : e > 0.35 ? 3 : 1))]; near.push([rnd(), nm, x, e]); }
  s += brush(rnd, W, H - 10, 130, NEAR, 90, 2.1).replace(/<rect[^>]*>/, '') + thing('book');
  for (const [, nm, x, e] of near.sort((a, b) => a[0] - b[0])) s += put(rnd, nm, x, H + 30, ({ hosta: 120, peony: 170, iris: 200, lily: 250, hydrangea: 200, foxglove: 400, delphinium: 380 })[nm] * (0.72 + e * 0.65), ({ hydrangea: 64, peony: 58 })[nm] || 46, nm === 'delphinium' ? pick(COLD) : pick([...WARM, 'bone', 'mauve']), green(NEAR, '#2a4034', '#4f6242'));
  // wisteria over everything, from the left and a little from the right
  s += wisteria([[-40, 60], [120, 24], [300, 66], [470, 30], [640, 78]], rng(8), 9, 210) + wisteria([[2440, 40], [2290, 10], [2130, 44]], rng(15), 4, 150);
  return finer(svg(W, H, s));
}

// Night light and paper grain, laid over the flat colour.
export async function print(sharp, svgText, W, H, light) {
  const shade = svg(W, H, `<defs><radialGradient id="r" cx=".46" cy=".46" r=".78"><stop offset=".22" stop-color="#fff"/><stop offset="1" stop-color="#565670"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#r)"/>`);
  const glow = svg(W, H, `<defs>${light.map(([x, y, r, c, o], i) => `<radialGradient id="g${i}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}</defs>${light.map((_, i) => `<rect width="100%" height="100%" fill="url(#g${i})"/>`).join('')}`);
  const rnd = rng(5), px = Buffer.alloc(W * H * 4);
  for (let i = 0; i < px.length; i += 4) { const v = 128 + (rnd() + rnd() - 1) * 74; px[i] = px[i + 1] = px[i + 2] = v; px[i + 3] = 255; }
  const grain = await sharp(px, { raw: { width: W, height: H, channels: 4 } }).blur(0.6).png().toBuffer();
  return sharp(await sharp(Buffer.from(svgText)).resize(W, H).modulate({ saturation: 0.84 }).png().toBuffer()).composite([
    { input: Buffer.from(shade), blend: 'multiply' }, { input: Buffer.from(glow), blend: 'screen' }, { input: grain, blend: 'soft-light' }]);
}

// Thin ink: closer to an engraving than to a colouring book.
export const finer = (s, k = 0.56) => s.replace(/stroke-width="([\d.]+)"/g, (m, w) => (w > 4.2 ? m : `stroke-width="${Math.round(w * k * 100) / 100}"`));

const hatch = (id, gap, w) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0H${gap}" stroke="${INK}" stroke-width ="${w}" opacity=".55"/></pattern>`;
const DEFS = `<defs>${hatch('hatch', 6, 1.5)}${hatch('hatch-head', 17, 4)}<linearGradient id="air" x2="0" y2="1"><stop offset=".3" stop-color="#141d2a" stop-opacity="0"/><stop offset=".72" stop-color="#141d2a" stop-opacity=".62"/><stop offset="1" stop-color="#141d2a" stop-opacity=".1"/></linearGradient></defs>`;
export const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${DEFS}${body}</svg>`;
