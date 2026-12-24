import { INK, rng, n, pol, path, circ, leaf, g } from './lib.mjs';
import { svg } from './garden.mjs';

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
// ---- The main key: a K grown into the bow, lying on its side ----------
const bez = ([a, b, c, d], t) => { const u = 1 - t; return [0, 1].map((i) => u ** 3 * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t ** 3 * d[i]); };
// A stroke that swells and thins, like a pen: w(t) is its half width.
function pen(pts, w, k = 28) {
  const l = [], r = [];
  for (let i = 0; i <= k; i++) {
    const t = i / k, [x, y] = bez(pts, t), [p, q] = [bez(pts, Math.max(0, t - 0.01)), bez(pts, Math.min(1, t + 0.01))], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const nx = (-(q[1] - p[1]) / L) * w(t), ny = ((q[0] - p[0]) / L) * w(t);
    l.push(`${n(x + nx)} ${n(y + ny)}`); r.unshift(`${n(x - nx)} ${n(y - ny)}`);
  }
  return solid(`M${l.join('L')}L${r.join('L')}Z`);
}
const sprig = (x, y, a, L, w) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})">${solid(`M0 0C${n(L * 0.2)} ${-w} ${n(L * 0.65)} ${-w} ${L} 0C${n(L * 0.65)} ${w} ${n(L * 0.2)} ${w} 0 0ZM${n(L * 0.24)} 0C${n(L * 0.4)} ${n(-w * 0.16)} ${n(L * 0.62)} ${n(-w * 0.16)} ${n(L * 0.76)} 0C${n(L * 0.62)} ${n(w * 0.16)} ${n(L * 0.4)} ${n(w * 0.16)} ${n(L * 0.24)} 0Z`, 'fill-rule="evenodd"')}</g>`;

export function mainKey(small = false) {
  const X = 168, Y = 170, R = 132, at = (deg, r = R) => { const [x, y] = pol(r, (deg * Math.PI) / 180); return [X + x, Y + y]; };
  let s = '';
  // two branches leave the collar and meet, curling, on the far side
  for (const m of [1, -1]) {
    let l = [], r = [];
    for (let a = 0; a <= 180; a += 4) { const w = lerp(6.5, 2.8, a / 180) * (small ? 1.7 : 1); l.push(at(m * a, R + w).map(n).join(' ')); r.unshift(at(m * a, R - w).map(n).join(' ')); }
    s += solid(`M${l.join('L')}L${r.join('L')}Z`);
    if (small) continue;
    for (let i = 0; i < 10; i++) {
      const a = 18 + i * 16, [x, y] = at(m * a), out = i % 2 === 0;
      s += sprig(x, y, m * (a + (out ? 52 : 128)), out ? 40 - i * 1.4 : 25, out ? 11 : 7.5);
      if (out && i) { const [bx, by] = at(m * (a - 8), R + 17), [cx, cy] = at(m * (a - 1)); s += line(`M${n(cx)} ${n(cy)}L${n(bx)} ${n(by)}`, 2) + `<circle cx="${n(bx)}" cy="${n(by)}" r="4.4"/>`; }
    }
  }
  // the letter: a trunk, a thin arm that flowers, a leg that ends in a scroll
  const b = small ? 1.35 : 1, top = Y - 116, foot = Y + 116;
  s += solid(`M${120 - 13 * b} ${top + 14}C${120 - 10 * b} ${Y - 40} ${120 - 10 * b} ${Y + 40} ${120 - 13 * b} ${foot - 14}H${120 + 13 * b}C${120 + 10 * b} ${Y + 40} ${120 + 10 * b} ${Y - 40} ${120 + 13 * b} ${top + 14}Z`);
  for (const [y, m] of [[top, 1], [foot, -1]]) s += solid(`M86 ${y + m * 6}Q120 ${y - m * 8} 154 ${y + m * 6}Q146 ${y + m * 17} 131 ${y + m * 17}H109Q94 ${y + m * 17} 86 ${y + m * 6}Z`);
  s += pen([[126, 192], [166, 172], [192, 140], [211, 104]], (t) => (3.2 + 2 * t) * (small ? 2.2 : 1));
  s += pen([[150, 178], [186, 176], [204, 232], [236, 246]], (t) => (small ? 13 : 3 + 11 * Math.sin(Math.min(1, t * 1.25 + 0.03) * Math.PI) * (1 - t * 0.2)));
  if (!small) {
    s += '<circle cx="236" cy="246" r="5"/>' + pen([[236, 246], [259, 256], [270, 222], [247, 220]], (t) => 5 - 3 * t) + '<circle cx="246" cy="223" r="6"/>';
    s += `<g transform="translate(216 95) rotate(28) scale(.82)">${solid('M0 12C-24 6 -30 -18 -24 -40L-11 -24L0 -46L11 -24L24 -40C30 -18 24 6 0 12Z')}</g>`;
    s += sprig(168, 164, -104, 36, 9) + sprig(190, 138, 14, 36, 9) + sprig(198, 214, -30, 34, 8.5) + sprig(112, 138, 214, 34, 8.5) + sprig(112, 202, 146, 34, 8.5) + sprig(X - R + 1, Y, 0, 32, 9);
  }
  // collar, shaft and bit
  const x0 = X + R, sh = small ? 13 : 7.5;
  s += solid(`M${x0 - 4} ${Y - 20}h10v40h-10zM${x0 + 11} ${Y - 28}h12v56h-12zM${x0 + 28} ${Y - 18}h8v36h-8z`) + solid(`M${x0 + 36} ${Y - sh}H640a${sh} ${sh} 0 0 1 0 ${sh * 2}H${x0 + 36}z`);
  if (!small) s += `<circle cx="${x0 + 62}" cy="${Y}" r="13"/>` + solid(`M${x0 + 78} ${Y - 11}h7v22h-7z`);
  return s + solid(small ? `M540 ${Y}h84v84h-26v-28h-20v28h-38z` : `M548 ${Y}h74v72h-20v-16h-10v16h-14v-26h-10v26h-20zM577 ${Y + 14}v18h24v-18z`, 'fill-rule="evenodd"');
}
const lerp = (a, b, t) => a + (b - a) * t;

