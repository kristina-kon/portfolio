// Small drawing kit: flat colour + ink contour, after the way Russian
// fairy-tale books were printed around 1900. Everything returns SVG strings.

export const INK = '#15132e';

export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const n = (v) => Math.round(v * 10) / 10;
export const pol = (r, a) => [n(Math.cos(a) * r), n(Math.sin(a) * r)];
export const g = (x, y, rot, s, body) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${Math.round(s * 1000) / 1000})">${body}</g>`;
export const path = (d, fill = 'none', sw = 2.2, stroke = INK, extra = '') =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
export const circ = (x, y, r, fill, sw = 2.2, stroke = INK) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;

const TAU = Math.PI * 2;

// Two-tone leaf lying along +x.
export function leaf(len, w, a, b, sw = 2) {
  const top = `M0 0C${n(len * 0.25)} ${n(-w)} ${n(len * 0.7)} ${n(-w * 0.9)} ${len} 0`;
  const outline = `${top}C${n(len * 0.7)} ${n(w * 0.75)} ${n(len * 0.25)} ${n(w * 0.8)} 0 0Z`;
  let veins = '';
  for (let t = 0.25; t < 0.8; t += 0.18) {
    veins += `M${n(len * t)} 0L${n(len * (t + 0.12))} ${n(-w * 0.45)}M${n(len * t)} 0L${n(len * (t + 0.12))} ${n(w * 0.36)}`;
  }
  return (
    path(outline, a, 0, 'none') +
    path(`${top}Q${n(len * 0.5)} ${n(w * 0.12)} 0 0Z`, b, 0, 'none') +
    path(`M0 0Q${n(len * 0.5)} ${n(w * 0.12)} ${len} 0${veins}`, 'none', sw * 0.55) +
    path(outline, 'none', sw)
  );
}

export function scallop(r, lobes, depth = 0.22, rot = 0) {
  let d = '';
  for (let i = 0; i <= lobes; i++) {
    const a = rot + (i / lobes) * TAU;
    const [x, y] = pol(r, a);
    if (!i) d += `M${x} ${y}`;
    else {
      const [cx1, cy1] = pol(r * (1 + depth * 1.5), a - (TAU / lobes) * 0.85);
      const [cx2, cy2] = pol(r * (1 + depth * 1.5), a - (TAU / lobes) * 0.15);
      d += `C${cx1} ${cy1} ${cx2} ${cy2} ${x} ${y}`;
    }
  }
  return d + 'Z';
}

const petal = (r0, r, w) =>
  `M${n(r0)} 0C${n(r * 0.45)} ${n(-w)} ${n(r * 0.95)} ${n(-w)} ${n(r)} 0C${n(r * 0.95)} ${n(w)} ${n(r * 0.45)} ${n(w)} ${n(r0)} 0Z`;

