/* System Builder Lab — v5 interactions. No libraries. Every effect respects reduced motion. */
(() => {
  /* ---------- Colour themes (preview) ---------- */
  const THEMES = {
    apple:    { th: 'น้ำเงิน Apple',  en: 'Apple blue',     brand: '#0071e3', blue: '#0071e3', hover: '#0077ed', link: '#0066cc', dark: '#2997ff' },
    dusty:    { th: 'ฟ้าหม่น',        en: 'Dusty blue',     brand: '#5b7fb5', blue: '#5476a8', hover: '#4e6d9b', link: '#5476a8', dark: '#8fb0e0' },
    peri:     { th: 'น้ำเงินพาสเทล',  en: 'Periwinkle',     brand: '#7179d6', blue: '#656cc0', hover: '#5e65b3', link: '#656cc0', dark: '#9da3ec' },
    sky:      { th: 'ฟ้าใส',          en: 'Soft sky',       brand: '#4a93cf', blue: '#3c78a9', hover: '#38719f', link: '#3c78a9', dark: '#7db8e8' },
    bluegrey: { th: 'เทาอมฟ้า',       en: 'Blue grey',      brand: '#6c7f97', blue: '#64768c', hover: '#5d6e83', link: '#64768c', dark: '#a3b3c7' },
    lavender: { th: 'ม่วงเทา',        en: 'Lavender grey',  brand: '#8580b8', blue: '#736fa0', hover: '#6b6795', link: '#736fa0', dark: '#b3aee0' },
    powder:   { th: 'ฟ้าพาสเทลอ่อน',  en: 'Powder blue',    brand: '#8fb4e3', blue: '#5e7695', hover: '#576d8a', link: '#5e7695', dark: '#a9c7ee' },
    /* Dark blue for the buttons and logo only (pages stay white), for comparison. */
    navy:     { th: 'กรมท่า (สีเว็บเดิม)', en: 'Navy (old site)', brand: '#0F2540', blue: '#0F2540', hover: '#1a3a63', link: '#1a4c8a', dark: '#7fa8e0' },
    deep:     { th: 'น้ำเงินเข้ม',      en: 'Deep blue',      brand: '#1E3A8A', blue: '#1E3A8A', hover: '#2647a3', link: '#1E3A8A', dark: '#8fb0ff' },
    royal:    { th: 'น้ำเงินเว็บเดิม',  en: 'Old site blue',  brand: '#1B6CF8', blue: '#1B6CF8', hover: '#1557d0', link: '#1557d0', dark: '#5aa2ff' },
  };
  /* Brand colour is Apple blue, set in site.css. ?theme=<key> is kept only for the
     colour comparison page (logo-options/compare.html). */
  const rootEl = document.documentElement;
  try { localStorage.removeItem('sbl-theme'); } catch (e) {}
  const t = THEMES[new URLSearchParams(location.search).get('theme')];
  if (t) [['--brand', t.brand], ['--blue', t.blue], ['--blue-hover', t.hover], ['--link', t.link], ['--link-dark', t.dark]].forEach(([v, c]) => rootEl.style.setProperty(v, c));

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Global nav flyouts (hover on desktop, click + keyboard everywhere) ---------- */
  const scrim = $('.curtain'), gnavEl = $('.gnav');
  let openFly = null, closeTimer;
  const setFly = (btn) => {
    // Several nav items share one flyout panel, so open panels by id, not per item.
    $$('.gnav [data-fly]').forEach(b => b.setAttribute('aria-expanded', b === btn));
    $$('.flyout').forEach(p => p.classList.toggle('open', !!btn && p.id === btn.dataset.fly));
    openFly = btn;
    scrim?.classList.toggle('on', !!btn);
    gnavEl?.classList.toggle('flyout-open', !!btn);
  };
  $$('.gnav [data-fly]').forEach(btn => {
    const panel = $('#' + btn.dataset.fly);
    const enter = () => { clearTimeout(closeTimer); setFly(btn); };
    const leave = () => { closeTimer = setTimeout(() => setFly(null), 160); };
    btn.addEventListener('mouseenter', enter);
    btn.addEventListener('mouseleave', leave);
    panel?.addEventListener('mouseenter', () => clearTimeout(closeTimer));
    panel?.addEventListener('mouseleave', leave);
    // Like apple.com: a click opens the page. Hover (mouse) or ArrowDown (keyboard) shows the flyout.
    // On touch screens there is no hover, so the first tap shows the flyout and the second tap opens the page.
    let touch = false;
    btn.addEventListener('pointerdown', e => { touch = e.pointerType === 'touch'; });
    btn.addEventListener('click', e => { if (touch && openFly !== btn) { e.preventDefault(); setFly(btn); } });
    btn.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setFly(btn); panel?.querySelector('a')?.focus(); }
    });
  });
  scrim?.addEventListener('click', () => setFly(null));

  /* ---------- Mobile menu ---------- */
  const burger = $('.gnav-burger'), mnav = $('.mnav'), gnav = $('.gnav');
  burger?.addEventListener('click', () => {
    const open = !mnav.classList.contains('open');
    if (open) mnav.style.top = gnav.getBoundingClientRect().bottom + 'px';
    mnav.classList.toggle('open', open);
    gnav.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    setFly(null);
    if (mnav?.classList.contains('open')) burger.click();
  });


  /* ---------- Phones: footer sections open on tap (like apple.com ≤833px) ---------- */
  const mqFoot = matchMedia('(max-width:833px)');
  const footBtns = $$('.fcol-btn');
  const syncFoot = () => footBtns.forEach(b => mqFoot.matches
    ? b.setAttribute('aria-expanded', b.closest('.fcol').classList.contains('open'))
    : b.removeAttribute('aria-expanded'));
  footBtns.forEach(b => b.addEventListener('click', () => {
    if (!mqFoot.matches) return;
    b.closest('.fcol').classList.toggle('open'); syncFoot();
  }));
  mqFoot.addEventListener('change', syncFoot); syncFoot();

  /* ---------- Phones: local nav links fold into a ⌄ menu (like Apple product pages) ---------- */
  $$('.lnav').forEach(nav => {
    const links = $$('.lnav-links a:not(.btn)', nav);
    if (!links.length) return;
    const menu = document.createElement('div');
    menu.className = 'lnav-menu'; menu.id = 'lnav-menu';
    links.forEach(a => { const c = a.cloneNode(true); c.removeAttribute('aria-current'); menu.appendChild(c); });
    const btn = document.createElement('button');
    btn.className = 'lnav-toggle'; btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'lnav-menu');
    btn.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Section menu' : 'เมนูหัวข้อ');
    btn.innerHTML = '<svg viewBox="0 0 12 12"><path d="M1.5 4l4.5 4.5L10.5 4"/></svg>';
    $('.lnav-title', nav).after(btn);
    nav.appendChild(menu);
    const set = on => { nav.classList.toggle('open', on); btn.setAttribute('aria-expanded', on); };
    btn.addEventListener('click', () => set(!nav.classList.contains('open')));
    menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  // very tall blocks (e.g. the works grid) can never be 15% on screen, so they reveal as soon as any part shows
  const ioTall = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); ioTall.unobserve(e.target); }
  }), { threshold: 0 });
  $$('.reveal, .rise, .cx-ba, .kx-demo, .kx-flow, .kx-bars, .kx-chatbox, .db-lap').forEach(el => reduce ? el.classList.add('in') : (el.offsetHeight > innerHeight * 3 ? ioTall : io).observe(el));

  /* ---------- Statement: words light up as you scroll ---------- */
  $$('.statement').forEach(el => {
    const words = el.textContent.trim().split(/(\s+)/);
    el.innerHTML = words.map(w => /\s+/.test(w) ? w : `<span class="w">${w}</span>`).join('');
    if (reduce) return;
    const spans = $$('.w', el);
    const tick = () => {
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .35)));
      const n = Math.round(p * spans.length);
      spans.forEach((s, i) => s.classList.toggle('lit', i < n));
    };
    addEventListener('scroll', tick, { passive: true }); tick();
  });

  /* ---------- Highlights gallery: autoplay with pause, progress dots ---------- */
  $$('.gallery').forEach(g => {
    const track = $('.g-track', g), cards = $$('.g-card:not(.g-clone)', g), dots = $$('.g-dots button', g), play = $('.g-play', g);
    const DUR = 6000;
    let i = 0, playing = !reduce, t0 = performance.now(), raf;
    const label = { th: ['หยุด', 'เล่น'], en: ['Pause', 'Play'] }[document.documentElement.lang] || ['Pause', 'Play'];
    const go = (n, smooth = true) => {
      i = (n + cards.length) % cards.length;
      const c = cards[i];
      track.scrollTo({ left: c.offsetLeft - (track.clientWidth - c.clientWidth) / 2, behavior: smooth && !reduce ? 'smooth' : 'instant' });
      dots.forEach((d, k) => { d.setAttribute('aria-current', k === i); d.style.setProperty('--p', 0); });
      t0 = performance.now();
    };
    // small row under the big cards (Apple style): moves one tile each time the big row moves one card
    const row = $('.rv-row', g), tiles = row ? [...row.children].filter(x => !x.classList.contains('rv-clone')) : [];
    let syncing = false;
    const syncRow = (smooth = true) => {
      if (!row || !tiles.length) return;
      const tile = tiles[i % tiles.length];
      syncing = true; clearTimeout(row._s); row._s = setTimeout(() => { syncing = false; }, 700);
      row.scrollTo({ left: tile.offsetLeft - (row.clientWidth - tile.clientWidth) / 2, behavior: smooth && !reduce ? 'smooth' : 'instant' });
    };
    const go0 = go;
    const loop = now => {
      if (playing) {
        const p = Math.min(1, (now - t0) / DUR);
        dots[i]?.style.setProperty('--p', p);
        if (p >= 1) goBoth(i + 1);
      }
      raf = requestAnimationFrame(loop);
    };
    const setPlay = on => {
      playing = on; t0 = performance.now() - (parseFloat(dots[i]?.style.getPropertyValue('--p')) || 0) * DUR;
      play.innerHTML = on ? '<svg viewBox="0 0 14 14"><rect x="2" y="1" width="3.5" height="12" rx="1"/><rect x="8.5" y="1" width="3.5" height="12" rx="1"/></svg>'
                          : '<svg viewBox="0 0 14 14"><path d="M3 1.5v11a.8.8 0 0 0 1.2.7l9-5.5a.8.8 0 0 0 0-1.4l-9-5.5A.8.8 0 0 0 3 1.5z"/></svg>';
      play.setAttribute('aria-label', on ? label[0] : label[1]);
    };
    const goBoth = (n, smooth = true) => { go0(n, smooth); syncRow(smooth); };
    dots.forEach((d, k) => d.addEventListener('click', () => goBoth(k)));
    if (row) {
      let rs; row.addEventListener('scroll', () => { if (syncing) return; clearTimeout(rs); rs = setTimeout(() => {
        const mid = row.scrollLeft + row.clientWidth / 2, d = c => Math.abs(c.offsetLeft + c.clientWidth / 2 - mid);
        let best = 0; tiles.forEach((c, k) => { if (d(c) < d(tiles[best])) best = k; });
        if (best !== i % tiles.length) go0(best);
      }, 140); }, { passive: true });
    }
    play.addEventListener('click', () => setPlay(!playing));
    // user swipes: follow the card nearest the centre
    let st; track.addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(() => {
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0; cards.forEach((c, k) => { if (Math.abs(c.offsetLeft + c.clientWidth / 2 - mid) < Math.abs(cards[best].offsetLeft + cards[best].clientWidth / 2 - mid)) best = k; });
      if (best !== i) { i = best; dots.forEach((d, k) => { d.setAttribute('aria-current', k === i); d.style.setProperty('--p', 0); }); t0 = performance.now(); syncRow(); }
    }, 120); }, { passive: true });
    // only play while visible
    new IntersectionObserver(([e]) => { if (!e.isIntersecting && playing) setPlay(false); else if (e.isIntersecting && !reduce && !g.dataset.paused) setPlay(true); }, { threshold: .4 }).observe(g);
    play.addEventListener('click', () => { g.dataset.paused = playing ? '' : '1'; });
    let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { go0(i, false); syncRow(false); }, 150); });
    addEventListener('load', () => { go0(i, false); syncRow(false); });
    setPlay(playing); goBoth(0, false); raf = requestAnimationFrame(loop);
  });

  /* ---------- Pinned before/after ---------- */
  $$('.pin').forEach(pin => {
    const copies = $$('.pin-copy > div', pin), chips = $$('.chip', pin);
    chips.forEach(c => { c.style.left = c.dataset.x + '%'; c.style.top = c.dataset.y + '%'; c.style.transform = `rotate(${c.dataset.r || 0}deg)`; });
    const tick = () => {
      const r = pin.getBoundingClientRect();
      const p = reduce ? 1 : Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      const stage = p < .34 ? 0 : p < .67 ? 1 : 2;
      copies.forEach((c, k) => c.classList.toggle('on', k === stage));
      chips.forEach(c => {
        const pull = Math.min(1, Math.max(0, (p - .3) / .4));
        const dx = (50 - parseFloat(c.dataset.x)) * pull * 0.9, dy = (46 - parseFloat(c.dataset.y)) * pull * 0.9;
        c.style.transform = `translate(${dx * 7.6}px, ${dy * 3.8}px) rotate(${(c.dataset.r || 0) * (1 - pull)}deg) scale(${1 - pull * .25})`;
      });
      pin.classList.toggle('done', stage === 2);
    };
    if (!reduce) addEventListener('scroll', tick, { passive: true });
    tick();
  });

  /* ---------- Why-us tabs ---------- */
  $$('.why').forEach(w => {
    const tabs = $$('.why-tab', w), panels = $$('.why-panel > div', w);
    const sel = k => { tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === k); t.tabIndex = j === k ? 0 : -1; }); panels.forEach((p, j) => p.classList.toggle('on', j === k)); };
    tabs.forEach((t, k) => {
      t.addEventListener('click', () => sel(k));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); sel((k + 1) % tabs.length); tabs[(k + 1) % tabs.length].focus(); }
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); sel((k - 1 + tabs.length) % tabs.length); tabs[(k - 1 + tabs.length) % tabs.length].focus(); }
      });
    });
    sel(0);
  });

  /* ---------- Closer-look dialogs ---------- */
  $$('[data-sheet]').forEach(b => b.addEventListener('click', () => $('#' + b.dataset.sheet)?.showModal()));
  $$('dialog.sheet').forEach(d => {
    $('.sheet-close', d)?.addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
  });
})();


