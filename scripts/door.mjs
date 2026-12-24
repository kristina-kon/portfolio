// The painted doors of the garden: one leaf, drawn once and mirrored for the
// other side, after the borders Bilibin put round his pictures.
import { INK, rng, n, path, circ, g } from './lib.mjs';
import { svg, finer } from './garden.mjs';
import { mass, spur, fernery, burdock, roses, tuft, star, toadstool, LEAF, leafAt } from './forest.mjs';

export const DOOR = [900, 1300];
const TONES = { wine: ['#a63a26', '#c65b3e', '#e0b060'], bone: ['#ece2c6', '#d3c6a6', '#c79a45'], rose: ['#d49a84', '#e6bda6', '#a63a26'], mauve: ['#877a90', '#aa9cac', '#ece2c6'], slate: ['#66809f', '#92a8bf', '#ece2c6'] };
const GROUND = '#1f2f33';

// The firebird, resting. It looks to the right, towards the lock.
function firebird(rnd) {
  const O = '#dd8a30', Y = '#ecbf62', R = '#a63a26', D = '#7a2418';
  const curve = (a, b, c, d, t) => { const u = 1 - t; return [0, 1].map((i) => u ** 3 * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t ** 3 * d[i]); };
  const plume = (c, w, tone, eye) => {
    let s = '', left = [], right = [], barbs = '';
    for (let i = 0; i <= 26; i++) {
      const t = i / 26, [x, y] = curve(...c, t), [p, q] = curve(...c, Math.min(1, t + 0.01)), [p0, q0] = curve(...c, Math.max(0, t - 0.01)), L = Math.hypot(p - p0, q - q0), nx = -(q - q0) / L, ny = (p - p0) / L, W = w * (0.25 + 0.75 * Math.sin(Math.min(1, t * 1.12) * 2.4)) * (i % 2 ? 1.12 : 0.9) * (i > 24 ? 0.4 : 1);
      left.push(`${n(x + nx * W)} ${n(y + ny * W)}`); right.unshift(`${n(x - nx * W)} ${n(y - ny * W)}`);
      if (i > 1 && i < 25) for (const m of [1, -1]) barbs += `M${n(x)} ${n(y)}L${n(x + m * nx * W * 0.8 + (p - p0) / L * 14)} ${n(y + m * ny * W * 0.8 + (q - q0) / L * 14)}`;
    }
    s += path(`M${left.join('L')}L${right.join('L')}Z`, tone, 2.8) + path(barbs, 'none', 1.3) + path(`M${c[0]}C${c[1]} ${c[2]} ${c[3]}`, 'none', 2.2);
    if (eye) { const [x, y] = curve(...c, 0.93); s += circ(x, y, w * 0.86, Y, 2.6) + circ(x, y, w * 0.56, '#4a6a7c', 2) + circ(x, y, w * 0.26, D, 1.6); }
    return s;
  };
  let s = '';
  for (const [c, w, t] of [[[[-60, 60], [-190, 120], [-250, 330], [-150, 520]], 30, R], [[[-50, 64], [-120, 180], [-150, 380], [-40, 600]], 30, O], [[[-44, 66], [-60, 200], [-40, 380], [60, 520]], 28, R], [[[-64, 52], [-240, 60], [-340, 220], [-290, 400]], 28, O]]) s += plume(c, w, t, true);
  s += path('M96 -128C130 -110 128 -64 104 -28C80 20 24 74 -44 76C-84 78 -104 52 -84 20C-56 -20 0 -30 34 -70C52 -96 62 -138 96 -128Z', O, 3.4);
  // breast feathers in rows, then the folded wing
  for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) { const x = 92 - r * 17 - i * 14 + r * 4, y = -74 + r * 24 + i * 9; s += path(`M${x} ${y}q-3 15 -16 12q-8 -8 0 -17`, r % 2 ? Y : O, 1.6); }
  s += path('M30 -58C-20 -50 -90 -30 -150 40L-118 34L-134 62L-98 48L-106 78L-70 58C-20 50 40 10 46 -30Z', R, 3) + path('M22 -44C-20 -30 -70 -6 -112 38M30 -32C-8 -14 -50 16 -80 48M36 -18C14 6 -22 32 -50 44', 'none', 2) + path('M34 -54Q0 -46 -26 -28Q4 -20 36 -34Z', Y, 2);
  // head and crest
  for (const [a, L] of [[-52, 58], [-26, 66], [2, 56]]) s += g(92, -150, a, 1, path(`M0 0Q-5 ${-L * 0.6} 0 ${-L}Q5 ${-L * 0.6} 0 0Z`, Y, 1.8) + circ(0, -L, 8, R, 2));
  s += circ(98, -140, 27, O, 3) + path('M118 -150L156 -136L119 -126Q126 -138 118 -150Z', Y, 2.6) + path('M119 -138H150', 'none', 1.6) + circ(104, -146, 7, '#ece2c6', 1.8) + circ(106, -146, 3, INK, 0) + path('M84 -120Q98 -108 116 -118', 'none', 2);
  return s + path('M-20 74v26m-10 0h24M8 62v36m-10 0h24', 'none', 5) + path('M-20 74v26m-10 0h24M8 62v36m-10 0h24', 'none', 2.4, Y);
}

