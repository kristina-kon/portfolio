// Carves the two statues as solid forms, looks at them from where the garden is
// looked at, and prints them as flat tones inside an ink line. Slow, so it runs
// on its own (npm run sculpt) and leaves one picture for each in scripts/
// for the garden to use. The bust's head is traced from the home page portrait.
import sharp from 'sharp';

// ---- Solids: distance functions, one unit = 100 px at the statue ---------
const { sin, cos, sqrt, abs, min, max, hypot, floor } = Math;
const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const ell = (x, y, z, a, b, c) => { const k0 = hypot(x / a, y / b, z / c), k1 = hypot(x / a / a, y / b / b, z / c / c); return k1 ? k0 * (k0 - 1) / k1 : -min(a, b, c); };
const cone = (x, y, z, ax, ay, az, ra, bx, by, bz, rb) => { const dx = bx - ax, dy = by - ay, dz = bz - az, t = clamp(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz)); return hypot(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - mix(ra, rb, t); };
const box = (x, y, z, a, b, c, r = 0.02) => { const p = abs(x) - a + r, q = abs(y) - b + r, s = abs(z) - c + r; return hypot(max(p, 0), max(q, 0), max(s, 0)) + min(max(p, q, s), 0) - r; };
const hash = (i, j) => { const s = sin(i * 127.1 + j * 311.7) * 43758.5453; return s - floor(s); };
const noise = (x, y) => { const i = floor(x), j = floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };

// A block with a base, a moulded top and a sunk panel on each face. Top at y = 0.
function plinth(x, y, z, w, h) {
  let d = box(x, y + h / 2, z, w, h / 2, w);
  const inFront = max(abs(x) - w * 0.74, abs(y + h * 0.53) - h * 0.27), inSide = max(abs(z) - w * 0.74, abs(y + h * 0.53) - h * 0.27);
  d = max(d, -max(inFront, w - 0.05 - abs(z)), -max(inSide, w - 0.05 - abs(x)));
  d = min(d, box(x, y + 0.08, z, w * 1.17, 0.08, w * 1.17, 0.03), box(x, y + 0.2, z, w * 1.09, 0.05, w * 1.09, 0.04));
  return min(d, box(x, y + h - 0.13, z, w * 1.17, 0.13, w * 1.17, 0.03), box(x, y + h - 0.31, z, w * 1.08, 0.05, w * 1.08, 0.04));
}

const YAW = 0.5, cy = cos(YAW), sy = sin(YAW);
function wolf(X, Y, Z) {
  const stone = plinth(X, Y, Z, 1.18, 2.1);
  if (Y < -0.3) return stone;
  // it faces left, and a little towards us
  const x = -X * cy - Z * sy + 0.1, zz = -X * sy + Z * cy, y = Y, z = abs(zz);
  if (hypot(x * 0.8, y - 1.5, zz) > 2.3) return min(stone, hypot(x * 0.8, y - 1.5, zz) - 2);
  let d = cone(x, y, zz, -0.66, 0.56, 0, 0.47, 0.12, 1.5, 0, 0.43);
  d = smin(d, ell(x - 0.24, y - 1.42, zz, 0.4, 0.56, 0.35), 0.3);
  d = smin(d, ell(x + 0.62, y - 0.52, z - 0.3, 0.5, 0.5, 0.26), 0.16);
  d = smin(d, cone(x, y, z, -0.3, 0.16, 0.4, 0.13, 0.08, 0.09, 0.43, 0.1), 0.1);
  d = smin(d, cone(x, y, zz, 0.16, 1.72, 0, 0.4, 0.42, 2.3, 0, 0.29), 0.3);
  // legs: shoulder, forearm, paw
  let leg = smin(cone(x, y, z, 0.22, 1.24, 0.2, 0.22, 0.36, 0.66, 0.2, 0.13), cone(x, y, z, 0.36, 0.66, 0.2, 0.13, 0.37, 0.14, 0.2, 0.1), 0.1);
  leg = smin(leg, ell(x - 0.47, y - 0.09, z - 0.2, 0.2, 0.1, 0.125), 0.08);
  d = smin(d, leg, 0.1);
  // head
  let h = ell(x - 0.58, y - 2.5, zz, 0.34, 0.27, 0.27);
  h = smin(h, ell(x - 0.5, y - 2.36, z - 0.14, 0.26, 0.22, 0.15), 0.14);
  h = smin(h, cone(x, y, zz, 0.76, 2.46, 0, 0.17, 1.2, 2.355, 0, 0.092), 0.13);
  h = smin(h, ell(x - 0.36, y - 2.22, z - 0.16, 0.28, 0.36, 0.22), 0.12);
  h = smin(h, cone(x, y, zz, 0.72, 2.3, 0, 0.1, 1.08, 2.255, 0, 0.055), 0.05);
  h = smin(h, ell(x - 0.78, y - 2.62, z - 0.11, 0.13, 0.05, 0.075), 0.06);
  h = smax(h, -cone(x, y, z, 0.9, 2.325, 0.13, 0.014, 1.22, 2.3, 0.05, 0.014), 0.02);
  h = smin(h, ell(x - 1.255, y - 2.4, zz, 0.05, 0.042, 0.055), 0.025);
  h = smax(h, -ell(x - 0.87 - (y - 2.55) * 0.9, y - 2.548, z - 0.18, 0.075, 0.026, 0.05), 0.02);
  let ear = cone(x, y, z * 1.1, 0.42, 2.62, 0.185, 0.17, 0.36, 2.98, 0.235, 0.02);
  ear = smax(ear, -cone(x, y, z * 1.1, 0.56, 2.66, 0.2, 0.105, 0.45, 2.9, 0.24, 0.012), 0.02);
  h = smin(h, ear, 0.06);
  d = smin(d, h, 0.14);
  // tail laid round the haunch
  let tail = cone(x, y, zz, -1.0, 0.24, -0.05, 0.17, -0.95, 0.17, -0.55, 0.19);
  tail = smin(tail, cone(x, y, zz, -0.95, 0.17, -0.55, 0.19, -0.35, 0.13, -0.78, 0.13), 0.12);
  tail = smin(tail, cone(x, y, zz, -0.35, 0.13, -0.78, 0.13, 0.05, 0.08, -0.74, 0.03), 0.08);
  d = smin(d, tail, 0.07);
  // fur, cut in long locks that follow the body down; short on face and legs
  if (d < 0.12) {
    const a = Math.atan2(zz, x + 0.25), long = clamp((y - 0.5) * 2) * clamp((2.42 - y) * 4) * clamp((0.75 - x) * 5);
    const v = y * 2.3 + x * 0.9, u = a * 5.2 + sin(v * 1.3) * 0.35;
    d += (abs(noise(u * 1.6, v) - 0.5) * 0.034 + abs(noise(u * 3.7 + 9, v * 1.8) - 0.5) * 0.014 - 0.014) * long;
  }
  return min(stone, d);
}

