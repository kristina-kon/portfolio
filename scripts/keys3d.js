// The keys as solid, well-worn objects. Bundled into /js/keys3d.js by eleventy.config.js and
// loaded only when a [data-key3d] element comes near the screen; until then,
// and without WebGL, the flat drawing inside the element is what you see.
import {
  ACESFilmicToneMapping, BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, DirectionalLight, ExtrudeGeometry, Group,
  LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PMREMGenerator, Quaternion, Scene, SphereGeometry,
  TubeGeometry, Vector2, Vector3, WebGLRenderer, Path, Shape, Euler,
} from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2, still = matchMedia('(prefers-reduced-motion: reduce)');
const V = (x, y, z = 0) => new Vector3(x, y, z);

// ---- Parts -------------------------------------------------------------
const plain = (geo) => {
  const g = geo.index ? geo.toNonIndexed() : geo;
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  g.clearGroups?.();
  return g;
};
const join = (list) => mergeGeometries(list.map(plain));
const put = (geo, x, y, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => geo.applyMatrix4(new Matrix4().compose(V(x, y, z), new Quaternion().setFromEuler(new Euler(rx, ry, rz, 'ZYX')), V(s, s, s)));
const ball = (x, y, z, r, sy = 1) => new SphereGeometry(r, 20, 14).scale(1, sy, 1).translate(x, y, z);

// A tube whose thickness changes along the way: w(t) is its radius.
function vine(points, w, { closed = false, steps = 80, sides = 10 } = {}) {
  const curve = new CatmullRomCurve3(points, closed), geo = new TubeGeometry(curve, steps, 1, sides, closed), pos = geo.attributes.position, c = new Vector3(), p = new Vector3();
  for (let i = 0; i <= steps; i++) {
    curve.getPointAt(i / steps, c);
    for (let j = 0; j <= sides; j++) { const k = i * (sides + 1) + j; p.fromBufferAttribute(pos, k).sub(c).multiplyScalar(w(i / steps)).add(c); pos.setXYZ(k, p.x, p.y, p.z); }
  }
  return geo;
}
// A leaf as a goldsmith would raise it: folded along the rib, veins pressed in.
function leaf(L, W, { bend = 0.3, fold = 0.35, veins = 6, thick = 0.06 } = {}) {
  const U = 34, S = 26, at = [], index = [];
  for (let i = 0; i <= U; i++) {
    const u = i / U, w = W * Math.sin(Math.PI * u ** 0.72) ** 0.85 * (1 + 0.07 * Math.sin(u * veins * TAU)) + 0.004;
    for (let j = 0; j <= S; j++) {
      const a = (j / S) * TAU, v = Math.cos(a), top = Math.sin(a);
      const vein = Math.cos((u * veins - Math.abs(v) * 0.9) * TAU) * 0.05 * W * (1 - Math.abs(v)) ** 0.4;
      const rib = Math.exp(-((v * 6) ** 2)) * W * 0.16;
      at.push(v * w, u * L, bend * L * Math.sin(u * 2.5) * 0.4 + fold * Math.abs(v) * w + (top > 0 ? vein + rib : 0) + top * thick * (1 - 0.6 * Math.abs(v)));
    }
  }
  for (let i = 0; i < U; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; index.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}
// Turned on a lathe: [radius, height] pairs, smooth between sharp steps.
const turned = (profile, seg = 48) => toCreasedNormals(new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), seg).toNonIndexed(), 0.6);
const cut = (shape, depth, bevel, x = 0, y = 0) => toCreasedNormals(new ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel * 0.6, bevelSegments: 4, curveSegments: 14 }).translate(x, y, bevel - depth / 2), 0.3);
const poly = (list, holes = []) => { const s = new Shape(list.map(([x, y]) => new Vector2(x, y))); s.holes = holes.map((h) => new Path(h.map(([x, y]) => new Vector2(x, y)))); return s; };

// ---- The key to the garden ---------------------------------------------
// The K is the one of the site's own lettering, Yeseva One.
const K = 'M5 0L5-1.5L11-3L11-67L5-68.5L5-70L33.5-70L33.5-68.5L27.5-67L27.5-35.6L52-65.5L44.5-68.5L44.5-70L63.5-70L63.5-68.5L55.5-65.5L38-44L65-3L70-1.5L70 0L56 0Q51.5 0 48.4-2.3Q45.2-4.5 42.5-8.5L27.5-31.5L27.5-3L33.5-1.5L33.5 0Z';

