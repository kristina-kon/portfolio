import { n, pol } from './lib.mjs';

// ---- Keys: solid silhouettes in currentColor --------------------------
const solid = (d, extra = '') => `<path d="${d}" ${extra}/>`;
const line = (d, w) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round"/>`;
const mirror = (s) => s + `<g transform="matrix(-1 0 0 1 160 0)">${s}</g>`;
const sideLeaf = 'M78 176C56 170 34 156 24 122C20 108 12 104 6 104C10 130 22 164 50 178C62 184 72 184 78 182Z';
const stem = () => solid('M66 180h28v8h-28zM62 191h36v7h-36zM68 201h24v6h-24zM74 207h12v150a6 6 0 0 1-12 0z', 'data-turned');
export const bits = [
  'M86 296h34v12h-12v8h12v12h-12v8h12v12H86z',
  'M86 296h32v18h-14v6h14v28H86v-10h16v-6H86z',
  'M86 292h14v8h8v-8h14v24h-10v8h10v22H86z',
  'M86 296h36v14l-10 6 10 6v24h-12v-8h-8v8H86z',
];
const pet = (cx, cy, r0, r, w, a) =>
  `<g transform="translate(${cx} ${cy}) rotate(${n(a)})">${solid(`M${r0} 0C${n(r * 0.5)} ${-w} ${r} ${-w} ${r} 0C${r} ${w} ${n(r * 0.5)} ${w} ${r0} 0Z`)}</g>`;

// The heads only; stem and bit are added below, flat for print and turned in keys3d.js.
export const heads = {
  // a seed head that travels
  global() {
    let s = '';
    for (let i = 0; i < 17; i++) {
      const a = -210 + (i / 16) * 240, [x, y] = pol(58, (a * Math.PI) / 180);
      s += line(`M80 92L${n(80 + x)} ${n(92 + y)}`, 2.6) + `<g transform="translate(${n(80 + x)} ${n(92 + y)}) rotate(${n(a)})">${solid('M-3 0L16 -9L10 0L16 9Z')}<circle cx="19" r="3.2"/></g>`;
    }
    return s + '<circle cx="80" cy="92" r="12"/>' + line('M80 100V180', 6) + mirror(solid(sideLeaf));
  },
  // two bellflowers leaning into one arch
  bridge() {
    const half = line('M80 180C40 160 22 116 34 76C42 48 62 34 80 34', 6) +
      `<g transform="translate(40 66) rotate(14)">${solid('M0 0C-14 2 -13 24 -23 38Q-14 35 -9 43Q0 35 9 43Q14 35 23 38C13 24 14 2 0 0Z')}<circle cy="50" r="4"/></g>` +
      solid('M27 104C8 100 0 84 2 66C18 72 28 86 30 102Z') + solid('M36 136C16 136 6 124 2 108C22 108 34 120 40 134Z');
    return mirror(half) + `<g transform="translate(80 36)">${solid('M0 0C-15 2 -14 28 -25 44Q-15 40 -10 49Q0 40 10 49Q15 40 25 44C14 28 15 2 0 0Z')}<circle cy="58" r="4.5"/><circle cy="-8" r="6"/></g>` + line('M80 104V180', 5);
  },
  // it bears fruit
  works() {
    const fruit = solid('M80 44C40 40 30 74 36 98C42 124 62 136 80 136C98 136 118 124 124 98C130 74 120 40 80 44ZM80 62C88 72 92 84 92 96C92 110 86 120 80 122C74 120 68 110 68 96C68 84 72 72 80 62Z', 'fill-rule="evenodd"') + solid('M80 44L62 18L74 26L80 12L86 26L98 18Z');
    let seeds = '';
    for (const [x, y] of [[80, 78], [76, 90], [84, 90], [80, 101], [76, 111], [84, 111]]) seeds += `<ellipse cx="${x}" cy="${y}" rx="2.8" ry="4"/>`;
    return fruit + seeds + line('M80 134V180', 6) + mirror(solid(sideLeaf)) + mirror(solid('M78 160C60 156 50 146 46 134C62 136 74 144 80 158Z'));
  },
  // one stem, two flowers grafted together
  hybrid() {
    let s = '';
    for (let i = 0; i < 7; i++) s += pet(75, 84, 14, 62, 9, 97 + i * 27.5);
    s += solid('M75 72a12 12 0 0 0 0 24z');
    for (const [a, k] of [[8, 1], [36, 0.96], [64, 0.9]]) s += `<g transform="rotate(${a} 85 128)">${solid(`M85 128L88 ${n(128 - 62 * k)}Q86 ${n(128 - 92 * k)} 96 ${n(128 - 90 * k)}Q100 ${n(128 - 108 * k)} 108 ${n(128 - 92 * k)}Q116 ${n(128 - 94 * k)} 112 ${n(128 - 66 * k)}Z`)}</g>`;
    return s + line('M80 60V180', 5) + mirror(solid(sideLeaf));
  },
};

// ---- The main key, flat: a K grown into the bow. It hangs, bow up. ------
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

function mainKey(small = false) {
  const X = 168, Y = 170, R = 132, k = small ? 1.55 : 1, at = (deg, r = R) => { const [x, y] = pol(r, (deg * Math.PI) / 180); return [X + x, Y + y]; };
  let s = '';
  // the loop: two branches from the collar, meeting thin on the far side
  for (const m of [1, -1]) {
    const l = [], r = [];
    for (let a = 0; a <= 182; a += 4) { const w = lerp(16, 9, a / 180) * (small ? 1.2 : 1); l.push(at(m * a, R + w).map(n).join(' ')); r.unshift(at(m * a, R - w).map(n).join(' ')); }
    s += solid(`M${l.join('L')}L${r.join('L')}Z`);
  }
  // trunk, arm and leg of a K that run back into the loop
  const hump = (a, b) => (t) => (a + b * Math.sin(Math.PI * t)) * k;
  s += '<g transform="rotate(-90 168 170)">' + pen([[168, 306], [104, 236], [146, 110], [78, 76]], hump(9, 8)) + pen([[124, 184], [178, 156], [256, 74], [178, 38]], hump(7, 7)) + pen([[154, 164], [206, 172], [196, 270], [292, 226]], hump(7, 9)) + '</g>';
  // collar, shaft and bit
  const x0 = X + R, sh = small ? 13 : 7.5;
  s += solid(`M${x0 - 4} ${Y - 20}h10v40h-10zM${x0 + 11} ${Y - 28}h12v56h-12zM${x0 + 28} ${Y - 18}h8v36h-8z`) + solid(`M${x0 + 36} ${Y - sh}H640a${sh} ${sh} 0 0 1 0 ${sh * 2}H${x0 + 36}z`);
  return s + solid(small ? `M540 ${Y}h84v84h-26v-28h-20v28h-38z` : `M548 ${Y}h74v84h-30v-26h-14v26h-30z`);
}
const lerp = (a, b, t) => a + (b - a) * t;

const flat = (name) => heads[name]() + stem() + solid(bits[Object.keys(heads).indexOf(name)], 'data-bit');
export const mainSvg = (small) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 660" fill="currentColor" aria-hidden="true"><g transform="translate(340 0) rotate(90)">${mainKey(small)}</g></svg>`;
export const keySvg = (name) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 0 188 366" fill="currentColor" aria-hidden="true">${flat(name)}</svg>`;