/* v6.16 consulting tile: one row of same-size cards, swipe or arrows (no 3D layers) */
(() => {
  const flow = document.querySelector('.pl-flow');
  if (!flow) return;
  const cards = [...flow.querySelectorAll('.pl-card')];
  const nav = flow.nextElementSibling, dotsEl = nav.querySelector('.pl-dots');
  const [prev, next] = nav.querySelectorAll('button');
  dotsEl.innerHTML = cards.map(() => '<i></i>').join('');
  const dots = [...dotsEl.children];
  const step = () => cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : flow.clientWidth;
  const max = () => flow.scrollWidth - flow.clientWidth - 2;
  function mark() {
    const i = flow.scrollLeft >= max() ? cards.length - 1 : Math.round(flow.scrollLeft / step());
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
    prev.disabled = flow.scrollLeft <= 2; next.disabled = flow.scrollLeft >= max();
  }
  const go = d => flow.scrollBy({ left: d * step(), behavior: 'smooth' });
  prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
  flow.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
  let tm; flow.addEventListener('scroll', () => { clearTimeout(tm); tm = setTimeout(mark, 60); });
  addEventListener('resize', mark); mark();
})();

/* v6.11 automation tile: logo pairs, swipe or arrows */
(() => {
  const car = document.querySelector('.ab-car');
  if (!car) return;
  const track = car.querySelector('.ab-track'), slides = [...track.children];
  const dotsEl = car.querySelector('.ab-dots');
  dotsEl.innerHTML = slides.map(() => '<i></i>').join('');
  const dots = [...dotsEl.children];
  const cur = () => Math.round(track.scrollLeft / track.clientWidth);
  const mark = () => { const i = cur(); dots.forEach((d, k) => d.classList.toggle('on', k === i)); slides.forEach((s, k) => s.setAttribute('aria-hidden', k !== i)); };
  const go = d => { const n = slides.length, i = (cur() + d + n) % n; track.scrollTo({ left: i * track.clientWidth }); };
  car.querySelectorAll('.ab-nav button').forEach(b => b.addEventListener('click', () => go(+b.dataset.d)));
  track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
  let t; track.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(mark, 60); });
  mark();
})();

