/* Homepage hero artwork (v6.3): three ideas the team is trying on the real page.
   6 = Rubik-style cube, 2 = blocks that float in and click together, 4 = dots flowing into one system.
   Choose with ?hero=6|2|4 or the little switch at the bottom (preview only). Pastel colours change every 1.5 s. */
(() => {
  const box = document.querySelector('.hero-art'); if (!box) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SPRING = 'cubic-bezier(.34,1.8,.5,1)';
  const DEFS = s => `<defs>
  <pattern id="ha-p1" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${s}" height="${s}" style="fill:var(--sa2);--i:0"/><rect width="${s/2}" height="${s}" style="fill:var(--sa1);--i:1"/></pattern>
  <pattern id="ha-p2" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><rect width="${s}" height="${s}" style="fill:var(--sa3);--i:2"/><circle cx="${s/2}" cy="${s/2}" r="${s*.32}" style="fill:var(--sa2);--i:3"/></pattern>
  <pattern id="ha-p3" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="${s}" height="${s}" style="fill:var(--sa3);--i:4"/><rect width="${s/2}" height="${s}" style="fill:var(--sa4);--i:5"/></pattern>
  <pattern id="ha-p4" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><rect width="${s}" height="${s}" style="fill:var(--sa1);--i:6"/><circle cx="${s/2}" cy="${s/2}" r="${s*.32}" style="fill:var(--sa4);--i:7"/></pattern>
  <pattern id="ha-p5" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><rect width="${s}" height="${s}" style="fill:var(--sa2);--i:8"/></pattern>
</defs>`;

  const ART = {
  2: `<svg class="art o2" viewBox="-20 -20 140 140" aria-hidden="true">${DEFS(7)}
  <g class="grp pc">${[['p1',0,2],['p2',1,2],['p4',2,2],['p3',0,1],['p5',1,1],['p2',2,1],['p4',0,0],['p1',1,0],['p3',2,0]].map(([p,x,y]) => `<rect class="blk pc" x="${3+x*32.5}" y="${3+y*32.5}" width="29" height="29" rx="8" fill="url(#ha-${p})"/>`).join('')}</g></svg>`,
  4: `<svg class="art o4" viewBox="-2 0 124 84" aria-hidden="true">
  <g fill="none" stroke="#d2d2d7" stroke-width="1.4" stroke-linecap="round">
    <path id="ha-w1" d="M24 14C38 14 36 42 46 42"/><path id="ha-w2" d="M24 42H46"/><path id="ha-w3" d="M24 70C38 70 36 42 46 42"/>
    <path id="ha-w4" d="M78 42C88 42 86 22 96 22"/><path id="ha-w5" d="M78 42C88 42 86 62 96 62"/></g>
  ${[['w1',0],['w2',.15],['w3',.3]].map(([w,b]) => `<circle r="2.2" style="fill:var(--sa4)"><animateMotion dur="2.6s" begin="${b}s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.36;1" calcMode="linear"><mpath href="#ha-${w}"/></animateMotion><animate attributeName="opacity" dur="2.6s" begin="${b}s" repeatCount="indefinite" values="1;1;0;0" keyTimes="0;.35;.37;1"/></circle>`).join('')}
  ${['w4','w5'].map(w => `<circle r="2.2" style="fill:var(--sa4)"><animateMotion dur="2.6s" begin="0.3s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;.5;.78;1" calcMode="linear"><mpath href="#ha-${w}"/></animateMotion><animate attributeName="opacity" dur="2.6s" begin="0.3s" repeatCount="indefinite" values="0;0;1;1;0;0" keyTimes="0;.49;.5;.77;.79;1"/></circle>`).join('')}
  <circle class="in pc" style="--d:0s;fill:var(--sa1)" cx="14" cy="14" r="10"/>
  <circle class="in pc" style="--d:.15s;fill:var(--sa2)" cx="14" cy="42" r="10"/>
  <circle class="in pc" style="--d:.3s;fill:var(--sa1)" cx="14" cy="70" r="10"/>
  <rect class="hub pc" x="46" y="26" width="32" height="32" rx="10" style="fill:var(--sa4)"/>
  <circle class="out pc" style="fill:var(--sa2)" cx="106" cy="22" r="10"/>
  <circle class="out pc" style="fill:var(--sa1)" cx="106" cy="62" r="10"/></svg>`,
  6: `<div class="rubik"><div class="rk-spin"><div class="rk"></div></div></div>`,
  };
  /* light background tint for each palette, the hero background changes with the picture */
  const BG = ['#f9f4f6', '#faf6f2', '#f3f8f5', '#f3f6fa', '#f6f4fa'];   /* Apple's grey #f5f5f7 with only a touch of colour */
  const PAL = [
  ['#f7b8cc','#ec8bb0','#fde3ec','#d96f9a'], ['#ffd0a8','#ffab70','#fff1b8','#f2c14c'],
  ['#c4ecd5','#7fd0a3','#e6f7ee','#57b884'], ['#cfe3ff','#8fbaf2','#e8f1fc','#5d9bea'], ['#e0d4fb','#b79ce9','#f1ebfd','#9a7fdd'],
];

  function buildRubik(animate) {
  const rk = box.querySelector('.rk'); if (!rk) return;
  const c = parseFloat(getComputedStyle(box.querySelector('.rubik')).getPropertyValue('--c')), g = c * 1.04;
  const COL = {f:'#f7b8cc', k:'#a9cdf7', r:'#a6e3c1', l:'#ffe9a3', u:'#d6c8fa', d:'#ffc9a3'};
  /* no opacity here: opacity flattens 3D in browsers, so pieces grow/shrink instead */
  const T = (ry, x, y, z, rx, rz, sc = 1) => `rotateY(${ry}deg) translate3d(${x}px,${y}px,${z}px) rotateX(${rx}deg) rotateZ(${rz}deg) scale(${sc})`;
  let n = 0;
  for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) for (let x = -1; x <= 1; x++) {
    const el = document.createElement('div'); el.className = 'cb';
    const on = {f: z === 1, k: z === -1, r: x === 1, l: x === -1, u: y === -1, d: y === 1};
    el.innerHTML = Object.keys(COL).map(f => `<i class="${f}${on[f] ? ' on' : ''}" style="--col:${COL[f]}"></i>`).join('');
    const home = T(0, x * g, y * g, z * g, 0, 0, 1);
    el.style.transform = home; rk.appendChild(el);
    if (!animate) continue;
    /* "exploded" cube: every piece moves straight out from the centre, so it always looks tidy */
    const E = (ry, k, sc) => T(ry, x * g * k, y * g * k, z * g * k, 0, 0, sc);
    const top = y === -1, tw = top ? 90 : 0;
    const a = .14 + (y + 1) * .05 + (z + 1) * .015;   /* layer by layer, top first */
    el.animate([
      {offset:0, transform:E(0, 1.6, .86), easing:'ease-in-out'}, {offset:a * .55, transform:E(0, 1.7, .86), easing:'ease-in-out'},
      {offset:a, transform:E(0, 1.6, .86), easing:SPRING}, {offset:a + .14, transform:home},
      {offset:.46, transform:home, easing:'cubic-bezier(.5,0,.3,1.3)'}, {offset:.55, transform:T(tw, x * g, y * g, z * g, 0, 0)},
      {offset:.64, transform:T(tw, x * g, y * g, z * g, 0, 0), easing:'cubic-bezier(.5,0,.3,1.3)'}, {offset:.73, transform:home},
      {offset:.82, transform:home, easing:'cubic-bezier(.3,0,.2,1)'}, {offset:.94, transform:E(0, 1.6, .86)}, {offset:1, transform:E(0, 1.6, .86)}], {duration:7000, iterations:Infinity});
    n++;
  }
}

  function blocks() {
    const D = 5600, b = [...box.querySelectorAll('.o2 .blk')];
    /* hand-placed "tossed on a table" spots: spread out evenly, different angles and sizes, never overlapping.
       key = grid spot (column,row), value = [centre x, centre y, turn, size] in the picture's units */
    const SPOT = {
      '-1,-1': [2, 8, -22, .82],  '0,-1': [52, -6, 14, .78],  '1,-1': [100, 14, 28, .85],
      '-1,0': [-6, 52, 12, .8],   '0,0': [58, 54, -18, .76],  '1,0': [108, 62, -20, .82],
      '-1,1': [8, 98, 20, .84],   '0,1': [44, 106, -26, .8],  '1,1': [96, 100, 10, .78],
    };
    const ORDER = [4, 0, 7, 2, 5, 1, 8, 3, 6];   /* blocks come home in a mixed order */
    /* spread wider to the left and right: much wider on computers, a little on phones (picture area widened to match) */
    const phone = matchMedia('(max-width:734px)').matches, WIDE = phone ? 1.35 : 2.3;
    const half = 70 * WIDE + 10;
    box.querySelector('.o2').setAttribute('viewBox', `${50 - half} -20 ${half * 2} 140`);
    b.forEach((el, k) => {
      const hx = +el.getAttribute('x') + 14.5, hy = +el.getAttribute('y') + 14.5;
      const x = Math.round((hx - 17.5) / 32.5) - 1, y = Math.round((hy - 17.5) / 32.5) - 1;
      const [sx, cy, turn, sc] = SPOT[x + ',' + y], cx = 50 + (sx - 50) * WIDE;   /* push sideways */
      const dx = cx - hx, dy = cy - hy, wob = (k % 2 ? 1 : -1);
      const A = `translate(${dx}px,${dy}px) rotate(${turn}deg) scale(${sc})`;
      const B = `translate(${dx + wob * 3}px,${dy - 4}px) rotate(${turn + wob * 6}deg) scale(${sc})`;
      const a = .16 + ORDER.indexOf(k) * .035;
      el.animate([
        {offset:0, transform:A, easing:'ease-in-out'}, {offset:a * .55, transform:B, easing:'ease-in-out'}, {offset:a, transform:A, easing:SPRING},
        {offset:a + .14, transform:'none'}, {offset:.82, transform:'none', easing:'cubic-bezier(.3,0,.2,1)'},
        {offset:.94, transform:A}, {offset:1, transform:A}], {duration:D, iterations:Infinity});
    });
    box.querySelector('.o2 .grp').animate([{offset:0,transform:'none'},{offset:.62,transform:'none'},{offset:.66,transform:'scale(1.06)'},{offset:.71,transform:'scale(.98)'},{offset:.75,transform:'none'},{offset:1,transform:'none'}], {duration:D, iterations:Infinity});
  }
  let cur;
  function show(k) {
    box.getAnimations({subtree: true}).forEach(a => a.cancel());
    box.innerHTML = ART[k]; box.dataset.art = k; cur = k;
    if (k === '6') buildRubik(!reduce); else if (k === '2' && !reduce) blocks();
    document.querySelectorAll('.hero-switch button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
  }
  const want = new URLSearchParams(location.search).get('hero');
  show(['6', '2', '4'].includes(want) ? want : (box.dataset.art || '6'));
  const tile = box.closest('.tile, .hero-product'); if (tile && !reduce) tile.style.backgroundColor = BG[0];
  if (!reduce) { let i = 0; setInterval(() => { if (document.hidden) return; i = (i + 1) % PAL.length; PAL[i].forEach((c, n) => box.style.setProperty('--sa' + (n + 1), c)); if (tile) tile.style.backgroundColor = BG[i]; }, 1500); }

  /* preview-only switch: remove before launch */
  if (box.hasAttribute('data-preview')) {
    const th = document.documentElement.lang === 'th';
    const names = th ? {6:'ลูกบาศก์', 2:'บล็อก', 4:'ไหลเข้าที่เดียว'} : {6:'Cube', 2:'Blocks', 4:'Flow'};
    const bar = document.createElement('div'); bar.className = 'hero-switch'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', th ? 'ลองภาพหน้าแรก' : 'Try hero picture');
    bar.innerHTML = `<span>${th ? 'ลองภาพ' : 'Try'}</span>` + ['6', '2', '4'].map(k => `<button type="button" data-k="${k}" aria-pressed="${k === cur}">${k} · ${names[k]}</button>`).join('');
    bar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; show(b.dataset.k); const u = new URL(location); u.searchParams.set('hero', b.dataset.k); history.replaceState(null, '', u); });
    document.body.appendChild(bar);
  }
})();
