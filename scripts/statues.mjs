import fs from 'node:fs';
import { INK, rng, n, path, circ, g, leaf, flowers } from './lib.mjs';

// Everything that stands in the garden. Each function draws around its own
// foot: 0,0 is the middle of the base, up is -y.
const ST = { hi: '#e4d9be', a: '#c6bca5', b: '#a0978a', c: '#76706a', d: '#4d4a4b' };
// Shadowed stone is hatched, the way an engraver would do it.
const flat = (d, f) => path(d, f, 0, 'none') + (f === ST.b ? path(d, 'url(#hatch)', 0, 'none') : '');
const ink = (d, w = 2, c = INK) => path(d, 'none', w, c);
const box = (x, y, w, h, f, sw = 2.6) => path(`M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`, f, sw);

// ---- Climbing plants ---------------------------------------------------
export const ivyLeaf = (s, a, b) => path(`M0 0C${-s * 0.5} ${-s * 0.1} ${-s * 0.75} ${-s * 0.5} ${-s * 0.55} ${-s * 0.75}C${-s * 0.35} ${-s * 0.62} ${-s * 0.3} ${-s * 0.7} 0 ${-s * 1.2}C${s * 0.3} ${-s * 0.7} ${s * 0.35} ${-s * 0.62} ${s * 0.55} ${-s * 0.75}C${s * 0.75} ${-s * 0.5} ${s * 0.5} ${-s * 0.1} 0 0Z`, a, 1.8) +
  flat(`M0 0C${s * 0.5} ${-s * 0.1} ${s * 0.75} ${-s * 0.5} ${s * 0.55} ${-s * 0.75}C${s * 0.35} ${-s * 0.62} ${s * 0.3} ${-s * 0.7} 0 ${-s * 1.2}Z`, b) + ink(`M0 0V${-s}M0 ${-s * 0.35}L${-s * 0.4} ${-s * 0.6}M0 ${-s * 0.35}L${s * 0.4} ${-s * 0.6}`, 1.1);

// pts: a loose line the stem follows. bloom: [tones, size, every nth leaf]
export function vine(pts, rnd, { size = 22, gap = 24, greens = [['#46553a', '#5f6d47'], ['#38493a', '#4f6148'], ['#5b5f39', '#79794c']], bloom, w = 5 } = {}) {
  let d = `M${pts[0]}`;
  for (let i = 1; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]]; d += `Q${a} ${i === pts.length - 2 ? b : [n((a[0] + b[0]) / 2), n((a[1] + b[1]) / 2)]}`; }
  if (pts.length === 2) d += `L${pts[1]}`;
  let back = '', front = '', k = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0);
    for (let t = 0; t < L; t += gap) {
      const x = x0 + ((x1 - x0) * t) / L + (rnd() - 0.5) * size, y = y0 + ((y1 - y0) * t) / L + (rnd() - 0.5) * size;
      const [a, b] = greens[Math.floor(rnd() * greens.length)];
      back += g(x, y, rnd() * 360, 0.75 + rnd() * 0.5, ivyLeaf(size, a, b));
      if (bloom && ++k % bloom[2] === 0) { const tones = bloom[0][Math.floor(rnd() * bloom[0].length)]; front += g(x + (rnd() - 0.5) * size * 1.6, y + (rnd() - 0.5) * size * 1.6, rnd() * 60 - 30, 1, flowers.rose(bloom[1] * (0.7 + rnd() * 0.5), tones)); }
    }
  }
  return ink(d, w + 4) + ink(d, w, '#5a4a40') + back + front;
}