function mainKey() {
  const gold = [], dark = [], green = [], red = [], R = 1.36;
  const on = (a, r = R) => [Math.cos(a) * r, Math.sin(a) * r];
  // two stems plaited round each other make the bow, a tendril binds them
  for (const [k, phase, r, amp, n] of [[0, 0, 0.066, 0.078, 9], [0, Math.PI, 0.066, 0.078, 9], [1, 1, 0.022, 0.15, 23]]) {
    const pts = [];
    for (let i = 0; i < 260; i++) { const a = (i / 260) * TAU, q = a * n + phase, [x, y] = on(a, R + Math.cos(q) * amp); pts.push(V(x, y, Math.sin(q) * amp)); }
    (k ? dark : gold).push(new TubeGeometry(new CatmullRomCurve3(pts, true), 420, r, 10, true));
  }
  // leaves, outside large and inside small, with berries between them
  for (const m of [1, -1]) for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + m * (0.42 + i * 0.4), L = 0.62 - i * 0.035, [x, y] = on(a, R + 0.05);
    green.push(put(leaf(L, L * 0.27, { bend: 0.5 }), x, y, 0.06, 0.18, 0, a - Math.PI / 2 + m * 0.82));
    const [x2, y2] = on(a + m * 0.2, R - 0.05);
    green.push(put(leaf(L * 0.6, L * 0.17, { bend: 0.5, veins: 4 }), x2, y2, 0.05, 0.2, 0, a + m * 0.2 + Math.PI / 2 - m * 0.95));
    const b = a + m * 0.17, tips = [[0.22, 0.0], [0.29, 0.07], [0.19, 0.11]];
    for (const [d, o] of tips) { const [p, q] = on(b + m * o, R + d), [s, t] = on(b, R + 0.03); dark.push(vine([V(s, t, 0.02), V((s + p) / 2 + 0.02, (t + q) / 2, 0.07), V(p, q, 0.06)], () => 0.014, { steps: 10, sides: 6 })); red.push(ball(p, q, 0.06, 0.05)); }
  }
  // the letter
  const letter = SVGLoader.createShapes(new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${K}"/></svg>`).paths[0]);
  const k = 0.0242, initial = join(letter.map((s) => cut(s, 11, 1.9)));
  initial.applyMatrix4(new Matrix4().makeScale(k, -k, k)).translate(-37 * k, -35 * k, 0);
  { const p = initial.attributes.position, q = initial.attributes.normal; for (let i = 0; i < p.count; i += 3) for (const at of [p, q]) { const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)]; at.setXYZ(i, at.getX(i + 1), at.getY(i + 1), at.getZ(i + 1)); at.setXYZ(i + 1, x, y, z); } }
  gold.push(initial);
  // a vine climbs the trunk of the letter and lets go of it at the top
  const climb = [];
  for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * TAU * 2.6 + 2; climb.push(V(-0.435 + Math.cos(a) * 0.255, -0.98 + t * 1.95, Math.sin(a) * 0.2)); }
  dark.push(vine(climb, (t) => 0.034 - t * 0.012, { steps: 160 }));
  for (const [t, m] of [[0.17, 1], [0.36, -1], [0.55, 1], [0.76, -1], [0.95, 1]]) { const p = climb[Math.round(t * 60)]; green.push(put(leaf(0.27, 0.085, { bend: 0.5, veins: 4, thick: 0.035 }), p.x, p.y, 0.17, 0.3, 0, m * -1.0)); }
  // scrolls tie the letter to the bow
  const scroll = (x, y, a, r, m) => { const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, q = a + m * t * 7.2, d = r * (1 - t * 0.82); pts.push(V(x + Math.cos(q) * d, y + Math.sin(q) * d, 0.03 * Math.sin(t * 9))); } gold.push(vine(pts, (t) => 0.042 - t * 0.016, { steps: 90 }), ball(pts[40].x, pts[40].y, pts[40].z, 0.062)); };
  scroll(-0.95, 0.34, Math.PI * 0.86, 0.3, -1); scroll(-0.95, -0.34, -Math.PI * 0.86, 0.3, 1);
  scroll(0.93, 0.13, 0.15, 0.32, 1); scroll(0.12, 1.02, Math.PI * 0.5, 0.26, -1); scroll(0.1, -1.0, -Math.PI * 0.5, 0.27, 1);
  // a rose at the top of the bow
  const fy = R + 0.2;
  for (const [n, r, w, tilt, z] of [[6, 0.42, 0.17, 0.5, 0], [5, 0.3, 0.14, 0.95, 0.05], [4, 0.19, 0.1, 1.25, 0.09]]) for (let i = 0; i < n; i++) { const g = leaf(r, w, { bend: 0.7, fold: 0.12, veins: 3, thick: 0.03 }).rotateX(tilt).rotateZ((i / n) * TAU + n); red.push(g.translate(0, fy, z)); }
  gold.push(ball(0, fy, 0.16, 0.07));
  // collar, turned, with two rows of beads
  gold.push(turned([[0, -1.24], [0.16, -1.26], [0.2, -1.36], [0.36, -1.42], [0.41, -1.47], [0.36, -1.53], [0.24, -1.56], [0.24, -1.63], [0.3, -1.66], [0.3, -1.71], [0.22, -1.76], [0.17, -1.9], [0.21, -1.98], [0.29, -2.05], [0.29, -2.12], [0.2, -2.18], [0.135, -2.26], [0.125, -3.1], [0.2, -3.14], [0.23, -3.2], [0.2, -3.26], [0.125, -3.3], [0.12, -4.06], [0.18, -4.1], [0.18, -4.17], [0.12, -4.2], [0.12, -5.06], [0.19, -5.1], [0.21, -5.18], [0.15, -5.27], [0.09, -5.3], [0.13, -5.4], [0.08, -5.5], [0, -5.54]]));
  for (const [y, r, n, s] of [[-1.595, 0.27, 18, 0.036], [-2.085, 0.3, 20, 0.032], [-3.2, 0.235, 14, 0.03]]) for (let i = 0; i < n; i++) dark.push(ball(Math.cos((i / n) * TAU) * r, y, Math.sin((i / n) * TAU) * r, s));
  // four leaves hold the collar
  for (let i = 0; i < 4; i++) gold.push(leaf(0.5, 0.15, { bend: -0.5, veins: 4, thick: 0.035 }).rotateX(Math.PI - 0.32).translate(0, -1.7, 0.2).rotateY((i / 4) * TAU + 0.4));
  // ivy goes round the shaft, two turns between the rings
  for (const [y0, y1, n] of [[-2.24, -3.1, 2.4], [-3.32, -4.04, 2]]) {
    const pts = []; for (let i = 0; i <= 50; i++) { const t = i / 50, a = t * TAU * n; pts.push(V(Math.cos(a) * 0.155, y0 + (y1 - y0) * t, Math.sin(a) * 0.155)); }
    dark.push(vine(pts, () => 0.027, { steps: 120, sides: 8 }));
    for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6, a = t * TAU * n; green.push(leaf(0.23, 0.08, { bend: 0.4, veins: 3, thick: 0.03 }).rotateX(0.75).rotateZ(i % 2 ? 0.7 : -0.7).translate(0, 0, 0.16).rotateY(Math.PI / 2 - a).translate(0, y0 + (y1 - y0) * t, 0)); }
  }
  // the bit, pierced with a small flower
  const hole = (x, y, r) => Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * TAU, q = r * (0.72 + 0.28 * Math.abs(Math.cos(a * 2))); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
  gold.push(cut(poly([[0.05, -4.3], [0.86, -4.3], [0.86, -4.52], [0.72, -4.52], [0.72, -4.6], [0.94, -4.6], [0.94, -4.78], [0.72, -4.78], [0.72, -4.86], [0.86, -4.86], [0.86, -5.0], [0.05, -5.0]], [hole(0.45, -4.65, 0.17), hole(0.2, -4.42, 0.055), hole(0.2, -4.88, 0.055)]), 0.17, 0.032));
  return [[join(gold), '#c08d3a', 0.35], [join(dark), '#7d5a2c', 0.35], [join(green), '#2f7d62', 1], [join(red), '#b8402c', 1]];
}