/* v6.13 website tile: load our live homepage into the device screens when the tile comes near.
   Never inside a frame, so the page does not load itself again and again. */
(function () {
  if (window.self !== window.top) {
    document.documentElement.classList.add('embed');
    /* inside the device screen: the hero fills exactly one screen, nothing below it */
    var hero = document.querySelector('.tiles > .tile');
    var fit = function () { if (hero) { hero.style.minHeight = ''; var h = innerHeight - hero.getBoundingClientRect().top - scrollY; if (h > hero.offsetHeight) hero.style.minHeight = h + 'px'; } };
    fit(); addEventListener('resize', fit); addEventListener('load', fit);
    /* fonts and the ribbon can settle after load: measure again, or a white strip stays under the hero */
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    if ('ResizeObserver' in window) { var ro = new ResizeObserver(fit); [document.body, document.querySelector('.ribbon'), hero].forEach(function (el) { if (el) ro.observe(el); }); }
    return;
  }
  var frames = document.querySelectorAll('.wd-live[data-src]');
  if (!frames.length) return;
  function load() { frames.forEach(function (f) { if (!f.src) f.src = f.getAttribute('data-src'); }); }
  if (!('IntersectionObserver' in window)) { load(); return; }
  var io = new IntersectionObserver(function (es) {
    if (es.some(function (e) { return e.isIntersecting; })) { load(); io.disconnect(); }
  }, { rootMargin: '300px 0px' });
  io.observe(frames[0].closest('.wd-stage'));
})();