// ---- flower heads, centred on 0,0, "up" is -y -------------------------
export const flowers = {
  aster(r, [a, b, c]) {
    let s = '';
    const k = 15;
    for (let i = 0; i < k; i++) s += `<g transform="rotate(${n((i / k) * 360)})">${path(petal(r * 0.2, r, r * 0.17), a, 1.8)}</g>`;
    for (let i = 0; i < k; i++) s += `<g transform="rotate(${n(((i + 0.5) / k) * 360)})">${path(petal(r * 0.2, r * 0.68, r * 0.11), b, 1.4)}</g>`;
    s += circ(0, 0, r * 0.26, c);
    for (let i = 0; i < 7; i++) { const [x, y] = pol(r * 0.14, (i / 7) * TAU); s += `<circle cx="${x}" cy="${y}" r="${n(r * 0.03)}" fill="${INK}"/>`; }
    return s;
  },
  ranunculus(r, [a, b, c]) {
    const rings = [[1, 9, a], [0.82, 8, b], [0.65, 7, a], [0.48, 6, b], [0.32, 5, a], [0.17, 5, c]];
    return rings.map(([k, l, f], i) =>
      `<g transform="translate(${n(i * r * 0.015)} ${n(-i * r * 0.02)})">${path(scallop(r * k * 0.8, l, 0.2, i * 0.7), f, 2)}</g>`).join('');
  },
  rosette(r, [a, b, c]) {
    let s = '';
    for (let i = 0; i < 8; i++) {
      const [x, y] = pol(r * 0.66, (i / 8) * TAU);
      s += circ(x, y, r * 0.33, a) + circ(x, y, r * 0.15, b, 1.3);
    }
    return s + circ(0, 0, r * 0.42, c) + circ(0, 0, r * 0.2, b, 1.4);
  },
  // carnation seen from the side
  fan(r, [a, b, c]) {
    let s = '';
    const petals = [[-68, 0.92, b], [68, 0.92, b], [-46, 1, a], [46, 1, a], [-23, 1.08, b], [23, 1.08, b], [0, 1.15, a]];
    for (const [rot, k, f] of petals) {
      const R = r * k;
      const d = `M0 ${n(r * 0.35)}L${n(-R * 0.3)} ${n(-R * 0.62)}Q${n(-R * 0.34)} ${n(-R * 0.86)} ${n(-R * 0.17)} ${n(-R * 0.82)}Q${n(-R * 0.13)} ${n(-R)} 0 ${n(-R * 0.9)}Q${n(R * 0.13)} ${n(-R)} ${n(R * 0.17)} ${n(-R * 0.82)}Q${n(R * 0.34)} ${n(-R * 0.86)} ${n(R * 0.3)} ${n(-R * 0.62)}Z`;
      s += `<g transform="rotate(${rot} 0 ${n(r * 0.35)})">${path(d, f)}${path(`M0 ${n(-R * 0.1)}L0 ${n(-R * 0.6)}M${n(-R * 0.05)} ${n(-R * 0.1)}L${n(-R * 0.13)} ${n(-R * 0.5)}M${n(R * 0.05)} ${n(-R * 0.1)}L${n(R * 0.13)} ${n(-R * 0.5)}`, 'none', 1.2)}</g>`;
    }
    const cx = r * 0.24;
    return s + path(`M${n(-cx)} ${n(r * 0.12)}Q0 ${n(r * 0.3)} ${n(cx)} ${n(r * 0.12)}Q${n(cx * 1.1)} ${n(r * 0.62)} 0 ${n(r * 0.72)}Q${n(-cx * 1.1)} ${n(r * 0.62)} ${n(-cx)} ${n(r * 0.12)}Z`, c);
  },
  tulip(r, [a, b, c]) {
    const side = (m) => `M0 ${n(r * 0.6)}C${n(m * r * 0.95)} ${n(r * 0.5)} ${n(m * r * 0.8)} ${n(-r * 0.4)} ${n(m * r * 0.72)} ${n(-r)}C${n(m * r * 0.3)} ${n(-r * 0.7)} 0 ${n(-r * 0.2)} 0 ${n(r * 0.6)}Z`;
    const mid = `M0 ${n(r * 0.62)}C${n(-r * 0.62)} ${n(r * 0.3)} ${n(-r * 0.5)} ${n(-r * 0.6)} 0 ${n(-r * 1.12)}C${n(r * 0.5)} ${n(-r * 0.6)} ${n(r * 0.62)} ${n(r * 0.3)} 0 ${n(r * 0.62)}Z`;
    return path(`M0 ${n(r * 0.5)}L${n(-r * 0.3)} ${n(-r * 0.85)}L0 ${n(-r * 0.5)}L${n(r * 0.3)} ${n(-r * 0.85)}Z`, c) + path(side(-1), b) + path(side(1), b) + path(mid, a) +
      path(`M0 ${n(r * 0.4)}L0 ${n(-r * 0.7)}M${n(-r * 0.12)} ${n(r * 0.3)}Q${n(-r * 0.24)} ${n(-r * 0.2)} ${n(-r * 0.12)} ${n(-r * 0.55)}M${n(r * 0.12)} ${n(r * 0.3)}Q${n(r * 0.24)} ${n(-r * 0.2)} ${n(r * 0.12)} ${n(-r * 0.55)}`, 'none', 1.2);
  },
  // Bilibin-like thistle bud with a scaled cup
  thistle(r, [a, b, c]) {
    let s = '';
    for (let i = -4; i <= 4; i++) s += `<g transform="rotate(${i * 14} 0 ${n(r * 0.2)})">${path(`M0 0Q${n(-r * 0.14)} ${n(-r * 0.7)} 0 ${n(-r)}Q${n(r * 0.14)} ${n(-r * 0.7)} 0 0Z`, i % 2 ? a : b, 1.6)}</g>`;
    s += path(`M${n(-r * 0.52)} ${n(-r * 0.12)}Q0 ${n(-r * 0.32)} ${n(r * 0.52)} ${n(-r * 0.12)}C${n(r * 0.66)} ${n(r * 0.5)} ${n(r * 0.2)} ${n(r * 0.8)} 0 ${n(r * 0.84)}C${n(-r * 0.2)} ${n(r * 0.8)} ${n(-r * 0.66)} ${n(r * 0.5)} ${n(-r * 0.52)} ${n(-r * 0.12)}Z`, c);
    for (const [y, k] of [[0.1, 3], [0.34, 2], [0.56, 1]]) for (let i = 0; i < k; i++) {
      const x = (i - (k - 1) / 2) * r * 0.3;
      s += path(`M${n(x - r * 0.14)} ${n(y * r)}q${n(r * 0.14)} ${n(r * 0.26)} ${n(r * 0.28)} 0`, 'none', 1.4);
    }
    return s;
  },
  umbel(r, [a, b, c]) {
    let stems = '', s = '';
    const pts = [[-0.9, -0.25], [-0.55, -0.62], [0, -0.8], [0.55, -0.62], [0.9, -0.25], [-0.32, -0.2], [0.32, -0.2]];
    for (const [x, y] of pts) { stems += `M0 ${n(r * 0.8)}Q${n(x * r * 0.3)} ${n(r * 0.1)} ${n(x * r)} ${n(y * r)}`; }
    pts.forEach(([x, y], i) => {
      for (let k = 0; k < 5; k++) { const [px, py] = pol(r * 0.15, (k / 5) * TAU + i); s += circ(x * r + px, y * r + py, r * 0.11, k % 2 ? a : b, 1.3); }
      s += circ(x * r, y * r, r * 0.08, c, 1);
    });
    return path(stems, 'none', 2) + s;
  },
  bells(r, [a, b, c]) {
    let s = path(`M0 ${n(r * 0.9)}Q${n(-r * 0.2)} ${n(-r * 0.6)} ${n(r * 0.5)} ${n(-r)}`, 'none', 3);
    const bell = `M0 0C-16 2 -15 26 -23 40Q-14 36 -9 45Q0 36 9 45Q14 36 23 40C15 26 16 2 0 0Z`;
    for (const [x, y, rot, k] of [[0.5, -1, -30, 0.8], [0.12, -0.72, 38, 0.95], [-0.05, -0.2, -32, 1], [0.02, 0.1, 34, 1.05]])
      s += g(x * r, y * r, rot, (k * r) / 62, path(bell, a, 2.4) + path('M0 6L0 34M-7 10L-11 34M7 10L11 34', 'none', 1.3) + circ(0, 0, 5, c, 1.8));
    return s;
  },
};