export const keySvg = (name) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 0 188 366" fill="currentColor" aria-hidden="true">${keys[name]()}</svg>`;

// ---- Project objects --------------------------------------------------
export function ammonite(R, tones = ['#b98a3c', '#dcc083', '#7d4a22']) {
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
  let s = path('M36 92L190 236Q200 246 210 236L364 92Z', '#4a7472', 4) + path('M70 124L330 124L210 236Q200 246 190 236Z', '#2d5658', 0, 'none');
  s += path('M110 96L194 232M160 96L198 232M240 96L202 232M290 96L206 232', 'none', 1.6, '#9dbab2') + path('M72 98L176 200', 'none', 8, '#bdd0c8');
  s += `<ellipse cx="200" cy="92" rx="164" ry="20" fill="#7f9f99" stroke="${INK}" stroke-width="4"/><ellipse cx="200" cy="94" rx="146" ry="12" fill="#365f61" stroke="${INK}" stroke-width="1.6"/>`;
  s += path('M186 238C188 264 168 292 160 336C156 358 146 364 138 372H262C254 364 244 358 240 336C232 292 212 264 214 238Z', '#2f4468', 4);
  s += path('M194 250C192 290 176 320 172 364M206 250C208 290 224 320 228 364M200 252V366', 'none', 2.2, '#8a9cba') + path('M184 290C176 312 172 326 168 346', 'none', 7, '#7186a8');
  s += `<ellipse cx="200" cy="374" rx="72" ry="11" fill="#25354f" stroke="${INK}" stroke-width="4"/>`;
  return s + circ(200, 238, 15, '#c89b4c', 3.4);
}

function bananaLeaf(L, w, a, b, mid = '#c89b4c') {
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
  let s = `<rect x="30" y="30" width="340" height="340" fill="#22392f" stroke="${INK}" stroke-width="4"/><rect x="40" y="40" width="320" height="320" fill="#b98a3c" stroke="${INK}" stroke-width="2"/><rect x="50" y="50" width="300" height="300" fill="#22392f" stroke="${INK}" stroke-width="2"/><rect x="66" y="66" width="268" height="268" fill="#8f3022" stroke="${INK}" stroke-width="3"/>`;
  for (let i = 0; i < 18; i++) for (const [x, y] of [[58, 58 + i * 16.7], [342, 58 + i * 16.7], [58 + i * 16.7, 58], [58 + i * 16.7, 342]]) s += `<circle cx="${n(x)}" cy="${n(y)}" r="3" fill="#b98a3c"/>`;
  let l = '';
  const put = [[80, 110, -30, 130, 0], [190, 80, 12, 140, 1], [330, 150, 140, 130, 2], [90, 190, 20, 120, 1], [230, 240, -40, 130, 0], [100, 320, -35, 130, 2], [210, 330, -8, 130, 1], [160, 200, 60, 110, 0], [330, 250, 160, 100, 1]];
  const c = [['#24453a', '#43705a'], ['#33456a', '#24453a'], ['#69713a', '#a3a05c']];
  for (const [x, y, r, L, i] of put) l += g(x, y, r, 1, bananaLeaf(L, 27, ...c[i]));
  s = cut + s + `<g clip-path="url(#sc)">${l}</g><rect x="66" y="66" width="268" height="268" fill="none" stroke="${INK}" stroke-width="3"/>`;
  for (const [x, y] of [[30, 30], [370, 30], [30, 370], [370, 370]]) s += circ(x, y, 7, '#b98a3c', 3);
  return s;
}

