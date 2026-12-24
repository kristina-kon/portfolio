// The forest and undergrowth, after the way Ivan Bilibin built them: masses
// of leaves joined into one flat shape with a single wiry outline, black
// gaps between tall trunks, grass drawn as a ragged edge.
import { INK, n, path, circ, g, flowers } from './lib.mjs';

export const lerp = (a, b, t) => a + (b - a) * t;
export const pick = (rnd, list) => list[Math.floor(rnd() * list.length)];

// Many shapes, one outline: ink under everything, then the colour on top.
export function mass(shapes, fill, ink = 3.2) {
  const body = shapes.join('');
  return `<g fill="${INK}" stroke="${INK}" stroke-width ="${ink * 2}" stroke-linejoin="round">${body}</g><g fill="${fill}">${body}</g>`;
}
const at = (d, x, y, a, k) => `<path d="${d}" transform="translate(${n(x)} ${n(y)}) rotate(${n(a)}) scale(${Math.round(k * 1000) / 1000})"/>`;

// Leaves grow from 0,0 upwards and are about 30 long.
const LEAF = {
  oak: 'M0 2C-3 -3 -10 -2 -10 -8C-10 -12 -6 -11 -7 -14C-14 -14 -14 -23 -7 -22C-9 -28 -4 -33 0 -34C4 -33 9 -28 7 -22C14 -23 14 -14 7 -14C6 -11 10 -12 10 -8C10 -2 3 -3 0 2Z',
  ivy: 'M0 0C-7 0 -15 -6 -16 -14C-12 -13 -11 -14 -10 -16C-14 -20 -13 -25 -12 -28C-8 -25 -6 -26 -5 -27L0 -37L5 -27C6 -26 8 -25 12 -28C13 -25 14 -20 10 -16C11 -14 12 -13 16 -14C15 -6 7 0 0 0Z',
  lance: 'M0 2C-7 -6 -8 -22 0 -38C8 -22 7 -6 0 2Z',
  round: 'M0 2C-12 -4 -13 -18 -5 -24L0 -33L5 -24C13 -18 12 -4 0 2Z',
};

// A bush: dark body, lighter sprays towards the moon, black gaps.
export function bush(rnd, cx, cy, rx, ry, { kind = 'oak', size = 1, tones = ['#34422f', '#4d5c3a', '#6d7648'], k = 1 } = {}) {
  const leaf = (a, q, out) => at(LEAF[kind], cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q, out ? (a * 180) / Math.PI + 90 + (rnd() - 0.5) * 80 : rnd() * 360, size * (0.75 + rnd() * 0.5));
  const area = Math.sqrt(rx * ry) / size, body = [`<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx * 0.86)}" ry="${n(ry * 0.86)}"/>`];
  for (let i = 0; i < area * 1.1 * k; i++) body.push(leaf((i / (area * 1.1 * k)) * 6.283 + rnd() * 0.1, 0.8 + rnd() * 0.24, true));
  let s = mass(body, tones[0]);
  const spray = (count, tone, ox, oy, spread) => {
    for (let j = 0; j < count; j++) {
      const a = rnd() * 6.283, q = Math.sqrt(rnd()) * spread, x = cx + ox * rx + Math.cos(a) * rx * q, y = cy + oy * ry + Math.sin(a) * ry * q, list = [];
      for (let i = 0; i < 4 + rnd() * 5; i++) list.push(at(LEAF[kind], x + (rnd() - 0.5) * 46 * size, y + (rnd() - 0.5) * 28 * size, -30 + (rnd() - 0.5) * 190, size * (0.65 + rnd() * 0.45)));
      s += mass(list, tone, 1.5);
    }
  };
  for (let i = 0; i < area * 0.28 * k; i++) { const a = rnd() * 6.283, q = Math.sqrt(rnd()) * 0.8; s += `<g fill="#151b1b">${at(LEAF[kind], cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q, rnd() * 360, size * 0.7)}</g>`; }
  spray(area * 0.3 * k, tones[1], 0, 0, 0.86);
  spray(area * 0.13 * k, tones[2], 0.12, -0.3, 0.6);
  return s;
}

