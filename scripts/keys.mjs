import { n, pol } from './lib.mjs';
import { STROKES, trace, width } from './monogram.mjs';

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
  // Global adapter: a globe on its stand. In 3D the globe is round (GLOBE).
  global() {
    const { x, y, r, tilt } = GLOBE, arm = Array.from({ length: 28 }, (_, i) => at(x, y, r + 15, tilt - 90 - i * 7.52));
    const wire = ring(x, y, r, 6) + ring(x, y, r * 0.42, 4.5, r) + [-0.5, 0, 0.5].map((k) => { const w = r * Math.sqrt(1 - k * k); return line(`M${n(x - w)} ${n(y + k * r)}Q${x} ${n(y + k * r + 12)} ${n(x + w)} ${n(y + k * r)}`, 4.5); }).join('');
    return `<g data-globe="" transform="rotate(${tilt} ${x} ${y})">${wire}</g>` + line('M' + arm.map((p) => p.map(n).join(' ')).join('L'), 8) + [tilt - 90, tilt + 90].map((a) => dot(...at(x, y, r + 7.5, a), 8)).join('') + line(`M${x} ${y + r + 15}V180`, 9);
  },
  // Bridge between creativity and technology: one bank grows leaves, the other is a circuit
  bridge() {
    const X = 76, Y = 92, R = 70; let s = line(`M${X} ${Y + R}A${R} ${R} 0 0 1 ${X} ${Y - R}`, 6.5) + line(`M${X} ${Y + R}L${X + 34} ${Y + R}L${X + R} ${Y + 36}V${Y - 36}L${X + 36} ${Y - R}H${X}`, 6.5);
    for (const a of [112, 138, 164, 190, 216, 242]) for (const [r, turn, k] of [[R - 1, -34, 1], [R + 1, 22, 0.9]]) {
      const [x, y] = at(X, Y, r, a); if (r < R && a > 150 && a < 205) continue;
      s += `<g transform="translate(${n(x)} ${n(y)}) rotate(${a + 90 + (r < R ? 145 : turn)}) scale(${k})">${solid('M0 0C5 -10 16 -11 27 -3C18 6 7 8 0 0Z')}</g>`;
    }
    for (const [x, y, u, v] of [[X + 53, Y - 54, 68, -69], [X + R, Y - 18, 88, -18], [X + R, Y + 22, 88, 22], [X + 53, Y + 54, 68, 69]]) s += line(`M${x} ${y}L${X + u} ${Y + v}`, 5) + dot(X + u, Y + v, 7);
    const deck = Y + 22, top = Y - 32, cable = `M${X - R} ${deck - 6}Q${X - 46} ${deck - 14} ${X - 36} ${top}Q${X} ${deck + 6} ${X + 36} ${top}Q${X + 46} ${deck - 14} ${X + R} ${deck - 6}`;
    s += line(cable, 4) + solid(`M${X - R} ${deck - 4}H${X + R}V${deck + 5}H${X - R}Z`);
    for (const m of [-1, 1]) s += solid(`M${X + m * 36 - 5} ${top - 6}h10v${deck - top + 32}h-10z`);
    for (const [x, y] of [[-22, -8], [-8, 1], [8, 1], [22, -8]]) s += line(`M${X + x} ${Y + y - 1}V${deck}`, 3);
    return s + line(`M${X} ${Y + R}Q80 ${Y + R} 80 180`, 8);
  },
  // Creator of strategies that work: the knight, inside a working wheel
  works() {
    const X = 80, Y = 88, N = 12, out = [];
    for (let i = 0; i < N; i++) for (const [d, r] of [[-9.5, 65], [-6, 79], [6, 79], [9.5, 65]]) out.push(at(X, Y, r, (i * 360) / N + d - 90).map(n).join(' '));
    const hole = Array.from({ length: 48 }, (_, i) => at(X, Y, 54, -i * 7.5).map(n).join(' '));
    const knight = 'M52 128H112V118H106C109 94 107 66 88 52L84 38L74 49C62 52 53 64 46 80C43 87 47 93 54 93C61 92 65 86 75 86C73 98 60 104 60 118H52Z';
    return solid(`M${out.join('L')}ZM${hole.join('L')}Z`, 'fill-rule="evenodd"') + `<g transform="translate(1 1)">${solid(knight)}</g>` + solid('M44 128H118V139H44Z') + line(`M${X} 150V180`, 9);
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
export const GLOBE = { x: 80, y: 84, r: 57, tilt: 23 };

// ---- The main key, flat. It hangs, bow up. ------------------------------
function mainKey(small = false) {
  const X = 170, Y = 172, S = 102, k = small ? 1.6 : 1.06, sh = small ? 13 : 8.5, base = Y + 1.58 * S;
  let s = '';
  // At the size of an icon the plait would clog: a plain ring stands in for it.
  if (small) s += ring(X, Y, 1.5 * S, 21);
  for (const [pts, w] of small ? STROKES.slice(2, 4) : STROKES) {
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
