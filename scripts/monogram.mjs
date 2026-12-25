// The K of the main key, as pen strokes. keys.mjs prints them flat and
// keys3d.js casts them in metal, so both are always the same drawing.
// Units: the loop has a radius of about 1.5 around 0,0; y points up.
// A stroke is [points, widths]: the pen passes through the points, and its half
// width goes through the widths, evenly spread from the first point to the last.
const RAD = Math.PI / 180;
// A volute: from angle a turning by turn degrees, its radius going from r to q.
const volute = (cx, cy, a, turn, r, q, k = 20) => Array.from({ length: k + 1 }, (_, i) => { const t = i / k, b = (a + turn * t) * RAD, h = r + (q - r) * t ** 0.85; return [cx + Math.cos(b) * h, cy + Math.sin(b) * h]; });
// The loop is two strands plaited loosely round each other.
const strand = (m) => Array.from({ length: 145 }, (_, i) => { const t = i / 144, w = Math.PI * 18 * t, r = 1.5 + m * 0.078 * Math.sin(w), a = (-90 + 360 * t) * RAD; return [Math.cos(a) * r, Math.sin(a) * r, m * 0.05 * Math.cos(w)]; });

export const STROKES = [
  [strand(1), [0.06, 0.05, 0.044, 0.05, 0.06]],
  [strand(-1), [0.06, 0.05, 0.044, 0.05, 0.06]],
  // the trunk: down from one volute and into another
  [[...volute(-0.74, 0.62, 470, -470, 0.07, 0.37), [-0.35, 0.3], [-0.35, 0], [-0.38, -0.32], [-0.42, -0.54], ...volute(-0.75, -0.72, 0, -470, 0.32, 0.07)], [0.07, 0.04, 0.038, 0.045, 0.07, 0.12, 0.15, 0.14, 0.085, 0.045, 0.038, 0.04, 0.065]],
  // arm and leg are one line, which passes once round the trunk and runs into the loop
  [[...volute(0.72, 0.62, -340, 470, 0.07, 0.31).slice(0, -1), [0.5, 0.82], [0.32, 0.52], [0.1, 0.27], [-0.18, 0.13, 0.1], [-0.48, 0.1, 0.19], [-0.64, 0, 0.1], [-0.52, -0.13, 0], [-0.22, -0.08, 0], [0.02, -0.08], [0.22, -0.24], [0.4, -0.52], [0.6, -0.8], [0.88, -0.95], [1.16, -0.84], [1.38, -0.58]], [0.065, 0.038, 0.038, 0.045, 0.08, 0.095, 0.06, 0.038, 0.045, 0.12, 0.135, 0.06, 0.045]],
  // two small volutes carry the loop on the collar
  [volute(-0.36, -1.7, 80, 450, 0.2, 0.06), [0.05, 0.036, 0.036, 0.055]],
  [volute(0.36, -1.7, 100, -450, 0.2, 0.06), [0.05, 0.036, 0.036, 0.055]],
];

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