export function door() {
  const [W, H] = DOOR, rnd = rng(17), cx = W / 2;
  let s = `<rect width="${W}" height="${H}" fill="${GROUND}"/>`;
  // boards show through the paint
  for (let i = 1; i < 6; i++) s += path(`M${n((i * W) / 6)} 0V${H}`, 'none', 2.4) + path(`M${n((i * W) / 6 + 3)} 0V${H}`, 'none', 1.2, '#33474a');
  for (let i = 0; i < 46; i++) { const x = rnd() * W, y = rnd() * H; s += path(`M${n(x)} ${n(y)}q${n((rnd() - 0.5) * 8)} 40 0 ${n(60 + rnd() * 90)}`, 'none', 1, '#2c4044'); }
  // a tree that curls round on itself, and leaves in one flat tone
  const wood = (d, w) => path(d, 'none', w + 7) + path(d, 'none', w, '#8a6d4a') + path(d, 'none', w * 0.28, '#b39366');
  s += wood(`M${cx - 6} 1210C${cx - 40} 1060 ${cx + 50} 960 ${cx + 10} 820C${cx - 30} 700 ${cx - 190} 700 ${cx - 210} 560C${cx - 226} 440 ${cx - 90} 390 ${cx + 40} 420C${cx + 170} 440 ${cx + 260} 380 ${cx + 220} 270C${cx + 190} 190 ${cx + 80} 190 ${cx + 60} 270`, 24);
  s += wood(`M${cx + 8} 860C${cx + 90} 780 ${cx + 250} 800 ${cx + 280} 660C${cx + 296} 570 ${cx + 190} 540 ${cx + 170} 620`, 15) + wood(`M${cx - 206} 520C${cx - 310} 470 ${cx - 320} 330 ${cx - 220} 270C${cx - 140} 226 ${cx - 90} 300 ${cx - 150} 340`, 15) + wood(`M${cx + 226} 300C${cx + 250} 160 ${cx + 120} 90 ${cx - 30} 120`, 12);
  const spots = [[cx - 300, 430], [cx - 250, 250], [cx - 130, 230], [cx - 60, 130], [cx + 90, 110], [cx + 240, 190], [cx + 270, 330], [cx + 300, 580], [cx + 280, 740], [cx + 150, 830], [cx - 90, 720], [cx - 250, 620], [cx - 40, 900], [cx + 60, 980]];
  for (const [x, y] of spots) { const list = [], light = []; for (let i = 0; i < 9; i++) (i % 3 ? list : light).push(leafAt(LEAF.lance, x + (rnd() - 0.5) * 70, y + (rnd() - 0.5) * 60, rnd() * 360, 1.5 + rnd() * 0.6)); s += mass(list, '#4d6149', 2) + mass(light, '#7f8450', 1.6); }
  for (const [x, y, r, t] of [[cx - 268, 330, 44, 'wine'], [cx - 150, 312, 34, 'bone'], [cx + 66, 262, 46, 'wine'], [cx - 30, 118, 38, 'bone'], [cx + 176, 606, 44, 'wine'], [cx + 290, 470, 34, 'bone'], [cx - 236, 700, 34, 'rose'], [cx + 250, 130, 30, 'rose']]) s += g(x, y, 0, 1, star(rnd, r * 1.25, TONES[t]) + star(rnd, r * 0.62, [TONES[t][1], TONES[t][1], TONES[t][2]]));
  for (const [x, y] of [[cx + 110, 730], [cx - 320, 560], [cx + 330, 250], [cx - 110, 60]]) for (const [a, b] of [[0, 0], [20, 12], [-16, 18], [6, 30]]) s += circ(x + a, y + b, 11, '#a63a26', 2.2) + circ(x + a - 3, y + b - 4, 2.6, '#e6bda6', 0, 'none');
  s += g(cx - 4, 322, 0, 0.94, firebird(rnd));
  // the undergrowth
  for (const [x, h, r, t] of [[70, 460, 34, 'slate'], [150, 330, 30, 'bone'], [W - 70, 480, 34, 'bone'], [W - 150, 340, 30, 'mauve'], [300, 270, 26, 'mauve'], [W - 280, 260, 26, 'slate']]) s += g(x, H - 60, 0, 1, spur(rnd, h, r, TONES[t], ['#4d6149', '#7f8450']));
  for (const [x, L] of [[60, 230], [250, 170], [cx + 30, 140], [W - 210, 190], [W - 40, 230]]) s += fernery(rnd, x, H, L, ['#3f5648', '#64785a'], 6);
  for (const [x, r] of [[180, 120], [W - 120, 130], [cx - 70, 90]]) s += g(x, H + 10, 0, 1, burdock(rnd, r, ['#5d6b3f', '#8a8a50']));
  s += g(330, H - 22, -5, 1, toadstool(150, 82, '#a63a26')) + g(410, H - 12, 6, 1, toadstool(92, 52, '#c65b3e')) + g(262, H - 8, -8, 1, toadstool(70, 40, '#d79a3c')) + g(W - 300, H - 16, 4, 1, toadstool(118, 66, '#a63a26'));
  s += g(W - 230, H - 10, 0, 1, roses(rnd, 130, 30, TONES.bone, ['#4d6149', '#7f8450']));
  for (let i = 0; i < 34; i++) s += tuft(rnd, (i / 33) * W, H + 12, 52 + rnd() * 26, ['#17211f', '#25342c', '#3b4834'], 6);
  return finer(svg(W, H, `<rect width="100%" height="100%" fill="${GROUND}"/><g filter="url(#hand)">${s}</g>`), 0.86);
}

