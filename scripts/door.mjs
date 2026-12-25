// The painted doors of the garden: one leaf, drawn once and mirrored for the
// other side. An orange tree by moonlight, with the plants of the garden at its
// foot, drawn the way the garden is: one even black line, flat night colours.
// The moon is cut by the seam, so the two leaves share it.
import { rng, n } from './lib.mjs';

export const DOOR = [900, 1300];
const INK = '#0c1114', RAD = Math.PI / 180;
const p = (d, fill = 'none', w = 2.6, extra = '') => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const c = (x, y, r, fill, w = 2.2) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const put = (x, y, rot, s, body) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(s * 100) / 100})">${body}</g>`;

// ---- Leaves and fruit. Everything grows along +x from 0,0. ----------------
const leaf = (L, w, fill, veins = 3) => {
  let v = `M2 0Q${n(L * 0.5)} ${n(-w * 0.12)} ${n(L * 0.94)} 0`;
  for (let i = 1; i <= veins; i++) { const x = (L * i) / (veins + 1.4); for (const m of [-1, 1]) v += `M${n(x)} 0Q${n(x + L * 0.1)} ${n(m * w * 0.25)} ${n(x + L * 0.17)} ${n(m * w * 0.36)}`; }
  return p(`M0 0C${n(L * 0.18)} ${n(-w * 0.62)} ${n(L * 0.62)} ${n(-w * 0.72)} ${n(L)} 0C${n(L * 0.62)} ${n(w * 0.66)} ${n(L * 0.2)} ${n(w * 0.62)} 0 0Z`, fill, 2.7) + p(v, 'none', 1.5);
};
function spray(rnd, L, tones) {
  const k = 3 + Math.floor(rnd() * 2), bend = (rnd() - 0.5) * 18; let s = p(`M0 0Q${n(L * 0.5)} ${n(bend)} ${n(L * 0.86)} ${n(bend * 0.6)}`, 'none', 4.5);
  for (let i = 0; i < k; i++) for (const m of [-1, 1]) { const t = (i + (m > 0 ? 0.45 : 0)) / k; s += put(L * 0.84 * t, bend * t, m * (58 - t * 18 + rnd() * 10), 1, leaf(L * (0.56 - 0.1 * t), L * 0.27, tones[Math.floor(rnd() * tones.length)])); }
  return s + put(L * 0.84, bend * 0.6, (rnd() - 0.5) * 14, 1, leaf(L * 0.52, L * 0.26, tones[0]));
}
const orange = (r) => p(`M0 ${-r}V${-r - 13}`, 'none', 3.4) + c(0, 0, r, '#c47c2c', 2.8) + p(`M${n(-r * 0.62)} ${n(r * 0.3)}A${n(r * 0.7)} ${n(r * 0.7)} 0 0 0 ${n(r * 0.3)} ${n(r * 0.62)}`, 'none', 1.4) + `<path d="M${n(-r * 0.55)} ${n(-r * 0.2)}A${n(r * 0.6)} ${n(r * 0.6)} 0 0 1 ${n(-r * 0.05)} ${n(-r * 0.6)}" fill="none" stroke="#e8b767" stroke-width="4" stroke-linecap="round"/>` + [-0.2, 0.1, 0.4].map((k) => p(`M${n(r * k)} ${n(r * 0.86)}l${n(r * 0.2)} ${n(-r * 0.24)}`, 'none', 1.3)).join('');
const blossom = (r, a = 0) => Array.from({ length: 5 }, (_, i) => put(0, 0, a + i * 72, 1, p(`M0 0C${n(r * 0.3)} ${n(-r * 0.5)} ${n(r)} ${n(-r * 0.5)} ${n(r)} 0C${n(r)} ${n(r * 0.5)} ${n(r * 0.3)} ${n(r * 0.5)} 0 0Z`, '#cfc5ab', 2) + p(`M${n(r * 0.3)} 0H${n(r * 0.66)}`, 'none', 1.1))).join('') + c(0, 0, r * 0.2, '#c49a45', 1.6);

