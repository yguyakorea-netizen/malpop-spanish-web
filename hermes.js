/* ═════════════════════════════════════════════════════════════
   MalPop Hermes Cleanup v1.0 — MalPop Spanish (es.malpop.com, 2026-12-31)
   · 1) Daily 3-Min Quest(#questBar) + Passport Stamp(#stampMount) → one slim bar (#hxBar)
        original DOM/IDs/listeners stay untouched and are hidden with CSS only → app.js / stamp.js unchanged · 0 errors
        · date · streak · 3 mission dots (localStorage malpop_es_quest_v1) · 3D MalPop-i wax seal button
        · seal tap: before today's stamp → MalPopStamp.stampToday('hx-seal')
                    after today's stamp  → MalPopStamp.shareCard()
   · 2) Mode tabs 12 → core 5 + More ▾ (remaining 7, smooth expand · aria-expanded)
   · 3) small-print cleanup lives in hermes.css
   ═════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var CORE = ['pron', 'vocab', 'patterns', 'survival', 'textbook'];
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var LS_QUEST = 'malpop_es_quest_v1';
  var LS_STREAK = 'malpop_es_streak_v1';
  var STREAK_FIELD = 'n';
  var SEAL_IMG = 'assets/malpop-3d-handflag-spanish-256.webp';
  /* 🌐 Wave 1 (2027-01-02) — hx-bar labels · weekday · More/Less follow the selected UI language (were hard-coded English) */
  var HX_L10N = {
    en: { more: 'More', less: 'Less', bar: 'Today · 3-min course · Passport', stamp: 'Stamp today’s passport', ticket: 'Save today’s passport ticket', l3: 'Listen 3× ', s1: 'Bookmark or review 1 ', q1: 'Finish 1 quiz ', unit: 'd', wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] },
    ko: { more: '더보기', less: '접기', bar: '오늘의 3분 코스 · 말팝 여권', stamp: '오늘의 여권 도장 찍기', ticket: '오늘의 여권 티켓 저장', l3: '듣기 3회 ', s1: '북마크 또는 복습 1회 ', q1: '퀴즈 1회 ', unit: '일', wd: ['일', '월', '화', '수', '목', '금', '토'] },
    ja: { more: 'もっと見る', less: '閉じる', bar: '今日の3分コース · パスポート', stamp: '今日のパスポートにスタンプを押す', ticket: '今日のパスポート券を保存', l3: '3回聞く ', s1: 'ブックマークまたは復習 1 ', q1: 'クイズ1回 ', unit: '日', wd: ['日', '月', '火', '水', '木', '金', '土'] },
    zh: { more: '更多', less: '收起', bar: '今日3分钟课程 · 护照', stamp: '盖今日护照章', ticket: '储存今日护照票', l3: '听3次 ', s1: '收藏或复习 1 ', q1: '完成1次测验 ', unit: '天', wd: ['日', '一', '二', '三', '四', '五', '六'] },
    es: { more: 'Más', less: 'Menos', bar: 'Curso de 3 min de hoy · Pasaporte', stamp: 'Sellar el pasaporte de hoy', ticket: 'Guardar el billete de pasaporte de hoy', l3: 'Escuchar 3× ', s1: 'Guardar o repasar 1 ', q1: 'Terminar 1 quiz ', unit: 'd', wd: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'] },
    id: { more: 'Lainnya', less: 'Tutup', bar: 'Kursus 3 menit hari ini · Paspor', stamp: 'Stempel paspor hari ini', ticket: 'Simpan tiket paspor hari ini', l3: 'Dengar 3× ', s1: 'Simpan atau ulas 1 ', q1: 'Selesaikan 1 kuis ', unit: 'h', wd: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'] },
    vi: { more: 'Xem thêm', less: 'Thu gọn', bar: 'Khóa 3 phút hôm nay · Hộ chiếu', stamp: 'Đóng dấu hộ chiếu hôm nay', ticket: 'Lưu vé hộ chiếu hôm nay', l3: 'Nghe 3× ', s1: 'Lưu hoặc ôn 1 ', q1: 'Hoàn thành 1 bài quiz ', unit: ' ngày', wd: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'] },
    th: { more: 'เพิ่มเติม', less: 'ย่อ', bar: 'คอร์ส 3 นาทีวันนี้ · พาสปอร์ต', stamp: 'ประทับตราพาสปอร์ตวันนี้', ticket: 'บันทึกตั๋วพาสปอร์ตวันนี้', l3: 'ฟัง 3 ครั้ง ', s1: 'บุ๊กมาร์กหรือทบทวน 1 ', q1: 'ทำแบบทดสอบ 1 ครั้ง ', unit: ' วัน', wd: ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'] },
    pt: { more: 'Mais', less: 'Menos', bar: 'Curso de 3 min de hoje · Passaporte', stamp: 'Carimbar o passaporte de hoje', ticket: 'Salvar o bilhete do passaporte de hoje', l3: 'Ouvir 3× ', s1: 'Salvar ou revisar 1 ', q1: 'Concluir 1 quiz ', unit: 'd', wd: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] },
    fr: { more: 'Plus', less: 'Moins', bar: 'Cours de 3 min du jour · Passeport', stamp: 'Tamponner le passeport du jour', ticket: 'Enregistrer le billet de passeport du jour', l3: 'Écouter 3× ', s1: 'Enregistrer ou réviser 1 ', q1: 'Terminer 1 quiz ', unit: 'j', wd: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'] },
    de: { more: 'Mehr', less: 'Weniger', bar: 'Heutiger 3-Minuten-Kurs · Pass', stamp: 'Heutigen Pass stempeln', ticket: 'Heutiges Pass-Ticket speichern', l3: '3× hören ', s1: '1× merken oder wiederholen ', q1: '1 Quiz abschließen ', unit: 'T', wd: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'] }
  };
  function hxLang() {
    var c = '';
    try { if (window.MalPopLangPick && window.MalPopLangPick._current) c = window.MalPopLangPick._current() || ''; } catch (e) {}
    if (!c) c = String(document.documentElement.lang || 'en');
    c = String(c).toLowerCase().split('-')[0];
    return HX_L10N[c] ? c : 'en';
  }
  var T = HX_L10N.en, WD = T.wd;
  function hxRefresh() {
    T = HX_L10N[hxLang()] || HX_L10N.en;
    WD = T.wd;
    if (bar) bar.setAttribute('aria-label', T.bar);
    var mb = document.getElementById('hxMoreBtn');
    if (mb) { var mt = mb.querySelector('.hx-more-t'); if (mt) mt.textContent = mb.classList.contains('is-open') ? T.less : T.more; }
  }
  var bar, seal, elMd, elWd, elStreak, elCount, dots = [], lastState = '';

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function readJson(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }

  function build() {
    var anchor = document.getElementById('questBar');
    if (!anchor || !anchor.parentNode) return false;
    var sec = document.createElement('section');
    sec.className = 'hx-bar';
    sec.id = 'hxBar';
    sec.setAttribute('aria-label', T.bar);
    sec.innerHTML =
      '<span class="hx-date"><b id="hxDateMd"></b><i id="hxDateWd"></i></span>' +
      '<span class="hx-rule" aria-hidden="true"></span>' +
      '<span class="hx-streak" id="hxStreak"></span>' +
      '<span class="hx-gap" aria-hidden="true"></span>' +
      '<span class="hx-dots" id="hxDots" role="img" aria-label=""></span>' +
      '<span class="hx-count" id="hxCount" aria-hidden="true"></span>' +
      '<button type="button" class="hx-seal" id="hxSeal">' +
        '<img src="' + SEAL_IMG + '" alt="" width="28" height="28">' +
      '</button>';
    anchor.parentNode.insertBefore(sec, anchor);
    bar = sec;
    elMd = sec.querySelector('#hxDateMd');
    elWd = sec.querySelector('#hxDateWd');
    elStreak = sec.querySelector('#hxStreak');
    elCount = sec.querySelector('#hxCount');
    seal = sec.querySelector('#hxSeal');
    var box = sec.querySelector('#hxDots');
    ['listen', 'save', 'quiz'].forEach(function (k) {
      var d = document.createElement('i');
      d.className = 'hx-dot';
      d.setAttribute('data-k', k);
      box.appendChild(d);
      dots.push(d);
    });
    seal.addEventListener('click', onSeal);
    return true;
  }

  function onSeal() {
    var S = window.MalPopStamp;
    if (!S) return;
    var done = false;
    try { done = S.hasToday(); } catch (e) { done = false; }
    if (!done) {
      var ok = false;
      try { ok = S.stampToday('hx-seal'); } catch (e) { ok = false; }
      if (ok) {
        seal.classList.remove('is-fresh');
        /* eslint-disable no-unused-expressions */
        void seal.offsetWidth;
        seal.classList.add('is-fresh');
      }
    } else {
      try { S.shareCard(); } catch (e) {}
    }
    sync(true);
  }

  function questState() {
    var q = readJson(LS_QUEST) || {};
    var streak = Math.max(0, Number(q.streak) || 0);
    if (LS_STREAK) {
      var s = readJson(LS_STREAK) || {};
      streak = Math.max(0, Number(s[STREAK_FIELD]) || 0);
    }
    return { date: q.date, listen: q.listen, save: q.save, quiz: q.quiz, streak: streak };
  }

  function sync(force) {
    if (!bar) return;
    hxRefresh();
    var now = new Date();
    var today = todayStr();
    var q = questState();
    var same = q.date === today;
    var listen = same ? Math.max(0, Number(q.listen) || 0) : 0;
    var save = same && Number(q.save) ? 1 : 0;
    var quiz = same && Number(q.quiz) ? 1 : 0;
    var streak = q.streak;
    var dayN = streak > 0 ? streak : 1;

    var dL = listen >= 3, dR = save >= 1, dQ = quiz >= 1;
    var done = (dL ? 1 : 0) + (dR ? 1 : 0) + (dQ ? 1 : 0);
    var S = window.MalPopStamp;
    var stamped = false;
    try { stamped = !!(S && S.hasToday()); } catch (e) { stamped = false; }

    var sig = [today, done, dayN, stamped, listen, hxLang()].join('|');
    if (!force && sig === lastState) return;
    lastState = sig;

    elMd.textContent = (now.getMonth() + 1) + '·' + now.getDate();
    elWd.textContent = WD[now.getDay()];
    elStreak.textContent = '🔥 ' + dayN + T.unit;
    elStreak.classList.toggle('zero', streak === 0);
    dots[0].classList.toggle('is-on', dL);
    dots[1].classList.toggle('is-on', dR);
    dots[2].classList.toggle('is-on', dQ);
    dots[0].setAttribute('aria-label', T.l3 + listen + '/3');
    dots[1].setAttribute('aria-label', T.s1 + (save ? '1/1' : '0/1'));
    dots[2].setAttribute('aria-label', T.q1 + (quiz ? '1/1' : '0/1'));
    elCount.textContent = done + '/3';
    bar.classList.toggle('is-done', stamped);
    var al = stamped ? T.ticket : T.stamp;
    seal.setAttribute('aria-label', al);
    seal.setAttribute('title', al);
    seal.setAttribute('aria-pressed', stamped ? 'true' : 'false');
  }

  function setupTabs() {
    var nav = document.querySelector('.tabs-wrap .mode-tabs');
    if (!nav) return;
    var extra = [].slice.call(nav.querySelectorAll('.mode-tab')).filter(function (t) {
      return CORE.indexOf(t.getAttribute('data-tab')) < 0;
    });
    if (!extra.length) return;
    extra.forEach(function (t) { t.classList.add('hx-x'); });
    nav.classList.add('is-collapsed');

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'hxMoreBtn';
    btn.className = 'hx-more-btn';
    btn.setAttribute('aria-expanded', 'false');
    if (nav.id) btn.setAttribute('aria-controls', nav.id);
    btn.innerHTML = '<span class="hx-more-t">' + T.more + '</span><span class="hx-more-c" aria-hidden="true">▾</span><span class="hx-more-n">' + extra.length + '</span>';
    nav.parentNode.appendChild(btn);

    btn.addEventListener('click', function () {
      var open = !nav.classList.contains('is-open');
      var wrapEl = nav.parentNode;
      var from = wrapEl.getBoundingClientRect().height;
      var reduce = false;
      try { reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
      nav.classList.toggle('is-open', open);
      nav.classList.toggle('is-collapsed', !open);
      btn.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.querySelector('.hx-more-t').textContent = open ? HX_L10N[hxLang()].less : HX_L10N[hxLang()].more;
      if (open) {
        extra.forEach(function (t, i) { t.style.animationDelay = Math.min(i * 16, 160) + 'ms'; });
      } else {
        var act = nav.querySelector('.mode-tab.is-active');
        if (act && act.classList.contains('hx-x')) {
          var first = nav.querySelector('.mode-tab:not(.hx-x)');
          if (first) first.click();
        }
      }
      /* smooth expand/collapse: animate the real tab-grid height */
      var to = wrapEl.getBoundingClientRect().height;
      if (!reduce && wrapEl.animate && Math.abs(to - from) > 1) {
        wrapEl.style.overflow = 'hidden';
        var a = wrapEl.animate([{ height: from + 'px' }, { height: to + 'px' }],
          { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' });
        a.onfinish = function () { wrapEl.style.overflow = ''; };
        a.oncancel = function () { wrapEl.style.overflow = ''; };
      }
      /* scroll-tabs.js re-measures .tabs-wrap height on resize */
      try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    });
  }

  function init() {
    if (!build()) return;
    setupTabs();
    sync(true);
    try {
      if (window.MalPopStamp && window.MalPopStamp.on) window.MalPopStamp.on('malpop:stamp', function () { sync(true); });
    } catch (e) {}
    try {
      if (window.MutationObserver) {
        new MutationObserver(function () { sync(false); }).observe(document.getElementById('questBar'), { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
      }
    } catch (e) {}
    window.setInterval(function () { sync(false); }, 600);
    document.addEventListener('visibilitychange', function () { sync(true); });
    window.__malpopHermes = { refresh: function () { sync(true); }, render: sync };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
