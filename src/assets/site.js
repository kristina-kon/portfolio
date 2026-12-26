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

// ---- Menu: links at the top of the page, a k that unfolds past the hero ----
{
  const menu = $('[data-kmenu]'), knob = $('button', menu), fold = $('.kmenu-fold', menu), links = [...menu.querySelectorAll('a')], hero = $('.hero, .stage');
  const open = (yes) => { menu.classList.toggle('is-open', yes); knob.setAttribute('aria-expanded', yes); };
  // A deck turns its pages sideways, and says itself when the hero is behind (below).
  const settle = () => {
    if ($('[data-deck]')) return;
    document.documentElement.classList.toggle('is-past', hero ? hero.getBoundingClientRect().bottom < 60 : scrollY > 90);
    open(false);
  };
  addEventListener('scroll', settle, { passive: true });
  settle();
  knob.addEventListener('click', () => open(!menu.classList.contains('is-open')));
  // With a mouse it opens on its own, and closes when the pointer leaves.
  menu.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') open(false); });
  addEventListener('pointerdown', (e) => { if (!menu.contains(e.target)) open(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) { open(false); knob.focus(); } });
  const size = () => menu.style.setProperty('--open', `${fold.firstElementChild.offsetWidth}px`);
  document.fonts.ready.then(size);
  addEventListener('resize', size);
  size();

  const spies = links.filter((l) => l.dataset.spy).map((l) => [l, document.getElementById(l.dataset.spy)]);
  if (spies.length) {
    const show = (now) => {
      if (now?.hasAttribute('aria-current')) return;
      for (const [l] of spies) l.removeAttribute('aria-current');
      now?.setAttribute('aria-current', 'true');
    };
    // After a click its word is bold at once, and no other on the way there.
    let going = false, idle = 0;
    const arrive = () => { if (going) { going = false; update(); } };
    for (const [l] of spies) l.addEventListener('click', () => { show(l); going = true; });
    links[0].addEventListener('click', () => { going = false; });
    addEventListener('scrollend', arrive);
    for (const type of ['wheel', 'touchmove', 'keydown']) addEventListener(type, () => { going = false; }, { passive: true });
    const update = () => {
      if (going) {
        // Browsers without scrollend: arrived once scrolling has gone quiet.
        clearTimeout(idle);
        if (!('onscrollend' in window)) idle = setTimeout(arrive, 180);
        return;
      }
      // The section whose top was passed last; none while the hero is on screen.
      const line = innerHeight * 0.45, top = ([, el]) => el.getBoundingClientRect().top;
      show(spies.filter((x) => top(x) <= line).sort((x, y) => top(y) - top(x))[0]?.[0]);
    };
    addEventListener('scroll', update, { passive: true });
    update();
  }
}