// ---- What grows at the foot. Stands on 0,0 and grows up. ------------------
const lilyHead = (r, turn) => [0, 2, 4, 1, 3, 5].map((i) => put(0, 0, turn + i * 60, 1, p(`M0 0C${n(r * 0.28)} ${n(-r * 0.3)} ${n(r * 0.6)} ${n(-r * 0.26)} ${n(r)} 0C${n(r * 0.6)} ${n(r * 0.26)} ${n(r * 0.28)} ${n(r * 0.3)} 0 0Z`, i % 2 ? '#b5a88c' : '#cdc1a4', 2.4) + p(`M${n(r * 0.1)} 0H${n(r * 0.86)}M${n(r * 0.24)} ${n(-r * 0.05)}Q${n(r * 0.5)} ${n(-r * 0.14)} ${n(r * 0.72)} ${n(-r * 0.08)}M${n(r * 0.24)} ${n(r * 0.05)}Q${n(r * 0.5)} ${n(r * 0.14)} ${n(r * 0.72)} ${n(r * 0.08)}`, 'none', 1.2))).join('')
  + [20, 78, 140, 205, 262, 325].map((a) => { const x = Math.cos(a * RAD) * r * 0.32, y = Math.sin(a * RAD) * r * 0.32; return p(`M0 0L${n(x)} ${n(y)}`, 'none', 1.5) + put(x, y, a + 80, 1, `<ellipse rx="6" ry="2.6" fill="#8b3524" stroke="${INK}" stroke-width="1"/>`); }).join('');
const lily = (h, r) => p(`M0 0V${-h}M0 ${n(-h + r * 1.2)}Q${n(-r)} ${n(-h + r * 1.1)} ${n(-r * 1.15)} ${n(-h + r * 0.5)}M0 ${n(-h + r * 1.2)}Q${n(r)} ${n(-h + r * 1.1)} ${n(r * 1.15)} ${n(-h + r * 0.6)}`, 'none', 9) + `<path d="M0 0V${-h}M0 ${n(-h + r * 1.2)}Q${n(-r)} ${n(-h + r * 1.1)} ${n(-r * 1.15)} ${n(-h + r * 0.5)}M0 ${n(-h + r * 1.2)}Q${n(r)} ${n(-h + r * 1.1)} ${n(r * 1.15)} ${n(-h + r * 0.6)}" fill="none" stroke="#66743d" stroke-width="4"/>`
  + Array.from({ length: 7 }, (_, i) => { const y = -h * 0.1 - i * h * 0.085; return [-1, 1].map((m) => put(0, y, m > 0 ? -24 - i * 3 : 204 + i * 3, 1, leaf(r * 1.15 - i * 5, r * 0.2, '#2f4a30', 0))).join(''); }).join('')
  + put(-r * 1.15, -h + r * 0.4, 0, 0.84, lilyHead(r, 100)) + put(r * 1.15, -h + r * 0.5, 0, 0.84, lilyHead(r, 80)) + put(0, -h, 0, 1, lilyHead(r, 90));
