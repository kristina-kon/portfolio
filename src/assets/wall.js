// The page is a garden wall made of tiles. This cuts tiles out of `.wall`
// with a clip-path, so whatever is behind it shows through.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  // Openings on the home page, as [column, row, columns, rows] on an
  // 18 x 10 grid (desktop) and a 6 x 12 grid (phone).
  const WIDE = [[3, 0, 2, 3], [12, 0, 1, 1], [10, 1, 1, 2], [13, 1, 4, 4], [1, 5, 2, 2], [3, 7, 1, 1], [12, 5, 2, 2], [7, 8, 2, 2]];
  const TALL = [[0, 1, 2, 2], [4, 0, 1, 1], [3, 2, 3, 3], [0, 5, 1, 1], [1, 6, 2, 2], [5, 7, 1, 1]];

  class Wall {
    constructor(root) {
      this.root = root;
      this.wall = root.querySelector('.wall');
      this.mode = root.dataset.wall;
      this.allOpen = false;
      this.frame = 0;
      this.tick = this.tick.bind(this);
      this.build(true);
      new ResizeObserver(() => {
        const r = root.getBoundingClientRect();
        if (Math.round(r.width) !== this.w || Math.round(r.height) !== this.h) this.build(false);
      }).observe(root);
      if (this.mode === 'windows') this.listen();
    }

    build(first) {
      const r = this.root.getBoundingClientRect();
      this.w = Math.round(r.width);
      this.h = Math.round(r.height);
      const tall = this.w < 700 || this.w / this.h < 0.9;
      this.size = Math.ceil(this.w / (this.mode === 'all' ? 14.4 : tall ? 6 : 18));
      this.cols = Math.ceil(this.w / this.size);
      this.rows = Math.ceil(this.h / this.size);
      const now = performance.now();
      this.tiles = [];
      for (let y = 0; y < this.rows; y++) for (let x = 0; x < this.cols; x++) {
        const rest = this.mode === 'all' || this.isWindow(x, y, tall);
        const delay = first ? 150 + Math.hypot(x - this.cols / 2, y - this.rows / 2) * 55 : 0;
        this.tiles.push({ x, y, rest, open: first ? 0 : rest || this.allOpen ? 1 : 0, from: now + delay, until: 0 });
      }
      this.draw();
      this.run();
    }

    isWindow(x, y, tall) {
      const k = this.rows / (tall ? 12 : 10);
      return (tall ? TALL : WIDE).some(([c, r, w, h]) => {
        const top = Math.round(r * k);
        const deep = tall ? Math.max(1, Math.floor(h * k)) : h;
        return x >= c && x < c + w && y >= top && y < top + deep;
      });
    }

    at(event) {
      const r = this.root.getBoundingClientRect();
      const x = Math.floor((event.clientX - r.left) / this.size), y = Math.floor((event.clientY - r.top) / this.size);
      return this.tiles[y * this.cols + x];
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
      const garden = this.root.querySelector('[data-garden]');
      const key = this.root.querySelector('[data-key]');
      this.root.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'mouse') this.peek(this.at(e));
        if (still.matches) return;
        const dx = e.clientX / innerWidth - 0.5, dy = e.clientY / innerHeight - 0.5;
        garden.style.transform = `translate3d(${dx * -22}px, ${dy * -14}px, 0)`;
      });
      this.root.addEventListener('pointerdown', (e) => {
        if (!e.target.closest('a, button')) { this.last = null; this.peek(this.at(e)); }
      });

      key.addEventListener('click', () => {
        const b = key.getBoundingClientRect();
        const origin = this.at({ clientX: b.left + 20, clientY: b.top + b.height / 2 }) || { x: 0, y: this.rows };
        const open = this.toggle(origin);
        key.setAttribute('aria-pressed', open);
        this.root.classList.toggle('is-open', open);
        for (const label of this.root.querySelectorAll('[data-key-label]')) label.textContent = open ? 'Close the garden' : 'Open the garden';
      });

      // The ink copy on the wall can't be hovered or focused, so it mirrors
      // the state of the real controls beneath it.
      const real = this.root.querySelectorAll('.hero-layer:not(.wall) :is(a, button)');
      const ink = this.wall.querySelectorAll('a, button');
      real.forEach((el, i) => {
        el.addEventListener('focus', () => el.matches(':focus-visible') && ink[i].classList.add('is-focus'));
        el.addEventListener('blur', () => ink[i].classList.remove('is-focus'));
        el.addEventListener('pointerenter', () => ink[i].classList.add('is-hover'));
        el.addEventListener('pointerleave', () => ink[i].classList.remove('is-hover'));
      });
    }

    run() {
      if (!this.frame) this.frame = requestAnimationFrame(this.tick);
    }

    tick(now) {
      this.frame = 0;
      let busy = false;
      const dt = now - (this.clock || now - 16);
      this.clock = now;
      for (const t of this.tiles) {
        const goal = now < t.from ? null : t.rest || this.allOpen || now < t.until ? 1 : 0;
        if (goal === null) { busy = true; continue; }
        if (still.matches) t.open = goal;
        else t.open += (goal - t.open) * (1 - Math.exp(-dt / (goal ? 95 : 170)));
        if (Math.abs(goal - t.open) < 0.01) t.open = goal;
        if (t.open !== goal || t.until > now) busy = true;
      }
      this.draw();
      if (busy) return this.run();
      this.clock = 0;
      if (this.mode === 'all') this.wall.remove();
    }

    draw() {
      const s = this.size;
      let d = `M0 0H${this.w}V${this.h}H0Z`;
      for (const t of this.tiles) {
        if (t.open <= 0) continue;
        const inset = t.open === 1 ? 0 : ((1 - t.open) * s) / 2, side = s - inset * 2;
        d += `M${t.x * s + inset} ${t.y * s + inset}h${side}v${side}h${-side}Z`;
      }
      this.wall.style.clipPath = `path(evenodd, "${d}")`;
    }
  }

  document.querySelectorAll('[data-wall]').forEach((el) => new Wall(el));

  // The name on the About page walks sideways as you scroll.
  const parade = document.querySelector('[data-parade]');
  if (parade && !still.matches) {
    const move = () => { parade.style.transform = `translate3d(${-scrollY * 0.45}px, 0, 0)`; };
    addEventListener('scroll', () => requestAnimationFrame(move), { passive: true });
    move();
  }
})();