// One bough of a spruce: smooth above, torn below.
function bough(rnd, x, y, L, dir, droop) {
  const tip = [x + dir * L, y + droop], k = Math.max(4, Math.round(L / 15));
  let d = `M${n(x)} ${n(y - 6)}Q${n(x + dir * L * 0.45)} ${n(y - L * 0.06)} ${n(tip[0])} ${n(tip[1])}`;
  for (let i = k; i > 0; i--) {
    const t = i / k, bx = x + dir * L * t, by = y + droop * t * t + 3, len = (12 + rnd() * 24) * (0.5 + Math.sin(t * 2.6) * 0.8);
    d += `L${n(bx + dir * (5 + rnd() * 8))} ${n(by + len)}L${n(bx - dir * L * 0.4 / k)} ${n(by + 4 + rnd() * 6)}`;
  }
  return `<path d="${d}L${n(x)} ${n(y + 16)}Z"/>`;
}
export function spruce(rnd, x, y, h, fill, w = 0.25) {
  const list = [`<path d="M${n(x - 3)} ${n(y - h * 0.8)}L${n(x)} ${n(y - h)}L${n(x + 3)} ${n(y - h * 0.8)}L${n(x + h * 0.018)} ${n(y)}H${n(x - h * 0.018)}Z"/>`], k = Math.round(6 + h / 42);
  for (let i = 0; i < k; i++) for (const m of [-1, 1]) {
    const t = (i + 0.4 + rnd() * 0.4) / k, L = h * (0.03 + t * w) * (0.72 + rnd() * 0.5);
    list.push(bough(rnd, x, y - h * 0.97 + t * h * 0.9, L, m, L * 0.28));
  }
  return mass(list, fill, 1.6);
}

// A fir far off: one ragged black shape, its tiers uneven and never level.
export function fir(rnd, x, y, h, fill, w = 0.2) {
  const k = Math.round(5 + h / 38), side = (m) => {
    const p = [];
    for (let i = 1; i <= k; i++) {
      const t = (i - 0.5 + rnd() * 0.5) / k, W = h * w * t ** 0.85 * (0.7 + rnd() * 0.55), yy = y - h + t * h * 0.95, drop = h / k;
      p.push([x + m * W * 0.5, yy - drop * 0.28], [x + m * W, yy + drop * (0.05 + rnd() * 0.25)], [x + m * W * 0.74, yy + drop * 0.12], [x + m * W * 0.62, yy + drop * 0.42], [x + m * W * 0.42, yy + drop * 0.2], [x + m * W * (0.2 + rnd() * 0.14), yy + drop * 0.4]);
    }
    return p.map((q) => q.map(n).join(' '));
  };
  return path(`M${n(x)} ${n(y - h * 1.04)}L${side(1).join('L')}L${n(x + 3)} ${n(y)}H${n(x - 3)}L${side(-1).reverse().join('L')}Z`, fill, 1.3);
}

