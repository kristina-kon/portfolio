// The bow of the main key and its K, as pen strokes. keys.mjs prints them flat and
// keys3d.js casts them in metal, so both are always the same drawing.
// Units: the bow reaches about 1.5 from 0,0; y points up.
// A stroke is [points, widths]: the pen passes through the points, and its half
// width goes through the widths, evenly spread from the first point to the last.
const RAD = Math.PI / 180;
// A volute: from angle a turning by turn degrees, its radius going from r to q.
const volute = (cx, cy, a, turn, r, q, k = 20) => Array.from({ length: k + 1 }, (_, i) => { const t = i / k, b = (a + turn * t) * RAD, h = r + (q - r) * t ** 0.85; return [cx + Math.cos(b) * h, cy + Math.sin(b) * h]; });
// One lobe of the bow: most of a circle, whose ends turn over into small curls
// on the outside. Angles run counter-clockwise from a to b.
const curl = (cx, cy, r, a, way, q, turn = 430) => volute(cx + Math.cos(a * RAD) * (r + q), cy + Math.sin(a * RAD) * (r + q), a + 180, -way * turn, q, q * 0.3, 18).slice(1);
const arc = (cx, cy, r, a, b, k = 24) => Array.from({ length: k + 1 }, (_, i) => { const t = (a + ((b - a) * i) / k) * RAD; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; });
const lobe = (cx, cy, r, a, b, q) => [...curl(cx, cy, r, a, -1, q).reverse(), ...arc(cx, cy, r, a, b), ...curl(cx, cy, r, b, 1, q)];
// A crescent inside the lobe, its ends rolled inwards.
const crescent = (cx, cy, r, mid, half) => { const roll = (a, way) => { const q = r * 0.42, c = r - q; return volute(cx + Math.cos(a * RAD) * c, cy + Math.sin(a * RAD) * c, a, way * 400, q, q * 0.35, 16).slice(1); }; return [...roll(mid - half, -1).reverse(), ...arc(cx, cy, r, mid - half, mid + half, 14), ...roll(mid + half, 1)]; };
const shift = (pts, k, x, y, z) => pts.map(([a, b, c = 0]) => [a * k + x, b * k + y, c * k + z]);

// The initial: trunk, then arm and leg as one line which passes once round it.
const LETTER = [
  [[...volute(-0.74, 0.62, 470, -470, 0.07, 0.37), [-0.35, 0.3], [-0.35, 0], [-0.38, -0.32], [-0.42, -0.54], ...volute(-0.75, -0.72, 0, -470, 0.32, 0.07)], [0.07, 0.04, 0.038, 0.045, 0.07, 0.12, 0.15, 0.14, 0.085, 0.045, 0.038, 0.04, 0.065]],
  [[...volute(0.72, 0.62, -340, 470, 0.07, 0.31).slice(0, -1), [0.5, 0.82], [0.32, 0.52], [0.1, 0.27], [-0.18, 0.13, 0.1], [-0.48, 0.1, 0.19], [-0.64, 0, 0.1], [-0.52, -0.13, 0], [-0.22, -0.08, 0], [0.02, -0.08], [0.22, -0.24], [0.4, -0.52], [0.6, -0.8], [0.88, -0.95], [1.16, -0.84], [1.38, -0.58]], [0.065, 0.038, 0.038, 0.045, 0.08, 0.095, 0.06, 0.038, 0.045, 0.12, 0.135, 0.06, 0.045]],
];
export const K = LETTER.map(([pts, w]) => [shift(pts, 0.76, -0.05, 0.03, 0.15), w.map((v) => v * 0.95)]);

// The bow: four lobes of scrollwork, after an old key.
const LOBES = [[-0.88, 0, 0.66, 102, 258], [0.88, 0, 0.66, -78, 78], [0, 0.84, 0.62, 14, 166], [0, -0.84, 0.62, 194, 346]];
const BAND = [0.034, 0.045, 0.062, 0.085, 0.092, 0.085, 0.062, 0.045, 0.034], THIN = [0.036, 0.032, 0.04, 0.052, 0.04, 0.032, 0.036];
export const STROKES = [
  ...LOBES.map(([x, y, r, a, b]) => [lobe(x, y, r, a, b, 0.125), BAND]),
  ...[[-0.92, 0, 0.44, 180, 70], [0.92, 0, 0.44, 0, 70], [0, 0.9, 0.4, 90, 70], [0, -0.9, 0.4, 270, 70]].map(([x, y, r, m, h]) => [crescent(x, y, r, m, h).map(([a, b]) => [a, b, 0.055]), THIN]),
  // the ring it hangs by
  [arc(0, 1.67, 0.12, -90, 270, 28), [0.045, 0.045]],
  // two small scrolls that hold it, and two on the collar
  ...[1, -1].map((m) => [volute(m * 0.2, 1.56, 90 + m * 90, m * 400, 0.13, 0.045, 18), [0.04, 0.034, 0.034, 0.05]]),
  ...[1, -1].map((m) => [volute(m * 0.3, -1.6, 90 + m * 40, m * 430, 0.15, 0.05, 18), [0.045, 0.036, 0.036, 0.055]]),
  ...K,
];
export const BEADS = [[0, 1.48, 0.09]];
// Enamel fills the lobes and lies behind the letter.
export const ENAMEL = Array.from({ length: 121 }, (_, i) => { const a = (i * 3) * RAD, u = Math.cos(a), v = Math.sin(a); let far = 0; for (const [x, y, r] of LOBES) { const d = u * x + v * y, h = d * d - x * x - y * y + (r - 0.02) ** 2; if (h > 0) far = Math.max(far, d + Math.sqrt(h)); } return [u * far, v * far]; });

// Smooth curve through the points, k steps between each two.
export function trace(pts, k = 8) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [pts[i - 1] || pts[i], pts[i], pts[i + 1], pts[i + 2] || pts[i + 1]];
    for (let j = 0; j < k; j++) { const t = j / k; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3))); }
  }
  return [...out, pts[pts.length - 1]];
}
// Half width a share t of the way along, by length.
export const width = (list, t) => { const x = Math.min(list.length - 1.0001, t * (list.length - 1)), i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return list[i] + (list[i + 1] - list[i]) * s; };
// The rim that holds the enamel.
STROKES.splice(4, 0, [ENAMEL, [0.045, 0.045]]);
