// Plants. Leaves, petals and bracts are drawn as blades in space, so they turn
// and overlap as real ones do, but each is printed as one flat colour inside an
// ink line, the way Bilibin's were. x runs right, y up, z towards you; feet stand at 0,0.
import { INK, n, g } from './lib.mjs';
import { mass, LEAF, leafAt } from './forest.mjs';

const { sin, cos, PI, sqrt, max, min, floor, hypot } = Math;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const lerp = (a, b, t) => a + (b - a) * t;
const jit = (rnd, k) => [(rnd() - 0.5) * k, (rnd() - 0.5) * k, (rnd() - 0.5) * k];
export const pick = (rnd, l) => l[floor(rnd() * l.length)];

// Dark to light. Night keeps the first steps close together.
export const DYE = {
  deep: ['#10191a', '#14201e', '#1a2925', '#22352b', '#2c4433', '#3d5a3f'],
  leaf: ['#1a2720', '#22332a', '#2e4430', '#435739', '#5e6b41', '#7d8253'],
  olive: ['#23281b', '#343a24', '#4c5130', '#6a6a3d', '#878350', '#a59c66'],
  blue: ['#142023', '#1a2b2e', '#243a3c', '#304b4a', '#41605a', '#5f7a6e'],
  bract: ['#35152c', '#521d42', '#74295a', '#963d72', '#b45c8c', '#cd8bab'],
  bone: ['#4c4c4c', '#706c64', '#958d7c', '#b8ad93', '#d3c7a8', '#e6dbbd'],
  wine: ['#2c1216', '#451a1e', '#622527', '#823531', '#9e4c40', '#b97460'],
  mauve: ['#262338', '#383453', '#4f4970', '#6a638c', '#8a83a6', '#b0a9bd'],
  dusk: ['#1d2b3d', '#2b3f57', '#3e5773', '#58738e', '#7c93a6', '#a9b7ba'],
  bark: ['#1a1719', '#29231f', '#3a312a', '#4d4136', '#615244', '#7a6a55'],
};

// Half-widths from stalk to tip.
const SHAPE = {
  ovate: (t) => sin(PI * t ** 0.72) * (1 - 0.25 * t),
  lance: (t) => sin(PI * t ** 0.85),
  bract: (t) => sin(PI * t ** 0.62) * (1 - 0.12 * t) + 0.02,
  petal: (t) => sin(PI * min(1, 0.08 + t * 0.8)) ** 0.8 * (t > 0.92 ? sqrt(max(0, 1 - ((t - 0.92) / 0.08) ** 2)) * 0.7 + 0.3 : 1),
  heart: (t) => (t < 0.12 ? sqrt(t / 0.12) * 0.78 : sin(PI * (0.3 + 0.7 * ((t - 0.12) / 0.88) ** 0.85)) * 0.97),
};

const line = (p) => { let d = `M${n(p[0][0])} ${n(-p[0][1])}`; for (let i = 1; i < p.length - 1; i++) d += `Q${n(p[i][0])} ${n(-p[i][1])} ${n((p[i][0] + p[i + 1][0]) / 2)} ${n(-(p[i][1] + p[i + 1][1]) / 2)}`; const e = p[p.length - 1]; return d + `L${n(e[0])} ${n(-e[1])}`; };
const more = (p) => line(p).replace('M', 'L');
const MOON = unit([0.25, 0.75, 0.62]);