// Zigzag, as between the panels of "Vasilisa the Beautiful": corners 48, sides 96.
export function rail(ground, a, b) {
  const T = 48, M = 96, size = T * 2 + M;
  const side = `<rect width="${M}" height="${T}" fill="${ground}"/>` + [0, 32, 64].map((x) => `<path d="M${x} 42L${x + 16} 8L${x + 32} 42Z" fill="${a}"/><path d="M${x + 7} 42L${x + 16} 23L${x + 25} 42Z" fill="${b}"/>`).join('') + `<path d="M0 3H${M}M0 45H${M}" stroke="${INK}" stroke-width="6"/>`;
  const corner = `<rect width="${T}" height="${T}" fill="${b}"/><path d="M24 9L39 24L24 39L9 24Z" fill="${a}"/><rect x="3" y="3" width="42" height="42" fill="none" stroke="${INK}" stroke-width="6"/>`;
  const at = (x, y, r, body) => `<g transform="translate(${x} ${y}) rotate(${r})">${body}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` + at(T, 0, 0, side) + at(size, T, 90, side) + at(T + M, size, 180, side) + at(0, T + M, 270, side)
    + [[0, 0], [T + M, 0], [0, T + M], [T + M, T + M]].map(([x, y]) => at(x, y, 0, corner)).join('') + '</svg>';
}

// Forged strap hinge, its foot on the left.
export const hinge = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -8 300 106"><g fill="#19181b" stroke="#4b4a4e" stroke-width="2" stroke-linejoin="round"><path d="M0 26H20V34H176C196 34 204 14 190 6C178 0 168 10 174 18C154 14 156 -8 184 -4C214 0 222 30 226 36C246 34 262 28 296 45C262 62 246 56 226 54C222 60 214 90 184 94C156 98 154 76 174 72C168 80 178 90 190 84C204 76 196 56 176 56H20V64H0Z"/></g><g fill="#6d6b70"><circle cx="44" cy="45" r="5"/><circle cx="96" cy="45" r="5"/><circle cx="148" cy="45" r="5"/><circle cx="222" cy="45" r="5"/></g></svg>`;

// The plain plate the key hangs on, cut like a carved window surround. Each
// door carries one half of it.
export function plate() {
  const shape = (k) => { const X = (x) => Math.round((150 + (x - 150) * (1 - k / 150)) * 10) / 10, Y = (y) => Math.round((250 + (y - 250) * (1 - k / 250)) * 10) / 10, half = (f) => [[[146, 46], [116, 58], [88, 66]], [[40, 80], [12, 112], [12, 164]], [[12, 200], [30, 212], [30, 250]], [[30, 288], [12, 300], [12, 336]], [[12, 388], [40, 420], [88, 434]], [[116, 442], [146, 454], [150, 494]]].map((c) => 'C' + c.map(([x, y]) => `${X(f ? 300 - x : x)} ${Y(f ? 500 - y : y)}`).join(' ')).join(''); return `M${X(150)} ${Y(6)}${half(false)}${half(true)}Z`; };
  const dots = [[62, 110], [238, 110], [62, 390], [238, 390]].map(([x, y]) => `<path d="M${x} ${y - 9}L${x + 7} ${y}L${x} ${y + 9}L${x - 7} ${y}Z" fill="#d9b56c"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 500"><path d="${shape(0)}" fill="#a63a26" stroke="#1b181b" stroke-width="4"/><path d="${shape(9)}" fill="#e0b060" stroke="#1b181b" stroke-width="2"/><path d="${shape(14)}" fill="#141e22" stroke="#1b181b" stroke-width="2"/>${dots}</svg>`;
}
