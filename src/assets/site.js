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

// ---- Menu: a mark on the border of the box shows where you are -----------
const mark = $('[data-mark]');
if (mark) {
  const links = [...document.querySelectorAll('.nav a')];
  const place = () => {
    const a = links.find((l) => l.hasAttribute('aria-current'));
    mark.hidden = !a;
    if (a) { mark.style.transform = `translateX(${a.offsetLeft}px)`; mark.style.width = `${a.offsetWidth}px`; }
  };
  const spies = links.filter((l) => l.dataset.spy).map((l) => [l, document.getElementById(l.dataset.spy)]);
  if (spies.length) {
    const show = (now) => {
      if (now.hasAttribute('aria-current')) return;
      for (const [l] of spies) l.removeAttribute('aria-current');
      now.setAttribute('aria-current', 'true');
      place();
    };
    // After a click the mark goes straight to its link and waits there until the
    // page has arrived, instead of stopping at every section on the way.
    let going = false, idle = 0;
    const arrive = () => { if (going) { going = false; update(); } };
    for (const [l] of spies) l.addEventListener('click', () => { show(l); going = true; });
    addEventListener('scrollend', arrive);
    for (const type of ['wheel', 'touchmove', 'keydown']) addEventListener(type, () => { going = false; }, { passive: true });
    const update = () => {
      if (going) {
        // Browsers without scrollend: arrived once scrolling has gone quiet.
        clearTimeout(idle);
        if (!('onscrollend' in window)) idle = setTimeout(arrive, 180);
        return;
      }
      const line = innerHeight * 0.45;
      // The section whose top was passed last, in page order.
      const [now] = spies.filter(([, el]) => el.getBoundingClientRect().top <= line).sort((x, y) => y[1].getBoundingClientRect().top - x[1].getBoundingClientRect().top)[0] || spies[0];
      show(now);
    };
    addEventListener('scroll', update, { passive: true });
    update();
  }
  // No sliding on arrival, only between sections.
  document.fonts.ready.then(() => { place(); setTimeout(() => mark.classList.add('is-set'), 100); });
  addEventListener('resize', place);
  place();
}

// ---- Home: the climbers move at their own pace ------------------------
const drifts = document.querySelectorAll('[data-drift]');
if (drifts.length && !still.matches) {
  const drift = () => { for (const el of drifts) el.style.transform = `translate3d(0, ${(Math.min(scrollY, 4200) * el.dataset.drift).toFixed(1)}px, 0)`; };
  addEventListener('scroll', () => requestAnimationFrame(drift), { passive: true });
  drift();
}

