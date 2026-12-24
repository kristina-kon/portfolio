import { INK, rng, n, pol, path, circ, leaf, g, scallop, flowers } from './lib.mjs';
import { TONES, svg } from './garden.mjs';

const TAU = Math.PI * 2;

// ---- Keys: solid silhouettes in currentColor --------------------------
const solid = (d, extra = '') => `<path d="${d}" ${extra}/>`;
const line = (d, w) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round"/>`;
const mirror = (s) => s + `<g transform="matrix(-1 0 0 1 160 0)">${s}</g>`;
const sideLeaf = 'M78 176C56 170 34 156 24 122C20 108 12 104 6 104C10 130 22 164 50 178C62 184 72 184 78 182Z';
const stem = (bit) =>
  solid('M66 180h28v8h-28zM62 191h36v7h-36zM68 201h24v6h-24zM74 207h12v150a6 6 0 0 1-12 0z') + solid(bit);
const bits = [
  'M86 296h34v12h-12v8h12v12h-12v8h12v12H86z',
  'M86 296h32v18h-14v6h14v28H86v-10h16v-6H86z',
  'M86 292h14v8h8v-8h14v24h-10v8h10v22H86z',
  'M86 296h36v14l-10 6 10 6v24h-12v-8h-8v8H86z',
];
const pet = (cx, cy, r0, r, w, a) =>
  `<g transform="translate(${cx} ${cy}) rotate(${n(a)})">${solid(`M${r0} 0C${n(r * 0.5)} ${-w} ${r} ${-w} ${r} 0C${r} ${w} ${n(r * 0.5)} ${w} ${r0} 0Z`)}</g>`;

export const keys = {
  // a seed head that travels
  global() {
    let s = '';
    for (let i = 0; i < 17; i++) {
      const a = -210 + (i / 16) * 240, [x, y] = pol(58, (a * Math.PI) / 180);
      s += line(`M80 92L${n(80 + x)} ${n(92 + y)}`, 2.6) + `<g transform="translate(${n(80 + x)} ${n(92 + y)}) rotate(${n(a)})">${solid('M-3 0L16 -9L10 0L16 9Z')}<circle cx="19" r="3.2"/></g>`;
    }
    return s + '<circle cx="80" cy="92" r="12"/>' + line('M80 100V180', 6) + mirror(solid(sideLeaf)) + stem(bits[0]);
  },
  // two bellflowers leaning into one arch
  bridge() {
    const half = line('M80 180C40 160 22 116 34 76C42 48 62 34 80 34', 6) +
      `<g transform="translate(40 66) rotate(14)">${solid('M0 0C-14 2 -13 24 -23 38Q-14 35 -9 43Q0 35 9 43Q14 35 23 38C13 24 14 2 0 0Z')}<circle cy="50" r="4"/></g>` +
      solid('M27 104C8 100 0 84 2 66C18 72 28 86 30 102Z') + solid('M36 136C16 136 6 124 2 108C22 108 34 120 40 134Z');
    return mirror(half) + `<g transform="translate(80 36)">${solid('M0 0C-15 2 -14 28 -25 44Q-15 40 -10 49Q0 40 10 49Q15 40 25 44C14 28 15 2 0 0Z')}<circle cy="58" r="4.5"/><circle cy="-8" r="6"/></g>` + line('M80 104V180', 5) + stem(bits[1]);
  },
  // it bears fruit
  works() {
    const fruit = solid('M80 44C40 40 30 74 36 98C42 124 62 136 80 136C98 136 118 124 124 98C130 74 120 40 80 44ZM80 62C88 72 92 84 92 96C92 110 86 120 80 122C74 120 68 110 68 96C68 84 72 72 80 62Z', 'fill-rule="evenodd"') + solid('M80 44L62 18L74 26L80 12L86 26L98 18Z');
    let seeds = '';
    for (const [x, y] of [[80, 78], [76, 90], [84, 90], [80, 101], [76, 111], [84, 111]]) seeds += `<ellipse cx="${x}" cy="${y}" rx="2.8" ry="4"/>`;
    return fruit + seeds + line('M80 134V180', 6) + mirror(solid(sideLeaf)) + mirror(solid('M78 160C60 156 50 146 46 134C62 136 74 144 80 158Z')) + stem(bits[2]);
  },
  // one stem, two flowers grafted together
  hybrid() {
    let s = '';
    for (let i = 0; i < 7; i++) s += pet(75, 84, 14, 62, 9, 97 + i * 27.5);
    s += solid('M75 72a12 12 0 0 0 0 24z');
    for (const [a, k] of [[8, 1], [36, 0.96], [64, 0.9]]) s += `<g transform="rotate(${a} 85 128)">${solid(`M85 128L88 ${n(128 - 62 * k)}Q86 ${n(128 - 92 * k)} 96 ${n(128 - 90 * k)}Q100 ${n(128 - 108 * k)} 108 ${n(128 - 92 * k)}Q116 ${n(128 - 94 * k)} 112 ${n(128 - 66 * k)}Z`)}</g>`;
    return s + line('M80 60V180', 5) + mirror(solid(sideLeaf)) + stem(bits[3]);
  },
};
export const keySvg = (name) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 0 188 366" fill="currentColor" aria-hidden="true">${keys[name]()}</svg>`;