/* v6.17 blog: category filter on the blog page; table of contents + reading progress on articles */
(() => {
  const chips = document.querySelectorAll('.bx-chips button');
  if (chips.length) {
    const items = document.querySelectorAll('[data-cat]');
    chips.forEach(b => b.addEventListener('click', () => {
      chips.forEach(x => x.setAttribute('aria-pressed', x === b));
      const c = b.dataset.f;
      items.forEach(it => { it.hidden = c !== 'all' && it.dataset.cat !== c; });
    }));
    /* blog/index.html#automation (the category link in an article) opens with that category chosen */
    const pick = [...chips].find(b => '#' + b.dataset.f === location.hash);
    if (pick) pick.click();
  }
  const text = document.querySelector('.po-text');
  if (!text) return;
  const bar = document.querySelector('.po-prog');
  const links = [...document.querySelectorAll('.po-toc a')];
  const heads = links.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
  const det = document.querySelector('.po-toc details');
  if (det && matchMedia('(max-width:1068px)').matches) det.open = false;
  let ticking = false;
  function upd() {
    ticking = false;
    const r = text.getBoundingClientRect(), total = r.height - innerHeight * .6;
    if (bar) bar.style.transform = `scaleX(${Math.min(1, Math.max(0, -r.top / Math.max(total, 1)))})`;
    let cur = 0; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 140) cur = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === cur));
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
  upd();
})();