function torso(X, Y, Z) {
  let d = plinth(X, Y, Z, 1.12, 2.7);
  if (Y < -0.3) return d;
  // turned socle
  const r = hypot(X, Z), prof = 0.34 + 0.3 * (1 - clamp(Y / 0.2)) ** 2 + 0.26 * clamp((Y - 0.42) / 0.3) ** 2;
  d = min(d, max(r - prof, Y - 0.72, -Y) * 0.7, max(hypot(max(r - 0.56, 0), Y - 0.06) - 0.06, -Y));
  // chest and shoulders, cut off in a curve below
  const y = Y - 1.5;
  let c = ell(X, y, Z, 1.32, 0.86, 0.56);
  c = smin(c, ell(abs(X) - 1.12, y - 0.1, Z, 0.46, 0.5, 0.44), 0.35);
  c = smin(c, cone(X, y, Z, 0, 0.5, 0, 0.4, 0, 1.5, 0.06, 0.32), 0.25);
  c = smax(c, -(y + 0.8 - 0.2 * X * X), 0.06);
  // drapery: folds fall from one shoulder across the breast
  if (c < 0.14) {
    const q = X * 0.95 - y * 0.55, along = y + X * 0.5;
    const f = sin(q * 11 + noise(along * 1.4, q * 3) * 3.6), hem = clamp((hypot(X * 0.9, y - 1.0) - 0.62) * 9);
    c -= (0.05 * f * abs(f)) * hem * clamp((y + 0.9) * 3);
    c -= 0.03 * hem * (1 - hem) * 4;
  }
  return min(d, c * 0.8);
}

// ---- Several materials in one solid --------------------------------------
let best = 0, kind = 0;
const lay = (d, k) => { if (d < best) { best = d; kind = k; } };
const ring = (r, y, R, t) => hypot(r - R, y) - t;