// rowan cluster, hanging or upright
flowers.rowan = (r, [a, b]) => {
  let stems = '', s = '';
  for (let i = 0; i < 13; i++) {
    const t = (i * 2.4) % TAU, k = 0.25 + 0.75 * Math.sqrt((i + 1) / 13), x = Math.cos(t) * r * k * 0.8, y = Math.sin(t) * r * k * 0.55 - r * 0.2;
    stems += `M0 ${n(r * 0.8)}Q${n(x * 0.2)} ${n(r * 0.2)} ${n(x)} ${n(y)}`;
    s += circ(x, y, r * 0.17, i % 4 ? a : b, 1.7) + `<path d="M${n(x - r * 0.07)} ${n(y - r * 0.05)}q${n(r * 0.04)} ${n(-r * 0.07)} ${n(r * 0.1)} ${n(-r * 0.05)}" stroke="#e2b184" stroke-width="1.6" fill="none"/>`;
  }
  for (const [x, y] of [[-0.2, -0.3], [0.2, -0.28], [0, -0.06]]) s += circ(x * r, y * r, r * 0.18, a, 1.7);
  return path(stems, 'none', 1.8) + s;
};

// fern frond lying along +x, curling at the tip
export function fern(L, a, b) {
  let s = '';
  const at = (t) => [L * t, -L * 0.22 * t * t];
  for (let t = 0.96; t > 0.08; t -= 0.062) {
    const [x, y] = at(t), k = L * 0.3 * Math.sin(Math.min(1, (1 - t) * 1.5 + 0.12) * 1.5), rot = -25 * t;
    for (const m of [1, -1]) s += `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot + m * 58)})">${path(`M0 0Q${n(k * 0.5)} ${n(-k * 0.16)} ${n(k)} 0Q${n(k * 0.5)} ${n(k * 0.16)} 0 0Z`, m > 0 ? a : b, 1.3)}</g>`;
  }
  const [ex, ey] = at(1);
  return s + path(`M0 0Q${n(L * 0.5)} 0 ${n(ex)} ${n(ey)}`, 'none', 3) + path(`M0 0Q${n(L * 0.5)} 0 ${n(ex)} ${n(ey)}`, 'none', 1.4, b);
}