// One blade. dir: where it grows; up: which way its face looks.
export function blade(rnd, { o, dir, up, L, w = 0.3, shape = 'ovate', droop = 0.35, fold = 0.35, dye, light = MOON, bias = 0, sw = 1.2, veins = L > 60 ? 6 : 0, wave = 0 }) {
  const d = unit(dir), nr = unit(add(up, d, -dot(up, d))), sd = cross(d, nr), W = SHAPE[shape], m = L > 60 ? 12 : 6, mid = [], a = [], b = [], ph = rnd() * 6;
  for (let i = 0; i <= m; i++) {
    const t = i / m, c = add(add(o, d, L * t * (1 - 0.18 * droop * t)), nr, -droop * L * t * t), h = W(t) * L * w, wv = wave ? 1 + wave * sin(t * 17 + ph) : 1, wv2 = wave ? 1 + wave * sin(t * 15 + ph * 2) : 1;
    mid.push(c); a.push(add(add(c, sd, h * cos(fold) * wv), nr, h * sin(fold))); b.push(add(add(c, sd, -h * cos(fold) * wv2), nr, h * sin(fold)));
  }
  // one flat colour; only depth, never the light on it, moves it a step
  const flatTone = dye[max(2, min(4, floor(3.5 + bias * 5)))];
  const pa = line(mid) + more([...a].reverse()) + 'Z', pb = line(mid) + more([...b].reverse()) + 'Z';
  let s = `<path d="${pa}${pb}" fill="${flatTone}"/>`;
  if (veins) { let v = ''; for (let i = 0; i < veins; i++) { const t = 0.08 + (i / veins) * 0.74, q = floor(t * m), r = min(m, q + 3); for (const e of [a, b]) { const M1 = mid[q], E = e[r], K = add(M1, add(E, M1, -1), 0.9), C = add(add(M1, add(E, M1, -1), 0.45), d, -L * 0.02); v += `M${n(M1[0])} ${n(-M1[1])}Q${n(C[0])} ${n(-C[1])} ${n(K[0])} ${n(-K[1])}`; } } s += `<path d="${v}" fill="none" stroke="${INK}" stroke-width="${n(sw * 0.75)}" opacity=".75"/>`; }
  s += `<path d="${line(a)}${more([...b].reverse())}Z${line(mid)}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  return { z: (o[2] + mid[m][2]) / 2, s };
}
export const flat = (list) => list.sort((p, q) => p.z - q.z).map((l) => l.s).join('');
// A stem as a tapering tube: ink, body, and its lit side.
export function stem(pts, w, dye, z = 0, taper = 0.4) {
  const L = [], R = [], M = [], k = pts.length - 1;
  pts.forEach((p, i) => { const q = pts[min(k, i + 1)], r = pts[max(0, i - 1)], l = hypot(q[0] - r[0], q[1] - r[1]) || 1, nx = -(q[1] - r[1]) / l, ny = (q[0] - r[0]) / l, h = (w / 2) * lerp(1, taper, i / k); L.push([p[0] + nx * h, p[1] + ny * h]); R.push([p[0] - nx * h, p[1] - ny * h]); M.push([p[0] - nx * h * 0.1, p[1] - ny * h * 0.1]); });
  return { z, s: `<path d="${line(L)}${more([...R].reverse())}Z" fill="${dye[4]}" stroke="${INK}" stroke-width="1.8"/>` };
}
export const curve = (a, b, c, k = 10) => Array.from({ length: k + 1 }, (_, i) => { const t = i / k, u = 1 - t; return [0, 1, 2].map((j) => u * u * a[j] + 2 * u * t * b[j] + t * t * c[j]); });

// Foliage: a black mass, and on it sprays of leaves, each spray one flat
// colour inside one line, with the dark left open between them.
// lobes: [x, y, z, rx, ry]; dye: two palettes, for the shade and the moon side.
export function crown(rnd, lobes, count, { size = 26, dye = [DYE.deep, DYE.leaf], kind = 'round', dens = 1 } = {}) {
  let s = '', dark = [];
  const tones = [dye[0][2], dye[0][4], dye[1][3], dye[1][4]], k = size / 30, sprays = [];
  for (const [x, y, z, rx, ry] of lobes) {
    dark.push(`<ellipse cx="${n(x)}" cy="${n(-y)}" rx="${n(rx * 0.9)}" ry="${n(ry * 0.9)}"/>`);
    for (let i = 0; i < (rx * ry * 3.1) / (size * size * 2.35) * dens; i++) {
      const a = rnd() * 6.283, q = sqrt(rnd()) * 0.98, u = cos(a) * q, v = sin(a) * q, lit = u * 0.25 + v * 0.75 + (rnd() - 0.5) * 0.9, dir = Math.atan2(u + (rnd() - 0.5) * 0.9, v + 0.25 + (rnd() - 0.5) * 0.9) * 57.3, list = [], c = 5 + floor(rnd() * 4), len = size * (1.5 + rnd());
      const X = x + u * rx, Y = -y - v * ry, sn = sin(dir / 57.3), cs = -cos(dir / 57.3), sag = (rnd() - 0.3) * size * 0.9;
      let d = `M${n(X)} ${n(Y)}`;
      for (let j = 1; j <= c; j++) { const t = j / c, px = X + sn * len * t, py = Y + cs * len * t + sag * t * t; d += `L${n(px)} ${n(py)}`; list.push(leafAt(LEAF[kind], px, py, dir + (j === c ? 0 : (j % 2 ? 58 : -58)) + (rnd() - 0.5) * 24, k * (0.75 + rnd() * 0.45))); }
      sprays.push({ z: z + lit * 60 + rnd() * 30, s: mass(list, tones[max(0, min(3, floor(1.45 + lit * 1.9)))], 1.7) + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="1.5"/>` });
    }
  }
  return `<g fill="#0f1717">${dark.join('')}</g>` + flat(sprays);
}