// A trunk running out of the top of the picture.
export function trunk(rnd, x, w, y1, [a, b], { birch = false, y0 = -20, boughs = 0, fill = '#172122', side = 0 } = {}) {
  const c = (rnd() - 0.5) * w * 1.3, m = (y0 + y1) / 2;
  let s = path(`M${n(x - w / 2)} ${y1}Q${n(x - w * 0.42 + c)} ${m} ${n(x - w * 0.36)} ${y0}H${n(x + w * 0.36)}Q${n(x + w * 0.42 + c)} ${m} ${n(x + w / 2)} ${y1}Z`, a, 3.6)
    + path(`M${n(x + w * 0.12)} ${y1}Q${n(x + w * 0.1 + c)} ${m} ${n(x + w * 0.1)} ${y0}H${n(x + w * 0.36)}Q${n(x + w * 0.42 + c)} ${m} ${n(x + w / 2)} ${y1}Z`, b, 0, 'none');
  for (let y = y0 + 30; y < y1; y += birch ? 24 + rnd() * 52 : 13 + rnd() * 20) {
    const t = (y - y0) / (y1 - y0), cx = x + c * 2 * t * (1 - t);
    if (birch) { const m2 = rnd() > 0.5 ? 1 : -1, e = cx + m2 * w * 0.4, L = w * (0.25 + rnd() * 0.45); s += path(`M${n(e)} ${n(y - 5)}Q${n(e - m2 * L)} ${n(y - 1)} ${n(e - m2 * L * 1.1)} ${n(y + 1)}Q${n(e - m2 * L * 0.6)} ${n(y + 5)} ${n(e)} ${n(y + 7)}Z`, INK, 1); }
    else { const q = cx + (rnd() - 0.5) * w * 0.7; s += path(`M${n(q)} ${n(y)}q${n((rnd() - 0.5) * 6)} ${n(12 + rnd() * 10)} ${n((rnd() - 0.5) * 4)} ${n(26 + rnd() * 26)}`, 'none', 1.5); }
  }
  const list = [];
  for (let i = 0; i < boughs; i++) { const y = lerp(-50, 440, i / boughs) + rnd() * 30, m2 = side || (i % 2 ? 1 : -1), L = (120 + rnd() * 170) * (1 - i / boughs / 2.6); list.push(bough(rnd, x + m2 * w * 0.2, y, L, m2, L * (0.12 + rnd() * 0.2))); }
  return s + (list.length ? mass(list, fill, 1.8) : '');
}

// An island of ground with grass standing along its edge.
export function patch(rnd, x, y, w, h, fill, tall = 1) {
  const sag = (t) => -Math.sin(t * Math.PI) * h * 0.42;
  let d = `M${n(x)} ${n(y)}`, i = 0;
  const k = Math.max(5, Math.round(w / 15));
  for (; i < k; i++) { const t = (i + 0.5) / k, b = y + sag(t), up = (5 + rnd() * 17) * tall; d += `L${n(x + w * (t - 0.12 / k))} ${n(b)}L${n(x + w * t + (rnd() - 0.4) * 12)} ${n(b - up)}L${n(x + w * (t + 0.3 / k))} ${n(b - up * 0.2)}`; }
  return path(d + `L${n(x + w)} ${n(y)}Q${n(x + w * 0.7)} ${n(y + h * 0.6)} ${n(x + w * 0.45)} ${n(y + h * 0.45)}T${n(x)} ${n(y)}Z`, fill, 2);
}
export function tuft(rnd, x, y, h, tones, k = 7) {
  let s = '';
  for (let i = 0; i < k; i++) { const a = ((i + 0.5) / k - 0.5) * 1.9 + (rnd() - 0.5) * 0.4, L = h * (0.6 + rnd() * 0.5), X = Math.sin(a) * L * 0.8, Y = -Math.cos(a * 0.7) * L; s += path(`M${n(i - k / 2)} 0Q${n(X * 0.25 - 3)} ${n(Y * 0.65)} ${n(X)} ${n(Y)}Q${n(X * 0.3 + 4)} ${n(Y * 0.6)} ${n(i - k / 2 + 4)} 0Z`, tones[i % tones.length], 1.8); }
  return g(x, y, 0, 1, s);
}