function fountain(X, Y, Z) {
  best = 1e3; kind = 0;
  const r = hypot(X, Z), a = Math.atan2(Z, X);
  // basin: a wall with a rim, a row of niches, and water
  if (Y < 1.3) {
    const na = ((a * 44 / 6.2832) % 1 + 1) % 1 - 0.5, nx = na * 0.47, ny = Y - 0.3;
    let wall = max(abs(r - 3.12) - 0.13, Y - 0.62, -Y);
    const niche = max(hypot(nx, max(ny, 0)) - 0.15, -ny - 0.17); wall = max(wall, -max(niche, 3.17 - r));
    lay(min(wall, hypot(max(abs(r - 3.13) - 0.2, 0), max(abs(Y - 0.66) - 0.05, 0)) - 0.025, hypot(max(abs(r - 3.18) - 0.14, 0), max(abs(Y - 0.06) - 0.05, 0)) - 0.02), 0);
    lay(max(r - 3.02, 0.3 - Y, Y - 0.5 - 0.012 * sin(r * 13 + noise(X * 2, Z * 2) * 5)), 1);
  }
  else lay(Y - 1.0, 0);
  // baluster between the bowls
  const stem = (y, h, w) => { const t = clamp(y / h); return max(r - w * (0.62 + 0.5 * (1 - t) ** 3 + 0.4 * sin(clamp((t - 0.12) / 0.6) * 3.14) ** 2 * (1 - t) + 0.36 * clamp((t - 0.8) * 5) ** 2), abs(y - h / 2) - h / 2) * 0.7; };
  if (r < 1.2) { lay(stem(Y - 0.4, 1.4, 0.34), 0); lay(stem(Y - 2.36, 1.0, 0.24), 0); lay(min(ring(r, Y - 1.56, 0.25, 0.07), ring(r, Y - 3.16, 0.18, 0.05)), 0); } else lay(r - 0.9, 0);
  const bowl = (y, R, h, n) => {
    const t = clamp((y + h) / h), flute = 0.03 * R * abs(cos(a * n)) * sin(t * 3.0), prof = R * (0.13 + 0.87 * sqrt(max(0, 1 - (1 - t) ** 2))) + flute;
    lay(max((r - prof) * 0.62, y, -(y + h), -max(r - R * 0.9, -y - 0.12)), 0);
    lay(hypot(max(abs(r - R * 0.99) - 0.045, 0), y) - 0.045, 0);
    lay(max(r - R * 0.95, abs(y + 0.05) - 0.02 - 0.004 * sin(r * 22)), 1);
  };
  if (Y > 1.3 && Y < 2.9) bowl(Y - 2.42, 1.86, 0.72, 16); else lay(abs(Y - 2.1) - 0.6, 0);
  if (Y > 3 && Y < 4.4) bowl(Y - 3.92, 1.04, 0.52, 12); else lay(abs(Y - 3.7) - 0.5, 0);
  if (Y > 3.3 && r < 1.3) frog(X, Y - 3.86, Z); else lay(max(r - 0.9, 3.7 - Y), 0);
  return best;
}

function frog(x, y, z) {
  const s = abs(x);
  let d = ell(x, y - 0.36, z + 0.02, 0.36, 0.36, 0.36);
  d = smin(d, ell(x, y - 0.74, z + 0.12, 0.35, 0.21, 0.31), 0.13);
  d = smin(d, ell(s - 0.21, y - 0.93, z + 0.16, 0.105, 0.105, 0.105), 0.05);
  d = smin(d, ell(s - 0.36, y - 0.2, z - 0.02, 0.17, 0.2, 0.3), 0.05);
  d = smin(d, cone(s, y, z, 0.42, 0.07, -0.12, 0.075, 0.56, 0.05, -0.36, 0.05), 0.06);
  d = smin(d, cone(s, y, z, 0.24, 0.46, -0.2, 0.09, 0.2, 0.08, -0.38, 0.055), 0.05);
  d = smin(d, ell(s - 0.21, y - 0.05, z + 0.44, 0.11, 0.04, 0.09), 0.03);
  d = smax(d, -max(abs(y - 0.7 - x * x * 0.35) - 0.011, z + 0.28, s - 0.3), 0.02);
  lay(d + 0.006 * noise(x * 17, y * 17 + z * 11), z < -0.22 && s < 0.19 && y < 0.6 ? 3 : 2);
  lay(ell(s - 0.225, y - 0.94, z + 0.245, 0.055, 0.05, 0.035), 4);
  const a = Math.atan2(z + 0.05, x), q = hypot(x, z + 0.05), top = 1.13 + 0.17 * abs(((a * 7 / 6.2832) % 1 + 1) % 1 - 0.5) * 2;
  lay(max(abs(q - 0.19 - (y - 0.95) * 0.22) - 0.02, y - top, 0.93 - y) * 0.6, 5); lay(ring(q, y - 0.96, 0.2, 0.025), 5);
}