function umbel(rnd, h, r, lean = 0) {
  const top = [lean, -h], heads = [[-1, -0.1, 0.3], [-0.55, -0.28, 0.34], [0, -0.36, 0.38], [0.55, -0.28, 0.34], [1, -0.1, 0.3], [-0.3, -0.04, 0.32], [0.32, -0.02, 0.32]];
  let s = p(`M0 0Q0 ${n(-h * 0.6)} ${lean} ${-h}`, 'none', 14) + `<path d="M0 0Q0 ${n(-h * 0.6)} ${lean} ${-h}" fill="none" stroke="#7c8449" stroke-width="8.5"/>`;
  for (const [x, y] of heads) s += p(`M${top[0]} ${top[1]}Q${n(lean + x * r * 0.4)} ${n(-h - r * 0.24)} ${n(lean + x * r)} ${n(-h - r * 0.42 + y * r)}`, 'none', 5) + `<path d="M${top[0]} ${top[1]}Q${n(lean + x * r * 0.4)} ${n(-h - r * 0.24)} ${n(lean + x * r)} ${n(-h - r * 0.42 + y * r)}" fill="none" stroke="#7c8449" stroke-width="2"/>`;
  for (const [x, y, q] of heads) { const dots = Array.from({ length: 34 }, () => { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * r * q; return [lean + x * r + Math.cos(a) * d * 1.15, -h - r * 0.5 + y * r + Math.sin(a) * d * 0.55]; }).sort((a, b) => b[1] - a[1]); s += dots.map(([a, b], i) => c(a, b, 7.4 + rnd() * 2, i < 14 ? '#a89f83' : '#d0c6a8', 1.7)).join(''); }
  return s;
}
function delphinium(rnd, h, r, [a, b]) {
  let s = p(`M0 0V${-h}`, 'none', 9) + `<path d="M0 0V${-h}" stroke="#66743d" stroke-width="4"/>`;
  for (let i = 0; i < 6; i++) for (const m of [-1, 1]) s += put(0, -h * 0.05 - i * 13, m > 0 ? -12 - i * 10 : 192 + i * 10, 1, leaf(r * 2.6, r * 0.42, '#2c4a34', 0));
  const rows = 15;
  for (let i = rows; i >= 0; i--) { const t = i / rows, y = -h * 0.34 - t * h * 0.66, w = r * (1 - t) ** 0.7, q = r * 0.62 * (1 - t * 0.72); for (const x of t > 0.8 ? [0] : [-0.8, 0.8, 0]) s += put(x * w + (rnd() - 0.5) * 6, y + (x ? 0 : 9) + (rnd() - 0.5) * 7, 0, 1, Array.from({ length: 5 }, (_, k) => put(0, 0, k * 72 + rnd() * 20, 1, `<ellipse cx="${n(q * 0.6)}" rx="${n(q * 0.58)}" ry="${n(q * 0.46)}" fill="${rnd() > 0.4 ? a : b}" stroke="${INK}" stroke-width="1.8"/>`)).join('') + c(0, 0, q * 0.2, '#ded5b8', 1)); }
  return s;
}
const hosta = (L, w, fill) => { let v = `M0 0Q${n(L * 0.5)} ${n(-w * 0.1)} ${n(L * 0.95)} 0`; for (const m of [-1, 1]) for (const k of [0.3, 0.55, 0.8]) v += `M${n(L * 0.04)} 0C${n(L * 0.3)} ${n(m * w * k * 0.75)} ${n(L * 0.62)} ${n(m * w * k * 0.62)} ${n(L * 0.93)} ${n(m * 2)}`; return p(`M0 0C${n(L * 0.06)} ${n(-w * 0.86)} ${n(L * 0.62)} ${n(-w * 0.8)} ${n(L)} 0C${n(L * 0.62)} ${n(w * 0.72)} ${n(L * 0.08)} ${n(w * 0.8)} 0 0Z`, fill, 3.2) + p(v, 'none', 1.8); };
function fern(L, bend, fill) {
  let s = ''; const k = 17, at = (t) => [L * t, bend * t * t];
  for (let i = 1; i < k; i++) { const t = i / k, [x, y] = at(t), a = Math.atan2(2 * bend * t, L) / RAD, q = L * 0.3 * Math.sin(Math.PI * (0.16 + 0.84 * (1 - t))) ** 0.8; for (const m of [-1, 1]) s += put(x, y, a + m * 62, 1, p(`M0 0Q${n(q * 0.5)} ${n(-q * 0.17)} ${n(q)} 0Q${n(q * 0.5)} ${n(q * 0.17)} 0 0Z`, fill, 1.9)); }
  return s + p(`M0 0Q${n(L * 0.5)} 0 ${n(L)} ${bend}`, 'none', 3.6);
}