// ---- Keys: solid ones, fetched when the first comes near the screen -----
const keys = document.querySelectorAll('[data-key3d]');
if (keys.length) {
  const near = new IntersectionObserver((list) => {
    if (!list.some((e) => e.isIntersecting)) return;
    near.disconnect();
    import(`../js/keys3d.js${new URL(import.meta.url).search}`).then((m) => m.start(keys)).catch(() => {});
  }, { rootMargin: '900px' });
  keys.forEach((k) => near.observe(k));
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

// ---- What I offer: two cards on a rail ----------------------------------
const rail = $('[data-rail]');
if (rail) {
  const box = rail.parentElement, tabs = [...box.querySelectorAll('button')];
  const follow = () => {
    const at = rail.scrollLeft / rail.clientWidth;
    box.style.setProperty('--at', at.toFixed(4));
    tabs.forEach((t, i) => t.setAttribute('aria-pressed', i === Math.round(at)));
  };
  rail.addEventListener('scroll', follow, { passive: true });
  new ResizeObserver(follow).observe(rail);
  tabs.forEach((t, i) => t.addEventListener('click', () => rail.scrollTo({ left: i * rail.clientWidth, behavior: still.matches ? 'instant' : 'smooth' })));
}

// ---- From an image into its case -----------------------------------------
// The clicked image grows until it is the screen; the case opens with the same
// image already up (see base.njk), which then settles into place as its hero.
const SWIFT = 'cubic-bezier(0.7, 0, 0.15, 1)';
const box = (r) => ({ left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
for (const link of document.querySelectorAll('[data-into]')) {
  // Fetch the case while the pointer is still on its way.
  link.addEventListener('pointerenter', () => {
    if ($(`link[rel=prefetch][href="${link.pathname}"]`)) return;
    document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href: link.pathname }));
  });
  link.addEventListener('click', async (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || still.matches) return;
    e.preventDefault();
    if ($('.into')) return;
    const img = $('img', link), big = img.cloneNode();
    big.className = 'into';
    const look = JSON.parse(link.dataset.into);
    if (look.as?.includes('cutout')) big.classList.add('is-cutout');
    // The average colour of the picture, in case the next page has to wait for it.
    let tone = '#fff';
    try {
      const dot = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d');
      dot.fillStyle = tone; dot.fillRect(0, 0, 1, 1); dot.drawImage(img, 0, 0, 1, 1);
      if (!look.as?.includes('cutout')) tone = `rgb(${[...dot.getImageData(0, 0, 1, 1).data.slice(0, 3)]})`;
    } catch { /* white will do */ }
    big.style.backgroundColor = tone;
    document.body.append(big);
    link.closest('.hero')?.classList.add('is-leaving');
    const grown = big.animate([{ ...box(link.getBoundingClientRect()), objectPosition: '50% 50%' }, { ...box({ left: 0, top: 0, width: innerWidth, height: innerHeight }), objectPosition: look.pos }], { duration: 850, easing: SWIFT, fill: 'both' }).finished;
    // Never hold the visitor back if the browser is too busy to animate.
    await Promise.race([grown, new Promise((ok) => setTimeout(ok, 1400))]);
    try { sessionStorage.setItem('into', JSON.stringify({ path: link.pathname, src: img.getAttribute('src'), tone, ...look })); } catch { /* the case simply opens */ }
    // Lets the browser keep this picture up until the case is ready to take over.
    const hold = document.createElement('style');
    hold.id = 'hold';
    hold.textContent = '@view-transition { navigation: auto }';
    document.head.append(hold);
    location.href = link.href;
  });
}
// Coming back with the back button finds the page as it was left: tidy it.
addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  $('.into')?.remove();
  $('#hold')?.remove();
  $('.is-leaving')?.classList.remove('is-leaving');
});
{
  const big = $('html > .into'), goal = $('.stage-hero > img, .sheet-pics img');
  if (big && (!goal || still.matches)) big.remove();
  else if (big) {
    const paper = getComputedStyle(document.body).backgroundColor;
    // Everything but the picture waits behind plain paper.
    const veil = document.createElement('div');
    veil.className = 'into';
    veil.style.cssText = `z-index:99;background:${paper === 'rgba(0, 0, 0, 0)' ? '#fff' : paper}`;
    document.documentElement.append(veil);
    const ready = Promise.race([Promise.all([window.landed, goal.decode(), document.fonts.ready]), new Promise((ok) => setTimeout(ok, 1500))]).catch(() => {});
    ready.then(async () => {
      const full = { left: 0, top: 0, width: innerWidth, height: innerHeight }, place = goal.getBoundingClientRect();
      // On the full-screen heroes the picture hardly moves: facts and squares come at
      // once. In the printed layout it has a way to go, and the words follow it.
      const near = !!goal.closest('.stage');
      const move = near ? { duration: 480, easing: 'cubic-bezier(0.3, 0, 0.1, 1)', fill: 'both' } : { duration: 800, easing: 'cubic-bezier(0.5, 0, 0.15, 1)', fill: 'both' };
      veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: near ? 300 : 400, delay: near ? 0 : 450, fill: 'both' });
      const limit = (ms) => new Promise((ok) => setTimeout(ok, ms));
      const moved = big.animate([box(full), box(place)], move).finished;
      await Promise.race([near ? limit(200) : moved, limit(1500)]);
      // The page's own picture is underneath, with whatever stands on it.
      await Promise.race([big.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'both' }).finished, limit(700)]);
      big.remove(); veil.remove();
    });
  }
}