// ---- Home hero: images arrive on an orbit, then float ------------------
const floats = $('[data-floats]');
if (floats) {
  const LENGTH = 6200;
  const items = [...floats.querySelectorAll('.float')].map((el, i) => ({
    el, depth: +el.dataset.depth, px: 7 + ((i * 2.7) % 5), py: 8 + ((i * 3.9) % 6), phase: i * 1.9, wait: ((i * 7) % 11) * 55,
  }));
  const aim = { x: 0, y: 0 }, at = { x: 0, y: 0 };
  let W, H, start = null;
  let arriving = !still.matches && scrollY < innerHeight / 3 && !location.hash;
  const measure = () => {
    W = floats.clientWidth; H = floats.clientHeight;
    for (const f of items) { f.x = f.el.offsetLeft + f.el.offsetWidth / 2 - W / 2; f.y = f.el.offsetTop + f.el.offsetHeight / 2 - H / 2; }
  };
  const draw = (ms) => {
    start ??= ms;
    const t = still.matches ? 0 : ms / 1000, gone = ms - start;
    const s = arriving ? Math.min(1, gone / LENGTH) : 1;
    if (s === 1) arriving = false;
    // One turn around the middle of the hero: gathers speed, then a long settle.
    const turn = (1 - (1 - (1 - s ** 1.7) ** 2.6)) * -Math.PI * 2;
    const cos = Math.cos(turn), sin = Math.sin(turn), eye = W * 1.5;
    const calm = s ** 4;
    at.x += (aim.x - at.x) * 0.06;
    at.y += (aim.y - at.y) * 0.06;
    for (const f of items) {
      const z0 = (f.depth - 0.68) * W * 1.1;
      const x = f.x * cos + z0 * sin, z = z0 * cos - f.x * sin;
      const k = (eye - z0) / (eye - z);
      const reach = (10 + f.depth * 16) * calm;
      const dx = x * k - f.x + Math.sin((t / f.px) * 2 + f.phase) * reach * 0.7 + at.x * f.depth * -46 * calm;
      const dy = f.y * k - f.y + Math.cos((t / f.py) * 2 + f.phase) * reach + at.y * f.depth * -30 * calm - scrollY * f.depth * 0.22;
      f.el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${k.toFixed(4)})`;
      f.el.style.zIndex = 100 + Math.round((z / W) * 90);
      f.el.style.opacity = arriving ? Math.max(0, Math.min(1, (gone - f.wait) / 380)) : 1;
    }
  };
  new ResizeObserver(() => { measure(); if (still.matches) draw(0); }).observe(floats);
  measure();
  if (still.matches) draw(0);
  else {
    whileVisible(floats, draw);
    floats.addEventListener('pointermove', (e) => { aim.x = e.clientX / innerWidth - 0.5; aim.y = e.clientY / innerHeight - 0.5; });
  }
}

// ---- About: a wall that opens onto the garden -------------------------
// Openings as [column, row, columns, rows] on an 18 x 10 grid, 6 x 12 on phones.
const WIDE = [[3, 1, 3, 4], [1, 0, 1, 1], [0, 6, 2, 2], [4, 8, 2, 2], [9, 0, 2, 2], [11, 1, 1, 1], [14, 2, 3, 3], [13, 6, 1, 1], [16, 7, 2, 2], [11, 8, 2, 1]];
const TALL = [[0, 1, 2, 2], [4, 0, 1, 1], [3, 2, 2, 2], [0, 8, 2, 2], [4, 9, 2, 2]];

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
    const garden = $('[data-garden]', this.root), scene = $('[data-scene]', this.root), key = $('[data-key]', this.root);
    garden.scrollLeft = (garden.scrollWidth - garden.clientWidth) / 2;
    this.root.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (!this.allOpen) this.peek(this.at(e));
      if (still.matches) return;
      scene.style.transform = `translate3d(${(e.clientX / innerWidth - 0.5) * -20}px, ${(e.clientY / innerHeight - 0.5) * -12}px, 0)`;
    });
    this.root.addEventListener('pointerdown', (e) => {
      if (!this.allOpen && !e.target.closest('button')) { this.last = null; this.peek(this.at(e)); }
    });
    const slot = this.root.parentElement, page = document.querySelectorAll('.nav, .skip, .story, .footer');
    let done = 0;
    key.addEventListener('click', () => {
      const b = key.getBoundingClientRect(), r = this.root.getBoundingClientRect(), opening = !this.allOpen;
      const from = { clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
      const start = this.at(from) || { x: 0, y: this.rows };
      clearTimeout(done);
      if (opening) {
        // Fill the screen first, from wherever the wall was standing.
        this.root.classList.add('is-full');
        document.documentElement.classList.add('is-locked');
        this.build();
        if (!still.matches) this.root.animate([{ transform: `translateY(${r.top}px)` }, { transform: 'none' }], { duration: 750, easing: 'cubic-bezier(0.6, 0, 0.2, 1)' });
        done = setTimeout(() => scrollTo({ top: slot.getBoundingClientRect().top + scrollY, behavior: 'instant' }), 800);
      } else {
        // Give the wall time to close, then hand the page back.
        scrollTo({ top: slot.getBoundingClientRect().top + scrollY, behavior: 'instant' });
        done = setTimeout(() => {
          this.root.classList.remove('is-full');
          document.documentElement.classList.remove('is-locked');
          for (const el of page) el.inert = false;
        }, still.matches ? 0 : 1700);
      }
      this.toggle(start);
      if (opening) for (const el of page) el.inert = true;
      key.setAttribute('aria-pressed', opening);
      this.root.classList.toggle('is-open', opening);
      garden.inert = !opening;
      garden.scrollLeft = (garden.scrollWidth - garden.clientWidth) / 2;
      for (const label of this.root.querySelectorAll('[data-key-label]')) label.textContent = opening ? 'Close the garden' : 'Open the garden';
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.allOpen && !$('dialog[open]')) key.click();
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

// Things in the garden open a page of their own, growing from where they stand.
for (const spot of document.querySelectorAll('[data-open]')) {
  const tale = document.getElementById(spot.dataset.open);
  spot.addEventListener('click', () => {
    const b = spot.getBoundingClientRect();
    tale.style.setProperty('--ox', `${b.left + b.width / 2}px`);
    tale.style.setProperty('--oy', `${b.top + b.height / 2}px`);
    tale.showModal();
  });
  tale.addEventListener('click', (e) => { if (e.target === tale) tale.close(); });
}

// ---- Case hero: white squares sliding on a fixed grid -------------------
// Starting cells come from the sketch: 100px squares on 1440 x 800.
const START = [[0,0],[1,0],[2,0],[12,0],[13,0],[14,0],[0,1],[2,1],[3,1],[12,1],[3,2],[0,4],[1,4],[4,4],[0,5],[4,5],[0,6],[5,6],[11,6],[12,6],[12,7],[13,7],[14,7]];
const WAYS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const any = (list) => list[Math.floor(Math.random() * list.length)];

function squares(root) {
  const stage = root.parentElement, facts = $('.stage-facts', stage);
  let cols, rows, size, list = [], timer = 0, on = false, last;
  const free = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows && !list.some((q) => q.x === x && q.y === y);
  // The middle of the picture stays clear.
  const quiet = (x, y) => Math.abs((x + 0.5) / cols - 0.5) < 0.17 && (y + 0.5) / rows < 0.8;
  const place = (q) => { q.el.style.transform = `translate3d(${q.x * size}px, ${q.y * size}px, 0)`; };
  const beat = () => {
    // One square, one cell; never the same square twice running.
    const moves = list.flatMap((q) => q === last ? [] : WAYS.map(([dx, dy]) => [q, q.x + dx, q.y + dy]).filter(([, x, y]) => free(x, y) && !quiet(x, y)));
    if (moves.length) { const [q, x, y] = any(moves); q.x = x; q.y = y; last = q; place(q); }
    timer = setTimeout(beat, 900 + Math.random() * 700);
  };
  // Whole cells only: pick the grid that fits this screen best and let the
  // block underneath take whatever height is left.
  const layout = () => {
    const w = stage.clientWidth, narrow = w < 700;
    root.classList.remove('is-fit');
    const room = stage.clientHeight - facts.offsetHeight;
    const fits = (narrow ? [6, 7, 8, 9] : [12, 13, 14, 15, 16, 17]).map((c) => { const s = w / c, r = Math.max(2, Math.floor(room / s)); return { c, s, r, cost: room - r * s + Math.abs(c - (narrow ? 8 : 15)) * 6 }; });
    ({ c: cols, s: size, r: rows } = fits.sort((a, b) => a.cost - b.cost)[0]);
    root.style.height = `${rows * size}px`;
    root.classList.add('is-fit');
    root.style.setProperty('--sq', `${size + 0.6}px`);
    for (const q of list) q.el.remove();
    list = [];
    for (const [sx, sy] of START) {
      const x = sx > 7 ? cols - 15 + sx : sx, y = Math.round((sy * (rows - 1)) / 7);
      if (!free(x, y) || quiet(x, y) || list.length >= cols * rows * 0.22) continue;
      const q = { el: document.createElement('i'), x, y };
      list.push(q);
      place(q);
      root.append(q.el);
    }
  };
  const play = () => { clearTimeout(timer); if (on && !still.matches) timer = setTimeout(beat, 1200); };
  new ResizeObserver(() => { layout(); play(); }).observe(stage);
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
