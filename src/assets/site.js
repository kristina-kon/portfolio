const still = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (s, el = document) => el.querySelector(s);

// Runs fn every frame while el is on screen.
function whileVisible(el, fn) {
  let on = false, id = 0;
  const loop = (t) => { fn(t); if (on) id = requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(id);
    on = e.isIntersecting;
    if (on) id = requestAnimationFrame(loop);
  }).observe(el);
}

// ---- Menu: gets its white plate once the page has moved ---------------
const nav = $('[data-nav]');
if (nav) {
  const hero = $('.hero');
  const update = () => {
    nav.classList.toggle('is-moving', scrollY > 24);
    nav.classList.toggle('has-name', !hero || scrollY > hero.offsetHeight * 0.55);
  };
  addEventListener('scroll', update, { passive: true });
  update();
}

// ---- Home hero: floating images ---------------------------------------
const floats = $('[data-floats]');
if (floats) {
  const light = $('.hero-light', floats);
  const items = [...floats.querySelectorAll('.float')].map((el, i) => ({
    el, depth: +el.dataset.depth, px: 7 + ((i * 2.7) % 5), py: 8 + ((i * 3.9) % 6), phase: i * 1.9,
  }));
  const aim = { x: 0, y: 0 }, at = { x: 0, y: 0 };
  let box = [];
  const measure = () => { box = items.map(({ el }) => [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight]); draw(0); };
  const draw = (ms) => {
    const t = still.matches ? 0 : ms / 1000;
    at.x += (aim.x - at.x) * 0.06;
    at.y += (aim.y - at.y) * 0.06;
    let d = '';
    items.forEach((f, i) => {
      const reach = 10 + f.depth * 16;
      const x = Math.sin((t / f.px) * 2 + f.phase) * reach * 0.7 + at.x * f.depth * -46;
      const y = Math.cos((t / f.py) * 2 + f.phase) * reach + at.y * f.depth * -30 - scrollY * f.depth * 0.22;
      f.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      const [l, top, w, h] = box[i];
      d += `M${(l + x).toFixed(2)} ${(top + y).toFixed(2)}h${w}v${h}h${-w}Z`;
    });
    light.style.clipPath = `path("${d}")`;
  };
  new ResizeObserver(measure).observe(floats);
  measure();
  if (!still.matches) {
    whileVisible(floats, draw);
    floats.addEventListener('pointermove', (e) => { aim.x = e.clientX / innerWidth - 0.5; aim.y = e.clientY / innerHeight - 0.5; });
  }
}

// ---- About: a wall that opens onto the garden -------------------------
// Openings as [column, row, columns, rows] on an 18 x 10 grid, 6 x 12 on phones.
const WIDE = [[13, 0, 1, 1], [10, 0, 2, 2], [13, 1, 4, 4], [6, 1, 3, 1], [16, 6, 1, 1], [12, 7, 3, 3], [0, 0, 2, 2], [8, 8, 2, 1]];
const TALL = [[0, 1, 2, 2], [4, 0, 1, 1], [3, 1, 3, 3], [4, 8, 2, 2], [0, 9, 1, 1]];