// Tea table: linen falling in folds, a brass samovar, a dish of apples.
function table(X, Y, Z) {
  best = 1e3; kind = 6;
  const r = hypot(X, Z), a = Math.atan2(Z, X), drop = clamp((1.44 - Y) / 1.3), R = 1.6 + drop * (0.13 + 0.12 * sin(a * 13 + sin(a * 5) * 1.3) + 0.04 * sin(a * 29));
  lay(max(r - R, Y - 1.5, 0.12 + 0.07 * sin(a * 13 + 1) - Y, -max(r - R + 0.05, Y - 1.4)) * 0.6, abs(Y - 0.5) < 0.035 || abs(Y - 0.78) < 0.035 || (abs(Y - 0.64) < 0.07 && abs(((a * 30 / 6.2832) % 1 + 1) % 1 - 0.5) * 0.34 + abs(Y - 0.64) < 0.075) ? 7 : 6);
  const x = X - 0.2, q = hypot(x, Z), y = Y - 1.5, b = Math.atan2(Z, x);
  if (q >= 1.5 || y <= -0.2) lay(max(q - 1.15, -y - 0.05), 5);
  else {
    // foot, belly, neck, crown
    const P = [[0, 0.52], [0.07, 0.54], [0.12, 0.36], [0.3, 0.2], [0.42, 0.24], [0.52, 0.42], [0.85, 0.62], [1.2, 0.68], [1.52, 0.62], [1.66, 0.6], [1.74, 0.5], [1.86, 0.33], [2.05, 0.26], [2.14, 0.32], [2.2, 0.32]];
    let R2 = 0; for (let i = 1; i < P.length; i++) if (y <= P[i][0]) { const t = clamp((y - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); R2 = mix(P[i - 1][1], P[i][1], t * t * (3 - 2 * t)); break; }
    const ribs = y > 0.55 && y < 1.5 ? 0.018 * abs(sin(b * 9)) : 0;
    lay(max(q - R2 - ribs, y - 2.2, -y) * 0.6, 5);
    lay(min(ring(q, y - 1.6, 0.63, 0.04), ring(q, y - 0.5, 0.4, 0.03), ring(q, y - 2.16, 0.33, 0.035)), 5);
    const s = abs(x); lay(max(hypot(hypot(s - 0.8, y - 1.3) - 0.2, Z) - 0.04, 0.68 - s), 5);
    lay(min(cone(x, y, Z, 0, 0.75, -0.55, 0.06, 0, 0.72, -0.95, 0.05), cone(x, y, Z, 0, 0.72, -0.95, 0.05, 0, 0.52, -1.0, 0.045), cone(x, y, Z, 0, 0.75, -0.78, 0.03, 0, 1.0, -0.78, 0.03), cone(x, y, Z, -0.11, 1.0, -0.78, 0.035, 0.11, 1.0, -0.78, 0.035)), 5);
    // teapot keeps warm on the crown
    const pot = min(smin(ell(x, y - 2.46, Z, 0.34, 0.27, 0.34), cone(x, y, Z, 0.24, 2.42, 0, 0.08, 0.6, 2.66, 0, 0.04), 0.06), max(hypot(hypot(x + 0.36, y - 2.48) - 0.15, Z) - 0.03, x + 0.28), ell(x, y - 2.73, Z, 0.17, 0.05, 0.17));
    lay(pot, abs(y - 2.46) < 0.03 ? 8 : 9); lay(ell(x, y - 2.81, Z, 0.05, 0.05, 0.05), 7);
  }
  // blue dish, apples, a glass of tea
  const dx = X + 1.0, dz = Z + 0.45, dr = hypot(dx, dz);
  if (dr >= 1) lay(dr - 0.6, 6);
  else { lay(max(ell(dx, Y - 1.78, dz, 0.46, 0.27, 0.46), -ell(dx, Y - 1.84, dz, 0.42, 0.24, 0.42), Y - 1.72), 8); for (const [i, j, k, h] of [[-0.17, -0.1, 0.15, 1.72], [0.16, -0.12, 0.15, 1.72], [0, 0.17, 0.16, 1.72], [0.0, -0.02, 0.15, 1.92]]) lay(smax(ell(dx - i, Y - h, dz - j, k, k * 0.93, k), -ell(dx - i, Y - h - k, dz - j, 0.04, 0.06, 0.04), 0.05), 10); }
  const gx = X - 1.08, gz = Z + 0.62, gr = hypot(gx, gz);
  if (gr >= 0.7) lay(gr - 0.45, 6);
  else { lay(max(gr - 0.3 + (1.55 - Y) * 0.6, Y - 1.56, 1.5 - Y), 9); lay(max(gr - 0.13, Y - 1.98, 1.55 - Y), Y < 1.76 ? 5 : 11); lay(max(hypot(hypot(gx - 0.17, Y - 1.72) - 0.08, gz) - 0.022, 0.12 - gx), 5); }
  return best;
}

// Easel with one of Kristina's own watercolours, brushes, and a lantern in the grass.
const TILT = 0.2, ct = cos(TILT), st = sin(TILT), TURN = 0.3, cu = cos(TURN), su = sin(TURN), uv = [0, 0];
function easel(X, Y, Z) {
  best = 1e3; kind = 9;
  const x = X * cu + Z * su, z0 = -X * su + Z * cu, y = Y * ct - z0 * st, z = z0 * ct + Y * st, s = abs(x);
  // two front legs, a mast, a leg behind
  lay(cone(s, y, z, 0.3, 4.5, 0.12, 0.05, 1.05, 0, 0.12, 0.06), 12); lay(box(x, y - 2.7, z - 0.12, 0.07, 2.35, 0.05), 12);
  lay(cone(x, Y, z0, 0, 4.2, 1.05, 0.05, 0, 0, 2.1, 0.06), 12);
  lay(box(x, y - 1.32, z - 0.02, 1.36, 0.07, 0.17), 12); lay(box(x, y - 4.3, z - 0.02, 0.17, 0.12, 0.13), 12); lay(box(x, y - 0.75, z - 0.12, 0.88, 0.05, 0.04), 12);
  const c = box(x, y - 2.8, z + 0.03, 1.16, 1.42, 0.055, 0.015), in2 = max(abs(x) - 1.07, abs(y - 2.8) - 1.33);
  if (c < best) { best = c; kind = z < -0.07 && in2 < 0 ? 13 : 9; uv[0] = (x + 1.07) / 2.14; uv[1] = (4.13 - y) / 2.66; }
  // jar of brushes on the tray's end
  const jx = x - 1.12, jz = z + 0.02; lay(max(hypot(jx, jz) - 0.13, abs(y - 1.56) - 0.17), 8);
  for (const [i, j, h, k] of [[-0.05, 0.02, 0.62, 12], [0.06, 0.05, 0.74, 7], [0.13, -0.03, 0.56, 12]]) { lay(cone(jx, y - 1.6, jz, 0, 0, 0, 0.018, i * 2, h - 0.12, j, 0.018), 12); lay(ell(jx - i * 2.2, y - 1.6 - h, jz - j, 0.035, 0.09, 0.035), k === 7 ? 7 : 0); }
  // lantern
  const lx = X - 1.72, lz = Z + 0.55, a = 0.5, qx = lx * cos(a) + lz * sin(a), qz = -lx * sin(a) + lz * cos(a), ly = Y;
  lay(box(qx, ly - 0.05, qz, 0.3, 0.05, 0.3), 14); lay(box(qx, ly - 0.82, qz, 0.3, 0.035, 0.3), 14); lay(box(abs(qx) - 0.25, ly - 0.44, abs(qz) - 0.25, 0.03, 0.38, 0.03, 0.01), 14);
  lay(max(abs(qx), abs(qz)) * 0.8 + ly * 0.5 - 0.68 > -1 ? max((max(abs(qx), abs(qz)) + (ly - 0.85) * 0.95 - 0.3) * 0.7, 0.85 - ly, ly - 1.1) : 1, 14);
  lay(hypot(hypot(qx, ly - 1.2) - 0.12, qz) - 0.02, 14); lay(box(qx, ly - 0.44, qz, 0.2, 0.34, 0.2, 0.01), 15);
  return best;
}

// An open book on a stump among toadstools.
function book(X, Y, Z) {
  best = 1e3; kind = 12;
  const r = hypot(X, Z), a = Math.atan2(Z, X), R = 1.12 + 0.1 * sin(a * 5 + 1) + 0.05 * sin(a * 11) + 0.55 * max(0, 0.45 - Y) ** 2 * (1 + sin(a * 6)) * 2.2, bark = 0.05 * abs(noise(a * 9, Y * 1.6) - 0.5) + 0.03 * abs(sin(a * 34 + noise(a * 5, Y * 3) * 4));
  lay(max(r - R + bark, Y - 0.78, -Y) * 0.55, Y > 0.765 ? (sin(r * 34 + noise(X * 3, Z * 3) * 3) > 0.45 ? 12 : 16) : 12);
  const t = 0.3, x = X * cos(t) + (Z + 0.1) * sin(t), z = -X * sin(t) + (Z + 0.1) * cos(t), s = abs(x), rise = 0.16 * sin(clamp(s / 0.86) * 2.9) ** 0.8 + 0.05;
  lay(box(x, Y - 0.82, z, 0.95, 0.025, 0.66, 0.01), 7);
  const pg = max(Y - 0.85 - rise, 0.84 - Y, s - 0.88, abs(z) - 0.6) * 0.5;
  lay(pg, Y > 0.8 + rise * 0.9 && s < 0.76 && s > 0.12 && abs(z) < 0.48 && sin(z * 52) > 0.35 && !(x < 0 && z > -0.02 && s > 0.2) && noise(x * 9, floor(z * 8.3)) > 0.16 ? 17 : 9);
  lay(box(x - 0.02, Y - 0.7, z + 0.68, 0.035, 0.2, 0.012, 0.005), 7);
  for (const [i, j, h, q] of [[1.42, -0.5, 0.72, 0.36], [1.78, -0.2, 0.44, 0.24], [-1.45, -0.55, 0.4, 0.22]]) { const mx = X - i, mz = Z - j, mr = hypot(mx, mz); if (mr < q + 0.3) { lay(max(mr - q * 0.24 - 0.05 * max(0, 0.2 - Y), Y - h, -Y), 9); const cap = smax(ell(mx, Y - h, mz, q, q * 0.72, q), h - 0.02 - Y, 0.05); const ca = Math.atan2(mz, mx), cr = mr / q; lay(cap, hypot((((ca * 5 / 6.2832 + floor(cr * 2.6) * 0.5) % 1 + 1) % 1 - 0.5) * cr * 1.3, (cr * 2.6 % 1 - 0.5) * 0.4) < 0.14 ? 9 : 7); } else lay(mr - q - 0.05, 7); }
  return best;
}

// ---- Seen from the garden: eye level at y 640, middle of the view at x 1290
const EYE = [1290, 640], F = 2500;
function look(solid, { foot, k, top, left, w, h, moon, below = 30, deep = 3.6 }, SS) {
  const W = Math.round(w * SS), H = Math.round(h * SS), depth = new Float32Array(W * H).fill(1e6), nor = new Float32Array(W * H * 3), lit = new Float32Array(W * H), mat = new Uint8Array(W * H), tex = new Uint32Array(W * H);
  const u = 100 * k, D = F / u, hx = (foot[0] - EYE[0]) / u, hy = (EYE[1] - foot[1]) / u + top, e = 0.004;
  const L = (() => { const m = hypot(...moon); return moon.map((v) => v / m); })(), at = (x, y, z) => solid(x - hx, y - hy, z);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    let dx = (left + i / SS - EYE[0]) / F, dy = -(foot[1] + below - h + j / SS - EYE[1]) / F, dz = 1;
    const m = hypot(dx, dy, dz); dx /= m; dy /= m; dz /= m;
    let t = (D - deep) * m, hit = false;
    for (let s = 0; s < 170 && t < (D + deep) * m; s++) { const d = at(dx * t, dy * t, dz * t - D); if (d < 0.0018) { hit = true; break; } t += d * 0.8; }
    if (!hit) continue;
    const x = dx * t, y = dy * t, z = dz * t - D, o = j * W + i;
    let a = at(x + e, y, z) - at(x - e, y, z), b = at(x, y + e, z) - at(x, y - e, z), c = at(x, y, z + e) - at(x, y, z - e); const l = hypot(a, b, c) || 1; a /= l; b /= l; c /= l;
    let sh = 1; for (let q = 0.05, s = 0; s < 22 && q < 3; s++) { const d = at(x + a * 0.02 + L[0] * q, y + b * 0.02 + L[1] * q, z + c * 0.02 + L[2] * q); sh = min(sh, 9 * d / q); if (sh < 0.02) break; q += clamp(d, 0.04, 0.3); }
    let ao = 0; for (let s = 1; s < 5; s++) ao += (s * 0.07 - at(x + a * s * 0.07, y + b * s * 0.07, z + c * s * 0.07)) / 2 ** s;
    at(x, y, z); mat[o] = kind; if (kind === 13) tex[o] = uv[0] * 1000 | 0 | (uv[1] * 1000 | 0) << 12; depth[o] = t; nor[o * 3] = a; nor[o * 3 + 1] = b; nor[o * 3 + 2] = c;
    lit[o] = clamp(0.2 + 0.62 * max(0, a * L[0] + b * L[1] + c * L[2]) * clamp(sh) + 0.16 * (0.5 + 0.5 * b) + 0.1 * max(0, -c)) * clamp(1 - ao * 2.6, 0.35, 1);
  }
  return { W, H, depth, nor, lit, mat, tex };
}