// ---- The four small keys, raised from their flat drawings ----------------
// Painted long ago: one colour on the head, another on the shaft.
const PAINT = { global: ['#2b62ad', '#d79a2b'], bridge: ['#1f8a6a', '#d9694a'], works: ['#c23a22', '#2c6d80'], hybrid: ['#7a4fb0', '#cf5f86'] };
function smallKey(name, svg) {
  const a = [], b = [];
  const { paths } = new SVGLoader().parse(svg);
  paths.forEach((path, i) => {
    const node = path.userData.node, st = path.userData.style;
    if (node.hasAttribute('data-turned')) return;
    const box = path.subPaths, bump = (i % 9) * 0.35;
    if (st.stroke && st.stroke !== 'none' && st.fill === 'none') {
      for (const s of box) { const pts = s.getPoints(16); if (pts.length === 2) pts.splice(1, 0, pts[0].clone().lerp(pts[1], 0.5)); b.push(new TubeGeometry(new CatmullRomCurve3(pts.map((p) => V(p.x, p.y))), Math.max(8, pts.length * 2), Math.max(2.1, st.strokeWidth * 0.62), 8)); }
      return;
    }
    if (node.nodeName === 'circle' || node.nodeName === 'ellipse') {
      const p = box[0].getPoints(12), xs = p.map((q) => q.x), ys = p.map((q) => q.y), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      a.push(new SphereGeometry(1, 20, 14).scale((x1 - x0) / 2, (y1 - y0) / 2, Math.min(9, (x1 - x0) / 2)).translate((x0 + x1) / 2, (y0 + y1) / 2, 0));
      return;
    }
    const bit = node.hasAttribute('data-bit');
    for (const s of SVGLoader.createShapes(path)) (bit ? b : a).push(cut(s, bit ? 9 : 11 + bump, bit ? 1.5 : 2.4, bit ? -4 : 0));
  });
  // drawings run downwards; turn them over
  const flip = (g) => { g.applyMatrix4(new Matrix4().makeScale(1, -1, 1)); const p = g.attributes.position, q = g.attributes.normal; for (let i = 0; i < p.count; i += 3) for (const at of [p, q]) { const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)]; at.setXYZ(i, at.getX(i + 1), at.getY(i + 1), at.getZ(i + 1)); at.setXYZ(i + 1, x, y, z); } return g.translate(-80, 0, 0); };
  const metal = [flip(join(a)), flip(join(b))];
  const lathe = turned([[0, -172], [8, -174], [9, -178], [15, -181], [17, -185], [14, -189], [10, -190], [18, -193], [20, -197], [17, -201], [10, -203], [13, -206], [12, -210], [7, -214], [6.5, -262], [10, -264], [11, -268], [10, -272], [6.5, -274], [6.5, -349], [10, -351], [10, -356], [6, -361], [0, -363]]);
  const k = 1 / 50, all = [[metal[0], PAINT[name][0], 1], [join([metal[1], lathe]), PAINT[name][1], 1]];
  for (const [g] of all) g.scale(k, k, k);
  return all;
}