class Wall {
  constructor(root) {
    this.root = root;
    this.wall = $('.wall', root);
    this.allOpen = false;
    this.tick = this.tick.bind(this);
    this.build();
    new ResizeObserver(() => {
      if (root.clientWidth !== this.w || root.clientHeight !== this.h) this.build();
    }).observe(root);
    // The openings appear the first time the wall is seen.
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      const now = performance.now();
      this.ready = true;
      for (const t of this.tiles) t.from = now + Math.hypot(t.x - this.cols / 2, t.y - this.rows / 2) * 55;
      this.run();
    }, { threshold: 0.3 });
    seen.observe(root);
    this.listen();
  }

  build() {
    this.w = this.root.clientWidth;
    this.h = this.root.clientHeight;
    const tall = this.w < 700 || this.w / this.h < 0.9;
    this.size = Math.ceil(this.w / (tall ? 6 : 18));
    this.cols = Math.ceil(this.w / this.size);
    this.rows = Math.ceil(this.h / this.size);
    this.tiles = [];
    for (let y = 0; y < this.rows; y++) for (let x = 0; x < this.cols; x++) {
      const rest = this.isWindow(x, y, tall);
      this.tiles.push({ x, y, rest, open: this.ready && (rest || this.allOpen) ? 1 : 0, from: 0, until: 0 });
    }
    this.draw();
  }

  isWindow(x, y, tall) {
    const k = this.rows / (tall ? 12 : 10);
    return (tall ? TALL : WIDE).some(([c, r, w, h]) => {
      const top = Math.round(r * k), deep = tall ? Math.max(1, Math.floor(h * k)) : h;
      return x >= c && x < c + w && y >= top && y < top + deep;
    });
  }

  at(e) {
    const r = this.root.getBoundingClientRect();
    return this.tiles[Math.floor((e.clientY - r.top) / this.size) * this.cols + Math.floor((e.clientX - r.left) / this.size)];
  }

  // Tiles open under the pointer and close again behind it.
  peek(tile) {
    if (!tile || tile === this.last) return;
    this.last = tile;
    tile.until = performance.now() + 1100;
    this.run();
  }

  toggle(origin) {
    this.allOpen = !this.allOpen;
    const now = performance.now();
    for (const t of this.tiles) {
      t.until = 0;
      t.from = now + (still.matches ? 0 : Math.hypot(t.x - origin.x, t.y - origin.y) * 55);
    }
    this.run();
    return this.allOpen;
  }

  listen() {
    const garden = $('[data-garden]', this.root), key = $('[data-key]', this.root);
    this.root.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') this.peek(this.at(e));
      if (still.matches) return;
      garden.style.transform = `translate3d(${(e.clientX / innerWidth - 0.5) * -22}px, ${(e.clientY / innerHeight - 0.5) * -14}px, 0)`;
    });
    this.root.addEventListener('pointerdown', (e) => {
      if (!e.target.closest('button')) { this.last = null; this.peek(this.at(e)); }
    });
    key.addEventListener('click', () => {
      const b = key.getBoundingClientRect();
      const open = this.toggle(this.at({ clientX: b.left + 20, clientY: b.top + b.height / 2 }) || { x: 0, y: this.rows });
      key.setAttribute('aria-pressed', open);
      this.root.classList.toggle('is-open', open);
      for (const label of this.root.querySelectorAll('[data-key-label]')) label.textContent = open ? 'Close the garden' : 'Open the garden';
    });
    // The ink copy can't be hovered or focused, so it mirrors the real key.
    const ink = $('.gate-key', this.wall);
    key.addEventListener('focus', () => key.matches(':focus-visible') && ink.classList.add('is-focus'));
    key.addEventListener('blur', () => ink.classList.remove('is-focus'));
    key.addEventListener('pointerenter', () => ink.classList.add('is-hover'));
    key.addEventListener('pointerleave', () => ink.classList.remove('is-hover'));
  }

  run() {
    this.frame ||= requestAnimationFrame(this.tick);
  }

  tick(now) {
    this.frame = 0;
    const dt = now - (this.clock || now - 16);
    this.clock = now;
    let busy = false;
    for (const t of this.tiles) {
      if (now < t.from) { busy = true; continue; }
      const goal = (this.ready && t.rest) || this.allOpen || now < t.until ? 1 : 0;
      t.open = still.matches ? goal : t.open + (goal - t.open) * (1 - Math.exp(-dt / (goal ? 95 : 170)));
      if (Math.abs(goal - t.open) < 0.01) t.open = goal;
      if (t.open !== goal || t.until > now) busy = true;
    }
    this.draw();
    if (busy) this.run(); else this.clock = 0;
  }

  draw() {
    const s = this.size;
    let d = `M0 0H${this.w}V${this.h}H0Z`;
    for (const t of this.tiles) {
      if (t.open <= 0) continue;
      const inset = ((1 - t.open) * s) / 2, side = s - inset * 2;
      d += `M${t.x * s + inset} ${t.y * s + inset}h${side}v${side}h${-side}Z`;
    }
    this.wall.style.clipPath = `path(evenodd, "${d}")`;
  }
}
document.querySelectorAll('[data-wall]').forEach((el) => new Wall(el));