// ---- Flat tones in an ink line -------------------------------------------
export const STONE = [[0.0, [52, 55, 58]], [0.23, [86, 88, 86]], [0.38, [124, 122, 113]], [0.53, [161, 155, 139]], [0.68, [196, 188, 167]], [0.82, [218, 209, 184]]];
const INK = [21, 21, 31];
async function blur(a, W, H, r) {
  const b = Buffer.from(Uint8Array.from(a, (v) => clamp(v) * 255)); const o = await sharp(b, { raw: { width: W, height: H, channels: 1 } }).blur(r).extractChannel(0).raw().toBuffer(); return Float32Array.from(o, (v) => v / 255);
}
const tone = (v, dye) => { let c = dye ? dye[0] : STONE[0][1]; for (let i = 1; i < STONE.length; i++) { const t = clamp((v - STONE[i][0]) / 0.018 + 0.5); if (t > 0) c = c.map((q, n) => mix(q, (dye ? dye[i] : STONE[i][1])[n], t)); } return c; };

// Every material is the same five steps of light in its own colours.
const DYES = { 1: [[24, 40, 52], [38, 62, 76], [58, 88, 100], [92, 122, 128], [140, 162, 158], [190, 200, 186]], 2: [[24, 38, 32], [42, 62, 48], [62, 86, 62], [88, 112, 78], [122, 142, 98], [160, 172, 124]], 3: [[52, 58, 44], [88, 94, 68], [118, 122, 86], [146, 148, 104], [172, 170, 122], [194, 188, 140]], 4: [[15, 15, 20], [15, 15, 20], [22, 22, 26], [34, 34, 38], [90, 90, 86], [220, 210, 180]], 5: [[42, 30, 24], [80, 54, 30], [116, 80, 38], [150, 108, 50], [186, 142, 72], [222, 188, 118]], 6: [[70, 68, 70], [104, 100, 96], [140, 133, 120], [172, 163, 142], [200, 189, 163], [220, 209, 182]], 7: [[48, 18, 22], [74, 26, 28], [100, 34, 34], [124, 44, 40], [142, 56, 48], [160, 70, 58]], 8: [[24, 32, 50], [38, 52, 76], [54, 74, 102], [76, 98, 126], [106, 126, 148], [150, 164, 172]], 10: [[62, 34, 20], [104, 62, 26], [142, 88, 32], [174, 118, 44], [200, 148, 64], [226, 188, 110]], 12: [[30, 24, 24], [50, 40, 34], [74, 58, 46], [100, 80, 60], [128, 104, 78], [160, 134, 100]], 14: [[18, 18, 22], [28, 28, 30], [42, 40, 38], [60, 56, 48], [86, 78, 62], [120, 106, 80]], 15: [[214, 142, 56], [222, 154, 66], [230, 168, 80], [236, 182, 98], [242, 196, 116], [246, 208, 132]], 16: [[70, 58, 46], [98, 82, 62], [124, 104, 78], [148, 126, 94], [170, 146, 110], [188, 166, 128]], 17: [[60, 56, 56], [72, 68, 66], [88, 82, 76], [104, 96, 86], [116, 108, 96], [128, 118, 104]], 11: [[60, 26, 16], [88, 38, 20], [118, 54, 26], [146, 74, 34], [170, 100, 54], [200, 140, 90]] };
async function engrave({ W, H, depth, nor, lit, mat, tex }, SS, art) {
  const soft = await blur(lit, W, H, 1.6 * SS), out = Buffer.alloc(W * H * 4), line = new Float32Array(W * H), R = Math.round(SS);
  for (let j = R; j < H - R; j++) for (let i = R; i < W - R; i++) {
    const o = j * W + i; let q = 0;
    for (const p of [o + R, o - R, o + R * W, o - R * W]) {
      const dd = depth[p] + depth[2 * o - p] - 2 * depth[o]; if (dd > 0.09) q = 1;
      if (depth[o] < 1e5 && depth[p] < 1e5) { const n = nor[o * 3] * nor[p * 3] + nor[o * 3 + 1] * nor[p * 3 + 1] + nor[o * 3 + 2] * nor[p * 3 + 2]; if (n < 0.72) q = max(q, clamp((0.72 - n) * 3)); }
    }
    if (!q && (mat[o] !== mat[o + R] || mat[o] !== mat[o + R * W])) q = 0.5;
    line[o] = q;
  }
  const pen = await blur(line, W, H, 0.6 * SS + 0.3), solid = await blur(Float32Array.from(depth, (d) => (d < 1e5 ? 1 : 0)), W, H, 0.5);
  for (let o = 0; o < W * H; o++) { let c = tone(soft[o], DYES[mat[o]]); if (mat[o] === 13) { const q = (min(art.H - 1, (tex[o] >>> 12) / 1000 * art.H | 0) * art.W + min(art.W - 1, (tex[o] & 4095) / 1000 * art.W | 0)) * 3, k = 0.4 + soft[o] * 0.46, grey = (art.data[q] + art.data[q + 1] + art.data[q + 2]) / 3; c = [0, 1, 2].map((n) => mix(grey, art.data[q + n], 0.78) * k); }
    const p = clamp((pen[o] - 0.2) * 2.6); for (let n = 0; n < 3; n++) out[o * 4 + n] = mix(c[n], INK[n], p); out[o * 4 + 3] = max(solid[o], pen[o] > 0.2 ? p : 0) * 255; }
  return { data: out, W, H };
}