// ---- Wear ----------------------------------------------------------------
// Matt paint that has been handled for a lifetime: rubbed through to dull
// brass on the edges, chipped here and there, grime left in the hollows.
const NOISE = `
varying vec3 vAt; varying vec3 vN0;
float h3(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
function worn(color, paint) {
  const m = new MeshStandardMaterial({ color, metalness: 0.08, roughness: 0.94, envMapIntensity: 0.42 });
  m.onBeforeCompile = (s) => {
    s.uniforms.paint = { value: paint };
    s.vertexShader = 'varying vec3 vAt; varying vec3 vN0;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position; vN0 = normal;');
    s.fragmentShader = 'uniform float paint;' + NOISE + '\n' + s.fragmentShader.replace('#include <color_fragment>', `
      float big = n3(vAt * 2.3), mid = n3(vAt * 7.), fine = n3(vAt * 26.), dust = n3(vAt * 70.);
      float edge = 1. - abs(normalize(vN0).z); edge = smoothstep(.25, .75, edge) * (1. - smoothstep(.93, 1., edge));
      float chip = smoothstep(.6, .66, big * .42 + mid * .34 + fine * .24 + edge * .13) * paint;
      vec3 bare = mix(vec3(.24, .16, .075), vec3(.46, .34, .17), fine);
      diffuseColor.rgb *= .74 + .4 * mid + .16 * (dust - .5);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.34))) + vec3(.045, .04, .03), .1 + .22 * big);
      diffuseColor.rgb = mix(diffuseColor.rgb, bare, chip * .9);
      diffuseColor.rgb *= 1. - .38 * smoothstep(.55, .85, n3(vAt * 4.2 + 9.)) * (1. - chip);`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, .4, max(chip, (1. - paint) * .8));')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .74, chip) + .06 * (fine - .5);');
  };
  return m;
}

// ---- One hidden renderer, many small canvases --------------------------
let studio;
function setUp() {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  // A dark room with a few tall windows: what makes metal look like metal.
  const room = new Scene();
  room.background = new Color('#2a221c');
  for (const [x, y, z, w, h, d, c, i] of [[-6, 2, 5, 1.6, 9, 3, '#fff1d8', 9], [7, 3, 4, 1, 8, 2, '#ffe6bd', 6], [0, 9, 1, 9, 0.4, 5, '#fffaf0', 7], [2.5, 0, 9, 1, 7, 0.3, '#fff3e0', 3.4], [-2, -8, 3, 8, 0.4, 5, '#a5673a', 1.6], [6, -1, -7, 5, 8, 0.4, '#5d7fa8', 2.4], [-7, 0, -5, 0.4, 9, 5, '#7a6aa8', 2]]) {
    const m = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i) }));
    m.position.set(x, y, z); room.add(m);
  }
  const environment = new PMREMGenerator(renderer).fromScene(room, 0.025).texture;
  studio = { renderer, environment };
}

function mount(el) {
  const name = el.dataset.key3d, svg = el.querySelector('svg'), main = name === 'main';
  const scene = new Scene(), key = new Group(), canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  scene.environment = studio.environment;
  const sun = new DirectionalLight('#fff0d5', main ? 2 : 1.75); sun.position.set(-3, 5, 6); scene.add(sun);
  for (const [geo, color, paint] of main ? mainKey() : smallKey(name, svg.outerHTML)) key.add(new Mesh(geo, worn(color, paint)));
  const pivot = new Group(); pivot.add(key); scene.add(pivot);
  const [top, bottom] = main ? [2.05, -5.6] : [-0.1, -7.35];
  key.position.y = -(top + bottom) / 2;
  const camera = new PerspectiveCamera(16, 1, 1, 100), tall = (top - bottom) * 1.06;
  camera.position.z = tall / 2 / Math.tan((8 * Math.PI) / 180);
  let W = 0, H = 0, on = false, id = 0, last = 0, t = main ? 0 : name.length, spin = 0, goal = 0, lean = 0, aim = 0;
  const size = () => { const dpr = Math.min(2, devicePixelRatio || 1); W = Math.round(el.clientWidth * dpr); H = Math.round(el.clientHeight * dpr); canvas.width = W; canvas.height = H; };
  const draw = () => {
    if (!W || !H) return;
    const { renderer } = studio;
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    pivot.rotation.set(0.05, spin + (still.matches ? 0.45 : Math.sin(t * 0.8) * 0.5 + 0.12) + lean, main ? 0 : 0.03);
    renderer.render(scene, camera);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(renderer.domElement, 0, 0);
  };
  const loop = (now) => {
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    t += dt; spin += (goal - spin) * (1 - Math.exp(-dt * 4.5)); lean += (aim - lean) * (1 - Math.exp(-dt * 5));
    draw();
    if (on) id = requestAnimationFrame(loop);
  };
  svg.style.display = 'none'; canvas.setAttribute('aria-hidden', 'true'); el.append(canvas); el.classList.add('is-3d');
  new ResizeObserver(() => { size(); draw(); }).observe(el);
  size(); draw();
  if (still.matches) return;
  new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(id); last = 0; if (on) id = requestAnimationFrame(loop); }).observe(el);
  const area = el.closest('[data-key-area]') || el;
  area.addEventListener('pointerenter', () => { goal += TAU; });
  area.addEventListener('pointermove', (e) => { const r = area.getBoundingClientRect(); aim = ((e.clientX - r.left) / r.width - 0.5) * 0.9; });
  area.addEventListener('pointerleave', () => { aim = 0; });
  el.addEventListener('turn', () => { goal += TAU; });
}

export function start(list) {
  try { setUp(); } catch { return; }
  for (const el of list) mount(el);
}