// ---- Stone --------------------------------------------------------------
function plinth(w, h) {
  let s = box(-w * 0.62, -h * 0.16, w * 1.24, h * 0.16, ST.b) + box(-w * 0.5, -h * 0.86, w, h * 0.7, ST.a) + flat(`M${w * 0.18} ${-h * 0.85}H${w * 0.49}V${-h * 0.17}H${w * 0.24}Z`, ST.b) + box(-w * 0.6, -h, w * 1.2, h * 0.14, ST.hi);
  // folk tulip in a carved panel
  const k = Math.min(w * 0.8, h * 0.9) / 200, half = (m) => path(`M0 60C${m * 34} 58 ${m * 70} 40 ${m * 66} 4C${m * 62} -16 ${m * 34} -12 ${m * 38} 8C${m * 42} 20 ${m * 52} 12 ${m * 50} 6`, 'none', 5) + path(`M0 40C${m * 14} 14 ${m * 40} 26 ${m * 44} 44C${m * 28} 56 ${m * 10} 54 0 60Z`, ST.b, 2.4) + circ(m * 78, -34, 6, ST.hi, 2);
  s += box(-w * 0.4, -h * 0.77, w * 0.8, h * 0.52, 'none', 1.8) + g(0, -h * 0.5, 0, k, half(1) + half(-1) + ink('M0 62V-8', 5) + path('M0 0C-26 -8 -30 -36 -22 -56L-10 -42L0 -62L10 -42L22 -56C30 -36 26 -8 0 0Z', ST.hi, 3) + ink('M0 -8V-40', 2));
  return s + ink(`M${-w * 0.5} ${-h * 0.5}l${w * 0.07} 8l-6 14M${w * 0.5} ${-h * 0.3}l${-w * 0.06} -10l5 -16`, 1.6);
}

// Kristina, carved from her portrait by scripts/bust.mjs.
const HEAD = fs.readFileSync('scripts/bust.webp');
export let head = '';
export const loadHead = async (sharp) => { head = `data:image/png;base64,${(await sharp(HEAD).png().toBuffer()).toString('base64')}`; };

export function bust(rnd) {
  const w = 336, h = (w * 1195) / 990;
  let s = plinth(236, 300);
  s += path('M-74 -300C-52 -326 -42 -340 -44 -366H44C42 -340 52 -326 74 -300Z', ST.b, 2.8) + flat('M14 -300C18 -330 16 -344 14 -366H43C42 -340 52 -326 72 -301Z', ST.c) + box(-54, -376, 108, 13, ST.hi);
  s += `<image x="${-w / 2 - 12}" y="${n(-374 - h)}" width="${w}" height="${n(h)}" href="${head}"/>`;
  s += vine([[-150, 6], [-120, -90], [-134, -190], [-104, -300], [-138, -350]], rnd, { size: 20, gap: 20 });
  s += vine([[-104, -300], [-20, -286], [60, -304], [128, -270], [120, -180]], rnd, { size: 18, gap: 20 });
  return s + vine([[140, 4], [118, -80], [70, -130], [104, -190]], rnd, { size: 18, gap: 22, bloom: [[['#ece2c6', '#cfc3a4', '#c79a45']], 15, 4] });
}