// Bougainvillea glabra: three papery bracts, each round a thin cream tube with
// a small star at its mouth, in sprays at the ends of long thorny canes.
export function floret(rnd, o, face, r, { dye = DYE.bract, bias = 0 } = {}) {
  const f = unit(face), s0 = unit(cross(f, [0.2, 1, 0.1])), s1 = cross(f, s0), a0 = rnd() * 6, list = [];
  for (let i = 0; i < 3; i++) { const a = a0 + i * 2.094 + (rnd() - 0.5) * 0.4, side = add([s0[0] * cos(a), s0[1] * cos(a), s0[2] * cos(a)], s1, sin(a)); list.push(blade(rnd, { o, dir: add(side, f, 0.42), up: add(f, side, -0.5), L: r * (0.9 + rnd() * 0.25), w: 0.4, shape: 'bract', droop: -0.12 + rnd() * 0.4, fold: 0.22, dye, bias: bias + 0.1, sw: 1, veins: r > 26 ? 4 : 0 })); }
  let tube = '';
  const tip = add(o, f, r * 0.42); if (f[2] > 0.15 && rnd() > 0.25) for (let i = 0; i < 5; i++) { const a = a0 + i * 1.257; tube += `<circle cx="${n(tip[0] + cos(a) * r * 0.075)}" cy="${n(-tip[1] + sin(a) * r * 0.075)}" r="${n(r * 0.055)}"/>`; }
  const z = o[2] + r * 0.4; return [...list, ...(tube ? [{ z: z + 50, s: `<g fill="#d9cda8" stroke="${INK}" stroke-width=".7">${tube}</g>` }] : [])];
}
export function bougainvillea(rnd, canes, { r = 17, dens = 1, leafy = 1 } = {}) {
  const out = [], back = [];
  for (const [a, b, c, w = 7] of canes) {
    const p = curve(a, b, c, 14); back.push(stem(p, w, DYE.bark));
    const len = hypot(c[0] - a[0], c[1] - a[1]), N = (len / r) * 1.35 * dens;
    for (let i = 0; i < N * 1.5 * leafy; i++) { const t = rnd(), q = p[floor(t * 14)], o = add(q, jit(rnd, r * 5)); out.push(blade(rnd, { o, dir: add(jit(rnd, 2), [0, -0.5, 0.3]), up: add([0, 0.7, 0.8], jit(rnd, 1)), L: r * (1.2 + rnd() * 0.8), w: 0.32, dye: rnd() > 0.6 ? DYE.olive : DYE.leaf, bias: -0.12 + o[2] / 400, sw: 1 })); }
    for (let i = 0; i < N; i++) {
      const t = 0.12 + 0.88 * rnd() ** 0.65, q = p[min(14, floor(t * 15))], ctr = add(q, [(rnd() - 0.5) * r * 5.4, (rnd() - 0.6) * r * 4.6, rnd() * r * 2.6]), k = 3 + floor(rnd() * 5 * (0.5 + t));
      const lit = (ctr[1] - q[1]) / (r * 9);
      for (let j = 0; j < k; j++) { const u = unit(add(jit(rnd, 2), [0, 0.1, 0.75])); out.push(...floret(rnd, add(ctr, u, r * 1.15), u, r * (0.8 + rnd() * 0.45), { bias: lit + (rnd() - 0.6) * 0.16 })); }
    }
  }
  return flat(back) + flat(out);
}