// ---- Project objects --------------------------------------------------
export function ammonite(R, tones = ['#dda23a', '#f1cf86', '#b06a2c']) {
  const turns = 3.6, k = Math.log(9.5) / (turns * TAU), out = (a) => R * Math.exp(-k * a), inn = (a) => out(a + TAU) * 0.98;
  let o = [], i = [];
  for (let a = 0; a <= turns * TAU; a += 0.06) o.push(pol(out(a), -a + 0.5));
  for (let a = 0; a <= (turns - 0.2) * TAU; a += 0.06) i.push(pol(inn(a), -a + 0.5));
  let s = path(`M${o.map((p) => p.join(' ')).join('L')}L0 0Z`, tones[0], 0, 'none');
  // ribs alternate light and dark
  let ribs = '';
  const count = 78;
  for (let j = 0; j < count; j++) {
    const a = (j / count) * (turns - 0.7) * TAU, da = ((turns - 0.7) * TAU) / count;
    const p = pol(out(a), -a + 0.5), q = pol(out(a + da * 0.55), -(a + da * 0.55) + 0.5);
    const c = -a + 0.5 - 0.1, m1 = pol((out(a) + inn(a)) / 2, c), r1 = pol(inn(a), -a + 0.5), r2 = pol(inn(a + da * 0.55), -(a + da * 0.55) + 0.5), m2 = pol((out(a) + inn(a)) / 2, c - da * 0.5);
    s += path(`M${p}Q${m1} ${r1}L${r2}Q${m2} ${q}Z`, j % 5 === 4 ? tones[2] : tones[1], 0, 'none');
    ribs += `M${p}Q${m1} ${r1}`;
  }
  s += path(ribs, 'none', R / 120) + path(`M${o.map((p) => p.join(' ')).join('L')}`, 'none', R / 60);
  const m0 = pol(out(0), 0.5), m1 = pol(inn(0), 0.5);
  return s + path(`M${m0}Q${pol((out(0) + inn(0)) / 2, 0.72)} ${m1}`, 'none', R / 50) + circ(0, 0, R * 0.045, tones[2], R / 90);
}

function goblet() {
  let s = path('M36 92L190 236Q200 246 210 236L364 92Z', '#4f9a98', 4) + path('M70 124L330 124L210 236Q200 246 190 236Z', '#2f7a80', 0, 'none');
  s += path('M110 96L194 232M160 96L198 232M240 96L202 232M290 96L206 232', 'none', 1.6, '#a7d5cc') + path('M72 98L176 200', 'none', 8, '#c9e8de');
  s += `<ellipse cx="200" cy="92" rx="164" ry="20" fill="#8fcac2" stroke="${INK}" stroke-width="4"/><ellipse cx="200" cy="94" rx="146" ry="12" fill="#3d8a8c" stroke="${INK}" stroke-width="1.6"/>`;
  s += path('M186 238C188 264 168 292 160 336C156 358 146 364 138 372H262C254 364 244 358 240 336C232 292 212 264 214 238Z', '#2f55a8', 4);
  s += path('M194 250C192 290 176 320 172 364M206 250C208 290 224 320 228 364M200 252V366', 'none', 2.2, '#9db6ea') + path('M184 290C176 312 172 326 168 346', 'none', 7, '#7f9fe0');
  s += `<ellipse cx="200" cy="374" rx="72" ry="11" fill="#24428a" stroke="${INK}" stroke-width="4"/>`;
  return s + circ(200, 238, 15, '#e6b455', 3.4);
}