export function door() {
  const [W, H] = DOOR, rnd = rng(23), GREEN = ['#46552f', '#3b4a2c', '#53612f', '#334429'], DEEP = ['#1f3a33', '#24443a', '#1b322e'];
  let s = `<rect width="${W}" height="${H}" fill="#15263b"/>`;
  // the moon, and the clouds that cross it
  s += `<circle cx="${W}" cy="196" r="232" fill="#1d3450"/>` + c(W, 196, 168, '#d9c586', 3);
  const cloud = (x, y, w, fill) => p(`M${x} ${y}q${n(w * 0.2)} -14 ${n(w * 0.42)} -9q${n(w * 0.1)} -15 ${n(w * 0.3)} -9q${n(w * 0.12)} 3 ${n(w * 0.28)} 13q${n(-w * 0.22)} 13 ${n(-w * 0.44)} 8q${n(-w * 0.12)} 12 ${n(-w * 0.3)} 4q${n(-w * 0.14)} 3 ${n(-w * 0.26)} -7Z`, fill, 2.2);
  s += cloud(560, 268, 420, '#3a536f') + cloud(640, 128, 330, '#3a536f') + cloud(40, 640, 260, '#22405a') + cloud(600, 700, 330, '#22405a');
  for (const [x, y] of [[70, 80], [650, 60], [90, 520], [560, 610], [790, 470], [845, 610], [60, 760], [700, 560]]) s += `<path d="M${x} ${y - 7}L${x + 2} ${y - 2}L${x + 7} ${y}L${x + 2} ${y + 2}L${x} ${y + 7}L${x - 2} ${y + 2}L${x - 7} ${y}L${x - 2} ${y - 2}Z" fill="#d9cda6"/>`;
  // the hedge behind
  for (let r = 0; r < 4; r++) for (let i = 0; i < 17; i++) s += put(i * 58 - 20 + (r % 2) * 28, 960 + r * 78 + rnd() * 26 - Math.abs(i - 7) * 5, -90 + (rnd() - 0.5) * 70, 1, leaf(104, 64, ['#1d4350', '#19394a', '#1b3d3f'][Math.floor(rnd() * 3)], 3));

  // the tree
  const bark = (d, w) => p(d, 'none', w + 6) + `<path d="${d}" fill="none" stroke="#5b4030" stroke-width="${w}" stroke-linecap="round"/>`;
  const boughs = [['M412 760C396 640 300 600 214 520C160 470 130 400 132 320', 30], ['M424 740C440 610 540 560 610 470C650 420 664 370 650 300', 30], ['M418 760C404 600 430 480 396 340C384 290 390 240 410 170', 34], ['M300 590C250 590 180 610 120 590', 16], ['M560 530C620 540 690 520 730 470', 16], ['M404 420C360 380 310 360 280 280', 18], ['M412 400C460 350 520 330 540 230', 18]];
  s += boughs.map(([d, w]) => bark(d, w)).join('');
  s += p('M352 1230C386 1120 372 960 384 830C388 780 398 750 404 720L438 720C446 780 452 800 456 850C462 980 456 1120 492 1230Z', '#5b4030', 3.4) + p('M392 1200C404 1080 392 980 402 860M414 1215C424 1100 412 960 420 800M436 1200C434 1090 446 980 436 850M376 1190C384 1130 384 1090 384 1040M462 1190C456 1130 456 1090 454 1010M426 900q9 22 0 46', 'none', 2);
  // foliage: dark sprays first, light ones over them, all turned away from the fork
  const inside = (x, y) => ((x - 398) / 372) ** 2 + ((y - 350) / 330) ** 2;
  const sow = (gap, reach) => { const got = []; for (let k = 0; k < 5000; k++) { const x = rnd() * W, y = rnd() * 760; if (inside(x, y) < reach && got.every(([a, b]) => Math.hypot(a - x, b - y) > gap)) got.push([x, y]); } return got; };
  const away = (x, y) => Math.atan2(y - 560, x - 412) / RAD;
  for (const [x, y] of sow(66, 0.93)) s += put(x, y, away(x, y) + (rnd() - 0.5) * 90, 1, spray(rnd, 112, DEEP));
  const front = sow(92, 0.9).sort((a, b) => a[1] - b[1]);
  for (const [x, y] of front) s += put(x, y, away(x, y) + (rnd() - 0.5) * 80, 1, spray(rnd, 118, GREEN));
  for (const [x, y] of [[164, 238], [300, 132], [470, 96], [610, 210], [246, 430], [408, 300], [560, 400], [120, 400], [690, 372], [352, 560], [520, 560]]) s += put(x, y, (rnd() - 0.5) * 10, 1, orange(29 + rnd() * 4));
  for (const [x, y] of [[230, 318], [392, 190], [520, 272], [312, 470], [470, 480], [660, 290], [176, 508], [90, 300]]) s += put(x, y, 0, 1, put(17, 14, 40, 0.8, blossom(27)) + blossom(27, rnd() * 60));

  // the foot of the tree
  const stand = [[748, 1215, () => umbel(rnd, 300, 118, 20)], [90, 1230, () => umbel(rnd, 360, 108, -10)], [612, 1240, () => delphinium(rnd, 400, 34, ['#4a62a2', '#3d528d'])], [214, 1240, () => delphinium(rnd, 430, 36, ['#6a559c', '#58468a'])], [842, 1250, () => delphinium(rnd, 410, 34, ['#cdc3a6', '#b8ad92'])], [300, 1250, () => delphinium(rnd, 300, 30, ['#cdc3a6', '#b8ad92'])]];
  for (const [x, y, make] of stand) s += put(x, y, 0, 1, make());
  for (const [x, y, a, L, b] of [[330, 1290, -128, 250, 40], [360, 1290, -100, 230, -30], [520, 1290, -62, 260, 50], [500, 1300, -88, 220, 30], [720, 1300, -118, 230, -40], [60, 1300, -58, 240, 40]]) s += put(x, y, a, 1, fern(L, b, '#24493a'));
  s += put(676, 1290, 0, 1, lily(236, 70)) + put(150, 1300, 0, 1, lily(214, 66));
  for (const [x, y, a, L, w, t] of [[430, 1330, -150, 250, 120, '#2f5138'], [440, 1330, -30, 250, 120, '#2a4a33'], [900, 1330, -150, 270, 130, '#365a3a'], [-20, 1330, -36, 250, 124, '#365a3a'], [420, 1340, -92, 190, 110, '#3b613d']]) s += put(x, y, a, 1, hosta(L, w, t));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${s}</svg>`;
}

// ---- Ironwork ------------------------------------------------------------
// A slender forged strap: it thins as it goes, and opens like a bud.
export const hinge = () => {
  const d = 'M0 30H14V38C50 39 96 41 128 43C142 44 150 40 154 33C158 24 150 16 142 19C136 22 138 30 144 29C141 36 132 37 124 36C112 34 104 26 106 16C108 5 122 0 134 5C150 10 160 22 166 34C176 30 188 34 206 48C188 62 176 66 166 62C160 74 150 86 134 91C122 96 108 91 106 80C104 70 112 62 124 60C132 59 141 60 144 67C138 66 136 74 142 77C150 80 158 72 154 63C150 56 142 52 128 53C96 55 50 57 14 58V66H0Z';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 96"><path d="${d}" fill="#b58a45" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M16 48H150M172 48H192" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/><g fill="${INK}"><circle cx="7" cy="39" r="2.4"/><circle cx="7" cy="57" r="2.4"/></g></svg>`;
};