// A rose, opened: petals cupped in rings, the outer ones falling back.
export function rose(rnd, r, dye, face = [0, 0.35, 1], bias = 0) {
  const f = unit(face), s0 = unit(cross(f, [0.1, 1, 0])), s1 = cross(f, s0), out = [];
  [[6, 1, 0.15, 0.55], [6, 0.86, 0.5, 0.4], [5, 0.7, 0.95, 0.2], [5, 0.52, 1.6, 0.05], [3, 0.36, 3, -0.1]].forEach(([k, q, lift, droop], ring) => {
    for (let i = 0; i < k; i++) { const a = (i / k) * 6.283 + ring * 0.7 + (rnd() - 0.5) * 0.3, side = add([s0[0] * cos(a), s0[1] * cos(a), s0[2] * cos(a)], s1, sin(a)), p = blade(rnd, { o: add([0, 0, 0], side, r * 0.06), dir: add(side, f, lift), up: add(f, side, -lift), L: r * q * (0.92 + rnd() * 0.16), w: 0.52, shape: 'petal', droop, fold: 0.1 + rnd() * 0.16, dye, bias: bias + 0.13 - ring * 0.045, sw: 1.1 }); p.z += ring * r * 2 + side[1] * -r * 0.3; out.push(p); }
  });
  return flat(out);
}
// Arching rose canes with leaves in fives and flowers here and there.
export function roseCane(rnd, pts, { r = 22, dye = DYE.bone, blooms = 5, leaves = 1 } = {}) {
  const k = pts.length - 1, out = []; let s = stem(pts, 6, DYE.bark).s, f = '';
  for (let i = 0; i < k * 3 * leaves; i++) { const q = pts[floor(rnd() * k)], d = unit(add(jit(rnd, 2), [0, 0, 0.3])), side = unit(cross(d, [0, 0.4, 1])); for (const [t, m] of [[0.5, 1], [0.5, -1], [1, 1], [1, -1], [1.25, 0]]) out.push(blade(rnd, { o: add(q, d, r * t * 1.5), dir: add(d, side, m * 1.1), up: add([0, 0.6, 0.8], jit(rnd, 0.5)), L: r * 1.0, w: 0.34, dye: DYE.leaf, bias: -0.06, sw: 1 })); }
  for (let i = 0; i < blooms; i++) { const q = pts[min(k, floor(((i + 0.3 + rnd() * 0.5) / blooms) * (k + 1)))]; f += g(q[0] + (rnd() - 0.5) * r * 1.8, -q[1] + (rnd() - 0.5) * r * 1.8, 0, 1, rose(rnd, r * (0.7 + rnd() * 0.5), dye, [(rnd() - 0.5) * 1.6, rnd() * 0.7 - 0.1, 1])); }
  return s + flat(out) + f;
}

