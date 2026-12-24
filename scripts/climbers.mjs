import { INK, rng, g, path } from './lib.mjs';
import { vine, ivyLeaf } from './statues.mjs';
import { svg, finer, TONES } from './garden.mjs';

// Climbers for the edges of the home page: pale, and drawn so that the end of
// the tile meets its beginning. H is the tile height.
export const TILE = { w: 240, h: 1500 };
export function pale(seed, far = false) {
  const { w: W, h: H } = TILE, r0 = rng(seed), k = 10;
  const run = (x0, amp) => { const p = Array.from({ length: k }, (_, i) => [x0 + Math.sin(i * 2.1 + seed) * amp + (r0() - 0.5) * 24, (i * H) / k]); return [...p, [p[0][0], H], [p[1][0], H + H / k]]; };
  const bloom = [[['#eadfde', '#f5efee', '#dccdcb'], ['#f1ece0', '#f9f6ef', '#e2d9c6']], 19, 13];
  const greens = [['#d9e2d3', '#e8eee3'], ['#d2ddd0', '#e2eadf'], ['#dfe3d0', '#ecefe1']];
  const lines = far ? [run(120, 60)] : [run(52, 34), run(96, 52)];
  let s = '';
  for (const o of [-H, 0, H]) lines.forEach((pts, i) => { s += g(0, o, 0, 1, vine(pts, rng(seed + i), { size: far ? 17 : 23, gap: far ? 24 : 25, greens, bloom: far ? undefined : bloom, w: 4 })); });
  return finer(svg(W, H, s)).replaceAll(INK, '#9dab98').replaceAll('#3a2d2e', '#cbd5c5');
}

// Ivy and roses from the garden: they spill over its wall and climb the posts
// of the frame on the About page. The post stands at x = 150.
export function post() {
  const rnd = rng(17), W = 300, H = 900;
  const greens = [['#24392d', '#3a5440'], ['#2c4433', '#466049'], ['#1f332a', '#33493a'], ['#3b4c34', '#566845']];
  const roses = [TONES.wine, TONES.bone, TONES.bone, TONES.rose];
  const wind = (from, to, amp, step, ph) => { const p = []; for (let y = from, i = 0; y >= to; y -= step, i++) p.push([150 + (i % 2 ? 1 : -1) * ph * amp * (0.5 + 0.5 * ((y - to) / (from - to))), y]); return p; };
  let s = vine(wind(760, 40, 30, 74, 1), rnd, { size: 13, gap: 15, greens, w: 3.4 });
  s += vine(wind(780, 250, 38, 66, -1), rnd, { size: 16, gap: 11, greens, w: 4, bloom: [roses, 15, 7] });
  const leaves = [];
  for (let i = 0; i < 420; i++) { const x = 150 + (rnd() - rnd()) * 138, e = 1 - Math.abs(x / 150 - 1), deep = 60 + (Math.sin(x * 0.09) * 0.5 + 0.5) * 110 * Math.sqrt(e); leaves.push([x, 725 - e * 130 * rnd() + rnd() ** 1.3 * deep, e]); }
  for (const [x, y, e] of leaves.sort((a, b) => b[1] - a[1])) s += g(x, y, 180 + (rnd() - 0.5) * 100, 0.6 + e * 0.5, ivyLeaf(17, ...greens[Math.floor(rnd() * 4)]));
  s += vine([[30, 720], [90, 690], [150, 640], [210, 690], [270, 722]], rnd, { size: 15, gap: 14, greens, w: 3, bloom: [roses, 19, 3] });
  return finer(svg(W, H, s), 0.7);
}
export const keyhole = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 42" width="28" height="42">${path('M14 1.500C22 1.500 26.500 9 26.500 20S22 40.500 14 40.500S1.500 32 1.500 20S6 1.500 14 1.500Z', '#e9dfc4', 2)}<path d="M14 9.500a6 6 0 0 1 3.400 10.900L20 32H8l2.600-11.600A6 6 0 0 1 14 9.500Z" fill="${INK}"/></svg>`;
