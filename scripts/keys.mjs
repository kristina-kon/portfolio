import { n, pol } from './lib.mjs';
import { BEADS, ENAMEL, K, STROKES, trace, width } from './monogram.mjs';

// ---- Keys: solid silhouettes in currentColor --------------------------
const solid = (d, extra = '') => `<path d="${d}" ${extra}/>`;
const line = (d, w, extra = '') => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const ring = (x, y, rx, w, ry = rx, extra = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${rx}" ry="${ry}" fill="none" stroke="currentColor" stroke-width="${w}" ${extra}/>`;
const dot = (x, y, r) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}"/>`;
const stem = () => solid('M66 180h28v8h-28zM62 191h36v7h-36zM68 201h24v6h-24zM74 207h12v150a6 6 0 0 1-12 0z', 'data-turned=""');
export const bits = [
  'M86 296h34v12h-12v8h12v12h-12v8h12v12H86z',
  'M86 296h32v18h-14v6h14v28H86v-10h16v-6H86z',
  'M86 292h14v8h8v-8h14v24h-10v8h10v22H86z',
  'M86 296h36v14l-10 6 10 6v24h-12v-8h-8v8H86z',
];
const at = (cx, cy, r, deg) => { const [x, y] = pol(r, (deg * Math.PI) / 180); return [cx + x, cy + y]; };

// The loops only: each says what the text beside it says. Stem and bit are
// added below, flat for print and turned in keys3d.js.
export const heads = {
  // Global adapter: a globe on its stand, flat like a medal.
  global() {
    const { x, y, r, tilt } = GLOBE, arm = Array.from({ length: 28 }, (_, i) => at(x, y, r + 15, tilt - 90 - i * 7.52));
    const wire = ring(x, y, r, 6) + ring(x, y, r * 0.42, 4.5, r) + [-0.5, 0, 0.5].map((k) => { const w = r * Math.sqrt(1 - k * k); return line(`M${n(x - w)} ${n(y + k * r)}Q${x} ${n(y + k * r + 12)} ${n(x + w)} ${n(y + k * r)}`, 4.5); }).join('');
    return `<g transform="rotate(${tilt} ${x} ${y})">${wire}</g>` + line('M' + arm.map((p) => p.map(n).join(' ')).join('L'), 8) + [tilt - 90, tilt + 90].map((a) => dot(...at(x, y, r + 7.5, a), 8)).join('') + line(`M${x} ${y + r + 15}V180`, 9);
  },
  // Bridge between creativity and technology: a stone footbridge from a
  // garden, one high arch over water; the ripples gather into the stem
  bridge() {
    const X = 80, Y = 116, R = 43, half = 76, deck = (d) => Y - 12 - 55 * Math.cos((d / half) * (Math.PI / 2)) ** 1.3;
    const run = (w, f) => Array.from({ length: 41 }, (_, i) => { const d = (i / 20 - 1) * w; return `${n(X + d)} ${n(f(d))}`; }).join('L');
    const arc = (r, a, b) => Array.from({ length: 25 }, (_, i) => at(X, Y, r, a + ((b - a) * i) / 24).map(n).join(' ')).join('L');
    // walls, then the stones of the arch, held by a wire behind their joints
    let s = solid(`M${run(half, deck)}L${X + half} ${Y}L${arc(R + 15, 0, -180)}L${X - half} ${Y}Z`) + line(`M${arc(R + 10, 0, -180)}`, 5);
    for (let i = 0; i < 9; i++) s += solid(`M${arc(R, -i * 20 - 1.6, -i * 20 - 18.4)}L${arc(R + 11.5, -i * 20 - 18.4, -i * 20 - 1.6)}Z`);
    s += line(`M${run(70, (d) => deck(d) - 21)}`, 5);
    for (const d of [-70, -47, -24, 0, 24, 47, 70]) s += line(`M${X + d} ${n(deck(d) - 21)}V${n(deck(d) + 3)}`, 4.5) + dot(X + d, deck(d) - 23, 6);
    for (const [y, w] of [[132, 52], [146, 36], [160, 21]]) s += line(`M${X - w} ${y}Q${X - w / 2} ${y - 7} ${X} ${y}Q${X + w / 2} ${y + 7} ${X + w} ${y}`, 5);
    return s + line(`M${X - half + 2} ${Y}H${X + half - 2}`, 6) + line(`M${X} ${Y}V180`, 8);
  },
  // Creator of strategies that work: a labyrinth, and the way to its heart
  works() {
    const X = 80, Y = 86, ringed = (r, gap, half, w) => { const p = Array.from({ length: 40 }, (_, i) => at(X, Y, r, gap + half + (i / 39) * (360 - 2 * half)).map(n).join(' ')); return line(`M${p.join('L')}`, w); };
    const wall = (r, q, a) => { const [x, y] = at(X, Y, r, a), [u, v] = at(X, Y, q, a); return line(`M${n(x)} ${n(y)}L${n(u)} ${n(v)}`, 6); };
    return ringed(73, -58, 13, 8) + ringed(51, 128, 18, 7) + ringed(29, -20, 34, 6.5)
      + wall(73, 51, -36) + wall(73, 51, 90) + wall(51, 29, 160) + wall(51, 29, 20) + wall(51, 29, 262) + wall(29, 10, 160) + dot(X, Y, 12.5) + line(`M${X} ${Y + 73}V180`, 9);
  },
  // Hybrid expert: analytics, branding and management, linked into one
  hybrid() {
    const [a, b, c] = [[80, 46], [42, 111], [118, 111]], r = 39;
    let s = [a, b, c].map((p) => ring(...p, r, 7)).join('');
    const [ax, ay] = a, [bx, by] = b, [cx, cy] = c;
    s += solid(`M${ax} ${ay - 25}Q${ax + 4} ${ay - 4} ${ax + 25} ${ay}Q${ax + 4} ${ay + 4} ${ax} ${ay + 25}Q${ax - 4} ${ay + 4} ${ax - 25} ${ay}Q${ax - 4} ${ay - 4} ${ax} ${ay - 25}Z`);
    for (const [x, h] of [[-17, 14], [-5, 26], [7, 38]]) s += solid(`M${bx + x - 1} ${by + 19}v${-h}h9v${h}z`);
    s += line(`M${cx} ${cy - 14}L${cx - 16} ${cy + 13}M${cx} ${cy - 14}L${cx + 16} ${cy + 13}`, 4) + dot(cx, cy - 15, 8.5) + dot(cx - 16, cy + 13, 7.5) + dot(cx + 16, cy + 13, 7.5);
    return s + line(`M80 ${111}V180`, 8);
  },
};
const GLOBE = { x: 80, y: 84, r: 57, tilt: 23 };