export function wolf(rnd) {
  let s = plinth(270, 230);
  // the grey wolf, sitting, looking to the left over the garden
  const back = 'C-12 -536 4 -506 10 -474C44 -446 76 -398 92 -346C108 -304 110 -262 100 -232';
  const body = `M-112 -232C-120 -248 -104 -258 -86 -257C-78 -300 -76 -340 -80 -372C-96 -394 -102 -420 -96 -444C-98 -458 -104 -464 -112 -467C-128 -466 -148 -469 -158 -477C-165 -481 -168 -488 -165 -494C-171 -500 -168 -511 -156 -513C-138 -517 -124 -530 -114 -545C-108 -555 -100 -562 -90 -566L-86 -612C-72 -602 -60 -588 -55 -571L-38 -606C-28 -588 -26 -570 -30 -554${back}Z`;
  s += path('M78 -236C120 -224 176 -232 182 -262C186 -282 168 -290 152 -282C136 -274 120 -276 100 -270Z', ST.b, 3) + ink('M100 -246C126 -240 154 -244 168 -258M112 -258C130 -254 146 -260 156 -268M130 -238l14 -4M148 -236l12 -6', 1.6);
  s += path(body, ST.a, 3.4) + flat(`M-30 -554${back}H36C62 -286 52 -350 8 -398C-14 -430 -26 -476 -30 -554Z`, ST.b) + flat('M-80 -372C-96 -394 -102 -420 -96 -444C-98 -458 -104 -464 -112 -467C-90 -470 -70 -462 -58 -444C-66 -420 -66 -396 -60 -372C-56 -330 -60 -290 -66 -257H-86C-78 -300 -76 -340 -80 -372Z', ST.hi);
  s += path('M-4 -232C-18 -262 -4 -326 44 -336C92 -338 114 -276 100 -232Z', ST.b, 2.8) + flat('M44 -336C92 -338 114 -276 100 -232H60C84 -262 78 -314 44 -336Z', ST.c) + path('M-30 -232C-36 -246 -20 -254 -2 -252C20 -252 34 -246 34 -232Z', ST.a, 2.6);
  s += ink('M-66 -257C-58 -296 -54 -340 -58 -380M-40 -232C-44 -280 -38 -324 -22 -360M-101 -240q5 -9 12 -2M-86 -242q6 -8 12 2M-16 -238q5 -9 12 0M4 -238q5 -9 12 0', 2.4);
  // fur: short strokes that follow the body
  let fur = '';
  const comb = (x0, y0, x1, y1, count, a, L, spread) => { for (let i = 0; i < count; i++) { const t = rnd(), x = x0 + (x1 - x0) * t + (rnd() - 0.5) * spread, y = y0 + (y1 - y0) * t + (rnd() - 0.5) * spread * 0.6, q = ((a + (rnd() - 0.5) * 34) * Math.PI) / 180; fur += `M${n(x)} ${n(y)}q${n(Math.cos(q) * L * 0.5 + 2)} ${n(Math.sin(q) * L * 0.5)} ${n(Math.cos(q) * L)} ${n(Math.sin(q) * L)}`; } };
  comb(-80, -450, -70, -370, 34, 96, 19, 36); comb(-50, -520, 0, -440, 40, 62, 20, 46); comb(-10, -430, 70, -330, 46, 58, 20, 46); comb(-34, -400, 0, -320, 16, 84, 18, 30); comb(20, -300, 88, -250, 22, 70, 15, 34);
  s += ink(fur, 1.5) + path('M-92 -566L-86 -612C-72 -602 -60 -588 -55 -571L-70 -560Z', ST.b, 2.6) + flat('M-84 -570L-82 -598C-74 -590 -68 -582 -64 -570Z', ST.d) + path('M-52 -566L-38 -606C-28 -588 -26 -570 -30 -554Z', ST.c, 2.4);
  // muzzle, nose, jaw, a carved eye under a heavy brow
  s += flat('M-114 -545C-104 -540 -96 -526 -98 -510C-104 -498 -122 -494 -140 -495L-158 -477C-134 -466 -112 -467 -98 -458C-82 -470 -72 -500 -82 -530C-90 -546 -100 -556 -108 -552Z', ST.b);
  s += path('M-168 -497C-170 -508 -162 -513 -153 -513C-150 -506 -154 -498 -165 -495Z', ST.d, 2) + ink('M-162 -491C-146 -494 -132 -488 -118 -491C-108 -490 -100 -486 -94 -488M-146 -476l-6 -8M-134 -473l-3 -8', 2.2);
  s += path('M-110 -533Q-98 -541 -86 -531Q-96 -523 -110 -533Z', ST.hi, 2) + circ(-97, -533, 3.8, ST.d, 1.4) + ink('M-118 -540C-106 -549 -92 -546 -80 -534M-104 -522l14 4M-128 -520l6 5M-134 -512l5 5M-122 -510l5 5', 2.2) + ink('M-76 -540l12 16M-68 -528l10 18M-72 -512l10 16M-84 -496l8 14M-92 -484l6 13', 1.7);
  s += vine([[150, 4], [130, -70], [146, -150], [104, -226], [128, -300], [92, -372], [40, -420]], rnd, { size: 20, gap: 19 });
  s += vine([[-160, 4], [-140, -70], [-118, -150], [-138, -220], [-60, -242]], rnd, { size: 18, gap: 21, bloom: [[['#c98b78', '#dfae98', '#a63a26']], 14, 4] });
  return s;
}