function bud() {
  let s = path('M200 380C196 320 204 290 200 250', 'none', 13) + path('M200 380C196 320 204 290 200 250', 'none', 8, '#3a5c4c');
  s += g(200, 356, -150, 1, `<g transform="scale(1 -1)">${leaf(130, 32, '#2a4a3b', '#4f6b48', 3)}</g>`) + g(200, 340, -30, 1, leaf(130, 32, '#2a4a3b', '#666f3f', 3));
  s += path('M200 36C160 86 134 130 142 190C146 226 172 252 200 254C228 252 254 226 258 190C266 130 240 86 200 36Z', '#6f6286', 4);
  s += path('M200 36C176 100 172 170 200 254C228 170 224 100 200 36Z', '#a79bb8', 2.6) + path('M200 80V230M188 110Q180 170 194 226M212 110Q220 170 206 226M160 130Q152 180 172 228M240 130Q248 180 228 228', 'none', 1.8);
  s += path('M140 176C132 224 160 270 200 272C240 270 268 224 260 176C246 196 236 206 226 214C216 200 206 180 200 160C194 180 184 200 174 214C164 206 154 196 140 176Z', '#3a5c4c', 4);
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
  const W = 1600, H = 1000, r = rng(8);
  let s = `<rect width="${W}" height="${H}" fill="#0f1a26"/>`;
  for (let i = 0; i < 9; i++) { let d = `M-20 1100V${80 + i * 112}`; for (let x = 0; x < W; x += 240) d += `q60 ${n(-30 - r() * 20)} 120 0t120 0`; s += path(d + 'V1100Z', ['#13212e', '#182a37', '#1d3340', '#233c47', '#2c464c', '#3b5150', '#53594d', '#6d6148', '#7f6844'][i], 2); }
  for (let i = 0; i < 30; i++) { const x = r() * W, h = 240 + r() * 480; let d = `M${n(x)} 1020`, y = 1020, k = 1; while (y > 1020 - h) { d += `q${26 * k} -30 0 -60`; y -= 60; k *= -1; } s += path(d, 'none', 17) + path(d, 'none', 11, ['#1c2b2c', '#26352a', '#5f241b', '#31493f'][i % 4]); }
  const G = ['#a97a2c', '#d3b06a', '#6d3f1c'], R = ['#8a5550', '#c7a593', '#5f241b'], B = ['#4b5c74', '#a3afbb', '#28364a'], M = ['#5d5069', '#a99ab2', '#352c44'], L = ['#8f3022', '#cda37c', '#4d1a14'], O = ['#c4b592', '#e3d9bd', '#7d6b4a'];
  for (const [x, y, R0, a, t] of [[800, 480, 310, -20, G], [240, 370, 165, 140, R], [1390, 510, 190, 60, B], [1130, 150, 96, 200, L], [470, 800, 130, 80, M], [1060, 860, 112, 10, R], [470, 130, 80, 260, O], [110, 790, 104, 30, O], [1330, 860, 88, 120, G]]) s += g(x, y, a, 1, ammonite(R0, t));
  for (let i = 0; i < 60; i++) s += circ(r() * W, r() * H, 3 + r() * 7, 'none', 1.6, '#8f9c97');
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
  const r = rng(12), c = ['#31493f', '#33456a'];
  const scroll = (x, y, R, dir, col) => { let d = ''; for (let a = 0; a < TAU * 1.35; a += 0.15) { const q = pol(R * (1 - a / (TAU * 1.6)), dir * a + (dir > 0 ? Math.PI : 0)); d += `${d ? 'L' : 'M'}${n(x + q[0])} ${n(y + q[1])}`; } return `<path d="${d}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round"/>`; };
  let s = '';
  for (const [x, y, R, d, i] of [[52, 58, 42, 1, 0], [148, 58, 42, -1, 1], [52, 146, 42, -1, 1], [148, 146, 42, 1, 0]]) {
    s += scroll(x, y, R, d, c[i]);
    for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU + r(), [px, py] = pol(R + 2, a); s += `<path transform="translate(${n(x + px)} ${n(y + py)}) rotate(${n(a * 57.3 + 50)})" d="M0 0C4 -9 16 -10 24 0C16 6 6 6 0 0Z" fill="${c[k % 2]}"/>`; }
    s += `<g transform="translate(${x} ${y})">` + [0, 72, 144, 216, 288].map((q) => `<circle transform="rotate(${q})" cx="8" r="6" fill="${c[1 - i]}"/>`).join('') + `<circle r="4" fill="#b98a3c"/></g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><clipPath id="i"><rect width="200" height="200"/></clipPath><g clip-path="url(#i)">${s}</g></svg>`;
}