export function bananaLeaf(L, w, a, b, mid = '#e6b455') {
  let e = `M0 0`, back = '';
  const k = 11;
  for (let i = 1; i <= k; i++) { const t = i / k, ww = Math.sin(t * Math.PI * 0.92 + 0.12) * w; e += `Q${n(L * (t - 0.03))} ${n(-ww * 1.05)} ${n(L * t)} ${n(-ww * 0.8)}`; }
  for (let i = k; i >= 0; i--) { const t = i / k, ww = Math.sin(t * Math.PI * 0.92 + 0.12) * w; back += `Q${n(L * (t + 0.05))} ${n(ww * 1.05)} ${n(L * t)} ${n(ww * 0.8)}`; }
  let top = '', v = '';
  for (let i = 0; i < 20; i++) { const t = i / 20, ww = Math.sin(t * Math.PI * 0.92 + 0.12) * w * 0.8; v += `M${n(L * t)} 0L${n(L * (t + 0.08))} ${n(-ww)}M${n(L * t)} 0L${n(L * (t + 0.08))} ${n(ww)}`; }
  return path(`${e}L${n(L * 1.04)} 0${back}Z`, a, 2.6) + path(`${e}L${n(L * 1.04)} 0L0 0Z`, b, 0, 'none') + path(v, 'none', 1.1) + path(`${e}L${n(L * 1.04)} 0${back}Z`, 'none', 2.6) + path(`M-14 0H${n(L)}`, 'none', 7) + path(`M-14 0H${n(L * 0.98)}`, 'none', 3.2, mid);
}

function scarf() {
  const cut = '<clipPath id="sc"><rect x="66" y="66" width="268" height="268"/></clipPath>';
  let s = `<rect x="30" y="30" width="340" height="340" fill="#24524a" stroke="${INK}" stroke-width="4"/><rect x="40" y="40" width="320" height="320" fill="#dda23a" stroke="${INK}" stroke-width="2"/><rect x="50" y="50" width="300" height="300" fill="#24524a" stroke="${INK}" stroke-width="2"/><rect x="66" y="66" width="268" height="268" fill="#c23327" stroke="${INK}" stroke-width="3"/>`;
  for (let i = 0; i < 18; i++) for (const [x, y] of [[58, 58 + i * 16.7], [342, 58 + i * 16.7], [58 + i * 16.7, 58], [58 + i * 16.7, 342]]) s += `<circle cx="${n(x)}" cy="${n(y)}" r="3" fill="#dda23a"/>`;
  let l = '';
  const put = [[80, 110, -30, 130, 0], [190, 80, 12, 140, 1], [330, 150, 140, 130, 2], [90, 190, 20, 120, 1], [230, 240, -40, 130, 0], [100, 320, -35, 130, 2], [210, 330, -8, 130, 1], [160, 200, 60, 110, 0], [330, 250, 160, 100, 1]];
  const c = [['#1f5a49', '#3a8a63'], ['#2f4f9c', '#1f5a49'], ['#7d9a3c', '#c2c65a']];
  for (const [x, y, r, L, i] of put) l += g(x, y, r, 1, bananaLeaf(L, 27, ...c[i]));
  s = cut + s + `<g clip-path="url(#sc)">${l}</g><rect x="66" y="66" width="268" height="268" fill="none" stroke="${INK}" stroke-width="3"/>`;
  for (const [x, y] of [[30, 30], [370, 30], [30, 370], [370, 370]]) s += circ(x, y, 7, '#dda23a', 3);
  return s;
}