function frog() {
  const G = '#4c5a43', L = '#7f8458', Y = '#d79a3c';
  let s = path('M-46 0C-70 -8 -66 -34 -44 -36C-52 -52 -34 -78 0 -78C34 -78 52 -52 44 -36C66 -34 70 -8 46 0Z', G, 2.6) + path('M-20 -4C-28 -30 -14 -46 0 -46C14 -46 28 -30 20 -4Z', L, 2);
  s += path('M-36 -78C-46 -104 -24 -116 0 -112C24 -116 46 -104 36 -78C20 -62 -20 -62 -36 -78Z', G, 2.6) + circ(-24, -110, 11, L) + circ(24, -110, 11, L) + ink('M-33 -110Q-24 -104 -15 -110M15 -110Q24 -104 33 -110', 3) + ink('M-28 -82Q0 -88 28 -82', 2.6);
  s += ink('M-44 -36C-30 -30 -26 -16 -30 0M44 -36C30 -30 26 -16 30 0M-52 0l-12 5M-44 0l-6 7M52 0l12 5M44 0l6 7', 2.4);
  return s + path('M-20 -120L-26 -150L-11 -136L0 -158L11 -136L26 -150L20 -120Z', Y, 2.4) + circ(0, -160, 3, Y, 1.6) + circ(-26, -152, 2.4, Y, 1.4) + circ(26, -152, 2.4, Y, 1.4);
}