// The plain plate the key hangs on, cut like a carved window surround. Each
// door carries one half of it.
export function plate() {
  const shape = (k) => { const X = (x) => Math.round((150 + (x - 150) * (1 - k / 150)) * 10) / 10, Y = (y) => Math.round((250 + (y - 250) * (1 - k / 250)) * 10) / 10, half = (f) => [[[146, 46], [116, 58], [88, 66]], [[40, 80], [12, 112], [12, 164]], [[12, 200], [30, 212], [30, 250]], [[30, 288], [12, 300], [12, 336]], [[12, 388], [40, 420], [88, 434]], [[116, 442], [146, 454], [150, 494]]].map((c) => 'C' + c.map(([x, y]) => `${X(f ? 300 - x : x)} ${Y(f ? 500 - y : y)}`).join(' ')).join(''); return `M${X(150)} ${Y(6)}${half(false)}${half(true)}Z`; };
  const dots = [[62, 110], [238, 110], [62, 390], [238, 390]].map(([x, y]) => `<path d="M${x} ${y - 9}L${x + 7} ${y}L${x} ${y + 9}L${x - 7} ${y}Z" fill="#b98a3c"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 500"><path d="${shape(0)}" fill="#6f2219" stroke="#0c1114" stroke-width="4"/><path d="${shape(9)}" fill="#e9dfc9" stroke="#0c1114" stroke-width="2"/><path d="${shape(14)}" fill="#101c2b" stroke="#1b181b" stroke-width="2"/>${dots}</svg>`;
}