// Fern: a bowed rib with toothed leaflets.
export function frond(rnd, L, bend, tones) {
  let s = '', d = 'M0 0';
  const P = (t) => [bend * L * t * t, -L * (t - 0.32 * t * t * Math.abs(bend) * 1.6)];
  for (let i = 1; i <= 12; i++) d += `L${P(i / 12).map(n)}`;
  const k = Math.round(9 + L / 22);
  for (let i = k; i > 0; i--) for (const m of [-1, 1]) {
    const t = 0.1 + (i / k) * 0.88, [x, y] = P(t), [x2, y2] = P(Math.min(1, t + 0.03)), dir = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI, q = L * 0.3 * Math.sin(Math.min(1, (1.06 - t) * 1.35) * 1.57);
    const e = `M0 -2L${n(q * 0.26)} ${n(-q * 0.15)}L${n(q * 0.34)} ${n(-q * 0.07)}L${n(q * 0.52)} ${n(-q * 0.13)}L${n(q * 0.6)} ${n(-q * 0.05)}L${n(q * 0.78)} ${n(-q * 0.08)}L${n(q)} 0L${n(q * 0.74)} ${n(q * 0.08)}L${n(q * 0.6)} ${n(q * 0.05)}L${n(q * 0.46)} ${n(q * 0.12)}L${n(q * 0.32)} ${n(q * 0.06)}L${n(q * 0.2)} ${n(q * 0.12)}L0 2Z`;
    s += g(x, y, dir + m * 62, 1, path(e, m > 0 ? tones[0] : tones[1], 1.3));
  }
  return s + path(d, 'none', 3.4) + path(d, 'none', 1.5, tones[1]);
}
export const fernery = (rnd, x, y, L, tones, k = 6) => g(x, y, 0, 1, Array.from({ length: k }, (_, i) => frond(rnd, L * (0.75 + rnd() * 0.35), ((i % 2 ? 1 : -1) * (k - i)) / k * 0.95, tones)).join(''));

// Ragged white stars up a leaning stem, as in the borders of "Marya Morevna".
const petal = (L, w, a) => { const c = Math.cos(a), q = Math.sin(a), P = (x, y) => `${n(x * c - y * q)} ${n(x * q + y * c)}`; return `M0 0Q${P(L * 0.35, -w)} ${P(L * 0.8, -w * 0.55)}L${P(L, 0)}L${P(L * 0.78, w * 0.7)}Q${P(L * 0.3, w)} 0 0Z`; };
export const star = (rnd, r, [a, b, c]) => { let s = ''; const o = rnd() * 6; for (let i = 0; i < 5; i++) s += path(petal(r * (0.75 + rnd() * 0.45), r * 0.3, o + i * 1.257 + (rnd() - 0.5) * 0.35), i === 1 ? b : a, 1.6); return s + circ(0, 0, r * 0.13, c, 1.2); };
export function spur(rnd, h, r, tones, green, lean = (rnd() - 0.5) * 0.35) {
  const X = (t) => lean * h * t * t, d = `M0 0Q0 ${n(-h * 0.5)} ${n(X(1))} ${n(-h)}`;
  let s = path(d, 'none', 7) + path(d, 'none', 4.2, green[1]), f = '';
  for (let i = 0; i < 6; i++) { const t = 0.04 + i * 0.06, m = i % 2 ? 1 : -1; for (const q of [-30, 0, 32]) s += g(X(t), -h * t, m * 62 + q, 1, path(`M0 0Q${n(-r * 0.34)} ${n(-r * 0.9)} 0 ${n(-r * (2 - i * 0.12))}Q${n(r * 0.34)} ${n(-r * 0.9)} 0 0Z`, green[q ? 0 : 1], 1.5)); }
  const k = Math.round(h * 0.62 / (r * 0.74));
  for (let i = 0; i < k; i++) { const t = 0.36 + (0.64 * i) / k, m = i % 2 ? 1 : -1, q = r * (1.12 - (i / k) * 0.72), x = X(t) + m * q * 0.72; f += path(`M${n(X(t))} ${n(-h * t + q * 0.5)}L${n(x)} ${n(-h * t)}`, 'none', 2.2, green[0]) + g(x, -h * t, 0, 1, i > k - 4 ? path(`M0 ${n(q * 0.5)}Q${n(-q * 0.5)} 0 0 ${n(-q * 0.6)}Q${n(q * 0.5)} 0 0 ${n(q * 0.5)}Z`, tones[1], 1.6) : star(rnd, q, tones)); }
  return s + f;
}