/* ---------- Consulting page (cx-): Apple product-page interactions ---------- */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // Hero: the plan tilts up and grows as you scroll (like the product held up in the hero)
  $$('[data-lift] .paper').forEach(doc => {
    if (reduce) return;
    const tick = () => {
      const r = doc.parentElement.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, 1 - (r.top - innerHeight * .25) / (innerHeight * .6)));
      doc.style.transform = `rotateX(${(1 - p) * 22}deg) scale(${.9 + p * .1}) translateY(${(1 - p) * 30}px)`;
    };
    addEventListener('scroll', tick, { passive: true }); tick();
  });
  // Closer look: "+" pills open a note and light up that part of the plan
  $$('[data-look]').forEach(list => {
    const doc = list.parentElement.querySelector('.pd');
    const items = $$('li', list);
    const open = li => {
      items.forEach(x => { x.classList.toggle('open', x === li); $('.cx-pill', x).setAttribute('aria-expanded', x === li); });
      doc.classList.toggle('focus', !!li);
      $$('[data-part]', doc).forEach(el => el.classList.toggle('hl', !!li && el.dataset.part === $('.cx-pill', li).dataset.show));
    };
    items.forEach(li => {
      const pt = $('.cx-pt', li); pt.dataset.h = $('.cx-pl', li).textContent;
      $('.cx-pill', li).addEventListener('click', () => open(li));
      pt.addEventListener('click', () => open(null));
    });
  });
  // Sticky story: the example plan on the right follows the paragraph you are reading
  $$('[data-story]').forEach(st => {
    const blocks = $$('.cx-sb', st), cards = $$('.cx-sc', st);
    const set = i => { blocks.forEach((b, k) => b.classList.toggle('on', k === i)); cards.forEach((c, k) => c.classList.toggle('on', k === i)); };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) set(+e.target.dataset.i); }), { rootMargin: '-45% 0px -45% 0px' });
    blocks.forEach(b => io.observe(b)); set(0);
  });
  // Tabs
  $$('[data-tabs]').forEach(t => {
    const btns = $$('[role=tab]', t), panels = $$('.cx-panel', t);
    btns.forEach((b, k) => b.addEventListener('click', () => {
      btns.forEach((x, j) => x.setAttribute('aria-selected', j === k));
      panels.forEach((p, j) => p.classList.toggle('on', j === k));
    }));
  });
  // Card row with arrows + "+" dialogs
  $$('[data-row]').forEach(row => {
    const tr = $('.cx-rtrack', row), prev = $('.cx-prev', row), next = $('.cx-next', row);
    const step = () => ($('.cx-wc', tr)?.offsetWidth || 340) + 20;
    const upd = () => { prev.disabled = tr.scrollLeft < 8; next.disabled = tr.scrollLeft + tr.clientWidth > tr.scrollWidth - 8; };
    prev.addEventListener('click', () => tr.scrollBy({ left: -step(), behavior: reduce ? 'instant' : 'smooth' }));
    next.addEventListener('click', () => tr.scrollBy({ left: step(), behavior: reduce ? 'instant' : 'smooth' }));
    tr.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  });
  $$('.cx-open').forEach(b => b.addEventListener('click', () => document.getElementById(b.dataset.dlg)?.showModal()));
  $$('.cx-dlg').forEach(d => {
    $('.cx-x', d).addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
  });
  // Help me choose: three answers -> one suggestion, highlighted in the price cards
  $$('[data-quiz]').forEach(q => {
    const res = JSON.parse(q.dataset.res), out = $('.cx-qres', q), ans = {};
    $$('.cx-q', q).forEach(fs => $$('button', fs).forEach(b => b.addEventListener('click', () => {
      $$('button', fs).forEach(x => x.setAttribute('aria-pressed', x === b));
      ans[fs.dataset.q] = b.dataset.v;
      if (Object.keys(ans).length < 3) return;
      const n = { a: 0, b: 0, c: 0 }; Object.values(ans).forEach(v => n[v]++);
      const pick = n.c >= 2 ? 2 : n.a >= 2 ? 0 : 1;
      $('[data-res-name]', out).textContent = res[pick][0];
      $('[data-res-why]', out).textContent = res[pick][1];
      out.hidden = false;
      $$('.cx-tier').forEach(t => t.classList.toggle('pick', +t.dataset.tier === pick + 1));
    })));
  });
})();

