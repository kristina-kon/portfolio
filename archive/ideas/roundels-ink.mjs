// Four round ornaments for "why me", redrawn in pen and flat colour from the
// watercolour roundels Ramiro supplied. Each is half a drawing: the other half
// is the same one after half a turn, so the two plants answer each other.
// Coordinates: 0,0 is the centre, the ring lies about 275 out.
import { n, rng } from '../../scripts/lib.mjs';

const INK = '#23202b', TAU = Math.PI * 2;
let ids = 0;

// Points along a smooth line. A third value on a point makes it a corner.
function curve(pts, closed, step = 5) {
  const out = [], N = pts.length, at = (i) => (closed ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]);
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p1 = at(i), p2 = at(i + 1), p0 = p1[2] ? p1 : at(i - 1), p3 = p2[2] ? p2 : at(i + 2);
    const steps = Math.max(2, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t ** 3)));
    }
  }
  if (!closed) out.push(at(N - 1).slice(0, 2));
  return out;
}
const poly = (pts, z = 'Z') => 'M' + pts.map((p) => `${n(p[0])} ${n(p[1])}`).join('L') + z;

// One stroke of a pen: thin, full, thin. from/to set the width at the ends.
function pen(pts, w = 4, { from = 0.15, to = 0, fill = INK } = {}) {
  const c = curve(pts, false, 4), L = [], R = [];
  c.forEach((p, i) => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const t = i / (c.length - 1), h = (w / 2) * ((t < 0.4 ? from + (1 - from) * Math.sin((t / 0.4) * Math.PI / 2) : to + (1 - to) * Math.cos(((t - 0.4) / 0.6) * Math.PI / 2)));
    L.push([p[0] - ((b[1] - a[1]) / d) * h, p[1] + ((b[0] - a[0]) / d) * h]);
    R.unshift([p[0] + ((b[1] - a[1]) / d) * h, p[1] - ((b[0] - a[0]) / d) * h]);
  });
  return `<path d="${poly([...L, ...R])}" fill="${fill}"/>`;
}

