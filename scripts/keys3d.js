// The keys as solid, well-worn objects. Bundled into /js/keys3d.js by eleventy.config.js and
// loaded only when a [data-key3d] element comes near the screen; until then,
// and without WebGL, the flat drawing inside the element is what you see.
import {
  ACESFilmicToneMapping, BoxGeometry, CatmullRomCurve3, Color, DirectionalLight, ExtrudeGeometry, Group,
  LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PMREMGenerator, Scene, SphereGeometry,
  TorusGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer, Path, Shape,
} from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { GLOBE } from './keys.mjs';
import { BEADS, ENAMEL, STROKES, width } from './monogram.mjs';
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
// A calligraphic K on enamel, in a bow of scrollwork: monogram.mjs, cast.
function mainKey() {
  const parts = STROKES.map(([pts, w]) => {
    const [a, b] = [pts[0], pts[pts.length - 1]], tube = vine(pts.map(([x, y, z = 0]) => V(x, y, z)), (t) => width(w, t), { steps: 260, sides: 14 });
    return join([tube, ...[[a, w[0]], [b, w[w.length - 1]]].map(([[x, y, z = 0], r]) => new SphereGeometry(r * 1.02, 16, 12).translate(x, y, z))]);
  });
  for (const [x, y, r] of BEADS) parts.push(new SphereGeometry(r, 18, 14).translate(x, y, 0));
  // collar and shaft, turned
  parts.push(turned([[0, -1.44], [0.14, -1.46], [0.17, -1.54], [0.13, -1.62], [0.13, -1.76], [0.3, -1.82], [0.34, -1.89], [0.3, -1.96], [0.18, -2.02], [0.15, -2.16], [0.22, -2.21], [0.22, -2.28], [0.14, -2.34], [0.115, -2.6], [0.12, -4.0], [0.18, -4.05], [0.18, -4.12], [0.12, -4.17], [0.12, -5.1], [0.17, -5.16], [0.17, -5.26], [0.1, -5.34], [0, -5.36]]));
  parts.push(cut(poly([[0.05, -4.26], [0.92, -4.26], [0.92, -4.5], [0.74, -4.5], [0.74, -4.42], [0.4, -4.42], [0.4, -4.82], [0.62, -4.82], [0.62, -4.68], [0.92, -4.68], [0.92, -5.0], [0.6, -5.0], [0.56, -4.94], [0.42, -4.94], [0.38, -5.0], [0.05, -5.0]]), 0.18, 0.035));
  return [[join(parts), METAL.main], [cut(poly(ENAMEL), 0.07, 0.012), METAL.enamel]];
}