function bud() {
  let s = path('M200 380C196 320 204 290 200 250', 'none', 13) + path('M200 380C196 320 204 290 200 250', 'none', 8, '#437d68');
  s += g(200, 356, -150, 1, `<g transform="scale(1 -1)">${leaf(130, 32, '#2c6350', '#4f8355', 3)}</g>`) + g(200, 340, -30, 1, leaf(130, 32, '#2c6350', '#728f4b', 3));
  s += path('M200 36C160 86 134 130 142 190C146 226 172 252 200 254C228 252 254 226 258 190C266 130 240 86 200 36Z', '#9180c2', 4);
  s += path('M200 36C176 100 172 170 200 254C228 170 224 100 200 36Z', '#bfb0e0', 2.6) + path('M200 80V230M188 110Q180 170 194 226M212 110Q220 170 206 226M160 130Q152 180 172 228M240 130Q248 180 228 228', 'none', 1.8);
  s += path('M140 176C132 224 160 270 200 272C240 270 268 224 260 176C246 196 236 206 226 214C216 200 206 180 200 160C194 180 184 200 174 214C164 206 154 196 140 176Z', '#437d68', 4);
  return s + path('M200 176V262M160 212Q168 244 190 262M240 212Q232 244 210 262', 'none', 1.8);
}

export const objects = {
  cambrian: () => svg(400, 400, `<g transform="translate(206 206)">${ammonite(176)}</g>`),
  tajmi: () => svg(400, 400, goblet()),
  aeneis: () => svg(400, 400, scarf()),
  yuma: () => svg(400, 400, bud()),
};

// ---- Case study heroes ------------------------------------------------
export function seabed() {
  const W = 1440, H = 800, r = rng(8);
  let s = `<rect width="${W}" height="${H}" fill="#173a5e"/>`;
  for (let i = 0; i < 9; i++) { let d = `M-20 ${900}V${60 + i * 95}`; for (let x = 0; x < W; x += 240) d += `q60 ${n(-30 - r() * 20)} 120 0t120 0`; s += path(d + 'V900Z', ['#1b456a', '#20527a', '#1f5d7c', '#266d84', '#3b7f8a', '#5f9490', '#8aa88f', '#c2b083', '#dfb277'][i], 2); }
  for (let i = 0; i < 26; i++) { const x = r() * W, h = 200 + r() * 420; let d = `M${n(x)} 820`, y = 820, k = 1; while (y > 820 - h) { d += `q${26 * k} -30 0 -60`; y -= 60; k *= -1; } const c = ['#1f4d58', '#2c6b62', '#8c3f3c', '#4f8355'][i % 4]; s += path(d, 'none', 17) + path(d, 'none', 11, c); }
  const shells = [[720, 390, 270, -20, ['#dda23a', '#f1cf86', '#b06a2c']], [215, 300, 150, 140, ['#c98a7c', '#f0cfbd', '#8c3f3c']], [1270, 420, 175, 60, ['#8096ca', '#cbd3ea', '#3a589c']], [1040, 130, 88, 200, ['#d9654a', '#f4d3ae', '#8c3f3c']], [420, 660, 120, 80, ['#9180c2', '#d8cdf0', '#5a4a8c']], [960, 700, 105, 10, ['#d88d98', '#f6dcd8', '#8c3f3c']], [420, 110, 74, 260, ['#dda23a', '#f1cf86', '#b06a2c']], [90, 640, 96, 30, ['#659a78', '#cfe0c0', '#2c6350']], [1180, 700, 80, 120, ['#dda23a', '#f1cf86', '#b06a2c']]];
  for (const [x, y, R, a, t] of shells) s += g(x, y, a, 1, ammonite(R, t));
  for (let i = 0; i < 60; i++) s += circ(r() * W, r() * H, 3 + r() * 7, 'none', 1.8, '#cfe0da');
  return [svg(W, H, s), W, H];
}
export function jungle() {
  const W = 1440, H = 800, r = rng(31);
  let s = `<rect width="${W}" height="${H}" fill="#c23327"/>`;
  const c = [['#1f5a49', '#3a8a63'], ['#2f4f9c', '#1f5a49'], ['#7d9a3c', '#c2c65a'], ['#24524a', '#d69732'], ['#1b4d47', '#2c6b62']];
  for (let i = 0; i < 72; i++) s += g((i % 8) * 200 - 60 + r() * 120, Math.floor(i / 8) * 104 + r() * 90, (i % 2 ? 20 : -160) + (r() - 0.5) * 90, 1, bananaLeaf(250 + r() * 170, 48 + r() * 22, ...c[Math.floor(r() * 5)]));
  for (let i = 0; i < 11; i++) s += g(60 + i * 132, 120 + r() * 580, r() * 40 - 20, 1, flowers[['fan', 'tulip', 'thistle'][i % 3]](46 + r() * 26, TONES[['gold', 'cream', 'pink', 'blue'][i % 4]]));
  return [svg(W, H, s), W, H];
}