// ---- Wooden architecture ----------------------------------------------
const onion = (x, y, w, fill, line) =>
  path(`M${n(x - w * 0.42)} ${n(y + w * 0.9)}V${n(y)}H${n(x + w * 0.42)}V${n(y + w * 0.9)}Z`, '#4a3b34', 1.8) +
  path(`M${n(x - w * 0.5)} ${n(y)}C${n(x - w * 1.15)} ${n(y - w * 0.62)} ${n(x - w * 0.42)} ${n(y - w * 1.05)} ${n(x)} ${n(y - w * 1.85)}C${n(x + w * 0.42)} ${n(y - w * 1.05)} ${n(x + w * 1.15)} ${n(y - w * 0.62)} ${n(x + w * 0.5)} ${n(y)}Z`, fill, 2) +
  path(`M${n(x - w * 0.6)} ${n(y - w * 0.4)}q${n(w * 0.6)} ${n(w * 0.3)} ${n(w * 1.2)} 0M${n(x - w * 0.42)} ${n(y - w * 0.8)}q${n(w * 0.42)} ${n(w * 0.22)} ${n(w * 0.84)} 0`, 'none', 1.2, line) +
  path(`M${n(x)} ${n(y - w * 1.85)}V${n(y - w * 2.75)}M${n(x - w * 0.24)} ${n(y - w * 2.42)}H${n(x + w * 0.24)}M${n(x - w * 0.15)} ${n(y - w * 2.12)}L${n(x + w * 0.15)} ${n(y - w * 2.02)}`, 'none', 2.2, INK);