// ---- Big plants for the edge of the picture ------------------------------
// Burdock: leaves as long as an arm, waved and deeply veined.
export function burdock(rnd, R, k = 7, dye = DYE.leaf, bias = 0) {
  const out = [];
  for (let i = 0; i < k; i++) {
    const a = PI * (0.06 + 0.88 * ((i + 0.5) / k)) + (rnd() - 0.5) * 0.2, up = 0.7 + rnd() * 0.7, reach = R * (0.45 + rnd() * 0.45), z = (rnd() - 0.3) * R * 0.5, b = [cos(a) * reach * 0.85, sin(a) * reach * up, z];
    out.push(stem(curve([cos(a) * 6, 0, 0], [b[0] * 0.25, b[1] * 0.8, z / 2], b, 8), R * 0.055, DYE.olive, z - 3, 0.6));
    out.push(blade(rnd, { o: b, dir: [cos(a) * 1.1, 0.25 + sin(a) * 0.35, 0.45 + rnd() * 0.5], up: [cos(a) * -0.25, 0.9, 0.75], L: R * (0.8 + rnd() * 0.35), w: 0.42, shape: 'heart', droop: 0.42 + rnd() * 0.2, fold: 0.24, dye, wave: 0.07, veins: 7, sw: 1.7, bias: bias + (rnd() - 0.5) * 0.12 }));
  }
  return flat(out);
}
// Fern: every frond is a single toothed shape in one colour.
export function fern(rnd, R, k = 7, dye = DYE.leaf, bias = 0) {
  let s = '';
  const order = Array.from({ length: k }, (_, i) => i).sort((a, b) => Math.abs(b - k / 2) - Math.abs(a - k / 2));
  for (const i of order) {
    const a = PI * (0.03 + 0.94 * ((i + 0.5) / k)) + (rnd() - 0.5) * 0.2, L = R * (0.85 + rnd() * 0.3), N = 17, p = curve([0, 0, 0], [cos(a) * L * 0.35, L * (0.5 + 0.35 * sin(a)), 0], [cos(a) * L * 0.98, L * (0.1 + 0.62 * sin(a)), 0], N), list = [];
    for (let j = 2; j < N; j++) for (const m of [-1, 1]) {
      const an = Math.atan2(-(p[j + 1][1] - p[j][1]), p[j + 1][0] - p[j][0]) * 57.3 + 90 + m * 62, q = (sin(PI * min(1, (j / N) ** 0.75)) * L * 0.27 + 5) / 38;
      list.push(leafAt(FROND, p[j][0], -p[j][1], an, q));
    }
    s += mass(list, dye[max(2, min(4, floor(3.6 + bias * 5 + (rnd() - 0.5) * 1.6)))], 1.3) + `<path d="${line(p)}" fill="none" stroke="${INK}" stroke-width="${n(1.4 + R * 0.006)}"/>`;
  }
  return s;
}
const FROND = 'M-2 1L-3.4 -8L-2 -9L-3 -17L-1.6 -18L-2 -26L0 -38L2 -26L1.6 -18L3 -17L2 -9L3.4 -8L2 1Z';
// Giant hogweed: a ribbed stem and wide white plates of flowers.
export function hogweed(rnd, h, R, lean = 0, bias = 0) {
  const p = curve([0, 0, 0], [lean * 0.2, h * 0.5, 0], [lean, h, 0], 12), out = [stem(p, R * 0.12, DYE.olive, -20, 0.55)];
  const plate = (o, r, tilt) => {
    const N = 19; let rays = '', heads = '';
    const pts = Array.from({ length: N }, (_, i) => { const a = i * 2.4, q = sqrt((i + 0.4) / N); return [o[0] + cos(a) * r * q + tilt * r * 0.2, o[1] + r * (0.46 - q * q * 0.3) + sin(a) * r * q * 0.26, sin(a) * -q]; }).sort((a, b) => a[2] - b[2]);
    for (const [x, y, z] of pts) {
      rays += `M${n(o[0])} ${n(-o[1])}Q${n(lerp(o[0], x, 0.5))} ${n(-lerp(o[1], y, 0.75))} ${n(x)} ${n(-y)}`; const c = r * 0.19;
      heads += `<ellipse cx="${n(x)}" cy="${n(-y)}" rx="${n(c)}" ry="${n(c * 0.5)}" fill="${DYE.bone[2]}" stroke="${INK}" stroke-width="1.1"/>`;
      for (let i = 0; i < 15; i++) { const a = i * 2.4, q = sqrt(i / 15) * c; heads += `<circle cx="${n(x + cos(a) * q)}" cy="${n(-y - c * 0.16 + sin(a) * q * 0.5)}" r="${n(c * (0.13 + rnd() * 0.07))}" fill="${DYE.bone[sin(a) > 0.55 ? 3 : 4]}" stroke="${INK}" stroke-width=".55"/>`; }
    }
    return { z: 60 + r, s: `<path d="${rays}" fill="none" stroke="${INK}" stroke-width="${n(r * 0.035 + 1.6)}"/><path d="${rays}" fill="none" stroke="${DYE.olive[3]}" stroke-width="${n(r * 0.02)}"/>${heads}` };
  };
  out.push(plate(p[12], R, lean / h));
  for (const [t, m, q] of [[0.62, 1, 0.6], [0.74, -1, 0.66]]) { const s = p[floor(t * 12)], e = [s[0] + m * R * 1.0, s[1] + h * 0.17, 0]; out.push(stem(curve(s, [s[0] + m * R * 0.7, s[1] + 6, 0], e, 8), R * 0.06, DYE.olive, -10, 0.6), plate(e, R * q, m * 0.4)); }
  // toothed leaves in threes along the stem
  for (const [t, m] of [[0.16, -1], [0.3, 1], [0.46, -1]]) { const s = p[floor(t * 12)], L = R * 1.15 * (1.2 - t); for (const a of [-0.75, 0, 0.75]) out.push(blade(rnd, { o: add(s, [m * L * 0.35, L * 0.16, 0]), dir: [m, 0.25 + a * 0.9, 0.35], up: [-m * 0.2, 0.9, 0.7], L: L * (a ? 0.75 : 1), w: 0.27, shape: 'ovate', droop: 0.4, fold: 0.3, dye: DYE.leaf, wave: 0.2, veins: 6, sw: 1.5, bias })); out.push(stem([s, add(s, [m * L * 0.35, L * 0.16, 0])], R * 0.06, DYE.olive, 0, 1)); }
  return flat(out);
}
// White lilies: six petals rolling back from the throat.
export function lily(rnd, h, R, { dye = DYE.bone, heads = 3, lean = 0 } = {}) {
  const p = curve([0, 0, 0], [lean * 0.2, h * 0.5, 0], [lean, h, 0], 16), out = [stem(p, 9, DYE.olive, -5, 0.5)];
  for (let i = 1; i < 15; i++) { const a = i * 2.3; out.push(blade(rnd, { o: p[i], dir: [cos(a), 0.7, sin(a) * 0.8], up: [-cos(a) * 0.7, 0.7, 0.4 + sin(a) * 0.3], L: R * (1.5 - i * 0.05), w: 0.11, shape: 'lance', droop: 0.5, dye: DYE.leaf, veins: 0, sw: 1.2 })); }
  for (let j = 0; j < heads; j++) {
    const m = [0, -1, 1, -0.5][j], o = add(p[16 - (j ? 1 : 0)], [m * R * 0.95, j ? -R * 0.25 : R * 0.35, j ? 20 : 0]), f = unit([m * 0.9 + 0.12, 0.12, 1]), s0 = unit(cross(f, [0, 1, 0.1])), s1 = cross(f, s0);
    out.push(stem(curve(p[14], [p[15][0] + m * R * 0.5, o[1] + R * 0.2, 0], add(o, f, -R * 0.2), 6), 6, DYE.olive, 2, 0.8));
    for (const ring of [0, 1]) for (let i = 0; i < 3; i++) { const a = i * 2.094 + ring * 1.047 + 0.5, side = add([s0[0] * cos(a), s0[1] * cos(a), s0[2] * cos(a)], s1, sin(a)), b = blade(rnd, { o, dir: add(side, f, 0.75), up: add(f, side, -0.75), L: R * 1.02, w: ring ? 0.27 : 0.2, shape: 'lance', droop: 0.42, fold: 0.22, dye, veins: 3, sw: 1.3, bias: 0.06 }); b.z = 100 + j * 10 + ring; out.push(b); }
    let st = ''; for (let i = 0; i < 6; i++) { const a = i * 1.047, e = add(add(o, f, R * 0.5), add([s0[0] * cos(a), s0[1] * cos(a), 0], s1, sin(a)), R * 0.17); st += `<path d="M${n(o[0])} ${n(-o[1])}L${n(e[0])} ${n(-e[1])}" stroke="#8b8a5c" stroke-width="1.6"/><ellipse cx="${n(e[0])}" cy="${n(-e[1])}" rx="${n(R * 0.055)}" ry="${n(R * 0.025)}" fill="#7a3f24" stroke="${INK}" stroke-width=".8"/>`; } out.push({ z: 105 + j * 10, s: st });
  }
  return flat(out);
}
// Delphinium: a loose spire, buds at the tip.
export function spire(rnd, h, r, dye, lean = (rnd() - 0.5) * h * 0.14, bias = 0) {
  const p = curve([0, 0, 0], [lean * 0.2, h * 0.5, 0], [lean, h, 0], 30), out = [stem(p, r * 0.32 + 2, DYE.olive, -r, 0.4)];
  for (let i = 0; i < 9; i++) { const a = rnd() * 6.283, q = p[2 + floor(rnd() * 8)]; for (const v of [-0.6, -0.2, 0.2, 0.6]) out.push(blade(rnd, { o: q, dir: [cos(a) + v * 0.5, 0.35 + v * 0.5, sin(a) * 0.7], up: [0, 1, 0.6], L: r * (3.1 - i * 0.12), w: 0.13, shape: 'lance', droop: 0.4, dye: DYE.leaf, sw: 1, veins: 0, bias: -0.05 + bias })); }
  const N = floor(h * 0.6 / (r * 0.36));
  for (let i = 0; i < N; i++) {
    const t = 0.36 + 0.64 * (i / N), q = p[min(30, floor(t * 30))], a = i * 2.4, k = r * (1.1 - ((t - 0.36) / 0.64) ** 1.6 * 0.8), u = [cos(a), 0.05, sin(a) * 0.9 + 0.25]; if (u[2] < -0.35) continue;
    const o = add([q[0], h * t, 0], u, k * 0.95), f = unit(u), s0 = unit(cross(f, [0, 1, 0.1])), s1 = cross(f, s0);
    for (let j = 0; j < (t > 0.9 ? 2 : 5); j++) { const b = j * 1.257 + a, side = add([s0[0] * cos(b), s0[1] * cos(b), s0[2] * cos(b)], s1, sin(b)); out.push(blade(rnd, { o, dir: add(side, f, 0.4), up: add(f, side, -0.4), L: k * (0.9 + rnd() * 0.2), w: 0.42, shape: 'petal', droop: 0.1, fold: 0.15, dye, sw: 0.9, veins: 0, bias: bias + 0.04 + (rnd() - 0.5) * 0.1 })); }
    if (t < 0.88 && u[2] > 0) out.push({ z: o[2] + k, s: `<circle cx="${n(o[0])}" cy="${n(-o[1])}" r="${n(k * 0.16)}" fill="#cfc29c" stroke="${INK}" stroke-width=".8"/>` });
  }
  return flat(out);
}