// A shape: light colour, its shadow tone along the lower right, anything drawn
// inside it, and a contour that swells on the shadow side.
function shape(pts, light, dark, inside = '', { raw = false, off = [9, 11], w = 2.1 } = {}) {
  const d = poly(raw ? pts : curve(pts, true)), id = `r${ids++}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${dark}"/><path d="${d}" fill="${light}" transform="translate(${-off[0]} ${-off[1]})"/>${inside}</g>`
    + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="${w * 0.8}" stroke-linejoin="round" transform="translate(.9 1.2)"/>`;
}

// A band that follows a line, wide where told: stems and stalks.
function band(pts, widths, light, dark, inside = '') {
  const c = curve(pts, false, 6), L = [], R = [];
  c.forEach((p, i) => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const f = (i / (c.length - 1)) * (widths.length - 1), k = Math.min(widths.length - 2, Math.floor(f)), h = (widths[k] + (widths[k + 1] - widths[k]) * (f - k)) / 2;
    L.push([p[0] - ((b[1] - a[1]) / d) * h, p[1] + ((b[0] - a[0]) / d) * h]);
    R.unshift([p[0] + ((b[1] - a[1]) / d) * h, p[1] - ((b[0] - a[0]) / d) * h]);
  });
  const e = c.length - 1, cap = (i, j, w) => [c[i][0] + ((c[i][0] - c[j][0]) / (Math.hypot(c[i][0] - c[j][0], c[i][1] - c[j][1]) || 1)) * w * 0.5, c[i][1] + ((c[i][1] - c[j][1]) / (Math.hypot(c[i][0] - c[j][0], c[i][1] - c[j][1]) || 1)) * w * 0.5];
  return shape([cap(0, 1, widths[0]), ...L, cap(e, e - 1, widths.at(-1)), ...R], light, dark, inside, { raw: true, off: [4, 5] });
}

// A petal's wavy rim, uneven as a real one, between two parts of its outline.
function ruffle(pts, waves, amp, a = 0, b = 1) {
  const c = curve(pts, true, 3), N = c.length;
  return c.map((p, i) => {
    const t = i / N; if (t < a || t > b) return p;
    const q = c[(i + 1) % N], o = c[(i - 1 + N) % N], d = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1;
    const u = (t - a) / (b - a), h = amp * Math.sin(u * Math.PI) ** 0.5 * (Math.sin(u * waves * TAU) * 0.62 + Math.sin(u * waves * 0.57 * TAU + 1.3) * 0.5);
    return [p[0] + ((q[1] - o[1]) / d) * h, p[1] - ((q[0] - o[0]) / d) * h];
  });
}
const veins = (list, w = 2.4) => list.map((v) => pen(v, w)).join('');
const twice = (body) => body + `<g transform="rotate(180)">${body.replace(/r(\d+)"/g, 'q$1"').replace(/#r(\d+)/g, '#q$1')}</g>`;
const place = (x, y, a, s, body) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${body}</g>`;

// ---- Bridge: two lilies reaching for each other -------------------------
function lily() {
  const P = '#f0bd8b', P2 = '#e19a66', C = '#e08a63', C2 = '#c9653f', G = '#8fae9d', G2 = '#5c8274';
  const stem = band([[-96, 260], [-190, 195], [-246, 110], [-266, 10], [-250, -80], [-205, -150]], [2, 22, 28, 30, 40, 62], '#d8c27c', '#a9a25f',
    pen([[-150, 225], [-215, 155], [-256, 60], [-262, -20], [-240, -100]], 3));
  const leaf = shape([[-122, 212, 1], [-166, 130], [-184, 40], [-158, -34], [-112, -66], [-62, -70, 1], [-104, -34], [-138, 16], [-150, 80], [-140, 150]], G, G2,
    pen([[-122, 206], [-158, 110], [-162, 30], [-132, -30], [-72, -68]], 3));
  const bract = shape([[-262, 20, 1], [-262, -60], [-225, -112], [-164, -104, 1], [-206, -72], [-232, -30]], '#b9c08a', '#879760', pen([[-256, 0], [-240, -56], [-176, -102]], 2.4));
  const tube = shape([[-212, -96], [-226, -150], [-178, -214], [-100, -248], [-10, -246], [70, -236], [60, -190], [20, -160], [0, -120], [-24, -92], [-58, -108], [-110, -122], [-165, -120]], P, P2,
    veins([[[-206, -130], [-150, -190], [-70, -212], [30, -212]], [[-196, -118], [-120, -164], [-40, -176], [20, -176]], [[-60, -232], [0, -232], [50, -222]]]) + pen([[-60, -114], [-30, -128], [-6, -150]], 2.4));
  const top = shape([[24, -176, 1], [44, -226], [96, -246], [138, -218], [160, -172], [178, -130], [200, -104], [226, -82, 1], [180, -62], [138, -62], [100, -92], [60, -130]], P, P2,
    veins([[[34, -170], [90, -150], [150, -110], [218, -84]], [[50, -178], [100, -180], [146, -150], [172, -122]], [[60, -192], [100, -214], [134, -198]], [[60, -140], [110, -108], [150, -78]]]));
  const low = shape([[8, -146, 1], [62, -128], [104, -96], [132, -52], [134, -8], [118, 36, 1], [100, 4], [84, -26], [54, -46], [24, -86]], C, C2,
    veins([[[20, -132], [70, -92], [104, -44], [118, 24]], [[60, -118], [100, -76], [122, -30]], [[34, -96], [64, -64], [90, -26]]]));
  const left = shape([[4, -146, 1], [12, -96], [-2, -56], [-24, -26], [-52, -8, 1], [-60, -40], [-46, -78], [-22, -108]], C, C2, veins([[[0, -130], [-16, -82], [-48, -16]], [[-14, -112], [-36, -74], [-50, -40]]]));
  const mid = shape([[4, -142, 1], [40, -98], [58, -60], [54, -30], [28, -20, 1], [8, -48], [-2, -92]], P, P2, veins([[[8, -124], [30, -76], [32, -28]], [[22, -104], [46, -66], [46, -36]]]));
  const curl = shape([[28, -182, 1], [54, -214], [84, -232], [112, -224, 1], [104, -192], [76, -178], [48, -172]], P, P2, pen([[36, -182], [70, -200], [106, -222]], 2.4));
  const throat = shape([[2, -148], [26, -172], [50, -158], [58, -130], [40, -112], [14, -118]], '#8c4a48', '#6d3540', '', { w: 2.4 });
  const stamens = [[74, -96], [62, -76], [44, -64], [88, -120]].map(([x, y]) =>
    pen([[24, -146], [(24 + x) / 2 + 8, (y - 146) / 2 - 4], [x, y]], 4.6, { from: 1, to: 0.8 }) + pen([[24, -146], [(24 + x) / 2 + 8, (y - 146) / 2 - 4], [x, y]], 2.2, { from: 1, to: 0.8, fill: '#f3e3b8' })
    + `<ellipse cx="${x}" cy="${y}" rx="9" ry="4.6" fill="#c98a2b" stroke="${INK}" stroke-width="2.4" transform="rotate(${n(Math.atan2(y + 146, x - 24) * 57.3 + 80)} ${x} ${y})"/>`).join('');
  return { stalk: leaf + stem + bract, head: tube + top + mid + low + left + throat + stamens + curl };
}
const bridge = () => { const l = lily(); return twice(l.stalk) + twice(l.head); };

// ---- Globe: clover, a plant at home in every meadow ----------------------
function clover(len, w, seed) {
  const r = rng(seed), G = '#9db8a4', G2 = '#6f9483';
  const half = [[0, 0, 1], [len * 0.22, -w * 0.62], [len * 0.55, -w], [len * 0.86, -w * 0.78], [len * 1.01, -w * 0.26]];
  const pts = [...half, [len * 0.965, 0, 1], ...half.slice(1).reverse().map(([x, y]) => [x, -y])];
  // The pale chevron, scalloped where it meets the green.
  const arc = (x, lean, k) => { const o = []; for (let i = 0; i <= 60; i++) { const v = i / 30 - 1, s = Math.abs(Math.sin(i / 60 * Math.PI * k)); o.push([x - lean * v * v + s * len * 0.035, v * w * 1.15]); } return o; };
  const outer = arc(len * 0.78, len * 0.4, 9), inner = arc(len * 0.47, len * 0.34, 8);
  const mark = `<path d="${poly([...outer, ...[...inner].reverse()])}" fill="#f6edd2"/><path d="${poly(outer, '')}" fill="none" stroke="${INK}" stroke-width="2"/><path d="${poly(inner, '')}" fill="none" stroke="${INK}" stroke-width="2"/>`;
  let hatch = ''; for (const s of [-1, 1]) for (let i = 1; i < 9; i++) { const x = len * (0.06 + i * 0.105), k = 0.86 + r() * 0.2; hatch += pen([[x, 0], [x + len * 0.09, s * w * 0.42], [x + len * 0.13, s * w * 0.98 * k]], 1.9); }
  const core = `<path d="${poly([[0, -w * 1.2], ...inner, [0, w * 1.2]])}" fill="${G2}" opacity=".55"/>`;
  return shape(pts, G, G2, core + mark + hatch + pen([[0, 0], [len * 0.5, 2], [len * 0.95, 0]], 4.6, { from: 1 }), { off: [3, 9] });
}
function globe() {
  const at = [-112, -178], stem = band([[-112, -178], [-140, -204], [-186, -196], [-238, -128], [-270, -30], [-258, 80], [-206, 176], [-120, 244], [-20, 272], [62, 262], [100, 232], [128, 228], [136, 248]], [15, 17, 18, 18, 18, 17, 16, 15, 13, 11, 9, 7, 9], '#dcb35a', '#b3832e',
    pen([[-200, -180], [-262, -40], [-248, 90], [-190, 188], [-90, 256]], 2.4));
  const leaves = place(...at, 40, 1, clover(236, 64, 4)) + place(...at, 103, 1, clover(252, 66, 3)) + place(...at, 1, 1, clover(268, 66, 8));
  return twice(stem) + twice(leaves + `<circle cx="${at[0]}" cy="${at[1]}" r="9" fill="#dcb35a" stroke="${INK}" stroke-width="3.4"/>`);
}

// ---- Works: maple keys, seeds built to fly and land ----------------------
function samara(len, flip, tone) {
  const [A, B] = tone, w = len * 0.2;
  const wing = [[10, -10, 1], [len * 0.3, -w * 0.5], [len * 0.62, -w * 0.72], [len * 0.9, -w * 0.62], [len, -w * 0.05], [len * 0.94, w * 0.72], [len * 0.74, w * 1.12], [len * 0.5, w * 0.92], [len * 0.3, w * 0.42], [12, 10, 1]];
  let v = ''; for (let i = 0; i < 8; i++) { const t = 0.2 + i * 0.085; v += pen([[len * t, -w * 0.5], [len * (t + 0.1), -w * 0.1], [len * (t + 0.15), w * (0.3 + 0.1 * i)], [len * (t + 0.14), w * 1.1]], 1.9); }
  const body = shape(wing, A, B, v + pen([[6, -8], [len * 0.34, -w * 0.36], [len * 0.7, -w * 0.52], [len * 0.95, -w * 0.4]], 5, { from: 1 }))
    + shape([[-14, 0], [2, -17], [26, -19], [46, -6], [38, 13], [16, 19], [-4, 14]], '#c98f33', '#9c6a24', veins([[[-4, 2], [16, -6], [38, -4]], [[0, 10], [16, 6], [32, 6]]]), { off: [5, 6] });
  return `<g transform="scale(1 ${flip})">${body}</g>`;
}
const Y = ['#ecc65f', '#d49b36'], O = ['#dfa65a', '#b87434'];
const pair = (x, y, a, b, len, t1 = Y, t2 = O) => place(x, y, b, 1, samara(len * 0.94, -1, t2)) + place(x, y, a, 1, samara(len, 1, t1));
function works() {
  const T = ['#b9ab62', '#867c3f'];
  const ring = band([[96, -232], [150, -224], [208, -172], [252, -92], [270, 10], [250, 110], [196, 188], [128, 240]], [8, 10, 11, 12, 13, 12, 8, 2], ...T);
  const twigs = band([[196, -186], [160, -176], [130, -160]], [9, 7, 8], ...T) + band([[262, -50], [236, -76], [212, -108]], [9, 7, 8], ...T);
  return twice(twigs + ring) + twice(pair(208, -112, 92, 128, 128)) + twice(pair(122, -156, 112, 160, 176)) + twice(pair(92, -230, 178, 150, 214, Y, O));
}

// ---- Hybrid: the iris, three kinds of petal in one flower ----------------
function iris() {
  const L = '#f0dfc6', L2 = '#d3b39a', D = '#7480a3', D2 = '#4c5678', B = '#93b3d1', B2 = '#5681af', O = '#e59a68', O2 = '#c8623f', G = '#a9b98a', G2 = '#76895a';
  // Veins that leave the middle rib and open towards the rim.
  const ribs = (rib, spread, count = 7) => { const c = curve(rib, false, 6), e = c.length - 1; let v = pen(rib, 3.2, { from: 0.8 });
    for (const s of [-1, 1]) for (let i = 1; i <= count; i++) { const k = Math.round(e * (0.04 + (i / count) * 0.55)), m = Math.min(e, k + Math.round(e * 0.22)), z = Math.min(e, k + Math.round(e * 0.42)); const dx = c[m][0] - c[k][0], dy = c[m][1] - c[k][1], d = Math.hypot(dx, dy) || 1;
      v += pen([c[k], [c[m][0] - (dy / d) * s * spread * 0.42, c[m][1] + (dx / d) * s * spread * 0.42], [c[z][0] - (dy / d) * s * spread, c[z][1] + (dx / d) * s * spread]], 1.9); }
    return v; };
  const beard = (rib, k = 0.5) => { const c = curve(rib, false, 3).slice(0), e = Math.round(c.length * k), pts = c.slice(2, e); let hair = '';
    pts.forEach((p, i) => { if (i % 3) return; const q = c[i + 4], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, w = 11 * Math.sin((0.25 + 0.75 * (1 - i / pts.length)) * Math.PI / 2);
      for (const s of [-1, 1]) hair += pen([p, [p[0] - ((q[1] - p[1]) / d) * s * w + (q[0] - p[0]) * 0.8, p[1] + ((q[0] - p[0]) / d) * s * w + (q[1] - p[1]) * 0.8]], 7, { from: 0.8, to: 0.4, fill: i % 2 ? '#e0a53a' : '#f2cc6a' }); });
    return hair + pen(pts.filter((_, i) => i % 4 === 0), 2.6, { from: 0.8, fill: '#9c5f24' }); };
  const petal = (pts, rib, light, dark, spread, waves, amp, extra = '') => shape(ruffle(pts, waves, amp, 0.16, 0.86), light, dark, ribs(rib, spread) + extra, { raw: true });
  const stem = band([[-104, 250], [-176, 206], [-232, 136], [-262, 40], [-262, -50], [-228, -126], [-160, -160], [-84, -142]], [2, 12, 17, 22, 28, 36, 40, 26], O, O2,
    veins([[[-220, 146], [-254, 40], [-252, -50], [-214, -122], [-150, -150]], [[-256, -40], [-220, -120], [-160, -148]]], 2.6));
  const sheath = shape([[-250, -20, 1], [-256, -84], [-212, -146], [-140, -172, 1], [-178, -132], [-218, -86]], G, G2, pen([[-248, -34], [-236, -92], [-150, -166]], 2.4));
  const wing = petal([[-72, -136, 1], [-104, -160], [-160, -190], [-150, -236], [-96, -262], [-46, -250], [-34, -196]], [[-72, -140], [-84, -190], [-104, -246]], D, D2, 40, 4, 6);
  const crown = petal([[-72, -136, 1], [-66, -190], [-28, -252], [38, -276], [104, -254], [130, -206], [96, -170], [30, -152], [-20, -138]], [[-70, -138], [-20, -186], [40, -216], [100, -230]], L, L2, 46, 5, 7);
  const hangRib = [[-72, -138], [-104, -104], [-136, -56], [-158, 0]];
  const hang = petal([[-66, -130, 1], [-106, -136], [-164, -106], [-212, -48], [-204, 10], [-160, 34], [-112, 14], [-82, -40], [-70, -94]], hangRib, B, B2, 44, 5, 7, beard(hangRib, 0.55));
  const fallRib = [[-72, -136], [0, -134], [76, -112], [146, -70]];
  const fall = petal([[-74, -138, 1], [-20, -160], [54, -164], [130, -138], [184, -84], [180, -40], [124, -28], [62, -46], [8, -84], [-34, -112]], fallRib, D, D2, 40, 5, 7, beard(fallRib, 0.55));
  return { back: wing + crown, stalk: stem + sheath, front: hang + fall };
}
const hybrid = () => { const i = iris(); return twice(i.back + i.stalk + i.front); };

export { band, shape, pen, clover, pair, lily, iris, place };
export const roundels = { globe, bridge, works, hybrid };
// Sheet of paper for a drawing: gives the flat colours the unevenness of a wash.
export const washed = (body, box) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"><filter id="wash" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".016" numOctaves="4" seed="7" result="t"/><feColorMatrix in="t" values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .9  1.7 0 0 0 -.72" result="pale"/><feComposite in="pale" in2="SourceAlpha" operator="in" result="p"/><feBlend in="p" in2="SourceGraphic" mode="soft-light"/></filter><g filter="url(#wash)">${body}</g></svg>`;
export const roundel = (name) => washed(roundels[name](), '-300 -300 600 600');