const logs = (x, y, w, h, fill) => {
  let d = '';
  for (let yy = y - h + 9; yy < y; yy += 9) d += `M${n(x - w / 2)} ${n(yy)}H${n(x + w / 2)}`;
  return `<rect x="${n(x - w / 2)}" y="${n(y - h)}" width="${n(w)}" height="${n(h)}" fill="${fill}" stroke="${INK}" stroke-width="2.4"/>` + path(d, 'none', 1.2);
};
const tent = (x, y, w, h, fill) => {
  let d = '';
  for (let t = 0.16; t < 1; t += 0.12) for (let q = -t; q < t - 0.02; q += 0.16) d += `M${n(x + q * w / 2)} ${n(y - h + h * t)}q${n(w * 0.04)} 8 ${n(w * 0.08)} 0`;
  return path(`M${n(x)} ${n(y - h)}L${n(x + w / 2)} ${n(y)}H${n(x - w / 2)}Z`, fill, 2.4) + path(d, 'none', 1);
};
const lit = (x, y, w, h) =>
  `<rect x="${n(x - w / 2 - 4)}" y="${n(y - h - 4)}" width="${n(w + 8)}" height="${n(h + 8)}" fill="#8a7a62" stroke="${INK}" stroke-width="1.6"/>` +
  path(`M${n(x - w / 2 - 5)} ${n(y - h - 4)}L${n(x)} ${n(y - h - 15)}L${n(x + w / 2 + 5)} ${n(y - h - 4)}Z`, '#8a7a62', 1.6) +
  `<rect x="${n(x - w / 2)}" y="${n(y - h)}" width="${n(w)}" height="${n(h)}" fill="#e9a94e" stroke="${INK}" stroke-width="1.6"/>` + path(`M${n(x)} ${n(y)}V${n(y - h)}M${n(x - w / 2)} ${n(y - h * 0.55)}H${n(x + w / 2)}`, 'none', 1.4);

export function church(x, y, s) {
  const wood = '#4d3c33', wood2 = '#5b473a', roof = '#38332f', dome = '#57636a', gold = '#a97d33';
  let b = '';
  // side chapels, stepped gables, then the tent tower
  for (const m of [-1, 1]) {
    b += logs(m * 118, 0, 92, 78, wood) + path(`M${m * 118 - 56} -78Q${m * 118 - 40} -118 ${m * 118} -142Q${m * 118 + 40} -118 ${m * 118 + 56} -78Z`, roof, 2.4) + onion(m * 118, -152, 26, dome, '#8b979a') + lit(m * 118, -20, 16, 26);
  }
  b += logs(0, 0, 150, 128, wood2) + path('M-88 -128Q-62 -176 0 -206Q62 -176 88 -128Z', roof, 2.6);
  for (const m of [-1, 1]) b += onion(m * 56, -186, 21, dome, '#8b979a');
  b += logs(0, -188, 76, 62, wood) + tent(0, -246, 104, 170, roof) + onion(0, -424, 30, gold, '#d9b56b') + lit(0, -30, 24, 40) + lit(-46, -44, 14, 24) + lit(46, -44, 14, 24) + lit(0, -206, 13, 22);
  return g(x, y, 0, s, b);
}

export function izba(x, y, s) {
  const b = logs(0, 0, 120, 62, '#46372f') + path('M-78 -56L0 -124L78 -56L70 -52L0 -110L-70 -52Z', '#6b5a48', 2.2) + path('M-62 -60L0 -110L62 -60Z', '#38302b', 2) +
    path('M0 -124V-142M-8 -136L0 -146L8 -136', 'none', 3) + lit(-32, -16, 18, 24) + lit(6, -16, 18, 24) + lit(40, -16, 14, 24);
  return g(x, y, 0, s, b);
}

export function plant({ x, y, h, lean = 0, type, r, tones, green, rnd, sw = 6, leafy = 1 }) {
  const hx = x + lean, hy = y - h;
  const cx = x + lean * 0.15 + (rnd() - 0.5) * h * 0.12, cy = y - h * 0.55;
  const at = (t) => [(1 - t) ** 2 * x + 2 * (1 - t) * t * cx + t * t * hx, (1 - t) ** 2 * y + 2 * (1 - t) * t * cy + t * t * hy];
  const d = `M${n(x)} ${n(y)}Q${n(cx)} ${n(cy)} ${n(hx)} ${n(hy)}`;
  let s = path(d, 'none', sw + 4) + path(d, 'none', sw, green[0]);
  let side = rnd() > 0.5 ? 1 : -1;
  const step = 0.13 / leafy;
  for (let t = 0.08; t < 0.82; t += step) {
    const [lx, ly] = at(t);
    const L = r * (1.5 - t * 0.7) * (0.85 + rnd() * 0.4);
    const ang = side > 0 ? -28 - rnd() * 28 : -152 + rnd() * 28;
    s += g(lx, ly, ang, 1, side > 0 ? leaf(L, L * 0.24, green[0], green[1]) : `<g transform="scale(1 -1)">${leaf(L, L * 0.24, green[0], green[1])}</g>`);
    side *= -1;
  }
  const rot = Math.atan2(hx - cx, cy - hy) * 57.3;
  return s + g(hx, hy, rot, 1, flowers[type](r, tones));
}