export function fountain(rnd) {
  const W1 = '#7793a0', W2 = '#dfe3d6';
  const bowl = (y, w, h) => {
    let s = path(`M${-w} ${y}C${-w * 0.92} ${y + h * 0.9} ${-w * 0.4} ${y + h} ${-w * 0.16} ${y + h * 1.12}H${w * 0.16}C${w * 0.4} ${y + h} ${w * 0.92} ${y + h * 0.9} ${w} ${y}Z`, ST.a, 3.2) + flat(`M${w * 0.24} ${y + 4}H${w * 0.98}C${w * 0.9} ${y + h * 0.85} ${w * 0.4} ${y + h * 0.96} ${w * 0.16} ${y + h * 1.08}Z`, ST.b);
    let l = ''; for (let i = -4; i <= 4; i++) l += `M${n(i * w * 0.2)} ${y + 12}Q${n(i * w * 0.17)} ${n(y + h * 0.7)} ${n(i * w * 0.05)} ${n(y + h)}`;
    return s + ink(l, 2) + `<ellipse cx="0" cy="${y}" rx="${w * 1.04}" ry="${w * 0.13}" fill="${ST.hi}" stroke="${INK}" stroke-width="3"/><ellipse cx="0" cy="${y - 1}" rx="${w * 0.94}" ry="${w * 0.095}" fill="${W1}" stroke="${INK}" stroke-width="2"/>` + ink(`M${-w * 0.5} ${y - 3}h${w * 0.3}M${w * 0.1} ${y + 3}h${w * 0.4}`, 2, W2);
  };
  const fall = (x0, y0, x1, y1, k) => { let s = ''; for (let i = 0; i < k; i++) { const o = i * 9; s += ink(`M${x0 + o * Math.sign(x1)} ${y0 + 2}C${(x0 + x1) / 2 + o} ${y0 - 8} ${x1 + o * Math.sign(x1) * 0.6} ${(y0 + y1) / 2} ${x1 + o * Math.sign(x1) * 0.5} ${y1}`, i % 2 ? 2 : 3.4, i % 2 ? W1 : W2); } return s; };
  let s = '';
  // basin
  s += `<ellipse cx="0" cy="-62" rx="330" ry="62" fill="${ST.b}" stroke="${INK}" stroke-width="3.4"/><ellipse cx="0" cy="-68" rx="300" ry="48" fill="#4a6a7c" stroke="${INK}" stroke-width="2.4"/>`;
  for (const [x, y, w] of [[-190, -72, 90], [120, -52, 120], [-60, -44, 100], [200, -78, 60], [-120, -92, 80]]) s += ink(`M${x - w / 2} ${y}q${w / 4} -7 ${w / 2} 0t${w / 2} 0`, 2, W1);
  // foot, two bowls, the frog princess on top
  s += path('M-44 -56C-30 -90 -24 -130 -34 -168H34C24 -130 30 -90 44 -56Z', ST.a, 3) + flat('M8 -56C14 -90 10 -130 12 -166H32C24 -130 30 -90 42 -58Z', ST.b) + circ(0, -114, 25, ST.hi, 2.8);
  s += bowl(-238, 186, 66) + path('M-26 -238C-18 -270 -16 -300 -24 -330H24C16 -300 18 -270 26 -238Z', ST.a, 2.8) + bowl(-388, 104, 52) + g(0, -386, 0, 0.95, frog());
  s += fall(-92, -388, -124, -246, 3) + fall(92, -388, 124, -246, 3) + fall(-176, -238, -224, -74, 5) + fall(176, -238, 224, -74, 5);
  s += ink('M0 -454C-20 -470 -40 -440 -48 -392M0 -454C20 -470 40 -440 48 -392', 3, W2);
  for (const x of [-236, -214, 214, 236]) s += `<ellipse cx="${x}" cy="-70" rx="26" ry="7" fill="none" stroke="${W2}" stroke-width="2"/>`;
  // lilies
  for (const [x, y, k] of [[-120, -52, 1], [88, -44, 0.9], [-20, -36, 0.7]]) s += g(x, y, 0, k, path('M0 4C-30 8 -46 0 -44 -6C-30 -14 26 -14 44 -6C46 2 30 8 12 5L4 -4Z', '#3a5c4c', 2.2) + [-40, 40, -20, 20, 0].map((r) => `<g transform="translate(6 -6) rotate(${r})">${path('M0 0C-9 -10 -7 -24 0 -30C7 -24 9 -10 0 0Z', '#d9d2be', 1.8)}</g>`).join(''));
  // rim in front, carved
  s += path('M-330 -62C-330 -30 -190 0 0 0C190 0 330 -30 330 -62V-24C330 14 190 42 0 42C-190 42 -330 14 -330 -24Z', ST.a, 3.4) + flat('M110 -4C230 -12 328 -36 329 -60V-24C328 6 230 32 120 38Z', ST.b);
  let r = ''; for (let i = -7; i <= 7; i++) { const x = i * 42, y = 20 - (x * x) / 2900; r += `M${n(x - 16)} ${n(y + 8)}C${n(x - 16)} ${n(y - 16)} ${n(x + 16)} ${n(y - 16)} ${n(x + 16)} ${n(y + 8)}M${n(x)} ${n(y + 8)}v-12`; }
  s += ink(r, 2.2);
  s += vine([[330, 20], [300, -40], [262, -14], [220, 30], [180, 14]], rnd, { size: 18, gap: 20 }) + vine([[-350, 30], [-318, -30], [-270, 10], [-230, 34]], rnd, { size: 18, gap: 20, bloom: [[['#a63a26', '#c65b3e', '#7a2418']], 14, 4] });
  return s;
}