// ---- The head, traced ----------------------------------------------------
// The portrait is reduced to a few planes of light and the lines a pen would
// keep; hair and skin become one stone.
async function head(size) {
  const N = 900, { data } = await sharp('src/assets/photos/kristina-home.webp').resize(N, N).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const L = new Float32Array(N * N), M = new Float32Array(N * N), skin = new Float32Array(N * N);
  for (let o = 0; o < N * N; o++) { const [r, g, b] = [data[o * 3], data[o * 3 + 1], data[o * 3 + 2]]; L[o] = (0.3 * r + 0.59 * g + 0.11 * b) / 255; M[o] = r - b > 16 || L[o] > 0.34 ? 1 : 0; skin[o] = L[o] > 0.42 && r - b > 20 ? 1 : 0; }
  let m = await blur(M, N, N, 7); m = m.map((v, o) => { const x = (o % N) / N, y = floor(o / N) / N; return v > 0.5 || hypot((x - 0.47) / 0.17, (y - 0.24) / 0.15) < 1 || hypot((x - 0.5) / 0.3, (y - 0.72) / 0.2) < 1 ? 1 : 0; });
  // the hair ends in a soft curve on the shoulders
  for (let o = 0; o < N * N; o++) { const x = (o % N) / N, y = floor(o / N) / N; if (y > 0.975 - 0.75 * (x - 0.52) ** 2 - 0.022 * abs(sin(x * 24 + 0.7)) ** 2 - 0.01 * abs(sin(x * 57))) m[o] = 0; }
  // keep what hangs together with the face
  const keep = new Uint8Array(N * N), todo = [Math.round(N * 0.45) * N + Math.round(N * 0.45)]; keep[todo[0]] = 1;
  while (todo.length) { const o = todo.pop(), x = o % N; for (const p of [x > 0 ? o - 1 : -1, x < N - 1 ? o + 1 : -1, o - N, o + N]) if (p >= 0 && p < N * N && !keep[p] && m[p]) { keep[p] = 1; todo.push(p); } }
  const mask = await blur(Float32Array.from(keep), N, N, 3), face = await blur(skin, N, N, 9);
  const s1 = await blur(L, N, N, 2.4), s2 = await blur(L, N, N, 5.4), wide = await blur(L, N, N, 34), mid = await blur(L, N, N, 5);
  const out = Buffer.alloc(N * N * 4), v = new Float32Array(N * N), pen = new Float32Array(N * N);
  for (let o = 0; o < N * N; o++) {
    const f = clamp((face[o] - 0.35) * 3), hair = 0.46 + (mid[o] - wide[o]) * 2.7, flesh = 0.7 + (mid[o] - 0.63) * 1.25;
    // a little of the moon, from the right
    v[o] = mix(hair, flesh, f) + ((o % N) / N - 0.5) * 0.12;
    pen[o] = clamp((s2[o] - s1[o] - mix(0.019, 0.02, f)) * mix(44, 46, f));
  }
  const smooth = await blur(v, N, N, 4.2), pn = await blur(pen, N, N, 0.7);
  for (let o = 0; o < N * N; o++) {
    const x = o % N, y = (o - x) / N, c = tone(smooth[o]), rim = clamp((0.9 - mask[o]) * 4) * clamp((mask[o] - 0.4) * 8), p = max(clamp(pn[o] * 1.35), rim);
    for (let n = 0; n < 3; n++) out[o * 4 + n] = mix(c[n], INK[n], p);
    out[o * 4 + 3] = clamp((mask[o] - 0.45) * 8) * 255 * (y < N - 6 ? 1 : 0);
  }
  return sharp(out, { raw: { width: N, height: N, channels: 4 } }).resize(size, size).png().toBuffer();
}