// Broad burdock leaves, turned and creased.
export function burdock(rnd, r, [a, b]) {
  let s = '';
  for (const [t, k] of [[-74, 0.9], [70, 0.95], [-40, 1.12], [38, 1.05], [-6, 1.2]]) {
    const L = r * k * (0.9 + rnd() * 0.2);
    s += g(0, 0, t + (rnd() - 0.5) * 10, 1, path(`M0 0V${n(-L * 0.3)}`, 'none', 7) + path(`M0 0V${n(-L * 0.3)}`, 'none', 4, b) + path(`M0 ${n(-L * 0.26)}C${n(-L * 0.2)} ${n(-L * 0.1)} ${n(-L * 0.48)} ${n(-L * 0.3)} ${n(-L * 0.4)} ${n(-L * 0.54)}Q${n(-L * 0.42)} ${n(-L * 0.68)} ${n(-L * 0.28)} ${n(-L * 0.78)}Q${n(-L * 0.16)} ${n(-L * 0.94)} 0 ${n(-L * 1.05)}Q${n(L * 0.13)} ${n(-L * 0.92)} ${n(L * 0.27)} ${n(-L * 0.8)}Q${n(L * 0.42)} ${n(-L * 0.66)} ${n(L * 0.4)} ${n(-L * 0.5)}C${n(L * 0.48)} ${n(-L * 0.28)} ${n(L * 0.2)} ${n(-L * 0.1)} 0 ${n(-L * 0.26)}Z`, a, 2.4)
      + path(`M0 ${n(-L * 0.26)}C${n(L * 0.2)} ${n(-L * 0.1)} ${n(L * 0.48)} ${n(-L * 0.28)} ${n(L * 0.4)} ${n(-L * 0.5)}Q${n(L * 0.42)} ${n(-L * 0.66)} ${n(L * 0.27)} ${n(-L * 0.8)}Q${n(L * 0.13)} ${n(-L * 0.92)} 0 ${n(-L * 1.05)}Z`, b, 0, 'none')
      + path(`M0 ${n(-L * 0.26)}V${n(-L * 0.98)}M0 ${n(-L * 0.36)}Q${n(-L * 0.2)} ${n(-L * 0.42)} ${n(-L * 0.34)} ${n(-L * 0.36)}M0 ${n(-L * 0.36)}Q${n(L * 0.2)} ${n(-L * 0.42)} ${n(L * 0.34)} ${n(-L * 0.36)}M0 ${n(-L * 0.52)}Q${n(-L * 0.18)} ${n(-L * 0.62)} ${n(-L * 0.32)} ${n(-L * 0.6)}M0 ${n(-L * 0.52)}Q${n(L * 0.18)} ${n(-L * 0.62)} ${n(L * 0.32)} ${n(-L * 0.6)}M0 ${n(-L * 0.7)}Q${n(-L * 0.12)} ${n(-L * 0.78)} ${n(-L * 0.2)} ${n(-L * 0.8)}M0 ${n(-L * 0.7)}Q${n(L * 0.12)} ${n(-L * 0.78)} ${n(L * 0.2)} ${n(-L * 0.8)}`, 'none', 1.5));
  }
  return s;
}