// ---- Things left on the ground ------------------------------------------
export function samovar() {
  const a = '#c08a3a', b = '#80542a', h = '#e6c47c', R = '#6b2620';
  let s = path('M-92 0C-88 -14 -60 -20 0 -20S88 -14 92 0C70 12 -70 12 -92 0Z', '#4a3b34', 2.6) + path('M-52 -14C-40 -34 -34 -40 -34 -54H34C34 -40 40 -34 52 -14Z', b, 2.6);
  s += path('M-34 -54C-86 -90 -92 -170 -62 -206H62C92 -170 86 -90 34 -54Z', a, 3) + flat('M20 -56C60 -96 64 -160 40 -204H62C90 -170 84 -92 34 -56Z', b) + ink('M-48 -190C-70 -150 -62 -106 -36 -76', 6, h);
  s += box(-70, -222, 140, 17, h) + path('M-52 -222C-46 -248 -28 -254 -26 -272H26C28 -254 46 -248 52 -222Z', a, 2.6) + box(-32, -284, 64, 13, h);
  s += path('M-34 -286H34C40 -330 22 -346 14 -352H-14C-22 -346 -40 -330 -34 -286Z', '#c4b592', 2.4) + path('M34 -302C62 -310 56 -336 78 -342L82 -332C66 -326 70 -296 36 -288Z', '#c4b592', 2.4) + path('M-36 -292C-66 -292 -66 -334 -34 -330', 'none', 5) + circ(0, -360, 7, R);
  for (const m of [-1, 1]) s += ink(`M${m * 78} -168C${m * 122} -176 ${m * 122} -124 ${m * 82} -124`, 9) + ink(`M${m * 78} -168C${m * 122} -176 ${m * 122} -124 ${m * 82} -124`, 4.5, h);
  s += box(-9, -92, 18, 20, h) + path('M-7 -76C-8 -52 -26 -56 -28 -42H-14C-8 -46 8 -50 8 -76Z', h, 2.2) + ink('M0 -92V-108M-13 -108H13', 4);
  s += ink('M-68 -182Q0 -170 68 -182M-72 -168Q0 -154 72 -168M-50 -80Q0 -70 50 -80', 2) + `<ellipse cx="0" cy="-128" rx="20" ry="24" fill="${b}" stroke="${INK}" stroke-width="2.2"/>` + ink('M0 -146V-110M-12 -134Q0 -122 12 -134M-10 -120Q0 -110 10 -120', 2, h);
  // glass of tea in its holder
  s += g(-126, 2, 0, 1, path('M-30 4C-20 12 20 12 30 4C20 -2 -20 -2 -30 4Z', '#c4b592', 2) + path('M-18 0L-21 -46H21L18 0Z', '#6b3b25', 2.4) + path('M-18 0L-20 -26H20L18 0Z', '#8d968f', 2) + ink('M20 -22C40 -24 38 -2 19 -4M-14 -14q7 -8 14 0t14 0', 2.4));
  return s;
}