/* v6.43 kit: horizontal step rows with arrows */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-hs]').forEach(w => {
    const tr = w.querySelector('.kx-hs'), [prev, next] = w.querySelectorAll('.cx-arrows button');
    const step = () => (tr.querySelector('.kx-step')?.offsetWidth || 300) + 20;
    const upd = () => { prev.disabled = tr.scrollLeft < 8; next.disabled = tr.scrollLeft + tr.clientWidth > tr.scrollWidth - 8; };
    prev.addEventListener('click', () => tr.scrollBy({ left: -step(), behavior: reduce ? 'instant' : 'smooth' }));
    next.addEventListener('click', () => tr.scrollBy({ left: step(), behavior: reduce ? 'instant' : 'smooth' }));
    tr.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  });
})();

// v6.52/6.54 works grid: filter by category and by package together; a "coming soon" line when nothing matches
document.querySelectorAll('[data-wg]').forEach(grid => {
  const bars = grid.parentElement.querySelectorAll('.kx-wtabs'), empty = grid.querySelector('.kx-wg-empty'), sel = {c: 'all', p: 'all'};
  bars.forEach(bar => bar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    bar.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    sel[bar.dataset.key] = b.dataset.f;
    let n = 0;
    grid.querySelectorAll('.kx-wg-card').forEach(c => { const ok = (sel.c === 'all' || c.dataset.c === sel.c) && (sel.p === 'all' || c.dataset.p === sel.p); c.hidden = !ok; n += ok; });
    empty.hidden = n > 0;
  }));
});

// v6.55 package card "see examples": go to the works grid with that package selected
document.querySelectorAll('[data-pk]').forEach(a => a.addEventListener('click', e => {
  const tab = document.querySelector(`.kx-wtabs-p button[data-f="${a.dataset.pk}"]`); if (!tab) return;
  e.preventDefault(); tab.click(); document.getElementById('work').scrollIntoView({behavior: 'smooth'});
}));