// ---- Ornament ---------------------------------------------------------
// 9-slice frame: tulips and points between two rules, corners as rosettes.
export function frame(ground, a, b) {
  const T = 48, M = 96, size = T * 2 + M;
  const side = `<rect width="${M}" height="${T}" fill="${ground}"/>` + [0, 48].map((x) =>
    `<path d="M${x} 40L${x + 24} 12L${x + 48} 40Z" fill="${a}"/><path d="M${x + 24} 40C${x + 12} 34 ${x + 14} 26 ${x + 15} 21L${x + 20} 27L${x + 24} 18L${x + 28} 27L${x + 33} 21C${x + 34} 26 ${x + 36} 34 ${x + 24} 40Z" fill="${ground}"/><circle cx="${x}" cy="17" r="5" fill="${b}"/><circle cx="${x + 48}" cy="17" r="5" fill="${b}"/>`).join('') +
    `<path d="M0 4H${M}M0 44H${M}" stroke="${a}" stroke-width="3"/>`;
  const corner = `<rect width="48" height="48" fill="${ground}"/><rect x="4" y="4" width="40" height="40" fill="none" stroke="${a}" stroke-width="3"/>` + [0, 90, 180, 270].map((r) => `<path transform="rotate(${r} 24 24)" d="M24 24C16 18 17 12 24 8C31 12 32 18 24 24Z" fill="${a}"/>`).join('') + `<circle cx="24" cy="24" r="4.5" fill="${b}"/>`;
  const at = (x, y, r, w, h, body) => `<g transform="translate(${x} ${y}) rotate(${r})">${body}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
    at(T, 0, 0, 0, 0, side) + at(size, T, 90, 0, 0, side) + at(T + M, size, 180, 0, 0, side) + at(0, T + M, 270, 0, 0, side) +
    [[0, 0], [T + M, 0], [0, T + M], [T + M, T + M]].map(([x, y]) => at(x, y, 0, 0, 0, corner)).join('') + '</svg>';
}

// Vines behind an illuminated initial; the letter itself is live text.
export function initial() {
  const r = rng(12), c = ['#2c6b52', '#2f4f9c'];
  const scroll = (x, y, R, dir, col) => { let d = ''; for (let a = 0; a < TAU * 1.35; a += 0.15) { const q = pol(R * (1 - a / (TAU * 1.6)), dir * a + (dir > 0 ? Math.PI : 0)); d += `${d ? 'L' : 'M'}${n(x + q[0])} ${n(y + q[1])}`; } return `<path d="${d}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round"/>`; };
  let s = '';
  for (const [x, y, R, d, i] of [[52, 58, 42, 1, 0], [148, 58, 42, -1, 1], [52, 146, 42, -1, 1], [148, 146, 42, 1, 0]]) {
    s += scroll(x, y, R, d, c[i]);
    for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU + r(), [px, py] = pol(R + 2, a); s += `<path transform="translate(${n(x + px)} ${n(y + py)}) rotate(${n(a * 57.3 + 50)})" d="M0 0C4 -9 16 -10 24 0C16 6 6 6 0 0Z" fill="${c[k % 2]}"/>`; }
    s += `<g transform="translate(${x} ${y})">` + [0, 72, 144, 216, 288].map((q) => `<circle transform="rotate(${q})" cx="8" r="6" fill="${c[1 - i]}"/>`).join('') + `<circle r="4" fill="#dda23a"/></g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><clipPath id="i"><rect width="200" height="200"/></clipPath><g clip-path="url(#i)">${s}</g></svg>`;
}