// Rose bush branch: a few open roses with buds.
export function roses(rnd, h, r, tones, green) {
  let s = '', f = '';
  const heart = { '#a63a26': '#7a2418', '#ece2c6': '#c9b68c', '#d49a84': '#b4705c' }[tones[0]] || tones[1];
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * r * 1.5 + (rnd() - 0.5) * r, y = -h * (0.68 + rnd() * 0.4), d = `M${n(x * 0.15)} 0Q${n(x * 0.3)} ${n(y * 0.6)} ${n(x)} ${n(y)}`;
    s += path(d, 'none', 6) + path(d, 'none', 3, green[0]);
    for (let j = 1; j < 6; j++) { const t = j / 6, X = 2 * (1 - t) * t * x * 0.3 + t * t * x + x * 0.15 * (1 - t) ** 2, Y = 2 * (1 - t) * t * y * 0.6 + t * t * y; for (const m of [-1, 1]) s += g(X, Y, m * (55 + rnd() * 30), r / 34, path(LEAF.round, green[j % 2], 2)); }
    f += g(x, y, (rnd() - 0.5) * 50, 1, flowers.rose(r * (0.7 + rnd() * 0.5), [tones[0], tones[1], heart]));
  }
  return s + f;
}
// A closed line through soft corners.
export const smooth = (p) => { const m = (a, b) => `${n((a[0] + b[0]) / 2)} ${n((a[1] + b[1]) / 2)}`; return `M${m(p[p.length - 1], p[0])}` + p.map((q, i) => `Q${n(q[0])} ${n(q[1])} ${m(q, p[(i + 1) % p.length])}`).join('') + 'Z'; };
// A leaf the way Bilibin saw one at night: a lobed blot, never twice the same.
export function blot(rnd, r, lobes = 4 + Math.floor(rnd() * 3), x = 0, y = 0) {
  const p = [], o = rnd() * 6.283;
  for (let i = 0; i < lobes * 2; i++) { const a = o + (i / (lobes * 2)) * 6.283 + (rnd() - 0.5) * 0.3, q = r * (i % 2 ? 0.42 + rnd() * 0.22 : 1.05 + rnd() * 0.4); p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
  return smooth(p);
}
// Tangled growth: many small sprays, each one flat colour inside one line,
// loose enough for the dark to show between them.
export function thicket(rnd, count, where, tones, { r = 13, L = 70, ink = 1.5 } = {}) {
  let s = '';
  for (let i = 0; i < count; i++) {
    const [x, y] = where(rnd), a = -1.57 + (rnd() - 0.5) * 2.7, bend = (rnd() - 0.5) * 1.6, len = L * (0.6 + rnd() * 0.7), k = 6 + Math.floor(rnd() * 5), list = []; let stem = `M${n(x)} ${n(y)}`;
    for (let j = 1; j <= k; j++) {
      const t = j / k, b = a + bend * t, px = x + Math.cos(b) * len * t, py = y + Math.sin(b) * len * t, m = j % 2 ? 1 : -1, q = r * (1.1 - t * 0.5) * (0.7 + rnd() * 0.5), off = j === k ? 0 : q * (0.9 + rnd() * 0.5);
      stem += `L${n(px)} ${n(py)}`;
      list.push(`<path d="${blot(rnd, q, undefined, px + Math.cos(b + m * 1.35) * off, py + Math.sin(b + m * 1.35) * off)}"/>`);
    }
    const tone = tones[Math.floor(rnd() * tones.length)];
    s += (ink ? mass(list, tone, ink) : `<g fill="${tone}">${list.join('')}</g>`) + `<path d="${stem}" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
  }
  return s;
}
export const toadstool = (h, r, cap) => path(`M${n(-r * 0.2)} 0Q${n(-r * 0.12)} ${n(-h * 0.6)} ${n(-r * 0.16)} ${-h}H${n(r * 0.16)}Q${n(r * 0.14)} ${n(-h * 0.6)} ${n(r * 0.24)} 0Z`, '#e5dabd', 2.8)
  + path(`M${n(-r * 0.3)} ${n(-h * 0.72)}Q0 ${n(-h * 0.6)} ${n(r * 0.32)} ${n(-h * 0.72)}L${n(r * 0.16)} ${n(-h * 0.84)}H${n(-r * 0.16)}Z`, '#cbbd98', 2.2)
  + path(`M${-r} ${n(-h + r * 0.1)}C${n(-r * 0.9)} ${n(-h - r * 0.95)} ${n(r * 0.9)} ${n(-h - r * 0.95)} ${r} ${n(-h + r * 0.1)}Q0 ${n(-h + r * 0.38)} ${-r} ${n(-h + r * 0.1)}Z`, cap, 3)
  + [[-0.6, -0.22, 0.1], [-0.2, -0.5, 0.13], [0.3, -0.36, 0.11], [0.62, -0.1, 0.09], [0, -0.1, 0.12]].map(([x, y, q]) => `<ellipse cx="${n(x * r)}" cy="${n(-h + y * r)}" rx="${n(q * r)}" ry="${n(q * r * 0.72)}" fill="#ece2c6" stroke="${INK}" stroke-width="1.6"/>`).join('');

export { LEAF, at as leafAt };