// Long tapering bands, unioned: ink first, fill on top.
export function cloud(x, y, w, rnd, fill, line) {
  const bands = [];
  const k = 6;
  for (let i = 0; i < k; i++) {
    const bw = w * (0.35 + 0.75 * Math.sin(((i + 0.7) / k) * Math.PI)) * (0.8 + rnd() * 0.35);
    bands.push([x + (rnd() - 0.5) * w * 0.4 - bw / 2, y + i * w * 0.036, bw, w * (0.03 + rnd() * 0.022)]);
  }
  const lens = ([bx, by, bw, bh]) => {
    const p = bw * 0.3;
    return `M${n(bx)} ${n(by + bh * 0.2)}C${n(bx + p * 0.6)} ${n(by - bh * 0.1)} ${n(bx + p * 0.7)} ${n(by - bh)} ${n(bx + bw * 0.45)} ${n(by - bh)}S${n(bx + bw - p * 0.6)} ${n(by + bh * 0.1)} ${n(bx + bw)} ${n(by - bh * 0.1)}C${n(bx + bw - p * 0.5)} ${n(by + bh * 0.7)} ${n(bx + bw * 0.7)} ${n(by + bh)} ${n(bx + bw * 0.5)} ${n(by + bh)}S${n(bx + p * 0.5)} ${n(by + bh * 0.5)} ${n(bx)} ${n(by + bh * 0.2)}Z`;
  };
  return bands.map((b) => path(lens(b), INK, 5)).join('') + bands.map((b) => path(lens(b), fill, 0, 'none')).join('') +
    bands.map((b) => path(`M${n(b[0] + b[2] * 0.2)} ${n(b[1] + b[3] * 0.4)}Q${n(b[0] + b[2] * 0.45)} ${n(b[1] + b[3] * 0.9)} ${n(b[0] + b[2] * 0.8)} ${n(b[1] + b[3] * 0.3)}`, 'none', 2, line)).join('');
}

export function fir(x, y, h, fill) {
  let r = '';
  const k = 7;
  for (let i = 0; i < k; i++) {
    const yy = y - h + (h * 0.9 * (i + 1)) / k, w = h * 0.045 * (i + 1.4);
    r += `L${n(x + w)} ${n(yy)}L${n(x + w * 0.45)} ${n(yy - h * 0.02)}`;
  }
  // left side has to run bottom to top
  let left = '';
  for (let i = k - 1; i >= 0; i--) {
    const yy = y - h + (h * 0.9 * (i + 1)) / k, w = h * 0.045 * (i + 1.4);
    left += `L${n(x - w * 0.45)} ${n(yy - h * 0.02)}L${n(x - w)} ${n(yy)}`;
  }
  return path(`M${n(x)} ${n(y - h)}${r}L${n(x)} ${n(y)}${left}Z`, fill, 2);
}