// Her watercolour of melons, on an easel. `fruit` is simplified from the painting.
export function easel() {
  const wood = '#6b4a34', w2 = '#8a6446';
  const leg = (d) => ink(d, 13) + ink(d, 8, wood);
  let s = leg('M0 -430L46 0') + leg('M-14 -440L-108 6') + leg('M14 -440L112 6');
  s += `<g transform="rotate(-2)">` + box(-116, -392, 232, 292, '#e4d9bf', 3) + `<svg x="-106" y="-382" width="212" height="272" viewBox="0 0 800 1012" preserveAspectRatio="none">`;
  s += `<rect width="800" height="1012" fill="#8d6b84"/>` + flat('M0 0H800V330C640 380 560 300 420 330C250 370 120 260 0 300Z', '#b893a2') + flat('M0 480C160 520 120 700 240 800C340 900 480 980 420 1012H0Z', '#4f3a58') + flat('M520 820C640 780 760 860 800 800V1012H470Z', '#77738a');
  const O = '#c8752c', Y = '#d9a344', G = '#4c6b41', P = '#4d2b3a', K = 7;
  s += path('M200 80C330 0 560 60 600 250C540 330 300 280 200 80Z', P, K) + path('M232 66C360 10 560 90 596 236C470 220 300 170 232 66Z', O, K) + path('M330 90C400 60 520 130 560 200C470 190 380 160 330 90Z', '#eadfc6', 0, 'none');
  s += path('M210 204C80 230 60 460 260 500C330 500 360 470 366 436C280 420 240 320 246 230Z', Y, K) + path('M212 204C90 240 70 450 262 500', 'none', 16, G) + path('M226 290C230 350 270 400 330 412', 'none', 14, '#7a4526');
  s += circ(478, 614, 208, G, K) + circ(480, 612, 184, O, K) + flat('M480 440C620 440 690 560 640 690C600 740 560 720 560 640C590 560 560 500 480 500Z', '#eadfc6') + `<ellipse cx="478" cy="616" rx="96" ry="84" fill="#96532a" stroke="${INK}" stroke-width="5"/>` + path('M420 660C450 560 500 540 520 556C500 620 450 640 420 660Z', '#2f3850', 4);
  s += path('M90 710C200 650 420 780 404 920C380 1010 240 1000 160 900Z', P, K) + path('M110 706C220 690 360 800 350 970C260 920 150 830 110 706Z', O, K) + circ(180, 796, 22, P, 0) + circ(256, 790, 20, P, 0) + circ(290, 870, 34, P, 0) + circ(790, 730, 100, '#e4d9bf', K) + circ(766, 730, 50, '#b98a3c', 4) + path('M670 350C760 320 800 380 800 510C720 510 660 440 670 350Z', G, K) + `<rect width="800" height="1012" fill="#1a2030" opacity=".3"/></svg></g>`;
  s += box(-132, -104, 264, 16, w2, 3) + box(-9, -462, 18, 74, w2, 2.6);
  // palette and brushes at its foot
  s += g(-150, 14, -8, 1, path('M-56 4C-60 -18 -10 -30 34 -22C66 -14 62 12 30 14C14 14 20 4 4 6C-14 8 -10 20 -28 18C-44 16 -54 12 -56 4Z', w2, 2.6) + circ(-36, 0, 6, '#8f3022', 1.4) + circ(-18, -11, 6, '#d9a344', 1.4) + circ(4, -14, 6, '#4c6b41', 1.4) + circ(26, -12, 6, '#33425c', 1.4) + ink('M40 6L88 -24M34 12L92 0', 5) + ink('M40 6L84 -21M34 12L88 1', 2.4, '#c4b592'));
  return s;
}

export function book() {
  let s = path('M-128 8C-90 -10 -40 -8 0 12C40 -8 90 -10 128 8L120 24C80 8 40 12 0 30C-40 12 -80 8 -120 24Z', '#6f2219', 3);
  s += path('M0 8C-30 -26 -80 -36 -116 -26L-124 8C-84 -4 -34 -2 0 16Z', '#dccfae', 2.6) + path('M0 8C30 -26 80 -36 116 -26L124 8C84 -4 34 -2 0 16Z', '#c9ba95', 2.6) + ink('M0 8V16', 3);
  let l = ''; for (let i = 0; i < 4; i++) { const y = -22 + i * 8; l += `M${-58} ${y + 2}Q-34 ${y + 6} -14 ${y + 16}M34 ${y + 8}Q66 ${y - 2} 106 ${y}`; }
  s += ink(l, 1.8, '#5c5344') + path('M-102 -20L-72 -24L-74 -4L-106 -2Z', '#8f3022', 1.8) + ink('M-94 -12q8 -10 14 0M22 0C14 14 26 28 18 46', 2) + ink('M22 0C14 14 26 28 18 46', 5, '#8f3022');
  return s;
}

export function lantern() {
  return ink('M-24 -112C-30 -168 30 -168 24 -112', 3.6) + path('M-34 -106L-14 -134H14L34 -106Z', '#3a3d3c', 2.6) + box(-28, -106, 56, 86, '#e9a94e', 3) + path('M0 -34C-16 -44 -8 -64 0 -82C8 -64 16 -44 0 -34Z', '#f3dfa6', 2) + ink('M-10 -106V-20M10 -106V-20', 2) + path('M-38 -20H38L42 0H-42Z', '#3a3d3c', 2.6);
}