// ---- The four small keys, raised from their flat drawings ----------------
// Each is one metal from end to end: silver, copper, bronze and iron.
function smallKey(name, svg) {
  const a = [], b = [];
  const { paths } = new SVGLoader().parse(svg);
  paths.forEach((path, i) => {
    const node = path.userData.node, st = path.userData.style;
    if (node.hasAttribute('data-turned') || node.parentNode.hasAttribute('data-globe')) return;
    const box = path.subPaths, bump = (i % 9) * 0.35;
    if (st.stroke && st.stroke !== 'none' && st.fill === 'none') {
      const w = Math.max(2.1, st.strokeWidth * 0.62), wire = (p) => { if (p.length === 2) p.splice(1, 0, p[0].clone().lerp(p[1], 0.5)); return new TubeGeometry(new CatmullRomCurve3(p.map((q) => V(q.x, q.y))), Math.max(8, p.length * 2), w, 10); };
      for (const s of box) {
        // straight runs keep their corners; ends and corners are round
        const sharp = s.curves.length > 1 && s.curves.length < 12 && s.curves.every((c) => c.isLineCurve);
        const runs = sharp ? s.curves.map((c) => [c.v1.clone(), c.v2.clone()]) : [s.getPoints(16)];
        for (const r of runs) { for (const q of [r[0], r[r.length - 1]]) b.push(new SphereGeometry(w, 12, 10).translate(q.x, q.y, 0)); b.push(wire(r)); }
      }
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
  // the globe is round: meridians and parallels, turned to the tilt of its axis
  if (name === 'global') {
    const { x, y, r, tilt } = GLOBE, hoop = (R, w) => new TorusGeometry(R, w, 8, 56), globe = [];
    for (let i = 0; i < 4; i++) globe.push(hoop(r, i ? 1.7 : 2.6).rotateY((i * Math.PI) / 4));
    for (const k of [-0.5, 0, 0.5]) globe.push(hoop(r * Math.sqrt(1 - k * k), k ? 1.7 : 2.6).rotateX(Math.PI / 2).translate(0, k * r, 0));
    b.push(join(globe).rotateZ((tilt * Math.PI) / 180).translate(x, y, 0));
  }
  // drawings run downwards; turn them over
  const flip = (g) => { g.applyMatrix4(new Matrix4().makeScale(1, -1, 1)); const p = g.attributes.position, q = g.attributes.normal; for (let i = 0; i < p.count; i += 3) for (const at of [p, q]) { const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)]; at.setXYZ(i, at.getX(i + 1), at.getY(i + 1), at.getZ(i + 1)); at.setXYZ(i + 1, x, y, z); } return g.translate(-80, 0, 0); };
  const metal = [flip(join(a)), flip(join(b))];
  const lathe = turned([[0, -172], [8, -174], [9, -178], [15, -181], [17, -185], [14, -189], [10, -190], [18, -193], [20, -197], [17, -201], [10, -203], [13, -206], [12, -210], [7, -214], [6.5, -262], [10, -264], [11, -268], [10, -272], [6.5, -274], [6.5, -349], [10, -351], [10, -356], [6, -361], [0, -363]]);
  const k = 1 / 50, all = [[join([...metal, lathe]), METAL[name]]];
  for (const [g] of all) g.scale(k, k, k);
  return all;
}

// ---- Metal ---------------------------------------------------------------
// Old metal that has been carried for a lifetime: bright where hands rub it,
// dark in the hollows, tarnished in clouds, scratched. [metal, tarnish, shine, how metallic]
const METAL = { enamel: ['#1f666c', '#0c2c33', 0.42, 0.3], main: ['#d9a544', '#4a2f12', 0.5], global: ['#a3a7ad', '#2f3238', 0.46], bridge: ['#a25230', '#3d1f15', 0.46], works: ['#6d4a27', '#2b2114', 0.46], hybrid: ['#4c4e54', '#19191c', 0.46] };
const NOISE = `
varying vec3 vAt; varying vec3 vN0;
float h3(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
function worn([color, tarnish, shine, metalness = 0.92]) {
  const m = new MeshStandardMaterial({ color, metalness, roughness: shine, envMapIntensity: 0.95 }), dark = new Color(tarnish);
  m.onBeforeCompile = (s) => {
    s.uniforms.dark = { value: dark };
    s.vertexShader = 'varying vec3 vAt; varying vec3 vN0;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position; vN0 = normal;');
    s.fragmentShader = 'uniform vec3 dark;' + NOISE + '\n' + s.fragmentShader.replace('#include <color_fragment>', `
      // each octave is turned against the last, so no grid shows through
      mat3 R = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6);
      vec3 p1 = R * vAt * 2.3 + 3.1, p2 = R * p1 * 2.1, p3 = R * p2 * 2.2, p4 = R * p3 * 2.1, p5 = R * p4 * 2.3;
      float big = n3(p1), mid = n3(p2), fine = n3(p3), grit = n3(p4), dust = n3(p5);
      float rough = big * .42 + mid * .25 + fine * .17 + grit * .1 + dust * .06;
      // clouds of tarnish, thicker on the sides than on the faces
      float cloud = smoothstep(.44, .64, rough + (1. - abs(normalize(vN0).z)) * .05);
      float pit = smoothstep(.66, .74, fine * .45 + grit * .35 + dust * .2);
      vec3 q = vec3(vAt.x * 1.2 + vAt.y * .8, vAt.y * 1.1 - vAt.x * .9, vAt.z);
      float mark = max(smoothstep(.84, .9, n3(vec3(q.x * 46., q.y * 2.2, 3.))), smoothstep(.86, .92, n3(vec3(vAt.x * 3., vAt.y * 40., 7.))));
      float old = clamp(cloud * .62 + pit * .5, 0., .85);
      diffuseColor.rgb *= .9 + .2 * (dust - .5);
      diffuseColor.rgb = mix(diffuseColor.rgb, dark, old * (1. - mark * .5));`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, metalnessFactor * .6, old);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + .3 * old + .14 * (fine - .5) - .1 * mark, .2, 1.);');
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
  const [top, bottom] = main ? [1.9, -5.45] : [-0.1, -7.35];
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