// ---- The main key, flat. It hangs, bow up. ------------------------------
function mainKey(small = false) {
  const X = 170, Y = 182, S = 100, k = small ? 1.7 : 1.06, sh = small ? 13 : 8.5, base = Y + 1.5 * S;
  let s = '';
  // At the size of an icon the scrolls would clog: a plain outline stands in for them.
  const lobes = `M${ENAMEL.map(([x, y]) => `${n(X + x * S)} ${n(Y - y * S)}`).join('L')}Z`;
  s += small ? line(lobes, 20) : `<path d="${lobes}" fill="#2c6a69"/>` + BEADS.map(([x, y, r]) => dot(X + x * S, Y - y * S, r * S)).join('');
  for (const [pts, w] of small ? K : STROKES) {
    const line = trace(pts), l = [], r = [], far = [0];
    line.forEach((p, i) => { if (i) far.push(far[i - 1] + Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1])); });
    line.forEach(([x, y], i) => {
      const [p, q] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, h = width(w, far[i] / far[far.length - 1]) * k, nx = (-(q[1] - p[1]) / L) * h, ny = ((q[0] - p[0]) / L) * h;
      l.push(`${n(X + (x + nx) * S)} ${n(Y - (y + ny) * S)}`); r.unshift(`${n(X + (x - nx) * S)} ${n(Y - (y - ny) * S)}`);
    });
    s += solid(`M${l.join('L')}L${r.join('L')}Z`) + [0, line.length - 1].map((i) => dot(X + line[i][0] * S, Y - line[i][1] * S, n(width(w, i ? 1 : 0) * k * S))).join('');
  }
  s += solid(`M${X - 20} ${n(base - 2)}h40v12h-40zM${X - 30} ${n(base + 15)}h60v12h-60zM${X - 18} ${n(base + 32)}h36v8h-36z`) + solid(`M${X - sh} ${n(base + 38)}H${X + sh}V640a${sh} ${sh} 0 0 1 ${-2 * sh} 0Z`);
  return s + solid(small ? `M${X} 540v84h84v-26h-28v-20h28v-38z` : `M${X} 548v74h84v-30h-26v-14h26v-30z`);
}

const flat = (name) => heads[name]() + stem() + solid(bits[Object.keys(heads).indexOf(name)], 'data-bit=""');
export const mainSvg = (small) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 660" fill="currentColor" aria-hidden="true">${mainKey(small)}</svg>`;
export const keySvg = (name) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 0 188 366" fill="currentColor" aria-hidden="true">${flat(name)}</svg>`;
