/* ============================================================
   المدخل: البوابة ← الأغنية ← ٣ أسئلة ← واتساب ← الموقع
   ============================================================ */
(function () {
  'use strict';
  const C = window.CONFIG;
  const $ = function (s) { return document.querySelector(s); };
  const song = $('#song'), gate = $('#gate'), quiz = $('#quiz'), intro = $('#intro');
  const musicBtn = $('#music');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.lines = function (el, arr) { el.innerHTML = arr.map(function (l) { return '<span>' + l + '</span>'; }).join(''); };

  /* ---------- الأغنية ---------- */
  let fadeT, userPaused = false, ducked = false;
  function fade(to, ms, done) {
    clearInterval(fadeT);
    const from = song.volume, steps = Math.max(1, ms / 40);
    let n = 0;
    fadeT = setInterval(function () {
      n++; song.volume = Math.max(0, Math.min(1, from + (to - from) * (n / steps)));
      if (n >= steps) { clearInterval(fadeT); if (done) done(); }
    }, 40);
  }
  const Music = {
    play: function () {
      userPaused = false; ducked = false;
      song.volume = 0;
      const p = song.play();
      if (p && p.catch) p.catch(function () { musicBtn.classList.add('muted'); });
      fade(.85, 2200);
    },
    pause: function () { fade(0, 400, function () { song.pause(); }); },
    duck: function () { if (!song.paused) { ducked = true; fade(0, 350, function () { song.pause(); }); } },
    unduck: function () { if (ducked && !userPaused) { ducked = false; song.volume = 0; song.play().catch(function () {}); fade(.85, 900); } }
  };
  window.Music = Music;
  song.addEventListener('play', function () { musicBtn.classList.remove('muted'); });
  song.addEventListener('pause', function () { if (!ducked) musicBtn.classList.add('muted'); });
  musicBtn.addEventListener('click', function () {
    if (song.paused) { Music.play(); } else { userPaused = true; Music.pause(); }
  });

  /* ---------- واتساب ---------- */
  function waURL(text) { return 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text); }
  function openWA(text) {
    const a = document.createElement('a');
    a.href = waURL(text); a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
  }
  window.Intro = { openWA: openWA, waURL: waURL };

  /* ---------- ورد وفروع على البوابة ---------- */
  function decorateDoors() {
    document.querySelectorAll('.door-roses').forEach(function (box, k) {
      const l = box.dataset.side === 'l';
      const spec = [[l ? 14 : 86, 94, 30, 'wine'], [l ? 80 : 20, 104, 22, 'blush'], [l ? 6 : 94, 4, 26, 'deep'], [l ? 62 : 38, 4, 16, 'wine'], [l ? 8 : 92, 50, 13, 'blush']];
      spec.forEach(function (s, i) {
        const d = document.createElement('div');
        d.className = 'rose';
        d.style.cssText = 'left:' + s[0] + '%;top:' + s[1] + '%;--f:' + s[2] + ';--rot:' + (i * 61 + k * 20) + 'deg;--sw:' + (6 + i) + 's';
        d.innerHTML = Garden.roseHTML(s[3], 300 + i * 11 + k * 5);
        box.appendChild(d);
      });
      const b = document.createElement('div');
      b.className = 'branch ' + (l ? 'b-bl' : 'b-br'); b.style.cssText = '--f:44;opacity:.95';
      b.innerHTML = Garden.branchHTML(500 + k);
      box.prepend(b);
      const t = document.createElement('div');
      t.className = 'branch ' + (l ? 'b-tl' : 'b-tr'); t.style.cssText = '--f:30;opacity:.95';
      t.innerHTML = Garden.branchHTML(520 + k);
      box.prepend(t);
    });
  }

  /* ---------- الأسئلة ---------- */
  const Q = [
    { t: 'تعرفي بحبك قد إيه؟', o: ['مش هتعرفي.. لأن حبي فوق الوصف', 'قد الدنيا', 'قد الكون'], ok: 0,
      miss: ['لأ لأ.. مش كفاية 😄', 'بيجري منك! 😂', 'مش هتلحقيه..', 'حبي أكبر من كده أصلاً'], last: 'اختاري الأولى يا قمر ❤', good: 'بالظبط.. ❤' },
    { t: 'أكتر حاجة بحبها فيكي؟', o: ['حنيتك', 'طيبتك', 'عيونك'], ok: 2,
      miss: ['حلوين.. بس مش دول 😄', 'جرّبي تاني', 'قريبة.. بس لأ', 'بيجري منك! 😂'], last: 'بصّي في المراية.. هتعرفي ❤', good: 'عيونك.. مفيش غيرها ❤' },
    { t: 'إيه أكتر حاجة بتحبيها فيا؟', msg: true }
  ];
  let qi = 0, misses = 0;
  const titleEl = $('#qtitle'), optsEl = $('#qopts'), hintEl = $('#qhint'), form = $('#qform'), done = $('#qdone'), hearts = document.querySelectorAll('#progress svg');

  function showQ() {
    const q = Q[qi]; misses = 0;
    hintEl.textContent = '';
    titleEl.textContent = q.t;
    optsEl.innerHTML = '';
    optsEl.hidden = !!q.msg; form.hidden = !q.msg;
    if (q.msg) { setTimeout(function () { $('#qmsg').focus({ preventScroll: true }); }, 400); return; }
    q.o.forEach(function (txt, i) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'opt'; b.textContent = txt;
      if (i === q.ok) {
        b.addEventListener('click', function (e) { correct(b, q, e); });
      } else {
        ['pointerenter', 'pointerdown', 'touchstart', 'focus'].forEach(function (ev) {
          b.addEventListener(ev, function (e) { if (e.cancelable) e.preventDefault(); flee(b, q); }, { passive: false });
        });
        b.addEventListener('click', function (e) { e.preventDefault(); flee(b, q); });
      }
      optsEl.appendChild(b);
    });
  }

  function flee(btn, q) {
    if (!btn._ph) {
      const r = btn.getBoundingClientRect();
      const ph = document.createElement('span');
      ph.className = 'opt ph'; ph.style.height = r.height + 'px'; ph.textContent = btn.textContent;
      btn.after(ph); btn._ph = ph;
      btn.style.left = r.left + 'px'; btn.style.top = r.top + 'px';
      btn.classList.add('flee');
      void btn.offsetWidth;
    }
    const w = btn.offsetWidth, h = btn.offsetHeight, m = 12;
    const cx = parseFloat(btn.style.left), cy = parseFloat(btn.style.top);
    let x, y, tries = 0;
    do {
      x = m + Math.random() * Math.max(1, innerWidth - w - 2 * m);
      y = m + Math.random() * Math.max(1, innerHeight - h - 2 * m);
      tries++;
    } while (Math.hypot(x - cx, y - cy) < 160 && tries < 12);
    btn.style.left = x + 'px'; btn.style.top = y + 'px';
    misses++;
    hintEl.textContent = misses >= 5 ? q.last : q.miss[(misses - 1) % q.miss.length];
  }

  function correct(btn, q, e) {
    btn.classList.add('ok');
    const r = btn.getBoundingClientRect();
    Garden.burst(r.left + r.width / 2, r.top + r.height / 2, 22);
    hintEl.textContent = q.good;
    hearts[qi].classList.add('on');
    optsEl.querySelectorAll('.opt').forEach(function (o) { if (o !== btn) o.style.pointerEvents = 'none'; });
    setTimeout(function () { qi++; showQ(); }, 1100);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const txt = $('#qmsg').value.trim();
    if (!txt) {
      form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
      hintEl.textContent = 'اكتبي أي حاجة من قلبك ❤';
      return;
    }
    hearts[2].classList.add('on');
    openWA(txt);
    const r = form.getBoundingClientRect();
    Garden.burst(r.left + r.width / 2, r.top + r.height / 2, 30);
    $('#qfallback').href = waURL(txt);
    form.hidden = true; titleEl.textContent = 'وصلت لكيمي ❤'; hintEl.textContent = ''; done.hidden = false;
  });
  $('#enter').addEventListener('click', function () { reveal(); });

  /* ---------- البوابة ---------- */
  let opened = false;
  function openGate(e) {
    if (opened) return; opened = true;
    const r = $('#lock').getBoundingClientRect();
    Garden.burst(r.left + r.width / 2, r.top + r.height / 2, 26);
    Music.play();
    gate.classList.add('open');
    Garden.bloom();
    setTimeout(function () { quiz.hidden = false; showQ(); }, reduce ? 100 : 1100);
    setTimeout(function () { gate.classList.add('gone'); }, reduce ? 200 : 2100);
  }
  $('#lock').addEventListener('click', openGate);
  document.querySelectorAll('.door').forEach(function (d) { d.addEventListener('click', openGate); });

  /* ---------- الدخول للموقع ---------- */
  let revealed = false;
  function reveal() {
    if (revealed) return; revealed = true;
    $('#site').hidden = false;
    musicBtn.hidden = false;
    document.body.classList.remove('is-locked');
    window.scrollTo(0, 0);
    intro.classList.add('out');
    window.Main && window.Main.start();
    setTimeout(function () { intro.remove(); }, 1000);
  }

  /* ---------- تشغيل ---------- */
  Garden.init();
  window.lines($('#gateVerse'), C.verses.gate);
  decorateDoors();

  // للتجربة بسرعة: افتح الرابط بـ ?skip  ← يعدّي البوابة والأسئلة
  if (/[?&]skip/.test(location.search)) {
    Garden.bloom();
    musicBtn.classList.add('muted');
    addEventListener('pointerdown', function once() { removeEventListener('pointerdown', once); if (song.paused && !userPaused) Music.play(); }, { once: true });
    document.addEventListener('DOMContentLoaded', reveal);
  }
})();