// ---- About: painted doors, and the garden behind them --------------------
const gate = $('[data-gate]');
if (gate) {
  const slot = gate.parentElement, root = document.documentElement;
  const garden = $('[data-garden]'), scene = $('[data-scene]'), unlock = $('[data-unlock]'), lock = $('[data-lock]');
  const page = document.querySelectorAll('.nav, .kmenu, .story, .footer');
  const wait = (ms) => new Promise((ok) => setTimeout(ok, still.matches ? 0 : ms));
  let busy = false, open = false;
  // Where the doorway stands in the page, as distances from the edges of the screen.
  const measure = () => {
    const r = slot.getBoundingClientRect();
    for (const [k, v] of [['t', r.top], ['r', gate.clientWidth - r.right], ['b', gate.clientHeight - r.bottom], ['l', r.left]]) gate.style.setProperty(`--${k}`, `${v}px`);
  };
  const centre = () => { garden.scrollLeft = (garden.scrollWidth - garden.clientWidth) / 2; };
  // The picture is a different size in the page and on the screen; carry it over.
  const grow = (from, to, backwards) => {
    if (still.matches) return;
    const small = { transformOrigin: '0 0', transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})` };
    scene.animate(backwards ? [{ transformOrigin: '0 0', transform: 'none' }, small] : [small, { transformOrigin: '0 0', transform: 'none' }], { duration: 1200, delay: backwards ? 0 : 260, easing: 'cubic-bezier(0.65, 0, 0.2, 1)', fill: 'both' });
  };

  unlock.addEventListener('click', async () => {
    if (busy || open) return;
    busy = open = true;
    $('[data-key3d]', unlock).dispatchEvent(new Event('turn'));
    await wait(650);
    scene.style.transform = '';
    centre();
    const small = scene.getBoundingClientRect();
    root.classList.add('is-locked');
    gate.classList.add('is-full');
    measure();
    centre();
    const big = scene.getBoundingClientRect();
    gate.offsetWidth;
    gate.classList.add('is-moving', 'is-ajar');
    grow(small, big);
    await wait(260);
    gate.classList.add('is-wide');
    for (const el of page) el.inert = true;
    await wait(1250);
    scene.getAnimations().forEach((a) => a.cancel());
    garden.inert = false;
    lock.hidden = false;
    lock.focus({ focusVisible: false });
    busy = false;
  });

  lock.addEventListener('click', async () => {
    if (busy || !open) return;
    busy = true;
    lock.hidden = true;
    garden.inert = true;
    scene.style.transform = '';
    // The screen may have changed since: find the place in the page again.
    gate.classList.remove('is-moving');
    measure();
    const big = scene.getBoundingClientRect(), r = slot.getBoundingClientRect(), w = Math.max(r.width + 28, r.height * 1.755 + 28);
    gate.offsetWidth;
    gate.classList.add('is-moving');
    grow({ left: r.left + (r.width - w) / 2, top: r.top + (r.height - w / 1.7546) * 0.8, width: w }, big, true);
    gate.classList.remove('is-wide');
    await wait(420);
    gate.classList.remove('is-ajar');
    await wait(1350);
    gate.classList.remove('is-full', 'is-moving');
    scene.getAnimations().forEach((a) => a.cancel());
    root.classList.remove('is-locked');
    for (const el of page) el.inert = false;
    unlock.focus({ preventScroll: true, focusVisible: false });
    busy = open = false;
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open && !$('dialog[open]')) lock.click(); });
  gate.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || still.matches || !open || busy) return;
    scene.style.transform = `translate3d(${(e.clientX / innerWidth - 0.5) * -20}px, ${(e.clientY / innerHeight - 0.5) * -12}px, 0)`;
  });
}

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
  // The middle of the picture stays clear, and so does the menu.
  const quiet = (x, y) => (Math.abs((x + 0.5) / cols - 0.5) < 0.17 && (y + 0.5) / rows < 0.8)
    || (y * size < 56 && Math.abs((x + 0.5 - cols / 2) * size) < 118 + size / 2);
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
  const slides = [...deck.querySelectorAll('.slide')], prev = $('[data-prev]'), next = $('[data-next]'), tick = $('[data-tick]');
  // Where the browser can tie the pictures to the scroll itself, leave it to it.
  const native = CSS.supports('animation-timeline: view()');
  let now = -1, turning = 0, before = 0;
  // Most slides are one page of the scroll. A slide with columns stays put for
  // as many pages as it has columns, and shows one more on each.
  const starts = [], pages = [];
  for (const s of slides) {
    const run = s.closest('.slide-run'), steps = run ? +run.dataset.steps : 1;
    starts.push(pages.length);
    for (let k = 0; k < steps; k++) pages.push(slides.indexOf(s));
    if (!run) continue;
    run.style.setProperty('--steps', steps);
    for (let k = 0; k < steps; k++) { const stop = document.createElement('i'); stop.style.left = `${k * 100 / steps}%`; run.append(stop); }
  }
  // Everything that slides in, in reading order. Full-bleed pictures stay put.
  for (const s of slides) {
    s.querySelectorAll('.slide-text > :not(ul, dl, .slide-columns), .slide-cards figure, .slide-say figure, .slide-ending figure, .slide-columns > div > *, .slide-words > li, .slide-results > div, .next > *').forEach((el, i) => { el.dataset.in = ''; el.style.setProperty('--i', i); });
    s.querySelectorAll('.slide-columns > div').forEach((col, c) => [...col.children].forEach((el, r) => el.style.setProperty('--i', c ? r : 1 + r)));
  }
  deck.classList.add('is-live');
  const update = () => {
    const at = deck.scrollLeft / deck.clientWidth;
    if (!native && !still.matches) slides.forEach((s, i) => { if (Math.abs(starts[i] - at) < 1.2) s.style.setProperty('--p', (starts[i] - at).toFixed(4)); });
    slides.forEach((s, i) => {
      const end = (starts[i + 1] ?? pages.length) - 1, off = Math.max(starts[i] - at, at - end, 0), here = s.classList.contains('is-here');
      if (!here && off < 0.62) { s.style.setProperty('--from', at > before ? '48px' : '-48px'); s.offsetWidth; s.classList.add('is-here'); }
      else if (here && off > 0.98) s.classList.remove('is-here');
    });
    before = at;
    tick.style.transform = `scaleX(${(at + 1) / pages.length})`;
    // On its way to a column, the column need not wait for the scroll.
    const page = Math.round(at), i = pages[page], lead = turning && pages[goal] === i ? goal : page;
    slides[i].querySelectorAll('.slide-columns > div').forEach((col, c) => {
      col.classList.toggle('is-on', c <= lead - starts[i]);
      col.classList.toggle('is-now', c === lead - starts[i]);
    });
    if (page === now) return;
    if (pages[now] === i) slides[i].scrollTop = 0;
    now = page;
    document.documentElement.classList.toggle('is-past', i > 0);
    $('[data-title]').textContent = slides[i].dataset.name;
    prev.disabled = page === 0;
    next.disabled = page === pages.length - 1;
    // The pictures of the next pages are ready before they are needed.
    for (const s of slides.slice(i, i + 3)) for (const img of s.querySelectorAll('img')) img.decode().catch(() => {});
  };
  // The page turn is drawn here, so that pictures, words and page move in the
  // same frame. The browser's own smooth scroll runs ahead of the script.
  let goal = 0;
  // Quick to answer, long to settle: cubic-bezier(0.5, 0, 0.1, 1), solved for time.
  const glide = (s) => { let a = 0, b = 1; for (let i = 0; i < 22; i++) { const m = (a + b) / 2, x = 1.5 * m * (1 - m) ** 2 + 0.3 * m * m * (1 - m) + m ** 3; if (x < s) a = m; else b = m; } return 3 * a * a * (1 - a) + a ** 3; };
  const stop = () => { cancelAnimationFrame(turning); turning = 0; deck.style.scrollSnapType = ''; };
  const go = (i) => {
    goal = Math.max(0, Math.min(pages.length - 1, i));
    const from = deck.scrollLeft, by = goal * deck.clientWidth - from;
    if (still.matches) { deck.scrollTo({ left: from + by, behavior: 'instant' }); return; }
    if (Math.abs(by) < 1) return;
    cancelAnimationFrame(turning);
    deck.style.scrollSnapType = 'none';
    // Between two columns nothing travels, so the wait is shorter.
    const time = pages[goal] === pages[now] ? 650 : 1050;
    let start;
    const step = (t) => {
      start ??= t;
      const s = Math.min(1, (t - start) / time), ease = glide(s);
      deck.scrollLeft = from + by * ease;
      update();
      if (s < 1) turning = requestAnimationFrame(step); else stop();
    };
    turning = requestAnimationFrame(step);
  };
  const turn = (d) => go((turning ? goal : now) + d);
  deck.addEventListener('scroll', () => { if (!turning) update(); }, { passive: true });
  deck.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' && turning) stop(); });
  addEventListener('resize', () => { const i = turning ? goal : now; stop(); deck.scrollTo({ left: i * deck.clientWidth, behavior: 'instant' }); });
  prev.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1, Home: -99, End: 99 }[e.key];
    if (!d) return;
    e.preventDefault();
    turn(d);
  });
  // One push of the wheel or trackpad, one slide. What follows a push is only
  // its momentum, until it fades or grows again. Sideways scrolling stays native.
  let sum = 0, last = 0, size = 0, spent = false;
  deck.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const s = slides[pages[now]], force = Math.abs(e.deltaY);
    if (!turning && s.scrollHeight > s.clientHeight + 2 && (e.deltaY > 0 ? s.scrollTop + s.clientHeight < s.scrollHeight - 2 : s.scrollTop > 2)) return;
    e.preventDefault();
    const quiet = e.timeStamp - last > 160;
    if (quiet) sum = 0;
    if (quiet || (!turning && force > size * 1.5 + 6)) spent = false;
    last = e.timeStamp;
    size = force;
    if (spent || turning) return;
    sum += e.deltaY;
    if (Math.abs(sum) < 30) return;
    turn(Math.sign(sum));
    sum = 0;
    spent = true;
  }, { passive: false });
  update();
}

// ---- Lines that cross a picture ------------------------------------------
// White where a line lies over the picture, dark on the paper: a white copy of
// the words, cut to the picture's edges.
for (const say of document.querySelectorAll('.sheet-tall .sheet-say, .sheet-four .sheet-say')) {
  const pic = say.parentElement.querySelector('figure');
  if (pic.closest('.is-cutout, .is-wide')) continue;
  const light = document.createElement('span');
  light.className = 'say-light';
  light.ariaHidden = 'true';
  light.innerHTML = say.innerHTML;
  say.append(light);
  say.classList.add('is-cut');
  const cut = () => {
    const a = say.getBoundingClientRect(), b = pic.getBoundingClientRect();
    light.style.clipPath = `inset(${b.top - a.top}px ${a.right - b.right}px ${a.bottom - b.bottom}px ${b.left - a.left}px)`;
  };
  new ResizeObserver(cut).observe(pic);
  new ResizeObserver(cut).observe(say);
}
