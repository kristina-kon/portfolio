import { INK, rng, n, path, circ, cloud, fir, plant, flowers, leaf, fern, g } from './lib.mjs';
import * as st from './statues.mjs';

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
      f += g(x + m * k * 0.55, y, m * 14, 1, i > 6 ? circ(0, 0, k * 0.6, G[1]) + path(`M${n(-k * 0.3)} 0q${n(k * 0.3)} ${n(-k * 0.5)} ${n(k * 0.6)} 0`, 'none', 1.4) : flowers.rosette(k, [T[0], T[1], T[2]])); }
    return s + f;
  },
  delphinium(h, r, T, G, rnd) {
    const bend = (rnd() - 0.5) * h * 0.14; let s = stalk(h, bend, G[0], 6);
    for (let i = 0; i < 7; i++) { const m = i % 2 ? 1 : -1, [x, y] = along(h, bend, 0.05 + i * 0.05); s += g(x, y, m > 0 ? -25 : -155, 1, leaf(r * 2, r * 0.4 * m, G[0], G[1])); }
    for (let i = 0; i < 19; i++) { const t = lerp(0.38, 1, i / 18), [x, y] = along(h, bend, t), w = r * 0.85 * (1 - (i / 19) ** 1.6) + 3;
      for (const m of i % 2 ? [-1, 1] : [0]) s += g(x + m * w * 0.62, y, m * 20, 1, [0, 72, 144, 216, 288].map((a) => g(0, 0, a, 1, path(`M0 0C${n(-w * 0.3)} ${n(-w * 0.25)} ${n(-w * 0.2)} ${n(-w * 0.62)} 0 ${n(-w * 0.62)}C${n(w * 0.2)} ${n(-w * 0.62)} ${n(w * 0.3)} ${n(-w * 0.25)} 0 0Z`, a % 144 ? T[0] : T[1], 1.4))).join('') + circ(0, 0, w * 0.13, T[2], 1.2)); }
    return s;
  },
  sunflower(h, r, T, G, rnd) {
    const bend = (rnd() - 0.5) * h * 0.3; let s = stalk(h, bend, G[0], 11);
    for (let i = 0; i < 5; i++) { const m = i % 2 ? 1 : -1, [x, y] = along(h, bend, 0.16 + i * 0.15); s += g(x, y, m > 0 ? -14 : -166, 1, leaf(r * 1.9, r * 0.75 * m, G[0], G[1])); }
    let f = ''; for (const [k, L, w, c] of [[20, 1.35, 0.2, '#8f5a26'], [20, 1.18, 0.18, '#c08a3a']]) for (let i = 0; i < k; i++) f += g(0, 0, (i / k) * 360 + (L > 1.2 ? 9 : 0), 1, path(`M${n(r * 0.5)} 0C${n(r * 0.7)} ${n(-r * w)} ${n(r * 1.05)} ${n(-r * w)} ${n(r * L)} 0C${n(r * 1.05)} ${n(r * w)} ${n(r * 0.7)} ${n(r * w)} ${n(r * 0.5)} 0Z`, c, 1.6));
    f += circ(0, 0, r * 0.64, '#3a2622') + circ(0, 0, r * 0.4, '#5f3a22', 1.6); for (let i = 0; i < 46; i++) { const a = i * 2.4, q = r * 0.6 * Math.sqrt(i / 46); f += `<circle cx="${n(Math.cos(a) * q)}" cy="${n(Math.sin(a) * q)}" r="${n(r * 0.03)}" fill="#a97a2c"/>`; }
    return s + g(bend, -h, 0, 1, f);
  },
  poppy(h, r, T, G, rnd) {
    const bend = (rnd() - 0.5) * h * 0.5; let s = stalk(h, bend, G[1], 4);
    for (let i = 0; i < 4; i++) s += g(0, -h * 0.04 * i, i % 2 ? -40 - i * 8 : -140 + i * 8, 1, fern(r * 2, G[0], G[1]));
    return s + g(bend, -h, bend * 0.1, 1, path(`M${-r} ${n(-r * 0.1)}C${n(-r * 1.2)} ${n(-r * 0.9)} ${n(-r * 0.3)} ${n(-r * 1.1)} 0 ${n(-r * 0.8)}C${n(r * 0.3)} ${n(-r * 1.1)} ${n(r * 1.2)} ${n(-r * 0.9)} ${r} ${n(-r * 0.1)}C${n(r * 0.7)} ${n(r * 0.1)} ${n(-r * 0.7)} ${n(r * 0.1)} ${-r} ${n(-r * 0.1)}Z`, T[0], 2.2) + `<ellipse cx="0" cy="${n(-r * 0.3)}" rx="${n(r * 0.42)}" ry="${n(r * 0.24)}" fill="${INK}"/>` + circ(0, -r * 0.34, r * 0.16, '#69713a', 1.6) +
      path(`M${-r} ${n(-r * 0.1)}C${n(-r * 0.7)} ${n(r * 0.75)} ${n(-r * 0.2)} ${n(r * 0.6)} 0 ${n(r * 0.42)}C${n(r * 0.2)} ${n(r * 0.6)} ${n(r * 0.7)} ${n(r * 0.75)} ${r} ${n(-r * 0.1)}C${n(r * 0.6)} ${n(-r * 0.32)} ${n(r * 0.3)} ${n(-r * 0.02)} 0 ${n(-r * 0.1)}C${n(-r * 0.3)} ${n(-r * 0.02)} ${n(-r * 0.6)} ${n(-r * 0.32)} ${-r} ${n(-r * 0.1)}Z`, T[1], 2.2) + path(`M${n(-r * 0.5)} ${n(r * 0.1)}Q${n(-r * 0.4)} ${n(r * 0.3)} ${n(-r * 0.24)} ${n(r * 0.42)}M${n(r * 0.5)} ${n(r * 0.1)}Q${n(r * 0.4)} ${n(r * 0.3)} ${n(r * 0.24)} ${n(r * 0.42)}M0 0V${n(r * 0.3)}`, 'none', 1.3));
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
const COLD = ['slate', 'mauve'], WARM = ['brick', 'rose', 'bone'];
const put = (rnd, name, x, y, h, r, tone, green, k = 1) => g(x, y, 0, k, PLANTS[name](h, r, TONES[tone], green, rnd));

// Old apple tree with golden apples.
function appleTree(rnd) {
  let s = path('M-60 0C-34 -120 -58 -230 -20 -330C10 -410 -30 -480 -110 -560L-84 -574C-20 -520 20 -480 26 -440C50 -500 110 -530 170 -560L184 -540C110 -490 62 -430 56 -350C40 -230 60 -110 88 0Z', '#3f3232', 4) + path('M-30 -20C-10 -140 -30 -220 4 -330M30 -10C20 -120 20 -230 36 -340M50 -20C44 -80 38 -120 38 -160', 'none', 2.4) + path('M-10 -210C-24 -224 -20 -250 -4 -252C12 -250 14 -224 -10 -210Z', INK, 2);
  let l = '', f = '';
  for (let i = 0; i < 250; i++) { const a = rnd() * 6.3, q = Math.sqrt(rnd()), x = Math.cos(a) * q * 380, y = -690 + Math.sin(a) * q * 235; const [c, d] = [['#22382d', '#36503a'], ['#2a402f', '#475a38'], ['#1d3029', '#2f4634']][i % 3]; l += g(x, y, rnd() * 360, 1, leaf(58 + rnd() * 26, 17, c, d, 1.8)); }
  for (const [x, y] of [[-270, -590], [-180, -760], [-90, -600], [-20, -820], [70, -640], [150, -780], [230, -620], [300, -720], [-320, -720], [10, -520], [-160, -500]]) f += g(x, y + 40, 0, 1, st.apple(25));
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
  let s = sky(rnd, W, hor, 1330, 250, 118);
  s += cloud(1500, 330, 620, rnd, '#2b343b', '#4f585b') + cloud(640, 200, 700, rnd, '#202a33', '#3e4a52') + cloud(1980, 190, 560, rnd, '#202a33', '#3e4a52') + cloud(860, 470, 560, rnd, '#4e453e', '#76675a');
  for (let x = -20; x < W + 40; x += 30 + rnd() * 30) { const e = Math.abs((x / W) * 2 - 1); s += fir(x, hor + 60, 150 + rnd() * 120 + 260 * e, rnd() > 0.5 ? '#16211f' : '#121b1d'); }
  s += `<rect y="${hor}" width="${W}" height="${H - hor}" fill="#1a2b26"/>`;
  s += hedge(rnd, -20, W + 20, hor + 140, 170, 74);
  // back border: tall spires against the hedge
  for (let i = 0; i < 26; i++) { const x = 20 + i * 94 + (rnd() - 0.5) * 40, e = Math.abs((x / W) * 2 - 1); s += put(rnd, ['delphinium', 'hollyhock', 'delphinium', 'sunflower'][i % 4], x, hor + 200, 250 + rnd() * 90 + e * 80, i % 4 === 3 ? 36 : 25, [...COLD, ...WARM][Math.floor(rnd() * 5)], DARK[i % 3].map((c, j) => (j ? '#33493a' : '#22342c'))); }
  // lawn and paving
  s += path(`M-10 ${hor + 190}Q600 ${hor + 160} 1200 ${hor + 176}T${W + 10} ${hor + 190}V${H}H-10Z`, '#1d2e28', 2.4);
  for (let i = 0; i < 420; i++) { const x = rnd() * W, y = hor + 200 + rnd() * 600; s += path(`M${n(x)} ${n(y)}q-3 -12 -8 -18M${n(x)} ${n(y)}q1 -14 4 -22M${n(x)} ${n(y)}q5 -9 11 -13`, 'none', 2, rnd() > 0.5 ? '#2f4838' : '#3d5238'); }
  s += path(`M1040 ${hor + 200}C1000 ${hor + 420} 860 ${hor + 560} 640 ${H + 10}H1790C1560 ${hor + 560} 1420 ${hor + 420} 1360 ${hor + 200}Z`, '#2b2f30', 3);
  for (let r = 0; r < 11; r++) { const t = r / 11, t2 = (r + 1) / 11, y = lerp(hor + 208, H + 20, t ** 1.35), y2 = lerp(hor + 208, H + 20, t2 ** 1.35) - 6, e = (v) => [lerp(1050, 660, v ** 1.7), lerp(1350, 1770, v ** 1.7)], [a, b] = e(t), [c, d] = e(t2), k = 5 + (r % 2);
    for (let i = 0; i < k; i++) { const j = (v) => (v + (r % 2 ? 0 : 0.12)) / (k + 0.12), p = (l, r2, v) => lerp(l, r2, Math.min(1, j(v))), G = 5; s += path(`M${n(p(a, b, i) + G)} ${n(y + rnd() * 5)}L${n(p(a, b, i + 1) - G)} ${n(y + rnd() * 5)}L${n(p(c, d, i + 1) - G)} ${n(y2 - rnd() * 5)}L${n(p(c, d, i) + G)} ${n(y2 - rnd() * 5)}Z`, ['#5a5a54', '#4d504d', '#66635a', '#535148'][Math.floor(rnd() * 4)], 2.4); } }
  // arch with climbing roses, the fountain inside it
  s += g(1200, 915, 0, 1, st.arch(880, 830, rng(9)));
  s += birch(96, -10, H, 84, rnd) + birch(318, -10, 1010, 46, rnd) + g(2190, 1080, 0, 1.12, appleTree(rng(12)));
  for (const [nm, x, y, h, r, t] of [['hydrangea', 800, 925, 110, 44, 'slate'], ['hydrangea', 1600, 925, 110, 44, 'mauve'], ['iris', 700, 960, 210, 40, 'mauve'], ['hollyhock', 420, 960, 420, 38, 'rose'], ['hollyhock', 345, 990, 360, 36, 'brick'], ['sunflower', 235, 1010, 470, 58, 'ochre'], ['delphinium', 505, 950, 380, 34, 'slate'], ['delphinium', 1950, 960, 330, 34, 'mauve'], ['iris', 1680, 960, 210, 40, 'bone'], ['hollyhock', 2040, 1000, 360, 36, 'bone']]) s += put(rnd, nm, x, y, h, r, t, MID[Math.floor(rnd() * 3)].map((c, j) => (j ? '#45603f' : '#2a4333')));
  s += thing('fountain') + thing('bust') + thing('wolf');
  // beds around the plinths
  for (const [x0, x1, y] of [[20, 500, 1190], [730, 800, 1150], [1610, 1690, 1150], [1950, 2400, 1200]]) for (let x = x0; x < x1; x += 60) s += put(rnd, ['poppy', 'iris', 'poppy', 'hydrangea'][Math.floor(rnd() * 4)], x, y + rnd() * 40, 120 + rnd() * 110, 32, [...WARM, 'mauve', 'slate'][Math.floor(rnd() * 5)], MID[1].map((c, j) => (j ? '#4f6340' : '#2c4433')));
  s += put(rnd, 'hosta', 500, 1190, 120, 0, 'bone', NEAR[0]) + put(rnd, 'hosta', 1930, 1190, 130, 0, 'bone', NEAR[2]) + put(rnd, 'hosta', 720, 1180, 90, 0, 'bone', NEAR[2]) + put(rnd, 'hosta', 1690, 1180, 90, 0, 'bone', NEAR[0]);
  // things left lying about
  s += g(1330, 1190, 0, 0.8, st.lantern()) + g(1640, 1300, 0, 0.9, st.can()) + g(740, 1330, 0, 0.9, st.toadstools());
  for (const [x, y, r] of [[1990, 1300, 22], [2060, 1330, 24], [1900, 1330, 20], [1400, 1350, 20], [1010, 1370, 18]]) s += g(x, y, 0, 1, st.apple(r));
  s += thing('easel') + thing('samovar') + thing('book');
  // foreground, high at the sides and low in the middle
  const near = [];
  for (let i = 0; i < 46; i++) { const x = (i / 45) * (W + 80) - 40, e = Math.abs((x / W) * 2 - 1), nm = ['hosta', 'poppy', 'iris', 'hollyhock', 'hydrangea', 'poppy', 'sunflower', 'delphinium'][Math.floor(rnd() * (e > 0.62 ? 8 : e > 0.35 ? 3 : 2))]; near.push([rnd(), nm, x, e]); }
  s += brush(rnd, W, H - 10, 130, NEAR, 90, 2.1).replace(/<rect[^>]*>/, '');
  for (const [, nm, x, e] of near.sort((a, b) => a[0] - b[0])) s += put(rnd, nm, x, H + 30, ({ hosta: 120, poppy: 130, iris: 200, hydrangea: 200, hollyhock: 400, sunflower: 400, delphinium: 380 })[nm] * (0.72 + e * 0.65), ({ sunflower: 66, hydrangea: 64 })[nm] || 46, nm === 'delphinium' ? COLD[Math.floor(rnd() * 2)] : [...WARM, 'brick', 'mauve'][Math.floor(rnd() * 5)], NEAR[Math.floor(rnd() * 3)].map((c, j) => (j ? '#5d7048' : '#304a38')));
  s += rowanBranch([[-30, 40], [260, 20], [600, 170]], 15, rnd, 4);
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