// v6.60 consulting: 3D tilt follows the mouse; plan paper lifts in on scroll
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stack = document.querySelector('.pd-stack');
  if (stack) {
    if (still || !('IntersectionObserver' in window)) stack.classList.add('in');
    else { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { stack.classList.add('in'); o.disconnect(); } }, { threshold: .25 }); o.observe(stack); }
  }
  if (still || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  [['.cx-stage', '.pd-stack']].forEach(([h, t]) => {
    const host = document.querySelector(h), el = host && host.querySelector(t); if (!el) return;
    let raf = 0;
    host.addEventListener('pointermove', e => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = host.getBoundingClientRect();
        el.style.setProperty('--mx', (((e.clientX - r.left) / r.width - .5) * 2).toFixed(3));
        el.style.setProperty('--my', (((e.clientY - r.top) / r.height - .5) * 2).toFixed(3));
      });
    });
    host.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); el.style.setProperty('--mx', 0); el.style.setProperty('--my', 0); });
  });
})();

/* v6.62 hero device carousel: arrows, dots with progress, play/pause, swipe; pauses off-screen and on hover */
(() => {
  document.querySelectorAll('[data-car]').forEach(car => {
    const ui = car.nextElementSibling; if (!ui || !ui.classList.contains('kx-carui')) return;
    const laps = car.querySelectorAll('.kx-lap-s .kx-sl > img'), phs = car.querySelectorAll('.kx-ph .kx-sl > img');
    const dots = ui.querySelectorAll('.kx-dot'), caps = ui.querySelectorAll('.kx-cap'), play = ui.querySelector('.kx-play');
    const n = laps.length, DUR = 5000, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let i = 0, t0 = 0, held = 0, paused = reduce, hover = false, seen = true, raf;
    const setP = p => dots[i] && dots[i].style.setProperty('--p', p);
    const go = k => {
      setP(0); i = (k + n) % n;
      [laps, phs, dots, caps].forEach(list => list.forEach((el, j) => el.classList.toggle('on', j === i)));
      caps.forEach((c, j) => c.tabIndex = j === i ? 0 : -1);
      dots.forEach((d, j) => d.setAttribute('aria-current', j === i ? 'true' : 'false'));
      [laps[(i + 1) % n], phs[(i + 1) % n]].forEach(im => im && (im.loading = 'eager'));
      t0 = performance.now(); held = 0;
    };
    const tick = now => {
      if (paused || hover || !seen) { t0 = now - held; } else { held = now - t0; if (held >= DUR) go(i + 1); }
      setP(Math.min(held / DUR, 1)); raf = requestAnimationFrame(tick);
    };
    const setPaused = v => { paused = v; ui.classList.toggle('kx-car-paused', v); play.setAttribute('aria-label', v ? play.dataset.play : play.dataset.pause); };
    ui.querySelectorAll('.kx-arw').forEach(b => b.addEventListener('click', () => go(i + +b.dataset.d)));
    dots.forEach((d, j) => d.addEventListener('click', () => go(j)));
    play.addEventListener('click', () => setPaused(!paused));
    car.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
    car.addEventListener('pointerleave', () => hover = false);
    let sx = null;
    car.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
    car.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); sx = null; });
    ui.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(x => seen = x.isIntersecting)).observe(car);
    setPaused(paused); go(0); raf = requestAnimationFrame(tick);
  });
})();