async function painting() { const { data, info } = await sharp('src/assets/photos/kristina-watercolour.webp').resize(642, 798).removeAlpha().raw().toBuffer({ resolveWithObject: true }); return { data, W: info.width, H: info.height }; }

export const VIEW = {
  fountain: { foot: [1290, 1046], k: 0.98, top: 0, left: 940, w: 700, h: 640, below: 76, moon: [0.35, 0.8, -0.7] },
  samovar: { foot: [1700, 1316], k: 0.92, top: 0, left: 1500, w: 400, h: 520, below: 60, moon: [-0.45, 0.8, -0.7] },
  easel: { foot: [850, 1290], k: 0.86, top: 0, left: 690, w: 420, h: 470, below: 60, moon: [0.45, 0.75, -0.75] },
  book: { foot: [1450, 1396], k: 0.92, top: 0, left: 1270, w: 380, h: 220, below: 80, moon: [-0.2, 0.9, -0.6] },
  wolf: { foot: [2010, 1130], k: 0.98, top: 2.1, left: 1780, w: 440, h: 560, moon: [-0.62, 0.75, -0.72] },
  bust: { foot: [520, 1150], k: 0.98, top: 2.7, left: 320, w: 440, h: 790, moon: [0.62, 0.7, -0.75] },
};
if (process.argv[1].endsWith('sculpt.mjs')) {
  const [, , name, scale = 2] = process.argv, SS = +scale, V = VIEW[name], t = Date.now();
  const e = await engrave(look({ wolf, bust: torso, fountain, samovar: table, easel, book }[name], V, SS), SS, name === 'easel' && await painting()), size = Math.round(276 * SS);
  const at = { left: Math.round((V.foot[0] - V.left) * SS - size * 0.515), top: Math.round((V.h - 30 - (V.top + 1.66) * 98) * SS - size) };
  let out = sharp(e.data, { raw: { width: e.W, height: e.H, channels: 4 } });
  if (name === 'bust') out = out.composite([{ input: await head(size), ...at }]);
  await out.webp({ quality: 88 }).toFile(`scripts/${name}.webp`);
  console.log(name, Date.now() - t, 'ms');
}
