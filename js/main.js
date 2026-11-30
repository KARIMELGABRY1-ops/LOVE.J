/* ============================================================
   الموقع الرئيسي: قلب الصور، التواريخ، العيون، فيديوهات الغسيل، العارض
   ============================================================ */
(function () {
  'use strict';
  const C = window.CONFIG, M = window.MEDIA;
  const $ = function (s) { return document.querySelector(s); };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ar = function (n) { return Number(n).toLocaleString('ar-EG', { useGrouping: false }); };

  /* =============== عارض الصور والفيديو =============== */
  const LB = (function () {
    const el = $('#lb'), stage = $('#lbStage'), prev = $('#lbPrev'), next = $('#lbNext');
    let list = [], i = 0, x0 = null;
    function show() {
      const it = list[i];
      stage.innerHTML = '';
      if (it.t === 'img') {
        const im = new Image(); im.src = it.src; im.alt = ''; stage.appendChild(im);
        Music.unduck();
      } else {
        const v = document.createElement('video');
        v.src = it.src; v.poster = it.poster || ''; v.controls = true; v.autoplay = true; v.loop = true; v.playsInline = true;
        stage.appendChild(v);
        v.play().catch(function () {});
        Music.duck();
      }
      prev.hidden = next.hidden = list.length < 2;
    }
    function open(l, k) {
      list = l; i = k; el.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      Videos.pauseAll();
      show();
    }
    function close() {
      el.hidden = true; stage.innerHTML = '';
      document.documentElement.style.overflow = '';
      Music.unduck(); Videos.resume();
    }
    function step(d) { i = (i + d + list.length) % list.length; show(); }
    $('#lbX').addEventListener('click', close);
    prev.addEventListener('click', function () { step(-1); });
    next.addEventListener('click', function () { step(1); });
    el.addEventListener('click', function (e) { if (e.target === el || e.target === stage) close(); });
    addEventListener('keydown', function (e) {
      if (el.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') step(1);
      if (e.key === 'ArrowRight') step(-1);
    });
    el.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    el.addEventListener('pointerup', function (e) {
      if (x0 == null) return; const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 70 && list.length > 1 && e.target.tagName !== 'VIDEO') step(dx < 0 ? 1 : -1);
    });
    return { open: open };
  })();

  /* =============== إدارة الفيديوهات المعلّقة (تشغيل صامت للظاهر فقط) =============== */
  const Videos = (function () {
    const live = new Set(), MAX = innerWidth < 700 ? 3 : 5;
    let paused = false;
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        const v = e.target.querySelector('video');
        if (!v) return;
        if (e.isIntersecting && e.intersectionRatio >= .55) start(v); else stop(v);
      });
    }, { threshold: [0, .55, 1] }) : null;
    function start(v) {
      if (reduce || paused) return;
      clearTimeout(v._t);
      if (!v.getAttribute('src')) v.src = v.dataset.src;
      v.muted = true;
      const p = v.play();
      if (p && p.then) p.then(function () { v.parentElement.classList.add('live'); }).catch(function () {});
      live.add(v);
      while (live.size > MAX) stop(live.values().next().value);
    }
    function stop(v) {
      if (!v) return;
      v.pause(); live.delete(v);
      clearTimeout(v._t);
      v._t = setTimeout(function () {
        if (!live.has(v) && v.getAttribute('src')) { v.removeAttribute('src'); v.load(); v.parentElement.classList.remove('live'); }
      }, 5000);
    }
    return {
      watch: function (el) { if (io) io.observe(el); },
      pauseAll: function () { paused = true; Array.from(live).forEach(stop); },
      resume: function () { paused = false; }
    };
  })();

  /* =============== قلب الصور حواليها =============== */
  function initOrbit() {
    const ring = $('#ring'), imgs = M.herImgs, N = imgs.length;
    const list = imgs.map(function (m) { return { t: 'img', src: m.src }; });
    const cards = imgs.map(function (m, i) {
      const b = document.createElement('button');
      b.className = 'oc'; b.type = 'button'; b.setAttribute('aria-label', 'صورة ' + ar(i + 1));
      b.innerHTML = '<img alt="" src="' + m.src + '" decoding="async">';
      b.addEventListener('click', function () { LB.open(list, i); });
      ring.appendChild(b);
      return b;
    });
    // منحنى القلب مُعاد تقسيمه بالطول عشان المسافات تبقى متساوية
    const S = 720, pts = [], acc = [0];
    for (let k = 0; k <= S; k++) {
      const t = k / S * 2 * Math.PI;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pts.push([x, y]);
      if (k) acc.push(acc[k - 1] + Math.hypot(x - pts[k - 1][0], y - pts[k - 1][1]));
    }
    const L = acc[S];
    function at(u) {
      const d = (((u % 1) + 1) % 1) * L;
      let lo = 0, hi = S;
      while (lo < hi) { const m = (lo + hi) >> 1; if (acc[m] < d) lo = m + 1; else hi = m; }
      const k = Math.max(1, lo), f = (d - acc[k - 1]) / ((acc[k] - acc[k - 1]) || 1);
      return [pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * f, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * f];
    }
    let W = 0, H = 0, cw = 60, ch = 80, K = 1;
    function measure() {
      const r = ring.getBoundingClientRect(); W = r.width; H = r.height;
      K = 0.435 * W / 16;
      cw = Math.max(34, Math.min(96, (L * K / N) * .9)); ch = cw * 4 / 3;
      cards.forEach(function (c) { c.style.setProperty('--cw', cw + 'px'); });
    }
    measure(); addEventListener('resize', measure);

    const start = [];
    cards.forEach(function (c, i) { start.push([W * (.05 + Math.random() * .9), -H * (.7 + Math.random() * .9), (Math.random() - .5) * 140]); });

    let visible = true, phase = 0, last = performance.now(), t0 = last;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe($('#orbit'));
    function ease(t) { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }

    function frame(now) {
      requestAnimationFrame(frame);
      if (!visible) { last = now; return; }
      const dt = now - last; last = now;
      if (!reduce) phase += dt * 0.0000105;
      for (let i = 0; i < N; i++) {
        const u = i / N + phase, p = at(u), x = p[0], y = p[1];
        let px = W / 2 + x * K, py = H * .5 + (y - 2.5) * K;
        const s = .9 + .2 * ((y + 12) / 29);
        let rot = Math.sin(u * Math.PI * 6) * 5, o = 1;
        if (!reduce) {
          const q = Math.max(0, Math.min(1, (now - t0 - 500 - i * 75) / 1500));
          if (q < 1) {
            const e = ease(q), sp = start[i];
            px = sp[0] + (px - sp[0]) * e; py = sp[1] + (py - sp[1]) * e; rot = sp[2] + (rot - sp[2]) * e; o = Math.min(1, q * 3);
          }
        }
        cards[i].style.opacity = o;
        cards[i].style.transform = 'translate3d(' + (px - cw / 2).toFixed(1) + 'px,' + (py - ch / 2).toFixed(1) + 'px,0) rotate(' + rot.toFixed(1) + 'deg) rotateY(' + (-(x / 16) * 26).toFixed(1) + 'deg) scale(' + s.toFixed(3) + ')';
      }
    }
    t0 = performance.now();
    requestAnimationFrame(frame);
  }

  /* =============== التواريخ ومواعيد الميلاد =============== */
  const FILL = ['يوم ليه مكان خاص في قلبي', 'يوم بفتكره كل مرة وببتسم', 'يوم الدنيا فيه كانت أحلى', 'يوم هفضل فاكره العمر كله', 'لسه طازة.. وقلبي لسه فيها'];
  function daysSince(iso) {
    const p = iso.split('-').map(Number), a = new Date(p[0], p[1] - 1, p[2]), t = new Date();
    return Math.round((new Date(t.getFullYear(), t.getMonth(), t.getDate()) - a) / 864e5);
  }
  function span(n) {
    const months = Math.floor(n / 30.44), y = Math.floor(months / 12), m = months % 12, out = [];
    if (y) out.push(y === 1 ? 'سنة' : y === 2 ? 'سنتين' : ar(y) + (y <= 10 ? ' سنين' : ' سنة'));
    if (m) out.push(m === 1 ? 'شهر' : m === 2 ? 'شهرين' : ar(m) + (m <= 10 ? ' شهور' : ' شهر'));
    return out.join(' و');
  }
  function dayLabel(n) { return n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? 'أيام' : 'يوم'; }
  function fmtDate(iso) {
    const p = iso.split('-').map(Number);
    return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(p[0], p[1] - 1, p[2]));
  }
  function nextBirthday(iso) {
    const p = iso.split('-').map(Number), t = new Date(), today = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    let d = new Date(t.getFullYear(), p[1] - 1, p[2]);
    if (d < today) d = new Date(t.getFullYear() + 1, p[1] - 1, p[2]);
    return Math.round((d - today) / 864e5);
  }
  function heartSvg(cls) { return '<svg class="' + (cls || '') + '" viewBox="0 0 32 29" aria-hidden="true"><use href="#heart"/></svg>'; }

  function initDates() {
    const tl = $('#timeline');
    tl.innerHTML = C.dates.map(function (d, i) {
      const n = daysSince(d.date), note = d.note || FILL[i % FILL.length];
      let cnt;
      if (n === 0) cnt = '<b>النهاردة</b>';
      else if (n < 0) cnt = 'فاضل <b data-n="' + (-n) + '">' + ar(-n) + '</b> ' + dayLabel(-n);
      else cnt = 'عدّى ' + (n === 2 ? '<b>يومين</b>' : '<b data-n="' + n + '">' + ar(n) + '</b> ' + dayLabel(n));
      const sp = n >= 30 ? '<p class="tl-note">يعني حوالي ' + span(n) + '</p>' : '';
      return '<li class="tl"><span class="dot">' + heartSvg() + '</span><div class="tl-card"><p class="tl-date">' + fmtDate(d.date) + '</p><p class="tl-count">' + cnt + '</p>' + sp + '<p class="tl-note">' + note + '</p></div></li>';
    }).join('');

    const bd = $('#bdays');
    bd.innerHTML = C.birthdays.map(function (b, i) {
      const his = i === 0, n = nextBirthday(b.date);
      const num = n === 0 ? '<span class="bd-num">النهاردة!</span>' : '<span class="bd-num" data-n="' + n + '">' + ar(n) + '</span>';
      const lbl = n === 0 ? 'عيد ميلاده' : dayLabel(n) + ' على عيد ميلاده';
      return '<div class="bd ' + (his ? 'his' : 'hers') + '">' + heartSvg('bd-h') + '<h3>' + b.who + '</h3><p class="bd-date">' + fmtDate(b.date) + '</p>' + num + '<p class="bd-lbl">' + lbl + '</p></div>';
    }).join('');

    // عدّاد يتحرك مرة واحدة لما يظهر
    if (!('IntersectionObserver' in window) || reduce) return;
    const io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        const el = e.target, to = +el.dataset.n, t0 = performance.now(), dur = 1400;
        (function tick(now) {
          const q = Math.min(1, (now - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - q, 3)));
          el.textContent = ar(v);
          if (q < 1) requestAnimationFrame(tick);
        })(t0);
      });
    }, { threshold: .6 });
    document.querySelectorAll('[data-n]').forEach(function (el) { el.textContent = ar(0); io.observe(el); });
  }

  /* =============== العيون =============== */
  function initEyes() {
    const items = M.eyes, list = items.map(function (m) { return { t: 'img', src: m.src }; });
    function one(m, i) { return '<button class="eye" type="button" data-i="' + i + '" aria-label="عيونك"><img alt="" loading="lazy" src="' + m.src + '"></button>'; }
    const html = items.map(one).join('');
    const tr = $('#eyesTrack');
    tr.innerHTML = html + html;
    tr.addEventListener('click', function (e) {
      const b = e.target.closest('.eye'); if (b) LB.open(list, +b.dataset.i);
    });
  }

  /* =============== فيديوهات الغسيل =============== */
  function fmtDur(s) { const m = Math.floor(s / 60), r = Math.round(s % 60); return ar(m) + ':' + (r < 10 ? ar(0) : '') + ar(r); }
  function cell(v, idx) {
    const arr = (v.w / v.h).toFixed(4), sag = 22 + (idx % 3) * 3;
    return '<div class="cell"><svg class="str" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0,3 Q50,' + sag + ' 100,3"/></svg>' +
      '<button class="pol" type="button" data-i="' + idx + '" style="--sw:' + (4 + (idx % 4) * .7).toFixed(1) + 's;--dl:-' + ((idx % 5) * .8).toFixed(1) + 's" aria-label="شغّلي الفيديو">' +
      '<span class="pin"></span><span class="vid" style="--ar:' + arr + '"><img loading="lazy" decoding="async" alt="" src="' + v.poster + '"><video muted loop playsinline preload="none" data-src="' + v.src + '"></video><span class="dur">' + fmtDur(v.dur) + '</span></span>' +
      heartSvg('pol-heart') + '</button></div>';
  }
  function buildLines(host, vids, count) {
    const per = Math.ceil(vids.length / count), list = vids.map(function (v) { return { t: 'vid', src: v.src, poster: v.poster }; });
    host.innerHTML = '';
    for (let l = 0; l < count; l++) {
      const part = vids.slice(l * per, (l + 1) * per);
      if (!part.length) break;
      const line = document.createElement('div');
      line.className = 'line';
      line.innerHTML = '<div class="track">' + part.map(function (v, k) { return cell(v, l * per + k); }).join('') + '</div>';
      host.appendChild(line);
      line.querySelectorAll('.pol').forEach(function (p) { Videos.watch(p); });
      line.addEventListener('click', function (e) {
        if (line._moved) { e.preventDefault(); e.stopPropagation(); return; }
        const b = e.target.closest('.pol'); if (b) LB.open(list, +b.dataset.i);
      }, true);
      dragScroll(line);
    }
  }
  function dragScroll(el) {
    let down = false, sx = 0, sl = 0;
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; sx = e.clientX; sl = el.scrollLeft; el._moved = false;
    });
    addEventListener('pointermove', function (e) {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 5) { el._moved = true; el.classList.add('drag'); }
      el.scrollLeft = sl - dx;
    });
    addEventListener('pointerup', function () {
      if (!down) return; down = false; el.classList.remove('drag');
      setTimeout(function () { el._moved = false; }, 0);
    });
  }

  /* =============== كيمي ===============*/
  function initHim() {
    const list = M.his.map(function (m) { return { t: 'img', src: m.src }; });
    $('#himPhotos').innerHTML = M.his.map(function (m, i) {
      return '<button class="hp" type="button" data-i="' + i + '" aria-label="صورة كيمي"><img alt="" loading="lazy" src="' + m.src + '"></button>';
    }).join('');
    $('#himPhotos').addEventListener('click', function (e) { const b = e.target.closest('.hp'); if (b) LB.open(list, +b.dataset.i); });
    buildLines($('#himLines'), M.hisVids, 1);
  }

  /* =============== إحنا =============== */
  function initUs() {
    const grid = $('#usGrid'), items = [];
    M.us.filter(function (_, i) { return i !== 3; }).forEach(function (m) { items.push({ t: 'img', src: m.src }); });
    M.usVids.forEach(function (v) { items.push({ t: 'vid', src: v.src, poster: v.poster }); });
    grid.innerHTML = items.map(function (it, i) {
      const inner = it.t === 'img' ? '<img alt="" loading="lazy" src="' + it.src + '">' :
        '<img alt="" loading="lazy" src="' + it.poster + '"><video muted loop playsinline preload="none" data-src="' + it.src + '"></video>';
      return '<div class="hf-wrap"><button class="hf" type="button" data-i="' + i + '" aria-label="إحنا">' + inner + '</button></div>';
    }).join('');
    grid.querySelectorAll('.hf').forEach(function (b) { if (b.querySelector('video')) Videos.watch(b); });
    grid.addEventListener('click', function (e) { const b = e.target.closest('.hf'); if (b) LB.open(items, +b.dataset.i); });
  }

  /* =============== الختام =============== */
  function initEnd() {
    $('#yes').addEventListener('click', function (e) {
      const r = e.currentTarget.getBoundingClientRect();
      Garden.burst(r.left + r.width / 2, r.top + r.height / 2, 60);
      setTimeout(function () { Intro.openWA(C.yesMessage || 'موافقة ❤️'); }, 500);
    });
    if (!C.yesMessage) $('#yes').hidden = true;
  }

  /* =============== تشغيل =============== */
  let started = false;
  function start() {
    if (started) return; started = true;
    $('#hHead').textContent = C.headline;
    $('#hTag').textContent = C.tagline;
    $('#bigLove').textContent = C.tagline;
    $('#hisName').textContent = C.hisName;
    $('#herName').textContent = C.herName;
    window.lines($('#vHero'), C.verses.hero);
    window.lines($('#vDates'), C.verses.dates);
    window.lines($('#vEyes'), C.verses.eyes);
    window.lines($('#vVideos'), C.verses.videos);
    window.lines($('#vUs'), C.verses.us);
    window.lines($('#vEnd'), C.verses.end);
    initOrbit(); initDates(); initEyes();
    buildLines($('#lines'), M.herVids, 5);
    initHim(); initUs(); initEnd();
  }
  window.Main = { start: start };
})();