export function firebird() {
  const gold = '#c48a35', red = '#97301f', pink = '#b0694b', blue = '#33425c', cream = '#d9c193';
  let s = '';
  const tail = [];
  for (let i = 0; i < 11; i++) tail.push(i);
  tail.sort((a, b) => Math.abs(b - 5) - Math.abs(a - 5));
  for (const i of tail) {
    const a = -22 + i * 11.5, L = 330 + Math.sin((i / 10) * Math.PI) * 110;
    const bend = 60 + i * 5;
    const tone = [red, gold, pink][i % 3], tone2 = [gold, red, blue][i % 3];
    const f = `M0 0C${n(L * 0.35)} -26 ${n(L * 0.7)} ${n(bend * 0.1 - 22)} ${n(L)} ${n(bend)}C${n(L * 0.68)} ${n(bend * 0.45 + 22)} ${n(L * 0.3)} 16 0 0Z`;
    let barbs = '';
    for (let t = 0.2; t < 0.86; t += 0.08) { const bx = L * t, by = bend * t * t * 0.95; barbs += `M${n(bx)} ${n(by)}l16 -11M${n(bx)} ${n(by)}l14 13`; }
    const eye = `M-30 0C-22 -34 26 -36 46 0C26 36 -22 34 -30 0Z`;
    s += g(64, 8, a, 1, path(f, tone, 2.4) + path(`M0 0Q${n(L * 0.6)} ${n(bend * 0.1)} ${n(L)} ${n(bend)}${barbs}`, 'none', 1.4) +
      g(L, bend, 24, 1, path(eye, tone2, 2.4) + circ(2, 0, 19, cream, 1.8) + circ(4, 0, 11, blue, 1.8) + circ(6, 0, 4.5, gold, 1.4)));
  }
  // legs
  s += path('M-18 38L-22 76M-22 76l-14 5M-22 76l2 9M-22 76l13 4M14 38L12 76M12 76l-14 5M12 76l2 9M12 76l13 4', 'none', 5) ;
  // body
  s += path('M-116 -104C-116 -140 -70 -142 -68 -104C-66 -72 -28 -66 14 -50C50 -36 78 -14 86 12C52 48 -40 60 -78 14C-104 -18 -92 -62 -106 -84Z', red, 3);
  let scales = '';
  for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) { const x = -88 + c * 15 + r * 9, y = -50 + r * 15; if (x < -20 + r * 6 && y > -60) scales += `M${x} ${y}q7 10 14 0`; }
  s += path(scales, 'none', 1.4);
  s += path('M-104 -82C-96 -70 -82 -66 -70 -74', 'none', 2) + circ(-98, -66, 4, gold, 1.4) + circ(-86, -62, 4, gold, 1.4) + circ(-75, -65, 4, gold, 1.4);
  // wing: three rows of feathers
  const row = (k, x0, y0, len, w, f, a0, da) => { let o = ''; for (let i = k - 1; i >= 0; i--) o += g(x0 + i * 5, y0 + i * 5, a0 + i * da, 1, path(`M0 ${-w}C${n(len * 0.6)} ${-w * 1.2} ${len} ${-w * 0.5} ${len + 8} 0C${len} ${w * 0.6} ${n(len * 0.6)} ${w} 0 ${w}Z`, f[i % f.length], 2) + path(`M10 0H${n(len * 0.8)}`, 'none', 1.2)); return o; };
  s += row(7, -46, -34, 150, 11, [blue, '#52637c'], -26, 9) + row(6, -48, -34, 98, 11, [gold, '#dcae62'], -22, 10) + row(5, -50, -34, 56, 10, [pink, cream], -16, 12);
  s += path('M-66 -44C-52 -62 -28 -54 -24 -36C-22 -14 -40 4 -54 0C-68 -8 -74 -30 -66 -44Z', red, 2.4) + circ(-46, -28, 10, gold, 1.8);
  // head
  for (const [a, l, f] of [[-62, 46, gold], [-86, 54, blue], [-110, 46, gold]])
    s += g(-92, -126, a, 1, path(`M0 0H${l - 10}`, 'none', 2.4) + path(`M${l - 14} 0q12 -11 24 0q-12 11 -24 0Z`, f, 2));
  s += path('M-114 -112L-146 -98L-112 -94Z', gold, 2.4) + path('M-140 -100L-112 -102', 'none', 1.4) + path('M-108 -110Q-98 -119 -86 -109Q-97 -104 -108 -110Z', cream, 1.6) + `<circle cx="-98" cy="-110.500" r="3.4" fill="${INK}"/>`;
  return s;
}
