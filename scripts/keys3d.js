// The keys as solid, well-worn objects. Bundled into /js/keys3d.js by eleventy.config.js and
// loaded only when a [data-key3d] element comes near the screen; until then,
// and without WebGL, the flat drawing inside the element is what you see.
import {
  ACESFilmicToneMapping, BoxGeometry, CatmullRomCurve3, Color, DirectionalLight, ExtrudeGeometry, Group,
  LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PMREMGenerator, Scene, SphereGeometry,
  TubeGeometry, Vector2, Vector3, WebGLRenderer, Path, Shape,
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

// A tube whose thickness changes along the way: w(t) is its radius.
function vine(points, w, { closed = false, steps = 80, sides = 10 } = {}) {
  const curve = new CatmullRomCurve3(points, closed), geo = new TubeGeometry(curve, steps, 1, sides, closed), pos = geo.attributes.position, c = new Vector3(), p = new Vector3();
  for (let i = 0; i <= steps; i++) {
    curve.getPointAt(i / steps, c);
    for (let j = 0; j <= sides; j++) { const k = i * (sides + 1) + j; p.fromBufferAttribute(pos, k).sub(c).multiplyScalar(w(i / steps)).add(c); pos.setXYZ(k, p.x, p.y, p.z); }
  }
  return geo;
}
// Turned on a lathe: [radius, height] pairs, smooth between sharp steps.
const turned = (profile, seg = 48) => toCreasedNormals(new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), seg).toNonIndexed(), 0.6);
const cut = (shape, depth, bevel, x = 0, y = 0) => toCreasedNormals(new ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel * 0.6, bevelSegments: 4, curveSegments: 14 }).translate(x, y, bevel - depth / 2), 0.3);
const poly = (list, holes = []) => { const s = new Shape(list.map(([x, y]) => new Vector2(x, y))); s.holes = holes.map((h) => new Path(h.map(([x, y]) => new Vector2(x, y)))); return s; };

// ---- The key to the garden ---------------------------------------------
// One plant-like line: the shaft splits into the loop and the trunk of a K,
// and the letter's arm and leg bend round and run into the loop again.
function mainKey() {
  const R = 1.36, at = (deg, r = R, z = 0) => V(Math.cos(deg * Math.PI / 180) * r, Math.sin(deg * Math.PI / 180) * r, z), parts = [], swell = (t, a, b) => a + (b - a) * Math.sin(Math.PI * t) ** 0.8;
  // the loop: two branches, stout at the collar, meeting thin at the top
  for (const m of [1, -1]) parts.push(vine(Array.from({ length: 25 }, (_, i) => at(-90 + m * i * 7.6)), (t) => 0.165 - 0.07 * t, { steps: 120, sides: 18 }));
  // trunk, arm and leg of the K
  parts.push(vine([V(0, -1.42), V(-0.2, -1.16), V(-0.39, -0.78), V(-0.45, -0.3), V(-0.45, 0.25), V(-0.47, 0.72), V(-0.6, 1.02), at(128), at(140)], (t) => 0.095 + 0.085 * Math.sin(Math.PI * Math.min(1, t * 1.08)) ** 0.7, { steps: 130, sides: 18 }));
  parts.push(vine([V(-0.45, -0.12), V(-0.2, 0.0), V(0.12, 0.26), V(0.42, 0.62), V(0.55, 0.92), V(0.47, 1.16), at(78), at(92)], (t) => 0.07 + 0.075 * Math.sin(Math.PI * Math.min(1, t * 1.1)) ** 0.8, { steps: 110, sides: 18 }));
  parts.push(vine([V(-0.12, 0.07), V(0.1, -0.02), V(0.32, -0.28), V(0.52, -0.62), V(0.74, -0.88), V(1.0, -0.9), at(-28), at(-12)], (t) => 0.075 + 0.095 * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.8, { steps: 110, sides: 18 }));
  // collar and shaft, plainly turned
  parts.push(turned([[0, -1.3], [0.17, -1.36], [0.19, -1.5], [0.17, -1.6], [0.3, -1.68], [0.34, -1.76], [0.3, -1.84], [0.19, -1.92], [0.15, -2.1], [0.135, -2.4], [0.13, -5.1], [0.17, -5.16], [0.17, -5.26], [0.1, -5.34], [0, -5.36]]));
  parts.push(cut(poly([[0.05, -4.2], [0.88, -4.2], [0.88, -4.5], [0.62, -4.5], [0.62, -4.62], [0.88, -4.62], [0.88, -4.96], [0.05, -4.96]]), 0.18, 0.035));
  return [[join(parts), '#d8921f']];
}

// ---- The four small keys, raised from their flat drawings ----------------
// Painted long ago, each in one colour from end to end.
const PAINT = { global: '#1f56a8', bridge: '#137a58', works: '#bf2f1b', hybrid: '#6b3fa6' };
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
  const k = 1 / 50, all = [[join([...metal, lathe]), PAINT[name]]];
  for (const [g] of all) g.scale(k, k, k);
  return all;
}

// ---- Wear ----------------------------------------------------------------
// Matt paint that has been handled for a lifetime: chipped to dark iron,
// scratched, faded in places, grime left in the hollows.
const NOISE = `
varying vec3 vAt; varying vec3 vN0;
float h3(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
function worn(color) {
  const m = new MeshStandardMaterial({ color, metalness: 0.08, roughness: 0.94, envMapIntensity: 0.42 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'varying vec3 vAt; varying vec3 vN0;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position; vN0 = normal;');
    s.fragmentShader = NOISE + '\n' + s.fragmentShader.replace('#include <color_fragment>', `
      float big = n3(vAt * 2.1), mid = n3(vAt * 6.), fine = n3(vAt * 24.), dust = n3(vAt * 64.);
      float edge = 1. - abs(normalize(vN0).z); edge = smoothstep(.3, .8, edge) * (1. - smoothstep(.95, 1., edge));
      // chips, and long fine scratches from pockets and locks
      float chip = smoothstep(.6, .625, big * .36 + mid * .36 + fine * .28 + edge * .07);
      vec3 q = vec3(vAt.x * 1.2 + vAt.y * .8, vAt.y * 1.1 - vAt.x * .9, vAt.z);
      float line1 = smoothstep(.86, .9, n3(vec3(q.x * 46., q.y * 2.2, 3.))), line2 = smoothstep(.87, .91, n3(vec3(vAt.x * 3., vAt.y * 40., 7.)));
      float mark = max(chip, max(line1, line2) * .75);
      diffuseColor.rgb *= .84 + .26 * mid + .08 * (dust - .5);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.34))) + .03, .05 + .14 * big);
      diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.055, .058, .065), vec3(.19, .19, .2), fine), mark * .8);
      diffuseColor.rgb *= 1. - .3 * smoothstep(.55, .85, n3(vAt * 3.7 + 9.)) * (1. - chip);`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, .3, chip);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .8, chip) + .06 * (fine - .5);');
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
  for (const [geo, color] of main ? mainKey() : smallKey(name, svg.outerHTML)) key.add(new Mesh(geo, worn(color)));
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
