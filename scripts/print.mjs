// Night light, paper grain and the pen: what every drawn picture here is printed with.
import { INK, rng } from './lib.mjs';

// Night light and paper grain, laid over the flat colour.
export async function print(sharp, svgText, W, H, light) {
  const shade = svg(W, H, `<defs><radialGradient id="r" cx=".46" cy=".46" r=".78"><stop offset=".3" stop-color="#fff"/><stop offset="1" stop-color="#6b6d84"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#r)"/>`);
  const glow = svg(W, H, `<defs>${light.map(([x, y, r, c, o], i) => `<radialGradient id="g${i}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}</defs>${light.map((_, i) => `<rect width="100%" height="100%" fill="url(#g${i})"/>`).join('')}`);
  const rnd = rng(5), px = Buffer.alloc(W * H * 4);
  for (let i = 0; i < px.length; i += 4) { const v = 128 + (rnd() + rnd() - 1) * 74; px[i] = px[i + 1] = px[i + 2] = v; px[i + 3] = 255; }
  const grain = await sharp(px, { raw: { width: W, height: H, channels: 4 } }).blur(0.6).png().toBuffer();
  // Watercolour never dries flat.
  const wash = svg(W, H, `<filter id="v" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".007" numOctaves="4" seed="8"/><feColorMatrix values=".62 0 0 0 .2  .62 0 0 0 .2  .62 0 0 0 .2  0 0 0 0 1"/></filter><rect width="100%" height="100%" filter="url(#v)"/>`);
  return sharp(await sharp(Buffer.from(svgText), { unlimited: true }).resize(W, H).modulate({ saturation: 0.86 }).png().toBuffer()).composite([
    { input: Buffer.from(svg(W, H, '<rect width="100%" height="100%" fill="#efe6cf"/>')), blend: 'multiply' }, { input: Buffer.from(shade), blend: 'multiply' }, { input: Buffer.from(glow), blend: 'screen' }, { input: Buffer.from(wash), blend: 'soft-light' }, { input: grain, blend: 'soft-light' }]);
}

// Thin ink: closer to an engraving than to a colouring book.
export const finer = (s, k = 0.56) => s.replace(/stroke-width="([\d.]+)"/g, (m, w) => (w > 4.2 ? m : `stroke-width="${Math.round(w * k * 100) / 100}"`));

const hatch = (id, gap, w) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0H${gap}" stroke="${INK}" stroke-width ="${w}" opacity=".55"/></pattern>`;
// Nothing drawn by hand is quite straight: every contour wanders a little.
const HAND = '<filter id="hand" filterUnits="userSpaceOnUse" x="0" y="0" width="2400" height="1500"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>';
const DEFS = `<defs>${HAND}${hatch('hatch', 6, 1.5)}${hatch('hatch-head', 17, 4)}</defs>`;
export const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${DEFS}${body}</svg>`;