export const apple = (r, f = '#dd9c3a', s2 = '#a4602a') => circ(0, -r, r, f, 2.4) + flat(`M${r * 0.2} ${-r * 1.9}A${r} ${r} 0 0 1 ${r * 0.2} ${-r * 0.1}Q${r * 0.7} ${-r} ${r * 0.2} ${-r * 1.9}Z`, s2) + ink(`M0 ${-r * 1.85}q2 -10 9 -14`, 3) + g(6, -r * 2.1, -20, 1, leaf(r * 1.2, r * 0.35, '#2c4a38', '#456247', 1.6)) + ink(`M${-r * 0.55} ${-r * 1.3}q${r * 0.05} ${-r * 0.3} ${r * 0.3} ${-r * 0.4}`, 3, '#ecd9a4');

// Carved wooden arch for the roses, posts at +-w/2.
export function arch(w, h, rnd) {
  const wood = '#5f4d3e', w2 = '#a08350', x = w / 2;
  let s = '';
  for (const m of [-1, 1]) {
    s += box(m * x - 26, -h * 0.62, 52, h * 0.62, wood, 3) + box(m * x - 34, -h * 0.64, 68, 22, w2, 2.6) + box(m * x - 34, -30, 68, 30, w2, 2.6);
    for (let i = 0; i < 5; i++) { const y = -h * 0.56 + i * h * 0.105; s += path(`M${m * x} ${y}L${m * x + 14} ${y + 20}L${m * x} ${y + 40}L${m * x - 14} ${y + 20}Z`, i % 2 ? '#8f3022' : '#c79a45', 2); }
  }
  const R = x + 30, r = x - 26, top = -h * 0.64;
  s += path(`M${-R} ${top}C${-R} ${top - h * 0.5} ${R} ${top - h * 0.5} ${R} ${top}H${r}C${r} ${top - h * 0.4} ${-r} ${top - h * 0.4} ${-r} ${top}Z`, wood, 3.4);
  let teeth = '';
  for (let i = 1; i < 14; i++) { const t = i / 14, u = 1 - t, bx = -r * u ** 3 - 3 * r * u * u * t + 3 * r * u * t * t + r * t ** 3, by = top - 3 * (u * u * t + u * t * t) * h * 0.4; teeth += path(`M${n(bx - 20)} ${n(by - 2)}Q${n(bx)} ${n(by + 38)} ${n(bx + 20)} ${n(by - 2)}Z`, w2, 2) + circ(bx, by + 9, 3.4, '#a97a2c', 1.4); }
  s += teeth;
  const roses = [[['#a63a26', '#c65b3e', '#7a2418'], ['#ece2c6', '#d3c6a6', '#c9b68c'], ['#d49a84', '#e6bda6', '#a85a46']], 30, 4];
  const arc = (m, k) => Array.from({ length: k }, (_, i) => { const t = (i / (k - 1)) * 0.62, u = 1 - t; return [n(m * (R * u ** 3 + 3 * R * u * u * t - 3 * R * u * t * t - R * t ** 3)), n(top - 3 * (u * u * t + u * t * t) * h * 0.46)]; });
  s += vine([[-x - 20, 0], [-x + 16, -h * 0.16], [-x - 18, -h * 0.34], [-x + 12, -h * 0.5], ...arc(-1, 7)], rnd, { size: 27, gap: 21, bloom: roses, w: 8 });
  s += vine([[x + 20, 0], [x - 16, -h * 0.2], [x + 18, -h * 0.4], [x - 4, -h * 0.56], ...arc(1, 5)], rnd, { size: 27, gap: 21, bloom: roses, w: 8 });
  for (const [px, L] of [[-x + 70, 130], [x - 80, 110], [-90, 90]]) s += vine([[px, top - h * (px === -90 ? 0.31 : 0.24)], [px + 10, top - h * 0.2 + L * 0.4], [px - 6, top - h * 0.18 + L]], rnd, { size: 17, gap: 17, w: 3 });
  return s;
}