// ---- Case hero: white squares that never settle -----------------------
// Starting cells come from the sketch: 100px squares on a 1440 x 800 hero.
const START = [[0,0],[1,0],[2,0],[12,0],[13,0],[14,0],[0,1],[2,1],[3,1],[12,1],[3,2],[0,4],[1,4],[4,4],[0,5],[4,5],[0,6],[5,6],[11,6],[12,6],[12,7],[13,7],[14,7]];
const WAYS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function squares(root) {
  let cols, rows, size, on = false;
  const taken = new Set(), id = (x, y) => `${x},${y}`;
  const list = START.map(([x, y]) => {
    const el = document.createElement('i');
    root.append(el);
    return { el, x, y, sx: x, sy: y, timer: 0 };
  });
  const place = (q, ms) => {
    q.el.style.transitionDuration = `${ms}ms`;
    q.el.style.transform = `translate3d(${q.x * size}px, ${q.y * size}px, 0)`;
  };
  const step = (q) => {
    const far = 1 + Math.floor(Math.random() * 3), from = Math.floor(Math.random() * 4);
    let ms = 300;
    for (let k = 0; k < 4; k++) {
      const [dx, dy] = WAYS[(from + k) % 4];
      let n = 0;
      while (n < far) {
        const x = q.x + dx * (n + 1), y = q.y + dy * (n + 1);
        if (x < 0 || y < 0 || x >= cols || y >= rows || taken.has(id(x, y))) break;
        n++;
      }
      if (!n) continue;
      taken.delete(id(q.x, q.y));
      q.x += dx * n; q.y += dy * n;
      taken.add(id(q.x, q.y));
      ms = 700 + n * 550;
      place(q, ms);
      break;
    }
    q.timer = setTimeout(step, ms + Math.random() * 500, q);
  };
  const layout = () => {
    const w = root.clientWidth, h = root.clientHeight;
    size = Math.ceil(w / (w < 700 ? 8 : 14.4));
    cols = Math.ceil(w / size); rows = Math.ceil(h / size);
    root.style.setProperty('--sq', `${size + 1}px`);
    taken.clear();
    for (const q of list) {
      q.x = q.sx % cols; q.y = Math.min(rows - 1, Math.round((q.sy * (rows - 1)) / 7));
      q.el.hidden = taken.has(id(q.x, q.y)) || taken.size >= cols * rows * 0.22;
      if (!q.el.hidden) { taken.add(id(q.x, q.y)); place(q, 0); }
    }
  };
  const play = () => list.forEach((q) => { clearTimeout(q.timer); if (on && !q.el.hidden && !still.matches) q.timer = setTimeout(step, Math.random() * 1200, q); });
  new ResizeObserver(() => { layout(); play(); }).observe(root);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; play(); }).observe(root);
}
document.querySelectorAll('[data-squares]').forEach(squares);

// ---- Slide-show case study --------------------------------------------
const deck = $('[data-deck]');
if (deck) {
  const slides = [...deck.children], prev = $('[data-prev]'), next = $('[data-next]');
  let now = -1;
  const go = (i) => deck.scrollTo({ left: Math.max(0, Math.min(slides.length - 1, i)) * deck.clientWidth, behavior: still.matches ? 'auto' : 'smooth' });
  const update = () => {
    const at = deck.scrollLeft / deck.clientWidth;
    if (!still.matches) slides.forEach((s, i) => { if (Math.abs(i - at) < 1.2) s.style.setProperty('--p', (i - at).toFixed(3)); });
    $('[data-tick]').style.transform = `scaleX(${(at + 1) / slides.length})`;
    const i = Math.round(at);
    if (i === now) return;
    now = i;
    $('[data-count]').textContent = `${i + 1} / ${slides.length}`;
    $('[data-title]').textContent = slides[i].dataset.name;
    prev.disabled = i === 0;
    next.disabled = i === slides.length - 1;
  };
  deck.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  addEventListener('resize', () => deck.scrollTo({ left: now * deck.clientWidth, behavior: 'instant' }));
  prev.addEventListener('click', () => go(now - 1));
  next.addEventListener('click', () => go(now + 1));
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const to = { ArrowRight: now + 1, PageDown: now + 1, ArrowLeft: now - 1, PageUp: now - 1, Home: 0, End: slides.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to);
  });
  // One turn of the wheel, one slide. Sideways scrolling stays native.
  let sum = 0, rest = 0;
  deck.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const s = slides[now];
    if (s.scrollHeight > s.clientHeight + 2 && (e.deltaY > 0 ? s.scrollTop + s.clientHeight < s.scrollHeight - 2 : s.scrollTop > 2)) return;
    e.preventDefault();
    if (e.timeStamp < rest) return;
    sum += e.deltaY;
    if (Math.abs(sum) < 40) return;
    go(now + Math.sign(sum));
    sum = 0;
    rest = e.timeStamp + 800;
  }, { passive: false });
  update();
}