/* Contact form (contact.html). Posts JSON as text/plain (no CORS preflight, no CORS preflight) to data-endpoint, the sbl-web Worker /api/contact, which saves it in Airtable; expects {ok:true}; with no endpoint (preview) it only shows the thank-you state. */
(function () {
  var form = document.querySelector('[data-cf]'); if (!form) return; var E = form.elements;
  var th = document.documentElement.lang !== 'en', card = form.parentElement, done = card.querySelector('.cf-done'), t0 = Date.now();
  var T = th ? { service: 'เลือกอย่างน้อย 1 บริการ', message: 'เล่าสั้น ๆ ว่าอยากให้ช่วยเรื่องอะไร', name: 'ใส่ชื่อของคุณ', tel: 'ใส่เบอร์โทรที่ติดต่อได้ (9–10 หลัก)', email: 'รูปแบบอีเมลไม่ถูกต้อง', consent: 'กรุณายินยอมก่อนส่ง', sending: 'กำลังส่ง…', way: { LINE: 'LINE', tel: 'โทรศัพท์', email: 'อีเมล' }, svc: 'บริการที่เลือก: ' }
                : { service: 'Pick at least one service', message: 'Tell us briefly what you need', name: 'Enter your name', tel: 'Enter a phone number we can call (9–10 digits)', email: 'This email does not look right', consent: 'Please agree before sending', sending: 'Sending…', way: { LINE: 'LINE', tel: 'phone', email: 'email' }, svc: 'Services: ' };
  var q = new URLSearchParams(location.search).get('service');
  if (q) q.split(',').forEach(function (v) { var b = form.querySelector('input[name=service][value="' + v + '"]'); if (b) b.checked = true; });
  var lineBox = form.querySelector('[data-show="LINE"]');
  function way() { var r = form.querySelector('input[name=way]:checked'); return r ? r.value : 'LINE'; }
  function syncWay() { lineBox.hidden = way() !== 'LINE'; var em = E.email; em.required = way() === 'email'; }
  form.addEventListener('change', function (e) { if (e.target.name === 'way') syncWay(); if (form.dataset.tried) check(); });
  form.addEventListener('input', function () { if (form.dataset.tried) check(); });
  syncWay();
  function setErr(k, msg, el) {
    var p = form.querySelector('[data-err="' + k + '"]'); if (p) p.textContent = msg || '';
    if (el) { if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); }
    return !msg;
  }
  function check() {
    var ok = true, first = null, f = function (good, k, msg, el, focus) { if (!setErr(k, good ? '' : msg, el)) { ok = false; first = first || focus || el; } };
    var svc = form.querySelectorAll('input[name=service]:checked');
    f(svc.length > 0, 'service', T.service, null, form.querySelector('input[name=service]'));
    f(E.message.value.trim().length >= 5, 'message', T.message, E.message);
    f(E.name.value.trim().length >= 2, 'name', T.name, E.name);
    var digits = E.tel.value.replace(/\D/g, '');
    f(digits.length >= 9 && digits.length <= 12, 'tel', T.tel, E.tel);
    var em = E.email.value.trim();
    f(em ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em) : way() !== 'email', 'email', T.email, E.email);
    f(E.consent.checked, 'consent', T.consent, null, E.consent);
    return { ok: ok, first: first };
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); form.dataset.tried = 1;
    var c = check(); if (!c.ok) { c.first && c.first.focus(); return; }
    if (E.website.value || Date.now() - t0 < 3000) return; // bot
    var data = { services: [].map.call(form.querySelectorAll('input[name=service]:checked'), function (b) { return b.value; }),
      message: E.message.value.trim(), budget: E.budget.value, when: E.when.value, name: E.name.value.trim(), business: E.business.value.trim(),
      tel: E.tel.value.trim(), email: E.email.value.trim(), way: way(), line_id: E.line_id.value.trim(), lang: th ? 'th' : 'en', page: location.pathname,
      consent: true, hp: E.website.value, t: Date.now() - t0 };
    var btn = form.querySelector('.cf-btn'), label = btn.firstChild.textContent, fail = form.querySelector('.cf-fail');
    btn.disabled = true; btn.firstChild.textContent = T.sending; fail.hidden = true;
    // Only the live site sends; local previews show the thank-you state without sending.
    var ep = /(^|\.)systemsbuilderlab\.com$/.test(location.hostname) ? form.dataset.endpoint : '';
    var send = ep ? fetch(ep, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) }).then(function (r) { if (!r.ok) throw r; return r.json(); }).then(function (j) { if (!j || !j.ok) throw j; })
                  : new Promise(function (r) { setTimeout(r, 700); });
    send.then(function () {
      done.querySelector('[data-done-name]').textContent = data.name;
      done.querySelector('[data-done-way]').textContent = T.way[data.way];
      done.querySelector('[data-done-svc]').textContent = T.svc + [].map.call(form.querySelectorAll('input[name=service]:checked'), function (b) { return b.parentElement.querySelector('b').textContent; }).join(' · ');
      done.querySelector('[data-preview]').hidden = !!ep;
      form.hidden = true; done.hidden = false; done.focus();
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }).catch(function () { fail.hidden = false; }).then(function () { btn.disabled = false; btn.firstChild.textContent = label; });
  });
  done.querySelector('.cf-again').addEventListener('click', function () {
    form.reset(); delete form.dataset.tried; syncWay(); t0 = Date.now();
    form.querySelectorAll('[aria-invalid]').forEach(function (x) { x.removeAttribute('aria-invalid'); });
    done.hidden = true; form.hidden = false; form.querySelector('input[name=service]').focus();
  });
})();
