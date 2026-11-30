/* ============================================================
   الجنينة: ورد 3D (طبقات SVG + عمق + ظلال) + فروع + قلوب طايرة
   من غير أي مكتبات خارجية
   ============================================================ */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- ألوان الورد: [قاعدة داكنة , طرف فاتح] لكل طبقة ---------- */
  const PAL = {
    wine:  { l: [['#3b0715', '#7d1a33'], ['#4b0b1c', '#962a45'], ['#5c1224', '#b0405b'], ['#6e1a2d', '#c4566f'], ['#82243a', '#d97a90']], edge: '#2a0510' },
    deep:  { l: [['#2a050f', '#5e1126'], ['#360815', '#721a30'], ['#450d1b', '#862640'], ['#561425', '#9b3550'], ['#681c2f', '#b04b66']], edge: '#1d030a' },
    blush: { l: [['#a8845c', '#e6d3b6'], ['#b99468', '#efe0c8'], ['#c9a679', '#f4e8d4'], ['#d8b98d', '#f8eedd'], ['#e6cca4', '#fbf3e6']], edge: '#7b5a3a' }
  };

  function defs() {
    let g = '';
    Object.keys(PAL).forEach(function (k) {
      PAL[k].l.forEach(function (c, i) {
        g += '<linearGradient id="pg-' + k + i + '" x1="0" y1="1" x2="0" y2="0">' +
          '<stop offset="0" stop-color="' + c[0] + '"/><stop offset=".55" stop-color="' + mix(c[0], c[1], .55) + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient>';
      });
    });
    g += '<linearGradient id="leafg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2c0711"/><stop offset="1" stop-color="#6d1d30"/></linearGradient>';
    g += '<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>';
    g += '<symbol id="heart" viewBox="0 0 32 29"><path d="M16 28S2 19.5 2 10.2C2 5.6 5.5 2 9.8 2c2.6 0 4.9 1.3 6.2 3.4C17.300 3.300 19.600 2 22.200 2 26.500 2 30 5.600 30 10.200 30 19.500 16 28 16 28Z" fill="currentColor"/></symbol>';
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('width', '0'); s.setAttribute('height', '0'); s.setAttribute('aria-hidden', 'true');
    s.style.position = 'absolute';
    s.innerHTML = '<defs>' + g + '</defs>';
    document.body.prepend(s);
  }
  function mix(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const r = (pa >> 16) * (1 - t) + (pb >> 16) * t, gg = ((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t, bb = (pa & 255) * (1 - t) + (pb & 255) * t;
    return '#' + ((1 << 24) + (Math.round(r) << 16) + (Math.round(gg) << 8) + Math.round(bb)).toString(16).slice(1);
  }

  /* ---------- وردة ---------- */
  function petal(h, w) {
    return 'M0,0C' + (-w * .9) + ',' + (-h * .15) + ' ' + (-w * 1.15) + ',' + (-h * .85) + ' ' + (-w * .35) + ',' + (-h) +
      'Q0,' + (-h * 1.07) + ' ' + (w * .35) + ',' + (-h) + 'C' + (w * 1.15) + ',' + (-h * .85) + ' ' + (w * .9) + ',' + (-h * .15) + ' 0,0Z';
  }
  function rose(pal, seed) {
    const r = rng(seed), P = PAL[pal];
    const rings = [[6, 52, 31], [6, 43, 26], [5, 34, 22], [5, 25, 17], [4, 17, 12], [3, 10, 8]];
    let s = '<svg class="rose-svg" viewBox="-66 -66 132 132" aria-hidden="true">';
    s += '<ellipse cx="4" cy="14" rx="54" ry="46" fill="rgba(18,0,6,.45)" filter="url(#soft)"/>';
    rings.forEach(function (ring, i) {
      const n = ring[0], off = r() * 60, gi = Math.min(i, 4);
      for (let j = 0; j < n; j++) {
        const a = off + j * (360 / n) + (r() - .5) * 14, hh = ring[1] * (0.93 + r() * .14), ww = ring[2] * (0.93 + r() * .14);
        s += '<g transform="rotate(' + a.toFixed(1) + ') translate(0,' + (-(i * 1.6)).toFixed(1) + ') scale(1,.9)">' +
          '<path d="' + petal(hh, ww) + '" fill="url(#pg-' + pal + gi + ')" stroke="' + P.edge + '" stroke-opacity=".38" stroke-width=".9"/>' +
          '<path d="M0,' + (-hh * .22) + 'Q' + (-ww * .3) + ',' + (-hh * .6) + ' 0,' + (-hh * .93) + '" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1.6" stroke-linecap="round"/></g>';
      }
    });
    s += '<path d="M0,0c3,-2 6,1 4,4c-2,3 -7,2 -8,-2c-1,-5 5,-8 9,-5" fill="none" stroke="' + P.edge + '" stroke-opacity=".5" stroke-width="1.2" stroke-linecap="round"/>';
    return s + '</svg>';
  }

  /* ---------- فرع بورق ---------- */
  function branch(seed) {
    const r = rng(seed);
    const p0 = [8, 196], p1 = [30 + r() * 40, 90 + r() * 40], p2 = [90 + r() * 60, 30 + r() * 50];
    function pt(t, a, b, c) {
      const u = 1 - t;
      return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
    }
    function tan(t, a, b, c) {
      const u = 1 - t;
      return Math.atan2(2 * u * (b[1] - a[1]) + 2 * t * (c[1] - b[1]), 2 * u * (b[0] - a[0]) + 2 * t * (c[0] - b[0])) * 180 / Math.PI;
    }
    const leaf = 'M0,0C7,-7 19,-8 29,0C19,8 7,7 0,0Z';
    let s = '<svg class="branch-svg" viewBox="0 0 200 200" aria-hidden="true">';
    s += '<path d="M' + p0 + 'Q' + p1 + ' ' + p2 + '" fill="none" stroke="#2a0510" stroke-width="3.2" stroke-linecap="round"/>';
    for (let i = 1; i <= 11; i++) {
      const t = i / 12, q = pt(t, p0, p1, p2), a = tan(t, p0, p1, p2), sc = (1.15 - t * .5) * (.85 + r() * .3);
      [-1, 1].forEach(function (sd) {
        if (r() > .82) return;
        s += '<g transform="translate(' + q[0].toFixed(1) + ',' + q[1].toFixed(1) + ') rotate(' + (a + sd * (48 + r() * 24)).toFixed(1) + ') scale(' + sc.toFixed(2) + ')">' +
          '<path d="' + leaf + '" fill="url(#leafg)" stroke="#1d030a" stroke-opacity=".5" stroke-width=".8"/>' +
          '<path d="M1,0L25,0" stroke="#d9a3ae" stroke-opacity=".28" stroke-width=".9"/></g>';
      });
      if (i % 3 === 0) s += '<path d="M' + q[0].toFixed(1) + ',' + q[1].toFixed(1) + 'l3,-6l2,6z" fill="#2a0510" transform="rotate(' + (a - 90) + ' ' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ')"/>';
    }
    return s + '</svg>';
  }

  /* ---------- تركيب الجنينة ---------- */
  // [x%, y%, حجم(f), باليت, طبقة]  — الطبقة: far / mid / near
  const ROSES = [
    [-3, 90, 36, 'wine', 'near'], [12, 99, 26, 'deep', 'near'], [103, 88, 38, 'wine', 'near'], [90, 100, 27, 'blush', 'near'],
    [-5, 0, 27, 'deep', 'near'], [104, -2, 25, 'wine', 'near'], [50, 106, 30, 'wine', 'near'],
    [13, 74, 18, 'blush', 'mid'], [88, 68, 20, 'deep', 'mid'], [3, 42, 14, 'wine', 'mid'], [97, 36, 15, 'blush', 'mid'],
    [30, 93, 16, 'deep', 'mid'], [72, 95, 17, 'wine', 'mid'], [20, 8, 13, 'blush', 'mid'], [80, 6, 14, 'wine', 'mid'],
    [8, 22, 8, 'wine', 'far'], [94, 18, 9, 'deep', 'far'], [40, 4, 7, 'blush', 'far'], [62, 3, 8, 'wine', 'far'],
    [6, 58, 8, 'blush', 'far'], [95, 55, 7, 'wine', 'far'], [45, 97, 9, 'deep', 'far']
  ];
  const BRANCH = [ // كلاس الركن، حجم، سرعة التمايل
    ['b-bl', 52, 7], ['b-br', 52, 8], ['b-tl', 38, 9], ['b-tr', 38, 6], ['b-ml', 30, 10], ['b-mr', 30, 11]
  ];

  function build() {
    const g = document.getElementById('garden');
    if (!g) return;
    const L = { far: el('layer far'), mid: el('layer mid'), near: el('layer near') };
    L.far.dataset.depth = 6; L.mid.dataset.depth = 16; L.near.dataset.depth = 34;
    BRANCH.forEach(function (b, i) {
      const d = el('branch ' + b[0]); d.style.cssText = '--f:' + b[1] + ';--sw:' + b[2] + 's';
      d.innerHTML = branch(40 + i * 7); L.mid.appendChild(d);
    });
    ROSES.forEach(function (c, i) {
      const d = el('rose'); d.style.cssText = 'left:' + c[0] + '%;top:' + c[1] + '%;--f:' + c[2] + ';--d:' + (i * 70) + 'ms;--rot:' + ((i * 47) % 360) + 'deg;--sw:' + (6 + (i % 5)) + 's';
      d.innerHTML = rose(c[3], 100 + i * 13); L[c[4]].appendChild(d);
    });
    g.append(L.far, L.mid, L.near);
  }
  function el(c) { const d = document.createElement('div'); d.className = c; return d; }

  /* ---------- حركة العمق (ماوس / تمرير) ---------- */
  let px = 0, py = 0, tx = 0, ty = 0, sy = 0;
  function loop() {
    px += (tx - px) * .06; py += (ty - py) * .06;
    document.querySelectorAll('#garden .layer').forEach(function (l) {
      const d = +l.dataset.depth;
      l.style.transform = 'translate3d(' + (px * d) + 'px,' + (py * d - sy * d * .02) + 'px,0)';
    });
    requestAnimationFrame(loop);
  }
  function parallax() {
    if (reduce) return;
    addEventListener('pointermove', function (e) { tx = (e.clientX / innerWidth - .5) * -1; ty = (e.clientY / innerHeight - .5) * -1; }, { passive: true });
    addEventListener('scroll', function () { sy = scrollY; }, { passive: true });
    addEventListener('deviceorientation', function (e) {
      if (e.gamma == null) return;
      tx = Math.max(-1, Math.min(1, e.gamma / 30)) * -.5; ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30)) * -.5;
    }, { passive: true });
    requestAnimationFrame(loop);
  }

  /* ---------- قلوب طايرة ---------- */
  const HC = ['#8f2038', '#b73a56', '#e6d3b6', '#d97a90', '#6b1428', '#f1e3cc'];
  let heartLayer;
  function randX() {
    const r = Math.random();
    if (!document.body.classList.contains('is-locked')) return r * 100;
    return r < .5 ? r * 2 * 26 : 74 + (r - .5) * 2 * 26;
  }
  function floaters(n) {
    heartLayer = document.getElementById('hearts');
    if (!heartLayer) return;
    for (let i = 0; i < n; i++) spawn(true);
  }
  function spawn(first) {
    const h = document.createElement('div'), s = 10 + Math.random() * 26, far = s < 17;
    h.className = 'fh';
    const dur = 11 + Math.random() * 14;
    h.style.cssText = 'left:' + randX() + '%;width:' + s + 'px;height:' + s + 'px;color:' + HC[(Math.random() * HC.length) | 0] +
      ';opacity:' + (far ? .35 : .85) + ';filter:blur(' + (far ? 1.4 : 0) + 'px);animation-duration:' + dur + 's;animation-delay:' + (first ? -Math.random() * dur : 0) + 's;--sd:' + (3 + Math.random() * 3) + 's';
    h.innerHTML = '<svg viewBox="0 0 32 29"><use href="#heart"/></svg>';
    h.addEventListener('animationiteration', function () { h.style.left = randX() + '%'; });
    heartLayer.appendChild(h);
  }
  function burst(x, y, n) {
    if (reduce) n = Math.min(n, 6);
    const wrap = document.body;
    for (let i = 0; i < (n || 14); i++) {
      const h = document.createElement('div'), s = 12 + Math.random() * 20, a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 150;
      h.className = 'bh';
      h.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + s + 'px;height:' + s + 'px;color:' + HC[(Math.random() * HC.length) | 0];
      h.innerHTML = '<svg viewBox="0 0 32 29"><use href="#heart"/></svg>';
      wrap.appendChild(h);
      const an = h.animate([
        { transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + Math.cos(a) * d + 'px),calc(-50% + ' + (Math.sin(a) * d - 60) + 'px)) scale(1)', opacity: 1, offset: .6 },
        { transform: 'translate(calc(-50% + ' + Math.cos(a) * d * 1.2 + 'px),calc(-50% + ' + (Math.sin(a) * d - 140) + 'px)) scale(.6)', opacity: 0 }
      ], { duration: 1300 + Math.random() * 700, easing: 'cubic-bezier(.2,.7,.3,1)' });
      an.onfinish = function () { h.remove(); };
    }
  }

  /* ---------- تفتّح الورد ---------- */
  function bloom() { document.getElementById('garden').classList.add('bloomed'); }

  /* ---------- ورد صغير للأبواب والعناوين ---------- */
  function roseHTML(pal, seed) { return rose(pal, seed); }

  window.Garden = {
    init: function () { defs(); build(); parallax(); floaters(reduce ? 8 : (innerWidth < 600 ? 14 : 24)); },
    bloom: bloom, burst: burst, roseHTML: roseHTML, branchHTML: branch
  };
})();
