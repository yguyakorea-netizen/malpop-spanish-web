/* MalPop Spanish v2.0 — app logic
   Pure vanilla JS. No external requests, no CDN, no build step.
   Base data: data-pron.js (50) · data-vocab.js (500) · data-patterns.js (300) · data-survival.js (240) ·
         data-dialects.js (100) · data-textbook.js (60) · data-vibe.js (50) + data-vibe-2.js (+50 → 100) · data-rizz.js (30) ·
         data-connectors-100.js (100, lazy)
   Lazy v2.0 packs (loaded on first need): data-vocab-ext-1..9.js (+6,500 → 7,000) · data-patterns-ext.js + ext2 + ext3 (+4,000 → 4,300) ·
         data-survival-ext.js + ext2 + ext3 (+2,760 → 3,000) · data-dialects-ext.js (+300 → 400) · data-glue-ext.js (+100 → 200) ·
         data-textbook-ext.js (+240 → 300) · data-rizz-ext.js (+170 → 200) · data-business-200.js (200) · data-humor-300.js (300)
         →  16,050 searchable items
   UI: 10 learner languages (i18n.js: EN · KO · JA · ZH · VI · TH · FR · DE · ID · PT) · v2.0 packs carry 10-language meanings.
   TTS: Web Speech API (es-ES) with a safe silent fallback.
   +5,720 PRO clips (2026-12-31 · 1호기 500 + 2호기 1,000 + 3호기 70 Rizz + 4호기 150 Vibe + 5호기 1,000 + 6호기 1,000 + 7호기 1,000 + 8호기 1,000) live on Backblaze B2 → see B2_AUDIO_MAP below (local audio/sample first → B2 stream → TTS). */
(function () {
  'use strict';

  /* ═══════════════ Storage & state ═══════════════ */
  var LS = {
    lang: 'malpop_es_lang_v1', pro: 'malpop_es_pro_v1',
    streak: 'malpop_es_streak_v1', saved: 'malpop_es_saved_v1', quiz: 'malpop_es_quiz_v1',
    quest: 'malpop_es_quest_v1', questDays: 'malpop_es_quest_days_v1',
    vocSaved: 'malpop_es_vocab_saved_v1', vbSaved: 'malpop_es_vibe_saved_v1',
    srs: 'malpop_es_srs_v1', bm: 'malpop_es_bookmarks_v1'
  };
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} },
    remove: function (k) { try { window.localStorage.removeItem(k); } catch (e) {} }
  };
  var LANGS = ['en', 'ko', 'ja', 'zh', 'vi', 'th', 'fr', 'de', 'id', 'pt'];
  var DL = ['en', 'ko', 'ja', 'zh']; /* data translation languages */
  var PAGE = 12, VOC_PAGE = 12, VB_PAGE = 10, RZ_PAGE = 12, PR_PAGE = 9, PAT_PAGE = 6, TB_PAGE = 12, GLUE_PAGE = 12;
  var VOICE_LANG = 'es-ES';

  var state = {
    lang: 'en', tab: 'pron', pro: false,
    prGroup: 'all', prPage: 1,
    vocCat: 'all', vocQuery: '', vocPage: 1, vocSaved: {},
    patLevel: 'all', patQuery: '', patPage: 1,
    survCat: 'all', survQuery: '', survPage: 1, saved: {},
    dialCat: 'all', dialOpen: null,
    tbPage: 1,
    vibeMode: 'slider', vibeCat: 'all', vibePage: 1, vibeSel: {}, vbSaved: {},
    rizzGroup: 'all', rizzPage: 1,
    glueCat: 'all', gluePage: 1, glueLoaded: false, bm: {},
    bizCat: 'all', bizPage: 1, humCat: 'all', humPage: 1,
    extLoaded: {}, extLoading: {}, extCbs: {},
    gsQuery: '', gsIndex: null,
    review: { active: false, queue: [], idx: 0, revealed: false, done: false },
    lab: { active: false, qs: [], idx: 0, answered: false, chosen: -1, score: 0, done: false },
    quest: { date: '', listen: 0, save: 0, quiz: 0 },
    quiz: { view: 'levels', level: null, qs: [], idx: 0, score: 0, answered: false, chosen: -1 },
    srs: {}
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function norm(s) {
    s = String(s || '').toLowerCase();
    try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
    return s.replace(/[¿?¡!.,;:()"“”'’\u2013\u2014]/g, '').replace(/\s+/g, ' ').trim();
  }
  function todayStr(d) {
    d = d || new Date();
    var m = d.getMonth() + 1, dd = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dd < 10 ? '0' : '') + dd;
  }
  function addDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return todayStr(d); }
  function dayDiff(a, b) { /* days from a to b (YYYY-MM-DD) */
    var pa = a.split('-'), pb = b.split('-');
    var da = Date.UTC(+pa[0], +pa[1] - 1, +pa[2]), db = Date.UTC(+pb[0], +pb[1] - 1, +pb[2]);
    return Math.round((db - da) / 86400000);
  }
  function rng(seed) { var s = seed % 2147483647; if (s <= 0) s += 2147483646; return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
  function shuffle(arr, rand) { var a = arr.slice(), i, j, tmp; for (i = a.length - 1; i > 0; i--) { j = Math.floor((rand || Math.random)() * (i + 1)); tmp = a[i]; a[i] = a[j]; a[j] = tmp; } return a; }

  /* ═══════════════ i18n ═══════════════ */
  var I18N = window.MALPOP_ES_I18N || { en: {} };
  function t(key, vars) {
    var d = I18N[state.lang] || I18N.en;
    var s = d[key]; if (s == null) s = I18N.en[key]; if (s == null) s = key;
    if (vars) { for (var k in vars) if (Object.prototype.hasOwnProperty.call(vars, k)) s = s.split('{' + k + '}').join(vars[k]); }
    return s;
  }
  function dt(o) { if (!o) return ''; return o[state.lang] || o.en || ''; }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  var QP = {
    en: { meaning: 'What does this mean?', phrase: 'Which phrase do you use?', mx: 'What do they say in Mexico / LatAm?', tb: 'What would a real speaker say?' },
    ko: { meaning: '무슨 뜻이에요?', phrase: '어떤 표현을 써요?', mx: '멕시코·중남미에서는 뭐라고 해요?', tb: '현지인이라면 뭐라고 할까요?' },
    ja: { meaning: 'どういう意味？', phrase: 'どのフレーズを使う？', mx: 'メキシコ・中南米では何と言う？', tb: '本物の話し手なら何と言う？' },
    zh: { meaning: '这是什么意思？', phrase: '用哪一句？', mx: '墨西哥/拉美怎么说？', tb: '真人会怎么说？' },
    vi: { meaning: 'Nghĩa là gì?', phrase: 'Dùng câu nào?', mx: 'Mexico / Mỹ Latinh nói sao?', tb: 'Người thật sẽ nói gì?' },
    th: { meaning: 'แปลว่าอะไร?', phrase: 'ใช้ประโยคไหน?', mx: 'เม็กซิโก/ลาตินพูดว่าอะไร?', tb: 'คนจริงจะพูดว่าอะไร?' },
    fr: { meaning: 'Que signifie ?', phrase: 'Quelle phrase utilisez-vous ?', mx: 'Que dit-on au Mexique / LatAm ?', tb: 'Que dirait un vrai locuteur ?' },
    de: { meaning: 'Was bedeutet das?', phrase: 'Welchen Satz nutzt du?', mx: 'Wie sagt man in Mexiko / LatAm?', tb: 'Was würde ein echter Sprecher sagen?' },
    id: { meaning: 'Apa artinya?', phrase: 'Frasa mana yang dipakai?', mx: 'Apa kata mereka di Meksiko / LatAm?', tb: 'Apa yang akan dikatakan penutur asli?' },
    pt: { meaning: 'O que significa?', phrase: 'Que frase usa?', mx: 'Como se diz no México / LatAm?', tb: 'O que diria um falante real?' }
  };
  function qp(k) { var d = QP[state.lang] || QP.en; return d[k] || QP.en[k]; }

  /* ═══════════════ Data ═══════════════ */
  var D = {
    pron: window.MALPOP_ES_PRON || { items: [], groups: [] },
    vocab: window.MALPOP_ES_VOCAB || { items: [], categories: [] },
    patterns: window.MALPOP_ES_PATTERNS || { items: [], levels: [] },
    survival: window.MALPOP_ES_SURVIVAL || { items: [], categories: [] },
    dialects: window.MALPOP_ES_DIALECTS || { items: [], categories: [] },
    textbook: window.MALPOP_ES_TEXTBOOK || { items: [] },
    vibe: (function () {
      var vb = window.MALPOP_ES_VIBE || { items: [], categories: [] };
      var vx = window.MALPOP_ES_VIBE_2;
      if (!vx || !vx.items || !vx.items.length) return vb;
      var its = vb.items.concat(vx.items), cs = vb.categories.concat(vx.categories || []);
      var sN = 0; its.forEach(function (x) { if (x.tier !== 'pro') sN++; });
      return { version: 1, packId: 'vibe-100', counts: { total: its.length, sample: sN, pro: its.length - sN }, sampleRule: vb.sampleRule, levels: vb.levels, categories: cs, items: its };
    })(),
    rizz: window.MALPOP_ES_RIZZ || { items: [], groups: [] },
    glue: window.MALPOP_ES_GLUE || null,
    business: null, humor: null
  };
  var EXT = { vocab: 6500, patterns: 4000, survival: 2760, dialects: 300, glue: 100, textbook: 240, rizz: 170, business: 200, humor: 300 };
  var EXT_SAMPLE = { vocab: 255, patterns: 30, survival: 155, dialects: 20, glue: 20, textbook: 10, rizz: 15, business: 25, humor: 10 };
  function extLeft(k) { return state.extLoaded[k] ? 0 : (EXT[k] || 0); }
  function counts() {
    return { pr: D.pron.items.length,
             voc: D.vocab.items.length + extLeft('vocab'),
             pat: D.patterns.items.length + extLeft('patterns'),
             surv: D.survival.items.length + extLeft('survival'),
             dial: D.dialects.items.length + extLeft('dialects'),
             tb: D.textbook.items.length + extLeft('textbook'),
             vb: D.vibe.items.length,
             rz: D.rizz.items.length + extLeft('rizz'),
             glue: (D.glue ? D.glue.items.length : 100) + extLeft('glue'),
             biz: (D.business ? D.business.items.length : 0) + extLeft('business'),
             hum: (D.humor ? D.humor.items.length : 0) + extLeft('humor') };
  }
  function totals() {
    var c = counts(); var tot = c.pr + c.voc + c.pat + c.surv + c.dial + c.tb + c.vb + c.rz + c.glue + c.biz + c.hum;
    var s = D.pron.items.length, p = 0;
    function cnt(arr) { arr.forEach(function (x) { if (x.tier === 'pro') p++; else s++; }); }
    cnt(D.vocab.items); cnt(D.patterns.items); cnt(D.survival.items); cnt(D.dialects.items);
    cnt(D.textbook.items); cnt(D.vibe.items); cnt(D.rizz.items);
    if (D.glue) cnt(D.glue.items); else { s += 16; p += 84; }
    if (D.business) cnt(D.business.items);
    if (D.humor) cnt(D.humor.items);
    ['vocab', 'patterns', 'survival', 'dialects', 'glue', 'textbook', 'rizz', 'business', 'humor'].forEach(function (k) {
      if (!state.extLoaded[k] && EXT[k]) { s += EXT_SAMPLE[k] || 0; p += EXT[k] - (EXT_SAMPLE[k] || 0); }
    });
    return { total: tot, sample: s, pro: p };
  }
  function isOpen(it) { return state.pro || it.tier !== 'pro'; }
  function catOf(cats, id) { for (var i = 0; i < cats.length; i++) if (cats[i].id === id) return cats[i]; return null; }

  /* ═══════════════ TTS (Web Speech API — smart voice ranking: exact locale › quality · safe fallback) ═══════════════
     점수 = 로케일 일치(요청 로케일 정확 100 > 같은 언어 우선 지역 70-… > 언어만 45 / 다른 지역 35) + 품질 가산점.
     고품질: Natural · Neural · Premium · Enhanced · Wavenet · Siri · Google · Online / 로봇 보이스(eSpeak·compact·novelty…)는 감점.
     요청한 언어 접두사(es-*) 보이스가 아예 없을 때만 세션당 1회 가벼운 토스트 안내 후 기본 음성으로 조용히 폴백.
     v2.2 MP3-first: 342 free-sample clips (audio/sample/*.mp3 · 24 kHz mono 48 kbps · loudnorm −16 LUFS · Aoede es) = 142 (v2.1) + 200 core-200 (Survival 100 · Patterns 100) → speechSynthesis fallback. */
  var synth = window.speechSynthesis || null;
  var ttsSeq = 0;
  var voiceCache = {};
  var voiceNoticeShown = false;
  var VOICE_FALLBACK = {
    en: ['en-us', 'en-gb', 'en-au', 'en-ca'], ko: ['ko-kr'], ja: ['ja-jp'], zh: ['zh-cn', 'zh-tw', 'zh-hk'],
    es: ['es-es', 'es-mx', 'es-419', 'es-us'], fr: ['fr-fr', 'fr-ca', 'fr-be', 'fr-ch'], de: ['de-de', 'de-at', 'de-ch'],
    it: ['it-it', 'it-ch'], vi: ['vi-vn'], th: ['th-th'], id: ['id-id'], pt: ['pt-br', 'pt-pt']
  };
  var VOICE_BAD = /espeak|compact|novelty|eloquence|albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|hysterical|jester|junior|organ|superstar|trinoids|whisper|zarvox/i;
  function getVoices() {
    try { var s = window.speechSynthesis || synth; return (s && s.getVoices && s.getVoices()) || []; } catch (e) { return []; }
  }
  function voiceQuality(v) {
    var n = String((v && v.name) || '');
    if (VOICE_BAD.test(n)) return -200;
    var q = 0;
    if (/natural/i.test(n)) q += 60;
    if (/neural/i.test(n)) q += 55;
    if (/premium/i.test(n)) q += 50;
    if (/enhanced/i.test(n)) q += 45;
    if (/wavenet/i.test(n)) q += 45;
    if (/siri/i.test(n)) q += 40;
    if (/google/i.test(n)) q += 35;
    if (/online/i.test(n)) q += 25;
    if (v && v.localService === false) q += 10;
    if (v && v.default) q += 5;
    return q;
  }
  function pickVoice(vs, lang) {
    if (!vs || !vs.length) return null;
    var want = String(lang || VOICE_LANG).toLowerCase().replace(/_/g, '-');
    var base = want.split('-')[0];
    var pref = VOICE_FALLBACK[base] || [want];
    var best = null, bestScore = -1e9;
    for (var i = 0; i < vs.length; i++) {
      var v = vs[i];
      var vl = String((v && v.lang) || '').toLowerCase().replace(/_/g, '-');
      if (!vl || vl.split('-')[0] !== base) continue;
      var s = voiceQuality(v);
      if (vl === want) s += 100;
      else { var fi = pref.indexOf(vl); if (fi >= 0) s += 70 - fi * 3; else if (vl === base) s += 45; else s += 35; }
      if (s > bestScore) { bestScore = s; best = v; }
    }
    return best;
  }
  function voiceFor(lang) {
    if (voiceCache[lang] !== undefined) return voiceCache[lang];
    var v = pickVoice(getVoices(), lang);
    if (v) voiceCache[lang] = v;
    return v;
  }
  function notifyNoVoice() {
    if (voiceNoticeShown) return;
    voiceNoticeShown = true;
    try { toast(t('ttsNoVoice')); } catch (e) {}
  }
  function applyVoice(u, lang) {
    var v = voiceFor(lang);
    if (v) { u.voice = v; return v; }
    notifyNoVoice();
    return null;
  }
  if (synth && synth.addEventListener) {
    try { synth.addEventListener('voiceschanged', function () { voiceCache = {}; }); } catch (e) {}
  }
  /* ═══════════════ 🔊 Native sample MP3 — MP3-first playback + speechSynthesis fallback (v2.1 · 2026-12-30) ═══════════════ */
  var SAMPLE_AUDIO_MAP = {
    "agua": "audio/sample/snd-pr-01.mp3",
    "bueno": "audio/sample/snd-pr-02.mp3",
    "casa": "audio/sample/snd-pr-03.mp3",
    "mañana": "audio/sample/snd-pr-15.mp3",
    "llamarse": "audio/sample/snd-pr-28.mp3",
    "perro": "audio/sample/snd-pr-29.mp3",
    "pero": "audio/sample/snd-pr-30.mp3",
    "chico": "audio/sample/snd-pr-32.mp3",
    "gracias": "audio/sample/snd-pr-34.mp3",
    "hora": "audio/sample/snd-pr-36.mp3",
    "hablar · canción · café": "audio/sample/snd-pr-40.mp3",
    "música · fácil · sábado": "audio/sample/snd-pr-42.mp3",
    "¿Hablas español? ¡Qué rico!": "audio/sample/snd-pr-45.mp3",
    "hola": "audio/sample/vc-saludos-01.mp3",
    "¡Hola! ¿Qué tal?": "audio/sample/vc-saludos-01-ex.mp3",
    "el pan": "audio/sample/vc-comida-01.mp3",
    "¿Nos trae un poco de pan, por favor?": "audio/sample/vc-comida-01-ex.mp3",
    "el agua": "audio/sample/vc-bebida-01.mp3",
    "¿Me trae una botella de agua, por favor?": "audio/sample/vc-bebida-01-ex.mp3",
    "el billete": "audio/sample/vc-viaje-01.mp3",
    "Un billete de ida y vuelta, por favor.": "audio/sample/vc-viaje-01-ex.mp3",
    "el hotel": "audio/sample/vc-hotel-01.mp3",
    "El hotel está en el centro.": "audio/sample/vc-hotel-01-ex.mp3",
    "la tienda": "audio/sample/vc-compras-01.mp3",
    "¿A qué hora abre la tienda?": "audio/sample/vc-compras-01-ex.mp3",
    "la gente": "audio/sample/vc-gente-01.mp3",
    "La gente de aquí es muy amable.": "audio/sample/vc-gente-01-ex.mp3",
    "hoy": "audio/sample/vc-tiempo-01.mp3",
    "Hoy hace mucho calor.": "audio/sample/vc-tiempo-01-ex.mp3",
    "la medicina": "audio/sample/vc-salud-01.mp3",
    "¿Dónde venden medicina?": "audio/sample/vc-salud-01-ex.mp3",
    "ser": "audio/sample/vc-verbos-01.mp3",
    "Soy de Corea del Sur.": "audio/sample/vc-verbos-01-ex.mp3",
    "adios": "audio/sample/vx-greet-001.mp3",
    "tiempo": "audio/sample/vx-time-001.mp3",
    "cafe": "audio/sample/vx-food-001.mp3",
    "asiento": "audio/sample/vx-travel-001.mp3",
    "trabajo": "audio/sample/vx-work-001.mp3",
    "telefono": "audio/sample/vx-tech-001.mp3",
    "feliz": "audio/sample/vx-feel-001.mp3",
    "cuerpo": "audio/sample/vx-body-001.mp3",
    "ven": "audio/sample/vx-verb-001.mp3",
    "dolar": "audio/sample/vx-shopping-001.mp3",
    "relación": "audio/sample/vx-love-001.mp3",
    "pequeño": "audio/sample/vx-adj-001.mp3",
    "levántate": "audio/sample/vx-phrasal-001.mp3",
    "romper el hielo": "audio/sample/vx-idioms-001.mp3",
    "opinión": "audio/sample/vx-daily-001.mp3",
    "cliente comercial": "audio/sample/vx-biz-001.mp3",
    "seguidor de redes sociales": "audio/sample/vx-sns-001.mp3",
    "la crema hidratante": "audio/sample/vx-beauty-001.mp3",
    "cirugía": "audio/sample/vx-medical-001.mp3",
    "código postal": "audio/sample/vx-life-001.mp3",
    "grupo de embarque": "audio/sample/vx-trip-001.mp3",
    "círculo de regreso": "audio/sample/vx-biztalk-001.mp3",
    "tienes que estar bromeando": "audio/sample/vx-drama-001.mp3",
    "flexionar": "audio/sample/vx-trend-001.mp3",
    "repositorio": "audio/sample/vx-itwork-001.mp3",
    "titular": "audio/sample/vx-news-001.mp3",
    "plan de estudios": "audio/sample/vx-study-001.mp3",
    "ponerse en cuclillas": "audio/sample/vx-fitness-001.mp3",
    "mantener la línea": "audio/sample/vx-talk-001.mp3",
    "la escuela": "audio/sample/vx-extra-001.mp3",
    "las matemáticas": "audio/sample/vx-extra2-001.mp3",
    "el pelador": "audio/sample/vx-cook-001.mp3",
    "el trueno": "audio/sample/vx-weather-001.mp3",
    "la perra": "audio/sample/vx-pets-001.mp3",
    "el acelerador": "audio/sample/vx-drive-001.mp3",
    "la letra": "audio/sample/vx-music-001.mp3",
    "el sendero": "audio/sample/vx-nature-001.mp3",
    "el árbitro": "audio/sample/vx-sports-001.mp3",
    "el científico": "audio/sample/vx-science-001.mp3",
    "la maceta": "audio/sample/vx-garden-001.mp3",
    "¿Dónde está la facturación?": "audio/sample/sv-airport-01.mp3",
    "Tengo una reserva a nombre de Kim.": "audio/sample/sv-hotel-01.mp3",
    "¿Tienen mesa para dos?": "audio/sample/sv-food-01.mp3",
    "¿Cuánto cuesta esto?": "audio/sample/sv-shop-01.mp3",
    "¿Dónde está la estación de metro?": "audio/sample/sv-transport-01.mp3",
    "Necesito un médico.": "audio/sample/sv-health-01.mp3",
    "¡Ayuda!": "audio/sample/sv-emergency-01.mp3",
    "Estoy aquí de vacaciones.": "audio/sample/svx-immigration-001.mp3",
    "¿Estás libre?": "audio/sample/svx-taxi-001.mp3",
    "¿Me podría dar un café con leche helado?": "audio/sample/svx-cafe-001.mp3",
    "Hola, ¿podría hacer una reserva?": "audio/sample/svx-phone-001.mp3",
    "¿Dónde está el cajero más cercano?": "audio/sample/svx-bank-001.mp3",
    "¿Dónde puedo comprar entradas para el museo?": "audio/sample/svx-tour-001.mp3",
    "Quiero alquilar un coche.": "audio/sample/svx-car-001.mp3",
    "He perdido mi cartera.": "audio/sample/svx-lost-001.mp3",
    "Quiero alquilar un piso por un mes.": "audio/sample/svx-rent-001.mp3",
    "¿Qué hay para hacer esta noche?": "audio/sample/svx-night-001.mp3",
    "¿Dónde está la oficina de correos más cercana?": "audio/sample/svx-post-001.mp3",
    "Quiero dos entradas para el partido.": "audio/sample/svx-tickets-001.mp3",
    "Quiero pedir cita para el pelo.": "audio/sample/svx-salon-001.mp3",
    "¿Cuánto cuesta la entrada del día?": "audio/sample/svx-gym-001.mp3",
    "Ana es profesora.": "audio/sample/pt-b-01-ex1.mp3",
    "Madrid es la capital de España.": "audio/sample/pt-b-01-ex2.mp3",
    "¿Esto es un taxi?": "audio/sample/pt-b-02-ex1.mp3",
    "¿Esto es un autobús para el centro?": "audio/sample/pt-b-02-ex2.mp3",
    "¿Dónde queda la estación de metro?": "audio/sample/pt-t-01-ex1.mp3",
    "¿Dónde queda el hotel?": "audio/sample/pt-t-01-ex2.mp3",
    "¿Dónde hay una farmacia?": "audio/sample/pt-t-02-ex1.mp3",
    "¿Dónde hay un cajero?": "audio/sample/pt-t-02-ex2.mp3",
    "¿Podrías ayudarme un momento?": "audio/sample/pt-d-01-ex1.mp3",
    "¿Podrías hablar más despacio?": "audio/sample/pt-d-01-ex2.mp3",
    "¿Podría repetir, por favor?": "audio/sample/pt-d-02-ex1.mp3",
    "¿Podría traerme la cuenta?": "audio/sample/pt-d-02-ex2.mp3",
    "Espero que estés teniendo buena música.": "audio/sample/px-p-001-ex1.mp3",
    "Gracias por tomarse el tiempo de enviar el informe.": "audio/sample/px-p-002-ex1.mp3",
    "¡Hombre, cuánto tiempo!": "audio/sample/vb-001-casual.mp3",
    "¡Qué alegría verte! ¿Qué tal todo?": "audio/sample/vb-001-polite.mp3",
    "Mucho gusto en volver a verle, señor García.": "audio/sample/vb-001-formal.mp3",
    "Me pones un cafelito.": "audio/sample/vb-006-casual.mp3",
    "Un café con leche, por favor.": "audio/sample/vb-006-polite.mp3",
    "Quisiera un café con leche, si es posible.": "audio/sample/vb-006-formal.mp3",
    "¡Qué guapa estás hoy!": "audio/sample/rz-01.mp3",
    "Perdona, ¿te importa si me siento aquí?": "audio/sample/rz-11.mp3",
    "Me gustas mucho, de verdad.": "audio/sample/rz-21.mp3",
    "Me pongo un poco nervioso contigo, en el buen sentido.": "audio/sample/rzx-crush-01.mp3",
    "¿Siempre eres así de encantadora o es sólo para mí?": "audio/sample/rzx-flirt-01.mp3",
    "Siempre haces que la gente se sienta bienvenida.": "audio/sample/rzx-confess-01.mp3",
    "¿Qué le apetece: una acogedora cafetería o un largo paseo?": "audio/sample/rzx-date-01.mp3",
    "el coche": "audio/sample/dl-pal-01-a.mp3",
    "el carro": "audio/sample/dl-pal-01-b.mp3",
    "¡Vale!": "audio/sample/dl-fra-01-a.mp3",
    "¡Sale! / ¡Va!": "audio/sample/dl-fra-01-b.mp3",
    "Vosotros habláis español.": "audio/sample/dl-gra-01-a.mp3",
    "Ustedes hablan español.": "audio/sample/dl-gra-01-b.mp3",
    "Vale": "audio/sample/dl-jer-01-a.mp3",
    "Órale": "audio/sample/dl-jer-01-b.mp3",
    "¿Cómo está usted? — Muy bien, gracias, ¿y usted?": "audio/sample/tb-01-textbook.mp3",
    "¿Qué tal? — Bien, ¿y tú?": "audio/sample/tb-01-real.mp3",
    "Mi nombre es Kim Ji-ho.": "audio/sample/tb-02-textbook.mp3",
    "Me llamo Jiho.": "audio/sample/tb-02-real.mp3",
    "Quiero ir, pero no tengo tiempo.": "audio/sample/gl-001-ex.mp3",
    "ya": "audio/sample/gl-026.mp3",
    "Ya he comido.": "audio/sample/gl-026-ex.mp3",
    "este…": "audio/sample/gl-051.mp3",
    "Este… no sé cómo decirlo.": "audio/sample/gl-051-ex.mp3",
    "¿Cómo estás?": "audio/sample/gl-076.mp3",
    "¿Cómo estás? — Bien, ¿y tú?": "audio/sample/gl-076-ex.mp3",
    "en primer lugar": "audio/sample/glx-075.mp3",
    "¿Por qué lo compraste en primer lugar?": "audio/sample/glx-075-ex.mp3",
    "Vuelo a Madrid, por favor.": "audio/sample/sv-airport-02.mp3",
    "Aquí tiene mi pasaporte y mi billete.": "audio/sample/sv-airport-03.mp3",
    "¿Puedo ver su pasaporte?": "audio/sample/sv-airport-04.mp3",
    "¿Cuántas maletas factura?": "audio/sample/sv-airport-05.mp3",
    "Quisiera hacer el check-in.": "audio/sample/sv-hotel-02.mp3",
    "¿Me puede dar la llave?": "audio/sample/sv-hotel-03.mp3",
    "¿A qué hora es el desayuno?": "audio/sample/sv-hotel-04.mp3",
    "¿El desayuno está incluido?": "audio/sample/sv-hotel-05.mp3",
    "¿Se puede comer en la terraza?": "audio/sample/sv-food-02.mp3",
    "¿Me trae la carta, por favor?": "audio/sample/sv-food-03.mp3",
    "¿Tienen menú del día?": "audio/sample/sv-food-04.mp3",
    "¿Qué me recomienda?": "audio/sample/sv-food-05.mp3",
    "¿Tiene esto en otra talla?": "audio/sample/sv-shop-02.mp3",
    "¿Puedo probármelo?": "audio/sample/sv-shop-03.mp3",
    "¿Dónde está el probador?": "audio/sample/sv-shop-04.mp3",
    "¿Es muy caro?": "audio/sample/sv-shop-05.mp3",
    "¿Qué línea va al centro?": "audio/sample/sv-transport-02.mp3",
    "Un billete sencillo, por favor.": "audio/sample/sv-transport-03.mp3",
    "¿Cuántas paradas son?": "audio/sample/sv-transport-04.mp3",
    "¿Dónde hay que hacer transbordo?": "audio/sample/sv-transport-05.mp3",
    "¿Dónde está el centro de salud?": "audio/sample/sv-health-02.mp3",
    "Me duele la cabeza.": "audio/sample/sv-health-03.mp3",
    "Me duele el estómago.": "audio/sample/sv-health-04.mp3",
    "Tengo fiebre.": "audio/sample/sv-health-05.mp3",
    "¡Socorro!": "audio/sample/sv-emergency-02.mp3",
    "Llame a una ambulancia, por favor.": "audio/sample/sv-emergency-03.mp3",
    "Llame a la policía, por favor.": "audio/sample/sv-emergency-04.mp3",
    "Hay un accidente.": "audio/sample/sv-emergency-05.mp3",
    "¿Dónde está el mostrador de facturación?": "audio/sample/svx-airport-001.mp3",
    "Tengo una reserva para esta noche.": "audio/sample/svx-hotel-001.mp3",
    "Queremos una mesa para tres, por favor.": "audio/sample/svx-food-001.mp3",
    "¿Cuánto cuesta este?": "audio/sample/svx-shop-001.mp3",
    "Quisiera ver a un médico.": "audio/sample/svx-health-001.mp3",
    "¿Dónde está la estación de metro más cercana?": "audio/sample/svx-transport-001.mp3",
    "¿A qué terminal es mi vuelo?": "audio/sample/svx-airport-002.mp3",
    "Estoy aquí por negocios.": "audio/sample/svx-immigration-002.mp3",
    "Estoy aquí para registrarme.": "audio/sample/svx-hotel-002.mp3",
    "No tenemos reserva.": "audio/sample/svx-food-002.mp3",
    "¿Cuánto al aeropuerto?": "audio/sample/svx-taxi-002.mp3",
    "¿Está esto en oferta?": "audio/sample/svx-shop-002.mp3",
    "Tengo una cita a las tres.": "audio/sample/svx-health-002.mp3",
    "¡Llame a la policía!": "audio/sample/svx-emergency-001.mp3",
    "¿Qué línea va al centro de la ciudad?": "audio/sample/svx-transport-002.mp3",
    "Me gustaría una mesa para cuatro esta noche.": "audio/sample/svx-phone-002.mp3",
    "Quisiera un asiento de ventana, por favor.": "audio/sample/svx-airport-003.mp3",
    "Me quedo dos semanas.": "audio/sample/svx-immigration-003.mp3",
    "Reservé a través de una aplicación.": "audio/sample/svx-hotel-003.mp3",
    "¿Podemos sentarnos afuera?": "audio/sample/svx-food-003.mp3",
    "¿Podrías usar el medidor, por favor?": "audio/sample/svx-taxi-003.mp3",
    "¿Puedo tomar un capuchino con leche de avena?": "audio/sample/svx-cafe-002.mp3",
    "¿Tienes esto en otro color?": "audio/sample/svx-shop-003.mp3",
    "No tengo una cita.": "audio/sample/svx-health-003.mp3",
    "¡Llame una ambulancia!": "audio/sample/svx-emergency-002.mp3",
    "¿Podrías mostrarme el camino a la plataforma?": "audio/sample/svx-transport-003.mp3",
    "¿Tiene alguna vacante a las siete?": "audio/sample/svx-phone-003.mp3",
    "Quisiera un asiento en el pasillo, por favor.": "audio/sample/svx-airport-004.mp3",
    "Me quedaré en el hotel Hilton.": "audio/sample/svx-immigration-004.mp3",
    "¿Está incluido el desayuno?": "audio/sample/svx-hotel-004.mp3",
    "¿Podemos sentarnos junto a la ventana?": "audio/sample/svx-food-004.mp3",
    "¿Cuánto tiempo tardará?": "audio/sample/svx-taxi-004.mp3",
    "Un café solo pequeño, por favor.": "audio/sample/svx-cafe-003.mp3",
    "¿Tienes esto en un tamaño más pequeño?": "audio/sample/svx-shop-004.mp3",
    "Tengo fiebre y tos.": "audio/sample/svx-health-004.mp3",
    "Ha habido un accidente.": "audio/sample/svx-emergency-003.mp3",
    "¿Es esta la plataforma adecuada para el aeropuerto?": "audio/sample/svx-transport-004.mp3",
    "¿Podemos reservar para mañana por la noche?": "audio/sample/svx-phone-004.mp3",
    "¿Cuántas maletas puedo facturar?": "audio/sample/svx-airport-005.mp3",
    "Me quedo con un amigo.": "audio/sample/svx-immigration-005.mp3",
    "¿Podría darme el menú en inglés?": "audio/sample/svx-food-005.mp3",
    "Por favor conduzca con cuidado.": "audio/sample/svx-taxi-005.mp3",
    "¿Tienes descafeinado?": "audio/sample/svx-cafe-004.mp3",
    "¿Tienes esto en un tamaño más grande?": "audio/sample/svx-shop-005.mp3",
    "Tengo dolor de estómago.": "audio/sample/svx-health-005.mp3",
    "Alguien está herido.": "audio/sample/svx-emergency-004.mp3",
    "¿En qué dirección va el tren?": "audio/sample/svx-transport-005.mp3",
    "Me gustaría reservar un tour para dos personas.": "audio/sample/svx-phone-005.mp3",
    "¿Cuándo es la hora de salida?": "audio/sample/svx-hotel-005.mp3",
    "¿Puedo calentarlo más?": "audio/sample/svx-cafe-005.mp3",
    "Está inconsciente.": "audio/sample/svx-emergency-005.mp3",
    "Quiero cambiar euros a pesos.": "audio/sample/svx-bank-002.mp3",
    "¿Cuál es el tipo de cambio de hoy?": "audio/sample/svx-bank-003.mp3",
    "¿Hay alguna comisión por el cambio?": "audio/sample/svx-bank-004.mp3",
    "¿Aceptan pago con tarjeta?": "audio/sample/svx-bank-005.mp3",
    "¿Hay visita guiada en inglés?": "audio/sample/svx-tour-002.mp3",
    "¿A qué hora abre la catedral?": "audio/sample/svx-tour-003.mp3",
    "¿Cuánto cuesta la entrada al museo?": "audio/sample/svx-tour-004.mp3",
    "¿Hay descuento para estudiantes?": "audio/sample/svx-tour-005.mp3",
    "¿Tienen coches disponibles para mañana?": "audio/sample/svx-car-002.mp3",
    "¿Cuánto cuesta alquilar un coche por tres días?": "audio/sample/svx-car-003.mp3",
    "¿El seguro está incluido?": "audio/sample/svx-car-004.mp3",
    "¿Qué cubre el seguro?": "audio/sample/svx-car-005.mp3",
    "No encuentro mi móvil.": "audio/sample/svx-lost-002.mp3",
    "¿Dónde está la comisaría más cercana?": "audio/sample/svx-lost-003.mp3",
    "Quiero denunciar un robo.": "audio/sample/svx-lost-004.mp3",
    "Me han robado el bolso.": "audio/sample/svx-lost-005.mp3",
    "¿Cuánto es la renta mensual?": "audio/sample/svx-rent-002.mp3",
    "¿La renta incluye los gastos?": "audio/sample/svx-rent-003.mp3",
    "¿El agua está incluida?": "audio/sample/svx-rent-004.mp3",
    "¿La electricidad está incluida?": "audio/sample/svx-rent-005.mp3",
    "¿Me recomienda un bar por aquí?": "audio/sample/svx-night-002.mp3",
    "¿Dónde está el baño?": "audio/sample/pt-b-03-ex1.mp3",
    "¿Dónde están las llaves?": "audio/sample/pt-b-03-ex2.mp3",
    "¿Cómo voy a la catedral?": "audio/sample/pt-t-03-ex1.mp3",
    "¿Cómo voy al aeropuerto?": "audio/sample/pt-t-03-ex2.mp3",
    "¿Te importa si abro la ventana?": "audio/sample/pt-d-03-ex1.mp3",
    "¿Te importa si me siento aquí?": "audio/sample/pt-d-03-ex2.mp3",
    "Gracias por responderme tan cansado.": "audio/sample/px-p-003-ex1.mp3",
    "Tengo hambre.": "audio/sample/pt-b-04-ex1.mp3",
    "Tengo veinte euros.": "audio/sample/pt-b-04-ex2.mp3",
    "¿Está muy lejos de aquí?": "audio/sample/pt-t-04-ex1.mp3",
    "¿Está lejos de la estación?": "audio/sample/pt-t-04-ex2.mp3",
    "¿Te viene bien a las ocho?": "audio/sample/pt-d-04-ex1.mp3",
    "¿Te viene bien quedar el viernes?": "audio/sample/pt-d-04-ex2.mp3",
    "Me comunico contigo sobre el nuevo proyecto.": "audio/sample/px-p-004-ex1.mp3",
    "¿Tiene una mesa para dos?": "audio/sample/pt-b-05-ex1.mp3",
    "Quiero ir a este hotel.": "audio/sample/pt-t-05-ex1.mp3",
    "Quiero ir al centro de la ciudad.": "audio/sample/pt-t-05-ex2.mp3",
    "Me gustaría probar el gazpacho.": "audio/sample/pt-d-05-ex1.mp3",
    "Me gustaría hacer una reserva.": "audio/sample/pt-d-05-ex2.mp3",
    "Estoy dando seguimiento a mi mensaje sobre el horario.": "audio/sample/px-p-005-ex1.mp3",
    "No tengo cambio.": "audio/sample/pt-b-06-ex1.mp3",
    "No tengo tiempo hoy.": "audio/sample/pt-b-06-ex2.mp3",
    "Lléveme a este hotel, por favor.": "audio/sample/pt-t-06-ex1.mp3",
    "Lléveme al aeropuerto, por favor.": "audio/sample/pt-t-06-ex2.mp3",
    "Quisiera hablar con el encargado.": "audio/sample/pt-d-06-ex1.mp3",
    "Quisiera cambiar esta camisa, por favor.": "audio/sample/pt-d-06-ex2.mp3",
    "Sólo un breve recordatorio sobre los términos del contrato.": "audio/sample/px-p-006-ex1.mp3",
    "Quiero un café con leche.": "audio/sample/pt-b-07-ex1.mp3",
    "Quiero ir al centro.": "audio/sample/pt-b-07-ex2.mp3",
    "¿Me puede llevar a la playa?": "audio/sample/pt-t-07-ex1.mp3",
    "¿Me puede llevar a este hotel?": "audio/sample/pt-t-07-ex2.mp3",
    "¿Sería posible cambiarme de mesa?": "audio/sample/pt-d-07-ex1.mp3",
    "¿Sería posible una habitación más tranquila?": "audio/sample/pt-d-07-ex2.mp3",
    "Sólo quería comprobar el nuevo proyecto.": "audio/sample/px-p-007-ex1.mp3",
    "¿Quieres tomar algo?": "audio/sample/pt-b-08-ex1.mp3",
    "¿Quieres venir con nosotros?": "audio/sample/pt-b-08-ex2.mp3",
    "¿Cuánto cuesta ir a la estación?": "audio/sample/pt-t-08-ex1.mp3",
    "¿Cuánto cuesta ir al centro?": "audio/sample/pt-t-08-ex2.mp3",
    "¿Me harías el favor de cerrar la puerta?": "audio/sample/pt-d-08-ex1.mp3",
    "¿Me harías el favor de pasarme la sal?": "audio/sample/pt-d-08-ex2.mp3",
    "Quería seguir nuestra conversación sobre el horario.": "audio/sample/px-p-008-ex1.mp3",
    "Me gusta la paella.": "audio/sample/pt-b-09-ex1.mp3",
    "Me gusta bailar.": "audio/sample/pt-b-09-ex2.mp3",
    "Un billete de Madrid a Toledo, por favor.": "audio/sample/pt-t-09-ex1.mp3",
    "¿Puedes echarme una mano con la maleta?": "audio/sample/pt-d-09-ex1.mp3",
    "¿Puedes echarme una mano con esto?": "audio/sample/pt-d-09-ex2.mp3",
    "Como prometí, te envío el informe.": "audio/sample/px-p-009-ex1.mp3",
    "No me gusta el pescado.": "audio/sample/pt-b-10-ex1.mp3",
    "No me gusta nada el frío.": "audio/sample/pt-b-10-ex2.mp3",
    "¿A qué hora sale el tren?": "audio/sample/pt-t-10-ex1.mp3",
    "¿A qué hora sale el próximo autobús?": "audio/sample/pt-t-10-ex2.mp3",
    "— ¿Me ayudas? — Claro, sin problema.": "audio/sample/pt-d-10-ex1.mp3",
    "Claro, sin problema, dime.": "audio/sample/pt-d-10-ex2.mp3",
    "Encuentre la factura adjunta a este correo electrónico.": "audio/sample/px-p-010-ex1.mp3",
    "¿Te gusta el flamenco?": "audio/sample/pt-b-11-ex1.mp3",
    "¿Te gusta cocinar?": "audio/sample/pt-b-11-ex2.mp3",
    "¿A qué hora llega el tren a Sevilla?": "audio/sample/pt-t-11-ex1.mp3",
    "¿A qué hora llega mi vuelo?": "audio/sample/pt-t-11-ex2.mp3",
    "— ¿Qué cenamos? — Lo que quieras.": "audio/sample/pt-d-11-ex1.mp3",
    "Lo que quieras, pero no muy caro.": "audio/sample/pt-d-11-ex2.mp3",
    "Adjunto la hoja de presupuesto para su revisión.": "audio/sample/px-p-011-ex1.mp3",
    "Soy estudiante.": "audio/sample/pt-b-12-ex1.mp3",
    "Soy coreano.": "audio/sample/pt-b-12-ex2.mp3",
    "¿En qué andén sale el tren?": "audio/sample/pt-t-12-ex1.mp3",
    "¿En qué andén sale el AVE a Madrid?": "audio/sample/pt-t-12-ex2.mp3",
    "— ¿Té o café? — Me da igual.": "audio/sample/pt-d-12-ex1.mp3",
    "Me da igual, elige tú.": "audio/sample/pt-d-12-ex2.mp3",
    "¿Podrías echarle un vistazo al informe cuando tengas un momento?": "audio/sample/px-p-012-ex1.mp3",
    "¿Eres de aquí?": "audio/sample/pt-b-13-ex1.mp3",
    "¿Eres estudiante?": "audio/sample/pt-b-13-ex2.mp3",
    "¿Tengo que cambiar?": "audio/sample/pt-t-13-ex1.mp3",
    "¿Tengo que cambiar en Atocha?": "audio/sample/pt-t-13-ex2.mp3",
    "Me apetece un helado.": "audio/sample/pt-d-13-ex1.mp3",
    "Me apetece salir esta noche.": "audio/sample/pt-d-13-ex2.mp3",
    "Por favor revise la factura antes de la reunión.": "audio/sample/px-p-013-ex1.mp3",
    "¿Cómo te llamas? — Me llamo Ana.": "audio/sample/pt-b-14-ex1.mp3",
    "Hola, ¿cómo te llamas?": "audio/sample/pt-b-14-ex2.mp3",
    "¿Dónde hago transbordo para el aeropuerto?": "audio/sample/pt-t-14-ex1.mp3",
    "¿Dónde hago transbordo?": "audio/sample/pt-t-14-ex2.mp3",
    "Tengo ganas de viajar a Sevilla.": "audio/sample/pt-d-14-ex1.mp3",
    "Tengo muchas ganas de verte.": "audio/sample/pt-d-14-ex2.mp3",
    "He compartido contigo la hoja de presupuesto en la carpeta.": "audio/sample/px-p-014-ex1.mp3",
    "Me llamo como mi abuelo.": "audio/sample/pt-b-15-ex2.mp3",
    "¿Cuánto tarda en llegar?": "audio/sample/pt-t-15-ex1.mp3",
    "¿Cuánto tarda el trayecto?": "audio/sample/pt-t-15-ex2.mp3",
    "Estoy pensando en aprender español.": "audio/sample/pt-d-15-ex1.mp3",
    "Estoy pensando en ir a Barcelona.": "audio/sample/pt-d-15-ex2.mp3",
    "¿Podrías enviarme el informe antes del día 15?": "audio/sample/px-p-015-ex1.mp3",
    "¿De dónde eres?": "audio/sample/pt-b-16-ex1.mp3",
    "¿De dónde eres, de México o de España?": "audio/sample/pt-b-16-ex2.mp3",
    "¿Está incluido el IVA?": "audio/sample/pt-t-16-ex2.mp3",
    "Acabo de llegar al hotel.": "audio/sample/pt-d-16-ex1.mp3",
    "Acabo de hablar con mi madre.": "audio/sample/pt-d-16-ex2.mp3",
    "Te enviaré la factura en cuanto la tenga.": "audio/sample/px-p-016-ex1.mp3",
    "Soy de Busan.": "audio/sample/pt-b-17-ex1.mp3",
    "Tengo una reserva para dos personas.": "audio/sample/pt-t-17-ex2.mp3",
    "Voy a salir en un rato.": "audio/sample/pt-d-17-ex1.mp3",
    "Voy a llamarte en un rato.": "audio/sample/pt-d-17-ex2.mp3",
    "Estoy copiando al director del proyecto en este correo electrónico.": "audio/sample/px-p-017-ex1.mp3",
    "¿Cuánto cuesta el billete?": "audio/sample/pt-b-18-ex1.mp3"
  };
  var sampleAudio = { el: null, token: 0, playing: null, last: null };
  /* ═══════════════ ☁️ Backblaze B2 PRO MP3 index (spanish/audio/b2/<id>.mp3 · 5,720 clips · 2026-12-31 · es-ES-ElviraNeural · edge-tts)
     1호기 500: Survival 250 (PRO front: base pack sv-airport-06 … sv-emergency-28 + ext pack head svx-airport-006 … svx-health-009)
       + Patterns 250 (143 patterns: beginner pt-b-19 … pt-b-56 · travel pt-t-18 … pt-t-78 · daily pt-d-18 … pt-d-52 · polite px-p-018 … px-p-053).
     2호기 1,000: Survival 500 (next PRO cards in list order: svx-emergency-009 … svx-cafe-059 — emergency · transport · phone · airport ·
       immigration · hotel · food · taxi · cafe · shop · health)
       + Patterns 500 (250 clips · 392 patterns: beginner pt-b-57 … px-b-065 · travel pt-t-79 … px-t-090 ·
       daily pt-d-54 … px3-d-053 · polite px-p-054 … px-p-151).
     3호기 70: Rizz +70 (data-rizz-ext.js rzx-crush-02 … rzx-date-10 — 21 crush · 20 flirt · 20 confess · 9 date · all PRO).
     4호기 150: 🌡️ Vibe +150 (data-vibe-2.js vb-051 … vb-100 — 10 new categories × 5 sets · casual/polite/formal · 10 SAMPLE / 40 PRO sets · all lines).
     5호기 1,000: Survival 500 (next PRO cards in list order: svx-shop-060 … svx-lost-066 — shop · health · emergency · airport · immigration ·
       hotel · food · taxi · cafe · bank · tour · car · lost)
       + Patterns 500 (500 single-example PRO patterns: beginner px-b-066 … px-b-190 · travel px-t-091 … px-t-215 ·
       daily px3-d-054 … px3-d-180 · polite px-p-152 … px-p-276).
     6호기 1,000: Survival 500 (next PRO cards in list order: svx-lost-067 … svx-salon-093 — lost · rent · night · post · tickets · salon)
       + Patterns 500 (500 single-example PRO patterns: beginner px-b-191 … px-b-335 · travel px-t-216 … px-t-360 ·
       daily px3-d-181 … px3-d-250 · polite px-p-277 … px-p-420).
     7호기 1,000: Survival 500 (next PRO cards in list order: svx-salon-094 … svx-laundry-024 — salon · gym · beach · delivery · pet · cinema · laundry)
       + Patterns 500 (500 single-example PRO patterns: beginner px-b-336 … px-b-508 · travel px-t-361 … px-t-527 ·
       polite px-p-421 … px-p-586 · daily exhausted).
     8호기 1,000: Survival 500 (next PRO cards in list order: svx-laundry-025 … svx-family-049 — laundry · school · neighbor · weather · stadium · family)
       + Patterns 500 (500 single-example PRO patterns: beginner px-b-509 … px-b-677 · travel px-t-528 … px-t-711 ·
       polite px-p-587 … px-p-755 · daily exhausted).
     Streamed from the public Backblaze B2 bucket `malpop-audio`:
     https://f004.backblazeb2.com/file/malpop-audio/spanish/audio/b2/<id>.mp3 (CORS + Range enabled · audio/mpeg).
     Playback order: repo-local audio/sample/*.mp3 (SAMPLE_AUDIO_MAP · 342 clips) FIRST → B2 stream (this map · 5,720 clips) → smart es-ES TTS.
     Mirror of audio/b2_map.json (5,720 keys). ═══════════════ */
  var B2_AUDIO_BASE = 'https://f004.backblazeb2.com/file/malpop-audio/spanish/';
  var B2_AUDIO_DIR = 'audio/b2/';
  var B2_AUDIO_MAP = {
    "Una maleta y una mochila de mano.": "sv-airport-06",
    "¿Me da el asiento de pasillo?": "sv-airport-07",
    "¿Me da el asiento de ventana?": "sv-airport-08",
    "¿Dónde está el control de seguridad?": "sv-airport-09",
    "¿Tengo que sacar el portátil?": "sv-airport-10",
    "¿Dónde está la puerta de embarque?": "sv-airport-11",
    "¿A qué hora empieza el embarque?": "sv-airport-12",
    "¿El vuelo sale a tiempo?": "sv-airport-13",
    "El vuelo lleva dos horas de retraso.": "sv-airport-14",
    "¿Han cambiado la puerta?": "sv-airport-15",
    "¿Han salido ya las maletas?": "sv-airport-16",
    "¿En qué cinta está el equipaje?": "sv-airport-17",
    "No ha llegado mi maleta.": "sv-airport-18",
    "Mi maleta está rota.": "sv-airport-19",
    "Soy el pasajero del vuelo IB 312.": "sv-airport-20",
    "¿Dónde recojo el equipaje?": "sv-airport-21",
    "¿Hay que rellenar este formulario?": "sv-airport-22",
    "Es mi primera vez en España.": "sv-airport-23",
    "Vengo de vacaciones, diez días.": "sv-airport-24",
    "Me alojo en este hotel.": "sv-airport-25",
    "¿Dónde está la parada del aerobús?": "sv-airport-26",
    "¿Cuánto cuesta el billete de metro?": "sv-airport-27",
    "¿Hay una máquina para comprar billetes?": "sv-airport-28",
    "¿Dónde puedo comprar una tarjeta de transporte?": "sv-airport-29",
    "¿Dónde está la sala de espera?": "sv-airport-30",
    "¿Hay wifi en el aeropuerto?": "sv-airport-31",
    "¿Dónde puedo cargar el móvil?": "sv-airport-32",
    "¿Hay un baño por aquí?": "sv-airport-33",
    "¿Dónde está la oficina de objetos perdidos?": "sv-airport-34",
    "He perdido mi tarjeta de embarque.": "sv-airport-35",
    "¿Puedo llevar esta maleta como equipaje de mano?": "sv-airport-36",
    "¿Dónde está la aduana?": "sv-airport-37",
    "No tengo nada que declarar.": "sv-airport-38",
    "¿Hay un taxi disponible?": "sv-airport-39",
    "¿Cuánto cuesta ir al centro en taxi?": "sv-airport-40",
    "¿A qué hora hay que dejar la habitación?": "sv-hotel-06",
    "¿Puedo dejar el equipaje aquí?": "sv-hotel-07",
    "¿Me puede llamar a un taxi?": "sv-hotel-08",
    "¿Cuál es la contraseña del wifi?": "sv-hotel-09",
    "No funciona el aire acondicionado.": "sv-hotel-10",
    "No hay agua caliente.": "sv-hotel-11",
    "La habitación es un poco ruidosa.": "sv-hotel-12",
    "¿Puede cambiarme de habitación?": "sv-hotel-13",
    "¿Me puede traer otra toalla?": "sv-hotel-14",
    "¿Me puede traer una manta?": "sv-hotel-15",
    "¿Tiene un enchufe ?": "sv-hotel-16",
    "¿Dónde está el ascensor?": "sv-hotel-17",
    "¿Hay caja fuerte en la habitación?": "sv-hotel-18",
    "¿Hay que dejar una fianza?": "sv-hotel-19",
    "¿Se puede pagar con tarjeta?": "sv-hotel-20",
    "¿Me puede dar la factura?": "sv-hotel-21",
    "Necesito dos llaves.": "sv-hotel-22",
    "¿Hay una habitación doble libre?": "sv-hotel-23",
    "¿Cuánto cuesta una noche?": "sv-hotel-24",
    "¿Puedo ver la habitación primero?": "sv-hotel-25",
    "¿A qué hora hay que desalojar?": "sv-hotel-26",
    "¿Hay servicio de habitaciones?": "sv-hotel-27",
    "¿A qué hora cierra la piscina?": "sv-hotel-28",
    "¿Hay aparcamiento en el hotel?": "sv-hotel-29",
    "¿Dónde se puede aparcar?": "sv-hotel-30",
    "Me gustaría una habitación con vistas.": "sv-hotel-31",
    "¿Tiene una habitación más tranquila?": "sv-hotel-32",
    "El wifi no funciona en la habitación.": "sv-hotel-33",
    "¿Cuál es el número de mi habitación?": "sv-hotel-34",
    "¿Hay un supermercado cerca del hotel?": "sv-hotel-35",
    "¿Me puede recomendar un restaurante?": "sv-hotel-36",
    "¿Hay que reservar para cenar?": "sv-hotel-37",
    "Quiero poner una queja.": "sv-hotel-38",
    "¿Puedo quedarme una hora más?": "sv-hotel-39",
    "¿Hay toallas de repuesto?": "sv-hotel-40",
    "¿Qué lleva la paella?": "sv-food-06",
    "Soy alérgico al marisco.": "sv-food-07",
    "Soy alérgica a los frutos secos.": "sv-food-08",
    "No puedo comer gluten.": "sv-food-09",
    "¿Esto lleva cerdo?": "sv-food-10",
    "¿Esto lleva cilantro?": "sv-food-11",
    "¿Es muy picante?": "sv-food-12",
    "Sin cebolla, por favor.": "sv-food-13",
    "Sin ajo, por favor.": "sv-food-14",
    "Para mí, una ración de calamares.": "sv-food-15",
    "Una tapa de tortilla, por favor.": "sv-food-16",
    "¿Tienen tapas variadas?": "sv-food-17",
    "¿El pan está incluido?": "sv-food-18",
    "¿Qué es el gazpacho?": "sv-food-19",
    "Para beber, agua sin gas.": "sv-food-20",
    "Un vino de la casa, por favor.": "sv-food-21",
    "Una caña, por favor.": "sv-food-22",
    "¿Me trae la cuenta?": "sv-food-23",
    "¿Aceptan tarjeta?": "sv-food-24",
    "¿Se puede pagar por separado?": "sv-food-25",
    "La propina no está incluida, ¿verdad?": "sv-food-26",
    "¿Tienen algo vegetariano?": "sv-food-27",
    "¿Hay menú infantil?": "sv-food-28",
    "Está buenísimo.": "sv-food-29",
    "La sopa está un poco salada.": "sv-food-30",
    "¿Me lo pone para llevar?": "sv-food-31",
    "Reserva para las nueve, a nombre de Park.": "sv-food-33",
    "¿Cuánto hay que esperar?": "sv-food-34",
    "Un café solo y un cortado.": "sv-food-35",
    "¿Tienen menú en inglés?": "sv-food-36",
    "¿Qué es lo más típico de aquí?": "sv-food-37",
    "¿Tienen postre casero?": "sv-food-38",
    "¿Puedo cambiar la guarnición?": "sv-food-39",
    "Estoy lleno, gracias.": "sv-food-40",
    "¿Tiene algo más barato?": "sv-shop-06",
    "¿Me hace un descuento?": "sv-shop-07",
    "¿Esto está de oferta?": "sv-shop-08",
    "¿Dónde está la caja?": "sv-shop-09",
    "Solo estoy mirando, gracias.": "sv-shop-10",
    "¿Me lo puede envolver para regalo?": "sv-shop-11",
    "¿Puedo pagar con tarjeta?": "sv-shop-12",
    "¿Aceptan efectivo?": "sv-shop-13",
    "¿Me da el recibo?": "sv-shop-14",
    "¿Tienen bolsas de papel?": "sv-shop-15",
    "¿Se puede cambiar si no me queda bien?": "sv-shop-16",
    "¿Cuál es la política de devolución?": "sv-shop-17",
    "Busco un regalo para mi madre.": "sv-shop-18",
    "¿Tienen algo típico de aquí?": "sv-shop-19",
    "¿Es de cuero?": "sv-shop-20",
    "¿Es artesanal?": "sv-shop-21",
    "¿Puedo pagar sin IVA?": "sv-shop-22",
    "¿Dónde hay un cajero automático?": "sv-shop-23",
    "¿A qué hora cierran?": "sv-shop-24",
    "¿Está abierto los domingos?": "sv-shop-25",
    "¿Tiene esto en otro color?": "sv-shop-26",
    "¿Me lo puede enseñar?": "sv-shop-27",
    "¿Cuál me recomienda?": "sv-shop-28",
    "¿Me lo envía a mi hotel?": "sv-shop-29",
    "Me lo llevo.": "sv-shop-30",
    "¿Me avisa cuando lleguemos?": "sv-transport-06",
    "¿Este autobús va a la playa?": "sv-transport-07",
    "¿Dónde se compran los billetes de autobús?": "sv-transport-08",
    "¿A qué hora pasa el próximo?": "sv-transport-09",
    "Parada, por favor.": "sv-transport-11",
    "¿Me puede llevar a esta dirección?": "sv-transport-12",
    "¿Cuánto cuesta hasta el aeropuerto?": "sv-transport-13",
    "¿Puede poner el taxímetro?": "sv-transport-14",
    "¿Me da un recibo?": "sv-transport-15",
    "¿Está libre?": "sv-transport-16",
    "Al aeropuerto, por favor.": "sv-transport-17",
    "¿Cómo llego a la catedral?": "sv-transport-18",
    "Siga todo recto y gire a la derecha.": "sv-transport-19",
    "¿Está cerca de aquí?": "sv-transport-20",
    "¿Se puede ir a pie?": "sv-transport-21",
    "¿Dónde está la parada de autobús?": "sv-transport-22",
    "¿Este tren para en Sevilla?": "sv-transport-23",
    "¿En qué andén está el tren?": "sv-transport-24",
    "¿Hay que validar el billete?": "sv-transport-25",
    "¿Dónde está el baño de la estación?": "sv-transport-26",
    "Estoy perdido, ¿me ayuda?": "sv-transport-27",
    "¿Me puede enseñar en el mapa?": "sv-transport-28",
    "¿Hay un tren más tarde?": "sv-transport-29",
    "¿Dónde puedo coger un taxi?": "sv-transport-30",
    "Me duele la garganta.": "sv-health-06",
    "Tengo tos y me cuesta respirar.": "sv-health-07",
    "Soy alérgico a la penicilina.": "sv-health-08",
    "Tomo esta medicación.": "sv-health-09",
    "¿Dónde está la farmacia más cercana?": "sv-health-10",
    "¿Tienen algo para el dolor?": "sv-health-11",
    "¿Venden antibióticos sin receta?": "sv-health-12",
    "Necesito una receta médica.": "sv-health-13",
    "¿Aceptan el seguro de viaje?": "sv-health-14",
    "Tengo seguro médico.": "sv-health-15",
    "¿Puede llamar a un médico?": "sv-health-16",
    "Me he caído y me duele la pierna.": "sv-health-17",
    "Me he cortado.": "sv-health-18",
    "Tengo quemaduras de sol.": "sv-health-19",
    "¿Dónde está el hospital más cercano?": "sv-health-20",
    "¿Dónde está la sala de urgencias?": "sv-health-21",
    "Necesito ver a un especialista.": "sv-health-22",
    "Me mareo un poco.": "sv-health-23",
    "Tengo náuseas.": "sv-health-24",
    "¿Es grave?": "sv-health-25",
    "¿Cuánto cuesta la consulta?": "sv-health-26",
    "¿Puede darme algo para el dolor?": "sv-health-27",
    "¿Cada cuántas horas tomo la pastilla?": "sv-health-28",
    "¿Hay que pedir cita?": "sv-health-29",
    "Me siento mejor, gracias.": "sv-health-30",
    "Me han robado la cartera.": "sv-emergency-06",
    "Me han robado el móvil.": "sv-emergency-07",
    "He perdido el pasaporte.": "sv-emergency-08",
    "Necesito hacer una denuncia.": "sv-emergency-09",
    "¿Dónde está la comisaría?": "sv-emergency-10",
    "No hablo bien español. ¿Habla inglés?": "sv-emergency-11",
    "¿Me puede ayudar, por favor?": "sv-emergency-12",
    "Estoy perdido.": "sv-emergency-13",
    "Es una emergencia.": "sv-emergency-14",
    "Mi amigo está enfermo.": "sv-emergency-15",
    "No puedo mover el brazo.": "sv-emergency-16",
    "Creo que me he roto el tobillo.": "sv-emergency-17",
    "Hay un incendio.": "sv-emergency-18",
    "¿Hay un médico aquí?": "sv-emergency-19",
    "Soy alérgico a esta medicina.": "sv-emergency-20",
    "Mis hijos se han perdido.": "sv-emergency-21",
    "¿Dónde está el consulado de Corea?": "sv-emergency-22",
    "Quiero llamar a mi embajada.": "sv-emergency-23",
    "No encuentro a mi familia.": "sv-emergency-24",
    "¿Puede avisar a la policía?": "sv-emergency-25",
    "Necesito un intérprete.": "sv-emergency-26",
    "¿Dónde puedo denunciar?": "sv-emergency-27",
    "¡Cuidado!": "sv-emergency-28",
    "Estoy bien, gracias.": "sv-emergency-29",
    "¿Puede ayudarme a llamar al 112?": "sv-emergency-30",
    "¿Está bien este bolso como equipaje de mano?": "svx-airport-006",
    "Aquí está mi billete de vuelta.": "svx-immigration-006",
    "¿Cuál es el especial de hoy?": "svx-food-006",
    "¿Podrías encender el aire acondicionado?": "svx-taxi-006",
    "¿Puedo probármelos?": "svx-shop-006",
    "¿Con qué frecuencia circulan los trenes?": "svx-transport-006",
    "¿Puedo reservar un asiento junto a la ventana?": "svx-phone-006",
    "Mi bolso tiene sobrepeso.": "svx-airport-007",
    "Aquí está mi reserva de hotel.": "svx-immigration-007",
    "¿Puedo hacer un check-out más tarde?": "svx-hotel-006",
    "¿Cuál es la sopa del día?": "svx-food-007",
    "¿Puedes abrir la ventana?": "svx-taxi-007",
    "¿Podría conseguirlo con menos azúcar?": "svx-cafe-006",
    "¿Es esto cuero real?": "svx-shop-007",
    "Hace dos días que tengo dolor de cabeza.": "svx-health-006",
    "No respira.": "svx-emergency-006",
    "¿Necesito hacer una transferencia?": "svx-transport-007",
    "¿Hay algún cargo por cancelación?": "svx-phone-007",
    "Estoy viajando solo.": "svx-immigration-008",
    "¿Podría conseguir una habitación con vistas?": "svx-hotel-007",
    "¿Este plato es vegetariano?": "svx-food-008",
    "¿Podrías parar en la siguiente esquina?": "svx-taxi-008",
    "¿Existe una contraseña para el Wi-Fi?": "svx-cafe-007",
    "¿Puedes mostrarme ese?": "svx-shop-008",
    "Tengo salpullido.": "svx-health-007",
    "Necesito un médico ahora mismo.": "svx-emergency-007",
    "¿Dónde hago transferencia para la línea azul?": "svx-transport-008",
    "¿Puedo cambiar la hora a las ocho?": "svx-phone-008",
    "¿Necesito quitarme los zapatos?": "svx-airport-008",
    "Viajo con mi familia.": "svx-immigration-009",
    "¿Hay ascensor?": "svx-hotel-008",
    "¿Contiene nueces?": "svx-food-009",
    "Déjame aquí, por favor.": "svx-taxi-009",
    "¿Puedo conseguirlo en un vaso de papel?": "svx-cafe-008",
    "Yo me quedo con este.": "svx-shop-009",
    "Me torcí el tobillo.": "svx-health-008",
    "¿Dónde está el hospital?": "svx-emergency-008",
    "¿Cuánto cuesta un billete de ida?": "svx-transport-009",
    "Quisiera cancelar mi reservación.": "svx-phone-009",
    "¿De qué puerta sale el vuelo?": "svx-airport-009",
    "Esta es mi primera visita.": "svx-immigration-010",
    "¿Hay un gimnasio?": "svx-hotel-009",
    "Me gustaría medio cocido, por favor.": "svx-food-010",
    "¿Puedes esperarme aquí?": "svx-taxi-010",
    "¿Tienes pasteles veganos?": "svx-cafe-009",
    "Tomaré dos.": "svx-shop-010",
    "Creo que me rompí el brazo.": "svx-health-009",
    "Hay un banco aquí.": "pt-b-19-ex1",
    "Hay mucha gente hoy.": "pt-b-19-ex2",
    "Una habitación doble con vistas al mar, por favor.": "pt-t-18-ex1",
    "Una habitación individual para dos noches, por favor.": "pt-t-18-ex2",
    "Estoy harto de esperar.": "pt-d-18-ex1",
    "Estoy harto de este ruido.": "pt-d-18-ex2",
    "Mantenga al cliente informado sobre esto.": "px-p-018-ex1",
    "No hay habitaciones libres.": "pt-b-20-ex1",
    "No hay pan hasta mañana.": "pt-b-20-ex2",
    "¿Tiene una habitación libre?": "pt-t-19-ex1",
    "¿Tiene una mesa libre?": "pt-t-19-ex2",
    "Me da rabia que esté cerrado.": "pt-d-19-ex1",
    "Me da rabia que no me avisen.": "pt-d-19-ex2",
    "He conectado al equipo de ventas para que todos estén en la misma página.": "px-p-019-ex1",
    "Hay que reservar la mesa.": "pt-b-21-ex1",
    "Hay que pagar aquí.": "pt-b-21-ex2",
    "Me pone un café solo, por favor.": "pt-t-20-ex1",
    "Me pone dos cañas, por favor.": "pt-t-20-ex2",
    "Me encanta esta ciudad.": "pt-d-20-ex1",
    "Me encanta la comida española.": "pt-d-20-ex2",
    "Avíseme si necesita algo más de mi parte sobre los términos del contrato.": "px-p-020-ex1",
    "Voy a la playa.": "pt-b-22-ex1",
    "Voy a buscar un taxi.": "pt-b-22-ex2",
    "¿Me puede dar una bolsa?": "pt-t-21-ex1",
    "¿Me puede dar el menú?": "pt-t-21-ex2",
    "Me hace gracia su acento.": "pt-d-21-ex1",
    "Me hace gracia cómo lo dice.": "pt-d-21-ex2",
    "Por favor, avíseme si necesita algún cambio en la hoja de presupuesto.": "px-p-021-ex1",
    "Vamos a tomar algo.": "pt-b-23-ex1",
    "Vamos a la plaza.": "pt-b-23-ex2",
    "¿Me puede traer la cuenta?": "pt-t-22-ex1",
    "¿Me puede traer un vaso de agua?": "pt-t-22-ex2",
    "No me lo creo.": "pt-d-22-ex1",
    "No me lo creo, ¿en serio?": "pt-d-22-ex2",
    "He realizado los cambios que solicitaste en el informe.": "px-p-022-ex1",
    "¿Adónde vas ahora?": "pt-b-24-ex1",
    "¿Adónde vas de vacaciones?": "pt-b-24-ex2",
    "¿Me puede ayudar?": "pt-t-23-ex1",
    "¿Me puede ayudar con esta maleta?": "pt-t-23-ex2",
    "Me parece raro.": "pt-d-23-ex1",
    "Me parece raro que esté cerrado.": "pt-d-23-ex2",
    "¿Podrías confirmar que recibiste la factura?": "px-p-023-ex1",
    "Puedo hablar un poco de español.": "pt-b-25-ex1",
    "Puedo ir mañana.": "pt-b-25-ex2",
    "¿Me lo pone para llevar, por favor?": "pt-t-24-ex1",
    "¿Me lo pone para tomar aquí?": "pt-t-24-ex2",
    "— ¿Puedo pasar? — Por supuesto.": "pt-d-24-ex1",
    "Por supuesto que sí.": "pt-d-24-ex2",
    "Solo confirmo que recibí la hoja de presupuesto, gracias.": "px-p-024-ex1",
    "¿Me puedes ayudar un momento?": "pt-b-26-ex1",
    "¿Me puedes decir la hora?": "pt-b-26-ex2",
    "¿Me lo puede repetir?": "pt-t-25-ex1",
    "¿Me lo puede calentar?": "pt-t-25-ex2",
    "— Gracias. — De nada.": "pt-d-25-ex1",
    "De nada, hombre.": "pt-d-25-ex2",
    "Gracias por la actualización sobre el nuevo proyecto.": "px-p-025-ex1",
    "No puedo comer marisco.": "pt-b-27-ex1",
    "No puedo ir esta noche.": "pt-b-27-ex2",
    "Para mí, una ensalada, por favor.": "pt-t-33-ex1",
    "Para mí, un vino tinto.": "pt-t-33-ex2",
    "No te preocupes, no pasa nada.": "pt-d-26-ex1",
    "No se preocupe, por favor.": "pt-d-26-ex2",
    "Gracias por aclarar el horario.": "px-p-026-ex1",
    "¿Necesitas ayuda?": "pt-b-29-ex1",
    "¿Necesitas una bolsa?": "pt-b-29-ex2",
    "De primero, la sopa; de segundo, el pollo.": "pt-t-34-ex1",
    "De primero una ensalada, de segundo el pescado.": "pt-t-34-ex2",
    "Tranquilo, ya está.": "pt-d-27-ex1",
    "Tranquila, yo te ayudo.": "pt-d-27-ex2",
    "Tiene sentido: gracias por explicar los términos del contrato.": "px-p-027-ex1",
    "Tengo que pagar la cuenta.": "pt-b-30-ex1",
    "Tengo que coger un taxi.": "pt-b-30-ex2",
    "¿Me da una bolsa, por favor?": "pt-t-36-ex1",
    "¿Me da una bolsa de papel?": "pt-t-36-ex2",
    "No pasa nada, tranquilamente.": "pt-d-28-ex1",
    "No pasa nada por llegar tarde.": "pt-d-28-ex2",
    "¿Podrías aclararme el nuevo proyecto?": "px-p-028-ex1",
    "¿Qué es esto?": "pt-b-31-ex1",
    "¿Qué es una tapa?": "pt-b-31-ex2",
    "¿Tiene este jersey en otra talla?": "pt-t-38-ex1",
    "¿Tiene esto en talla M?": "pt-t-38-ex2",
    "Lo siento mucho, no fue mi intención.": "pt-d-29-ex1",
    "Lo siento mucho de verdad.": "pt-d-29-ex2",
    "¿Podrías enviarnos los detalles del cronograma?": "px-p-029-ex1",
    "¿Quién es esa chica?": "pt-b-32-ex1",
    "¿Quién es el profesor?": "pt-b-32-ex2",
    "¿Dónde está la caja, por favor?": "pt-t-41-ex1",
    "¿Dónde está la caja para pagar?": "pt-t-41-ex2",
    "Disculpa la molestia, ¿me ayudas?": "pt-d-30-ex1",
    "Disculpe la molestia, ¿tiene un minuto?": "pt-d-30-ex2",
    "Me gustaría confirmar los detalles de los términos del contrato.": "px-p-030-ex1",
    "¿Cómo se dice “gracias” en español?": "pt-b-33-ex1",
    "¿Cómo se dice esto en español?": "pt-b-33-ex2",
    "¿Cómo se va a la playa?": "pt-t-42-ex1",
    "¿Cómo se va al centro?": "pt-t-42-ex2",
    "¿Me haces un favor?": "pt-d-31-ex1",
    "¿Me hace un favor, por favor?": "pt-d-31-ex2",
    "¿Podría compartir la última versión del informe?": "px-p-031-ex1",
    "Se dice “buenos días”.": "pt-b-34-ex1",
    "En México se dice “jugo”.": "pt-b-34-ex2",
    "Gire a la derecha en el semáforo.": "pt-t-43-ex1",
    "Gire a la izquierda después del banco.": "pt-t-43-ex2",
    "Te lo agradezco mucho.": "pt-d-32-ex1",
    "Te lo agradezco mucho de verdad.": "pt-d-32-ex2",
    "Creo que estoy viendo una versión antigua de la factura.": "px-p-032-ex1",
    "¿Qué significa “vale”?": "pt-b-35-ex1",
    "¿Qué significa esta palabra?": "pt-b-35-ex2",
    "Siga todo recto, por favor.": "pt-t-44-ex1",
    "Siga todo recto hasta la plaza.": "pt-t-44-ex2",
    "— Aquí tiene su café. — Muy amable.": "pt-d-33-ex1",
    "Muy amable, gracias.": "pt-d-33-ex2",
    "¿Qué archivo debo usar para el nuevo proyecto?": "px-p-033-ex1",
    "Significa “vamos”.": "pt-b-36-ex1",
    "Significa lo mismo que “bien”.": "pt-b-36-ex2",
    "¿Cuál es la próxima parada?": "pt-t-48-ex1",
    "¿Cuál es la próxima parada del metro?": "pt-t-48-ex2",
    "¿Qué tal te ha ido el viaje?": "pt-d-34-ex1",
    "¿Qué tal te ha ido el examen?": "pt-d-34-ex2",
    "Resumiré nuestra discusión sobre el cronograma en este correo electrónico.": "px-p-034-ex1",
    "Hablo inglés y coreano.": "pt-b-37-ex1",
    "Hablo un poco de español.": "pt-b-37-ex2",
    "¿Se puede entrar con el perro?": "pt-t-49-ex1",
    "¿Se puede aparcar aquí?": "pt-t-49-ex2",
    "¿Qué hiciste ayer?": "pt-d-35-ex1",
    "¿Qué hiciste el fin de semana?": "pt-d-35-ex2",
    "Aquí hay un breve resumen de lo que acordamos en los términos del contrato.": "px-p-035-ex1",
    "¿Hablas inglés?": "pt-b-38-ex1",
    "¿Hablas español o inglés?": "pt-b-38-ex2",
    "¿Está permitido hacer fotos aquí?": "pt-t-50-ex1",
    "¿Está permitido pagar con tarjeta?": "pt-t-50-ex2",
    "¿Qué vas a hacer esta noche?": "pt-d-36-ex1",
    "¿Qué vas a hacer este verano?": "pt-d-36-ex2",
    "Corríjame si me he perdido algo sobre el nuevo proyecto.": "px-p-036-ex1",
    "No hablo bien español.": "pt-b-39-ex1",
    "No hablo bien inglés, ¿me ayuda?": "pt-b-39-ex2",
    "Me hace falta un médico.": "pt-t-51-ex1",
    "Me hace falta llamar a mi embajada.": "pt-t-51-ex2",
    "¿Te apetece tomar un café?": "pt-d-37-ex1",
    "¿Te apetece venir con nosotros?": "pt-d-37-ex2",
    "Seré breve: sólo un punto sobre el calendario.": "px-p-037-ex1",
    "Entiendo el menú.": "pt-b-40-ex1",
    "Entiendo un poco de español.": "pt-b-40-ex2",
    "No me siento bien.": "pt-t-53-ex1",
    "No me siento nada bien.": "pt-t-53-ex2",
    "¿Quedamos a las siete?": "pt-d-38-ex1",
    "¿Quedamos para tomar algo?": "pt-d-38-ex2",
    "Le escribo en nombre de mi gerente sobre el presupuesto.": "px-p-038-ex1",
    "No entiendo.": "pt-b-41-ex1",
    "No entiendo nada.": "pt-b-41-ex2",
    "¿Hay un médico cerca?": "pt-t-54-ex1",
    "¿Hay un médico de guardia?": "pt-t-54-ex2",
    "¿Cuándo nos vemos?": "pt-d-39-ex1",
    "¿Cuándo nos vemos, el lunes?": "pt-d-39-ex2",
    "Le escribo para dar seguimiento a la hoja de presupuesto.": "px-p-039-ex1",
    "¿Puede repetir, por favor?": "pt-b-42-ex1",
    "Perdón, ¿puede repetir más despacio?": "pt-b-42-ex2",
    "¿Tiene wifi?": "pt-t-58-ex1",
    "¿Tiene wifi en la habitación?": "pt-t-58-ex2",
    "Anda, que ya es tarde.": "pt-d-40-ex1",
    "Anda, que no me lo creo.": "pt-d-40-ex2",
    "Le escribo para preguntar sobre los términos del contrato.": "px-p-040-ex1",
    "Más despacio, por favor.": "pt-b-43-ex1",
    "¿Me lo puede decir más despacio?": "pt-b-43-ex2",
    "¿Puedo dejar el equipaje?": "pt-t-61-ex1",
    "¿Puedo dejar el equipaje hasta las seis?": "pt-t-61-ex2",
    "Venga, vamos.": "pt-d-41-ex1",
    "Venga, vamos, que llegamos tarde.": "pt-d-41-ex2",
    "Le escribo para informarle que surgió un pequeño retraso.": "px-p-041-ex1",
    "Estoy muy bien, gracias.": "pt-b-45-ex1",
    "Estoy un poco cansado.": "pt-b-45-ex2",
    "La llave no funciona.": "pt-t-63-ex1",
    "La tarjeta llave no funciona.": "pt-t-63-ex2",
    "Oye, ¿sabes qué? He encontrado un bar nuevo.": "pt-d-42-ex1",
    "Oye, ¿sabes qué? Me voy a España.": "pt-d-42-ex2",
    "Le escribo para agradecerle por el informe.": "px-p-042-ex1",
    "Está muy cerca.": "pt-b-46-ex1",
    "El hotel está muy lejos.": "pt-b-46-ex2",
    "No hay agua caliente en la habitación.": "pt-t-64-ex1",
    "No hay toallas en la habitación.": "pt-t-64-ex2",
    "Por cierto, ¿cómo se llama tu amigo?": "pt-d-43-ex1",
    "Por cierto, mañana no puedo ir.": "pt-d-43-ex2",
    "No responda a este correo electrónico; es solo una actualización del nuevo proyecto.": "px-p-043-ex1",
    "¿Es picante?": "pt-b-47-ex1",
    "¿Es esto?": "pt-b-47-ex2",
    "¿Me da una factura, por favor?": "pt-t-67-ex1",
    "¿Me da una factura con el IVA?": "pt-t-67-ex2",
    "La verdad es que no lo sé.": "pt-d-44-ex1",
    "La verdad es que estoy cansado.": "pt-d-44-ex2",
    "No es necesario que usted haga nada en el cronograma, solo lo mantenga informado.": "px-p-044-ex1",
    "¿Está abierto hoy?": "pt-b-48-ex1",
    "¿Está lejos de aquí?": "pt-b-48-ex2",
    "¿Hay que reservar?": "pt-t-68-ex1",
    "¿Hay que reservar para cuatro?": "pt-t-68-ex2",
    "Es que no tengo tiempo.": "pt-d-45-ex1",
    "Es que no me habló.": "pt-d-45-ex2",
    "Estaré fuera de la oficina hasta el lunes; comuníquese con el diseñador si hay algo urgente.": "px-p-045-ex1",
    "Eso es verdad.": "pt-b-49-ex1",
    "Eso es lo que quiero.": "pt-b-49-ex2",
    "¿Cuánto cuesta en total?": "pt-t-69-ex1",
    "¿Cuánto cuesta todo?": "pt-t-69-ex2",
    "Lo que pasa es que está cerrado.": "pt-d-46-ex1",
    "Lo que pasa es que vivo lejos.": "pt-d-46-ex2",
    "Estoy de vuelta en la oficina y me estoy poniendo al día con los términos del contrato.": "px-p-046-ex1",
    "Esto es para ti.": "pt-b-50-ex1",
    "Esto es muy rico.": "pt-b-50-ex2",
    "¿Está lleno?": "pt-t-70-ex1",
    "¿Está lleno el hotel esta noche?": "pt-t-70-ex2",
    "Total, que no fuimos.": "pt-d-47-ex1",
    "Total, que todo salió bien.": "pt-d-47-ex2",
    "Gracias por su paciencia mientras analizaba el nuevo proyecto.": "px-p-047-ex1",
    "Es muy rico.": "pt-b-51-ex1",
    "Es muy fácil.": "pt-b-51-ex2",
    "¿Hay que hacer cola aquí?": "pt-t-73-ex1",
    "¿Hay que hacer cola para entrar?": "pt-t-73-ex2",
    "O sea, que no hay mesa.": "pt-d-48-ex1",
    "O sea, que has cambiado de idea.": "pt-d-48-ex2",
    "Perdón por la lentitud en la respuesta, estaba ocupado con la factura.": "px-p-048-ex1",
    "Es un poco caro.": "pt-b-52-ex1",
    "Es un poco tarde.": "pt-b-52-ex2",
    "¿Cuándo abre el museo?": "pt-t-74-ex1",
    "¿Cuándo abre la taquilla?": "pt-t-74-ex2",
    "De todas formas, gracias.": "pt-d-49-ex1",
    "De todas formas, lo voy a intentar.": "pt-d-49-ex2",
    "Aquí tienes la información que preguntaste sobre el horario.": "px-p-049-ex1",
    "Tengo veinticinco años.": "pt-b-53-ex1",
    "¿Cuántos años tienes?": "pt-b-53-ex2",
    "¿Cuándo cierra la tienda?": "pt-t-75-ex1",
    "¿Cuándo cierra la cocina?": "pt-t-75-ex2",
    "A lo mejor vamos mañana.": "pt-d-50-ex1",
    "A lo mejor está cerrado.": "pt-d-50-ex2",
    "¿Podrías poner eso por escrito para los términos del contrato?": "px-p-050-ex1",
    "Vivo en Valencia.": "pt-b-54-ex1",
    "Vivo en el centro.": "pt-b-54-ex2",
    "¿Está abierto ahora?": "pt-t-76-ex1",
    "¿Está abierto el domingo?": "pt-t-76-ex2",
    "Seguramente llegará tarde.": "pt-d-51-ex1",
    "Seguramente lloverá mañana.": "pt-d-51-ex2",
    "Pondré por escrito los detalles del nuevo proyecto.": "px-p-051-ex1",
    "Trabajo en un hotel.": "pt-b-55-ex1",
    "Trabajo en una oficina.": "pt-b-55-ex2",
    "¿Se puede sacar una foto aquí?": "pt-t-77-ex1",
    "¿Se puede sacar la entrada por internet?": "pt-t-77-ex2",
    "Igual no viene.": "pt-d-52-ex1",
    "Igual vamos al cine.": "pt-d-52-ex2",
    "Utilice la línea de asunto de la hoja de presupuesto para este hilo.": "px-p-052-ex1",
    "Estudio español.": "pt-b-56-ex1",
    "Estudio en la universidad.": "pt-b-56-ex2",
    "¿Me lo puede decir en inglés?": "pt-t-78-ex1",
    "¿Me lo puede decir en español más fácil?": "pt-t-78-ex2",
    "Movamos esta conversación al correo electrónico para tener un registro del cronograma.": "px-p-053-ex1",
    "Necesitamos ayuda aquí.": "svx-emergency-009",
    "¿Podrías ayudarme a usar la máquina expendedora de billetes?": "svx-transport-010",
    "¿Podrías reservarme un taxi a las seis?": "svx-phone-010",
    "Se te retrasó el vuelo?": "svx-airport-010",
    "Estoy de visita por turismo.": "svx-immigration-011",
    "¿Cómo me conecto al wifi?": "svx-hotel-010",
    "Me gustaría que estuviera bien hecho, por favor.": "svx-food-011",
    "Regresaré en cinco minutos.": "svx-taxi-011",
    "¿Qué tallas tienes?": "svx-cafe-010",
    "¿Puedo conseguir una bolsa con eso?": "svx-shop-011",
    "Me corté el dedo.": "svx-health-010",
    "Me robaron mi cartera.": "svx-emergency-010",
    "¿Qué botón debo presionar?": "svx-transport-011",
    "¿Alguien podría darme una llamada de atención a las seis?": "svx-phone-011",
    "¿Cuánto hay de retraso?": "svx-airport-011",
    "Estoy visitando a familiares.": "svx-immigration-012",
    "La habitación es demasiado ruidosa.": "svx-hotel-011",
    "¿Podría tenerlo sin cebolla?": "svx-food-012",
    "¿Podrías ayudarme con mi equipaje?": "svx-taxi-012",
    "¿Puedo obtener una recarga?": "svx-cafe-011",
    "¿Están incluidos los impuestos en el precio?": "svx-shop-012",
    "Me robaron el teléfono.": "svx-emergency-011",
    "¿Aceptan billetes en el autobús?": "svx-transport-012",
    "¿Podrías volver a llamarme en diez minutos?": "svx-phone-012",
    "¿Ha comenzado el embarque?": "svx-airport-012",
    "Soy un estudiante.": "svx-immigration-013",
    "La habitación está demasiado fría.": "svx-hotel-012",
    "¿Me podrías poner la salsa a un lado?": "svx-food-013",
    "Necesito ir a esta dirección.": "svx-taxi-013",
    "¿Podrías calentar esto?": "svx-cafe-012",
    "¿Puedo pagar con mi teléfono?": "svx-shop-013",
    "Estoy tomando estos medicamentos.": "svx-health-011",
    "Me robaron.": "svx-emergency-012",
    "¿Dónde compro una tarjeta de tránsito?": "svx-transport-013",
    "Hola, ¿puedes oírme?": "svx-phone-013",
    "¿Es esta la fila para abordar?": "svx-airport-013",
    "Tengo una carta de invitación.": "svx-immigration-014",
    "¿Alguien podría mirar el aire acondicionado?": "svx-hotel-013",
    "¿Podría traerme más agua, por favor?": "svx-food-014",
    "¿Aceptas tarjetas de crédito?": "svx-taxi-014",
    "¿Está libre este asiento?": "svx-cafe-013",
    "¿Tienes una caja de regalo?": "svx-shop-014",
    "Estoy embarazada.": "svx-health-012",
    "Alguien robó mi bolso.": "svx-emergency-013",
    "¿Cuánto debo recargar mi tarjeta?": "svx-transport-014",
    "Lo siento, la conexión es mala.": "svx-phone-014",
    "Mi vuelo fue cancelado.": "svx-airport-014",
    "No hay toallas en mi habitación.": "svx-hotel-014",
    "Disculpe, esto no es lo que pedí.": "svx-food-015",
    "¿Se esperan propinas?": "svx-taxi-015",
    "¿Podría darme una servilleta?": "svx-cafe-014",
    "¿Puedo obtener un reembolso de impuestos?": "svx-shop-015",
    "Tengo diabetes.": "svx-health-013",
    "¿Podrías recargar mi tarjeta por cinco días?": "svx-transport-015",
    "¿Podrías hablar un poco más lento?": "svx-phone-015",
    "¿Cuáles son mis opciones para el próximo vuelo?": "svx-airport-015",
    "Estos son regalos para mi familia.": "svx-immigration-015",
    "¿Podría conseguir más papel higiénico?": "svx-hotel-015",
    "Pedí pollo, no pescado.": "svx-food-016",
    "¿Podría obtener un recibo?": "svx-taxi-016",
    "¿Dónde recojo mi pedido?": "svx-cafe-015",
    "Sí, quisiera un recibo, por favor.": "svx-shop-016",
    "¿Es serio?": "svx-health-014",
    "¿Puedes ayudarme, por favor?": "svx-emergency-014",
    "¿Este autobús va al centro?": "svx-transport-016",
    "Lo siento, ¿podrías decir eso una vez más?": "svx-phone-016",
    "¿Dónde está el reclamo de equipaje?": "svx-airport-016",
    "Sólo llevo artículos personales.": "svx-immigration-016",
    "¿Alguien podría limpiar mi habitación?": "svx-hotel-016",
    "¿Podrías retirar esto, por favor?": "svx-food-017",
    "Aquí está la tarifa.": "svx-taxi-017",
    "Me gustaría para aquí, por favor.": "svx-cafe-016",
    "¿Puedo envolverlo?": "svx-shop-017",
    "¿Necesito una inyección?": "svx-health-015",
    "No puedo encontrar a mi hijo.": "svx-emergency-015",
    "¿Este autobús para en el museo?": "svx-transport-017",
    "¿Podrías deletrearme eso?": "svx-phone-017",
    "Mi equipaje no llegó.": "svx-airport-017",
    "Estas son mis pertenencias personales.": "svx-immigration-017",
    "¿Hay servicio de habitaciones disponible?": "svx-hotel-017",
    "¿Me podría dar un poco de pan, por favor?": "svx-food-018",
    "¿Conoces este restaurante?": "svx-taxi-018",
    "En realidad dije que no hay hielo.": "svx-cafe-017",
    "¿Podrías comprobar el precio nuevamente?": "svx-shop-018",
    "¿Cuánto tiempo tardará en recuperarse?": "svx-health-016",
    "Mi amigo está desaparecido.": "svx-emergency-016",
    "¿Qué número de autobús va a la playa?": "svx-transport-018",
    "¿Puedo dejar un mensaje?": "svx-phone-018",
    "No encuentro mi maleta.": "svx-airport-018",
    "No hablo mucho inglés.": "svx-immigration-018",
    "¿Podría tener una cama supletoria?": "svx-hotel-018",
    "¡Esto es delicioso!": "svx-food-019",
    "¿Puedo reservarte para mañana?": "svx-taxi-019",
    "Lo siento, creo que este es el pedido de otra persona.": "svx-cafe-018",
    "Esto es más barato al otro lado de la calle.": "svx-shop-019",
    "¿Dónde está la farmacia?": "svx-health-017",
    "¿Hay un oficial que habla inglés?": "svx-emergency-017",
    "¿Cuándo pasa el próximo autobús?": "svx-transport-019",
    "¿Podrías decirle que llamé?": "svx-phone-019",
    "¿Dónde tomo el autobús lanzadera?": "svx-airport-019",
    "¿Podría tener un intérprete?": "svx-immigration-019",
    "¿Puedo guardar mi equipaje hasta el mediodía?": "svx-hotel-019",
    "¿Podríamos traer algunas servilletas?": "svx-food-020",
    "Me gustaría un recibo de la empresa.": "svx-taxi-020",
    "¿Podría darme un recibo, por favor?": "svx-cafe-019",
    "¿Podrías hacerme un descuento?": "svx-shop-020",
    "¿Puedo tener un recibo del seguro?": "svx-health-018",
    "Gracias por venir tan rápido.": "svx-emergency-018",
    "¿Dónde me bajo para el mercado?": "svx-transport-020",
    "Este es un mensaje para el Sr. Lee.": "svx-phone-020",
    "¿Hay un salón?": "svx-airport-020",
    "¿Es esta la cola para los visitantes?": "svx-immigration-020",
    "¿Podrías reservar un taxi para las 7 de la mañana?": "svx-hotel-020",
    "¿Podemos recibir la factura cuando tengas un momento?": "svx-food-021",
    "¿Podrías tomar la autopista?": "svx-taxi-021",
    "¿Aceptas tarjetas?": "svx-cafe-020",
    "Estoy buscando un regalo para mi mamá.": "svx-shop-021",
    "¿Cuanto cuesta la consulta?": "svx-health-019",
    "¡Necesito ayuda!": "svx-emergency-019",
    "¿Podrías decirme cuando lleguemos a mi parada?": "svx-transport-021",
    "Me gustaría confirmar mi cita.": "svx-phone-021",
    "¿Dónde puedo conseguir un carrito?": "svx-airport-021",
    "¿Dónde está la puerta del pasaporte electrónico?": "svx-immigration-021",
    "¿Puedes recomendar algún buen restaurante cercano?": "svx-hotel-021",
    "¿Podemos dividir la cuenta?": "svx-food-022",
    "¿Qué camino es más rápido?": "svx-taxi-022",
    "¿Podrías hacerlo un poco más dulce?": "svx-cafe-021",
    "Estoy buscando un par de zapatillas.": "svx-shop-022",
    "Por favor, llame una ambulancia.": "svx-emergency-020",
    "Disculpe, ¿hay alguien sentado aquí?": "svx-transport-022",
    "¿Puedo reprogramar mi cita para el viernes?": "svx-phone-022",
    "¿A cuánto asciende el cargo por exceso de equipaje?": "svx-airport-022",
    "¿Dónde completo la tarjeta de llegada?": "svx-immigration-022",
    "¿Hay servicio de lavandería?": "svx-hotel-022",
    "¿Puedo pagar en efectivo?": "svx-food-023",
    "¿Es este el camino correcto a la estación?": "svx-taxi-023",
    "¿Podría traerme una botella de agua?": "svx-cafe-022",
    "¿Dónde está la sección de farmacia?": "svx-shop-023",
    "¿Necesito una cita de seguimiento?": "svx-health-020",
    "Mi amigo está herido.": "svx-emergency-021",
    "¿Es esta la última parada?": "svx-transport-023",
    "Llamo por mi pedido.": "svx-phone-023",
    "¿Puedo cambiar mi vuelo?": "svx-airport-023",
    "¿Necesito una visa?": "svx-immigration-023",
    "Perdí la llave de mi habitación.": "svx-hotel-023",
    "¿Está incluido el cargo por servicio?": "svx-food-024",
    "¿Podrías detenerte aquí?": "svx-taxi-024",
    "¿Vendes café en grano?": "svx-cafe-023",
    "¿Hay una farmacia cerca?": "svx-shop-024",
    "Gracias doctor.": "svx-health-021",
    "Me corté la mano y no deja de sangrar.": "svx-emergency-022",
    "¿Cuántas paradas hasta la estación?": "svx-transport-024",
    "¿Podrías comprobar mi reserva a mi nombre?": "svx-phone-024",
    "¿Dónde está el mostrador de transferencia?": "svx-airport-024",
    "Estoy aquí para ver a mi familia.": "svx-immigration-024",
    "Me gustaría comprobarlo, por favor.": "svx-hotel-024",
    "¿Me podría dar una bolsa para perros?": "svx-food-025",
    "Gracias, que tengas un buen día.": "svx-taxi-025",
    "¿Venden postales?": "svx-shop-025",
    "¿Dónde está la sala de emergencias más cercana?": "svx-health-022",
    "Me caí de las escaleras.": "svx-emergency-023",
    "Llamé a un coche en la aplicación.": "svx-transport-025",
    "Mi número de reserva es 4821.": "svx-phone-025",
    "¿Necesito recoger mis maletas entre vuelos?": "svx-airport-025",
    "Estoy aquí para visitar amigos.": "svx-immigration-025",
    "¿Podrías imprimir mi factura?": "svx-hotel-025",
    "¿Puedes llevarme a este hotel?": "svx-taxi-026",
    "¿Podría traerme un capuchino grande, por favor?": "svx-cafe-024",
    "¿Puedo devolver esto mañana?": "svx-shop-026",
    "Necesito ver a un médico, por favor.": "svx-health-023",
    "Alguien está teniendo una convulsión.": "svx-emergency-024",
    "¿Dónde está el punto de recogida para los viajes en la aplicación?": "svx-transport-026",
    "Llamo para confirmar la reserva.": "svx-phone-026",
    "¿A qué hora cierra el embarque?": "svx-airport-026",
    "Viajo por dos semanas.": "svx-immigration-026",
    "¿Hay piscina?": "svx-hotel-026",
    "¿Tienes un menú infantil?": "svx-food-026",
    "¿Sabes dónde está este lugar?": "svx-taxi-027",
    "¿Me podría dar un café de goteo medio?": "svx-cafe-025",
    "Creo que hay un error en el precio.": "svx-shop-027",
    "Estoy resfriado y me duele la garganta.": "svx-health-024",
    "No puede respirar.": "svx-emergency-025",
    "¿Es este el auto adecuado para mi viaje?": "svx-transport-027",
    "¿Podría recibir una confirmación por correo electrónico?": "svx-phone-027",
    "¿Dónde están los baños?": "svx-airport-027",
    "Mi vuelo de regreso es el día diez.": "svx-immigration-027",
    "¿Cuál es la dirección del hotel?": "svx-hotel-027",
    "¿Podrías bajar un poco la música?": "svx-food-027",
    "¿Cuánto cuesta la tarifa al centro?": "svx-taxi-028",
    "¿Tienes espresso descafeinado?": "svx-cafe-026",
    "¿Tienes esto en stock?": "svx-shop-028",
    "Tengo dolor de cabeza y fiebre.": "svx-health-025",
    "Tiene dolor en el pecho.": "svx-emergency-026",
    "¿Podrías dejarme en las puertas del hotel?": "svx-transport-028",
    "¿Podrías enviar los detalles por mensaje de texto?": "svx-phone-028",
    "Mi pasaporte está en el mostrador de facturación.": "svx-airport-028",
    "Tengo una reserva de hotel para cinco noches.": "svx-immigration-028",
    "¿Puedo cambiar de habitación?": "svx-hotel-028",
    "Tengo una reserva bajo Kim.": "svx-food-028",
    "¿Está funcionando el medidor?": "svx-taxi-029",
    "¿Podría recibir una inyección extra?": "svx-cafe-027",
    "¿Podrías encargarlo por mí?": "svx-shop-029",
    "Llevo una semana con tos.": "svx-health-026",
    "Mi hijo está desaparecido.": "svx-emergency-027",
    "¿Podrías esperar un momento mientras recojo mi bolso?": "svx-transport-029",
    "¿A qué hora cierras hoy?": "svx-phone-029",
    "¿Está funcionando el servicio de transporte al aeropuerto ahora?": "svx-airport-029",
    "Aquí está mi dirección en la ciudad.": "svx-immigration-029",
    "Gracias por una estancia encantadora.": "svx-hotel-029",
    "Gracias, eso fue encantador.": "svx-food-029",
    "Por favor encienda el medidor.": "svx-taxi-030",
    "¿Puedo conseguirlo en una taza para llevar?": "svx-cafe-028",
    "Gracias, que lo pases bien.": "svx-shop-030",
    "Me duelen los oídos.": "svx-health-027",
    "Por favor llame a la policía.": "svx-emergency-028",
    "¿Cuánto dura el viaje desde aquí?": "svx-transport-030",
    "¿Estás abierto el martes?": "svx-phone-030",
    "¿Dónde dejo mis maletas?": "svx-airport-030",
    "Me quedo en esta dirección.": "svx-immigration-030",
    "¿Tiene habitaciones disponibles para esta noche?": "svx-hotel-030",
    "¿Tienes una mesa para dos?": "svx-food-030",
    "¿Puedes conducir más lento, por favor?": "svx-taxi-031",
    "¿Hay algún cargo por la leche de avena?": "svx-cafe-029",
    "Disculpe, ¿cuánto es esto?": "svx-shop-031",
    "Tengo dolor de muela.": "svx-health-028",
    "Mi pasaporte fue robado.": "svx-emergency-029",
    "¿Puedo pagar con tarjeta en el autobús?": "svx-transport-031",
    "¿Podrías darme indicaciones por teléfono?": "svx-phone-031",
    "¿Es esta la línea correcta para mi aerolínea?": "svx-airport-031",
    "Esta es mi primera vez en el país.": "svx-immigration-031",
    "¿Cuánto cuesta una habitación por una noche?": "svx-hotel-031",
    "¿Podríamos tener un stand, por favor?": "svx-food-031",
    "¿Puedes ir más rápido? Tengo prisa.": "svx-taxi-032",
    "¿Podría tomar leche de soja en su lugar?": "svx-cafe-030",
    "¿Este es el precio con impuestos?": "svx-shop-032",
    "Me lastimé la espalda ayer.": "svx-health-029",
    "Me robaron el bolso del hotel.": "svx-emergency-030",
    "¿Dónde está la parada de taxis?": "svx-transport-032",
    "Volveré a llamar más tarde. Gracias.": "svx-phone-032",
    "¿Puedo tener una etiqueta de equipaje adicional?": "svx-airport-032",
    "Viajo con mi esposa y mi hijo.": "svx-immigration-032",
    "¿La habitación tiene baño privado?": "svx-hotel-032",
    "¿Podríamos sentarnos cerca de la ventana?": "svx-food-032",
    "Llego tarde a un vuelo.": "svx-taxi-033",
    "Sin edulcorante, por favor.": "svx-cafe-031",
    "¿Tienes esto en medio?": "svx-shop-033",
    "Alguien irrumpió en mi coche.": "svx-emergency-031",
    "¿Hay un tren expreso al aeropuerto?": "svx-transport-033",
    "Lo siento, tengo el número equivocado.": "svx-phone-033",
    "Mi nombre está mal escrito en el billete.": "svx-airport-033",
    "Tengo un vuelo de conexión mañana.": "svx-immigration-033",
    "¿Hay desayuno gratuito incluido?": "svx-hotel-033",
    "¿Hay que esperar ahora mismo?": "svx-food-033",
    "¿Cuánto falta para el aeropuerto a esta hora?": "svx-taxi-034",
    "¿Podría tener dos azúcares?": "svx-cafe-032",
    "¿Tienes esto en extra grande?": "svx-shop-034",
    "Tengo un corte en la mano.": "svx-health-030",
    "Ha habido un accidente automovilístico.": "svx-emergency-032",
    "¿A qué hora sale el último tren?": "svx-transport-034",
    "¿Podría hablar con alguien en inglés?": "svx-phone-034",
    "¿Puedo pasar a una fila de salida?": "svx-airport-034",
    "Estoy aquí para unas cortas vacaciones.": "svx-immigration-034",
    "¿Cuánto tiempo hay que esperar?": "svx-food-034",
    "¿Podrías evitar la autopista?": "svx-taxi-035",
    "¿Tienes algún snack sin gluten?": "svx-cafe-033",
    "¿Lo tienes en negro?": "svx-shop-035",
    "Creo que tengo una intoxicación alimentaria.": "svx-health-031",
    "Hay un incendio en el edificio.": "svx-emergency-033",
    "¿Qué salida debo tomar para llegar al hotel?": "svx-transport-035",
    "¿Hay algún hablante de coreano allí?": "svx-phone-035",
    "Me gustaría sentarme al lado de mi amigo.": "svx-airport-035",
    "Estoy aquí para asistir a una conferencia.": "svx-immigration-035",
    "¿La habitación está en un piso tranquilo?": "svx-hotel-034",
    "¿Puedo ver la carta de bebidas?": "svx-food-035",
    "¿Es esta la ruta más rápida?": "svx-taxi-036",
    "¿Cuál es tu best seller?": "svx-cafe-034",
    "¿Tienes una talla más pequeña en este estilo?": "svx-shop-036",
    "Me siento mareado.": "svx-health-032",
    "Estoy atrapado en el ascensor.": "svx-emergency-034",
    "¿Dónde está el ascensor hasta el andén?": "svx-transport-036",
    "¿Podrías decirme el precio por noche?": "svx-phone-036",
    "Está el vuelo con hora?": "svx-airport-036",
    "Estoy aquí para estudiar un semestre.": "svx-immigration-036",
    "Preferiría una habitación para no fumadores.": "svx-hotel-035",
    "¿Qué recomiendas aquí?": "svx-food-036",
    "Por favor, toma el túnel.": "svx-taxi-037",
    "¿Puedo calentar el sándwich?": "svx-cafe-035",
    "¿Puedo probarme esta chaqueta?": "svx-shop-037",
    "Tengo un sarpullido en el brazo.": "svx-health-033",
    "Alguien me está siguiendo.": "svx-emergency-035",
    "¿Podrías ayudarme con mi bolso pesado?": "svx-transport-037",
    "¿La habitación incluye desayuno?": "svx-phone-037",
    "¿En qué carrusel está mi equipaje?": "svx-airport-037",
    "Tengo una visa de estudiante.": "svx-immigration-037",
    "¿Podría tener una habitación en un piso bajo?": "svx-hotel-036",
    "¿Este plato es muy picante?": "svx-food-037",
    "¿Podrías esperarme aquí?": "svx-taxi-038",
    "¿La sopa es vegetariana?": "svx-cafe-036",
    "Tengo problemas para respirar.": "svx-health-034",
    "Por favor envíe a alguien de inmediato.": "svx-emergency-036",
    "¿Hay una sala de espera aquí?": "svx-transport-038",
    "¿Puedo agregar a mi hijo a la reserva?": "svx-phone-038",
    "Mi bolsa está dañada.": "svx-airport-038",
    "Tengo un permiso de trabajo.": "svx-immigration-038",
    "¿Esto tiene lácteos?": "svx-food-038",
    "Sólo estaré dos minutos.": "svx-taxi-039",
    "¿Este pastelito lleva frutos secos?": "svx-cafe-037",
    "¿Se puede lavar a máquina?": "svx-shop-038",
    "Tengo dolor en el pecho.": "svx-health-035",
    "Nuestro hotel está en esta dirección.": "svx-emergency-037",
    "¿Podría obtener un recibo por el billete?": "svx-transport-039",
    "Gracias por su ayuda. Adiós.": "svx-phone-039",
    "Dejé mi mochila en el avión.": "svx-airport-039",
    "¿Se sirve el desayuno en el vestíbulo?": "svx-hotel-037",
    "Soy alérgico al maní.": "svx-food-039",
    "¿Podrías abrir el baúl, por favor?": "svx-taxi-040",
    "¿Podría traerme un croissant, por favor?": "svx-cafe-038",
    "¿Está hecho de algodón?": "svx-shop-039",
    "Soy alérgico a los mariscos.": "svx-health-036",
    "Gracias. Que tenga un buen día.": "svx-transport-040",
    "Esperaré tu mensaje.": "svx-phone-040",
    "¿Dónde está objetos perdidos?": "svx-airport-040",
    "Llevo ropa y regalos.": "svx-immigration-039",
    "¿A qué hora cierra la recepción?": "svx-hotel-038",
    "¿Podría tenerlo sin nueces?": "svx-food-040",
    "¿Podrías ayudarme a poner esto en el baúl?": "svx-taxi-041",
    "¿Me podría dar un vaso de agua del grifo?": "svx-cafe-039",
    "¿Está esto a la venta esta semana?": "svx-shop-040",
    "Soy alérgico a la aspirina.": "svx-health-037",
    "¿Hay algún hospital cerca?": "svx-emergency-038",
    "¿Cómo llego a la ciudad desde aquí?": "svx-airport-041",
    "Tengo algunos recuerdos en mi bolso.": "svx-immigration-040",
    "¿Podrías guardar mi pasaporte en la caja fuerte?": "svx-hotel-039",
    "¿Puedo pedir sin queso, por favor?": "svx-food-041",
    "¿Está bien si abro la ventana?": "svx-taxi-042",
    "¿Me podría dar una taza de agua caliente?": "svx-cafe-040",
    "¿Hay algún descuento para socios?": "svx-shop-041",
    "Estoy tomando medicamentos para la presión arterial.": "svx-health-038",
    "¿Podrías llevarnos al hospital más cercano?": "svx-emergency-039",
    "¿Está funcionando el tren a la ciudad?": "svx-airport-042",
    "No llevo comida.": "svx-immigration-041",
    "¿Hay una caja fuerte en la habitación?": "svx-hotel-040",
    "Tomaré lo mismo que mi amigo.": "svx-food-042",
    "¿Podrías bajar el aire acondicionado?": "svx-taxi-043",
    "¿Me podría dar una tapa para la taza?": "svx-cafe-041",
    "¿Tienes otros colores?": "svx-shop-042",
    "¿Hay algún médico que hable inglés?": "svx-health-039",
    "No sé dónde estoy.": "svx-emergency-040",
    "¿Dónde puedo comprar una tarjeta SIM?": "svx-airport-043",
    "Sólo llevo una pequeña cantidad de efectivo.": "svx-immigration-042",
    "¿Podría conseguir una almohada extra?": "svx-hotel-041",
    "¿Puedo poner la salsa a un lado?": "svx-food-043",
    "Por favor gire aquí.": "svx-taxi-044",
    "¿Me podría dar un agitador, por favor?": "svx-cafe-042",
    "¿Tienes esto en un estilo diferente?": "svx-shop-043",
    "¿Podrías escribirme eso?": "svx-health-040",
    "¿Podrías anotar la dirección de la comisaría?": "svx-emergency-041",
    "¿Hay Wi-Fi gratis aquí?": "svx-airport-044",
    "Lo siento, no entendí la pregunta.": "svx-immigration-043",
    "¿Me podrías dar una manta para el sofá?": "svx-hotel-042",
    "¿Podemos pedir algunos aperitivos primero?": "svx-food-044",
    "Por favor, deténgase en la siguiente gasolinera.": "svx-taxi-045",
    "¿Está la contraseña de Wi-Fi en la placa?": "svx-cafe-043",
    "Me gustaría comprar dos de estos.": "svx-shop-044",
    "¿Con qué frecuencia debo tomar este medicamento?": "svx-health-041",
    "Por favor ayúdame a encontrar a mi familia.": "svx-emergency-042",
    "¿Dónde puedo conseguir un taxi?": "svx-airport-045",
    "¿Podría repetir eso, por favor?": "svx-immigration-044",
    "La televisión no funciona.": "svx-hotel-043",
    "¿Podría tomarme otro vaso de agua?": "svx-food-045",
    "¿Podrías parar justo delante de la puerta?": "svx-taxi-046",
    "¿Puedo conectar mi computadora portátil aquí?": "svx-cafe-044",
    "¿Son estos el mismo precio?": "svx-shop-045",
    "¿Debo tomarlo con comida?": "svx-health-042",
    "Necesito una ambulancia, por favor.": "svx-emergency-043",
    "¿Tengo que pasar por seguridad nuevamente?": "svx-airport-046",
    "¿Podrías hablar más despacio, por favor?": "svx-immigration-045",
    "La luz del baño está rota.": "svx-hotel-044",
    "¿Podría traerme un poco de hielo, por favor?": "svx-food-046",
    "¿Puedo salir de aquí?": "svx-taxi-047",
    "¿Puedo sentarme en esa mesa?": "svx-cafe-045",
    "¿Podrías consultar el stock en otra tienda?": "svx-shop-046",
    "¿Cuánto tiempo estaré enfermo?": "svx-health-043",
    "Hubo un accidente.": "svx-emergency-044",
    "¿Cuánto dura la escala?": "svx-airport-047",
    "¿Es esta la línea correcta para los no ciudadanos?": "svx-immigration-046",
    "La ducha no tiene agua caliente.": "svx-hotel-045",
    "¿Hay una porción para niños?": "svx-food-047",
    "¿Tienes cambio para cincuenta?": "svx-taxi-048",
    "¿Podrías limpiar esta mesa, por favor?": "svx-cafe-046",
    "¿Podrías guardarme esto hasta mañana?": "svx-shop-047",
    "¿Necesito volver mañana?": "svx-health-044",
    "¿Dónde está el escáner de tarjetas de embarque?": "svx-airport-048",
    "¿Dónde debo ir para la entrevista?": "svx-immigration-047",
    "¿Alguien podría arreglar el baño?": "svx-hotel-046",
    "¿Podría conseguir servilletas adicionales?": "svx-food-048",
    "Sólo tengo una tarjeta. ¿Aceptas tarjetas?": "svx-taxi-049",
    "¿Podría obtener un recibo por el pedido?": "svx-cafe-047",
    "¿Puedo pagar con tarjeta de crédito aquí?": "svx-shop-048",
    "¿Puedo obtener una nota del médico para trabajar?": "svx-health-045",
    "Por favor ven rápido.": "svx-emergency-045",
    "¿Puedo pasar esta botella por seguridad?": "svx-airport-049",
    "¿Necesito quitarme el sombrero?": "svx-immigration-048",
    "Lo siento, todavía estamos decidiendo.": "svx-food-049",
    "¿Podrías darme un recibo?": "svx-taxi-050",
    "De hecho, lo pedí con hielo.": "svx-cafe-048",
    "¿Aceptas pago móvil?": "svx-shop-049",
    "¿Hay un baño aquí?": "svx-health-046",
    "Necesito ayuda ahora mismo.": "svx-emergency-046",
    "¿Hay una fuente de agua más allá de la seguridad?": "svx-airport-050",
    "¿Debo quitarme los zapatos y el cinturón?": "svx-immigration-049",
    "¿Podrías inventar una nueva tarjeta de acceso?": "svx-hotel-048",
    "¿Podríamos darnos el cheque, por favor?": "svx-food-050",
    "¿Podrías llamarme otro taxi?": "svx-taxi-051",
    "¿Podría traerme una pajita, por favor?": "svx-cafe-049",
    "¿Podría traerme una bolsa, por favor?": "svx-shop-050",
    "Tengo fiebre y dolor de cabeza.": "svx-health-047",
    "Por favor ayúdenme, es urgente.": "svx-emergency-047",
    "¿A qué hora abren las tiendas?": "svx-airport-051",
    "Mis huellas dactilares están listas.": "svx-immigration-050",
    "¿Podría tener una llamada de atención a las seis?": "svx-hotel-049",
    "¿El servicio está incluido en la factura?": "svx-food-051",
    "¿Tienes un número de teléfono al que pueda llamar?": "svx-taxi-052",
    "¿Podrías ponerlo en una taza de cerámica?": "svx-cafe-050",
    "¿Podrías envolver esto para regalo?": "svx-shop-051",
    "Estoy sufriendo aquí.": "svx-health-048",
    "¿Dónde está el cambio de moneda?": "svx-airport-052",
    "¿Dónde consigo sellar mi pasaporte?": "svx-immigration-051",
    "¿Está bien dejar mis maletas después del check-out?": "svx-hotel-050",
    "¿Podemos pagar por separado?": "svx-food-052",
    "¿Estás disponible mañana a las ocho?": "svx-taxi-053",
    "¿Vendes sándwiches para llevar?": "svx-cafe-051",
    "¿Puedo obtener un recibo, por favor?": "svx-shop-052",
    "Necesito un médico que hable inglés.": "svx-health-049",
    "Alguien robó mi teléfono.": "svx-emergency-048",
    "¿Puedo facturar mi equipaje de mano también?": "svx-airport-053",
    "Tengo mi seguro de viaje aquí.": "svx-immigration-052",
    "¿Podrías llamarme un taxi al aeropuerto?": "svx-hotel-051",
    "¿La propina está incluida en la tarifa?": "svx-taxi-054",
    "¿Puedo conseguir una recarga de café?": "svx-cafe-052",
    "¿Cuál es su política de devolución?": "svx-shop-053",
    "¿Cuántas veces al día tomo esto?": "svx-health-050",
    "Falta mi pasaporte.": "svx-emergency-049",
    "¿Existe un carril prioritario por seguridad?": "svx-airport-054",
    "¿Qué distancia hay desde aquí hasta la estación?": "svx-hotel-052",
    "¿Podrías empaquetar esto por mí?": "svx-food-053",
    "Que tengas buenas noches, gracias.": "svx-taxi-055",
    "¿Podría obtener la contraseña de Wi-Fi, por favor?": "svx-cafe-053",
    "¿Puedo cambiar esto por un tamaño diferente?": "svx-shop-054",
    "He perdido mi bolso.": "svx-emergency-050",
    "Perdí mi vuelo de conexión.": "svx-airport-055",
    "Estoy de vacaciones.": "svx-immigration-053",
    "¿Dónde está la tienda de conveniencia más cercana?": "svx-hotel-053",
    "Creo que el proyecto de ley está mal.": "svx-food-054",
    "Utilice el medidor.": "svx-taxi-056",
    "¿Puedo hacer que eso funcione?": "svx-cafe-054",
    "¿Puedo obtener un formulario de devolución de impuestos?": "svx-shop-055",
    "Soy alérgico a este medicamento.": "svx-health-051",
    "¿Puedes ponerme en el próximo vuelo?": "svx-airport-056",
    "Me quedo diez días.": "svx-immigration-054",
    "¿Podrías anotar el código de wifi?": "svx-hotel-054",
    "Esto no es lo que pedí.": "svx-food-055",
    "¿Podrías abrir el maletero?": "svx-taxi-057",
    "¿Existe alguna bebida sin azúcar?": "svx-cafe-055",
    "Creo que la etiqueta muestra un precio diferente.": "svx-shop-056",
    "¿Podrías ayudarme a ver a un médico?": "svx-health-052",
    "Mi amigo se ha caído y no puede levantarse.": "svx-emergency-051",
    "¿A dónde voy para pasajeros en tránsito?": "svx-airport-057",
    "Me quedo en el Gran Hotel.": "svx-immigration-055",
    "¿Puedo registrarme temprano?": "svx-hotel-055",
    "¿Podemos pasar a otra mesa?": "svx-food-056",
    "¿Puedes esperar aquí un momento?": "svx-taxi-058",
    "¿Podría conseguir una talla más pequeña?": "svx-cafe-056",
    "¿Esto también está disponible en línea?": "svx-shop-057",
    "¿Hay algún médico que pueda hablar un poco de inglés?": "svx-health-053",
    "Está sangrando mucho.": "svx-emergency-052",
    "¿Podrías llamar a mi compañero de viaje?": "svx-airport-058",
    "Tengo billete de vuelta.": "svx-immigration-056",
    "¿Puedo pagar la habitación cuando me vaya?": "svx-hotel-056",
    "Hace un poco de frío aquí.": "svx-food-057",
    "Por favor, conduzca despacio.": "svx-taxi-059",
    "¿Puedo sentarme aquí?": "svx-cafe-057",
    "¿Tienes alguna recomendación para un regalo?": "svx-shop-058",
    "Tengo fiebre alta y un fuerte dolor de cabeza.": "svx-health-054",
    "Se ha desmayado.": "svx-emergency-053",
    "¿Necesito recoger mis maletas y volver a facturarlas?": "svx-airport-059",
    "Este es un regalo para mi amigo.": "svx-immigration-057",
    "¿Hay transporte al aeropuerto mañana?": "svx-hotel-057",
    "¿Podríamos darnos una vela, por favor?": "svx-food-058",
    "¿Es esta la entrada del hotel?": "svx-taxi-060",
    "¿Puedo pagar por teléfono?": "svx-cafe-058",
    "Gracias, lo pensaré.": "svx-shop-059",
    "Llevo tres días con este dolor.": "svx-health-055",
    "Por favor envíe una ambulancia a esta dirección.": "svx-emergency-054",
    "¿Dónde puedo conseguir un carrito de equipaje?": "svx-airport-060",
    "Nada que declarar.": "svx-immigration-058",
    "¿La piscina está abierta ahora?": "svx-hotel-058",
    "¿Tienes un menú en inglés?": "svx-food-059",
    "Quédese con el cambio.": "svx-taxi-061",
    "¿Tienes leche vegetal?": "svx-cafe-059",
    "¿A qué te dedicas?": "pt-b-57-ex1",
    "¿A qué te dedicas? — Soy diseñador.": "pt-b-57-ex2",
    "¿Habla inglés?": "pt-t-79-ex1",
    "¿Habla español despacio?": "pt-t-79-ex2",
    "Mientras esperamos, tomamos un café.": "pt-d-54-ex1",
    "Mientras vivas aquí, habla español.": "pt-d-54-ex2",
    "¿Podrías agregar al diseñador al próximo correo electrónico sobre el presupuesto?": "px-p-054-ex1",
    "Me dedico a la hostelería.": "pt-b-58-ex1",
    "Me dedico a la informática.": "pt-b-58-ex2",
    "¿Me lo repite, por favor?": "pt-t-80-ex1",
    "¿Me lo repite más despacio?": "pt-t-80-ex2",
    "Así que no hay problema.": "pt-d-55-ex1",
    "Así que ya está decidido.": "pt-d-55-ex2",
    "He preparado una breve nota sobre los términos del contrato para usted.": "px-p-055-ex1",
    "¿Qué haces este fin de semana?": "pt-b-59-ex1",
    "¿Qué haces aquí?": "pt-b-59-ex2",
    "¿Me lo escribe, por favor?": "pt-t-81-ex1",
    "¿Me lo escribe aquí?": "pt-t-81-ex2",
    "Por eso no vine antes.": "pt-d-56-ex1",
    "Por eso te llamo.": "pt-d-56-ex2",
    "Espero que esto responda a tu pregunta sobre el nuevo proyecto.": "px-p-056-ex1",
    "Hago deporte por la mañana.": "pt-b-60-ex1",
    "Hago la comida en casa.": "pt-b-60-ex2",
    "¿Cómo se pronuncia esta palabra?": "pt-t-82-ex1",
    "¿Cómo se pronuncia tu nombre?": "pt-t-82-ex2",
    "Ni frío ni calor.": "pt-d-57-ex1",
    "Ni idea.": "pt-d-57-ex2",
    "Si todavía hay algo que no está claro sobre el horario, simplemente pregunte.": "px-p-057-ex1",
    "¿Cuándo abre la tienda?": "pt-b-61-ex1",
    "¿Cuándo es la fiesta?": "pt-b-61-ex2",
    "Vengo de Corea del Sur.": "pt-t-83-ex1",
    "Vengo de Busan, una ciudad del sur.": "pt-t-83-ex2",
    "No solo es barato, sino también bueno.": "pt-d-58-ex1",
    "No solo habla inglés, sino también francés.": "pt-d-58-ex2",
    "Gracias de nuevo por su ayuda con los términos del contrato.": "px-p-058-ex1",
    "¿Dónde se paga?": "pt-b-62-ex1",
    "¿Dónde puedo comprar agua?": "pt-b-62-ex2",
    "Estoy de vacaciones aquí.": "pt-t-84-ex1",
    "Estoy de vacaciones en España dos semanas.": "pt-t-84-ex2",
    "Tanto el café como el té están bien.": "pt-d-59-ex1",
    "Tanto tú como yo lo sabemos.": "pt-d-59-ex2",
    "Esperamos escuchar su opinión sobre el informe.": "px-p-059-ex1",
    "¿Por qué está cerrado?": "pt-b-63-ex1",
    "¿Por qué no venís?": "pt-b-63-ex2",
    "¿Me puede sacar una foto?": "pt-t-86-ex1",
    "¿Me puede sacar una foto con el monumento?": "pt-t-86-ex2",
    "Cuanto más practicas, más fácil es.": "pt-d-60-ex1",
    "Cuanto más tarde, mejor.": "pt-d-60-ex2",
    "Esperamos trabajar con usted en el nuevo proyecto.": "px-p-060-ex1",
    "¿Cómo se va al museo?": "pt-b-64-ex1",
    "¿Cómo se pronuncia esto?": "pt-b-64-ex2",
    "¿Dónde puedo comprar un billete de metro?": "pt-t-87-ex1",
    "¿Dónde puedo comprar sellos?": "pt-t-87-ex2",
    "Si yo fuera tú, iría al médico.": "pt-d-61-ex1",
    "Si yo fuera tú, no lo compraría.": "pt-d-61-ex2",
    "Saludos cordiales del proveedor.": "px-p-061-ex1",
    "¿Cuánto cuesta este libro?": "pt-b-65-ex1",
    "¿Cuánto cuesta la entrada?": "pt-b-65-ex2",
    "¿Dónde puedo aparcar?": "pt-t-88-ex1",
    "¿Dónde puedo aparcar el coche?": "pt-t-88-ex2",
    "Es mejor que salgas ahora.": "pt-d-62-ex1",
    "Es mejor que lo preguntemos.": "pt-d-62-ex2",
    "Por favor déjeme saber su disponibilidad para la factura.": "px-p-062-ex1",
    "¿Quién va a pagar?": "pt-b-66-ex1",
    "¿Quién habla inglés aquí?": "pt-b-66-ex2",
    "¿Me puede indicar dónde está la catedral?": "pt-t-90-ex1",
    "¿Me puede indicar dónde está el metro?": "pt-t-90-ex2",
    "Conviene reservar antes.": "pt-d-63-ex1",
    "Conviene llevar paraguas.": "pt-d-63-ex2",
    "Enviaré una invitación de calendario para el horario.": "px-p-063-ex1",
    "¿Cuál prefieres?": "pt-b-67-ex1",
    "¿Cuál es tu nombre?": "pt-b-67-ex2",
    "¿Me lo pone en una bolsa?": "pt-t-92-ex1",
    "¿Me lo pone en una bolsa de papel?": "pt-t-92-ex2",
    "Merece la pena visitar Toledo.": "pt-d-64-ex1",
    "Merece la pena esperar.": "pt-d-64-ex2",
    "¿Podrías enviar una invitación de calendario para nuestro chat sobre los términos del contrato?": "px-p-064-ex1",
    "Pan y agua, por favor.": "pt-b-68-ex1",
    "España y México.": "pt-b-68-ex2",
    "¿Cuánto le debo?": "pt-t-93-ex1",
    "¿Cuánto le debo, caballero?": "pt-t-93-ex2",
    "Da igual lo que pase.": "pt-d-65-ex1",
    "Da igual cuánto cueste.": "pt-d-65-ex2",
    "Envié la invitación para nuestra reunión sobre el nuevo proyecto.": "px-p-065-ex1",
    "No voy porque está lloviendo.": "pt-b-70-ex1",
    "Lo compro porque me gusta.": "pt-b-70-ex2",
    "¿Hay un cajero automático cerca?": "pt-t-94-ex1",
    "¿Hay un cajero automático por aquí?": "pt-t-94-ex2",
    "Me da lo mismo.": "pt-d-66-ex1",
    "Me da lo mismo quedar o no.": "pt-d-66-ex2",
    "¿Podrías reenviar la hoja de presupuesto a mi correo electrónico? No puedo abrirlo.": "px-p-066-ex1",
    "Si quieres, vamos juntos.": "pt-b-71-ex1",
    "Si no hay, da igual.": "pt-b-71-ex2",
    "Lléveme a esta dirección, por favor.": "pt-t-95-ex1",
    "Lléveme a esta dirección y pare aquí.": "pt-t-95-ex2",
    "¿En qué puedo ayudarte?": "pt-d-67-ex1",
    "¿En qué puedo ayudarle, señora?": "pt-d-67-ex2",
    "¿Existe una fecha límite para el cronograma que debo conocer?": "px-p-067-ex1",
    "Cuando llego, te llamo.": "pt-b-72-ex1",
    "Cuando estés aquí, avísame.": "pt-b-72-ex2",
    "¿Hace falta reservar?": "pt-t-96-ex1",
    "¿Hace falta pagar aquí?": "pt-t-96-ex2",
    "Date prisa, que cierran.": "pt-d-68-ex1",
    "Dese prisa, por favor.": "pt-d-68-ex2",
    "He anotado la fecha límite para los términos del contrato en mi calendario.": "px-p-068-ex1",
    "También quiero un café.": "pt-b-73-ex1",
    "Yo también.": "pt-b-73-ex2",
    "¿Cuál es el horario del museo?": "pt-t-98-ex1",
    "¿Cuál es la parada del autobús?": "pt-t-98-ex2",
    "Vamos a ver qué pasa.": "pt-d-69-ex1",
    "Vamos a ver… no sé.": "pt-d-69-ex2",
    "Mantengamos los correos electrónicos sobre el nuevo proyecto breves y claros.": "px-p-069-ex1",
    "Tampoco tengo hambre.": "pt-b-74-ex1",
    "Yo tampoco.": "pt-b-74-ex2",
    "¿Me lo puede poner más caliente?": "pt-t-99-ex1",
    "¿Me lo puede poner más grande?": "pt-t-99-ex2",
    "A ver si nos vemos pronto.": "pt-d-70-ex1",
    "A ver si mañana hace sol.": "pt-d-70-ex2",
    "¿Podrías confirmar la ortografía de Mina para el contrato?": "px-p-070-ex1",
    "No, gracias, ya estoy lleno.": "pt-b-75-ex1",
    "No, gracias, sin azúcar.": "pt-b-75-ex2",
    "¿Es este el tren para Toledo?": "pt-t-100-ex1",
    "¿Es este el autobús para el centro?": "pt-t-100-ex2",
    "Déjame pensar un momento.": "pt-d-71-ex1",
    "Déjame pensar y te digo.": "pt-d-71-ex2",
    "Hola Sofía, espero que sea un buen momento para escribir sobre la fecha de lanzamiento.": "px-p-071-ex1",
    "— ¿Quiere más pan? — Sí, por favor.": "pt-b-76-ex1",
    "Sí, por favor, con hielo.": "pt-b-76-ex2",
    "¿Desde qué andén sale el tren que va al parque?": "px-t-011-ex1",
    "Espera un momento, ya voy.": "pt-d-72-ex1",
    "Espere un momento, por favor.": "pt-d-72-ex2",
    "Hola Hana, gracias por enviar la presentación.": "px-p-072-ex1",
    "Vale, nos vemos a las ocho.": "pt-b-77-ex1",
    "Vale, lo hago yo.": "pt-b-77-ex2",
    "¿Qué parada de autobús es para el supermercado?": "px-t-012-ex1",
    "¿Sabes lo que te digo?": "pt-d-73-ex1",
    "Es difícil, ¿sabes lo que te digo?": "pt-d-73-ex2",
    "Organicemos una reunión para discutir el horario.": "px-p-073-ex1",
    "— ¿Puedo pasar? — Claro que sí.": "pt-b-78-ex1",
    "Claro que sí, sin problema.": "pt-b-78-ex2",
    "¿Este metro pasa por el aeropuerto?": "px-t-013-ex1",
    "¿Me explicas cómo funciona?": "pt-d-74-ex1",
    "¿Me explicas eso otra vez?": "pt-d-74-ex2",
    "¿Podemos programar una reunión sobre los términos del contrato para el lunes?": "px-p-074-ex1",
    "Lo siento, llego tarde.": "pt-b-79-ex1",
    "Lo siento mucho.": "pt-b-79-ex2",
    "¿Cuántas paradas hasta el banco?": "px-t-014-ex1",
    "¿Me cuentas qué pasó?": "pt-d-75-ex1",
    "¿Me cuentas un poco de ti?": "pt-d-75-ex2",
    "¿Podríamos reunirnos el miércoles para revisar la agenda?": "px-p-075-ex1",
    "Perdón, ¿dónde está el metro?": "pt-b-80-ex1",
    "Perdón, ¿me deja pasar?": "pt-b-80-ex2",
    "¿La próxima parada es la playa?": "px-t-015-ex1",
    "Te cuento: ayer vi a Ana.": "pt-d-76-ex1",
    "Te cuento una cosa.": "pt-d-76-ex2",
    "¿Podríamos reunirnos en la sala A a las 8:30?": "px-p-076-ex1",
    "¿Me entiendes?": "pt-b-81-ex1",
    "¿Me entiendes ahora?": "pt-b-81-ex2",
    "¿Podrías avisarme cuando lleguemos a la oficina?": "px-t-016-ex1",
    "Resulta que estaba cerrado.": "pt-d-77-ex1",
    "Resulta que vive al lado.": "pt-d-77-ex2",
    "Me uniré a la sala de reuniones del tercer piso unos minutos antes.": "px-p-077-ex1",
    "Hace calor hoy, ¿verdad?": "pt-b-82-ex1",
    "Es caro, ¿verdad?": "pt-b-82-ex2",
    "¿Está el centro de este lado de la calle?": "px-t-017-ex1",
    "Pues no sé.": "pt-d-78-ex1",
    "Pues vale.": "pt-d-78-ex2",
    "¿La cafetería de abajo todavía está disponible a medianoche?": "px-p-078-ex1",
    "¿En serio? No lo sabía.": "pt-b-83-ex1",
    "¿En serio es tan barato?": "pt-b-83-ex2",
    "¿Vamos por el camino correcto hacia la estación?": "px-t-018-ex1",
    "Bueno, depende.": "pt-d-79-ex1",
    "Bueno, vale, lo intento.": "pt-d-79-ex2",
    "Lo siento, tengo problemas para conectarme a la Sala A.": "px-p-079-ex1",
    "¡Qué rico está todo!": "pt-b-84-ex1",
    "¡Qué bien que hayas venido!": "pt-b-84-ex2",
    "Creo que tomé el taxi equivocado.": "px-t-019-ex1",
    "Hombre, claro.": "pt-d-80-ex1",
    "Hombre, no sé yo.": "pt-d-80-ex2",
    "¿Puedes oírme bien en la sala de reuniones del tercer piso?": "px-p-080-ex1",
    "Me parece bien.": "pt-b-85-ex1",
    "Me parece un poco caro.": "pt-b-85-ex2",
    "¿Podrías mostrarme dónde está el hotel en el mapa?": "px-t-020-ex1",
    "¡No me digas!": "pt-d-81-ex1",
    "¡No me digas que está cerrado!": "pt-d-81-ex2",
    "Permítanme compartir mi pantalla que muestra el informe.": "px-p-081-ex1",
    "Creo que sí.": "pt-b-86-ex1",
    "Creo que está cerrado.": "pt-b-86-ex2",
    "¿En qué dirección está el parque?": "px-t-021-ex1",
    "— ¿Está caro? — ¡Qué va!": "pt-d-82-ex1",
    "¡Qué va, es muy barato!": "pt-d-82-ex2",
    "¿Todos pueden ver la factura en la pantalla?": "px-p-082-ex1",
    "Pienso que tienes razón.": "pt-b-87-ex1",
    "Pienso que es mejor esperar.": "pt-b-87-ex2",
    "Siga recto y gire a la izquierda en el supermercado.": "px-t-022-ex1",
    "¡Qué fuerte!": "pt-d-83-ex1",
    "¡Qué fuerte lo que me has dicho!": "pt-d-83-ex2",
    "Pasemos al siguiente punto de la hoja de presupuesto.": "px-p-083-ex1",
    "No sé, lo siento.": "pt-b-88-ex1",
    "No sé dónde está.": "pt-b-88-ex2",
    "Está a su derecha, justo después del banco.": "px-t-023-ex1",
    "¡Qué rollo!": "pt-d-84-ex1",
    "¡Qué rollo de película!": "pt-d-84-ex2",
    "¿Podríamos volver al tema del nuevo proyecto?": "px-p-084-ex1",
    "No me acuerdo.": "pt-b-89-ex1",
    "No me acuerdo del nombre.": "pt-b-89-ex2",
    "Está frente a la playa.": "px-t-024-ex1",
    "¡Qué guay!": "pt-d-85-ex1",
    "¡Qué guay tu barrio!": "pt-d-85-ex2",
    "Volvamos al programa al final si tenemos tiempo.": "px-p-085-ex1",
    "¿Te acuerdas de mí?": "pt-b-90-ex1",
    "¿Te acuerdas de ese bar?": "pt-b-90-ex2",
    "Está al lado de una farmacia.": "px-t-025-ex1",
    "¡Qué chulo el bolso!": "pt-d-86-ex1",
    "¡Qué chulo tu piso!": "pt-d-86-ex2",
    "Estamos un poco atrasados ​​en los términos del contrato.": "px-p-086-ex1",
    "Nos vemos mañana.": "pt-b-91-ex1",
    "Nos vemos luego.": "pt-b-91-ex2",
    "Son unos diez minutos en autobús.": "px-t-026-ex1",
    "¡Cómo mola tu coche!": "pt-d-87-ex1",
    "¡Cómo mola este sitio!": "pt-d-87-ex2",
    "Hagamos breve esta parte del nuevo proyecto.": "px-p-087-ex1",
    "Hasta luego.": "pt-b-92-ex1",
    "Hasta las cinco.": "pt-b-92-ex2",
    "Tome el metro y bájese en el aeropuerto.": "px-t-027-ex1",
    "Increíble, ¿no?": "pt-d-88-ex1",
    "Increíble lo que ha pasado.": "pt-d-88-ex2",
    "¿Puedo agregar un breve comentario sobre el cronograma?": "px-p-088-ex1",
    "Mucho gusto, soy Ana.": "pt-b-93-ex1",
    "Mucho gusto de conocerte.": "pt-b-93-ex2",
    "Cambie al ferry en la biblioteca.": "px-t-028-ex1",
    "Alucinante, tío.": "pt-d-89-ex1",
    "Es alucinante la vista.": "pt-d-89-ex2",
    "¿A quién le gustaría empezar con los términos del contrato?": "px-p-089-ex1",
    "Encantado de conocerte.": "pt-b-94-ex1",
    "Encantada de verte otra vez.": "pt-b-94-ex2",
    "Hay una cafetería a la vuelta de la esquina de la cafetería.": "px-t-029-ex1",
    "Me quedo alucinado con esta ciudad.": "pt-d-90-ex1",
    "Me quedo alucinada con la comida.": "pt-d-90-ex2",
    "¿Qué opinas del nuevo proyecto, Leo?": "px-p-090-ex1",
    "¿Cómo se escribe tu apellido?": "pt-b-95-ex1",
    "¿Cómo se escribe “paella”?": "pt-b-95-ex2",
    "Siga las indicaciones hasta la oficina.": "px-t-030-ex1",
    "¡Olé, qué arte!": "pt-d-91-ex1",
    "¡Olé tus flamenco!": "pt-d-91-ex2",
    "Me gustaría saber más del director del proyecto sobre el plan de contratación.": "px-p-091-ex1",
    "¿Qué hora es?": "pt-b-96-ex1",
    "Perdón, ¿qué hora es?": "pt-b-96-ex2",
    "¿Hay algún correo cerca de aquí?": "px-t-031-ex1",
    "Ánimo, ya casi está.": "pt-d-92-ex1",
    "¡Ánimo con el examen!": "pt-d-92-ex2",
    "¿Podríamos escuchar una actualización sobre el cronograma por parte del proveedor?": "px-p-092-ex1",
    "Son las cuatro.": "pt-b-97-ex1",
    "Son las diez y media.": "pt-b-97-ex2",
    "¿Hay alguna estación de metro por aquí?": "px-t-032-ex1",
    "Mucha suerte con el viaje.": "pt-d-93-ex1",
    "Mucha suerte y hasta pronto.": "pt-d-93-ex2",
    "Démosle al cliente cinco minutos para que nos guíe a través del contrato.": "px-p-093-ex1",
    "Es la una.": "pt-b-98-ex1",
    "Es la una y cuarto.": "pt-b-98-ex2",
    "¿Hay una panadería cerca de la estación?": "px-t-033-ex1",
    "Que te vaya bien en el trabajo.": "pt-d-94-ex1",
    "Que te vaya muy bien.": "pt-d-94-ex2",
    "Quizás me lo perdí. ¿Podrías repetir la parte sobre los términos del contrato?": "px-p-094-ex1",
    "¿Tienes un bolígrafo?": "pt-b-99-ex1",
    "¿Tienes tiempo hoy?": "pt-b-99-ex2",
    "¿Hay alguna farmacia abierta ahora?": "px-t-034-ex1",
    "Lo que tú digas.": "pt-d-95-ex1",
    "Lo que tú digas, jefe.": "pt-d-95-ex2",
    "Entonces, si entendí bien, el siguiente paso es el informe.": "px-p-095-ex1",
    "¿Cuánto es todo?": "pt-b-100-ex1",
    "¿Cuánto es en total?": "pt-b-100-ex2",
    "¿Hay una cafetería abierta los domingos?": "px-t-035-ex1",
    "En fin, ya veremos.": "pt-d-96-ex1",
    "En fin, así son las cosas.": "pt-d-96-ex2",
    "En resumen, acordamos aprobar la solicitud antes de nuestra próxima reunión.": "px-p-096-ex1",
    "Rara vez nos encontramos con amigos después del almuerzo.": "px-b-011-ex1",
    "¿Hay una oficina de correos cerca del hotel?": "px-t-036-ex1",
    "¿Por qué no vamos mañana?": "pt-d-97-ex1",
    "¿Por qué no comes con nosotros?": "pt-d-97-ex2",
    "Anotemos los elementos de acción para el nuevo proyecto.": "px-p-097-ex1",
    "Nunca enviamos mensajes de texto después de la cena.": "px-b-012-ex1",
    "¿A qué hora abre el centro?": "px-t-037-ex1",
    "Ojalá llueva un poco.": "pt-d-98-ex1",
    "Ojalá nos veamos pronto.": "pt-d-98-ex2",
    "Tomaré notas durante la reunión sobre el horario.": "px-p-098-ex1",
    "Siempre leen libros los fines de semana.": "px-b-013-ex1",
    "¿A qué hora cierra la estación?": "px-t-038-ex1",
    "¡Qué pena!": "pt-d-99-ex1",
    "¡Qué pena que esté cerrado!": "pt-d-99-ex2",
    "Enviaré las notas de la reunión sobre los términos del contrato después de esta llamada.": "px-p-099-ex1",
    "Generalmente se acuestan temprano después de clase.": "px-b-014-ex1",
    "¿A qué hora abre el hotel el sábado?": "px-t-039-ex1",
    "Lo siento, pero no puedo.": "pt-d-100-ex1",
    "Lo siento, pero ya tengo planes.": "pt-d-100-ex2",
    "¿Quién es responsable de la factura?": "px-p-100-ex1",
    "A menudo desayunan después del almuerzo.": "px-b-015-ex1",
    "¿A qué hora cierra el parque los días festivos?": "px-t-040-ex1",
    "Quería abrir una cuenta corriente en el banco.": "px3-d-001-ex1",
    "Creo que el equipo de ventas está manejando la agenda.": "px-p-101-ex1",
    "A veces revisan el correo electrónico después de cenar.": "px-b-016-ex1",
    "Son unas dos horas a pie.": "px-t-041-ex1",
    "Necesito actualizar mi número de teléfono de mi cuenta.": "px3-d-002-ex1",
    "Pongamos un pin en el nuevo proyecto y volvamos la semana que viene.": "px-p-102-ex1",
    "Rara vez salen a caminar los fines de semana.": "px-b-017-ex1",
    "Es aproximadamente una semana entera en metro.": "px-t-042-ex1",
    "Me han cobrado doce euros de comisión.": "px3-d-003-ex1",
    "¿Podemos cerrar la reunión con una revisión rápida de la hoja de presupuesto?": "px-p-103-ex1",
    "Nunca preparan la cena después de clase.": "px-b-018-ex1",
    "Son unos veinte minutos en taxi.": "px-t-043-ex1",
    "¿Me puede explicar este cargo del recibo?": "px3-d-004-ex1",
    "Gracias a todos por unirse a la reunión sobre el horario.": "px-p-104-ex1",
    "Siempre pide un taxi después del almuerzo.": "px-b-019-ex1",
    "Es aproximadamente una hora en autobús.": "px-t-044-ex1",
    "Quiero hacer una transferencia a mi hermana.": "px3-d-005-ex1",
    "Gracias por una reunión muy productiva sobre los términos del contrato.": "px-p-105-ex1",
    "Suele consultar el correo electrónico después de cenar.": "px-b-020-ex1",
    "Está aproximadamente a medio día desde el hotel.": "px-t-045-ex1",
    "¿Cuánto tarda en llegar la transferencia?": "px3-d-006-ex1",
    "Esa fue una discusión útil sobre el nuevo proyecto.": "px-p-106-ex1",
    "Suele salir a caminar los fines de semana.": "px-b-021-ex1",
    "Un billete para el supermercado, por favor.": "px-t-046-ex1",
    "Me han rechazado la tarjeta en la tienda.": "px3-d-007-ex1",
    "Recopilemos los comentarios sobre el informe antes del domingo.": "px-p-107-ex1",
    "Ella nunca prepara la cena después de clase.": "px-b-022-ex1",
    "¿Cuánto cuesta un billete al banco?": "px-t-047-ex1",
    "¿Puedo pagar a plazos esta compra?": "px3-d-008-ex1",
    "¿Deberíamos invitar al diseñador a la próxima reunión sobre el plan de contratación?": "px-p-108-ex1",
    "Siempre pasea al perro después del almuerzo.": "px-b-023-ex1",
    "¿Es esta la plataforma adecuada para la playa?": "px-t-048-ex1",
    "Quiero cambiar dólares en efectivo.": "px3-d-009-ex1",
    "Me gustaría invitar al proveedor a unirse a la discusión sobre el presupuesto.": "px-p-109-ex1",
    "Suele reunirse con amigos después de cenar.": "px-b-024-ex1",
    "¿Cuándo sale el próximo metro a la farmacia?": "px-t-049-ex1",
    "¿Cuál es el tipo de cambio del euro?": "px3-d-010-ex1",
    "¿Está bien si el director del proyecto se une a la llamada sobre la fecha de lanzamiento?": "px-p-110-ex1",
    "A menudo envía mensajes de texto los fines de semana.": "px-b-025-ex1",
    "¿Con qué frecuencia pasa el taxi al museo?": "px-t-050-ex1",
    "¿Me puede dar cincuenta euros en billetes pequeños?": "px3-d-011-ex1",
    "¿Podríamos mantener la reunión programada en treinta minutos?": "px-p-111-ex1",
    "Nunca lee libros después de clase.": "px-b-026-ex1",
    "¿El ferry al gimnasio sale los domingos?": "px-t-051-ex1",
    "Quiero domiciliar la luz en mi cuenta.": "px3-d-012-ex1",
    "Traslademos nuestra reunión sobre los términos del contrato al martes.": "px-p-112-ex1",
    "Envío un mensaje de texto antes del desayuno.": "px-b-027-ex1",
    "¿Cuánto dura el viaje a la oficina?": "px-t-052-ex1",
    "¿Cómo puedo bloquear mi tarjeta?": "px3-d-013-ex1",
    "Necesito salir un poco antes por algo relacionado con la factura.": "px-p-113-ex1",
    "Leí un libro después del almuerzo.": "px-b-028-ex1",
    "¿Dónde puedo comprar un billete para el centro?": "px-t-053-ex1",
    "He perdido la tarjeta esta mañana.": "px3-d-014-ex1",
    "Gracias por invitarme a la reunión sobre el nuevo proyecto.": "px-p-114-ex1",
    "Toco la guitarra antes de acostarme.": "px-b-029-ex1",
    "¿Puedo comprar un billete en el metro?": "px-t-054-ex1",
    "El cajero no me da efectivo.": "px3-d-016-ex1",
    "¿Podrías enviarnos la plataforma con el cronograma después de la reunión?": "px-p-115-ex1",
    "Me levanto temprano después del trabajo.": "px-b-030-ex1",
    "¿Hay taxi directo a la parada de autobús?": "px-t-055-ex1",
    "Quiero consultar el saldo de mi cuenta.": "px3-d-017-ex1",
    "Compartiré la grabación de la reunión sobre los términos del contrato.": "px-p-116-ex1",
    "Me ducho los domingos por la mañana.": "px-b-031-ex1",
    "¿Necesito cambiar de ferry en el aeropuerto?": "px-t-056-ex1",
    "¿Cuánto dinero me queda en la cuenta?": "px3-d-018-ex1",
    "¿Está grabada la reunión sobre el nuevo proyecto?": "px-p-117-ex1",
    "Reparo mi bicicleta todos los viernes.": "px-b-032-ex1",
    "¿Cuánto cuesta la tarifa hasta la estación?": "px-t-057-ex1",
    "Necesito un justificante para la empresa.": "px3-d-019-ex1",
    "¿Podríamos comenzar con una rápida ronda de presentaciones del programa?": "px-p-118-ex1",
    "Llamo un taxi a la hora del almuerzo.": "px-b-033-ex1",
    "¿Podrías llevarme al hotel por favor?": "px-t-058-ex1",
    "¿Me puede sellar este documento?": "px3-d-020-ex1",
    "Tomemos una decisión sobre los términos del contrato antes del domingo.": "px-p-119-ex1",
    "Reviso mi correo electrónico después de cenar.": "px-b-034-ex1",
    "¿Cuánto costará ir al parque?": "px-t-059-ex1",
    "Quiero cancelar el seguro del banco.": "px3-d-021-ex1",
    "Creo que necesitamos más información antes de decidirnos por el nuevo proyecto.": "px-p-120-ex1",
    "Salgo a caminar antes de clase.": "px-b-035-ex1",
    "¿Podrías dejarme en el supermercado?": "px-t-060-ex1",
    "¿Hay comisión por una transferencia?": "px3-d-022-ex1",
    "¿Podría el cliente compartir los números del plan de contratación antes de que decidamos?": "px-p-121-ex1",
    "Cocino la cena en los días de lluvia.": "px-b-036-ex1",
    "¿Podrías esperarme en el banco?": "px-t-061-ex1",
    "Me gustaría hablar con su asesor.": "px3-d-023-ex1",
    "Necesitaremos información del equipo de ventas sobre el presupuesto.": "px-p-122-ex1",
    "Normalmente paseo al perro antes del desayuno.": "px-b-037-ex1",
    "Necesito estar en la playa a las 6 de la tarde.": "px-t-062-ex1",
    "¿Puedo firmar el préstamo aquí?": "px3-d-024-ex1",
    "Llevemos esta discusión sobre el cronograma fuera de línea.": "px-p-123-ex1",
    "Normalmente me encuentro con un amigo después del almuerzo.": "px-b-038-ex1",
    "Por favor, despiértame cuando lleguemos a la oficina.": "px-t-063-ex1",
    "Nos han subido la cuota este mes.": "px3-d-025-ex1",
    "¿Podríamos hacer una llamada de seguimiento rápida sobre los términos del contrato mañana?": "px-p-124-ex1",
    "Normalmente envío un mensaje de texto antes de acostarme.": "px-b-039-ex1",
    "¿Podrías usar la autopista hacia el centro?": "px-t-064-ex1",
    "El propietario quiere subir el alquiler.": "px3-d-026-ex1",
    "Tengo una parada difícil a las 7 de la mañana por culpa del contrato.": "px-p-125-ex1",
    "Normalmente leo un libro después del trabajo.": "px-b-040-ex1",
    "¿Puedes ir un poco más rápido?": "px-t-065-ex1",
    "¿El recibo incluye la comunidad?": "px3-d-027-ex1",
    "¿Todavía estamos en la reunión sobre el nuevo proyecto del lunes?": "px-p-126-ex1",
    "Normalmente toco la guitarra los domingos por la mañana.": "px-b-041-ex1",
    "¿Dónde puedo alquilar una bicicleta?": "px-t-066-ex1",
    "El grifo del baño pierde agua.": "px3-d-028-ex1",
    "Acabo de confirmar nuestra reunión sobre el horario del miércoles.": "px-p-127-ex1",
    "Normalmente me levanto temprano todos los viernes.": "px-b-042-ex1",
    "¿Cuánto cuesta alquilar una scooter por un día?": "px-t-067-ex1",
    "No funciona la lavadora.": "px3-d-029-ex1",
    "Espero con ansias nuestra reunión sobre los términos del contrato.": "px-p-128-ex1",
    "Normalmente me ducho a la hora del almuerzo.": "px-b-043-ex1",
    "¿Necesito licencia para alquilar una tabla de surf?": "px-t-068-ex1",
    "¿Cuándo viene el fontanero?": "px3-d-030-ex1",
    "¿Podrías enviar la agenda del nuevo proyecto con antelación?": "px-p-129-ex1",
    "Normalmente arreglo mi bicicleta después de cenar.": "px-b-044-ex1",
    "¿Está incluido el seguro con una bicicleta?": "px-t-069-ex1",
    "¿Puedo pintar la pared de otro color?": "px3-d-031-ex1",
    "He añadido el horario a la agenda.": "px-p-130-ex1",
    "Llamo un taxi todas las mañanas.": "px-b-045-ex1",
    "¿Dónde debo aparcar una scooter?": "px-t-070-ex1",
    "Necesito una copia de la llave.": "px3-d-032-ex1",
    "¿Están los términos del contrato en la agenda del jueves?": "px-p-131-ex1",
    "Reviso mi correo electrónico todos los fines de semana.": "px-b-046-ex1",
    "¿Puedo comprar un pase de un día aquí?": "px-t-071-ex1",
    "¿Cómo funciona la calefacción?": "px3-d-033-ex1",
    "¿Podríamos programar una llamada sobre el nuevo proyecto para las 8:30?": "px-p-132-ex1",
    "Salgo a caminar una vez por semana.": "px-b-047-ex1",
    "¿Puedo comprar un pase de la ciudad en línea?": "px-t-072-ex1",
    "¿Qué día se saca la basura?": "px3-d-034-ex1",
    "¿Funcionaría el mediodía para una llamada rápida sobre la fecha de lanzamiento?": "px-p-133-ex1",
    "Cocino la cena dos veces al mes.": "px-b-048-ex1",
    "¿Puedo comprar un billete sin colas en la estación?": "px-t-073-ex1",
    "Me han cortado la luz sin avisar.": "px3-d-035-ex1",
    "¿El viernes a medianoche funciona para todos?": "px-p-134-ex1",
    "Paseo al perro entre semana.": "px-b-049-ex1",
    "¿Puedo comprar un billete de audioguía en el autobús?": "px-t-074-ex1",
    "¿Quién arregla la avería del ascensor?": "px3-d-036-ex1",
    "¿Podemos trasladar nuestra llamada sobre el horario al lunes?": "px-p-135-ex1",
    "Me encuentro con un amigo tres veces al año.": "px-b-050-ex1",
    "¿Puedo comprar un billete de ida y vuelta en taquilla?": "px-t-075-ex1",
    "¿Hay una farmacia de guardia hoy?": "px3-d-037-ex1",
    "Necesito reprogramar nuestra reunión sobre los términos del contrato para el miércoles.": "px-p-136-ex1",
    "Envío un mensaje de texto después del desayuno.": "px-b-051-ex1",
    "¿El metro va hasta la cafetería?": "px-t-076-ex1",
    "Necesito pedir cita con el médico.": "px3-d-038-ex1",
    "¿Podríamos retrasar el plazo para la presentación del presupuesto hasta el jueves?": "px-p-137-ex1",
    "Leí un libro antes de cenar.": "px-b-052-ex1",
    "¿Cuánto cuesta el taxi a la biblioteca?": "px-t-077-ex1",
    "Me duele la espalda desde ayer.": "px3-d-039-ex1",
    "¿Es posible adelantar una semana el plazo para el informe?": "px-p-138-ex1",
    "Toco la guitarra todas las noches.": "px-b-053-ex1",
    "¿De dónde sale el ferry a la farmacia?": "px-t-078-ex1",
    "¿Es grave si todavía tengo fiebre?": "px3-d-040-ex1",
    "Me temo que tengo un conflicto a las 9:30 por el plan de contratación.": "px-p-139-ex1",
    "Me levanto temprano una vez al mes.": "px-b-054-ex1",
    "El metro que va al museo sale al mediodía.": "px-t-079-ex1",
    "¿Tengo que venir a revisión la semana que viene?": "px3-d-042-ex1",
    "Surgió algo urgente, así que necesito posponer nuestra reunión sobre el nuevo proyecto.": "px-p-140-ex1",
    "Me ducho dos veces por semana.": "px-b-055-ex1",
    "Perdí el último taxi al gimnasio.": "px-t-080-ex1",
    "¿Me da un justificante de la visita?": "px3-d-043-ex1",
    "¿Podemos encontrar otro horario para el programa esta semana?": "px-p-141-ex1",
    "Reparo mi bicicleta al mediodía.": "px-b-056-ex1",
    "¿Es la estación la última parada de esta línea?": "px-t-081-ex1",
    "Quisiera cambiar de médico.": "px3-d-044-ex1",
    "¿Estás disponible el domingo por el presupuesto?": "px-p-142-ex1",
    "Normalmente llamo a un taxi después de un refrigerio.": "px-b-057-ex1",
    "¿Podrías decirme cuándo bajar para el hotel?": "px-t-082-ex1",
    "¿Dónde se recogen los resultados?": "px3-d-045-ex1",
    "¿Estás disponible el martes por la tarde?": "px-p-143-ex1",
    "A menudo reviso mi correo electrónico después del desayuno.": "px-b-058-ex1",
    "¿Tengo que tocar mi tarjeta cuando entro al ferry?": "px-t-083-ex1",
    "¿Tengo que ir en ayunas a la prueba?": "px3-d-046-ex1",
    "Estoy disponible en cualquier momento después de las 5:15 del lunes.": "px-p-144-ex1",
    "A veces salgo a caminar después de cenar.": "px-b-059-ex1",
    "¿Existe un pase de un día para el metro en Seúl?": "px-t-084-ex1",
    "Me han dado una receta para la farmacia.": "px3-d-047-ex1",
    "Estoy fuera de la oficina el jueves. ¿Podríamos reunirnos otro día?": "px-p-145-ex1",
    "Nunca cocino la cena después del brunch.": "px-b-060-ex1",
    "¿Cuánto cuesta una entrada de visita guiada a Seúl?": "px-t-085-ex1",
    "¿Este jarabe se toma antes de las comidas?": "px3-d-048-ex1",
    "¿En qué zona horaria se encuentra para la llamada sobre los términos del contrato?": "px-p-146-ex1",
    "Normalmente paseo al perro antes del almuerzo.": "px-b-061-ex1",
    "¿Puedo utilizar un billete de estudiante en el autobús?": "px-t-086-ex1",
    "Quiero pedir una pizza a domicilio.": "px3-d-049-ex1",
    "Sólo para asegurarnos, nuestra reunión sobre el nuevo proyecto es a medianoche, tu hora.": "px-p-147-ex1",
    "A menudo me encuentro con un amigo antes de tomar un refrigerio.": "px-b-062-ex1",
    "Reservé una habitación para dos noches.": "px-t-087-ex1",
    "¿Cuánto tarda el reparto en llegar?": "px3-d-050-ex1",
    "He bloqueado las 7 de la mañana del miércoles para conocer los términos del contrato.": "px-p-148-ex1",
    "A veces envío un mensaje de texto antes del desayuno.": "px-b-063-ex1",
    "¿Hay una habitación disponible para cuatro noches?": "px-t-088-ex1",
    "¿Pueden traerlo sin cebolla?": "px3-d-051-ex1",
    "Puse nuestra llamada sobre el horario en mi calendario.": "px-p-149-ex1",
    "Nunca leo un libro antes de cenar.": "px-b-064-ex1",
    "Me gustaría una habitación con secador de pelo.": "px-t-089-ex1",
    "Me falta una bebida en el pedido.": "px3-d-052-ex1",
    "¿Podrías enviarme un recordatorio de los términos del contrato un día antes?": "px-p-150-ex1",
    "Normalmente toco la guitarra a las 8:30.": "px-b-065-ex1",
    "¿Es posible hacer el check-in temprano a las 7 de la mañana?": "px-t-090-ex1",
    "Mi pedido ha llegado frío.": "px3-d-053-ex1",
    "Enviaré un recordatorio el día antes de nuestra reunión sobre el nuevo proyecto.": "px-p-151-ex1",
    "Esperaba que estuvieras aquí.": "rzx-crush-02",
    "¿Me estoy sonrojando? Creo que lo soy.": "rzx-crush-03",
    "Me haces olvidar lo que estaba diciendo.": "rzx-crush-04",
    "Mi corazón dio un vuelco cuando sonreíste.": "rzx-crush-05",
    "Sigo buscándote en cada habitación.": "rzx-crush-06",
    "¿Está bien si me siento a tu lado?": "rzx-crush-07",
    "Me divertí mucho hoy, muy divertido.": "rzx-crush-08",
    "Pienso en ti más de lo que debería.": "rzx-crush-09",
    "Tu risa se queda conmigo después de que me vaya a casa.": "rzx-crush-10",
    "Me gustas, no puedo evitarlo.": "rzx-crush-11",
    "No estaba segura de qué decir, así que solo sonreí.": "rzx-crush-12",
    "¿Quieres tomar un café alguna vez?": "rzx-crush-13",
    "Espero que esto no sea raro, pero me gusta mucho tu compañía.": "rzx-crush-14",
    "¿Fue eso una cita? Me gustaría que así fuera.": "rzx-crush-15",
    "No pensaba que me gustaras tanto.": "rzx-crush-16",
    "Mis amigos dicen que hablo mucho de ti.": "rzx-crush-17",
    "Acabas de alegrarme toda la semana.": "rzx-crush-18",
    "¿Puedo enviarte un mensaje de texto cuando llegue a casa?": "rzx-crush-19",
    "Me alegré de que fueras tú.": "rzx-crush-20",
    "Creo que eres muy lindo.": "rzx-crush-21",
    "Sigo esperando que nos encontremos.": "rzx-crush-22",
    "Te ves genial esta noche. Tenía que decirlo.": "rzx-flirt-02",
    "Podría acostumbrarme a verte así.": "rzx-flirt-03",
    "Cuidado, esa sonrisa podría provocar un incendio.": "rzx-flirt-04",
    "¿Practicaste esa sonrisa?": "rzx-flirt-05",
    "Eres un problema, del tipo bueno.": "rzx-flirt-06",
    "Creo que acabo de encontrar mi nueva vista favorita.": "rzx-flirt-07",
    "Si fueras un postre, serías demasiado dulce.": "rzx-flirt-08",
    "Eres peligrosamente bueno en esto.": "rzx-flirt-09",
    "Estaría mintiendo si dijera que no estoy coqueteando.": "rzx-flirt-10",
    "Me haces romper todas mis reglas.": "rzx-flirt-11",
    "Me tienes sonriendo a mi teléfono otra vez.": "rzx-flirt-12",
    "¿Café mañana? Tú. A mí. Un plan.": "rzx-flirt-13",
    "No estoy coqueteando contigo... bueno, tal vez un poco.": "rzx-flirt-14",
    "¿Siempre te robas el show así?": "rzx-flirt-15",
    "Tienes estilo, y lo noté.": "rzx-flirt-16",
    "Me gusta la forma en que te mueves.": "rzx-flirt-17",
    "Eres la razón por la que sigo sonriendo.": "rzx-flirt-18",
    "Cuéntame un secreto, lo guardaré.": "rzx-flirt-19",
    "Tienes habilidad con las palabras, me gusta.": "rzx-flirt-20",
    "¿Esa risa? Excelente. ¿Tu broma? Promedio.": "rzx-flirt-21",
    "Realmente admiro lo considerado que eres.": "rzx-confess-02",
    "Eres amable con todos, eso es raro.": "rzx-confess-03",
    "Me alegro de haberte conocido.": "rzx-confess-04",
    "Sacas lo mejor de las personas.": "rzx-confess-05",
    "Gracias por ser tan honesto conmigo.": "rzx-confess-06",
    "Tu arduo trabajo realmente se nota.": "rzx-confess-07",
    "Me encanta lo apasionado que eres al respecto.": "rzx-confess-08",
    "Eres el tipo de amigo que todos esperan.": "rzx-confess-09",
    "Espero que sepas cuánto te aprecian.": "rzx-confess-10",
    "He querido decirte esto desde hace un tiempo.": "rzx-confess-11",
    "Realmente me gustas, no como una broma ni como un amigo.": "rzx-confess-12",
    "Eres la persona con la que quiero hablar todos los días.": "rzx-confess-13",
    "Algo en ti se siente como en casa.": "rzx-confess-14",
    "Quiero ser honesto: tengo sentimientos por ti.": "rzx-confess-15",
    "No digo esto para apresurarte, sólo quería que lo supieras.": "rzx-confess-16",
    "Me gustas más de lo que sé decir.": "rzx-confess-17",
    "Me haces querer ser una mejor versión de mí.": "rzx-confess-18",
    "Prefiero ser honesto acerca de lo que siento que arrepentirme.": "rzx-confess-19",
    "Cualquiera que sea tu respuesta, me alegro de habértelo dicho.": "rzx-confess-20",
    "Nunca me había sentido tan cómoda con nadie.": "rzx-confess-21",
    "Conozco un pequeño lugar; confía en mí en este caso.": "rzx-date-02",
    "¿Tienes planes este fin de semana? Tengo una idea.": "rzx-date-03",
    "Salgamos de la ciudad este fin de semana.": "rzx-date-04",
    "Te guardé el asiento de la ventana.": "rzx-date-05",
    "Eres el mejor compañero de viaje.": "rzx-date-06",
    "¿Dividirlo o debería comprar este?": "rzx-date-07",
    "Déjame acompañarte a casa.": "rzx-date-08",
    "Envíame un mensaje de texto cuando estés a salvo en casa.": "rzx-date-09",
    "Lo pasé muy bien esta noche.": "rzx-date-10",
    "Mamá, ¿me das algo para el finde?": "vb-051-cas",
    "Mamá, ¿me podrías dar un poco de dinero para esta semana?": "vb-051-pol",
    "Madre, ¿sería posible que me facilitase una cantidad para mis gastos semanales?": "vb-051-for",
    "Mamá, hoy vuelvo tarde, ¿vale?": "vb-052-cas",
    "Mamá, esta noche volveré un poco tarde.": "vb-052-pol",
    "Les informo de que esta noche regresaré más tarde de lo habitual.": "vb-052-for",
    "No, gracias, estoy lleno.": "vb-053-cas",
    "Muchas gracias, pero ya estoy lleno.": "vb-053-pol",
    "Le agradezco la invitación, pero no puedo tomar más.": "vb-053-for",
    "Abuela, ¡qué rico está todo!": "vb-054-cas",
    "Abuela, todo está buenísimo, de verdad.": "vb-054-pol",
    "Abuela, le felicito sinceramente: la comida está excelente.": "vb-054-for",
    "Oye, ¿hablamos un rato todos?": "vb-055-cas",
    "¿Podríamos hablar un rato en familia, por favor?": "vb-055-pol",
    "Propongo una breve reunión familiar para tratar un asunto importante.": "vb-055-for",
    "¿Me echas una mano con esto?": "vb-056-cas",
    "¿Podrías ayudarme un momento con esta tarea?": "vb-056-pol",
    "¿Tendría usted la amabilidad de ayudarme con esta tarea?": "vb-056-for",
    "¿Puedo cogerme libre el viernes?": "vb-057-cas",
    "¿Sería posible librar el viernes?": "vb-057-pol",
    "Solicito formalmente un día de permiso el próximo viernes.": "vb-057-for",
    "¿Me dais hasta el lunes?": "vb-058-cas",
    "¿Podríamos ampliar el plazo hasta el lunes?": "vb-058-pol",
    "Le agradecería considerar una ampliación del plazo hasta el lunes.": "vb-058-for",
    "Yo probaría otra cosa.": "vb-059-cas",
    "Quizá podríamos probar otra opción.": "vb-059-pol",
    "Me gustaría proponer una alternativa para su consideración.": "vb-059-for",
    "¡Buen finde, chicos!": "vb-060-cas",
    "¡Que tengáis buen fin de semana!": "vb-060-pol",
    "Les deseo un excelente fin de semana. Hasta el lunes.": "vb-060-for",
    "Me parece que tengo fiebre.": "vb-061-cas",
    "Doctora, creo que tengo fiebre.": "vb-061-pol",
    "Doctor, creo que presento fiebre desde ayer.": "vb-061-for",
    "¿Me puedes dar algo para el dolor de cabeza?": "vb-062-cas",
    "¿Me da algo para el dolor de cabeza?": "vb-062-pol",
    "¿Podría recomendarme algún analgésico para el dolor de cabeza?": "vb-062-for",
    "¿Puedo pedir cita para mañana?": "vb-063-cas",
    "¿Sería posible pedir cita para mañana?": "vb-063-pol",
    "Desearía solicitar cita con el médico para mañana por la mañana.": "vb-063-for",
    "Me duele la barriga.": "vb-064-cas",
    "Me duele bastante el estómago desde anoche.": "vb-064-pol",
    "Siento dolor abdominal desde anoche, acompañado de náuseas.": "vb-064-for",
    "¿Cuántas pastillas me tomo?": "vb-065-cas",
    "¿Cada cuánto tengo que tomar la pastilla?": "vb-065-pol",
    "¿Podría indicarme la pauta posológica del medicamento?": "vb-065-for",
    "Hola, tengo una reserva.": "vb-066-cas",
    "Buenas tardes, tengo una reserva a nombre de García.": "vb-066-pol",
    "Buenas tardes, desearía confirmar mi reserva a nombre de García.": "vb-066-for",
    "¿Nos das una toalla más?": "vb-067-cas",
    "¿Podría traernos una toalla más, por favor?": "vb-067-pol",
    "Le agradecería que nos enviara una toalla adicional a la habitación.": "vb-067-for",
    "¿Me llamas a las siete?": "vb-068-cas",
    "¿Podría ponerme una llamada despertador a las siete?": "vb-068-pol",
    "Desearía solicitar una llamada de despertador a las siete de la mañana.": "vb-068-for",
    "El aire no va.": "vb-069-cas",
    "Perdona, el aire acondicionado no funciona.": "vb-069-pol",
    "Les informo de que el aire acondicionado de la habitación no funciona correctamente.": "vb-069-for",
    "¿Me quedo una noche más?": "vb-070-cas",
    "¿Sería posible quedarme una noche más?": "vb-070-pol",
    "Me gustaría solicitar la ampliación de mi estancia por una noche adicional.": "vb-070-for",
    "¿Lo repites, porfa?": "vb-071-cas",
    "¿Podría repetirlo un poco más despacio?": "vb-071-pol",
    "¿Sería posible que repitiera la última parte más despacio?": "vb-071-for",
    "¿Me pasas los apuntes?": "vb-072-cas",
    "¿Me dejarías tus apuntes un rato?": "vb-072-pol",
    "¿Sería posible consultar sus apuntes de la última clase?": "vb-072-for",
    "¿Me dais más tiempo para el trabajo?": "vb-073-cas",
    "¿Podría entregar el trabajo el lunes?": "vb-073-pol",
    "Solicito una ampliación del plazo para entregar el trabajo.": "vb-073-for",
    "Aquí tienes mi trabajo.": "vb-074-cas",
    "Aquí tiene mi trabajo, profesor.": "vb-074-pol",
    "Le presento mi trabajo en el plazo acordado.": "vb-074-for",
    "¿Qué entra en el examen?": "vb-075-cas",
    "¿Qué temas entran en el examen?": "vb-075-pol",
    "¿Podría indicarme el temario que abarcará el examen?": "vb-075-for",
    "Quiero abrir una cuenta.": "vb-076-cas",
    "Quisiera abrir una cuenta, por favor.": "vb-076-pol",
    "Desearía solicitar la apertura de una cuenta bancaria.": "vb-076-for",
    "¿Cobra comisión?": "vb-077-cas",
    "¿Hay alguna comisión por esta operación?": "vb-077-pol",
    "¿Podría informarme de las comisiones aplicables a esta operación?": "vb-077-for",
    "He perdido mi tarjeta.": "vb-078-cas",
    "He perdido mi tarjeta, ¿qué hago?": "vb-078-pol",
    "Deseo comunicar la pérdida de mi tarjeta y solicitar su bloqueo.": "vb-078-for",
    "¿Me das 100 en efectivo?": "vb-079-cas",
    "¿Podría sacar 100 euros en efectivo?": "vb-079-pol",
    "Quisiera retirar 100 euros en efectivo, si es posible.": "vb-079-for",
    "¿Me cambias estos billetes?": "vb-080-cas",
    "¿Podría cambiarme estos billetes en monedas?": "vb-080-pol",
    "¿Sería posible cambiar estos billetes por monedas de menor valor?": "vb-080-for",
    "¿Me dejas la escalera?": "vb-081-cas",
    "¿Me dejarías la escalera un momento?": "vb-081-pol",
    "¿Sería posible pedirle prestada su escalera por unos minutos?": "vb-081-for",
    "¿Bajáis la música?": "vb-082-cas",
    "¿Podríais bajar un poco la música?": "vb-082-pol",
    "Les agradecería que redujeran el volumen de la música a estas horas.": "vb-082-for",
    "¿Te echo una mano?": "vb-083-cas",
    "¿Le ayudo con las bolsas?": "vb-083-pol",
    "¿Podría ayudarle a subir la compra?": "vb-083-for",
    "¿A ti también te falta luz?": "vb-084-cas",
    "¿Usted también se ha quedado sin luz?": "vb-084-pol",
    "Disculpe, ¿también se ha quedado sin suministro eléctrico en su vivienda?": "vb-084-for",
    "Te ha llegado un paquete.": "vb-085-cas",
    "Le ha llegado un paquete a mi casa.": "vb-085-pol",
    "Le informo de que el mensajero ha dejado un paquete suyo en mi domicilio.": "vb-085-for",
    "¿Qué pasa con mi pedido?": "vb-086-cas",
    "¿Me podría decir dónde está el repartidor?": "vb-086-pol",
    "¿Podría informarme del estado de mi pedido y la ubicación del repartidor?": "vb-086-for",
    "Déjalo en portería.": "vb-087-cas",
    "¿Podría dejarlo en portería, por favor?": "vb-087-pol",
    "¿Sería posible que dejara el paquete en la conserjería del edificio?": "vb-087-for",
    "Sí, sí, calle Mayor 3.": "vb-088-cas",
    "Sí, es Calle Mayor número 3.": "vb-088-pol",
    "Confirmo que la dirección exacta es calle Mayor, número 3.": "vb-088-for",
    "Falta una cosa.": "vb-089-cas",
    "Falta un artículo de mi pedido.": "vb-089-pol",
    "Le comunico que la mitad de mi pedido no ha llegado.": "vb-089-for",
    "Quiero que me devolváis el dinero.": "vb-090-cas",
    "Quisiera solicitar un reembolso.": "vb-090-pol",
    "Solicito formalmente el reembolso íntegro del importe abonado.": "vb-090-for",
    "¿Te vienes a cenar?": "vb-091-cas",
    "¿Te animas a venir a cenar a casa?": "vb-091-pol",
    "Me encantaría invitarle a cenar en mi casa, si tiene disponibilidad.": "vb-091-for",
    "¡Vale, me apunto!": "vb-092-cas",
    "¡Muchas gracias, me encantaría!": "vb-092-pol",
    "Le agradezco mucho la invitación; acepto con mucho gusto.": "vb-092-for",
    "Lo siento, no puedo.": "vb-093-cas",
    "Lo siento, pero me es imposible.": "vb-093-pol",
    "Lamento mucho no poder asistir; ya tengo un compromiso previo.": "vb-093-for",
    "¿Traigo algo?": "vb-094-cas",
    "¿Quieres que lleve algo, como un postre?": "vb-094-pol",
    "¿Sería adecuado que aportara algún plato o bebida a la cena?": "vb-094-for",
    "¿Lo dejamos para otro día?": "vb-095-cas",
    "¿Podríamos cambiarlo para otro día?": "vb-095-pol",
    "¿Sería posible posponer nuestro encuentro a otra fecha?": "vb-095-for",
    "¡Va, por mí perfecto!": "vb-096-cas",
    "A mí me viene bien esa hora.": "vb-096-pol",
    "Por mi parte, la hora propuesta es adecuada.": "vb-096-for",
    "¿Me pasas el archivo?": "vb-097-cas",
    "¿Podrías enviarme el archivo por mensaje?": "vb-097-pol",
    "Le agradecería que me remitiera el documento por correo electrónico.": "vb-097-for",
    "Perdona, no lo vi.": "vb-098-cas",
    "Perdona por responder tan tarde.": "vb-098-pol",
    "Le pido disculpas por la demora en mi respuesta.": "vb-098-for",
    "¿Hacemos una videollamada?": "vb-099-cas",
    "¿Te viene bien una videollamada esta tarde?": "vb-099-pol",
    "¿Sería posible programar una videollamada para tratar este asunto?": "vb-099-for",
    "Vale, ¡hablamos luego!": "vb-100-cas",
    "¡Gracias, hablamos pronto!": "vb-100-pol",
    "Le agradezco su tiempo; quedemos en contacto próximamente.": "vb-100-for",
    "¿Aceptas esta tarjeta?": "svx-shop-060",
    "Me duele cuando camino.": "svx-health-056",
    "No sé la dirección.": "svx-emergency-055",
    "¿Es esta la línea de seguridad?": "svx-airport-061",
    "¿Necesito completar este formulario?": "svx-immigration-059",
    "¿Cuál es la contraseña de Wi-Fi?": "svx-hotel-059",
    "¿Qué sopa tienes hoy?": "svx-food-060",
    "Reservé un viaje en la aplicación.": "svx-taxi-062",
    "¿Me podría dar un café con leche caliente, por favor?": "svx-cafe-060",
    "¿Hay algún descuento en esto?": "svx-shop-061",
    "No puedo tomar penicilina.": "svx-health-057",
    "¿Necesito sacar mi computadora portátil?": "svx-airport-062",
    "Aquí está mi pasaporte y mi tarjeta de llegada.": "svx-immigration-060",
    "¿Podría tener una llamada de atención a las siete?": "svx-hotel-060",
    "¿Puedo conseguir otra botella de agua?": "svx-food-061",
    "¿Eres el conductor de mi viaje?": "svx-taxi-063",
    "¿Puedo tomar un café descafeinado?": "svx-cafe-061",
    "¿Puedes darme un recibo?": "svx-shop-062",
    "Esta es mi lista de medicamentos.": "svx-health-058",
    "Estoy en peligro.": "svx-emergency-056",
    "Mi número de puerta no aparece en la pantalla.": "svx-airport-063",
    "Soy solo yo en este viaje.": "svx-immigration-061",
    "¿Hay un servicio de transporte al aeropuerto?": "svx-hotel-061",
    "¿Cuánto tiempo tardará la comida?": "svx-food-062",
    "¿Podrías confirmar el destino?": "svx-taxi-064",
    "¿Me podría dar un café con leche de vainilla?": "svx-cafe-062",
    "¿Es este el tamaño adecuado para un regalo?": "svx-shop-063",
    "Estas son mis pastillas para la presión arterial.": "svx-health-059",
    "No encuentro a mi hija por ningún lado.": "svx-emergency-057",
    "¿Cuánto dura la espera en seguridad?": "svx-airport-064",
    "Viajamos juntos. Estamos casados.": "svx-immigration-062",
    "¿Me puede dar el recibo, por favor?": "svx-hotel-062",
    "¿Podrían envasar las sobras?": "svx-food-063",
    "Por favor tome la ruta más rápida.": "svx-taxi-065",
    "¿Puedo agregar un trago más de espresso?": "svx-cafe-063",
    "¿Podrías envolverlo como regalo?": "svx-shop-064",
    "Estoy esperando un bebé.": "svx-health-060",
    "Hay un hombre siguiéndome por la calle.": "svx-emergency-058",
    "¿Hay una estación de carga cerca?": "svx-airport-065",
    "Estoy visitando a mi familia.": "svx-immigration-063",
    "¿Es posible conseguir una habitación tranquila?": "svx-hotel-063",
    "¿Este plato tiene carne?": "svx-food-064",
    "¿Podrías tomar las carreteras locales?": "svx-taxi-066",
    "¿Podría conseguir menos hielo?": "svx-cafe-064",
    "¿El precio está en dólares o en wones?": "svx-shop-065",
    "Sale humo de la cocina.": "svx-emergency-059",
    "¿Dónde recojo mis maletas?": "svx-airport-066",
    "Me quedaré en este hotel.": "svx-immigration-064",
    "¿Puedo guardar mi equipaje después del check-out?": "svx-hotel-064",
    "¿Cuánto costará aproximadamente la tarifa?": "svx-taxi-067",
    "¿Podría traerme un poco de agua caliente con limón?": "svx-cafe-065",
    "No tengo seguro de viaje.": "svx-health-061",
    "El edificio se está inundando.": "svx-emergency-060",
    "¿En qué dirección está la parada de taxis?": "svx-airport-067",
    "Me quedo cinco días.": "svx-immigration-065",
    "¿Podría tener una habitación con dos camas?": "svx-hotel-065",
    "¿Está incluido el servicio?": "svx-food-065",
    "¿Puedo pinchar mi tarjeta aquí?": "svx-taxi-068",
    "¿Podría ponerme una bolsita de té a un lado?": "svx-cafe-066",
    "¿Podrías ayudarme a encontrar este artículo?": "svx-shop-066",
    "¿Puedo pagar con tarjeta la factura del hospital?": "svx-health-062",
    "Alguien está entrando.": "svx-emergency-061",
    "¿Dónde puedo facturar para mi vuelo?": "svx-airport-068",
    "Este es mi billete de vuelta.": "svx-immigration-066",
    "¿Tienes una habitación para una noche?": "svx-hotel-066",
    "¿Podríamos darnos un menú, por favor?": "svx-food-066",
    "¿Puedo pagar con la aplicación?": "svx-taxi-069",
    "¿Me podría dar un tenedor para mi pastel?": "svx-cafe-067",
    "¿Cuánto costará la visita?": "svx-health-063",
    "Hay una pelea afuera.": "svx-emergency-062",
    "¿Es esta la línea para la clase económica?": "svx-airport-069",
    "No hay nada extra en mis maletas.": "svx-immigration-067",
    "Quisiera una habitación tranquila, por favor.": "svx-hotel-067",
    "¿Podríamos conseguir un menú en inglés, por favor?": "svx-food-067",
    "Por favor, deténgase en la siguiente esquina.": "svx-taxi-070",
    "¿Puedo quedarme con mi café?": "svx-cafe-068",
    "¿Tienes esto en un medio?": "svx-shop-067",
    "¿Necesito una cita?": "svx-health-064",
    "Por favor, date prisa, está empeorando.": "svx-emergency-063",
    "Me gustaría registrar esta bolsa.": "svx-airport-070",
    "Llevo regalos para mi familia.": "svx-immigration-068",
    "¿Podría conseguir una habitación en un piso alto?": "svx-hotel-068",
    "¿Podrías parar aquí un momento?": "svx-taxi-071",
    "¿Puedo tomar mi café para llevar?": "svx-cafe-069",
    "¿Puedo probarme esto?": "svx-shop-068",
    "¿Cuántas personas están delante de mí?": "svx-health-065",
    "Me quemé la mano.": "svx-emergency-064",
    "¿Cuántas maletas están incluidas en mi billete?": "svx-airport-071",
    "Esta semana asistiré a una feria comercial.": "svx-immigration-069",
    "¿A qué hora es el check-in?": "svx-hotel-069",
    "¿Este plato es picante?": "svx-food-068",
    "Por favor espérame aquí.": "svx-taxi-072",
    "¿Esta taza es reutilizable?": "svx-cafe-070",
    "¿En qué dirección está el probador, por favor?": "svx-shop-069",
    "¿Puedo obtener un recibo de mi seguro?": "svx-health-066",
    "Tragué algo venenoso.": "svx-emergency-065",
    "¿Mi equipaje de mano es demasiado grande?": "svx-airport-072",
    "Soy un estudiante. Estoy aquí con una visa de estudiante.": "svx-immigration-070",
    "¿Puedo dejar mis maletas aquí antes del check-in?": "svx-hotel-070",
    "¿Podrías hacerlo suave?": "svx-food-069",
    "¿Podrías abrir el baúl?": "svx-taxi-073",
    "¿Tienes leche vegana?": "svx-cafe-071",
    "¿Cuántas prendas puedo llevar al probador?": "svx-shop-070",
    "¿Dónde está la farmacia en el hospital?": "svx-health-067",
    "Estoy teniendo una reacción alérgica.": "svx-emergency-066",
    "¿Podría tener un asiento en el pasillo si hay uno disponible?": "svx-airport-073",
    "Viajo con mi hijo.": "svx-immigration-071",
    "¿Podrías comprobar si esto tiene maní?": "svx-food-070",
    "¿Podrías levantar el maletero de mi bolso?": "svx-taxi-074",
    "¿Podrías hacerlo más dulce?": "svx-cafe-072",
    "Está un poco apretado.": "svx-shop-071",
    "¿Cuántas veces al día debo tomar este medicamento?": "svx-health-068",
    "Tengo un fuerte dolor en el pecho.": "svx-emergency-067",
    "¿Podemos sentarnos juntos?": "svx-airport-074",
    "¿Podrías decirme dónde está el reclamo de equipaje?": "svx-immigration-072",
    "¿Sería posible salir a las dos?": "svx-hotel-071",
    "¿Contiene lácteos?": "svx-food-071",
    "¿Podrías hacerlo menos dulce?": "svx-cafe-073",
    "Está un poco flojo.": "svx-shop-072",
    "¿Debo tomar esto con comida?": "svx-health-069",
    "No puedo respirar correctamente.": "svx-emergency-068",
    "¿Mi vuelo llega a tiempo?": "svx-airport-075",
    "¿Dónde puedo encontrar un taxi?": "svx-immigration-073",
    "¿El precio de la habitación incluye el desayuno?": "svx-hotel-072",
    "¿Podrías decirme qué platos no llevan carne?": "svx-food-072",
    "¿Podrías bajar la radio?": "svx-taxi-075",
    "¿Podría obtener una talla pequeña en su lugar?": "svx-cafe-074",
    "¿Tienes otro color?": "svx-shop-073",
    "¿Hay algún efecto secundario?": "svx-health-070",
    "Creo que tengo la pierna rota.": "svx-emergency-069",
    "¿Ha cambiado la puerta?": "svx-airport-076",
    "Tengo una copia de mi reserva de hotel.": "svx-immigration-074",
    "¿A qué hora se sirve el desayuno?": "svx-hotel-073",
    "¿Podría tener esto sin cebolla?": "svx-food-073",
    "¿Podrías abrir un poco la ventana?": "svx-taxi-076",
    "¿La masa está fresca hoy?": "svx-cafe-075",
    "¿Es este el único que tienes?": "svx-shop-074",
    "¿Podrías explicar la dosis en palabras sencillas?": "svx-health-071",
    "Hubo una inundación en mi hotel.": "svx-emergency-070",
    "¿A cuánto asciende el cargo por equipaje?": "svx-airport-077",
    "Mi empleador es una empresa en Seúl.": "svx-immigration-075",
    "¿Dónde está la sala de desayunos?": "svx-hotel-074",
    "¿Podemos pedir dos de estos?": "svx-food-074",
    "¿Podrías dejarme en la entrada principal?": "svx-taxi-077",
    "¿Podrías calentar mi panecillo?": "svx-cafe-076",
    "¿Podrías comprobar si otra tienda lo tiene?": "svx-shop-075",
    "Creo que podría tener una intoxicación alimentaria.": "svx-health-072",
    "¿Podrías ayudarme a denunciar esto a la policía?": "svx-emergency-071",
    "¿Dónde dejo mi bolso?": "svx-airport-078",
    "Me quedo tres meses.": "svx-immigration-076",
    "¿Tienes un mapa de la zona?": "svx-hotel-075",
    "¿Puedo colocar el vendaje a un lado?": "svx-food-075",
    "¿Podrías dejarme en la puerta lateral?": "svx-taxi-078",
    "¿Puedo obtener un recibo impreso?": "svx-cafe-077",
    "¿Esto viene con garantía?": "svx-shop-076",
    "Planeo irme el veinte de diciembre.": "svx-immigration-077",
    "El cajero no me da dinero.": "svx-bank-006",
    "Mi tarjeta ha sido bloqueada.": "svx-bank-007",
    "¿Puedo sacar dinero con esta tarjeta?": "svx-bank-008",
    "¿Cuál es el límite diario de extracción?": "svx-bank-009",
    "Quiero hacer una transferencia bancaria.": "svx-bank-010",
    "¿Me puede dar un justificante?": "svx-bank-011",
    "Quiero abrir una cuenta bancaria.": "svx-bank-012",
    "¿Qué documentos necesito para abrir una cuenta?": "svx-bank-013",
    "¿Tiene cambio de moneda aquí?": "svx-bank-014",
    "¿Aceptan billetes de cien euros?": "svx-bank-015",
    "¿Puede romperme este billete?": "svx-bank-016",
    "Necesito monedas para el autobús.": "svx-bank-017",
    "¿Hay una oficina de cambio por aquí?": "svx-bank-018",
    "¿Dónde puedo enviar dinero al extranjero?": "svx-bank-019",
    "¿Cuánto tarda la transferencia?": "svx-bank-020",
    "Quiero hacer una transferencia internacional.": "svx-bank-021",
    "¿Cuál es el código IBAN de mi cuenta?": "svx-bank-022",
    "¿Me puede ayudar a rellenar este formulario?": "svx-bank-023",
    "¿Dónde tengo que firmar?": "svx-bank-024",
    "He perdido mi tarjeta de crédito.": "svx-bank-025",
    "Quiero bloquear mi tarjeta.": "svx-bank-026",
    "¿Puedo sacar dinero en el extranjero?": "svx-bank-027",
    "¿Hay un banco que abre los sábados?": "svx-bank-028",
    "¿A qué hora abre el banco?": "svx-bank-029",
    "¿A qué hora cierra la sucursal?": "svx-bank-030",
    "¿Dónde está la sucursal más cercana?": "svx-bank-031",
    "Quiero cambiar monedas sueltas.": "svx-bank-032",
    "¿Me puede dar el cambio en monedas?": "svx-bank-033",
    "¿Aceptan esta tarjeta?": "svx-bank-034",
    "El datáfono no funciona.": "svx-bank-035",
    "¿Tiene otro datáfono?": "svx-bank-036",
    "¿Me da el recibo, por favor?": "svx-bank-037",
    "¿Me puedo llevar un justificante de la operación?": "svx-bank-038",
    "Quiero hacer un ingreso en efectivo.": "svx-bank-039",
    "Necesito retirar efectivo.": "svx-bank-040",
    "¿Puedo retirar dinero sin tarjeta?": "svx-bank-041",
    "¿Cuánto es la comisión del cajero?": "svx-bank-042",
    "Quiero denunciar un cargo indebido.": "svx-bank-043",
    "Hay un cargo duplicado en mi cuenta.": "svx-bank-044",
    "¿Pueden revisar mi cuenta?": "svx-bank-045",
    "Mi transferencia no ha llegado.": "svx-bank-046",
    "¿Puede comprobar el estado de la transferencia?": "svx-bank-047",
    "¿Qué necesito para pedir un préstamo?": "svx-bank-048",
    "Quiero cambiar de banco.": "svx-bank-049",
    "¿Hay una cola para el cajero?": "svx-bank-050",
    "¿Funciona este cajero?": "svx-bank-051",
    "El cajero se ha tragado mi tarjeta.": "svx-bank-052",
    "¿Dónde está el buzón del banco?": "svx-bank-053",
    "Quiero pagar esta factura.": "svx-bank-054",
    "¿Puedo domiciliar este recibo?": "svx-bank-055",
    "¿Me puede explicar las comisiones?": "svx-bank-056",
    "¿Cuánto cobran por mantener la cuenta?": "svx-bank-057",
    "¿Hay una cuenta sin mantenimiento?": "svx-bank-058",
    "Quiero cambiar de divisa.": "svx-bank-059",
    "¿Tienen dólares americanos?": "svx-bank-060",
    "¿Aceptan cheques de viaje?": "svx-bank-061",
    "¿Puedo pagar con esta moneda?": "svx-bank-062",
    "¿Cuál es el cambio oficial?": "svx-bank-063",
    "¿Me hace mejor precio si cambio más?": "svx-bank-064",
    "¿Dónde firmo?": "svx-bank-065",
    "¿Puede contar el dinero delante de mí?": "svx-bank-066",
    "Quiero cambiar solo la mitad.": "svx-bank-067",
    "¿Me da billetes pequeños?": "svx-bank-068",
    "¿Este billete es falso?": "svx-bank-069",
    "Me han dado un billete falso.": "svx-bank-070",
    "¿Dónde puedo reclamar?": "svx-bank-071",
    "Quiero poner una reclamación.": "svx-bank-072",
    "Quiero hablar con el director de la sucursal.": "svx-bank-073",
    "¿Hay alguien que hable inglés?": "svx-bank-074",
    "¿Puede hablarlo más despacio?": "svx-bank-075",
    "¿Puede repetir el número de cuenta?": "svx-bank-076",
    "¿Me lo escribe en un papel?": "svx-bank-077",
    "¿Cuánto dinero puedo sacar al día?": "svx-bank-078",
    "Quiero cobrar un cheque.": "svx-bank-079",
    "¿Puedo ingresar estas monedas?": "svx-bank-080",
    "Necesito el número de referencia.": "svx-bank-081",
    "¿Cuándo se hace efectiva la transferencia?": "svx-bank-082",
    "¿Puedo cancelar la transferencia?": "svx-bank-083",
    "Quiero cancelar la transferencia.": "svx-bank-084",
    "¿Hay una oficina de Correos con banco?": "svx-bank-085",
    "¿Dónde recibo el dinero enviado?": "svx-bank-086",
    "Tengo un envío de dinero pendiente.": "svx-bank-087",
    "¿Me puede dar los datos de la transferencia?": "svx-bank-088",
    "Quiero pagar con el móvil.": "svx-bank-089",
    "¿Funciona el pago por móvil aquí?": "svx-bank-090",
    "¿Cuánto es el mínimo para sacar?": "svx-bank-091",
    "¿Puedo sacar sin comisión?": "svx-bank-092",
    "¿En qué cajero no me cobran comisión?": "svx-bank-093",
    "¿Es seguro usar este cajero?": "svx-bank-094",
    "¿Hay una sucursal abierta ahora?": "svx-bank-095",
    "¿Puedo hacer el trámite por internet?": "svx-bank-096",
    "Quiero darme de baja en el banco.": "svx-bank-097",
    "¿Puedo cerrar la cuenta desde aquí?": "svx-bank-098",
    "Gracias, ya está todo claro.": "svx-bank-099",
    "¿Me lo puede poner por escrito?": "svx-bank-100",
    "¿Hay descuento para mayores de sesenta y cinco?": "svx-tour-006",
    "¿La entrada incluye la audioguía?": "svx-tour-007",
    "¿Dónde se alquila la audioguía?": "svx-tour-008",
    "¿Se puede hacer fotos dentro?": "svx-tour-009",
    "¿Está permitido el flash?": "svx-tour-010",
    "¿Cuánto dura la visita?": "svx-tour-011",
    "¿Hay que reservar con antelación?": "svx-tour-012",
    "¿Quedan entradas para hoy?": "svx-tour-013",
    "¿Cuál es el punto de encuentro?": "svx-tour-014",
    "¿Dónde empieza el tour?": "svx-tour-015",
    "¿A qué hora empieza la próxima visita?": "svx-tour-016",
    "¿Cuánto cuesta el tour a pie?": "svx-tour-017",
    "¿El tour es en español o en inglés?": "svx-tour-018",
    "¿El tour incluye la entrada a la torre?": "svx-tour-019",
    "¿Podemos parar a tomar algo?": "svx-tour-020",
    "¿Hay baños por aquí?": "svx-tour-021",
    "¿Por dónde se sale?": "svx-tour-022",
    "¿Se puede subir a la terraza?": "svx-tour-023",
    "¿Hay ascensor al mirador?": "svx-tour-024",
    "¿Dónde se ven las mejores vistas de la ciudad?": "svx-tour-025",
    "¿Dónde está la oficina de turismo?": "svx-tour-026",
    "¿Tiene un mapa de la ciudad?": "svx-tour-027",
    "¿Tiene un plano del metro?": "svx-tour-028",
    "¿Me puede recomendar una ruta de un día?": "svx-tour-029",
    "¿Qué monumentos no nos podemos perder?": "svx-tour-030",
    "¿Hay visitas nocturnas?": "svx-tour-031",
    "¿Dónde puedo ver el atardecer?": "svx-tour-032",
    "¿Hay un mirador cerca?": "svx-tour-033",
    "¿Podemos ir andando al centro?": "svx-tour-034",
    "¿Cuánto se tarda andando en llegar?": "svx-tour-035",
    "¿Qué autobús va al casco antiguo?": "svx-tour-036",
    "¿Hay un autobús turístico?": "svx-tour-037",
    "¿Cuánto cuesta el billete del autobús turístico?": "svx-tour-038",
    "¿Cuántas paradas tiene el bus turístico?": "svx-tour-039",
    "¿Se puede subir y bajar libremente?": "svx-tour-040",
    "¿Dónde está la parada más cercana?": "svx-tour-041",
    "¿Hay una ruta en barco por la bahía?": "svx-tour-042",
    "¿Cuánto dura el paseo en barco?": "svx-tour-043",
    "¿Prefiere pagar en efectivo o con tarjeta?": "svx-tour-044",
    "¿Se puede pagar en la puerta?": "svx-tour-045",
    "¿Hay cola para entrar?": "svx-tour-046",
    "¿Cuánto se espera en la cola?": "svx-tour-047",
    "¿Hay entrada combinada para dos museos?": "svx-tour-048",
    "¿La tarjeta turística incluye el transporte?": "svx-tour-049",
    "¿Cuánto cuesta la tarjeta turística de cuarenta y ocho horas?": "svx-tour-050",
    "¿Hay un día de entrada libre a la semana?": "svx-tour-051",
    "¿El museo cierra los lunes?": "svx-tour-052",
    "¿Abre todos los días?": "svx-tour-053",
    "¿A qué hora cierra el museo?": "svx-tour-054",
    "¿Puedo entrar con la misma entrada?": "svx-tour-055",
    "¿Hay una tienda de recuerdos?": "svx-tour-056",
    "¿Dónde está la tienda del museo?": "svx-tour-057",
    "¿Tienen postales aquí?": "svx-tour-058",
    "¿Me puede hacer una foto?": "svx-tour-059",
    "¿Puede hacernos una foto juntos?": "svx-tour-060",
    "¿Dónde está el baño de señoras?": "svx-tour-061",
    "¿Hay una cafetería dentro?": "svx-tour-062",
    "¿Podemos comer en el parque?": "svx-tour-063",
    "¿Se puede beber agua de la fuente?": "svx-tour-064",
    "¿Dónde está la fuente más cercana?": "svx-tour-065",
    "¿Hay una vista panorámica por aquí?": "svx-tour-066",
    "¿Cómo llego a la plaza mayor?": "svx-tour-067",
    "¿Está a diez minutos a pie?": "svx-tour-069",
    "¿Qué calle es esta?": "svx-tour-070",
    "¿Dónde estamos en el mapa?": "svx-tour-071",
    "¿Me puede mostrar en el mapa?": "svx-tour-072",
    "¿Cuál es la mejor hora para visitar?": "svx-tour-073",
    "¿Hay mucha gente por la mañana?": "svx-tour-074",
    "¿Se puede entrar sin reserva?": "svx-tour-075",
    "¿Hay visitas para niños?": "svx-tour-076",
    "¿Hay talleres para niños?": "svx-tour-077",
    "¿La iglesia está abierta al público?": "svx-tour-078",
    "¿Puedo entrar a rezar?": "svx-tour-079",
    "¿Hay que cubrirse los hombros?": "svx-tour-080",
    "¿Es obligatorio llevar mascarilla?": "svx-tour-081",
    "¿Dónde puedo dejar la mochila?": "svx-tour-082",
    "¿Hay consigna de equipajes?": "svx-tour-083",
    "¿Cuánto cuesta la consigna?": "svx-tour-084",
    "¿Hay wifi público en el museo?": "svx-tour-085",
    "¿Me puede dar la contraseña del wifi?": "svx-tour-086",
    "¿Hay una parada de la ruta turística aquí?": "svx-tour-087",
    "¿Este edificio es patrimonio de la humanidad?": "svx-tour-088",
    "¿De qué siglo es esta catedral?": "svx-tour-089",
    "¿Quién construyó este palacio?": "svx-tour-090",
    "¿Hay una placa explicativa?": "svx-tour-091",
    "¿Dónde está la entrada principal?": "svx-tour-092",
    "¿Hay una entrada por detrás?": "svx-tour-093",
    "¿Se puede acceder en silla de ruedas?": "svx-tour-094",
    "¿Hay rampa de acceso?": "svx-tour-095",
    "¿Cuántos escalones hay que subir?": "svx-tour-096",
    "¿Vale la pena subir a la torre?": "svx-tour-097",
    "¿Cuánto cuesta subir a la torre?": "svx-tour-098",
    "¿Hay guías de habla hispana?": "svx-tour-099",
    "¿Nos puede recomendar un restaurante cerca?": "svx-tour-100",
    "¿Hay franquicia en caso de daño?": "svx-car-006",
    "¿Cuánto es la franquicia?": "svx-car-007",
    "¿Puedo añadir un conductor adicional?": "svx-car-008",
    "¿Cuánto cuesta el conductor adicional?": "svx-car-009",
    "¿El kilometraje es ilimitado?": "svx-car-010",
    "¿Hay límite de kilómetros?": "svx-car-011",
    "¿Cuánto cobran por kilómetro extra?": "svx-car-012",
    "¿Qué documentos necesito para alquilar?": "svx-car-013",
    "¿Aceptan mi carnet de conducir extranjero?": "svx-car-014",
    "¿Hace falta el carnet internacional?": "svx-car-015",
    "Quiero pagar el depósito con tarjeta.": "svx-car-016",
    "¿Se devuelve la fianza al final?": "svx-car-017",
    "¿Dónde puedo recoger el coche?": "svx-car-018",
    "¿Puedo devolverlo en otra ciudad?": "svx-car-019",
    "¿Hay un cargo por devolverlo en otra oficina?": "svx-car-020",
    "¿A qué hora tengo que devolver el coche?": "svx-car-021",
    "¿El depósito está lleno?": "svx-car-022",
    "¿Con cuánto combustible lo devuelvo?": "svx-car-023",
    "¿Tengo que devolverlo con el depósito lleno?": "svx-car-024",
    "¿Dónde está la gasolinera más cercana?": "svx-car-025",
    "¿Puedo repostar aquí?": "svx-car-026",
    "¿Aceptan gasolina sin plomo?": "svx-car-027",
    "¿Cuál es el precio del diésel?": "svx-car-028",
    "Necesito lavar el coche antes de devolverlo.": "svx-car-029",
    "¿Hay una estación de lavado cerca?": "svx-car-030",
    "El coche tiene un arañazo en la puerta.": "svx-car-031",
    "¿Puedo anotar los daños en el contrato?": "svx-car-032",
    "Vamos a revisar el coche juntos.": "svx-car-033",
    "Aquí hay un golpe en el parachoques.": "svx-car-034",
    "Falta la rueda de repuesto.": "svx-car-035",
    "¿Dónde está el triángulo de emergencia?": "svx-car-036",
    "¿Tiene el coche el chaleco reflectante?": "svx-car-037",
    "El aire acondicionado no enfría.": "svx-car-038",
    "No funciona el limpiaparabrisas.": "svx-car-039",
    "El coche hace un ruido raro.": "svx-car-040",
    "Se ha encendido una luz en el salpicadero.": "svx-car-041",
    "El coche no arranca.": "svx-car-042",
    "Me he quedado sin gasolina.": "svx-car-043",
    "Tengo un pinchazo.": "svx-car-044",
    "Se ha pinchado una rueda.": "svx-car-045",
    "¿Pueden mandar una grúa?": "svx-car-046",
    "¿Cuál es el número de asistencia en carretera?": "svx-car-047",
    "¿Cuánto tarda la grúa en llegar?": "svx-car-048",
    "El coche está averiado en la autovía.": "svx-car-049",
    "Estoy en el arcén de la carretera.": "svx-car-050",
    "He tenido un accidente con el coche.": "svx-car-051",
    "Ha sido un choque leve.": "svx-car-052",
    "No hay heridos.": "svx-car-053",
    "Vamos a rellenar el parte amistoso.": "svx-car-054",
    "¿Me puede dar el número de póliza?": "svx-car-055",
    "Necesito la copia del contrato.": "svx-car-056",
    "¿Dónde está el concesionario del alquiler?": "svx-car-057",
    "¿Tienen una oficina en el centro?": "svx-car-058",
    "¿Puedo ampliar el alquiler dos días más?": "svx-car-059",
    "Quiero devolver el coche antes de tiempo.": "svx-car-060",
    "¿Hay penalización por devolución anticipada?": "svx-car-061",
    "¿Puedo cambiar de coche por otro?": "svx-car-062",
    "El maletero es demasiado pequeño.": "svx-car-063",
    "Necesitamos un coche más grande.": "svx-car-064",
    "¿Tienen un coche automático?": "svx-car-065",
    "Prefiero un coche manual.": "svx-car-066",
    "¿Tiene GPS el coche?": "svx-car-067",
    "¿Se puede conectar el móvil al coche?": "svx-car-068",
    "¿Cómo se abre el depósito?": "svx-car-069",
    "¿Dónde está el botón del capó?": "svx-car-070",
    "¿Cómo se pone el freno de mano?": "svx-car-071",
    "¿Este coche lleva cadenas de nieve?": "svx-car-072",
    "¿Se pueden poner cadenas?": "svx-car-073",
    "¿Necesito cadenas para subir a la montaña?": "svx-car-074",
    "¿Hay que pagar el peaje con tarjeta?": "svx-car-075",
    "¿El telepeaje funciona con este coche?": "svx-car-076",
    "¿Cómo se enciende el control de crucero?": "svx-car-077",
    "¿Dónde está la palanca de las luces?": "svx-car-078",
    "¿Cuál es la velocidad máxima en esta carretera?": "svx-car-079",
    "¿Está permitido aparcar en la zona azul?": "svx-car-081",
    "¿Dónde hay un aparcamiento sin coste por aquí?": "svx-car-082",
    "¿Cuánto cuesta aparcar por hora?": "svx-car-083",
    "¿Hay un parquímetro cerca?": "svx-car-084",
    "¿Cómo funciona el parquímetro?": "svx-car-085",
    "¿Puedo pagar el aparcamiento con el móvil?": "svx-car-086",
    "¿Dónde se compra el ticket de aparcamiento?": "svx-car-087",
    "¿Puedo dejar el coche aquí toda la noche?": "svx-car-088",
    "¿Hay un garaje cerca del hotel?": "svx-car-089",
    "¿Cuál es el límite de altura del garaje?": "svx-car-090",
    "¿Me puede enseñar cómo funciona el coche?": "svx-car-091",
    "¿Dónde están las luces de emergencia?": "svx-car-092",
    "¿Cómo se pone el intermitente?": "svx-car-093",
    "¿Cómo se quita el freno de mano automático?": "svx-car-094",
    "¿Tiene el coche cámara de marcha atrás?": "svx-car-095",
    "¿Tiene sensor de aparcamiento?": "svx-car-096",
    "¿El coche es de gasolina o diésel?": "svx-car-097",
    "¿Cuántos litros consume cada cien kilómetros?": "svx-car-098",
    "¿Dónde está la toma de aire acondicionado?": "svx-car-099",
    "Gracias, todo listo para salir.": "svx-car-100",
    "Han entrado a robar en mi habitación.": "svx-lost-006",
    "Me han quitado el móvil en el metro.": "svx-lost-007",
    "Necesito la denuncia para el seguro.": "svx-lost-008",
    "¿Puedo tener una copia de la denuncia?": "svx-lost-009",
    "¿Cuánto tarda el trámite de la denuncia?": "svx-lost-010",
    "Quiero denunciar la pérdida del pasaporte.": "svx-lost-011",
    "¿Han visto un pasaporte español?": "svx-lost-012",
    "He dejado mi mochila en el autobús.": "svx-lost-013",
    "Perdí mi cartera en el mercado.": "svx-lost-014",
    "¿Tienen una oficina de objetos perdidos?": "svx-lost-015",
    "¿Han encontrado una maleta negra?": "svx-lost-016",
    "¿Hay una oficina de objetos perdidos en la estación?": "svx-lost-017",
    "Mi equipaje no ha llegado.": "svx-lost-018",
    "Quiero presentar una reclamación de equipaje.": "svx-lost-019",
    "¿Dónde reclamo el equipaje perdido?": "svx-lost-020",
    "El aeropuerto me ha perdido la maleta.": "svx-lost-021",
    "¿Cuándo llegará mi equipaje?": "svx-lost-022",
    "Necesito productos de higiene básicos.": "svx-lost-023",
    "¿Me pueden dar un cartón de reclamación?": "svx-lost-024",
    "¿Cuál es el número de referencia de la reclamación?": "svx-lost-025",
    "He perdido las llaves del hotel.": "svx-lost-026",
    "Creo que me han robado en la playa.": "svx-lost-027",
    "Alguien me ha quitado la billetera.": "svx-lost-028",
    "Busco a un agente que hable inglés.": "svx-lost-029",
    "Quiero hablar con un oficial.": "svx-lost-030",
    "¿Dónde está la puerta de la comisaría?": "svx-lost-031",
    "¿A qué hora abre la comisaría?": "svx-lost-032",
    "¿Está abierta toda la noche?": "svx-lost-033",
    "¿Necesito cita para la denuncia?": "svx-lost-034",
    "¿Puedo denunciar por teléfono?": "svx-lost-035",
    "¿Cuál es el número de emergencias?": "svx-lost-036",
    "Necesito ayuda, me acaban de robar.": "svx-lost-037",
    "¡Que alguien llame a la policía!": "svx-lost-038",
    "Vi a un hombre correr con mi mochila.": "svx-lost-039",
    "Era un hombre alto con chaqueta negra.": "svx-lost-040",
    "Llevaba una sudadera gris.": "svx-lost-041",
    "No recuerdo su cara.": "svx-lost-042",
    "Fue un hombre joven de unos veinte años.": "svx-lost-043",
    "Tenía el pelo corto y oscuro.": "svx-lost-044",
    "Llevaba una barba corta.": "svx-lost-045",
    "No llevaba mascarilla.": "svx-lost-046",
    "Se marchó corriendo hacia la plaza.": "svx-lost-047",
    "Ocurrió hace diez minutos.": "svx-lost-048",
    "Estaba en la parada del autobús.": "svx-lost-049",
    "Me empujó y me quitó el móvil.": "svx-lost-050",
    "No le vi la cara.": "svx-lost-051",
    "¿Quiere hacer una rueda de reconocimiento?": "svx-lost-052",
    "Sí, puedo reconocerlo si lo vuelvo a ver.": "svx-lost-053",
    "¿Hay cámaras de seguridad en la zona?": "svx-lost-054",
    "La tienda tiene cámaras, seguro.": "svx-lost-055",
    "Necesito la denuncia para la tarjeta.": "svx-lost-056",
    "¿Me puede dar una copia sellada?": "svx-lost-057",
    "¿Cómo se escribe mi nombre en español?": "svx-lost-058",
    "Así se escribe mi nombre.": "svx-lost-059",
    "Mi fecha de nacimiento es el cinco de mayo.": "svx-lost-060",
    "¿Puedo firmar aquí?": "svx-lost-061",
    "¿Ya está todo listo?": "svx-lost-062",
    "¿Cuánto tarda en llegar la policía?": "svx-lost-063",
    "Por favor, vengan rápido.": "svx-lost-064",
    "Necesito un abogado.": "svx-lost-065",
    "¿Quién puedo llamar?": "svx-lost-066",
    "A menudo me levanto temprano a las 6 de la tarde.": "px-b-066-ex1",
    "¿Es posible hacer el check-out después de lo habitual hasta el mediodía?": "px-t-091-ex1",
    "Quiero reclamar el problema del pedido.": "px3-d-054-ex1",
    "Nuestro objetivo es cerrar la factura antes del lunes.": "px-p-152-ex1",
    "A veces me ducho a medianoche.": "px-b-067-ex1",
    "¿Se sirve el desayuno a las 9:30?": "px-t-092-ex1",
    "¿Dónde dejo el envase para reciclar?": "px3-d-055-ex1",
    "¿Podemos tener lista la hoja de presupuesto antes del miércoles?": "px-p-153-ex1",
    "Siempre arreglo mi bicicleta a las 10 de la mañana.": "px-b-068-ex1",
    "¿Se sirve el desayuno en el parque?": "px-t-093-ex1",
    "Vengo a recoger mi pedido.": "px3-d-056-ex1",
    "¿Cuánto tiempo necesitamos para el cronograma?": "px-p-154-ex1",
    "Normalmente llamo un taxi los domingos.": "px-b-069-ex1",
    "¿Podría recibir una llamada de atención a las 5:15?": "px-t-094-ex1",
    "¿Me lo pone en dos cajas?": "px3-d-057-ex1",
    "Creo que necesitaremos aproximadamente una hora para los términos del contrato.": "px-p-155-ex1",
    "A menudo reviso mi correo electrónico los martes.": "px-b-070-ex1",
    "¿Podría conseguir una toalla extra para la habitación?": "px-t-095-ex1",
    "Mi perro necesita un baño.": "px3-d-058-ex1",
    "¿Podríamos dividir la reunión sobre el nuevo proyecto en dos llamadas más cortas?": "px-p-156-ex1",
    "A veces salgo a caminar los jueves.": "px-b-071-ex1",
    "¿Podrías enviar una manta a mi habitación?": "px-t-096-ex1",
    "¿Cuánto cuesta el baño para perro?": "px3-d-059-ex1",
    "Hagamos un rápido repaso de quince minutos del programa del jueves.": "px-p-157-ex1",
    "Nunca cocino la cena los sábados.": "px-b-072-ex1",
    "¿Puedo cambiarme a una habitación doble?": "px-t-097-ex1",
    "¿Admiten perros en el hotel?": "px3-d-060-ex1",
    "¿Puedes hacer una llamada rápida sobre los términos del contrato a medianoche?": "px-p-158-ex1",
    "¿Paseas al perro por la noche?": "px-b-073-ex1",
    "¿Hay una habitación con vistas disponible esta noche?": "px-t-098-ex1",
    "¿Se puede llevar el perro a la playa?": "px3-d-061-ex1",
    "Te llamaré sobre el nuevo proyecto a las 10 de la mañana.": "px-p-159-ex1",
    "¿Quedas con amigos los domingos?": "px-b-074-ex1",
    "¿Cuánto cuesta una habitación doble por noche?": "px-t-099-ex1",
    "Mi gato no come desde ayer.": "px3-d-062-ex1",
    "¿Cuál es el mejor momento para comunicarnos con usted sobre el horario del miércoles?": "px-p-160-ex1",
    "¿Envías mensajes de texto después de cenar?": "px-b-075-ex1",
    "¿La habitación doble es tranquila?": "px-t-100-ex1",
    "¿Tiene la vacuna al día?": "px3-d-063-ex1",
    "Estoy disponible la mayor parte del sábado por el presupuesto.": "px-p-161-ex1",
    "¿Lees libros antes de trabajar?": "px-b-076-ex1",
    "¿Hay una mininevera en la habitación?": "px-t-101-ex1",
    "¿Cuánto pesa su gata?": "px3-d-064-ex1",
    "Mi mañana del lunes está llena, pero la tarde está bien para la fecha de lanzamiento.": "px-p-162-ex1",
    "¿Te acuestas temprano todos los días?": "px-b-077-ex1",
    "¿Está cansado el Wi-Fi en la habitación?": "px-t-102-ex1",
    "Quiero comprar pienso para gatos.": "px3-d-065-ex1",
    "¿Podríamos reunirnos antes del mediodía para hablar del plan de contratación?": "px-p-163-ex1",
    "¿Desayunas los fines de semana?": "px-b-078-ex1",
    "¿Hay una estación de metro cercana al hotel?": "px-t-103-ex1",
    "¿Puedo dejar el perro con usted?": "px3-d-066-ex1",
    "¿Sería mejor para el plan de contratación un poco más tarde el miércoles?": "px-p-164-ex1",
    "¿Alguna vez revisas el correo electrónico los fines de semana?": "px-b-079-ex1",
    "¿Puedo guardar mi equipaje hasta las 7 de la mañana?": "px-t-104-ex1",
    "¿Qué hago si veo sangre en mi mascota?": "px3-d-067-ex1",
    "Confirmemos la hora de los términos del contrato antes del viernes.": "px-p-165-ex1",
    "¿Estás llamando a un taxi ahora mismo?": "px-b-080-ex1",
    "¿Podrías llamar un taxi para ir al supermercado?": "px-t-105-ex1",
    "Se me ha perdido el perro en el parque.": "px3-d-068-ex1",
    "Envíe la invitación para el nuevo proyecto cuando tenga un momento.": "px-p-166-ex1",
    "Estoy revisando mi correo electrónico ahora mismo.": "px-b-081-ex1",
    "¿Podrías reservarnos un recorrido por la ciudad en la recepción?": "px-t-106-ex1",
    "Me da igual té o café de las dos.": "px3-d-069-ex1",
    "He aceptado la invitación para la reunión sobre el horario.": "px-p-167-ex1",
    "Estoy dando un paseo en este momento.": "px-b-082-ex1",
    "¿Hay un servicio de transporte al banco?": "px-t-107-ex1",
    "¿Me pasas las fotos para el cumpleaños?": "px3-d-070-ex1",
    "Lo siento, no puedo asistir a la reunión sobre los términos del contrato el jueves.": "px-p-168-ex1",
    "Ella está cocinando la cena después de clase.": "px-b-083-ex1",
    "¿A qué hora sale el transbordador hacia la playa?": "px-t-108-ex1",
    "Te escribo por el piso.": "px3-d-071-ex1",
    "Lamentablemente no podré asistir a la reunión sobre el nuevo proyecto el sábado.": "px-p-169-ex1",
    "Está paseando al perro después del almuerzo.": "px-b-084-ex1",
    "Creo que el fregadero tiene una fuga.": "px-t-109-ex1",
    "Te reenvío el correo de ayer.": "px3-d-072-ex1",
    "Me encantaría unirme, pero viajo el viernes por el contrato.": "px-p-170-ex1",
    "Nos reuniremos con amigos después de cenar.": "px-b-085-ex1",
    "Lamento molestarte, pero el aire acondicionado no funciona.": "px-t-110-ex1",
    "¿Te ha llegado mi mensaje?": "px3-d-073-ex1",
    "¿Podría el diseñador asistir a la reunión sobre la fecha de lanzamiento en mi lugar?": "px-p-171-ex1",
    "Están enviando mensajes de texto los fines de semana.": "px-b-086-ex1",
    "¿Podría conseguir otra habitación porque la televisión no tiene señal?": "px-t-111-ex1",
    "Perdona la tardanza en responder.": "px3-d-074-ex1",
    "Me uniré a la reunión sobre el horario del centro comercial el martes.": "px-p-172-ex1",
    "Paseamos juntos al perro después del almuerzo.": "px-b-087-ex1",
    "Me gustaría extender mi estancia hasta el lunes.": "px-t-112-ex1",
    "Adjunto la factura en este correo.": "px3-d-075-ex1",
    "¿Deberíamos reunirnos en la cafetería de abajo o en línea para el plan de contratación?": "px-p-173-ex1",
    "No me encuentro con un amigo después de cenar.": "px-b-088-ex1",
    "¿Puedo agregar seis noches más?": "px-t-113-ex1",
    "¿Me confirmas el precio por escrito?": "px3-d-076-ex1",
    "En persona es mejor para los términos del contrato. ¿Podríamos reunirnos en el vestíbulo?": "px-p-174-ex1",
    "No sale a caminar después de clase.": "px-b-089-ex1",
    "¿Debo dejar la llave de la habitación en recepción?": "px-t-114-ex1",
    "Te aviso cuando esté libre de vuelta.": "px3-d-077-ex1",
    "En línea me funciona mejor para la charla sobre el nuevo proyecto.": "px-p-175-ex1",
    "Ella no prepara la cena después del almuerzo.": "px-b-090-ex1",
    "¿Podrías traer el adaptador a la habitación 302?": "px-t-115-ex1",
    "Quedamos a las ocho en el portal.": "px3-d-078-ex1",
    "Nos vemos a las 9:30 en la gran sala de conferencias para revisar la factura.": "px-p-176-ex1",
    "No paseamos al perro después de cenar.": "px-b-091-ex1",
    "¿La habitación da a la oficina?": "px-t-116-ex1",
    "Te lo mando por correo.": "px3-d-079-ex1",
    "¿Podemos hacerlo el domingo por la mañana para la fecha de lanzamiento?": "px-p-177-ex1",
    "No se encuentran con amigos los fines de semana.": "px-b-092-ex1",
    "¿Hay un depósito por el alquiler de una plancha?": "px-t-117-ex1",
    "No he visto tu llamada en el móvil.": "px3-d-080-ex1",
    "Agradezco que seas flexible en cuanto al tiempo del horario.": "px-p-178-ex1",
    "Me siento cansado hoy.": "px-b-093-ex1",
    "¿Puedo pedir prestado papel higiénico en el mostrador de conserjería?": "px-t-118-ex1",
    "¿Puedes revisar el grupo cuando puedas?": "px3-d-081-ex1",
    "Déjame saber cuál es el mejor momento para los términos del contrato.": "px-p-179-ex1",
    "Me siento ocupado ahora mismo.": "px-b-094-ex1",
    "¿El hotel dispone de secador de pelo para los huéspedes?": "px-t-119-ex1",
    "Avísame si necesitas cualquier cosa.": "px3-d-082-ex1",
    "Trabajaré según tu horario para el nuevo proyecto.": "px-p-180-ex1",
    "Me siento emocionado esta mañana.": "px-b-095-ex1",
    "¿Podrían guardar mi equipaje después del check-out hasta el mediodía?": "px-t-120-ex1",
    "He publicado un reel sobre el viaje.": "px3-d-083-ex1",
    "¿Podríamos mantener abierto el minuto 5:15 como respaldo para la fecha de lanzamiento?": "px-p-181-ex1",
    "Tengo sueño después del trabajo.": "px-b-096-ex1",
    "Me gustaría salir de la habitación 302 antes de las 9:30.": "px-t-121-ex1",
    "¿Me sigues en TikTok?": "px3-d-084-ex1",
    "¿Podrías compartir el archivo antes del viernes?": "px-p-182-ex1",
    "Me aburro después de clase.": "px-b-097-ex1",
    "¿Me podrían enviar un recibo a mi correo electrónico durante treinta minutos?": "px-t-122-ex1",
    "Te etiqueto en el reel.": "px3-d-085-ex1",
    "¿Podría firmar el formulario antes de la reunión?": "px-p-183-ex1",
    "Me siento afortunado estos días.": "px-b-098-ex1",
    "¿Podrías explicar el depósito por la almohada?": "px-t-123-ex1",
    "¿Puedes compartir la publicación con tus seguidores?": "px3-d-086-ex1",
    "¿Podría llamar al cliente al final del día?": "px-p-184-ex1",
    "Tengo sed porque tengo una gran prueba.": "px-b-099-ex1",
    "¿Puedo conseguir una mesa junto a la ventana?": "px-t-124-ex1",
    "¿Cuántos seguidores has ganado este mes?": "px3-d-087-ex1",
    "¿Podrías enviar el informe hoy?": "px-p-185-ex1",
    "Me siento tranquilo y curioso.": "px-b-100-ex1",
    "¿Qué hay dentro del bibimbap?": "px-t-125-ex1",
    "Me han bloqueado la cuenta sin motivo.": "px3-d-088-ex1",
    "¿Podría aprobar la solicitud lo antes posible?": "px-p-186-ex1",
    "Estoy relajado cuando tengo buenas noticias.": "px-b-101-ex1",
    "¿El salmón asado contiene azúcar?": "px-t-126-ex1",
    "¿Cómo se denuncia un comentario en la app?": "px3-d-089-ex1",
    "¿Podrías compartir el archivo mañana por la mañana?": "px-p-187-ex1",
    "Siento hambre cuando perdí el autobús.": "px-b-102-ex1",
    "¿El arroz frito es muy picante?": "px-t-127-ex1",
    "He subido una historia a mi perfil.": "px3-d-090-ex1",
    "Le agradecería que pudiera firmar el formulario antes del lunes.": "px-p-188-ex1",
    "Estoy nervioso después del almuerzo.": "px-b-103-ex1",
    "¿Me podrían dar una pizza de queso sin huevos?": "px-t-128-ex1",
    "¿Qué hashtags están de moda ahora?": "px3-d-091-ex1",
    "Le agradecería que pudiera llamar al cliente antes del mediodía.": "px-p-189-ex1",
    "Me hace sentir frío.": "px-b-104-ex1",
    "¿Podrías pedir panqueques con chile al lado?": "px-t-129-ex1",
    "El algoritmo no muestra mis vídeos.": "px3-d-092-ex1",
    "Le agradecería que pudiera enviar el informe esta semana.": "px-p-190-ex1",
    "Eso me suena bien.": "px-b-105-ex1",
    "¿Me podrían dar una guarnición extra de dumplings?": "px-t-130-ex1",
    "Te he mandado el enlace por privado.": "px3-d-093-ex1",
    "Le agradecería que aprobara la solicitud lo antes posible.": "px-p-191-ex1",
    "Te ves estresado hoy.": "px-b-106-ex1",
    "¿Qué recomiendas para desayunar?": "px-t-131-ex1",
    "¿Me etiquetas cuando lo subas?": "px3-d-094-ex1",
    "Le agradecería que pudiera compartir el archivo antes de fin de mes.": "px-p-192-ex1",
    "¿Te sientes listo ahora mismo?": "px-b-107-ex1",
    "¿Podría hacer bibimbap bien hecho?": "px-t-132-ex1",
    "Quiero colaborar con una marca en un reel.": "px3-d-095-ex1",
    "¿Le importaría enviar el informe antes del viernes?": "px-p-193-ex1",
    "¿Te sientes lleno hoy?": "px-b-108-ex1",
    "¿Puedo conseguir salmón asado con menos sal?": "px-t-133-ex1",
    "Me gustaría reunirme con el equipo para el presupuesto.": "px3-d-096-ex1",
    "¿Le importaría aprobar la solicitud antes de la reunión?": "px-p-194-ex1",
    "¿Te sientes tarde después del trabajo?": "px-b-109-ex1",
    "¿Está disponible el arroz frito hoy?": "px-t-134-ex1",
    "¿Me puede enviar el contrato antes del viernes?": "px3-d-097-ex1",
    "¿Te importaría compartir el archivo hoy?": "px-p-195-ex1",
    "¿Sientes curiosidad esta mañana?": "px-b-110-ex1",
    "¿Hay pizza de queso disponible por la mañana?": "px-t-135-ex1",
    "Te escribo para dar seguimiento a mi último correo.": "px3-d-098-ex1",
    "¿Te importaría actualizar el calendario lo antes posible?": "px-p-196-ex1",
    "¿Te sientes cansado estos días?": "px-b-111-ex1",
    "¿Hay panqueques disponibles para el almuerzo?": "px-t-136-ex1",
    "¿Estamos de acuerdo en el precio?": "px3-d-099-ex1",
    "Esperaba que pudieras firmar el formulario el viernes.": "px-p-197-ex1",
    "¿Te sientes ocupado los lunes?": "px-b-112-ex1",
    "¿Hay bolas de masa disponibles después de las 6 de la tarde?": "px-t-137-ex1",
    "Le propongo el martes por la mañana para la reunión.": "px3-d-100-ex1",
    "Esperaba que pudieras llamar al cliente antes de la reunión.": "px-p-198-ex1",
    "¿Te sientes emocionado esta noche?": "px-b-113-ex1",
    "¿Está disponible bibimbap los fines de semana?": "px-t-138-ex1",
    "¿Puedo contar con su respuesta para el lunes?": "px3-d-101-ex1",
    "Esperaba que pudieras enviar el informe esta semana.": "px-p-199-ex1",
    "¿Tienes sueño después de la escuela?": "px-b-114-ex1",
    "¿Qué tipo de americano helado tienes?": "px-t-139-ex1",
    "Necesitamos otra persona cuanto antes.": "px3-d-102-ex1",
    "Esperaba que pudieras aprobar la solicitud lo antes posible.": "px-p-200-ex1",
    "¿Te aburres antes de acostarte?": "px-b-115-ex1",
    "¿Puedo tomar un batido con un refrigerio?": "px-t-140-ex1",
    "¿Te importa si salgo antes de la próxima reunión?": "px3-d-103-ex1",
    "¿Es posible compartir el archivo antes del viernes?": "px-p-201-ex1",
    "¿Te sientes afortunado justo después del trabajo?": "px-b-116-ex1",
    "¿Me podría dar un chocolate caliente sin hielo?": "px-t-141-ex1",
    "Quedo a la espera de su respuesta.": "px3-d-104-ex1",
    "¿Es posible firmar el formulario antes de la reunión?": "px-p-202-ex1",
    "Hoy no tengo sed.": "px-b-117-ex1",
    "¿Puedo calentar un café con leche?": "px-t-142-ex1",
    "Te paso el borrador para que lo revises.": "px3-d-105-ex1",
    "¿Es posible llamar al cliente esta semana?": "px-p-203-ex1",
    "No me siento tranquilo ahora.": "px-b-118-ex1",
    "¿Me pueden dar un americano helado?": "px-t-143-ex1",
    "¿Cuándo te viene bien hacer una llamada?": "px3-d-106-ex1",
    "¿Es posible enviar el informe mañana?": "px-p-204-ex1",
    "No me siento relajado esta mañana.": "px-b-119-ex1",
    "¿Es un batido recargable?": "px-t-144-ex1",
    "Voy a adelantar el informe esta tarde.": "px3-d-107-ex1",
    "¿Crees que podrías aprobar la solicitud antes del viernes?": "px-p-205-ex1",
    "No tengo hambre después del almuerzo.": "px-b-120-ex1",
    "¿Podríamos pasarnos a otra mesa cerca del jardín?": "px-t-145-ex1",
    "¿Te encargas tú del cliente?": "px3-d-108-ex1",
    "¿Crees que podrías compartir el archivo antes del almuerzo?": "px-p-206-ex1",
    "No me siento nervioso en absoluto.": "px-b-121-ex1",
    "¿Podríamos conseguir tres menús, por favor?": "px-t-146-ex1",
    "Necesito que me mandes la factura hoy.": "px3-d-109-ex1",
    "¿Crees que podrías firmar el formulario hoy?": "px-p-207-ex1",
    "No tengo frío esta noche.": "px-b-122-ex1",
    "¿Tienes un menú infantil para la cena?": "px-t-147-ex1",
    "No me ha llegado el correo de confirmación del pedido.": "px3-d-110-ex1",
    "¿Crees que podrías llamar al cliente mañana por la mañana?": "px-p-208-ex1",
    "No me siento estresado después de la escuela.": "px-b-123-ex1",
    "¿Puedo pedir salmón asado para compartir?": "px-t-148-ex1",
    "¿Me mandas el enlace de la reunión?": "px3-d-111-ex1",
    "¿Podría asegurarse de enviar el informe antes del viernes?": "px-p-209-ex1",
    "Hoy hace sol.": "px-b-124-ex1",
    "¿La porción de arroz frito es lo suficientemente grande como para compartirla?": "px-t-149-ex1",
    "¿Hay una tienda de electrónica cerca?": "px3-d-112-ex1",
    "¿Podría asegurarse de aprobar la solicitud antes de la reunión?": "px-p-210-ex1",
    "Hace viento esta mañana.": "px-b-125-ex1",
    "¿Puedo acompañar la salsa con una pizza de queso?": "px-t-150-ex1",
    "¿Tienen esto en una talla más grande?": "px3-d-113-ex1",
    "¿Podrías asegurarte de compartir el archivo hoy?": "px-p-211-ex1",
    "Afuera está nevando.": "px-b-126-ex1",
    "¿Me podrían dar una caja de panqueques para llevar?": "px-t-151-ex1",
    "¿Me lo pueden probar en el escaparate?": "px3-d-114-ex1",
    "¿Podrías asegurarte de firmar el formulario lo antes posible?": "px-p-212-ex1",
    "Hace mucho frío ahora mismo.": "px-b-127-ex1",
    "¿Podría dividir la factura entre cinco?": "px-t-152-ex1",
    "Quiero devolver este jersey.": "px3-d-116-ex1",
    "Por favor llame al cliente antes del viernes.": "px-p-213-ex1",
    "Hay niebla en Busan.": "px-b-128-ex1",
    "¿El servicio está incluido en las empanadillas?": "px-t-153-ex1",
    "¿Me dan un justificante de la compra?": "px3-d-117-ex1",
    "Por favor envíe el informe antes de la reunión.": "px-p-214-ex1",
    "Hace sol este fin de semana.": "px-b-129-ex1",
    "¿Me podrían dar un recibo por el brunch?": "px-t-154-ex1",
    "¿Se puede pagar con móvil?": "px3-d-118-ex1",
    "Apruebe la solicitud hoy.": "px-p-215-ex1",
    "Hace viento todas las mañanas.": "px-b-130-ex1",
    "¿El bibimbap se hace por encargo?": "px-t-155-ex1",
    "¿A partir de cuánto es el envío?": "px3-d-119-ex1",
    "Comparta el archivo lo antes posible.": "px-p-216-ex1",
    "Estoy tan lista para mi hermano.": "px-b-131-ex1",
    "¿Cuál es la sopa del miércoles?": "px-t-156-ex1",
    "¿Lo tienen en negro?": "px3-d-120-ex1",
    "¿Podrías hacerme un favor y firmar el formulario?": "px-p-217-ex1",
    "Estoy lleno de la fiesta.": "px-b-132-ex1",
    "¿Tienes alguna oferta especial para el almuerzo?": "px-t-157-ex1",
    "¿Dónde está la sección de fruta?": "px3-d-121-ex1",
    "¿Le sería posible llamar al cliente?": "px-p-218-ex1",
    "Llego tarde al examen.": "px-b-133-ex1",
    "¿Me podría dar una cuchara para salmón asado?": "px-t-158-ex1",
    "¿Cuánto cuesta el tomate al kilo?": "px3-d-122-ex1",
    "¿Puedo pedirle que me envíe el informe?": "px-p-219-ex1",
    "Este teléfono tiene hambre.": "px-b-134-ex1",
    "¿Hay que esperar para dos personas?": "px-t-159-ex1",
    "¿Me prepara la tortilla para llevar?": "px3-d-123-ex1",
    "¿Existe alguna posibilidad de que pueda aprobar la solicitud por nosotros?": "px-p-220-ex1",
    "Esa chaqueta parece nerviosa.": "px-b-135-ex1",
    "¿Puedo cambiar mi pedido por arroz frito?": "px-t-160-ex1",
    "¿Pasa algo con el tiempo para mañana?": "px3-d-124-ex1",
    "Me vendría muy bien tu ayuda con el informe.": "px-p-221-ex1",
    "La silla está fría.": "px-b-136-ex1",
    "Lo siento, pedí una pizza de queso, no esta.": "px-t-161-ex1",
    "¿Hay aviso de tormenta para esta noche?": "px3-d-125-ex1",
    "¿Podrías ayudarme con la factura?": "px-p-222-ex1",
    "Mi mesa está estresada.": "px-b-137-ex1",
    "¿Podría conseguir panqueques un poco menos sosos?": "px-t-162-ex1",
    "Va a llover, ¿verdad que llevas paraguas?": "px3-d-126-ex1",
    "¿Podría indicarme la persona adecuada para el horario?": "px-p-223-ex1",
    "Hay un paraguas sobre el escritorio.": "px-b-138-ex1",
    "¿Las albóndigas saben muy frescas?": "px-t-163-ex1",
    "Hace demasiado frío para salir.": "px3-d-127-ex1",
    "¿Con quién debo hablar sobre los términos del contrato?": "px-p-224-ex1",
    "Esto está hecho de madera.": "px-b-139-ex1",
    "¿Podría probar un poco de bibimbap primero?": "px-t-164-ex1",
    "¿A qué hora amanece el domingo?": "px3-d-128-ex1",
    "¿Podría presentarme al proveedor sobre el plan de contratación?": "px-p-225-ex1",
    "Viene en negro.": "px-b-140-ex1",
    "¿El salmón asado está fresco hoy?": "px-t-165-ex1",
    "¿Cuánto va a durar la ola de calor?": "px3-d-129-ex1",
    "Estaré encantado de ayudarle con la hoja de presupuesto.": "px-p-226-ex1",
    "Es blanco y azul cielo.": "px-b-141-ex1",
    "¿Me podrían recomendar un chocolate caliente?": "px-t-166-ex1",
    "¿Se puede nadar con este viento?": "px3-d-130-ex1",
    "Déjame saber si quieres que comparta el archivo.": "px-p-227-ex1",
    "Esto es más barato que un paraguas.": "px-b-142-ex1",
    "¿Tienes un café con leche sin azúcar?": "px-t-167-ex1",
    "¿Hay tumbonas en la playa?": "px3-d-131-ex1",
    "Estaremos encantados de firmar el formulario si lo necesita.": "px-p-228-ex1",
    "Es más pequeño que un cargador.": "px-b-143-ex1",
    "¿Podría conseguir un americano helado con menos azúcar?": "px-t-168-ex1",
    "¿Dónde se alquila una sombrilla en la playa?": "px3-d-132-ex1",
    "Puedo encargarme del informe si estás ocupado.": "px-p-229-ex1",
    "Este reloj es más caro que esa billetera.": "px-b-144-ex1",
    "¿A qué hora cierra la cocina para merendar?": "px-t-169-ex1",
    "¿La marea sube esta tarde?": "px3-d-133-ex1",
    "¿Debo llamar al cliente o prefieres hacerlo tú?": "px-p-230-ex1",
    "La billetera es más grande que el teléfono.": "px-b-145-ex1",
    "¿Podemos limpiar la mesa antes del desayuno?": "px-t-170-ex1",
    "¿Hay socorrista hoy?": "px3-d-134-ex1",
    "¿Quieres que te envíe el informe?": "px-p-231-ex1",
    "Es pequeño para mi.": "px-b-146-ex1",
    "¿Aceptan reservas para cuatro personas?": "px-t-171-ex1",
    "Nos quedamos un día más.": "px3-d-135-ex1",
    "Seguí adelante y preparé la factura como borrador.": "px-p-232-ex1",
    "Es demasiado curioso para mí.": "px-b-147-ex1",
    "¿Puedo reservar una mesa para seis a las 10 de la mañana?": "px-t-172-ex1",
    "¿Puedo cambiar la reserva para el viernes?": "px3-d-136-ex1",
    "Seguí adelante y preparé la hoja de presupuesto; avíseme si desea realizar cambios.": "px-p-233-ex1",
    "¿Tienes este en verde oliva?": "px-b-148-ex1",
    "¿Está bien traer arroz frito?": "px-t-173-ex1",
    "¿Me cobran algo si cambio la fecha?": "px3-d-137-ex1",
    "Antes de aprobar la solicitud, ¿podría confirmar el plan de contratación?": "px-p-234-ex1",
    "¿Tienes esto en grande?": "px-b-149-ex1",
    "¿Podríamos sentarnos afuera si hace sol?": "px-t-174-ex1",
    "¿Cuánto cuesta la entrada para niños?": "px3-d-138-ex1",
    "¿Podría prestarme unos minutos de su tiempo sobre el nuevo proyecto?": "px-p-235-ex1",
    "¿Tienes uno de un tamaño más pequeño?": "px-b-150-ex1",
    "Me gustaría reservar un crucero al atardecer para cinco personas.": "px-t-175-ex1",
    "¿Dónde se compra la entrada?": "px3-d-140-ex1",
    "¿Tienes un minuto para hablar sobre el horario?": "px-p-236-ex1",
    "Me gustaría el de crema.": "px-b-151-ex1",
    "¿Cuánto cuesta una excursión de un día para dos personas?": "px-t-176-ex1",
    "¿Se puede pagar en efectivo en el museo?": "px3-d-141-ex1",
    "Cuando tengas un momento, ¿podrías mirar el informe?": "px-p-237-ex1",
    "Estoy buscando un cuaderno rosa suave.": "px-b-152-ex1",
    "¿Un tour gastronómico incluye la cena?": "px-t-177-ex1",
    "¿Hay que reservar la clase?": "px3-d-142-ex1",
    "No hay prisa, pero ¿podrías comprobar la factura cuando tengas la oportunidad?": "px-p-238-ex1",
    "¿Qué teléfono es más ligero?": "px-b-153-ex1",
    "¿A qué hora comienza un city tour?": "px-t-178-ex1",
    "¿Puedo anular la reserva sin coste?": "px3-d-143-ex1",
    "Cuando tengas tiempo, ¿podríamos discutir los términos del contrato?": "px-p-239-ex1",
    "¿De quién es esta chaqueta?": "px-b-154-ex1",
    "¿Dónde se encuentra un crucero al atardecer?": "px-t-179-ex1",
    "¿Me manda la confirmación por SMS?": "px3-d-144-ex1",
    "No es urgente, pero sería útil compartir el archivo pronto.": "px-p-240-ex1",
    "Este es el bolso de mi hermana.": "px-b-155-ex1",
    "¿Hay una excursión de un día disponible mañana?": "px-t-180-ex1",
    "¿El precio incluye el desayuno?": "px3-d-145-ex1",
    "Esto es un poco urgente. ¿Podrías firmar el formulario hoy?": "px-p-241-ex1",
    "Esta silla es para mi prima.": "px-b-156-ex1",
    "¿Hay un recorrido gastronómico disponible este fin de semana?": "px-t-181-ex1",
    "¿Me puede hacer la factura con mi NIF?": "px3-d-146-ex1",
    "Perdón por la poca antelación, pero ¿podrías llamar al cliente?": "px-p-242-ex1",
    "La mesa está sobre el mostrador.": "px-b-157-ex1",
    "¿Está disponible un recorrido por la ciudad por la mañana?": "px-t-182-ex1",
    "¿Puedo pagar la mitad ahora?": "px3-d-147-ex1",
    "Sé que es un aviso tarde, pero ¿podrías ayudar con la hoja de presupuesto?": "px-p-243-ex1",
    "¿Dónde está mi billetera?": "px-b-158-ex1",
    "¿Hay un crucero al atardecer disponible el viernes?": "px-t-183-ex1",
    "¿Tiene cambio de veinte euros?": "px3-d-148-ex1",
    "¿Podrías aprobar el informe para que podamos seguir adelante?": "px-p-244-ex1",
    "No encuentro mi pasaporte.": "px-b-159-ex1",
    "Me gustaría visitar la torre hoy.": "px-t-184-ex1",
    "Perdón, se me ha caído la tarjeta.": "px3-d-149-ex1",
    "Por favor firme la factura cuando tenga un momento.": "px-p-245-ex1",
    "¿Has visto mi cargador?": "px-b-160-ex1",
    "Me gustaría visitar la catedral mañana.": "px-t-185-ex1",
    "¿Me deja probar los auriculares antes?": "px3-d-150-ex1",
    "¿Podrías comprobar si hay algún error en la hoja de presupuesto antes de enviarla?": "px-p-246-ex1",
    "Dejo mis gafas en la pared.": "px-b-161-ex1",
    "Me gustaría visitar la estatua esta tarde.": "px-t-186-ex1",
    "¿Qué me recomienda para un dolor de cabeza?": "px3-d-151-ex1",
    "¿Podrías volver a verificar los números en el informe?": "px-p-247-ex1",
    "Dejé mis auriculares sobre el escritorio.": "px-b-162-ex1",
    "Me gustaría visitar la puerta antes del almuerzo.": "px-t-187-ex1",
    "¿Esto es sin gluten?": "px3-d-152-ex1",
    "¿Le importaría echar un vistazo a la factura desde su punto de vista?": "px-p-248-ex1",
    "Estoy esperando a mi mejor amigo afuera.": "px-b-163-ex1",
    "Me gustaría visitar la torre el domingo.": "px-t-188-ex1",
    "¿Lleva frutos secos este plato?": "px3-d-153-ex1",
    "¿Podrías comunicarte conmigo sobre el nuevo proyecto antes del martes?": "px-p-249-ex1",
    "Estoy buscando mi billetera.": "px-b-164-ex1",
    "¿Cuánto cuesta la entrada a la catedral?": "px-t-189-ex1",
    "¿Me lo puede hacer sin sal?": "px3-d-154-ex1",
    "Por favor, contáctame cuando puedas sobre el horario.": "px-p-250-ex1",
    "Estoy preocupado por mi pasaporte.": "px-b-165-ex1",
    "¿A qué hora cierra la estatua?": "px-t-190-ex1",
    "¿Hay una mesa para dos?": "px3-d-155-ex1",
    "¿Podrías confirmar que estás de acuerdo con los términos del contrato?": "px-p-251-ex1",
    "Estoy contento con mi cargador.": "px-b-166-ex1",
    "¿La puerta está abierta el martes?": "px-t-191-ex1",
    "¿Tienen alguna opción vegetariana en el menú?": "px3-d-156-ex1",
    "Responda con un simple sí o no sobre el nuevo proyecto.": "px-p-252-ex1",
    "Estoy cansado del bibimbap.": "px-b-167-ex1",
    "¿Necesito una entrada para la torre?": "px-t-192-ex1",
    "¿Me trae la cuenta, por favor?": "px3-d-157-ex1",
    "¿Podría informarle al director del proyecto sobre el presupuesto?": "px-p-253-ex1",
    "Estoy emocionado por la reunión.": "px-b-168-ex1",
    "¿Hay visita guiada a la catedral?": "px-t-193-ex1",
    "¿Nos puede traer más pan?": "px3-d-158-ex1",
    "Dejaré el horario en tus manos.": "px-p-254-ex1",
    "Estoy nervioso por la boda.": "px-b-169-ex1",
    "¿Podrías tomarnos una foto frente a la estatua?": "px-t-194-ex1",
    "¿Cómo se paga aquí, en la caja?": "px3-d-159-ex1",
    "Dejaré que usted decida los términos del contrato.": "px-p-255-ex1",
    "¿Estás listo para la entrevista?": "px-b-170-ex1",
    "¿Cuánto tiempo se tarda en ver la puerta?": "px-t-195-ex1",
    "¿Esto lleva huevo en la receta?": "px3-d-160-ex1",
    "¿Podrías encargarte de la hoja del presupuesto mientras estoy fuera?": "px-p-256-ex1",
    "¿Cómo estuvo el juego?": "px-b-171-ex1",
    "¿Vale la pena visitar la torre?": "px-t-196-ex1",
    "Me gustaría reservar una mesa para dos.": "px3-d-161-ex1",
    "¿Estarías bien para cubrirme en el nuevo proyecto el domingo?": "px-p-257-ex1",
    "¿Cómo estuvo el salmón a la parrilla?": "px-b-172-ex1",
    "¿Cuál es la mejor época para visitar la catedral?": "px-t-197-ex1",
    "¿Puedo pagar mi parte por separado?": "px3-d-162-ex1",
    "Lamento la confusión sobre el horario.": "px-p-258-ex1",
    "¿Cómo estuvo tu desayuno?": "px-b-173-ex1",
    "¿Está la estatua a poca distancia?": "px-t-198-ex1",
    "Necesito cambiar el SIM.": "px3-d-163-ex1",
    "Mis disculpas por la confusión con el informe.": "px-p-259-ex1",
    "¿Qué te pareció la presentación?": "px-b-174-ex1",
    "¿Qué taxi va al palacio?": "px-t-199-ex1",
    "¿Cuánto cuesta el plan de datos al mes?": "px3-d-164-ex1",
    "Pido disculpas por el retraso con la factura.": "px-p-260-ex1",
    "¿Qué te pareció el arroz frito?": "px-b-175-ex1",
    "Deberías visitar el casco antiguo por la mañana.": "px-t-200-ex1",
    "He perdido el cargador y necesito ayuda.": "px3-d-165-ex1",
    "Lamento que me haya tomado tanto tiempo comunicarme con usted sobre los términos del contrato.": "px-p-261-ex1",
    "¿Disfrutaste la reunión?": "px-b-176-ex1",
    "Debes visitar el mercado principal al atardecer.": "px-t-201-ex1",
    "¿Puedo ver el contrato por la pantalla?": "px3-d-166-ex1",
    "Lamento escuchar acerca de un error de facturación.": "px-p-262-ex1",
    "¿Dónde compraste una computadora portátil nueva?": "px-b-177-ex1",
    "Deberías visitar el jardín botánico en un día laborable.": "px-t-202-ex1",
    "¿Tienen un hueco esta tarde?": "px3-d-167-ex1",
    "Lamento los problemas que esto causó con la hoja de presupuesto.": "px-p-263-ex1",
    "¿Cuánto costaba una plaza de aparcamiento?": "px-b-178-ex1",
    "Deberías visitar el mercado nocturno antes del almuerzo.": "px-t-203-ex1",
    "¿Me avisa cuando esté listo?": "px3-d-168-ex1",
    "Gracias por su comprensión sobre un conflicto de programación.": "px-p-264-ex1",
    "Realmente amo leer libros.": "px-b-179-ex1",
    "Deberías visitar el río durante el festival.": "px-t-204-ex1",
    "¿Cuánto tiempo hay que esperar para la cita?": "px3-d-169-ex1",
    "Lamentamos mucho las molestias ocasionadas con el informe.": "px-p-265-ex1",
    "Me encanta tocar la guitarra.": "px-b-180-ex1",
    "Me encantaría ver el casco antiguo el domingo.": "px-t-205-ex1",
    "¿Dónde dejo la mochila mientras espero?": "px3-d-170-ex1",
    "Asumo toda la responsabilidad por un pequeño retraso.": "px-p-266-ex1",
    "Disfruto desayunando.": "px-b-181-ex1",
    "Me encantaría ver el mercado principal antes de irnos.": "px-t-206-ex1",
    "¿Me lo puede confirmar el manager?": "px3-d-171-ex1",
    "Me aseguraré de que esto no vuelva a suceder con la factura.": "px-p-267-ex1",
    "No me importa llamar a un taxi.": "px-b-182-ex1",
    "Me encantaría ver el jardín botánico por la noche.": "px-t-207-ex1",
    "Ya he terminado el formulario.": "px3-d-172-ex1",
    "Déjame corregir un error de facturación de inmediato.": "px-p-268-ex1",
    "No soporto revisar mi correo electrónico.": "px-b-183-ex1",
    "Me encantaría ver el mercado nocturno mañana.": "px-t-208-ex1",
    "¿Me falta algún documento por entregar?": "px3-d-173-ex1",
    "Ya comencé a trabajar en un conflicto de programación.": "px-p-269-ex1",
    "Odio salir a caminar.": "px-b-184-ex1",
    "¿Has estado en el río antes?": "px-t-209-ex1",
    "¿Se puede hacer el trámite por internet?": "px3-d-174-ex1",
    "Así es como planeo solucionar un pequeño retraso.": "px-p-270-ex1",
    "Me gusta cocinar la cena.": "px-b-185-ex1",
    "¿Está abierto al público el casco antiguo?": "px-t-210-ex1",
    "¿Qué pasa si llego tarde?": "px3-d-175-ex1",
    "¿Podríamos hablar de un error de facturación para poder solucionarlo?": "px-p-271-ex1",
    "Realmente no me gusta pasear al perro.": "px-b-186-ex1",
    "¿Por qué es famoso el mercado principal?": "px-t-211-ex1",
    "¿Puedo traer el certificado mañana?": "px3-d-176-ex1",
    "Creo que ha habido un conflicto de programación con la presentación.": "px-p-272-ex1",
    "Soy bueno reuniéndome con amigos.": "px-b-187-ex1",
    "¿El jardín botánico es bueno para la fotografía?": "px-t-212-ex1",
    "¿Me lo puede poner por escrito, por favor?": "px3-d-177-ex1",
    "Me gustaría señalar un pequeño retraso con respecto al contrato.": "px-p-273-ex1",
    "Soy excelente enviando mensajes de texto.": "px-b-188-ex1",
    "¿Podrías tomarnos una foto a mi hermana y a mí?": "px-t-213-ex1",
    "¿Hay algún coste si lo anulo ahora?": "px3-d-178-ex1",
    "Estoy un poco preocupado por el nuevo proyecto.": "px-p-274-ex1",
    "No soy bueno leyendo libros.": "px-b-189-ex1",
    "¿Podrías tomarnos una foto frente a la puerta?": "px-t-214-ex1",
    "¿Me puede dar una tarjeta suya?": "px3-d-179-ex1",
    "¿Podrías explicar qué pasó con la hoja de presupuesto?": "px-p-275-ex1",
    "Soy terrible tocando la guitarra.": "px-b-190-ex1",
    "¿Tienes un mapa del mercado nocturno?": "px-t-215-ex1",
    "Necesito un recibo para acreditar el pago.": "px3-d-180-ex1",
    "No creo que el informe incluya los últimos cambios.": "px-p-276-ex1",
    "¿Hay un intérprete disponible?": "svx-lost-067",
    "No hablo muy bien español.": "svx-lost-068",
    "¿Puede hablar más despacio?": "svx-lost-069",
    "Quiero que conste en la denuncia.": "svx-lost-070",
    "Este es mi número de teléfono.": "svx-lost-071",
    "Este es el número de mi hotel.": "svx-lost-072",
    "Pueden llamarme a mi hotel.": "svx-lost-073",
    "El hotel es el Mirasol, en la calle Mayor.": "svx-lost-074",
    "Estoy de vacaciones en España.": "svx-lost-075",
    "Salgo para mi país el viernes.": "svx-lost-076",
    "¿Puedo salir del país con esta denuncia?": "svx-lost-077",
    "¿Me dan un documento provisional?": "svx-lost-078",
    "¿Es válido este documento para volar?": "svx-lost-079",
    "¿Dónde está el consulado de mi país?": "svx-lost-080",
    "Necesito un duplicado del pasaporte.": "svx-lost-081",
    "¿Cuál es el teléfono del consulado?": "svx-lost-082",
    "¿Abre el consulado por la tarde?": "svx-lost-083",
    "Quiero pedir una cita en el consulado.": "svx-lost-084",
    "He perdido la tarjeta bancaria.": "svx-lost-085",
    "Tengo que bloquear la tarjeta.": "svx-lost-086",
    "¿Pueden darme un papel para el banco?": "svx-lost-087",
    "Necesito el número de expediente.": "svx-lost-088",
    "¿Dónde está el juzgado más cercano?": "svx-lost-089",
    "¿Hay una oficina de atención al turista?": "svx-lost-090",
    "¿Dónde puedo presentar la reclamación?": "svx-lost-091",
    "Quiero que me devuelvan el dinero.": "svx-lost-092",
    "Alguien ha usado mi tarjeta.": "svx-lost-093",
    "Me lo devolvieron en la comisaría.": "svx-lost-094",
    "¿Me puede dar el resguardo?": "svx-lost-095",
    "Muchas gracias por su ayuda.": "svx-lost-096",
    "¿Puedo tener el número de la unidad policial?": "svx-lost-097",
    "¿Hay una parada de taxi aquí?": "svx-lost-098",
    "¿Está lejos la comisaría?": "svx-lost-099",
    "Quiero que me acompañen al hotel.": "svx-lost-100",
    "¿El wifi está incluido?": "svx-rent-006",
    "¿Cuánto es la fianza?": "svx-rent-007",
    "¿Cuándo se devuelve la fianza?": "svx-rent-008",
    "¿Hay un depósito de garantía?": "svx-rent-009",
    "¿Cuánto pide el propietario como señal?": "svx-rent-010",
    "¿Hay contrato de arrendamiento?": "svx-rent-011",
    "¿Podemos firmar el contrato mañana?": "svx-rent-012",
    "Quiero leer el contrato antes de firmar.": "svx-rent-013",
    "¿Hay una cláusula de permanencia?": "svx-rent-014",
    "¿Cuál es el plazo mínimo de alquiler?": "svx-rent-015",
    "¿Se puede renovar por otro año?": "svx-rent-016",
    "¿Cuántos meses de aviso hay que dar?": "svx-rent-017",
    "¿Cómo es la zona en invierno?": "svx-rent-018",
    "¿Cómo es la zona en verano?": "svx-rent-019",
    "¿Hay mucho ruido por la noche?": "svx-rent-020",
    "¿Está amueblado el piso?": "svx-rent-021",
    "¿Viene con cocina equipada?": "svx-rent-022",
    "¿Tiene lavadora el piso?": "svx-rent-023",
    "¿Funciona la calefacción?": "svx-rent-024",
    "¿Hay aire acondicionado?": "svx-rent-025",
    "¿Hay agua caliente todo el día?": "svx-rent-026",
    "¿Tiene wifi incluido?": "svx-rent-027",
    "¿Qué velocidad tiene la fibra?": "svx-rent-028",
    "¿Se puede fumar en el piso?": "svx-rent-029",
    "¿Se admiten mascotas?": "svx-rent-030",
    "¿Cuántas habitaciones tiene el piso?": "svx-rent-031",
    "¿El baño es compartido?": "svx-rent-032",
    "¿Vive alguien más en el piso?": "svx-rent-033",
    "¿Los vecinos son tranquilos?": "svx-rent-034",
    "¿Hay ascensor en el edificio?": "svx-rent-035",
    "¿En qué piso está el apartamento?": "svx-rent-036",
    "¿Tiene balcón o terraza?": "svx-rent-037",
    "¿Da el piso a la calle o al patio?": "svx-rent-038",
    "¿Hay mucha luz natural?": "svx-rent-039",
    "¿Cuánto se tarda en llegar al centro?": "svx-rent-040",
    "¿Hay un supermercado cerca?": "svx-rent-041",
    "¿Hay una parada de metro cerca?": "svx-rent-042",
    "¿Hay parada de autobús en la esquina?": "svx-rent-043",
    "¿Hay zona azul para aparcar?": "svx-rent-044",
    "¿Cuánto se tarda andando a la playa?": "svx-rent-045",
    "¿Hay un hospital cerca?": "svx-rent-046",
    "¿Hay farmacia abierta por la noche?": "svx-rent-047",
    "¿Cuál es el horario de visita?": "svx-rent-048",
    "Quiero ver el piso esta tarde.": "svx-rent-049",
    "¿Podemos verlo mañana por la mañana?": "svx-rent-050",
    "¿Hay más pisos disponibles?": "svx-rent-051",
    "¿Cuántos pisos hay libres en este edificio?": "svx-rent-052",
    "¿Quién es el propietario?": "svx-rent-053",
    "¿Quién es el administrador?": "svx-rent-054",
    "¿Con quién hablo del contrato?": "svx-rent-055",
    "Necesito una factura del alquiler.": "svx-rent-056",
    "Quiero el recibo de pago.": "svx-rent-057",
    "¿Puedo pagar la renta por transferencia?": "svx-rent-058",
    "¿Cuál es el número de cuenta para pagar?": "svx-rent-059",
    "¿Cómo se paga la fianza?": "svx-rent-060",
    "¿Se puede pagar por meses?": "svx-rent-061",
    "¿Cuándo es el día de pago?": "svx-rent-062",
    "¿Hay una multa por pago tardío?": "svx-rent-063",
    "Las llaves no abren la puerta.": "svx-rent-064",
    "La puerta de entrada está estropeada.": "svx-rent-065",
    "No funciona la calefacción del dormitorio.": "svx-rent-066",
    "El grifo gotea sin parar.": "svx-rent-067",
    "El baño tiene un problema de humedad.": "svx-rent-068",
    "En la ducha sale agua fría.": "svx-rent-069",
    "La caldera hace un ruido raro.": "svx-rent-070",
    "El enchufe de la cocina no funciona.": "svx-rent-071",
    "Hay una fuga de agua en el techo.": "svx-rent-072",
    "El cuarto de baño está atascado.": "svx-rent-073",
    "La luz del pasillo está fundida.": "svx-rent-074",
    "Se ha ido la luz en todo el piso.": "svx-rent-075",
    "¿Dónde está el cuadro de luces?": "svx-rent-076",
    "¿Dónde está la llave del gas?": "svx-rent-077",
    "¿Dónde está la válvula de paso del agua?": "svx-rent-078",
    "¿A quién llamo si hay una avería?": "svx-rent-079",
    "¿Cuál es el número de contacto del casero?": "svx-rent-080",
    "Necesito hablar con el propietario.": "svx-rent-081",
    "Quiero resolver el problema hoy.": "svx-rent-082",
    "¿Puede mandar un técnico mañana?": "svx-rent-083",
    "El técnico debe venir a revisar el piso.": "svx-rent-084",
    "¿Hay que pagar la reparación?": "svx-rent-085",
    "¿Quién paga los gastos de reparación?": "svx-rent-086",
    "La reparación corre por cuenta del dueño.": "svx-rent-087",
    "Quiero dejar el piso el mes que viene.": "svx-rent-088",
    "Quiero rescindir el contrato antes del plazo.": "svx-rent-089",
    "¿Hay que dar un mes de preaviso?": "svx-rent-090",
    "¿Cuándo devuelven la fianza?": "svx-rent-091",
    "Necesito el justificante de estar al día con la renta.": "svx-rent-092",
    "¿Me puede firmar el certificado de residencia?": "svx-rent-093",
    "Necesito la autorización del propietario para empadronarme.": "svx-rent-094",
    "¿Dónde se tramita el empadronamiento?": "svx-rent-095",
    "¿Cuánto tarda el empadronamiento?": "svx-rent-096",
    "¿Qué documentos piden para empadronarse?": "svx-rent-097",
    "Necesito un contrato de alquiler para el visado.": "svx-rent-098",
    "¿Se puede registrar el contrato en Hacienda?": "svx-rent-099",
    "Gracias, el piso nos encanta.": "svx-rent-100",
    "¿Hay una discoteca cerca?": "svx-night-006",
    "¿Hay sesión de tarde?": "svx-night-007",
    "¿Hay consumición mínima?": "svx-night-009",
    "¿Hay barra libre?": "svx-night-010",
    "¿Cuánto cuesta una copa?": "svx-night-011",
    "¿Cuánto cuesta una caña?": "svx-night-012",
    "Un gin tonic, por favor.": "svx-night-013",
    "Una copa de vino tinto, por favor.": "svx-night-014",
    "Un cubata de ron con cola, por favor.": "svx-night-015",
    "¿Qué cerveza tienen de barril?": "svx-night-016",
    "¿Tienen tapas aquí?": "svx-night-017",
    "¿Nos ponen algo para picar?": "svx-night-018",
    "¿Puedo pedir una ronda para todos?": "svx-night-019",
    "¿Me trae un vaso de agua, por favor?": "svx-night-020",
    "¿Tienen aperitivos sin gluten?": "svx-night-021",
    "¿Tienen opciones veganas?": "svx-night-022",
    "¿Qué cóctel me recomienda?": "svx-night-023",
    "¿Qué lleva este cóctel?": "svx-night-024",
    "¿Lo puede hacer sin alcohol?": "svx-night-025",
    "¿Lo puede hacer más suave?": "svx-night-026",
    "¿Tiene hielo?": "svx-night-027",
    "Quiero algo sin azúcar.": "svx-night-028",
    "¿Hay un sitio junto a la ventana?": "svx-night-029",
    "¿Podemos sentarnos en la terraza?": "svx-night-030",
    "¿Está libre esta mesa?": "svx-night-031",
    "¿Se puede fumar en la terraza?": "svx-night-032",
    "¿Me indica dónde está el baño?": "svx-night-033",
    "¿El baño es para clientes?": "svx-night-034",
    "¿Cuánto es la cuenta?": "svx-night-035",
    "¿Podemos pagar cada uno lo suyo?": "svx-night-036",
    "¿Tienen datáfono?": "svx-night-037",
    "¿Se puede pagar con el móvil?": "svx-night-038",
    "¿Me da un recibo, por favor?": "svx-night-039",
    "¿Es la propina aparte?": "svx-night-040",
    "¿En la barra o en la mesa?": "svx-night-042",
    "¿Tienen música en directo?": "svx-night-043",
    "¿Qué tipo de música ponen?": "svx-night-044",
    "¿A qué hora empieza el concierto?": "svx-night-045",
    "¿Hay entrada para el concierto?": "svx-night-046",
    "¿Hay que pagar entrada para escuchar música?": "svx-night-047",
    "¿Puedo reservar una mesa para seis?": "svx-night-048",
    "¿Cuánto tarda la reserva?": "svx-night-049",
    "¿Hay mesa para cuatro a las once?": "svx-night-050",
    "¿Hay que esperar mucho?": "svx-night-051",
    "¿Puedo apuntarme a la lista?": "svx-night-052",
    "¿Hay una zona para bailar?": "svx-night-053",
    "¿Hay que pedir algo al entrar?": "svx-night-054",
    "Esta ronda va por mí.": "svx-night-055",
    "¡Salud!": "svx-night-056",
    "¡Por los viejos tiempos!": "svx-night-057",
    "¡Que cumplas muchos más!": "svx-night-058",
    "¡Vamos a brindar!": "svx-night-059",
    "¿Cerramos con una última ronda?": "svx-night-060",
    "¿Nos tomamos otra?": "svx-night-061",
    "¿Quién se apunta?": "svx-night-062",
    "¿Vamos a otro sitio?": "svx-night-063",
    "¿Conoces un lugar más tranquilo?": "svx-night-064",
    "¿Dónde se junta la gente de noche?": "svx-night-065",
    "¿Es una zona segura para volver de noche?": "svx-night-066",
    "¿Hay un taxi cerca?": "svx-night-067",
    "¿Puede llamar un taxi, por favor?": "svx-night-068",
    "¿Hay una parada de metro abierta?": "svx-night-069",
    "¿A qué hora pasa el último metro?": "svx-night-070",
    "¿Dónde dejo el abrigo?": "svx-night-071",
    "¿Hay guardarropa?": "svx-night-072",
    "¿Cuánto cobran por el guardarropa?": "svx-night-073",
    "¿Me acompañan a la puerta?": "svx-night-074",
    "¿Está lejos el hotel?": "svx-night-075",
    "¿Volvemos a pie al hotel?": "svx-night-076",
    "¿Es seguro volver andando?": "svx-night-077",
    "¿Quién conduce esta noche?": "svx-night-078",
    "¿Me tomas una foto, por favor?": "svx-night-079",
    "¿Nos hacemos una foto juntos?": "svx-night-080",
    "¿Tienes cuenta de Instagram?": "svx-night-081",
    "¿Seguimos en contacto?": "svx-night-082",
    "¿Me das tu número?": "svx-night-083",
    "¿Quedamos mañana?": "svx-night-084",
    "¿Quedamos para cenar?": "svx-night-085",
    "¿Te apetece tomar algo mañana?": "svx-night-086",
    "¿A qué hora te viene bien?": "svx-night-087",
    "¿Dónde nos vemos?": "svx-night-088",
    "¿Te espero en la puerta?": "svx-night-089",
    "¿Llegas en metro?": "svx-night-090",
    "¿Quién te trae?": "svx-night-091",
    "¿Te vas ya?": "svx-night-092",
    "¿Te acompaño hasta la parada?": "svx-night-093",
    "¡Cuídate!": "svx-night-094",
    "¡Que te vaya bien!": "svx-night-095",
    "¡Hasta la próxima!": "svx-night-096",
    "¡Un placer conocerte!": "svx-night-097",
    "¡Qué noche tan buena!": "svx-night-098",
    "¿Repetimos el sábado?": "svx-night-099",
    "¡Mañana me cuentas!": "svx-night-100",
    "¿Cuánto tarda en llegar a Corea?": "svx-post-006",
    "¿Cuánto tarda el envío internacional?": "svx-post-007",
    "¿Se puede enviar por avión?": "svx-post-008",
    "¿Hay opción urgente?": "svx-post-009",
    "Quiero enviarlo con seguimiento.": "svx-post-010",
    "¿Tiene seguimiento este envío?": "svx-post-011",
    "¿Me da el número de seguimiento?": "svx-post-012",
    "¿Cuánto pesa el paquete?": "svx-post-013",
    "¿Puede pesarlo aquí?": "svx-post-014",
    "¿Cuánto cuesta por kilo?": "svx-post-015",
    "El paquete pesa tres kilos.": "svx-post-016",
    "¿Hay que rellenar un formulario?": "svx-post-017",
    "¿Puede ayudarme con la declaración de aduanas?": "svx-post-018",
    "Hay que declarar el contenido.": "svx-post-019",
    "Son libros y ropa.": "svx-post-020",
    "No es ninguna mercancía peligrosa.": "svx-post-021",
    "¿Qué hay que poner en la declaración?": "svx-post-022",
    "¿Cuánto es el valor declarado?": "svx-post-023",
    "¿Cuál es el código postal?": "svx-post-024",
    "¿Me lo envía a esta dirección?": "svx-post-025",
    "Quiero enviar una carta certificada.": "svx-post-026",
    "¿Cuánto cuesta la carta certificada?": "svx-post-027",
    "Quiero enviar una postal a mi país.": "svx-post-028",
    "¿Tienen sellos?": "svx-post-029",
    "Quiero dos sellos para postales.": "svx-post-030",
    "¿Cuánto cuesta el sello?": "svx-post-031",
    "¿Dónde dejo la carta?": "svx-post-032",
    "¿Hay un buzón por aquí?": "svx-post-033",
    "¿Cuándo recogen el correo del buzón?": "svx-post-034",
    "¿Puedo enviar un paquete desde la tienda de al lado?": "svx-post-035",
    "¿Hay un servicio de mensajería cerca?": "svx-post-036",
    "Tengo que recoger un paquete.": "svx-post-037",
    "¿Dónde está la ventanilla de recogida?": "svx-post-038",
    "¿Me puede dar el paquete, por favor?": "svx-post-039",
    "Este es mi aviso de llegada.": "svx-post-040",
    "Aquí está mi código QR.": "svx-post-041",
    "¿Necesito el carné de identidad?": "svx-post-042",
    "¿Puede firmar aquí?": "svx-post-043",
    "¿Es preciso firmar?": "svx-post-044",
    "Quiero pagar contra reembolso.": "svx-post-045",
    "¿Se puede pagar al recibir?": "svx-post-046",
    "¿Puedo pagar con tarjeta aquí?": "svx-post-047",
    "¿Puedo pagar con el móvil?": "svx-post-048",
    "Quiero hacer un envío express.": "svx-post-049",
    "¿Cuánto cuesta el envío express?": "svx-post-050",
    "¿Hasta qué hora se envía hoy?": "svx-post-051",
    "¿Llega mañana?": "svx-post-052",
    "¿Se puede recoger en tienda?": "svx-post-053",
    "El paquete no ha llegado.": "svx-post-054",
    "Mi paquete está en camino.": "svx-post-055",
    "¿Dónde está mi paquete?": "svx-post-056",
    "El seguimiento no funciona.": "svx-post-057",
    "Quiero reclamar un paquete perdido.": "svx-post-058",
    "¿Cómo reclamo un envío perdido?": "svx-post-059",
    "Necesito hablar con un responsable.": "svx-post-060",
    "¿Hay una sección de reclamaciones?": "svx-post-061",
    "Quiero reclamar por escrito.": "svx-post-062",
    "¿Cuánto tarda la reclamación?": "svx-post-063",
    "El cartero no ha pasado por casa.": "svx-post-064",
    "El cartero dejó un aviso.": "svx-post-065",
    "El aviso dice que pase a recogerlo.": "svx-post-066",
    "¿Pueden volver a entregarlo?": "svx-post-067",
    "¿Puedo cambiar la dirección de entrega?": "svx-post-068",
    "¿Se lo puedo dejar a mi vecino?": "svx-post-069",
    "¿Dónde dejo mi firma?": "svx-post-070",
    "El buzón está lleno.": "svx-post-071",
    "El buzón está roto.": "svx-post-072",
    "La dirección está incompleta.": "svx-post-073",
    "¿Falta el número de piso?": "svx-post-074",
    "Necesito el código postal para la dirección.": "svx-post-075",
    "¿Cuál es el código postal de esta zona?": "svx-post-076",
    "¿Se puede enviar un paquete a otra provincia?": "svx-post-077",
    "¿Cuánto cuesta el envío de un sobre?": "svx-post-078",
    "¿Se puede enviar una carta a España?": "svx-post-079",
    "¿Cuánto tarda una carta a Madrid?": "svx-post-080",
    "¿Cuánto cuesta de envío por correo postal?": "svx-post-081",
    "¿Tienen cajas para paquetes?": "svx-post-082",
    "¿Venden cajas y embalaje?": "svx-post-083",
    "¿Cuánto cuesta la caja?": "svx-post-084",
    "¿Me puede envolver el paquete?": "svx-post-085",
    "¿Tiene cinta de embalaje?": "svx-post-086",
    "¿Se pueden enviar líquidos?": "svx-post-087",
    "¿Se pueden enviar baterías?": "svx-post-088",
    "¿Se pueden enviar perfumes?": "svx-post-089",
    "¿Hay restricciones para enviar alimentos?": "svx-post-090",
    "¿Tengo que quitar las etiquetas?": "svx-post-091",
    "¿Puedo enviar el paquete sin caja?": "svx-post-092",
    "¿Conviene pagar el seguro?": "svx-post-093",
    "¿Cuánto cuesta asegurar el envío?": "svx-post-094",
    "Quiero asegurar el paquete.": "svx-post-095",
    "¿Cuánto cubre el seguro?": "svx-post-096",
    "¿Me da el resguardo del envío?": "svx-post-097",
    "¿Se puede cambiar el destinatario?": "svx-post-098",
    "¿Puedo cancelar el envío?": "svx-post-099",
    "Gracias, ya está todo hecho.": "svx-post-100",
    "¿Hay descuento para niños?": "svx-tickets-006",
    "¿Los niños pagan entrada?": "svx-tickets-007",
    "¿Hay asientos juntos?": "svx-tickets-008",
    "Quiero dos asientos juntos, por favor.": "svx-tickets-009",
    "¿Puedo elegir asiento?": "svx-tickets-010",
    "¿Cuánto cuesta la primera fila?": "svx-tickets-011",
    "¿Dónde está la fila doce?": "svx-tickets-012",
    "¿Cuál es la mejor zona del estadio?": "svx-tickets-013",
    "¿Hay entradas de pie?": "svx-tickets-014",
    "¿Cuánto cuesta la entrada general?": "svx-tickets-015",
    "¿Se puede comprar en taquilla?": "svx-tickets-016",
    "¿Está abierta la taquilla ahora?": "svx-tickets-017",
    "¿A qué hora abre la taquilla?": "svx-tickets-018",
    "¿A qué hora cierra la taquilla?": "svx-tickets-019",
    "¿Se puede comprar por internet?": "svx-tickets-020",
    "¿Aceptan pago con tarjeta en taquilla?": "svx-tickets-021",
    "¿Cuánto es la comisión de la taquilla?": "svx-tickets-022",
    "¿Hay cargos por servicio?": "svx-tickets-023",
    "Quiero recoger las entradas.": "svx-tickets-024",
    "¿Dónde recojo las entradas?": "svx-tickets-025",
    "¿Puedo llevar la entrada en el móvil?": "svx-tickets-026",
    "¿Necesito imprimir la entrada?": "svx-tickets-027",
    "¿Sirve una foto de la entrada?": "svx-tickets-028",
    "¿Puedo cambiar la entrada?": "svx-tickets-029",
    "¿Se puede devolver la entrada?": "svx-tickets-030",
    "¿Hay reembolso si llueve?": "svx-tickets-031",
    "¿Y si se suspende el partido?": "svx-tickets-032",
    "¿Dónde está el acceso con esta entrada?": "svx-tickets-033",
    "¿Cuál es la puerta de mi asiento?": "svx-tickets-034",
    "¿Dónde está la zona de aseos?": "svx-tickets-035",
    "¿Hay una tienda del equipo?": "svx-tickets-036",
    "¿Cuánto cuesta la camiseta del equipo?": "svx-tickets-037",
    "¿Hay programa del partido?": "svx-tickets-038",
    "¿Cómo llego al estadio?": "svx-tickets-039",
    "¿Dónde dejo el coche?": "svx-tickets-040",
    "¿Hay aparcamiento cerca del estadio?": "svx-tickets-041",
    "¿Cuánto cuesta el aparcamiento?": "svx-tickets-042",
    "¿A qué hora empieza el partido?": "svx-tickets-043",
    "¿Cuándo abren las puertas?": "svx-tickets-044",
    "¿Cuánto dura el partido?": "svx-tickets-045",
    "¿Hay descanso?": "svx-tickets-046",
    "¿Dónde está el puesto de comida?": "svx-tickets-047",
    "¿Hay cerveza en el estadio?": "svx-tickets-048",
    "¿Se puede entrar con mochila?": "svx-tickets-049",
    "¿Cuál es el tamaño máximo de bolso?": "svx-tickets-050",
    "¿Puedo entrar con mi cámara?": "svx-tickets-051",
    "¿Hay que pasar por el control de seguridad?": "svx-tickets-052",
    "¿Hay detector de metales?": "svx-tickets-053",
    "¿Dónde está mi butaca?": "svx-tickets-054",
    "¿Me puede indicar la fila?": "svx-tickets-055",
    "¿Hay alguien que me acompañe al asiento?": "svx-tickets-056",
    "¿Cuánto cuesta alquilar un cojín?": "svx-tickets-057",
    "¿Se puede fumar en el estadio?": "svx-tickets-058",
    "¿Hay una zona VIP?": "svx-tickets-059",
    "¿Qué incluye la entrada VIP?": "svx-tickets-060",
    "¿Hay asientos reservados?": "svx-tickets-061",
    "¿Puedo moverme de asiento?": "svx-tickets-062",
    "¿Está permitido cambiar de asiento?": "svx-tickets-063",
    "¿Dónde está la zona de niños?": "svx-tickets-064",
    "¿Hay animación para los niños?": "svx-tickets-065",
    "¿Quién juega esta noche?": "svx-tickets-066",
    "¿Quién es el favorito?": "svx-tickets-067",
    "¿Dónde está la placa del estadio?": "svx-tickets-068",
    "¿Puedo hacerme una foto con el campo?": "svx-tickets-069",
    "¿Hay visita guiada al estadio?": "svx-tickets-070",
    "¿Cuánto cuesta la visita al estadio?": "svx-tickets-071",
    "¿Hay entradas para el museo del equipo?": "svx-tickets-072",
    "¿Cuándo es el próximo concierto?": "svx-tickets-073",
    "¿Quién canta el sábado?": "svx-tickets-074",
    "¿Quedan entradas para el concierto?": "svx-tickets-075",
    "¿Dónde es el concierto?": "svx-tickets-076",
    "¿Cómo llego a la sala?": "svx-tickets-077",
    "¿Qué metro va al recinto?": "svx-tickets-078",
    "¿Cuánto cuesta la entrada al concierto?": "svx-tickets-079",
    "¿Hay días de descuento?": "svx-tickets-080",
    "¿Hay un abono para varios días?": "svx-tickets-081",
    "¿Hay entrada de día?": "svx-tickets-082",
    "¿Puedo pagar a plazos?": "svx-tickets-083",
    "¿Cuál es el precio total?": "svx-tickets-084",
    "¿Me da la entrada en papel?": "svx-tickets-085",
    "¿Hay que enseñar el DNI?": "svx-tickets-086",
    "¿Se puede entrar sin entrada?": "svx-tickets-087",
    "¿Hay taquilla en el recinto?": "svx-tickets-088",
    "¿Hay reventa oficial?": "svx-tickets-089",
    "¿Se puede transferir la entrada?": "svx-tickets-090",
    "¿Qué dice la letra pequeña?": "svx-tickets-091",
    "¿Hay seguro por si no puedo ir?": "svx-tickets-092",
    "¿Hay lista de espera?": "svx-tickets-093",
    "¿Está agotado el aforo?": "svx-tickets-094",
    "¿Puedo reservar ahora y pagar después?": "svx-tickets-095",
    "¿Cuándo abren las puertas del concierto?": "svx-tickets-096",
    "¿Hay servicio de guardarropa?": "svx-tickets-097",
    "¿Se puede entrar y salir del recinto?": "svx-tickets-098",
    "¿Dónde está la salida?": "svx-tickets-099",
    "Gracias, estas entradas son perfectas.": "svx-tickets-100",
    "Quiero un corte de pelo.": "svx-salon-006",
    "Solo las puntas, por favor.": "svx-salon-007",
    "Un dedo, por favor.": "svx-salon-008",
    "Dos dedos, por favor.": "svx-salon-009",
    "Quiero las puntas abiertas quitadas.": "svx-salon-010",
    "¿Me puede lavar el pelo primero?": "svx-salon-011",
    "Quiero un corte en capas.": "svx-salon-012",
    "Me gustaría el pelo corto.": "svx-salon-013",
    "Un poco más corto, por favor.": "svx-salon-014",
    "Así está bien, gracias.": "svx-salon-015",
    "Quiero el pelo recto.": "svx-salon-016",
    "Me gustaría un flequillo.": "svx-salon-017",
    "Sin flequillo, por favor.": "svx-salon-018",
    "Quiero teñirme el pelo.": "svx-salon-019",
    "¿Qué colores tienen?": "svx-salon-020",
    "Quiero un color natural.": "svx-salon-021",
    "Me gustaría un tono más claro.": "svx-salon-022",
    "Un poco más oscuro, por favor.": "svx-salon-023",
    "Quiero mechas.": "svx-salon-024",
    "¿Cuánto cuestan las mechas?": "svx-salon-025",
    "¿El tinte daña el pelo?": "svx-salon-026",
    "¿Cuánto dura el color?": "svx-salon-027",
    "¿Puedo ver la carta de colores?": "svx-salon-028",
    "Quiero un baño de color.": "svx-salon-029",
    "¿Tienen tratamientos capilares?": "svx-salon-030",
    "Quiero un tratamiento de keratina.": "svx-salon-031",
    "¿Cuánto dura el tratamiento?": "svx-salon-032",
    "Quiero hacerme la permanente.": "svx-salon-033",
    "Quiero alisarme el pelo.": "svx-salon-034",
    "¿Cuánto tarda el alisado?": "svx-salon-035",
    "Después del alisado, ¿puedo lavarlo pronto?": "svx-salon-036",
    "Quiero un secado y peinado.": "svx-salon-037",
    "Un peinado para una boda.": "svx-salon-038",
    "Un recogido elegante, por favor.": "svx-salon-039",
    "Quiero ondas suaves.": "svx-salon-040",
    "Quiero rizos definidos.": "svx-salon-041",
    "Quiero el pelo hacia atrás.": "svx-salon-042",
    "Un moño alto, por favor.": "svx-salon-043",
    "Una trenza lateral, por favor.": "svx-salon-044",
    "Quiero la raya al medio.": "svx-salon-045",
    "Un poco de volumen en la raíz.": "svx-salon-046",
    "Sin laca, por favor.": "svx-salon-047",
    "¿Puede usar producto sin sulfatos?": "svx-salon-048",
    "¿Tienen champú para el pelo graso?": "svx-salon-049",
    "¿Qué champú me recomienda?": "svx-salon-050",
    "Tengo el cuero cabelludo sensible.": "svx-salon-051",
    "Me pica el cuero cabelludo.": "svx-salon-052",
    "Se me cae mucho el pelo.": "svx-salon-053",
    "¿Hay algún tratamiento para la caída?": "svx-salon-054",
    "Tengo las puntas muy secas.": "svx-salon-055",
    "Quiero hidratar el pelo.": "svx-salon-056",
    "¿Cuánto cuesta la mascarilla?": "svx-salon-057",
    "¿Cuánto tarda todo el proceso?": "svx-salon-058",
    "¿Tengo que esperar mucho?": "svx-salon-059",
    "¿Puedo hacer una cita por teléfono?": "svx-salon-060",
    "¿Puedo reservar por internet?": "svx-salon-061",
    "¿Cancelan la cita si llego tarde?": "svx-salon-062",
    "Perdona, llego diez minutos tarde.": "svx-salon-063",
    "¿Me puede llamar cuando esté libre?": "svx-salon-064",
    "Quiero cortarme la barba.": "svx-salon-065",
    "¿Cuánto cuesta el arreglo de barba?": "svx-salon-066",
    "Solo la barba, por favor.": "svx-salon-067",
    "Un degradado de barba, por favor.": "svx-salon-068",
    "Quiero la barba más corta.": "svx-salon-069",
    "Quíteme el bigote, por favor.": "svx-salon-070",
    "¿Puede perfilar la barba?": "svx-salon-071",
    "Quiero un afeitado clásico.": "svx-salon-072",
    "Con navaja, por favor.": "svx-salon-073",
    "Con toalla caliente, por favor.": "svx-salon-074",
    "Quiero aceite para la barba.": "svx-salon-075",
    "¿Qué cera me recomienda para el pelo?": "svx-salon-076",
    "Quiero un corte con máquina.": "svx-salon-077",
    "Un degradado, por favor.": "svx-salon-078",
    "Un corte a tijera, por favor.": "svx-salon-079",
    "Un corte clásico, por favor.": "svx-salon-080",
    "Quiero los lados cortos.": "svx-salon-081",
    "Arriba más largo, por favor.": "svx-salon-082",
    "El cuello bien limpio, por favor.": "svx-salon-083",
    "Las patillas cortas, por favor.": "svx-salon-084",
    "¿Se puede lavar la cabeza aquí?": "svx-salon-085",
    "¿Tienen toalla?": "svx-salon-086",
    "¿Cuánto cuesta el manicura?": "svx-salon-087",
    "Quiero hacerme la manicura.": "svx-salon-088",
    "¿Cuánto cuesta la pedicura?": "svx-salon-089",
    "Quiero el esmalte normal.": "svx-salon-090",
    "Me gustaría el esmalte en gel.": "svx-salon-091",
    "¿Cuánto dura el esmalte en gel?": "svx-salon-092",
    "Quiero quitar el esmalte anterior.": "svx-salon-093",
    "Soy bastante bueno desayunando.": "px-b-191-ex1",
    "¿Hay algún audioguía en inglés?": "px-t-216-ex1",
    "¿Y si no contesta nadie dentro de una semana?": "px3-d-181-ex1",
    "Noté un error de facturación en la agenda.": "px-p-277-ex1",
    "Estoy bien llamando a un taxi.": "px-b-192-ex1",
    "¿El billete incluye el río?": "px-t-217-ex1",
    "¿Me puede atender el manager?": "px3-d-182-ex1",
    "No estoy seguro de que esta sea la versión correcta de la factura.": "px-p-278-ex1",
    "Soy increíble revisando mi correo electrónico.": "px-b-193-ex1",
    "¿Puedo tomar fotos dentro de la torre?": "px-t-218-ex1",
    "¿Me puede ayudar con este formulario?": "px3-d-184-ex1",
    "Algo parece estar mal en la hoja de presupuesto. ¿Podrías comprobarlo?": "px-p-279-ex1",
    "Soy bueno en el fútbol.": "px-b-194-ex1",
    "¿Existe un código de vestimenta para la catedral?": "px-t-219-ex1",
    "¿Cómo se usa el cajero automático?": "px3-d-185-ex1",
    "¿Podrías ayudarme a comprender un poco mejor un conflicto de programación?": "px-p-280-ex1",
    "No soy malo en el bádminton.": "px-b-195-ex1",
    "¿Cuál es la principal atracción de Busán?": "px-t-220-ex1",
    "¿Hay que pagar para entrar?": "px3-d-186-ex1",
    "Eso no fue exactamente lo que discutimos sobre el calendario.": "px-p-281-ex1",
    "Soy terrible en el baloncesto.": "px-b-196-ex1",
    "¿Es fácil moverse por Tokio sin coche?": "px-t-221-ex1",
    "¿Es obligatorio llevar casco?": "px3-d-187-ex1",
    "Creo que puede haber un error en el informe.": "px-p-282-ex1",
    "Soy genial en bicicleta.": "px-b-197-ex1",
    "¿Cuántos días necesito para Sydney?": "px-t-222-ex1",
    "¿Dónde se puede aparcar la bici?": "px3-d-188-ex1",
    "Solucionemos un pequeño retraso antes de continuar.": "px-p-283-ex1",
    "Estoy interesado en el búlder.": "px-b-198-ex1",
    "¿Qué comida local debería probar en Bangkok?": "px-t-223-ex1",
    "Creo que ha habido un malentendido con el cargo.": "px3-d-190-ex1",
    "Prefiero solucionar un error de facturación ahora que más tarde.": "px-p-284-ex1",
    "Soy un gran admirador de la repostería.": "px-b-199-ex1",
    "¿Hay un festival en Singapur en noviembre?": "px-t-224-ex1",
    "No quiero esperar más.": "px3-d-191-ex1",
    "Entiendo que fue un error, no hay resentimientos por un conflicto de programación.": "px-p-285-ex1",
    "Prefiero pintar a hacer senderismo.": "px-b-200-ex1",
    "¿Dónde puedo ver el atardecer en Busan?": "px-t-225-ex1",
    "Me han dicho que ya estaba pagado.": "px3-d-192-ex1",
    "Gracias por ser dueño de un pequeño retraso tan rápido.": "px-p-286-ex1",
    "Prefiero una pizza de queso a unos tacos de carne.": "px-b-201-ex1",
    "¿Está ocupado el casco antiguo el jueves?": "px-t-226-ex1",
    "¿Me puede explicar otra vez el proceso?": "px3-d-193-ex1",
    "Le agradezco que solucione un error de facturación tan rápido.": "px-p-287-ex1",
    "Prefiero enviar un mensaje de texto que pagar la factura hoy.": "px-b-202-ex1",
    "¿Debo reservar una excursión de un día con antelación?": "px-t-227-ex1",
    "No lo he entendido del todo.": "px3-d-194-ex1",
    "Ya está todo solucionado. Gracias por gestionar un conflicto de programación.": "px-p-288-ex1",
    "Tengo ganas de panqueques.": "px-b-203-ex1",
    "¿Puedo cancelar un recorrido gastronómico con poca antelación?": "px-t-228-ex1",
    "Lo siento, ¿me lo dice más despacio, por favor?": "px3-d-195-ex1",
    "Si vuelve a ocurrir un pequeño retraso, hágamelo saber de inmediato.": "px-p-289-ex1",
    "Realmente no me gustan las bolas de masa.": "px-b-204-ex1",
    "¿Qué debo llevar para un city tour?": "px-t-229-ex1",
    "¿Me lo puede describir en pocas palabras?": "px3-d-196-ex1",
    "Mantenme informado si cambia un error de facturación.": "px-p-290-ex1",
    "Tengo muchas ganas de probar el bibimbap.": "px-b-205-ex1",
    "¿Hay recogida en el centro para un recorrido en bicicleta?": "px-t-230-ex1",
    "¿Me puede dar un nombre de contacto?": "px3-d-197-ex1",
    "Estaré encantado de ayudarte si todavía tienes un conflicto de programación.": "px-p-291-ex1",
    "¿Te gusta el salmón a la parrilla?": "px-b-206-ex1",
    "¿Tienes un grupo más pequeño para un crucero al atardecer?": "px-t-231-ex1",
    "¿Hay otro sitio donde lo venden?": "px3-d-198-ex1",
    "Lo siento si me mostré tan duro con los términos del contrato.": "px-p-292-ex1",
    "¿Te gusta un americano helado?": "px-b-207-ex1",
    "¿Es una excursión de un día adecuada para mi prima?": "px-t-232-ex1",
    "¿Qué alternativa tengo para llegar al centro?": "px3-d-199-ex1",
    "No quise parecer impaciente con la factura.": "px-p-293-ex1",
    "¿Te gusta el golf?": "px-b-208-ex1",
    "Estoy buscando un regalo para mi mejor amigo.": "px-t-233-ex1",
    "¿Me recomienda el tren o el autobús?": "px3-d-200-ex1",
    "Programemos una llamada rápida para solucionar un pequeño retraso.": "px-p-294-ex1",
    "¿Te gustan los videojuegos?": "px-b-209-ex1",
    "¿Vendes té local?": "px-t-234-ex1",
    "¿Hay una forma más rápida de llegar?": "px3-d-201-ex1",
    "Me gustaría escuchar su versión sobre un error de facturación.": "px-p-295-ex1",
    "¿Quieres un batido?": "px-b-210-ex1",
    "¿Cuánto cuesta esta miel local?": "px-t-235-ex1",
    "¿Cuánto se tarda a pie?": "px3-d-202-ex1",
    "Creo que ambos queremos lo mismo para el nuevo proyecto.": "px-p-296-ex1",
    "¿Quieres arroz frito?": "px-b-211-ex1",
    "¿Dónde puedo comprar tazas?": "px-t-236-ex1",
    "¿Se puede ir andando a la playa?": "px3-d-203-ex1",
    "No hay necesidad de disculparse: estas cosas suceden con la hoja de presupuesto.": "px-p-297-ex1",
    "¿Qué prefieres, una pizza de queso o unos tacos de carne?": "px-b-212-ex1",
    "¿Puedo recibir cajas de snacks envueltas para regalo?": "px-t-237-ex1",
    "¿Qué línea de autobús me lleva?": "px3-d-204-ex1",
    "No es un problema en absoluto. Gracias por informarme sobre un conflicto de programación.": "px-p-298-ex1",
    "¿Qué prefieres, un chocolate caliente o un zumo de naranja natural?": "px-b-213-ex1",
    "¿Hacen envíos a Corea?": "px-t-238-ex1",
    "¿Me avisa cuando llegue a mi parada?": "px3-d-205-ex1",
    "Le agradecería que pudiéramos evitar un pequeño retraso la próxima vez.": "px-p-299-ex1",
    "¿Cuál es tu música favorita?": "px-b-214-ex1",
    "¿Cuánto tiempo tarda el envío a Canadá?": "px-t-239-ex1",
    "¿Puedo subir aquí con la maleta?": "px3-d-206-ex1",
    "¿Qué opinas del cronograma?": "px-p-300-ex1",
    "¿Qué tipo de película te gusta?": "px-b-215-ex1",
    "¿Hay algo local que le recomendarías a mi papá?": "px-t-240-ex1",
    "¿Dónde tengo que hacer transbordo?": "px3-d-207-ex1",
    "Me encantaría escuchar tu opinión sobre los términos del contrato.": "px-p-301-ex1",
    "Veo esquiar en la televisión.": "px-b-216-ex1",
    "¿Tienes un té local más barato?": "px-t-241-ex1",
    "¿Esta línea va al aeropuerto?": "px3-d-208-ex1",
    "En mi opinión, el informe necesita un poco más de trabajo.": "px-p-302-ex1",
    "No veo fútbol.": "px-b-217-ex1",
    "¿Puedo probar una pizza de queso antes de comprarla?": "px-t-242-ex1",
    "¿Se puede comprar el billete a bordo?": "px3-d-209-ex1",
    "Desde mi punto de vista, el nuevo proyecto tiene buena pinta.": "px-p-303-ex1",
    "Juego bádminton después de clase.": "px-b-218-ex1",
    "¿Estos panqueques son buenos para llevar a casa?": "px-t-243-ex1",
    "¿Hay un abono para tres días?": "px3-d-210-ex1",
    "Creo que la factura es una idea fuerte.": "px-p-304-ex1",
    "No soy bueno en el baloncesto.": "px-b-219-ex1",
    "¿Cuánto tiempo se conservan las albóndigas?": "px-t-244-ex1",
    "¿Tengo que validar el billete?": "px3-d-211-ex1",
    "Creo que deberíamos centrarnos primero en el calendario.": "px-p-305-ex1",
    "¿Eres bueno en bicicleta?": "px-b-220-ex1",
    "¿Podrías empacar bibimbap para un viaje largo?": "px-t-245-ex1",
    "Me he bajado en la parada por error.": "px3-d-212-ex1",
    "Creo que sería mejor enviar el informe primero.": "px-p-306-ex1",
    "Hablemos de libro.": "px-b-221-ex1",
    "¿Existe devolución de impuestos para la miel local?": "px-t-246-ex1",
    "¿Me puede indicar el camino?": "px3-d-213-ex1",
    "Me inclino por la hoja de presupuesto para esto.": "px-p-307-ex1",
    "Me gustaría intentar tocar el piano.": "px-b-222-ex1",
    "¿Tienes algo para el dolor de cabeza?": "px-t-247-ex1",
    "¿Está esta calle bien para el centro?": "px3-d-214-ex1",
    "Aún no estoy del todo seguro acerca de los términos del contrato.": "px-p-308-ex1",
    "Nunca he probado panqueques.": "px-b-223-ex1",
    "Necesito algo para la fiebre.": "px-t-248-ex1",
    "¿Sigue recto mucho?": "px3-d-215-ex1",
    "Tengo algunas ideas sobre el informe. ¿Puedo compartirlas?": "px-p-309-ex1",
    "Nunca he intentado aprender japonés.": "px-b-224-ex1",
    "He tenido tos durante treinta minutos.": "px-t-249-ex1",
    "¿Está a la derecha de la iglesia?": "px3-d-216-ex1",
    "¿Puedo ofrecer algunos comentarios sobre la factura?": "px-p-310-ex1",
    "Puedo leer un libro muy bien.": "px-b-225-ex1",
    "¿Debo consultar a un médico por un dolor de espalda?": "px-t-250-ex1",
    "¿Hay un supermercado cerca de aquí?": "px3-d-217-ex1",
    "Me gusta mucho lo que hiciste con la hoja de presupuesto.": "px-p-311-ex1",
    "No puedo tocar la guitarra muy bien.": "px-b-226-ex1",
    "¿Puedo tomar el analgésico con la comida?": "px-t-252-ex1",
    "¿Me puede poner en el mapa?": "px3-d-218-ex1",
    "Gran trabajo en el informe: es muy claro.": "px-p-312-ex1",
    "¿Puedes levantarte temprano por mí?": "px-b-227-ex1",
    "¿Necesito una receta para las tabletas?": "px-t-253-ex1",
    "¿Es esta la parada del autobús al centro?": "px3-d-219-ex1",
    "Hiciste un trabajo fantástico con el nuevo proyecto.": "px-p-313-ex1",
    "¿Podrías darte una ducha otra vez?": "px-b-228-ex1",
    "¿Cuanto cuestan estas pastillas?": "px-t-254-ex1",
    "¿Cuánto tarda el próximo autobús?": "px3-d-220-ex1",
    "Una pequeña sugerencia sobre la factura: ¿podríamos acortarla?": "px-p-314-ex1",
    "¿Puedo arreglar mi bicicleta aquí?": "px-b-229-ex1",
    "¿Existe el jarabe para la tos sin receta?": "px-t-255-ex1",
    "¿Hay que reservar la visita con antelación?": "px3-d-221-ex1",
    "¿Podríamos intentar un enfoque diferente al calendario?": "px-p-315-ex1",
    "¿Puedo llamar un taxi?": "px-b-230-ex1",
    "¿Dónde está el dentista más cercano?": "px-t-256-ex1",
    "¿Puedo ir mañana por la mañana sin cita?": "px3-d-222-ex1",
    "¿Qué pasa si aprobamos la solicitud para la fecha de lanzamiento?": "px-p-316-ex1",
    "¿Te importa si reviso mi correo electrónico ahora?": "px-b-231-ex1",
    "¿Podrías llamar al consultorio del médico?": "px-t-257-ex1",
    "¿Cuál es el horario del centro?": "px3-d-223-ex1",
    "Aquí hay otra opción para los términos del contrato: ¿qué opinas?": "px-p-317-ex1",
    "¿Está bien si salgo a caminar primero?": "px-b-232-ex1",
    "¿La farmacia acepta mi seguro?": "px-t-258-ex1",
    "¿Abre el mercado por la tarde?": "px3-d-224-ex1",
    "Lo veo un poco diferente, especialmente en lo que respecta al nuevo proyecto.": "px-p-318-ex1",
    "¿Quieres ver una película?": "px-b-233-ex1",
    "¿El dentista está abierto ahora?": "px-t-259-ex1",
    "¿Cierran en agosto por vacaciones?": "px3-d-225-ex1",
    "Entiendo tu punto sobre el cronograma, pero tengo una opinión diferente.": "px-p-319-ex1",
    "¿Quieres probar ese café conmigo?": "px-b-234-ex1",
    "¿Cómo llego al consultorio del médico desde aquí?": "px-t-260-ex1",
    "¿Hay autobús los fines de semana?": "px3-d-227-ex1",
    "Ése es un buen punto sobre la hoja de presupuesto: gracias por plantearla.": "px-p-320-ex1",
    "Visitemos el museo este fin de semana.": "px-b-235-ex1",
    "¿Es seguro este medicamento con mantequilla?": "px-t-261-ex1",
    "¿Me lo puede dejar en recepción?": "px3-d-228-ex1",
    "Tienes razón sobre un error de facturación; déjame solucionarlo.": "px-p-321-ex1",
    "¿Qué tal dar un paseo los fines de semana?": "px-b-236-ex1",
    "¿Debo tomar el analgésico antes de la merienda?": "px-t-262-ex1",
    "¿Puedo recogerlo esta tarde?": "px3-d-229-ex1",
    "Estoy completamente de acuerdo con tu opinión sobre los términos del contrato.": "px-p-322-ex1",
    "¿Hacemos una excursión de un día después de clase?": "px-b-237-ex1",
    "¿Puedo tomar un batido con las pastillas?": "px-t-263-ex1",
    "¿Me lo puede enviar a mi hotel?": "px3-d-230-ex1",
    "No podría estar más de acuerdo sobre el nuevo proyecto.": "px-p-323-ex1",
    "¿Por qué no vamos a la playa después del almuerzo?": "px-b-238-ex1",
    "¿Cuántas veces al día debo tomar las pastillas?": "px-t-264-ex1",
    "¿Cuánto cuesta enviarlo a Madrid?": "px3-d-231-ex1",
    "Esto tiene mucho sentido para el informe.": "px-p-324-ex1",
    "¿Necesitas ayuda con un mapa?": "px-b-239-ex1",
    "¿Existe algún efecto secundario de estas pastillas?": "px-t-265-ex1",
    "¿Cuánto tarda en llegar a Málaga?": "px3-d-232-ex1",
    "Buen truco para un conflicto de programación; no me había dado cuenta de eso.": "px-p-325-ex1",
    "¿Puedo ayudarte con un sello?": "px-b-240-ex1",
    "¿Podría recibir una baja por tres días?": "px-t-266-ex1",
    "¿Lo tienen en la otra tienda?": "px3-d-233-ex1",
    "Gracias por señalar un pequeño retraso en el contrato.": "px-p-326-ex1",
    "Puedo ayudarte con una botella de agua.": "px-b-241-ex1",
    "¿Crees que lloverá hoy?": "px-t-267-ex1",
    "¿Puedo pagar en efectivo al recibir?": "px3-d-234-ex1",
    "No había pensado en el horario de esa manera.": "px-p-327-ex1",
    "Por favor cocine la cena lentamente.": "px-b-242-ex1",
    "¿Crees que se aclarará esta noche?": "px-t-268-ex1",
    "¿Me puede avisar por SMS?": "px3-d-235-ex1",
    "Hagámoslo a tu manera según los términos del contrato.": "px-p-328-ex1",
    "Por favor pasee al perro una vez más.": "px-b-243-ex1",
    "¿Crees que mañana hará calor?": "px-t-269-ex1",
    "¿Me lo confirma ahora mismo?": "px3-d-236-ex1",
    "Estoy abierto a tus sugerencias sobre el nuevo proyecto.": "px-p-329-ex1",
    "¿Podrías volver a decir un regalo de cumpleaños?": "px-b-244-ex1",
    "¿Crees que lloverá este fin de semana?": "px-t-270-ex1",
    "¿Qué necesita para la solicitud?": "px3-d-237-ex1",
    "¿Podrías explicar un poco más tu razonamiento sobre el cronograma?": "px-p-330-ex1",
    "¿Cómo se dice billete en inglés?": "px-b-245-ex1",
    "¿Crees que se aclarará esta tarde?": "px-t-271-ex1",
    "¿Me falta algún papel?": "px3-d-238-ex1",
    "¿Cuáles son los pros y los contras de la factura?": "px-p-331-ex1",
    "¿Cuál es la palabra inglesa para toalla?": "px-b-246-ex1",
    "¿Crees que hará calor más tarde?": "px-t-272-ex1",
    "¿Dónde tengo que firmar el contrato?": "px3-d-239-ex1",
    "¿Cuál es el principal riesgo con los términos del contrato?": "px-p-332-ex1",
    "Voy a encontrarme con un amigo después de cenar.": "px-b-247-ex1",
    "Se supone que hoy lloverá.": "px-t-273-ex1",
    "¿Me puede dar una copia?": "px3-d-240-ex1",
    "¿Cuál es el principal beneficio de la hoja de presupuesto?": "px-p-333-ex1",
    "No voy a enviar un mensaje de texto los fines de semana.": "px-b-248-ex1",
    "Se supone que todo se aclarará esta noche.": "px-t-274-ex1",
    "¿Cuánto tarda el trámite?": "px3-d-241-ex1",
    "¿Cómo cambiaría esto el nuevo proyecto?": "px-p-334-ex1",
    "Estoy planeando leer un libro después de clase.": "px-b-249-ex1",
    "Se supone que mañana hará calor.": "px-t-275-ex1",
    "¿Tengo que volver mañana?": "px3-d-242-ex1",
    "¿Quién más debería intervenir en el calendario?": "px-p-335-ex1",
    "Quiero tocar la guitarra después del almuerzo.": "px-b-250-ex1",
    "Se supone que lloverá este fin de semana.": "px-t-276-ex1",
    "¿Puedo hacerlo online?": "px3-d-243-ex1",
    "Votemos los términos del contrato.": "px-p-336-ex1",
    "Necesito levantarme temprano después de cenar.": "px-b-251-ex1",
    "Se supone que se aclarará esta tarde.": "px-t-277-ex1",
    "¿Hay una oficina de correos cerca?": "px3-d-244-ex1",
    "Parece que la mayoría de nosotros estamos de acuerdo con el nuevo proyecto.": "px-p-337-ex1",
    "Tengo que ducharme los fines de semana.": "px-b-252-ex1",
    "Parece que pronto hará calor.": "px-t-278-ex1",
    "¿Me puede decir la dirección?": "px3-d-245-ex1",
    "Parece que tenemos dos opciones para el cronograma: comparémoslas.": "px-p-338-ex1",
    "Se supone que debo arreglar mi bicicleta después de clase.": "px-b-253-ex1",
    "Parece que va a llover esta noche.": "px-t-279-ex1",
    "¿Cómo se escribe su apellido?": "px3-d-246-ex1",
    "Me gustaría escuchar a ambas partes antes de decidir los términos del contrato.": "px-p-339-ex1",
    "Estoy pensando en preparar la cena.": "px-b-254-ex1",
    "Parece que todo se aclarará antes del mediodía.": "px-t-280-ex1",
    "¿Me lo puede repetir más despacio?": "px3-d-247-ex1",
    "Anotemos los próximos pasos para el nuevo proyecto.": "px-p-340-ex1",
    "Tengo muchas ganas de pasear al perro.": "px-b-255-ex1",
    "Parece que va a hacer calor esta tarde.": "px-t-281-ex1",
    "Quisiera presentar una queja por el ruido.": "px3-d-248-ex1",
    "¿Podrías resumir lo que acabas de decir sobre el calendario?": "px-p-341-ex1",
    "¿Qué vas a hacer por la mañana?": "px-b-256-ex1",
    "Es un día ventoso, ¿no?": "px-t-282-ex1",
    "¿Dónde puedo reclamar el cargo?": "px3-d-249-ex1",
    "Sólo para asegurarme de haber entendido bien los términos del contrato. ¿Dijiste que sí?": "px-p-342-ex1",
    "¿Tienes tiempo antes del trabajo?": "px-b-257-ex1",
    "¿Tienes tiempo para cenar mañana?": "px-t-283-ex1",
    "¿Con quién hablo para la devolución?": "px3-d-250-ex1",
    "Me gusta la dirección del nuevo proyecto.": "px-p-343-ex1",
    "¿A qué hora deberíamos llamar un taxi?": "px-b-258-ex1",
    "¿Tienes tiempo para el brunch el viernes?": "px-t-284-ex1",
    "Creo que vamos por buen camino con el informe.": "px-p-344-ex1",
    "¿Dónde deberíamos ver una película?": "px-b-259-ex1",
    "¿Tienes tiempo para almorzar después del trabajo?": "px-t-285-ex1",
    "Mantengamos el impulso en el calendario.": "px-p-345-ex1",
    "Estaré allí a las 7 de la mañana.": "px-b-260-ex1",
    "¿Tienes tiempo para merendar este fin de semana?": "px-t-286-ex1",
    "¡Buen progreso en la factura esta semana!": "px-p-346-ex1",
    "Volveré por la noche.": "px-b-261-ex1",
    "¿Tienes tiempo para desayunar hoy?": "px-t-287-ex1",
    "Gracias por la clara explicación de los términos del contrato.": "px-p-347-ex1",
    "Nos vemos a las 6 de la tarde.": "px-b-262-ex1",
    "Nos vemos en la estación al mediodía.": "px-t-288-ex1",
    "Eso es exactamente lo que estaba pensando sobre el nuevo proyecto.": "px-p-348-ex1",
    "Nos vemos el lunes.": "px-b-263-ex1",
    "Nos vemos en el hotel a las 6 de la tarde.": "px-t-289-ex1",
    "No cambiaría nada de la hoja de presupuesto.": "px-p-349-ex1",
    "Nos vemos a medianoche.": "px-b-264-ex1",
    "Nos vemos en el parque después del almuerzo.": "px-t-290-ex1",
    "¿Podrías darme una cotización para el informe?": "px-p-350-ex1",
    "Nos vemos frente a la estación.": "px-b-265-ex1",
    "Nos vemos en el supermercado antes del recorrido.": "px-t-291-ex1",
    "¿Podrías enviar un presupuesto del cronograma?": "px-p-351-ex1",
    "Estoy disponible antes de acostarme.": "px-b-266-ex1",
    "Nos vemos en el banco el viernes.": "px-t-292-ex1",
    "¿Cuál es el costo total de la factura?": "px-p-352-ex1",
    "Estoy ocupado por la mañana.": "px-b-267-ex1",
    "Mañana vamos a ver una película.": "px-t-293-ex1",
    "¿Hay alguna flexibilidad en el precio de la hoja de presupuesto?": "px-p-353-ex1",
    "Quizás revise mi correo electrónico después de cenar.": "px-b-268-ex1",
    "Vamos a probar ese café esta tarde.": "px-t-294-ex1",
    "¿Podría ofrecer una mejor tarifa por los términos del contrato?": "px-p-354-ex1",
    "Mañana probaré ese café.": "px-b-269-ex1",
    "Esta noche visitaremos el museo.": "px-t-295-ex1",
    "¿Qué está incluido en el precio del informe?": "px-p-355-ex1",
    "Voy a visitar el museo la semana que viene.": "px-b-270-ex1",
    "El próximo fin de semana haremos una excursión de un día.": "px-t-296-ex1",
    "¿Existen tarifas adicionales para el nuevo proyecto?": "px-p-356-ex1",
    "Esta noche haré una excursión de un día.": "px-b-271-ex1",
    "Después del almuerzo iremos a la playa.": "px-t-297-ex1",
    "¿Podrías desglosarme el coste de la factura?": "px-p-357-ex1",
    "Voy a ir a la playa después de cenar.": "px-b-272-ex1",
    "El viernes vamos a ver una película.": "px-t-298-ex1",
    "¿El precio de la hoja de presupuesto es fijo o negociable?": "px-p-358-ex1",
    "Este sábado voy a ver una película.": "px-b-273-ex1",
    "¿Te gustaría probar ese café después del almuerzo?": "px-t-299-ex1",
    "Si pedimos más, ¿podrían bajar el precio del informe?": "px-p-359-ex1",
    "Voy a probar ese café el mes que viene.": "px-b-274-ex1",
    "¿Te gustaría visitar el museo mañana?": "px-t-300-ex1",
    "¿Podríamos acordar un cronograma de pago de la factura?": "px-p-360-ex1",
    "Voy a visitar el museo el viernes.": "px-b-275-ex1",
    "¿Le gustaría hacer una excursión de un día esta noche?": "px-t-301-ex1",
    "¿Cuáles son sus condiciones de pago para la hoja de presupuesto?": "px-p-361-ex1",
    "Voy a hacer una excursión de un día después del trabajo.": "px-b-276-ex1",
    "¿Te gustaría ir a la playa el domingo?": "px-t-302-ex1",
    "¿Podríamos pagar el informe en dos cuotas?": "px-p-362-ex1",
    "Voy a ir a la playa antes de acostarme.": "px-b-277-ex1",
    "¿Quieres ver una película antes de cenar?": "px-t-303-ex1",
    "¿Pueden confirmar la fecha de entrega de la factura?": "px-p-363-ex1",
    "Esta tarde voy a ver una película.": "px-b-278-ex1",
    "¿Qué tal llamar a un taxi después del almuerzo?": "px-t-304-ex1",
    "¿Cuál es el plazo de entrega de la hoja de presupuesto?": "px-p-364-ex1",
    "Quiero dar un paseo mañana.": "px-b-279-ex1",
    "¿Qué tal si revisas mi correo electrónico esta noche?": "px-t-305-ex1",
    "¿Podrías entregar el informe el lunes?": "px-p-365-ex1",
    "Quiero cocinar la cena la semana que viene.": "px-b-280-ex1",
    "¿Qué tal dar un paseo el sábado?": "px-t-306-ex1",
    "Me gustaría confirmar nuestro acuerdo sobre el calendario.": "px-p-366-ex1",
    "Quiero pasear al perro esta noche.": "px-b-281-ex1",
    "¿Qué tal preparar la cena este fin de semana?": "px-t-307-ex1",
    "Pongamos por escrito nuestro acuerdo sobre los términos del contrato.": "px-p-367-ex1",
    "Quiero encontrarme con un amigo después del almuerzo.": "px-b-282-ex1",
    "Estoy pensando en llamar a un taxi mañana.": "px-t-308-ex1",
    "¿Podría redactar un contrato breve para el nuevo proyecto?": "px-p-368-ex1",
    "Quiero enviar un mensaje de texto el sábado.": "px-b-283-ex1",
    "Estoy planeando revisar mi correo electrónico la próxima semana.": "px-t-309-ex1",
    "He revisado el contrato para la factura.": "px-p-369-ex1",
    "Quiero leer un libro antes de acostarme.": "px-b-284-ex1",
    "Estoy pensando en dar un paseo este fin de semana.": "px-t-310-ex1",
    "¿Podríamos hacer un pequeño cambio en los términos de la hoja de presupuesto?": "px-p-370-ex1",
    "Quiero tocar la guitarra este fin de semana.": "px-b-285-ex1",
    "Estoy planeando preparar la cena después del trabajo.": "px-t-311-ex1",
    "Creo que estamos cerca de un acuerdo sobre el cronograma.": "px-p-371-ex1",
    "Quiero levantarme temprano después del trabajo.": "px-b-286-ex1",
    "Estoy planeando pasear al perro esta noche.": "px-t-312-ex1",
    "¿Podríamos llegar a un acuerdo sobre el precio del informe?": "px-p-372-ex1",
    "¿Quieres probar ese café mañana?": "px-b-287-ex1",
    "Nos quedaremos en la playa medio día.": "px-t-313-ex1",
    "Eso está un poco por encima de nuestro presupuesto para la factura.": "px-p-373-ex1",
    "¿Quieres visitar el museo esta noche?": "px-b-288-ex1",
    "Estamos aquí por tres días en nuestro primer viaje a México.": "px-t-314-ex1",
    "Nuestro presupuesto para la hoja de presupuesto es un poco más que eso.": "px-p-374-ex1",
    "¿Quieres hacer una excursión de un día después del trabajo?": "px-b-289-ex1",
    "Viajo con mi vecino por tres días.": "px-t-315-ex1",
    "¿Qué es lo mejor que puedes hacer en el informe?": "px-p-375-ex1",
    "¿Quieres ir a la playa el sábado?": "px-b-290-ex1",
    "Esta es mi primera vez en Tokio y me encanta el castillo.": "px-t-316-ex1",
    "Si firmamos esta semana, ¿podría incluir la factura en el trato?": "px-p-376-ex1",
    "¿Quieres ver una película este fin de semana?": "px-b-291-ex1",
    "¿Cuál es el mejor salmón a la parrilla de Londres?": "px-t-317-ex1",
    "¿Podrían mantener la oferta por los términos del contrato hasta el jueves?": "px-p-377-ex1",
    "¿Quieres probar ese café la próxima semana?": "px-b-292-ex1",
    "¿Dónde van a cenar los locales en Londres?": "px-t-318-ex1",
    "Necesito consultar con el equipo antes de acordar la fecha de lanzamiento.": "px-p-378-ex1",
    "Visitemos el museo mañana.": "px-b-293-ex1",
    "¿Sydney es caro para el desayuno?": "px-t-319-ex1",
    "Necesitaré la aprobación del equipo de contabilidad para la presentación.": "px-p-379-ex1",
    "Hagamos un viaje de un día esta noche.": "px-b-294-ex1",
    "¿Cómo se mueve la gente por Bangkok de noche?": "px-t-320-ex1",
    "¿Podría enviar la versión final de la hoja de presupuesto para su firma?": "px-p-380-ex1",
    "Vayamos a la playa después del almuerzo.": "px-b-295-ex1",
    "¿Es seguro caminar por el mercado principal de noche?": "px-t-321-ex1",
    "Firmé el informe y lo devolví.": "px-p-381-ex1",
    "Veamos una película el domingo.": "px-b-296-ex1",
    "¿A qué hora cierran las tiendas en Singapur?": "px-t-322-ex1",
    "¿Podría confirmar que recibió la factura firmada?": "px-p-382-ex1",
    "Probemos ese café antes de cenar.": "px-b-297-ex1",
    "¿Puedo beber agua del grifo en Busan?": "px-t-323-ex1",
    "Estamos felices de continuar con el nuevo proyecto.": "px-p-383-ex1",
    "Visitemos el museo el próximo fin de semana.": "px-b-298-ex1",
    "¿Necesito efectivo en Tokio?": "px-t-324-ex1",
    "Hemos decidido seguir adelante con la hoja de presupuesto.": "px-p-384-ex1",
    "Estaba a punto de darme una ducha.": "px-b-299-ex1",
    "¿Dónde puedo encontrar una panadería en Toronto?": "px-t-325-ex1",
    "Me temo que hemos decidido no continuar con el cronograma.": "px-p-385-ex1",
    "Estoy a punto de hacer un viaje de un día.": "px-b-300-ex1",
    "¿Qué es una buena excursión de un día desde Sídney?": "px-t-326-ex1",
    "Gracias por la oferta, pero pasaremos los términos del contrato por ahora.": "px-p-386-ex1",
    "No puedo esperar para ir a la playa.": "px-b-301-ex1",
    "¿Podrías recomendarnos algún restaurante cerca del jardín botánico?": "px-t-327-ex1",
    "Es posible que revisemos el nuevo proyecto el próximo trimestre.": "px-p-387-ex1",
    "Realmente no puedo esperar para arreglar mi bicicleta.": "px-b-302-ex1",
    "¿El mercado nocturno está lejos del museo de arte?": "px-t-328-ex1",
    "¿Podrías tenernos en cuenta para el calendario en el futuro?": "px-p-388-ex1",
    "Te llamaré antes del trabajo.": "px-b-303-ex1",
    "¿A qué distancia está Bangkok de París?": "px-t-329-ex1",
    "Es un placer conocerte, Emma.": "px-p-389-ex1",
    "Te enviaré un mensaje de texto por la noche.": "px-b-304-ex1",
    "¿Hay ferries directos de Nueva York a Bangkok?": "px-t-330-ex1",
    "Gracias por dedicar tiempo para reunirnos, Yuna.": "px-p-390-ex1",
    "Avísame antes de acostarte.": "px-b-305-ex1",
    "¿Cuánto se tarda en llegar desde Singapur a Toronto?": "px-t-331-ex1",
    "He oído cosas maravillosas sobre tu trabajo en los términos del contrato.": "px-p-391-ex1",
    "Avísame cuando llames a un taxi.": "px-b-306-ex1",
    "¿Cuál es la manera más barata de llegar de Busan a Seúl?": "px-t-332-ex1",
    "¿Podrías contarme un poco sobre tu papel en el nuevo proyecto?": "px-p-392-ex1",
    "Dime cuando estés cansado.": "px-b-307-ex1",
    "Tengo una hora en Singapur. ¿Qué debo ver?": "px-t-333-ex1",
    "¿Qué hace tu equipo en el cronograma?": "px-p-393-ex1",
    "¿Vienes por la mañana?": "px-b-308-ex1",
    "¿Dónde está el mostrador de facturación para el vuelo de las 9 de la mañana?": "px-t-334-ex1",
    "Soy la nueva persona que trabaja en los términos del contrato.": "px-p-394-ex1",
    "Voy antes del trabajo.": "px-b-309-ex1",
    "¿El vuelo temprano llega a tiempo?": "px-t-335-ex1",
    "Estaré trabajando con el cliente en la fecha de lanzamiento.": "px-p-395-ex1",
    "¿Qué haces por la noche?": "px-b-310-ex1",
    "¿Se ha retrasado el vuelo de la tarde?": "px-t-336-ex1",
    "Reporto al equipo de ventas sobre el plan de contratación.": "px-p-396-ex1",
    "No hago nada antes de acostarme.": "px-b-311-ex1",
    "¿De qué puerta sale el vuelo de la tarde?": "px-t-337-ex1",
    "Puedes comunicarte con el diseñador si no estoy disponible.": "px-p-397-ex1",
    "Me reuniré con mi papá los fines de semana.": "px-b-312-ex1",
    "¿Por qué puerta es el embarque del vuelo directo?": "px-t-338-ex1",
    "Estoy ayudando a mi gerente con el presupuesto.": "px-p-398-ex1",
    "Estoy cenando con mi mamá.": "px-b-313-ex1",
    "¿Cuánto dura la escala en Tokio?": "px-t-339-ex1",
    "¿Cómo le gustaría que me dirija a usted en el informe?": "px-p-399-ex1",
    "Vamos a ver una película juntos.": "px-b-314-ex1",
    "¿Dónde recojo mis maletas del vuelo de las 9 de la mañana?": "px-t-340-ex1",
    "¿Podrías presentarte al grupo antes de comenzar con el nuevo proyecto?": "px-p-400-ex1",
    "Fui a la playa ayer.": "px-b-315-ex1",
    "¿Se permite mi equipaje de mano en la cabina?": "px-t-341-ex1",
    "Fue genial hablar contigo sobre el horario.": "px-p-401-ex1",
    "Anoche compré un teléfono nuevo.": "px-b-316-ex1",
    "¿La aerolínea cobra por la bolsa para computadora portátil?": "px-t-342-ex1",
    "Mantengámonos en contacto sobre los términos del contrato.": "px-p-402-ex1",
    "Vi una película el fin de semana pasado.": "px-b-317-ex1",
    "¿Puedo pasar mi billetera por seguridad?": "px-t-343-ex1",
    "No dude en comunicarse en cualquier momento sobre el nuevo proyecto.": "px-p-403-ex1",
    "Caminé a casa el domingo.": "px-b-318-ex1",
    "¿Dónde está la fila de seguridad para el vuelo temprano?": "px-t-344-ex1",
    "Le invitamos a comunicarse en cualquier momento sobre el cronograma.": "px-p-404-ex1",
    "Llamé a mi mamá esta mañana.": "px-b-319-ex1",
    "¿Hay un salón en la oficina?": "px-t-345-ex1",
    "No dude en ponerse en contacto conmigo sobre los términos del contrato.": "px-p-405-ex1",
    "Perdí mis llaves hace dos días.": "px-b-320-ex1",
    "¿Cuál es la franquicia de equipaje para el vuelo nocturno?": "px-t-346-ex1",
    "Estaré encantado de comunicarlo con el proveedor sobre la fecha de lanzamiento.": "px-p-406-ex1",
    "Jugué al fútbol la semana pasada.": "px-b-321-ex1",
    "¿Puedo realizar el check-in online para el vuelo de la tarde?": "px-t-347-ex1",
    "¿Me podría dar tu tarjeta para el nuevo proyecto?": "px-p-407-ex1",
    "Tomé una larga siesta hace una hora.": "px-b-322-ex1",
    "¿Qué tan temprano debo llegar para el vuelo directo?": "px-t-348-ex1",
    "Aquí está mi tarjeta: hablemos sobre el horario.": "px-p-408-ex1",
    "Fui a la playa el mes pasado.": "px-b-323-ex1",
    "¿Podría conseguir un asiento en el pasillo en el vuelo de las 9 de la mañana?": "px-t-349-ex1",
    "¿Está usted en alguna red profesional durante los términos del contrato?": "px-p-409-ex1",
    "Compré un teléfono nuevo después del almuerzo.": "px-b-324-ex1",
    "¿Hay una mejora para el vuelo temprano?": "px-t-350-ex1",
    "Conectémonos en línea para que podamos hablar más sobre el nuevo proyecto.": "px-p-410-ex1",
    "No revisé mi correo electrónico después de cenar.": "px-b-325-ex1",
    "¿A qué hora comienza el embarque del vuelo de la tarde?": "px-t-351-ex1",
    "Te agregaré a nuestra lista para el horario.": "px-p-411-ex1",
    "¿Enviaste mensajes de texto después de clase?": "px-b-326-ex1",
    "¿Dónde puedo conseguir una computadora portátil nueva para el viaje?": "px-t-352-ex1",
    "¿Puedo agregarte al grupo de correo electrónico para conocer los términos del contrato?": "px-p-412-ex1",
    "¿Leíste libros ayer?": "px-b-327-ex1",
    "¿Está el centro cerca de la puerta?": "px-t-353-ex1",
    "Gracias por la cálida bienvenida al nuevo proyecto.": "px-p-413-ex1",
    "¿Te acostaste temprano anoche?": "px-b-328-ex1",
    "Mi bolso de mano no llegó.": "px-t-354-ex1",
    "Me alegro de ser parte del programa.": "px-p-414-ex1",
    "¿Desayunaste esta mañana?": "px-b-329-ex1",
    "Estoy buscando la recogida de equipaje para el vuelo de la tarde.": "px-t-355-ex1",
    "Felicitaciones por los excelentes resultados con los términos del contrato.": "px-p-415-ex1",
    "¿Revisaste el correo electrónico después del trabajo?": "px-b-330-ex1",
    "¿Dónde está el mostrador de tránsito para el vuelo directo?": "px-t-356-ex1",
    "Bien hecho con la factura: el equipo está impresionado.": "px-p-416-ex1",
    "¿Saliste a caminar el domingo?": "px-b-331-ex1",
    "¿Tengo que pasar nuevamente por seguridad para el vuelo de las 9 de la mañana?": "px-t-357-ex1",
    "Por favor, transmita mi agradecimiento al equipo.": "px-p-417-ex1",
    "¿Cocinaste la cena el fin de semana pasado?": "px-b-332-ex1",
    "¿Está la estación detrás de seguridad?": "px-t-358-ex1",
    "Por favor, salude de mi parte al equipo de contabilidad.": "px-p-418-ex1",
    "¿Paseaste al perro esta semana?": "px-b-333-ex1",
    "¿Cuánto cuesta una plaza de aparcamiento en el aeropuerto?": "px-t-359-ex1",
    "Gracias por su hospitalidad durante el nuevo proyecto.": "px-p-419-ex1",
    "¿Te reuniste con amigos antes del almuerzo?": "px-b-334-ex1",
    "¿Hay una farmacia en la sala de llegadas?": "px-t-360-ex1",
    "Fue un placer trabajar con usted en el cronograma.": "px-p-420-ex1",
    "¿Dónde salías a caminar los fines de semana?": "px-b-335-ex1",
    "¿Tienen colores claros?": "svx-salon-094",
    "Quiero un color beige natural.": "svx-salon-095",
    "¿Se puede secar con la lámpara LED?": "svx-salon-096",
    "Quiero depilarme las cejas.": "svx-salon-097",
    "¿Cuánto cuesta la depilación de cejas?": "svx-salon-098",
    "¿La cera duele mucho?": "svx-salon-099",
    "Gracias, me encanta el resultado.": "svx-salon-100",
    "¿Abren los domingos?": "svx-gym-006",
    "¿Hasta qué hora abren?": "svx-gym-007",
    "¿Hay una clase de prueba?": "svx-gym-008",
    "Quiero apuntarme a una clase de yoga.": "svx-gym-009",
    "¿Qué clases tienen por la mañana?": "svx-gym-010",
    "¿A qué hora es la clase de spinning?": "svx-gym-011",
    "¿Hay sitio en la clase de pilates?": "svx-gym-012",
    "¿Se puede reservar plaza en la clase?": "svx-gym-013",
    "¿Quién es el monitor de la clase?": "svx-gym-014",
    "Necesito un entrenador personal.": "svx-gym-015",
    "¿Cuánto cuesta el entrenador personal?": "svx-gym-016",
    "¿Puedo apuntarme a una clase de prueba?": "svx-gym-017",
    "Quiero usar la cinta de correr.": "svx-gym-018",
    "¿Cómo funciona la cinta de correr?": "svx-gym-019",
    "¿Cuánto tiempo puedo usar la máquina?": "svx-gym-020",
    "¿Hay que limpiar la máquina al terminar?": "svx-gym-021",
    "¿Dónde están las toallas?": "svx-gym-022",
    "¿Alquilan taquilla?": "svx-gym-023",
    "¿Hay que pagar la taquilla?": "svx-gym-024",
    "¿Cuánto cuesta la taquilla?": "svx-gym-025",
    "¿Hay que traer candado?": "svx-gym-026",
    "¿Dónde están los vestuarios?": "svx-gym-027",
    "¿Dónde está la zona de duchas?": "svx-gym-028",
    "¿Hay secador en los vestuarios?": "svx-gym-029",
    "¿Se puede llevar calzado de calle a la sala?": "svx-gym-030",
    "¿Hay que traer zapatillas limpias?": "svx-gym-031",
    "¿Dónde dejo mi mochila?": "svx-gym-032",
    "¿Se puede dejar la botella en la sala?": "svx-gym-033",
    "¿Hay una fuente de agua?": "svx-gym-034",
    "¿Dónde está la fuente de agua?": "svx-gym-035",
    "¿Cuánto cuesta la bebida isotónica?": "svx-gym-036",
    "¿Hay una tienda de suplementos?": "svx-gym-037",
    "¿Tienen barrita energética?": "svx-gym-038",
    "¿Cuánto cuesta la proteína por dosis?": "svx-gym-039",
    "¿Hay entrenamiento funcional?": "svx-gym-040",
    "¿Hay una zona de pesas libres?": "svx-gym-041",
    "¿Dónde está el banco de press banca?": "svx-gym-042",
    "¿Está libre esta máquina?": "svx-gym-043",
    "¿Cuánto falta para terminar?": "svx-gym-044",
    "¿Puedo compartir la máquina?": "svx-gym-045",
    "¿Se puede turnar en la máquina?": "svx-gym-046",
    "¿Me puede ayudar a ajustar el asiento?": "svx-gym-047",
    "¿Cómo se regula esta máquina?": "svx-gym-048",
    "No entiendo cómo funciona esta máquina.": "svx-gym-049",
    "¿Puede enseñarme la postura correcta?": "svx-gym-050",
    "Quiero trabajar los abdominales.": "svx-gym-051",
    "Quiero hacer pierna hoy.": "svx-gym-052",
    "Quiero entrenar la espalda.": "svx-gym-053",
    "¿Qué ejercicio me recomienda?": "svx-gym-054",
    "¿Cuántas series tengo que hacer?": "svx-gym-055",
    "¿Cuántas repeticiones me recomienda?": "svx-gym-056",
    "¿Cuál es el peso adecuado?": "svx-gym-057",
    "¿Este peso es demasiado para mí?": "svx-gym-058",
    "¿Puedo empezar con menos peso?": "svx-gym-059",
    "¿Cuánto descanso entre series?": "svx-gym-060",
    "Necesito estirar antes de empezar.": "svx-gym-061",
    "¿Dónde está la zona de estiramientos?": "svx-gym-062",
    "¿Dónde hay esterillas?": "svx-gym-063",
    "¿Hay clases de estiramiento?": "svx-gym-064",
    "Me duele un poco la rodilla.": "svx-gym-065",
    "Me duele la espalda al hacer sentadillas.": "svx-gym-066",
    "¿Hay fisioterapeuta en el gimnasio?": "svx-gym-067",
    "¿Tienen botiquín de primeros auxilios?": "svx-gym-068",
    "¿Hay socorrista en el gimnasio?": "svx-gym-069",
    "¿Cuánta agua hay que beber entrenando?": "svx-gym-070",
    "Quiero apuntarme al curso de natación.": "svx-gym-071",
    "¿Hay clases de natación para adultos?": "svx-gym-072",
    "¿Cuál es el horario de la piscina?": "svx-gym-073",
    "¿Hay que reservar carril?": "svx-gym-074",
    "¿Cuántos carriles hay en la piscina?": "svx-gym-075",
    "¿Se puede usar el flotador?": "svx-gym-076",
    "¿Hay material de natación para alquilar?": "svx-gym-077",
    "¿Cuánto cuesta el alquiler de aletas?": "svx-gym-078",
    "¿Se puede nadar en la piscina cubierta?": "svx-gym-079",
    "¿Hay piscina de agua salada?": "svx-gym-080",
    "¿Cuánto cuesta la entrada a la piscina?": "svx-gym-081",
    "¿Hay un bono de diez entradas?": "svx-gym-082",
    "¿Hay clases de spinning los sábados?": "svx-gym-083",
    "¿Cuántas bicicletas hay en la sala de spinning?": "svx-gym-084",
    "¿Cuánto dura la clase de spinning?": "svx-gym-085",
    "¿Hay que reservar la bicicleta?": "svx-gym-086",
    "¿Hay clases de boxeo?": "svx-gym-087",
    "¿Se puede entrenar con el saco de boxeo?": "svx-gym-088",
    "¿Hay guantes para prestar?": "svx-gym-089",
    "¿Hay clase de zumba el martes?": "svx-gym-090",
    "¿Hay clase de baile para principiantes?": "svx-gym-091",
    "¿Hay clase de pilates con máquinas?": "svx-gym-092",
    "¿Hay clase de crossfit?": "svx-gym-093",
    "¿Hay una zona de escalada?": "svx-gym-094",
    "¿Hay un rocódromo en el gimnasio?": "svx-gym-095",
    "¿Se puede alquilar equipo de escalada?": "svx-gym-096",
    "¿Cuánto cuesta la clase de escalada?": "svx-gym-097",
    "¿Hay entrenamiento para la maratón?": "svx-gym-098",
    "¿Hay un grupo de corrida del gimnasio?": "svx-gym-099",
    "Gracias, mañana empiezo.": "svx-gym-100",
    "¿Hay wifi en la playa?": "svx-beach-006",
    "¿Dónde están los socorristas?": "svx-beach-007",
    "¿Se puede nadar hoy?": "svx-beach-008",
    "¿Qué significa la bandera amarilla?": "svx-beach-009",
    "¿Dónde puedo dejar la toalla?": "svx-beach-010",
    "¿Hay duchas por aquí?": "svx-beach-011",
    "¿Dónde está el lavapiés?": "svx-beach-012",
    "¿Hay un puesto de socorro cerca?": "svx-beach-013",
    "Me he quemado con el sol.": "svx-beach-014",
    "¿Tienen crema después del sol?": "svx-beach-015",
    "¿Dónde venden protección solar?": "svx-beach-016",
    "¿Hay una farmacia cerca de la playa?": "svx-beach-017",
    "¿El aparcamiento tiene coste?": "svx-beach-019",
    "¿Hay autobús a la playa?": "svx-beach-020",
    "¿Cuánto tarda el autobús en llegar?": "svx-beach-021",
    "¿Cuál es la última parada de la playa?": "svx-beach-022",
    "¿Hay servicio de hamacas en la cala?": "svx-beach-023",
    "¿Se puede llevar perro a la playa?": "svx-beach-024",
    "¿Hay una zona para perros?": "svx-beach-025",
    "¿Dónde está la zona de corrientes?": "svx-beach-026",
    "¿El agua está muy fría?": "svx-beach-027",
    "¿Hay medusas hoy?": "svx-beach-028",
    "Me ha picado una medusa.": "svx-beach-029",
    "¿Qué hago si me pica una medusa?": "svx-beach-030",
    "¿Dónde hay un lavado de ojos?": "svx-beach-031",
    "He perdido las gafas en el agua.": "svx-beach-032",
    "¿Alguien ha visto una gafas de buceo?": "svx-beach-033",
    "¿Dónde puedo alquilar una tabla?": "svx-beach-034",
    "¿Cuánto cuesta la tabla de paddle?": "svx-beach-035",
    "¿Hay clase de surf por la mañana?": "svx-beach-036",
    "¿Necesito reservar la clase de surf?": "svx-beach-037",
    "¿El instructor habla inglés?": "svx-beach-038",
    "¿Hay chaleco salvavidas para niños?": "svx-beach-039",
    "¿Dónde está el chiringuito?": "svx-beach-040",
    "¿Tienen menú del día en el chiringuito?": "svx-beach-041",
    "¿Aceptan tarjeta en el chiringuito?": "svx-beach-042",
    "¿Dónde puedo comprar hielo?": "svx-beach-043",
    "¿Dónde están los baños en la playa?": "svx-beach-044",
    "¿Hay pasarela para silla de ruedas?": "svx-beach-045",
    "¿Se puede entrar con silla de ruedas al agua?": "svx-beach-046",
    "¿Hay una sombra donde resguardarse?": "svx-beach-047",
    "¿Dónde puedo tirar la basura?": "svx-beach-048",
    "¿Hay contenedores amarillos en la playa?": "svx-beach-049",
    "¿Qué hago con los residuos del pícnic?": "svx-beach-050",
    "¿Hay playa tranquila para familias?": "svx-beach-051",
    "¿Dónde se puede hacer castillos de arena?": "svx-beach-052",
    "¿Hay una piscina natural aquí?": "svx-beach-053",
    "¿A qué hora sube la marea?": "svx-beach-054",
    "¿A qué hora baja la marea?": "svx-beach-055",
    "¿Se puede caminar hasta las rocas?": "svx-beach-056",
    "¿Hay riesgo de marejada hoy?": "svx-beach-057",
    "¿La playa tiene bandera azul?": "svx-beach-058",
    "¿Hay un punto de primeros auxilios?": "svx-beach-059",
    "¿Me puede dar una tirita?": "svx-beach-060",
    "¿Hay agua potable por aquí?": "svx-beach-061",
    "¿Dónde puedo beber agua por aquí?": "svx-beach-062",
    "¿Puedo dejar la bolsa aquí?": "svx-beach-063",
    "¿Me cuidarías la toalla un momento?": "svx-beach-064",
    "¿Hay una tienda de recuerdos aquí?": "svx-beach-065",
    "¿Cuánto cuesta el alquiler del flotador?": "svx-beach-066",
    "¿Tenéis flotadores para niños?": "svx-beach-067",
    "¿Cuánto cuesta el kayak por hora?": "svx-beach-068",
    "¿Hay que firmar algún papel por el kayak?": "svx-beach-069",
    "¿Dónde está el embarcadero?": "svx-beach-070",
    "¿Sirven comida en el chiringuito a mediodía?": "svx-beach-071",
    "¿Puedo reservar una mesa en primera línea?": "svx-beach-072",
    "¿Hay una zona de juegos para niños?": "svx-beach-073",
    "¿Dónde está el parque infantil?": "svx-beach-074",
    "¿Hay un sitio para cambiar al bebé?": "svx-beach-075",
    "¿Hay una fuente para lavarse los pies?": "svx-beach-076",
    "¿Dónde puedo alquilar una moto de agua?": "svx-beach-077",
    "¿Cuánto cuesta diez minutos de moto de agua?": "svx-beach-078",
    "¿Hay turno disponible esta tarde?": "svx-beach-079",
    "¿Hay viento fuerte por la tarde?": "svx-beach-080",
    "¿Se puede hacer vela hoy?": "svx-beach-081",
    "¿Hay clases de windsurf?": "svx-beach-082",
    "¿Dónde está la escuela de vela?": "svx-beach-083",
    "¿Cuánto cuesta el curso de un día?": "svx-beach-084",
    "¿El curso incluye el material?": "svx-beach-085",
    "¿Dónde puedo comprar escarpines?": "svx-beach-086",
    "¿Hay una farmacia abierta cerca?": "svx-beach-087",
    "¿Dónde está el puesto de la Cruz Roja?": "svx-beach-088",
    "¿Hay libros para leer en la playa?": "svx-beach-089",
    "¿Dónde está la biblioteca de la playa?": "svx-beach-090",
    "¿Es seguro bañarse con niños?": "svx-beach-091",
    "¿Dónde está lo más hondo?": "svx-beach-092",
    "¿Hay una boya para delimitar la zona?": "svx-beach-093",
    "¿Se puede pescar desde las rocas?": "svx-beach-094",
    "¿Dónde están las mejores vistas?": "svx-beach-095",
    "¿A qué hora es la puesta de sol?": "svx-beach-096",
    "¿Hay una cala preferida por los locales?": "svx-beach-097",
    "¿Hay un camino hasta la cala escondida?": "svx-beach-098",
    "¿Hay bus lanzadera a la playa?": "svx-beach-099",
    "¿Dónde toma el bus lanzadera?": "svx-beach-100",
    "¿Hasta qué hora reparten?": "svx-delivery-006",
    "Quiero hacer un pedido a domicilio.": "svx-delivery-007",
    "¿Puedo pedir por la aplicación?": "svx-delivery-008",
    "¿Tienen una aplicación para pedir?": "svx-delivery-009",
    "¿Me lo pueden traer a las nueve?": "svx-delivery-010",
    "¿Puedo elegir la hora de entrega?": "svx-delivery-011",
    "¿Puedo pagar al repartidor?": "svx-delivery-012",
    "¿Se puede pagar con tarjeta al llegar?": "svx-delivery-013",
    "Quiero pagar en efectivo al repartidor.": "svx-delivery-014",
    "¿Me lo puede dejar en la portería?": "svx-delivery-015",
    "¿Puede subir hasta mi puerta?": "svx-delivery-016",
    "¿Me avisan cuando llegue el repartidor?": "svx-delivery-017",
    "¿Me puede llamar al llegar?": "svx-delivery-018",
    "El portero automático no funciona.": "svx-delivery-019",
    "Llame al timbre de abajo.": "svx-delivery-020",
    "Toque el timbre del segundo piso.": "svx-delivery-021",
    "El código del portal es el 2 4 5.": "svx-delivery-022",
    "Deje la bolsa en la puerta, por favor.": "svx-delivery-023",
    "Falta una bebida en el pedido.": "svx-delivery-024",
    "Este pedido no es el mío.": "svx-delivery-025",
    "Creo que se han equivocado de pedido.": "svx-delivery-026",
    "¿Me puede cambiar esto por otra cosa?": "svx-delivery-027",
    "No quiero cebolla, por favor.": "svx-delivery-028",
    "Tengo alergia a los frutos secos.": "svx-delivery-029",
    "No puedo comer marisco por alergia.": "svx-delivery-030",
    "¿El plato lleva gluten?": "svx-delivery-031",
    "¿Esta salsa es picante?": "svx-delivery-032",
    "¿Me lo puede poner aparte?": "svx-delivery-033",
    "¿Me lo pone sin sal?": "svx-delivery-034",
    "¿Pueden calentar esto un poco más?": "svx-delivery-035",
    "La comida ha llegado fría.": "svx-delivery-036",
    "El pedido ha llegado con la bolsa rota.": "svx-delivery-037",
    "El pedido ha llegado muy tarde.": "svx-delivery-038",
    "¿Puedo cancelar el pedido todavía?": "svx-delivery-039",
    "¿Me devuelven el dinero de este pedido?": "svx-delivery-040",
    "Quiero reclamar una comida que falta.": "svx-delivery-041",
    "¿Dónde puedo ver el seguimiento?": "svx-delivery-042",
    "¿El repartidor está de camino?": "svx-delivery-043",
    "¿Cuánto tarda el repartidor en llegar?": "svx-delivery-044",
    "¿El repartidor viene en moto?": "svx-delivery-045",
    "¿Tienen reparto sostenible en bicicleta?": "svx-delivery-046",
    "¿Puedo dejar una propina al repartidor?": "svx-delivery-047",
    "¿Se puede pedir para recoger en tienda?": "svx-delivery-048",
    "Vengo a recoger un pedido a nombre de Ana.": "svx-delivery-049",
    "¿Está listo el pedido para llevar?": "svx-delivery-050",
    "¿Me lo puede poner en una bolsa de papel?": "svx-delivery-051",
    "¿Tiene una caja más grande para llevar?": "svx-delivery-052",
    "¿Me pone un táper aparte?": "svx-delivery-053",
    "¿Cuánto cuesta el envase?": "svx-delivery-054",
    "¿Puedo devolver el envase?": "svx-delivery-055",
    "¿El reparto llega al centro de la ciudad?": "svx-delivery-056",
    "¿Reparten a las afueras?": "svx-delivery-057",
    "¿Cuál es la zona de reparto?": "svx-delivery-058",
    "¿Tienen servicio de reparto hoy?": "svx-delivery-059",
    "¿El reparto está disponible ahora?": "svx-delivery-060",
    "Acabo de hacer un pedido por internet.": "svx-delivery-061",
    "No encuentro mi pedido en la aplicación.": "svx-delivery-062",
    "El número de seguimiento no funciona.": "svx-delivery-063",
    "¿Me puede dar el número de pedido?": "svx-delivery-064",
    "¿Me puede confirmar la dirección de entrega?": "svx-delivery-065",
    "La dirección está mal en la aplicación.": "svx-delivery-066",
    "El número de la casa está mal en la aplicación.": "svx-delivery-067",
    "Vivo en el tercer piso, puerta B.": "svx-delivery-068",
    "Es el portal azul junto al banco.": "svx-delivery-069",
    "Hay un ascensor al fondo del portal.": "svx-delivery-070",
    "¿Me lo pueden dejar con el portero?": "svx-delivery-071",
    "¿El reparto incluye cubiertos?": "svx-delivery-072",
    "¿Me manda servilletas, por favor?": "svx-delivery-073",
    "¿Me puede añadir un refresco?": "svx-delivery-074",
    "¿Puedo añadir algo al pedido?": "svx-delivery-075",
    "¿Cuánto tarda la preparación?": "svx-delivery-076",
    "¿Ya ha salido el repartidor?": "svx-delivery-077",
    "¿Me avisan cuando salga el pedido?": "svx-delivery-078",
    "¿El pedido llegará caliente?": "svx-delivery-079",
    "¿El reparto se hace en caja térmica?": "svx-delivery-080",
    "¿Puedo pedir comida para más tarde?": "svx-delivery-081",
    "Quiero programar un pedido para mañana.": "svx-delivery-082",
    "¿Puedo recoger el pedido en la puerta?": "svx-delivery-083",
    "¿Tienen una promoción para el primer pedido?": "svx-delivery-084",
    "¿Hay un cupón disponible hoy?": "svx-delivery-085",
    "¿El envío es el mismo día?": "svx-delivery-086",
    "¿Puedo pedir dos bebidas en el mismo pedido?": "svx-delivery-087",
    "¿Me puede partir la pizza en porciones?": "svx-delivery-088",
    "¿Me lo pone sin hielo, por favor?": "svx-delivery-089",
    "¿Me lo puede poner con hielo aparte?": "svx-delivery-090",
    "¿Me puede dar la factura del pedido?": "svx-delivery-091",
    "¿Me puede enviar la factura por correo?": "svx-delivery-092",
    "¿Aceptan billetes de cincuenta?": "svx-delivery-093",
    "¿Tiene cambio de veinte?": "svx-delivery-094",
    "¿Me puede cambiar el pedido por otro menú?": "svx-delivery-095",
    "¿El repartidor lleva datáfono?": "svx-delivery-096",
    "¿Puedo pagar por transferencia?": "svx-delivery-097",
    "¿Hay una comisión por pago con tarjeta?": "svx-delivery-098",
    "¿Me puede confirmar que ha salido el pedido?": "svx-delivery-099",
    "¿Puedo hablar con el repartidor?": "svx-delivery-100",
    "¿Cuánto cuesta la visita al veterinario?": "svx-pet-006",
    "¿La consulta incluye el tratamiento?": "svx-pet-007",
    "¿Qué vacunas necesita mi cachorro?": "svx-pet-008",
    "¿Cuándo toca la vacuna anual?": "svx-pet-009",
    "¿Le puedo dar la pastilla con comida?": "svx-pet-010",
    "¿Hay jarabe para la tos del perro?": "svx-pet-011",
    "¿Mi perro necesita un collar isabelino?": "svx-pet-012",
    "¿Cuánto cuesta el baño y corte?": "svx-pet-013",
    "¿Puedo bañar a mi perro aquí?": "svx-pet-014",
    "¿Qué champú es bueno para mi perro?": "svx-pet-015",
    "Mi gato tiene pulgas.": "svx-pet-016",
    "¿Tienen pipetas para gatos?": "svx-pet-017",
    "¿Cada cuánto se pone la pipeta?": "svx-pet-018",
    "¿Hay gusano en el perro?": "svx-pet-019",
    "¿Qué comida es mejor para mi perro?": "svx-pet-020",
    "¿Cuánta comida debo darle al día?": "svx-pet-021",
    "¿Hay pienso para gatos mayores?": "svx-pet-022",
    "¿Es normal que el perro beba mucha agua?": "svx-pet-023",
    "Mi perro ha comido chocolate.": "svx-pet-024",
    "Mi gato ha tragado un hilo.": "svx-pet-025",
    "¿Es grave si el perro vomita dos veces?": "svx-pet-026",
    "¿Qué hago si el perro no respira bien?": "svx-pet-027",
    "¿Tienen servicio de urgencias 24 horas?": "svx-pet-028",
    "¿Dónde está el hospital veterinario más cercano?": "svx-pet-029",
    "¿Puede quedarse la mascota en la clínica?": "svx-pet-030",
    "¿Cuánto cuesta dejar a la mascota una noche?": "svx-pet-031",
    "¿Tienen guardería para perros?": "svx-pet-032",
    "¿Se pueden llevar perros a la playa?": "svx-pet-033",
    "¿Hay una zona canina en el parque?": "svx-pet-034",
    "¿Dónde está el parque para perros?": "svx-pet-035",
    "¿Puedo entrar con mi perro en el autobús?": "svx-pet-036",
    "¿Se admiten mascotas en el tren?": "svx-pet-037",
    "¿Necesita mi perro un billete aparte?": "svx-pet-038",
    "¿Puede venir el perro conmigo en el taxi?": "svx-pet-039",
    "¿Dónde puedo dejar a mi perro mientras compro?": "svx-pet-040",
    "¿Tienen una bolsa para los excrementos?": "svx-pet-041",
    "¿Hay una papelera para la bolsa del perro?": "svx-pet-042",
    "¿Se puede pasear suelto al perro?": "svx-pet-043",
    "¿El perro puede ir sin correa en la playa?": "svx-pet-044",
    "¿Hay peluquería canina cerca?": "svx-pet-045",
    "¿Cuánto cuesta el corte de pelo del perro?": "svx-pet-046",
    "¿Pueden cortarle el pelo bastante corto?": "svx-pet-047",
    "¿El perro está tranquilo en la peluquería?": "svx-pet-048",
    "¿Cuánto tarda el corte?": "svx-pet-049",
    "¿Dónde puedo adoptar un gatito?": "svx-pet-050",
    "¿Tienen animales en adopción?": "svx-pet-051",
    "¿Qué papeles hacen falta para adoptar?": "svx-pet-052",
    "¿El animal viene vacunado?": "svx-pet-053",
    "¿Está esterilizado?": "svx-pet-054",
    "¿Dónde está la protectora más cercana?": "svx-pet-055",
    "¿Puedo ser voluntario en la protectora?": "svx-pet-056",
    "¿Qué gastos tiene un perro al mes?": "svx-pet-057",
    "¿Cuánto cuesta el chip del perro?": "svx-pet-058",
    "¿Hay que registrar al perro en el ayuntamiento?": "svx-pet-059",
    "¿Dónde se registra un animal de compañía?": "svx-pet-060",
    "¿Necesito una licencia para mi perro?": "svx-pet-061",
    "¿Qué tamaño tiene que tener el transportín?": "svx-pet-062",
    "¿Cuánto pesa mi perro?": "svx-pet-063",
    "¿Cuánto hay que pasear al perro al día?": "svx-pet-064",
    "¿Es normal que el perro jadee tanto?": "svx-pet-065",
    "¿El perro puede tomar agua fría?": "svx-pet-066",
    "¿Qué hago si el perro no para de rascarse?": "svx-pet-067",
    "¿Hay algún remedio para la ansiedad del perro?": "svx-pet-068",
    "¿Puedo darle un hueso al perro?": "svx-pet-069",
    "¿Qué juguete es seguro para el perro?": "svx-pet-070",
    "¿Puedo dejar al perro con el vecino?": "svx-pet-071",
    "¿Hay una residencia canina cerca?": "svx-pet-072",
    "¿Cuánto cuesta la residencia por semana?": "svx-pet-073",
    "¿Necesito la cartilla de vacunas para la residencia?": "svx-pet-074",
    "¿Puede venir el gato a la consulta mañana?": "svx-pet-075",
    "¿Tienen jaula para el gato durante el examen?": "svx-pet-076",
    "¿Se puede pagar con tarjeta en la clínica?": "svx-pet-077",
    "¿Me puede dar la factura del veterinario?": "svx-pet-078",
    "¿Hay una farmacia con productos para mascotas?": "svx-pet-079",
    "¿Tienen antiparasitarios de la marca que busco?": "svx-pet-080",
    "¿Dónde puedo bañar a mi gato?": "svx-pet-081",
    "¿Hay una peluquería que atienda gatos?": "svx-pet-082",
    "¿Puede viajar el perro conmigo a otro país?": "svx-pet-083",
    "¿Qué documentos necesita el perro para viajar?": "svx-pet-084",
    "¿Tiene el perro el microchip?": "svx-pet-085",
    "¿Me puede leer el microchip del perro?": "svx-pet-086",
    "¿Hay que actualizar los datos del chip?": "svx-pet-087",
    "¿Se puede registrar el cambio de dueño del chip?": "svx-pet-088",
    "¿Dónde puedo comprar una caja de transporte para gatos?": "svx-pet-089",
    "¿Y si el perro se pierde en el parque?": "svx-pet-090",
    "¿Hay un servicio de socorro de animales?": "svx-pet-091",
    "¿Mi gato puede tomar leche?": "svx-pet-092",
    "¿Cuánto debe caminar un cachorro?": "svx-pet-093",
    "¿Hay clase de cachorros en el centro canino?": "svx-pet-094",
    "¿Se puede llevar el perro a la terraza del bar?": "svx-pet-095",
    "¿Tienen un cuenco de agua para el perro?": "svx-pet-096",
    "¿Se admiten gatos en el albergue?": "svx-pet-097",
    "¿Tiene mi perro que ir con correa en el centro?": "svx-pet-098",
    "¿Puedo darle jamón al perro?": "svx-pet-099",
    "¿Es bueno darle de comer de la mesa?": "svx-pet-100",
    "¿La ponen en versión original?": "svx-cinema-006",
    "¿Tiene subtítulos en inglés?": "svx-cinema-007",
    "¿Qué asientos quedan para esta noche?": "svx-cinema-008",
    "¿Puedo ver el plano de la sala?": "svx-cinema-009",
    "Quiero dos entradas para la sesión de las nueve.": "svx-cinema-010",
    "¿Cuánto cuesta la entrada de adulto?": "svx-cinema-011",
    "¿Hay descuento para estudiantes universitarios?": "svx-cinema-012",
    "¿Hay día del espectador?": "svx-cinema-013",
    "¿Los miércoles cuestan menos?": "svx-cinema-014",
    "¿Hay precio reducido para mayores?": "svx-cinema-015",
    "¿Los niños de seis años pagan entrada?": "svx-cinema-016",
    "¿Puedo comprar las entradas por internet?": "svx-cinema-017",
    "¿Cómo recojo las entradas compradas online?": "svx-cinema-018",
    "¿Me puede dar la entrada en el móvil?": "svx-cinema-019",
    "¿Puedo elegir butaca al comprar?": "svx-cinema-020",
    "¿Hay butacas juntas para tres?": "svx-cinema-021",
    "¿Prefiere pasillo o centro?": "svx-cinema-022",
    "¿Quedan butacas en la fila de atrás?": "svx-cinema-023",
    "¿Dónde está la sala 4?": "svx-cinema-024",
    "¿Dónde están los servicios?": "svx-cinema-025",
    "¿Dónde venden las palomitas?": "svx-cinema-026",
    "¿Cuánto cuestan las palomitas grandes?": "svx-cinema-027",
    "¿Hay menú con bebida y palomitas?": "svx-cinema-028",
    "¿Se puede entrar con comida de casa?": "svx-cinema-029",
    "¿Venden bebidas sin alcohol?": "svx-cinema-030",
    "¿Dónde dejo la chaqueta?": "svx-cinema-031",
    "¿Tienen guardarropa en la entrada?": "svx-cinema-032",
    "¿Se pueden llevar mochilas?": "svx-cinema-033",
    "¿Las gafas 3D cuestan aparte?": "svx-cinema-034",
    "¿Hay que devolver las gafas 3D?": "svx-cinema-035",
    "¿La película es en 3D o en 2D?": "svx-cinema-036",
    "¿Hay función con audiodescripción?": "svx-cinema-037",
    "¿Hay sesión relajada para niños?": "svx-cinema-038",
    "¿Tienen subtítulos para personas sordas?": "svx-cinema-039",
    "¿Se puede entrar tarde a la sala?": "svx-cinema-040",
    "¿Puedo salir a mitad de la película?": "svx-cinema-041",
    "¿Cuántos tráilers ponen antes?": "svx-cinema-042",
    "¿Se apaga la luz a la hora exacta?": "svx-cinema-043",
    "¿Dónde está la salida de emergencia?": "svx-cinema-044",
    "¿Hay una sala más pequeña?": "svx-cinema-045",
    "¿La sala tiene aire acondicionado?": "svx-cinema-046",
    "¿Hace falta abrigo en la sala?": "svx-cinema-047",
    "¿Se puede hacer fotos en la sala?": "svx-cinema-048",
    "¿Se puede grabar con el móvil?": "svx-cinema-049",
    "¿Hay pausa en medio de la película?": "svx-cinema-050",
    "¿Dónde venden los helados?": "svx-cinema-051",
    "¿Puedo cambiar la entrada para otro día?": "svx-cinema-052",
    "¿Me devuelven la entrada si la suspenden?": "svx-cinema-053",
    "¿Qué hago si la película se corta?": "svx-cinema-054",
    "La imagen no está bien enfocada.": "svx-cinema-055",
    "El sonido está muy bajo.": "svx-cinema-056",
    "¿Puede cambiar de sitio a alguien?": "svx-cinema-057",
    "Alguien habla en voz alta.": "svx-cinema-058",
    "¿Hay sitio libre aquí?": "svx-cinema-059",
    "Perdón, este asiento es el mío.": "svx-cinema-060",
    "¿Me hace sitio, por favor?": "svx-cinema-061",
    "¿Dónde está el cine más cercano?": "svx-cinema-062",
    "¿Hay un cine con versión original cerca?": "svx-cinema-063",
    "¿Cuál es el cine más nuevo de la ciudad?": "svx-cinema-064",
    "¿Se puede reservar una butaca en especial?": "svx-cinema-065",
    "¿Hay sesión matinal?": "svx-cinema-066",
    "¿La sesión de tarde empieza a las cuatro?": "svx-cinema-067",
    "¿Cuánto ha costado ver la película?": "svx-cinema-068",
    "¿Me recomienda esta película?": "svx-cinema-069",
    "¿Qué película es mejor esta semana?": "svx-cinema-070",
    "¿Cuál es la película en cartelera?": "svx-cinema-071",
    "¿La película tiene escenas violentas?": "svx-cinema-072",
    "¿Es apta para niños de ocho años?": "svx-cinema-073",
    "¿Qué edad recomendada tiene?": "svx-cinema-074",
    "¿Hay una sesión para familias?": "svx-cinema-075",
    "¿Hay teatro en el mismo edificio?": "svx-cinema-076",
    "¿Hay una obra de teatro esta noche?": "svx-cinema-077",
    "¿Dónde se compran las entradas del teatro?": "svx-cinema-078",
    "¿El teatro tiene programa de mano?": "svx-cinema-079",
    "¿Hay un bar en el teatro?": "svx-cinema-080",
    "¿Dónde está el palco del teatro?": "svx-cinema-081",
    "¿Dónde está el palco?": "svx-cinema-082",
    "¿La ópera se subtitula?": "svx-cinema-083",
    "¿Hay que apagar el móvil?": "svx-cinema-084",
    "¿Cómo se llega al cine en metro?": "svx-cinema-085",
    "¿Hay aparcamiento cerca del cine?": "svx-cinema-086",
    "¿Está abierta la taquilla a esta hora?": "svx-cinema-087",
    "¿Se puede comprar la entrada en la máquina?": "svx-cinema-088",
    "¿Se puede pagar con tarjeta en la taquilla?": "svx-cinema-089",
    "¿Hay cola para la taquilla?": "svx-cinema-090",
    "¿Cuánto tiempo hay que esperar en la cola?": "svx-cinema-091",
    "¿Hay una taquilla para recoger reservas?": "svx-cinema-092",
    "¿Han cerrado la sala pequeña?": "svx-cinema-093",
    "¿Hay una promoción para dos entradas?": "svx-cinema-094",
    "¿Hay ofertas para el cumpleaños?": "svx-cinema-095",
    "¿Se puede celebrar un cumpleaños aquí?": "svx-cinema-096",
    "¿Hay una visita guiada al cine?": "svx-cinema-097",
    "¿Se puede alquilar la sala para un evento?": "svx-cinema-098",
    "¿Hay proyecciones en la azotea?": "svx-cinema-099",
    "¿Y las entradas para el festival de cine?": "svx-cinema-100",
    "¿Funciona con monedas o con tarjeta?": "svx-laundry-006",
    "¿Tienen cambio para las máquinas?": "svx-laundry-007",
    "¿Dónde puedo cambiar monedas?": "svx-laundry-008",
    "¿Qué máquina está libre?": "svx-laundry-009",
    "¿Cuánto tarda el programa corto?": "svx-laundry-010",
    "¿Cuánto dura el secado?": "svx-laundry-011",
    "¿Hay programa de agua fría?": "svx-laundry-012",
    "¿Se puede lavar lana en esta máquina?": "svx-laundry-013",
    "¿Hay programa para ropa delicada?": "svx-laundry-014",
    "¿Hay que separar la ropa de color?": "svx-laundry-015",
    "¿Puedo lavar edredones aquí?": "svx-laundry-016",
    "¿La máquina de diez kilos está libre?": "svx-laundry-017",
    "¿Cuánto detergente le pongo?": "svx-laundry-018",
    "¿Hay detergente en la máquina?": "svx-laundry-019",
    "¿Dónde compro detergente?": "svx-laundry-020",
    "¿Cuánto cuesta el paquete de detergente?": "svx-laundry-021",
    "¿Tienen suavizante?": "svx-laundry-022",
    "¿Dónde está el dosificador de suavizante?": "svx-laundry-023",
    "¿Se puede pagar en efectivo?": "svx-laundry-024",
    "¿Qué cocinaste para la cena después de clase?": "px-b-336-ex1",
    "¿Dónde puedo tomar un taxi hasta el hotel?": "px-t-361-ex1",
    "Espero trabajar con usted en los términos del contrato.": "px-p-421-ex1",
    "Estaba ocupada después de clase.": "px-b-337-ex1",
    "¿Cuál es el camino más rápido al aeropuerto a las 5:15?": "px-t-362-ex1",
    "¿Puedo pedirle consejo sobre el nuevo proyecto?": "px-p-422-ex1",
    "Estabas emocionado después del almuerzo.": "px-b-338-ex1",
    "¿El metro va al aeropuerto?": "px-t-363-ex1",
    "Tus consejos sobre el horario serían de gran ayuda.": "px-p-423-ex1",
    "Tenía sueño después de cenar.": "px-b-339-ex1",
    "¿Qué tan temprano debo salir para el vuelo temprano?": "px-t-364-ex1",
    "¿Le importaría compartir su opinión sobre los términos del contrato?": "px-p-424-ex1",
    "Acabo de ver una película.": "px-b-340-ex1",
    "¿Es 12 B7?": "px-t-365-ex1",
    "Gracias por tomar la iniciativa en el nuevo proyecto.": "px-p-425-ex1",
    "Ya caminé a casa.": "px-b-341-ex1",
    "¿Hay un cajero automático cerca del parque?": "px-t-366-ex1",
    "Le agradezco que haya hecho la presentación al director del proyecto.": "px-p-426-ex1",
    "Tardaron diez minutos en reservar una mesa.": "px-b-342-ex1",
    "¿Hay algún cargo por retirar diez dólares?": "px-t-367-ex1",
    "Sería un honor que el cliente se uniera al presupuesto.": "px-p-427-ex1",
    "Se necesitan dos horas para comprar alimentos.": "px-b-343-ex1",
    "¿Aceptas efectivo?": "px-t-368-ex1",
    "Lamento no haberte visto en la estación durante el presupuesto.": "px-p-428-ex1",
    "Nunca he visto esa película.": "px-b-344-ex1",
    "¿Dónde puedo encontrar una casa de cambio cerca del supermercado?": "px-t-369-ex1",
    "Espero que podamos trabajar juntos en el cronograma.": "px-p-429-ex1",
    "¿Alguna vez conociste a tu hermano?": "px-b-345-ex1",
    "¿Cuál es el tipo de cambio de dólares estadounidenses?": "px-t-370-ex1",
    "¿Podría hablar con el equipo de ventas, por favor?": "px-p-430-ex1",
    "Ya olvidé mi contraseña.": "px-b-346-ex1",
    "¿Hay un banco cerca del río?": "px-t-371-ex1",
    "¿Es este el número correcto para el diseñador?": "px-p-431-ex1",
    "Aún no he empezado un nuevo trabajo.": "px-b-347-ex1",
    "¿Puedo pagar con yenes japoneses?": "px-t-372-ex1",
    "Soy Nora llamando sobre el plan de contratación.": "px-p-432-ex1",
    "He comprado un coche antes.": "px-b-348-ex1",
    "¿Existe una comisión por cambiar el dong vietnamita?": "px-t-373-ex1",
    "Llamo por la hoja de presupuesto. ¿Es ahora un buen momento?": "px-p-433-ex1",
    "¿Cuándo sacaste a pasear al perro?": "px-b-349-ex1",
    "¿Podría conseguir algunos billetes pequeños de veinte dólares?": "px-t-374-ex1",
    "¿Es ahora un buen momento para hablar de los términos del contrato?": "px-p-434-ex1",
    "¿Con quién conociste a un amigo?": "px-b-350-ex1",
    "¿Aceptas euros en este supermercado?": "px-t-375-ex1",
    "Te llamaré en unos minutos sobre el nuevo proyecto.": "px-p-435-ex1",
    "¿Por qué enviaste un mensaje de texto?": "px-b-351-ex1",
    "¿Dónde puedo comprar una tarjeta SIM para Vietnam?": "px-t-376-ex1",
    "¿Podrías esperar un momento mientras reviso el informe?": "px-p-436-ex1",
    "Me olvidé de leer un libro.": "px-b-352-ex1",
    "¿Cuánto cuesta una tarjeta SIM por una semana?": "px-t-377-ex1",
    "Déjame transferirte al proveedor sobre el presupuesto.": "px-p-437-ex1",
    "Me acordé de tocar la guitarra.": "px-b-353-ex1",
    "¿Hay wifi en el banco?": "px-t-378-ex1",
    "Creo que nos interrumpieron mientras hablábamos del calendario.": "px-p-438-ex1",
    "Intenté levantarme temprano pero no pude.": "px-b-354-ex1",
    "¿Cuál es la contraseña del wifi en la playa?": "px-t-379-ex1",
    "Perdón, ¿podrías repetir esa parte de la factura?": "px-p-439-ex1",
    "¿Cómo sueles llegar al hotel?": "px-b-355-ex1",
    "¿Funciona bien el wifi en la oficina?": "px-t-380-ex1",
    "La línea es un poco confusa. ¿Podrías repetir los términos del contrato?": "px-p-440-ex1",
    "¿Cuánto tiempo se tarda en llegar al parque?": "px-b-356-ex1",
    "¿Cómo me conecto al wifi del hotel?": "px-t-381-ex1",
    "¿Podrías hablar un poco más despacio sobre el nuevo proyecto?": "px-p-441-ex1",
    "¿A qué distancia está el supermercado de aquí?": "px-b-357-ex1",
    "¿Puedo cargar mi teléfono en el centro?": "px-t-382-ex1",
    "Lo siento, tengo otra llamada sobre la hoja de presupuesto.": "px-p-442-ex1",
    "¿Con qué frecuencia te duchas los fines de semana?": "px-b-358-ex1",
    "¿Hay una toma de corriente cerca de la estación?": "px-t-383-ex1",
    "¿Podrías enviarme un mensaje sobre el horario después de nuestra llamada?": "px-p-443-ex1",
    "¿A qué hora empieza la boda?": "px-b-359-ex1",
    "¿Dónde puedo comprar un cargador para mi pasaporte?": "px-t-384-ex1",
    "Le enviaré un resumen rápido de nuestra llamada sobre los términos del contrato.": "px-p-444-ex1",
    "¿A qué hora termina la entrevista?": "px-b-360-ex1",
    "¿El hotel tiene teléfono público?": "px-t-385-ex1",
    "¿Puedo llamarte a las 7 de la mañana para discutir el plan de contratación?": "px-p-445-ex1",
    "¿Cuándo exactamente es el juego?": "px-b-361-ex1",
    "¿Puedo hacer una llamada internacional desde el parque?": "px-t-386-ex1",
    "Haré que el director del proyecto se una a la llamada sobre la fecha de lanzamiento.": "px-p-446-ex1",
    "¿Dónde está la presentación?": "px-b-362-ex1",
    "¿Cuánto cuesta el roaming internacional por un mes?": "px-t-387-ex1",
    "¿El cliente está disponible para la llamada sobre el plan de contratación?": "px-p-447-ex1",
    "¿Vas a la reunión?": "px-b-363-ex1",
    "¿Recomiendas alguna aplicación de traducción para coreano?": "px-t-388-ex1",
    "Llamo para dar seguimiento al informe.": "px-p-448-ex1",
    "¿Quieres ir a la boda?": "px-b-364-ex1",
    "¿Podrías escribirlo en una aplicación de mapas?": "px-t-389-ex1",
    "Llamo para confirmar nuestra cita sobre el nuevo proyecto.": "px-p-449-ex1",
    "Voy a la entrevista después del almuerzo.": "px-b-365-ex1",
    "¿Funciona aquí una aplicación de transporte compartido?": "px-t-390-ex1",
    "¿Puedo dejar un mensaje al equipo de ventas sobre el presupuesto?": "px-p-450-ex1",
    "No voy a ir al juego.": "px-b-366-ex1",
    "¿Puedo usar una aplicación meteorológica para llegar a la biblioteca?": "px-t-391-ex1",
    "Por favor, dígale al diseñador que llamé por la agenda.": "px-p-451-ex1",
    "¿Estás disponible para la presentación?": "px-b-367-ex1",
    "¿Dónde puedo lavar la ropa cerca del supermercado?": "px-t-392-ex1",
    "¿Podrías devolverme la llamada sobre la factura cuando puedas?": "px-p-452-ex1",
    "¿Cuál es la forma más fácil de arreglar mi bicicleta?": "px-b-368-ex1",
    "¿Cuánto cuesta lavar la ropa en el banco?": "px-t-393-ex1",
    "Intenté llamar antes para consultar el horario. Reprogramemos la cita.": "px-p-453-ex1",
    "¿Cómo debo llamar a un taxi después del almuerzo?": "px-b-369-ex1",
    "¿Hay alguna peluquería cerca de la playa?": "px-t-394-ex1",
    "Gracias por atender mi llamada sobre los términos del contrato.": "px-p-454-ex1",
    "¿Necesito revisar mi correo electrónico después de cenar?": "px-b-370-ex1",
    "¿Dónde puedo cortarme el pelo cerca de la oficina?": "px-t-395-ex1",
    "Fue bueno hablar contigo sobre el nuevo proyecto.": "px-p-455-ex1",
    "¿Tengo que salir a caminar los fines de semana?": "px-b-371-ex1",
    "¿Hay alguna oficina de correos cerca del centro?": "px-t-396-ex1",
    "Te dejaré ir. Gracias por tu tiempo en el programa.": "px-p-456-ex1",
    "¿Sabes dónde puedo preparar la cena?": "px-b-372-ex1",
    "¿Cuánto cuesta enviar un mapa a Tailandia?": "px-t-397-ex1",
    "¿Podrías repetir eso, un poco más lento, sobre un error de facturación?": "px-p-457-ex1",
    "¿Dónde puedo comprar bocadillos?": "px-b-373-ex1",
    "¿Dónde puedo comprar estampillas para México?": "px-t-398-ex1",
    "¿Cómo puedo comunicarme mejor con usted sobre los términos del contrato: por teléfono o por correo electrónico?": "px-p-458-ex1",
    "¿Dónde puedo encontrar baterías?": "px-b-374-ex1",
    "¿Puedo enviar un paquete a España desde aquí?": "px-t-399-ex1",
    "¿Cómo estuvo tu fin de semana? ¿Algo bueno?": "px-p-459-ex1",
    "¿A quién puedo preguntar sobre el informe?": "px-b-375-ex1",
    "¿Hay algún gimnasio cerca de la estación?": "px-t-400-ex1",
    "¿Has desayunado bien?": "px-p-460-ex1",
    "¿Qué significan mis gafas?": "px-b-376-ex1",
    "¿Dónde puedo alquilar una toalla para jugar al fútbol?": "px-t-401-ex1",
    "¿Vas a hacer algo esta noche después del trabajo?": "px-p-461-ex1",
    "¿Cómo se escribe mis auriculares?": "px-b-377-ex1",
    "Perdí mi cargador en la biblioteca.": "px-t-402-ex1",
    "¿Cómo va el nuevo proyecto de tu lado?": "px-p-462-ex1",
    "¿Puedes escribirmelo?": "px-b-378-ex1",
    "Dejé mis gafas en la farmacia.": "px-t-403-ex1",
    "¿Día ocupado con la hoja de presupuesto?": "px-p-463-ex1",
    "¿Puedes hablar un poco más lento?": "px-b-379-ex1",
    "¿Alguien ha encontrado mis auriculares cerca del museo?": "px-t-404-ex1",
    "¿Largo día trabajando según el cronograma?": "px-p-464-ex1",
    "Creo que no dormí bien.": "px-b-380-ex1",
    "Alguien sacó mi billetera de mi bolso.": "px-t-405-ex1",
    "Tómese un breve descanso después de terminar el informe.": "px-p-465-ex1",
    "Quizás me salté el almuerzo.": "px-b-381-ex1",
    "Me robaron el pasaporte en el centro comercial.": "px-t-406-ex1",
    "Tomemos un café después de terminar los términos del contrato.": "px-p-466-ex1",
    "No estoy seguro, pero caminé mucho.": "px-b-382-ex1",
    "¿Dónde está la comisaría de policía cerca del hotel?": "px-t-407-ex1",
    "¡Deberíamos celebrar después de cerrar la factura!": "px-p-467-ex1",
    "De hecho, estoy conociendo gente nueva.": "px-b-383-ex1",
    "¿Puedo hacer una denuncia policial por mi cargador?": "px-t-408-ex1",
    "¡Felicitaciones nuevamente por el nuevo proyecto!": "px-p-468-ex1",
    "Lo siento, pero ya casi se me acaba el tiempo.": "px-b-384-ex1",
    "Necesito ayuda con un pasaporte perdido.": "px-t-409-ex1",
    "Espero que te sientas mejor después de un conflicto de programación.": "px-p-469-ex1",
    "Bueno, no dormí bien.": "px-b-385-ex1",
    "¿Podrías ayudarme con una llave perdida?": "px-t-410-ex1",
    "¿Cómo estuvo tu viaje a Busan?": "px-p-470-ex1",
    "Por cierto, me salté el almuerzo.": "px-b-386-ex1",
    "¿Hay alguien que hable francés en la biblioteca?": "px-t-411-ex1",
    "¿Cómo estuvo el clima en Tokio?": "px-p-471-ex1",
    "Espero haber caminado mucho.": "px-b-387-ex1",
    "¿Podrías llamar a mi jefe por mí?": "px-t-412-ex1",
    "Espero que lo hayas pasado muy bien en Sydney.": "px-p-472-ex1",
    "Estoy seguro de que estoy conociendo gente nueva.": "px-b-388-ex1",
    "Necesito comunicarme con mi hermana urgentemente.": "px-t-413-ex1",
    "¡Bienvenidos de nuevo desde Bangkok!": "px-p-473-ex1",
    "Me temo que casi se me acaba el tiempo.": "px-b-389-ex1",
    "Mi teléfono no funciona.": "px-t-414-ex1",
    "¿Descansaste algo después de Singapur?": "px-p-474-ex1",
    "Además no dormí bien.": "px-b-390-ex1",
    "¿Dónde puedo reparar una computadora portátil cerca de aquí?": "px-t-415-ex1",
    "¿Cómo estuvo la conferencia sobre el cronograma?": "px-p-475-ex1",
    "Pero me salté el almuerzo.": "px-b-391-ex1",
    "¿Podrías recomendarme un taller de reparación de cargadores?": "px-t-416-ex1",
    "¿Fue útil el taller sobre los términos del contrato?": "px-p-476-ex1",
    "Entonces caminé mucho.": "px-b-392-ex1",
    "Me he dejado la llave dentro de la habitación.": "px-t-417-ex1",
    "Escuché que diste una charla sobre el nuevo proyecto. ¿Cómo te fue?": "px-p-477-ex1",
    "Y luego estoy conociendo gente nueva.": "px-b-393-ex1",
    "¿Podrías llamar a un cerrajero al parque?": "px-t-418-ex1",
    "Parece mucho trabajo en cuanto al cronograma.": "px-p-478-ex1",
    "Aquí tienes una cámara.": "px-b-394-ex1",
    "Perdí mi vuelo a Sydney.": "px-t-419-ex1",
    "No olvide tomarse unas vacaciones después de los términos del contrato.": "px-p-479-ex1",
    "Aquí tienes tu café con leche.": "px-b-395-ex1",
    "Disculpe, ¿este es el supermercado?": "px-t-420-ex1",
    "¿Cómo sueles pasar la hora del almuerzo los martes?": "px-p-480-ex1",
    "Aquí tienes tus bolas de masa.": "px-b-396-ex1",
    "Disculpe, ¿trabaja aquí en el banco?": "px-t-421-ex1",
    "¿Algún buen plan para el jueves?": "px-p-481-ex1",
    "Quisiera un americano helado, por favor.": "px-b-397-ex1",
    "Perdón que te moleste, ¿hay alguna cafetería cerca de aquí?": "px-t-422-ex1",
    "¿Tienes algún plan para el sábado con tu compañero de cuarto?": "px-p-482-ex1",
    "¿Puedo tomar un batido?": "px-b-398-ex1",
    "¿Puedo preguntarte algo sobre Bangkok?": "px-t-423-ex1",
    "Espero que tengas un lunes relajante.": "px-p-483-ex1",
    "¿Puedo conseguir bibimbap, por favor?": "px-b-399-ex1",
    "¿Podrías vigilar mis gafas un momento?": "px-t-424-ex1",
    "Gracias por traer bocadillos para el nuevo proyecto.": "px-p-484-ex1",
    "Tomaré salmón a la parrilla.": "px-b-400-ex1",
    "¿Podrías decirme dónde encontrarme con un amigo?": "px-t-425-ex1",
    "Almorzaremos nuevamente después de terminar la hoja de presupuesto.": "px-p-485-ex1",
    "Tomaré un chocolate caliente.": "px-b-401-ex1",
    "¿Sabes dónde puedo enviar un mensaje de texto?": "px-t-426-ex1",
    "¿Podría recomendarnos un buen lugar para almorzar cerca del hotel?": "px-p-486-ex1",
    "No como lácteos.": "px-b-403-ex1",
    "¿Sabes dónde está la playa?": "px-t-427-ex1",
    "¿Hay una buena cafetería cerca del parque?": "px-p-487-ex1",
    "¿Podría conseguirlo sin cebolla?": "px-b-404-ex1",
    "¿Podrías ayudarme a leer este menú?": "px-t-428-ex1",
    "¿Qué está bien para almorzar en el supermercado?": "px-p-488-ex1",
    "¿Tiene queso?": "px-b-405-ex1",
    "¿Podrías traducirme esta nota?": "px-t-429-ex1",
    "¿Cómo va tu mañana hasta ahora con el informe?": "px-p-489-ex1",
    "¿Qué hay en el arroz frito?": "px-b-406-ex1",
    "¿Podrías escribirme esta etiqueta?": "px-t-430-ex1",
    "¿Casi has terminado el día con el horario?": "px-p-490-ex1",
    "Tomaré este paraguas.": "px-b-407-ex1",
    "¿Cómo se pronuncia este menú?": "px-t-431-ex1",
    "Que tengas buenas noches. Gracias por tu trabajo en los términos del contrato.": "px-p-491-ex1",
    "Tomaré una pizza de queso.": "px-b-408-ex1",
    "¿Es esta la cola para la oficina?": "px-t-432-ex1",
    "Disfruta tu día libre: te lo ganaste después del nuevo proyecto.": "px-p-492-ex1",
    "Eso es todo, gracias.": "px-b-409-ex1",
    "¿Estás en la fila para ir al centro?": "px-t-433-ex1",
    "¡Buena suerte con el horario de mañana!": "px-p-493-ex1",
    "Eso sería todo, gracias.": "px-b-410-ex1",
    "¿Este asiento está ocupado en la estación?": "px-t-434-ex1",
    "Déjame saber cómo van los términos del contrato.": "px-p-494-ex1",
    "Comeré aquí, por favor.": "px-b-411-ex1",
    "¿Podrías mover un poco tu teléfono?": "px-t-435-ex1",
    "Mañana me comunicaré contigo sobre el nuevo proyecto.": "px-p-495-ex1",
    "Lo llevaré para llevar, por favor.": "px-b-412-ex1",
    "¿Puedo pasarte hasta el hotel?": "px-t-436-ex1",
    "Fue un placer conocerte en el banco.": "px-p-496-ex1",
    "¿Estos panqueques son picantes?": "px-b-413-ex1",
    "¿Es esta tu primera vez en Singapur?": "px-t-437-ex1",
    "Realmente disfruté nuestra charla sobre el horario.": "px-p-497-ex1",
    "¿Estas albóndigas son vegetarianas?": "px-b-414-ex1",
    "¿Qué te parece Busan hasta ahora?": "px-t-438-ex1",
    "Gracias por compartir tu experiencia con los términos del contrato.": "px-p-498-ex1",
    "¿Tienes un café con leche?": "px-b-415-ex1",
    "¿Qué es lo que más te gusta de Tokio?": "px-t-439-ex1",
    "Ese es un gran punto sobre el nuevo proyecto: lo pensaré.": "px-p-499-ex1",
    "¿Tienes bibimbap?": "px-b-416-ex1",
    "¿Cuánto tiempo llevas viviendo en Sídney?": "px-t-440-ex1",
    "Recordaré tu consejo sobre el horario.": "px-p-500-ex1",
    "¿Tienes un paraguas?": "px-b-417-ex1",
    "¿Dónde recomiendas para el brunch en Nueva York?": "px-t-441-ex1",
    "¿Podría enviarme el enlace sobre los términos del contrato que discutimos?": "px-p-501-ex1",
    "Pagaré mediante pago móvil.": "px-b-418-ex1",
    "¿Cómo es el tiempo en Bangkok en mayo?": "px-t-442-ex1",
    "Te enviaré el enlace sobre el nuevo proyecto del que hablamos.": "px-p-502-ex1",
    "¿Puedo pagar mediante pago móvil?": "px-b-419-ex1",
    "¿Es enero un buen momento para visitar Seúl?": "px-t-443-ex1",
    "Tomemos un bocado después de la reunión sobre el horario.": "px-p-503-ex1",
    "Por favor quédese con el cambio.": "px-b-420-ex1",
    "¿Qué es lo mejor para comprar en Singapur?": "px-t-444-ex1",
    "¿Cómo está el tiempo para el miércoles?": "px-p-504-ex1",
    "Aquí tienes.": "px-b-421-ex1",
    "¿Busan es transitable para mi hermano?": "px-t-445-ex1",
    "Manténgase abrigado: parece frío por la mañana.": "px-p-505-ex1",
    "Ahí tienes.": "px-b-422-ex1",
    "¿Cuál es tu lugar favorito en Tokio?": "px-t-446-ex1",
    "¡Manténgase seco antes de trabajar!": "px-p-506-ex1",
    "No, gracias.": "px-b-423-ex1",
    "Me encanta el casco antiguo de Seúl.": "px-t-447-ex1",
    "Conduzca con seguridad a casa después de los términos del contrato.": "px-p-507-ex1",
    "Sí, por favor.": "px-b-424-ex1",
    "Eso suena bien, hagámoslo.": "px-t-448-ex1",
    "Que tengas un buen viaje a Busan para el plan de contratación.": "px-p-508-ex1",
    "¡Suena bien!": "px-b-425-ex1",
    "No estoy seguro del mercado principal: ¿es bueno?": "px-t-449-ex1",
    "Pongámonos al día sobre el nuevo proyecto tomando un café.": "px-p-509-ex1",
    "¡Suena genial!": "px-b-426-ex1",
    "He oído que el jardín botánico es realmente interesante.": "px-t-450-ex1",
    "¿Podrías enviarme las notas de la reunión para la factura?": "px-p-510-ex1",
    "Esa es una muy buena idea.": "px-b-427-ex1",
    "Te encantará Sydney si te gusta la jardinería.": "px-t-451-ex1",
    "¿Podrías compartirnos las notas de nuestra charla sobre el cronograma?": "px-p-511-ex1",
    "¡Buena idea!": "px-b-428-ex1",
    "¿Cuál es el plato más popular en Bangkok?": "px-t-452-ex1",
    "Adjunto las notas de los términos del contrato.": "px-p-512-ex1",
    "Yo también, de hecho.": "px-b-429-ex1",
    "¿La gente habla tailandés en París?": "px-t-453-ex1",
    "Déjame saber si me perdí algo del nuevo proyecto.": "px-p-513-ex1",
    "Yo tampoco, sinceramente.": "px-b-430-ex1",
    "¿Es común dar propina en Singapur?": "px-t-454-ex1",
    "¿Podrías agregar eso a la hoja de presupuesto?": "px-p-514-ex1",
    "Tienes razón.": "px-b-431-ex1",
    "¿Cuánto debo dar de propina por el almuerzo en París?": "px-t-455-ex1",
    "Por favor agregue el horario a la agenda.": "px-p-515-ex1",
    "Estoy de acuerdo.": "px-b-432-ex1",
    "¿Está bien regatear en el mercado nocturno?": "px-t-456-ex1",
    "¿Podríamos agregar un breve artículo sobre los términos del contrato?": "px-p-516-ex1",
    "No es ningún problema.": "px-b-433-ex1",
    "¿A qué hora abren para merendar?": "px-t-457-ex1",
    "¿Podrías reservar la habitación A para medianoche?": "px-p-517-ex1",
    "Tome su tiempo.": "px-b-434-ex1",
    "¿Estás abierto el viernes a medianoche?": "px-t-458-ex1",
    "Reservé la sala de reuniones del tercer piso para las 10 de la mañana.": "px-p-518-ex1",
    "Espera un segundo.": "px-b-435-ex1",
    "¿El parque está abierto a medianoche el sábado?": "px-t-459-ex1",
    "¿La cafetería de abajo está disponible los jueves?": "px-p-519-ex1",
    "Espera un minuto.": "px-b-436-ex1",
    "¿Cuánto tiempo tenemos antes de la reunión?": "px-t-460-ex1",
    "¿Podría comprobar si la habitación A está disponible a las 18:00?": "px-p-520-ex1",
    "Después de usted.": "px-b-437-ex1",
    "¿A qué hora tenemos que salir para la boda?": "px-t-461-ex1",
    "Nos vemos al mediodía para repasar el contrato.": "px-p-521-ex1",
    "Adelante.": "px-b-438-ex1",
    "¿A qué hora debemos estar en el supermercado?": "px-t-462-ex1",
    "¿Podrías enviarme tu disponibilidad para el viernes?": "px-p-522-ex1",
    "¡Bienvenido!": "px-b-439-ex1",
    "¿Es demasiado tarde para visitar el río a las 8:30?": "px-t-463-ex1",
    "He liberado algo de tiempo el domingo para el plan de contratación.": "px-p-523-ex1",
    "Entra, por favor.": "px-b-440-ex1",
    "¿Es demasiado temprano para ir al banco a las 8:30?": "px-t-464-ex1",
    "¿Podríamos trasladar nuestra charla sobre el nuevo proyecto a las 10 de la mañana?": "px-p-524-ex1",
    "Siéntete como en casa.": "px-b-441-ex1",
    "¿Cuánto tiempo se tarda en llegar a la playa?": "px-t-465-ex1",
    "Traslademos la llamada sobre el horario al jueves.": "px-p-525-ex1",
    "Toma asiento.": "px-b-442-ex1",
    "¿Tengo tiempo suficiente para leer un libro antes del examen?": "px-t-466-ex1",
    "¿El martes sigue siendo bueno para el presupuesto?": "px-p-526-ex1",
    "Buen viaje.": "px-b-443-ex1",
    "No creo que tenga tiempo para tocar la guitarra antes del viaje.": "px-t-467-ex1",
    "¿Podría confirmar la hora de nuestra reunión sobre los términos del contrato?": "px-p-527-ex1",
    "Tener un buen fin de semana.": "px-b-444-ex1",
    "¿Dónde puedo coger un taxi hasta la cafetería?": "px-t-468-ex1",
    "Todo va por buen camino para el nuevo proyecto.": "px-p-528-ex1",
    "Qué tengas un lindo día.": "px-b-445-ex1",
    "¿Cuál es la tarifa para la oficina desde aquí?": "px-t-469-ex1",
    "Estamos al día con el cronograma.": "px-p-529-ex1",
    "¡Buena suerte!": "px-b-446-ex1",
    "¿Es el centro la parada adecuada para el mirador?": "px-t-470-ex1",
    "Puede que lleguemos un poco tarde con el informe.": "px-p-530-ex1",
    "Que te mejores pronto.": "px-b-447-ex1",
    "¿Cómo uso un pase de un día en el tren?": "px-t-471-ex1",
    "Estamos adelantados a lo previsto en los términos del contrato.": "px-p-531-ex1",
    "¡Feliz cumpleaños!": "px-b-448-ex1",
    "¿Necesito validar un pase de la ciudad?": "px-t-472-ex1",
    "¿Podríamos recibir una actualización sobre el nuevo proyecto?": "px-p-532-ex1",
    "¡Felicidades!": "px-b-449-ex1",
    "¿Está funcionando el taxi después de clase?": "px-t-473-ex1",
    "Enviaré una actualización sobre el cronograma al final de la semana.": "px-p-533-ex1",
    "¡Bien hecho!": "px-b-450-ex1",
    "¿A qué hora sale el último ferry al museo?": "px-t-474-ex1",
    "Aquí hay una actualización rápida sobre los términos del contrato.": "px-p-534-ex1",
    "¡Buen trabajo!": "px-b-451-ex1",
    "¿A qué hora sale el primer metro al gimnasio?": "px-t-475-ex1",
    "Quería avisarte sobre un pequeño retraso.": "px-p-535-ex1",
    "Mucho tiempo sin verlo.": "px-b-452-ex1",
    "¿Hay un taxi nocturno al centro comercial?": "px-t-476-ex1",
    "Gracias por avisarnos sobre un error de facturación.": "px-p-536-ex1",
    "¿Cómo estás hoy?": "px-b-453-ex1",
    "¿Cuántas paradas hasta la estación en tren?": "px-t-477-ex1",
    "¿Podrías avisarme antes del jueves?": "px-p-537-ex1",
    "¿Qué hay de nuevo?": "px-b-454-ex1",
    "¿El ferry para en el museo de arte?": "px-t-478-ex1",
    "Déjame saber si algo cambia con el nuevo proyecto.": "px-p-538-ex1",
    "Poco.": "px-b-455-ex1",
    "¿Podría decirme cuándo hacer el traslado al hotel?": "px-t-479-ex1",
    "Te avisaré si algo cambia con el horario.": "px-p-539-ex1",
    "Bastante bien.": "px-b-456-ex1",
    "¿Tienes arroz frito para llevar?": "px-t-480-ex1",
    "¿Podrías vigilar la factura por mí?": "px-p-540-ex1",
    "Aquí igual.": "px-b-458-ex1",
    "¿Se vende una pizza de queso al peso?": "px-t-481-ex1",
    "Estaré atento a la hoja de presupuesto.": "px-p-541-ex1",
    "Déjame comprobarlo por ti.": "px-b-459-ex1",
    "¿Me podría dar una muestra de panqueques?": "px-t-482-ex1",
    "¿Podrías cubrir los términos del contrato mientras estoy fuera?": "px-p-542-ex1",
    "Déjame preguntar.": "px-b-460-ex1",
    "¿Las albóndigas se elaboran localmente?": "px-t-483-ex1",
    "Cubriré el nuevo proyecto mientras estás fuera.": "px-p-543-ex1",
    "Lo comprobaré y te cuento.": "px-b-461-ex1",
    "¿Cuánto cuesta el bibimbap para cinco personas?": "px-t-484-ex1",
    "¿Podrías aprobar mi tiempo libre para el sábado?": "px-p-544-ex1",
    "Te lo haré saber pronto.": "px-b-462-ex1",
    "¿Me podrían preparar salmón asado para llevar?": "px-t-485-ex1",
    "Me gustaría solicitar tiempo libre el lunes por un asunto personal.": "px-p-545-ex1",
    "Por si acaso.": "px-b-463-ex1",
    "¿Tienes una porción más pequeña de arroz frito?": "px-t-486-ex1",
    "Me gustaría solicitar un día libre el miércoles.": "px-p-546-ex1",
    "No te preocupes en absoluto.": "px-b-464-ex1",
    "¿Hay menú fijo para el desayuno?": "px-t-487-ex1",
    "El viernes me tomaré un día libre.": "px-p-547-ex1",
    "Tu decides.": "px-b-465-ex1",
    "¿Qué incluye el menú fijo para la cena?": "px-t-488-ex1",
    "¿Podrías asignar el informe al director del proyecto?": "px-p-548-ex1",
    "Lo que quieras.": "px-b-466-ex1",
    "¿Podemos pedir una pizza de queso para la mesa?": "px-t-489-ex1",
    "He asignado la factura al cliente.": "px-p-549-ex1",
    "No me importa.": "px-b-467-ex1",
    "¿Tienes opciones sin gluten para el brunch?": "px-t-490-ex1",
    "¿A quién debo asignar la hoja de presupuesto?": "px-p-550-ex1",
    "Cualquiera de los dos está bien.": "px-b-468-ex1",
    "¿Están bien los panqueques para las alergias al chile?": "px-t-491-ex1",
    "¿Podrías tomar la iniciativa en el cronograma?": "px-p-551-ex1",
    "Eso funciona para mí.": "px-b-469-ex1",
    "¿Podrías comprobar si las bolas de masa tienen mantequilla?": "px-t-492-ex1",
    "Estaría encantado de tomar la iniciativa en los términos del contrato.": "px-p-552-ex1",
    "Eso no funciona para mí.": "px-b-470-ex1",
    "¿Cuál es el plato más popular para el almuerzo?": "px-t-493-ex1",
    "Dividamos el trabajo del nuevo proyecto entre nosotros.": "px-p-553-ex1",
    "Estoy en camino hacia ti ahora.": "px-b-471-ex1",
    "¿Qué chocolate caliente va bien con una ensalada fresca?": "px-t-494-ex1",
    "Puedo tomar la primera parte del informe.": "px-p-554-ex1",
    "Ya casi llego.": "px-b-472-ex1",
    "¿El mercado principal está cerca de aquí?": "px-t-495-ex1",
    "¿Podrías encargarte de la segunda parte de la factura?": "px-p-555-ex1",
    "Ya vuelvo.": "px-b-473-ex1",
    "¿Está abierto el jardín botánico ahora?": "px-t-496-ex1",
    "Dividamos la hoja de presupuesto en dos partes.": "px-p-556-ex1",
    "Espera, por favor.": "px-b-474-ex1",
    "¿El mercado nocturno es bueno para los niños?": "px-t-497-ex1",
    "Terminé mi parte del informe.": "px-p-557-ex1",
    "Discúlpe un momento.": "px-b-475-ex1",
    "¿Vale la pena ver el río?": "px-t-498-ex1",
    "Todavía estoy trabajando en mi parte de la factura.": "px-p-558-ex1",
    "Lamento molestarlo.": "px-b-476-ex1",
    "¿Está ocupado el casco antiguo hoy?": "px-t-499-ex1",
    "Necesito un poco más de tiempo para la hoja de presupuesto.": "px-p-559-ex1",
    "Lo siento, llego tarde otra vez.": "px-b-477-ex1",
    "¿A qué hora abre el mercado principal?": "px-t-500-ex1",
    "¿Podría tener un día extra para el informe?": "px-p-560-ex1",
    "Es mi regalo.": "px-b-478-ex1",
    "¿A qué hora cierra el jardín botánico?": "px-t-501-ex1",
    "Envié la factura al director del proyecto para su revisión.": "px-p-561-ex1",
    "Vámonos holandeses.": "px-b-479-ex1",
    "¿A qué hora se llena el mercado nocturno?": "px-t-502-ex1",
    "¿Podrías revisar la hoja de presupuesto antes de enviarla al cliente?": "px-p-562-ex1",
    "Déjame conseguirlo.": "px-b-480-ex1",
    "¿A qué hora el río tiene visita guiada?": "px-t-503-ex1",
    "He recibido comentarios del proveedor sobre la presentación.": "px-p-563-ex1",
    "¿Efectivo o tarjeta?": "px-b-481-ex1",
    "Puedes llegar al casco antiguo en autobús.": "px-t-504-ex1",
    "¿Podrías compartir los comentarios sobre el informe con el equipo?": "px-p-564-ex1",
    "¿Cuánto en total?": "px-b-482-ex1",
    "Puedes llegar al mercado principal en metro.": "px-t-505-ex1",
    "He incorporado los comentarios en la factura.": "px-p-565-ex1",
    "¿Tienes una bolsa?": "px-b-483-ex1",
    "Puedes llegar al jardín botánico a pie.": "px-t-506-ex1",
    "Gracias por los comentarios sobre la hoja de presupuesto: muy útiles.": "px-p-566-ex1",
    "Guarde este recibo, por favor.": "px-b-485-ex1",
    "Puedes llegar al mercado nocturno desde la estación.": "px-t-507-ex1",
    "¿Podría darme algún comentario sobre el informe?": "px-p-567-ex1",
    "Lo pensaré más.": "px-b-486-ex1",
    "Es divertido visitar el castillo con niños.": "px-t-508-ex1",
    "¿Te importaría darme algunos consejos sobre el horario?": "px-p-568-ex1",
    "Lo aceptaré, gracias.": "px-b-487-ex1",
    "Es perfecto para visitar el mirador en verano.": "px-t-509-ex1",
    "¿Podrías mostrarme cómo hiciste la factura?": "px-p-569-ex1",
    "¿Tiene alguna recomendación?": "px-b-489-ex1",
    "Es emocionante visitar el museo de arte entre semana.": "px-t-510-ex1",
    "¿Podrías explicarme paso a paso la hoja de presupuesto?": "px-p-570-ex1",
    "¿Qué es popular aquí?": "px-b-491-ex1",
    "Es agradable visitar el puerto por la noche.": "px-t-511-ex1",
    "Te guiaré a través del informe paso a paso.": "px-p-571-ex1",
    "¿Qué hay de bueno hoy?": "px-b-492-ex1",
    "Nos vamos al río después del almuerzo.": "px-t-512-ex1",
    "Déjame saber si necesitas que te guíe a través de la factura.": "px-p-572-ex1",
    "Yo tomaré lo mismo.": "px-b-493-ex1",
    "Mañana por la mañana iremos al casco antiguo.": "px-t-513-ex1",
    "¿Podría explicar el proceso de los términos del contrato?": "px-p-573-ex1",
    "Uno más, por favor.": "px-b-494-ex1",
    "Nos vamos al mercado principal en taxi.": "px-t-514-ex1",
    "¿Dónde puedo encontrar la guía para el nuevo proyecto?": "px-p-574-ex1",
    "No me dejes hielo, por favor.": "px-b-495-ex1",
    "Nos vamos al jardín botánico con los niños.": "px-t-515-ex1",
    "¿Existe una plantilla para la hoja de presupuesto?": "px-p-575-ex1",
    "Menos azúcar, por favor.": "px-b-496-ex1",
    "¿A qué distancia está el mercado nocturno de aquí?": "px-t-516-ex1",
    "¿Podrías compartir la plantilla para el informe?": "px-p-576-ex1",
    "Hielo extra, por favor.": "px-b-497-ex1",
    "¿A qué distancia está el río del hotel?": "px-t-517-ex1",
    "He compartido contigo la plantilla de la factura.": "px-p-577-ex1",
    "No demasiado picante, por favor.": "px-b-498-ex1",
    "¿A qué distancia está el casco antiguo en autobús?": "px-t-518-ex1",
    "¿Podrías completar los detalles de la hoja de presupuesto?": "px-p-578-ex1",
    "Un poco picante está bien.": "px-b-499-ex1",
    "¿A qué distancia está el mercado principal a pie?": "px-t-519-ex1",
    "He completado los detalles del informe.": "px-p-579-ex1",
    "¿Está listo?": "px-b-500-ex1",
    "¿A qué distancia está el jardín botánico de la estación?": "px-t-520-ex1",
    "¿Podrías comprobar que la factura esté completa?": "px-p-580-ex1",
    "Yo soy el siguiente.": "px-b-502-ex1",
    "¿Qué debemos hacer hoy?": "px-t-521-ex1",
    "Creo que la hoja de presupuesto está lista para su revisión.": "px-p-581-ex1",
    "¿Quién es el siguiente?": "px-b-503-ex1",
    "¿Algún plan para esta noche?": "px-t-522-ex1",
    "Avíseme cuando el informe esté listo.": "px-p-582-ex1",
    "Hoy llevo una camiseta blanca.": "px-b-504-ex1",
    "¿Qué haces después del trabajo?": "px-t-523-ex1",
    "Te avisaré cuando la factura esté lista.": "px-p-583-ex1",
    "Necesito una computadora portátil nueva para el taller.": "px-b-505-ex1",
    "¿Tienes planes esta noche?": "px-t-524-ex1",
    "¿Podrías enviarme la hoja de presupuesto al proveedor?": "px-p-584-ex1",
    "Compré salmón asado para el brunch.": "px-b-506-ex1",
    "¿Harás algo este fin de semana?": "px-t-525-ex1",
    "Enviaré el informe al director del proyecto hoy.": "px-p-585-ex1",
    "Quiero arroz frito y té verde.": "px-b-507-ex1",
    "¿Cuál es el plan el domingo?": "px-t-526-ex1",
    "¿Tuviste la oportunidad de mirar la factura?": "px-p-586-ex1",
    "Me gustaría pedir una pizza de queso.": "px-b-508-ex1",
    "¿A dónde deberíamos ir esta tarde?": "px-t-527-ex1",
    "¿Aceptan tarjeta en la lavadora?": "svx-laundry-025",
    "¿Tengo que traer mi propia bolsa?": "svx-laundry-026",
    "¿Dónde dejo la ropa mientras espero?": "svx-laundry-027",
    "¿Hay sillas para esperar?": "svx-laundry-028",
    "¿Hay wifi en la lavandería?": "svx-laundry-029",
    "¿Cuánto tarda el ciclo completo?": "svx-laundry-030",
    "¿Puedo dejar la ropa y volver luego?": "svx-laundry-031",
    "¿Se puede dejar la ropa toda la noche?": "svx-laundry-032",
    "¿El último lavado es a las diez?": "svx-laundry-033",
    "¿Me pueden lavar la ropa por servicio?": "svx-laundry-034",
    "¿Cuánto cuesta el servicio de lavado por kilos?": "svx-laundry-035",
    "¿Cuánto tarda el servicio de lavandería?": "svx-laundry-036",
    "¿Me pueden planchar las camisas?": "svx-laundry-037",
    "¿Se puede lavar en seco aquí?": "svx-laundry-038",
    "¿Tienen servicio de tintorería?": "svx-laundry-039",
    "¿Cuándo puedo recoger el traje?": "svx-laundry-040",
    "¿Me puede quitar una mancha de aceite?": "svx-laundry-041",
    "¿Cuánto cuesta quitar una mancha?": "svx-laundry-042",
    "¿Han encogido mi jersey?": "svx-laundry-043",
    "Se ha desteñido mi camiseta.": "svx-laundry-044",
    "La máquina se ha comido una moneda.": "svx-laundry-045",
    "La secadora no calienta.": "svx-laundry-046",
    "La lavadora no desagua.": "svx-laundry-047",
    "¿En qué máquina estaba mi ropa?": "svx-laundry-048",
    "Falta una prenda en mi lavado.": "svx-laundry-049",
    "Este botón se ha roto en el lavado.": "svx-laundry-050",
    "¿Me pueden dar una bolsa para la ropa?": "svx-laundry-051",
    "¿Puedo usar la lavadora de arriba?": "svx-laundry-052",
    "¿Está permitido lavar zapatos?": "svx-laundry-053",
    "¿Se puede lavar una mochila?": "svx-laundry-054",
    "¿Cuánto pesa mi bolsa de ropa?": "svx-laundry-055",
    "¿Puedo lavar dos cargas juntas?": "svx-laundry-056",
    "¿La máquina de al lado está rota?": "svx-laundry-057",
    "¿Hay una lavandería abierta los domingos?": "svx-laundry-058",
    "¿Hay una lavandería cerca del hotel?": "svx-laundry-059",
    "¿El hotel tiene lavandería?": "svx-laundry-060",
    "¿Cuánto cuesta la lavandería del hotel?": "svx-laundry-061",
    "¿Puedo lavar en la bañera?": "svx-laundry-062",
    "¿Hay un tendedero en el hotel?": "svx-laundry-063",
    "¿Dónde puedo tender la ropa?": "svx-laundry-064",
    "¿Cuánto tarda en secarse la ropa?": "svx-laundry-065",
    "¿Hay una plancha en la habitación?": "svx-laundry-066",
    "¿Puedo pedir una tabla de planchar?": "svx-laundry-067",
    "¿Dónde está la plancha de vapor?": "svx-laundry-068",
    "¿Hay servicio de recogida en el hotel?": "svx-laundry-069",
    "¿Me pueden lavar la ropa antes del vuelo?": "svx-laundry-070",
    "¿Qué pasa si se encoge la ropa?": "svx-laundry-071",
    "¿Me pueden dar el tique del lavado?": "svx-laundry-072",
    "¿Dónde pongo el tique del lavado?": "svx-laundry-073",
    "¿Cuánto cuesta secar en secadora?": "svx-laundry-074",
    "¿Se puede secar al aire libre?": "svx-laundry-075",
    "¿Hay lavadora con tambor grande?": "svx-laundry-076",
    "¿Puedo lavar las toallas del hotel?": "svx-laundry-077",
    "¿Necesitan monedas de un euro?": "svx-laundry-078",
    "¿La máquina devuelve el cambio?": "svx-laundry-079",
    "¿Qué hago si se atasca la máquina?": "svx-laundry-080",
    "¿Hay un número de teléfono de asistencia?": "svx-laundry-081",
    "¿Cuánto cuesta el lavado de un abrigo?": "svx-laundry-082",
    "¿Se puede lavar un abrigo de plumas?": "svx-laundry-083",
    "¿Se puede lavar una alfombra?": "svx-laundry-084",
    "¿Tienen lavadora industrial para alfombras?": "svx-laundry-085",
    "¿Me pueden quitar el olor a humo?": "svx-laundry-086",
    "¿Cuánto cuesta la limpieza de cortinas?": "svx-laundry-087",
    "¿Lavan mantas en la lavandería?": "svx-laundry-088",
    "¿Hay un bote para lavar a mano?": "svx-laundry-089",
    "¿Cuánto detergente hay que usar?": "svx-laundry-090",
    "¿Puedo usar lejía en la ropa blanca?": "svx-laundry-091",
    "¿Hay una lavadora para zapatillas?": "svx-laundry-092",
    "¿Cuánto cuesta lavar un edredón?": "svx-laundry-093",
    "¿Tienen secadora de tambor grande?": "svx-laundry-094",
    "¿Hay una lavadora libre ahora mismo?": "svx-laundry-095",
    "¿Cuándo termina el lavado de la máquina cinco?": "svx-laundry-096",
    "¿Puedo esperar aquí a que termine?": "svx-laundry-097",
    "¿Hay una tienda de alimentación al lado?": "svx-laundry-098",
    "¿Me puede guardar la ropa hasta mañana?": "svx-laundry-099",
    "¿El servicio de tintorería abre el sábado?": "svx-laundry-100",
    "¿Hay lista de espera en este curso?": "svx-school-006",
    "¿Cuál es el horario lectivo?": "svx-school-007",
    "¿A qué hora termina el colegio?": "svx-school-008",
    "¿Hay comedor escolar?": "svx-school-009",
    "¿Cuánto cuesta el comedor al mes?": "svx-school-010",
    "¿Tienen menú para alérgicos?": "svx-school-011",
    "¿Hay autobús escolar?": "svx-school-012",
    "¿Cuánto cuesta el autobús escolar?": "svx-school-013",
    "¿Dónde para el autobús escolar?": "svx-school-014",
    "¿Tienen aula matinal?": "svx-school-015",
    "¿Hay actividades extraescolares?": "svx-school-016",
    "¿Cuánto cuestan las extraescolares?": "svx-school-017",
    "¿Qué extraescolares ofrecen?": "svx-school-018",
    "¿Hay clase de música?": "svx-school-019",
    "¿Hay equipo de fútbol del colegio?": "svx-school-020",
    "¿Cuándo es la reunión de padres?": "svx-school-021",
    "¿Quién es el tutor de mi hijo?": "svx-school-022",
    "Quisiera hablar con el maestro de mi hija.": "svx-school-023",
    "¿Puedo pedir una tutoría?": "svx-school-024",
    "¿Hay una aplicación del colegio?": "svx-school-025",
    "¿Cómo se justifica una falta de asistencia?": "svx-school-026",
    "Mi hijo ha faltado hoy por enfermedad.": "svx-school-027",
    "¿Hay que traer un justificante médico?": "svx-school-028",
    "¿Cuál es la norma sobre el móvil?": "svx-school-029",
    "No se puede usar el móvil en clase.": "svx-school-030",
    "¿Hay uniforme en este colegio?": "svx-school-031",
    "¿Dónde se compra el uniforme?": "svx-school-032",
    "¿Cuánto cuesta el uniforme completo?": "svx-school-033",
    "¿Qué material hay que comprar?": "svx-school-034",
    "¿Hay lista de libros de texto?": "svx-school-035",
    "¿Se pueden comprar libros usados?": "svx-school-036",
    "¿Hay banco de libros del colegio?": "svx-school-037",
    "¿Cuándo empiezan las clases?": "svx-school-038",
    "¿Cuándo son las vacaciones de Navidad?": "svx-school-039",
    "¿Hay fiesta el día del colegio?": "svx-school-040",
    "¿Hay días no lectivos este mes?": "svx-school-041",
    "¿Hay servicio de enfermería?": "svx-school-042",
    "¿Qué hago si mi hijo se pone enfermo?": "svx-school-043",
    "¿Me llaman si pasa algo?": "svx-school-044",
    "¿Dónde recojo a mi hijo a la salida?": "svx-school-045",
    "¿Se puede recoger antes de la hora?": "svx-school-046",
    "¿Hay que firmar en la puerta?": "svx-school-047",
    "¿Hay un adulto autorizado para recoger?": "svx-school-048",
    "¿Cómo se pide una autorización de recogida?": "svx-school-049",
    "¿Hay aula de apoyo para lectura?": "svx-school-050",
    "¿Hay orientador en el colegio?": "svx-school-051",
    "¿Cómo se pide una evaluación psicopedagógica?": "svx-school-052",
    "¿Hay refuerzo de inglés?": "svx-school-053",
    "¿Hay clases de apoyo por la tarde?": "svx-school-054",
    "¿Dónde está la dirección del centro?": "svx-school-055",
    "¿Cómo se paga el comedor?": "svx-school-056",
    "¿Se puede pagar el comedor por domiciliación?": "svx-school-057",
    "¿Hay beca de comedor?": "svx-school-058",
    "¿Cómo se solicita la beca de libros?": "svx-school-059",
    "¿Hay ayudas para material escolar?": "svx-school-060",
    "¿Hay AMPA en el colegio?": "svx-school-061",
    "¿Cómo me asocio al AMPA?": "svx-school-062",
    "¿Cuánto cuesta la cuota del AMPA?": "svx-school-063",
    "¿Hay fiesta de fin de curso?": "svx-school-064",
    "¿Cuándo es la graduación?": "svx-school-065",
    "¿Hay entrega de notas?": "svx-school-066",
    "¿Cómo se consultan las notas?": "svx-school-067",
    "¿Cuál es la contraseña del aula virtual?": "svx-school-068",
    "¿Hay examen esta semana?": "svx-school-069",
    "¿Hay deberes hoy?": "svx-school-070",
    "¿Se puede ver la agenda escolar?": "svx-school-071",
    "¿Cuánto tiempo deben dedicar a los deberes?": "svx-school-072",
    "¿Hay ortografía en el currículo?": "svx-school-073",
    "¿Hay excursión el mes que viene?": "svx-school-074",
    "¿Cuánto cuesta la excursión?": "svx-school-075",
    "¿Hace falta autorización para la salida?": "svx-school-076",
    "¿Hay recreo cubierto?": "svx-school-077",
    "¿Se puede quedar a comer el viernes?": "svx-school-078",
    "¿Hay taller de teatro?": "svx-school-079",
    "¿Hay clase de natación?": "svx-school-080",
    "¿Se puede pagar en efectivo en la secretaría?": "svx-school-081",
    "¿Dónde está el tablón de anuncios?": "svx-school-082",
    "¿Hay cuota de material de clase?": "svx-school-083",
    "¿Hay seguro escolar?": "svx-school-084",
    "¿Qué cubre el seguro escolar?": "svx-school-085",
    "¿Hay ruta escolar para este barrio?": "svx-school-086",
    "¿A qué hora llega el autobús al barrio?": "svx-school-087",
    "¿Puedo hablar con el conductor del autobús?": "svx-school-088",
    "¿Hay una reunión de inicio de curso?": "svx-school-089",
    "¿Hay tutorías online?": "svx-school-090",
    "¿Cómo se comunica el colegio con las familias?": "svx-school-091",
    "¿Me pueden enviar los avisos por correo?": "svx-school-092",
    "¿Hay que dar la baja del colegio al mudarse?": "svx-school-093",
    "¿Dónde pido el certificado de estudios?": "svx-school-094",
    "¿Cuánto tarda el certificado de estudios?": "svx-school-095",
    "¿Hay examen de acceso al instituto?": "svx-school-096",
    "¿Cómo es el paso al instituto?": "svx-school-097",
    "¿Hay programa de acogida?": "svx-school-098",
    "¿Y si el niño tiene problemas de integración?": "svx-school-099",
    "¿Hay vigilancia en la entrada por la mañana?": "svx-school-100",
    "Lo siento, fue la mudanza.": "svx-neighbor-006",
    "¿Puedo dejar un momento esto en su portal?": "svx-neighbor-007",
    "¿Le importa si cierro la puerta con llave?": "svx-neighbor-008",
    "¿Hay horario de silencio en el edificio?": "svx-neighbor-009",
    "¿A qué hora se debe apagar la música?": "svx-neighbor-010",
    "¿Hay mucha obra en el edificio?": "svx-neighbor-011",
    "¿Sabe cuándo terminan las obras?": "svx-neighbor-012",
    "¿Sabe si el ascensor vuelve a funcionar hoy?": "svx-neighbor-013",
    "El ascensor lleva dos días parado.": "svx-neighbor-014",
    "¿Quién es el presidente de la comunidad?": "svx-neighbor-015",
    "¿Dónde está la reunión de vecinos?": "svx-neighbor-016",
    "¿Hay una reunión este jueves?": "svx-neighbor-017",
    "¿Puedo asistir a la junta de vecinos?": "svx-neighbor-018",
    "¿Qué se decidió en la reunión?": "svx-neighbor-019",
    "¿Hay buzón de sugerencias?": "svx-neighbor-020",
    "¿Dónde puedo dejar una queja?": "svx-neighbor-021",
    "Quiero presentar una queja por escrito.": "svx-neighbor-022",
    "¿Quién arregla la luz de la escalera?": "svx-neighbor-023",
    "La bombilla del rellano está fundida.": "svx-neighbor-024",
    "¿Cuánta cuota de comunidad se paga?": "svx-neighbor-025",
    "¿Cuándo aumentan la cuota?": "svx-neighbor-026",
    "¿Hay derrame en el sótano?": "svx-neighbor-027",
    "Se oye agua en la pared.": "svx-neighbor-028",
    "¿Ha notado humedad en su techo?": "svx-neighbor-029",
    "¿Puede revisar si le gotea la cocina?": "svx-neighbor-030",
    "La calefacción de mi casa no calienta.": "svx-neighbor-031",
    "¿Le llega bien el agua caliente?": "svx-neighbor-032",
    "¿Tiene problema con la presión del agua?": "svx-neighbor-033",
    "¿Se ha cortado la luz esta mañana?": "svx-neighbor-034",
    "¿Cuánto dura el corte de agua?": "svx-neighbor-035",
    "¿Han avisado del corte de luz?": "svx-neighbor-036",
    "¿Dónde se pone la basura?": "svx-neighbor-037",
    "¿Cuándo pasa el camión de la basura?": "svx-neighbor-038",
    "¿Dónde se saca la basura?": "svx-neighbor-039",
    "¿Se puede dejar la basura en el portal?": "svx-neighbor-040",
    "¿Quién saca la basura del portal?": "svx-neighbor-041",
    "¿Hay contenedor amarillo cerca?": "svx-neighbor-042",
    "¿Dónde está el contenedor de papel?": "svx-neighbor-043",
    "¿Qué día reciclan en este barrio?": "svx-neighbor-044",
    "¿Puedo poner una maceta en el balcón?": "svx-neighbor-045",
    "¿Hay normas para tender la ropa?": "svx-neighbor-046",
    "¿Se puede tener perro en el edificio?": "svx-neighbor-047",
    "¿Tiene algún problema con mi perro?": "svx-neighbor-048",
    "¿Le molesta si toco el piano por la tarde?": "svx-neighbor-049",
    "¿A qué hora puedo pasar el aspirador?": "svx-neighbor-050",
    "Hoy hay fiesta en casa, ¿puedo invitarle?": "svx-neighbor-051",
    "¿Le gustaría tomar un café conmigo?": "svx-neighbor-052",
    "¿Puede regar mis plantas este fin de semana?": "svx-neighbor-053",
    "¿Puede recoger mi correo mientras viajo?": "svx-neighbor-054",
    "¿Me firma la recepción del paquete?": "svx-neighbor-055",
    "Ha llegado un paquete a mi nombre por error.": "svx-neighbor-056",
    "¿Le han dejado algo de mi parte?": "svx-neighbor-057",
    "¿Dónde se recogen los paquetes?": "svx-neighbor-058",
    "¿Quién tiene la llave del cuarto de contadores?": "svx-neighbor-059",
    "¿Puede abrirme la puerta un momento?": "svx-neighbor-060",
    "Me he dejado las llaves dentro de casa.": "svx-neighbor-061",
    "¿Tiene un número de cerrajero de confianza?": "svx-neighbor-062",
    "¿Hay un servicio de urgencia en el edificio?": "svx-neighbor-063",
    "¿Quién es el administrador de la finca?": "svx-neighbor-064",
    "¿Dónde está el tablón de anuncios del edificio?": "svx-neighbor-065",
    "¿Ha visto el aviso del ayuntamiento?": "svx-neighbor-066",
    "¿Sabe si cierran el patio esta semana?": "svx-neighbor-067",
    "¿Se puede fumar en la escalera?": "svx-neighbor-068",
    "¿Hay ceniceros en el patio?": "svx-neighbor-069",
    "¿Hay luz en el sótano?": "svx-neighbor-070",
    "¿Cómo funciona el portero automático?": "svx-neighbor-071",
    "¿Qué piso es usted?": "svx-neighbor-072",
    "¿Cuál es su puerta?": "svx-neighbor-073",
    "¿Está usted en casa por la noche?": "svx-neighbor-074",
    "¿Puedo llamar a su timbre si hay un problema?": "svx-neighbor-075",
    "¿Me puede dar su teléfono?": "svx-neighbor-076",
    "¿Está en el grupo de vecinos del edificio?": "svx-neighbor-077",
    "¿Hay un grupo de WhatsApp del bloque?": "svx-neighbor-078",
    "¿Puede añadirme al grupo de vecinos?": "svx-neighbor-079",
    "Se va el vecino del quinto.": "svx-neighbor-080",
    "¿Sabe si el piso del cuarto se alquila?": "svx-neighbor-081",
    "¿Viene gente nueva al edificio?": "svx-neighbor-082",
    "¿Hay un trastero disponible?": "svx-neighbor-083",
    "¿Se puede aparcar la bici en el patio?": "svx-neighbor-084",
    "¿Dónde se aparcan las bicicletas?": "svx-neighbor-085",
    "¿Hay plaza de garaje disponible?": "svx-neighbor-086",
    "¿Se puede subir una bici en el ascensor?": "svx-neighbor-087",
    "¿Hay ratas en el patio?": "svx-neighbor-088",
    "¿Quién llama para la desinsectación?": "svx-neighbor-089",
    "¿Han fumigado el edificio este año?": "svx-neighbor-090",
    "¿La puerta de la calle cierra bien?": "svx-neighbor-091",
    "La puerta del portal no cierra.": "svx-neighbor-092",
    "¿Hay cámaras en el portal?": "svx-neighbor-093",
    "¿Quién tiene el código del portal?": "svx-neighbor-094",
    "¿Ha cambiado el código del portal?": "svx-neighbor-095",
    "¿Se puede cambiar la cerradura del portal?": "svx-neighbor-096",
    "¿Hay una vecina que cuide mascotas?": "svx-neighbor-097",
    "¿Sabe de un manitas de confianza?": "svx-neighbor-098",
    "¿Me puede recomendar un fontanero?": "svx-neighbor-099",
    "¿Ha visto quién dejó la puerta abierta?": "svx-neighbor-100",
    "¿Cuándo sale el sol?": "svx-weather-006",
    "¿A qué hora anochece?": "svx-weather-007",
    "¿Hay alerta por lluvias?": "svx-weather-008",
    "¿Hay alerta naranja?": "svx-weather-009",
    "¿Hay aviso por viento fuerte?": "svx-weather-010",
    "¿Cuánto va a durar la lluvia?": "svx-weather-011",
    "¿Va a parar de llover pronto?": "svx-weather-012",
    "¿Cuál es la temperatura ahora?": "svx-weather-013",
    "¿Cuántos grados hay?": "svx-weather-014",
    "¿Qué sensación térmica hace?": "svx-weather-015",
    "¿Va a nevar en la montaña?": "svx-weather-016",
    "¿Hay nieve en la estación?": "svx-weather-017",
    "¿Cuál es la cota de nieve?": "svx-weather-018",
    "¿Hay niebla en la carretera?": "svx-weather-019",
    "¿Se levanta la niebla por la mañana?": "svx-weather-020",
    "¿Hay hielo en la carretera?": "svx-weather-021",
    "¿Va a granizar?": "svx-weather-022",
    "¿Hay riesgo de inundaciones?": "svx-weather-023",
    "¿Hubo corte de luz por la tormenta?": "svx-weather-024",
    "¿Se ha caído un árbol en la calle?": "svx-weather-025",
    "¿Está cortada la carretera?": "svx-weather-026",
    "¿Cuánto durará la ola de calor?": "svx-weather-027",
    "¿Cuál es la hora más calurosa del día?": "svx-weather-028",
    "¿Hay protección contra el sol para la playa?": "svx-weather-029",
    "¿Hace mucho viento en el mirador?": "svx-weather-030",
    "¿Hay un mirador protegido del viento?": "svx-weather-031",
    "¿Va a escampar esta tarde?": "svx-weather-032",
    "¿Qué ropa me pongo para salir?": "svx-weather-033",
    "¿Hace falta abrigo esta mañana?": "svx-weather-034",
    "¿Debería llevar paraguas?": "svx-weather-035",
    "¿Va a hacer buen día mañana?": "svx-weather-036",
    "¿Hay una aplicación del tiempo fiable?": "svx-weather-037",
    "¿Cuál es el pronóstico para el fin de semana?": "svx-weather-038",
    "¿Va a hacer calor el sábado?": "svx-weather-039",
    "¿Va a hacer frío en el norte?": "svx-weather-040",
    "¿Hay diferencia entre la costa y la sierra?": "svx-weather-041",
    "¿Cuándo vuelve a subir la temperatura?": "svx-weather-042",
    "¿Cuándo cambia el tiempo?": "svx-weather-043",
    "¿Entra un frente frío esta noche?": "svx-weather-044",
    "¿Cuánto viento va a hacer?": "svx-weather-045",
    "¿Va a haber rachas de viento?": "svx-weather-046",
    "¿Hay alerta en el mar?": "svx-weather-047",
    "¿Se puede salir con barco hoy?": "svx-weather-048",
    "¿Cuánto va a durar la calima?": "svx-weather-049",
    "¿Hay polvo en el aire hoy?": "svx-weather-050",
    "¿Cuál es la calidad del aire hoy?": "svx-weather-051",
    "¿Hay aviso por mala calidad del aire?": "svx-weather-052",
    "¿Hay nieve en el aparcamiento?": "svx-weather-053",
    "¿Están abiertas las pistas con este tiempo?": "svx-weather-054",
    "¿Se ve la cumbre hoy?": "svx-weather-055",
    "¿Hay niebla en el paso de montaña?": "svx-weather-056",
    "¿Cuánto va a helar esta noche?": "svx-weather-057",
    "¿Hay aviso de heladas?": "svx-weather-058",
    "¿A qué hora baja la temperatura?": "svx-weather-059",
    "¿Cuándo sale la luna?": "svx-weather-060",
    "¿Hay luna llena esta semana?": "svx-weather-061",
    "¿Cuánto dura el día ahora?": "svx-weather-062",
    "¿Es la época de lluvias?": "svx-weather-063",
    "¿Cuál es el mejor mes para visitar?": "svx-weather-064",
    "¿Hace buen tiempo en septiembre?": "svx-weather-065",
    "¿Hay temporales en invierno?": "svx-weather-066",
    "¿Cuánto llueve al año aquí?": "svx-weather-067",
    "¿Hay mucha humedad en verano?": "svx-weather-068",
    "¿Hace bochorno en agosto?": "svx-weather-069",
    "¿Se puede ver la puesta de sol hoy?": "svx-weather-070",
    "¿Cuánta nubosidad hay?": "svx-weather-071",
    "¿Va a despejar después de comer?": "svx-weather-072",
    "¿Hay tormenta eléctrica a lo lejos?": "svx-weather-073",
    "¿Se ha visto un rayo?": "svx-weather-074",
    "¿Hay que refugiarse de la tormenta?": "svx-weather-075",
    "¿Dónde puedo guarecerme de la lluvia?": "svx-weather-076",
    "¿Hay un centro comercial cerca para refugiarse?": "svx-weather-077",
    "¿Cierran las atracciones con lluvia?": "svx-weather-078",
    "¿Se suspende la excursión por lluvia?": "svx-weather-079",
    "¿Hay un plan alternativo si llueve?": "svx-weather-080",
    "¿Qué hacer en un día de lluvia?": "svx-weather-081",
    "¿Hay una piscina cubierta por aquí?": "svx-weather-082",
    "¿A qué hora abre la piscina cubierta?": "svx-weather-083",
    "¿Hay un aviso meteorológico en la radio?": "svx-weather-084",
    "¿Qué frecuencia de radio da el tiempo?": "svx-weather-085",
    "¿Hay una estación meteorológica por aquí?": "svx-weather-086",
    "¿Qué dice la alerta del móvil?": "svx-weather-087",
    "Me ha llegado una alerta del tiempo.": "svx-weather-088",
    "¿Es peligroso salir con este aviso?": "svx-weather-089",
    "¿Hay que evitar la carretera de la montaña?": "svx-weather-090",
    "¿Cierran el puerto con temporal?": "svx-weather-091",
    "¿Hay ferry o no con este tiempo?": "svx-weather-092",
    "¿Se han cancelado vuelos por la nieve?": "svx-weather-093",
    "¿Cuánto va a durar la lluvia helada?": "svx-weather-094",
    "¿Hay peligro de avalancha?": "svx-weather-095",
    "¿Está abierto el teleférico hoy?": "svx-weather-096",
    "¿Se puede subir al mirador con este viento?": "svx-weather-097",
    "¿Se puede bañar uno con esta temperatura?": "svx-weather-098",
    "¿Hay viento del norte hoy?": "svx-weather-099",
    "¿Cuántos días de lluvia hay esta semana?": "svx-weather-100",
    "¿Se puede aparcar cerca del estadio?": "svx-stadium-006",
    "¿A qué hora abren las puertas?": "svx-stadium-007",
    "¿Cuándo empieza el partido?": "svx-stadium-008",
    "¿Dónde se compran las entradas?": "svx-stadium-009",
    "¿Quedan entradas para el partido?": "svx-stadium-010",
    "¿Cuánto cuesta una entrada?": "svx-stadium-011",
    "¿Hay entradas para la grada alta?": "svx-stadium-012",
    "¿Hay entradas de pie para la grada?": "svx-stadium-013",
    "¿Se pueden comprar entradas en la web?": "svx-stadium-014",
    "¿Dónde se recogen las entradas?": "svx-stadium-015",
    "¿Cuál es la entrada de mi sector?": "svx-stadium-016",
    "¿Dónde está el acceso para el sector norte?": "svx-stadium-017",
    "¿Puedo entrar con una mochila?": "svx-stadium-018",
    "¿Hay taquillas para mochilas?": "svx-stadium-019",
    "¿Dónde están los controles de seguridad?": "svx-stadium-020",
    "¿Se puede entrar con botellas?": "svx-stadium-021",
    "¿Se puede llevar comida al estadio?": "svx-stadium-022",
    "¿Dónde está mi asiento?": "svx-stadium-023",
    "¿Dónde está la fila doce de mi grada?": "svx-stadium-024",
    "¿Qué puerta corresponde a mi asiento?": "svx-stadium-025",
    "¿Dónde están los baños del estadio?": "svx-stadium-026",
    "¿Dónde puedo comprar algo de beber?": "svx-stadium-027",
    "¿Cuánto cuesta la cerveza?": "svx-stadium-028",
    "¿Hay comida sin gluten?": "svx-stadium-029",
    "¿Dónde está la tienda del club?": "svx-stadium-030",
    "¿Cuánto cuesta la camiseta?": "svx-stadium-031",
    "¿Dónde venden bufandas?": "svx-stadium-032",
    "¿Dónde está la zona de animación?": "svx-stadium-033",
    "¿Dónde está la grada local?": "svx-stadium-034",
    "¿Y la grada visitante?": "svx-stadium-035",
    "¿Se puede cambiar de asiento?": "svx-stadium-036",
    "¿Puedo ver el partido desde la pantalla grande?": "svx-stadium-037",
    "¿Hay pantallas en el estadio?": "svx-stadium-038",
    "¿Cuándo se canta el himno?": "svx-stadium-039",
    "¿Hay una mascota del equipo?": "svx-stadium-040",
    "¿Dónde es la foto con la copa?": "svx-stadium-041",
    "¿Hacen visita guiada al estadio entre semana?": "svx-stadium-042",
    "¿Cuándo es la visita guiada?": "svx-stadium-043",
    "¿Cuánto cuesta el tour del estadio?": "svx-stadium-044",
    "¿Se puede entrar al vestuario?": "svx-stadium-045",
    "¿Hay museo del club?": "svx-stadium-046",
    "¿Dónde está la sala de trofeos?": "svx-stadium-047",
    "¿Dónde puedo ver la alineación?": "svx-stadium-048",
    "¿Hay wifi en el estadio?": "svx-stadium-049",
    "¿Cómo se llama la red wifi?": "svx-stadium-050",
    "¿Dónde está la zona de fumadores?": "svx-stadium-051",
    "¿Hay servicio de sillas de ruedas?": "svx-stadium-052",
    "¿Dónde está el acceso para silla de ruedas?": "svx-stadium-053",
    "¿Hay baños adaptados?": "svx-stadium-054",
    "¿Dónde está la enfermería?": "svx-stadium-055",
    "¿Qué hago si alguien se marea?": "svx-stadium-056",
    "¿Dónde está el punto de encuentro?": "svx-stadium-057",
    "¿A qué hora se cierra el estadio?": "svx-stadium-058",
    "¿Hay una tienda fuera del estadio?": "svx-stadium-059",
    "¿Se puede cambiar la entrada si se suspende el partido?": "svx-stadium-060",
    "¿Dónde se devuelven las entradas?": "svx-stadium-061",
    "¿Hay descuento para socios?": "svx-stadium-062",
    "¿Puedo ser socio del club?": "svx-stadium-063",
    "¿Cuánto cuesta el abono de temporada?": "svx-stadium-064",
    "¿Cuál es el número de mi abono?": "svx-stadium-065",
    "¿Hay zona de picnic fuera?": "svx-stadium-066",
    "¿Dónde se deja la bandera?": "svx-stadium-067",
    "¿Se puede llevar tambor?": "svx-stadium-068",
    "¿Hay récord de asistencia hoy?": "svx-stadium-069",
    "¿Cuál es el marcador?": "svx-stadium-070",
    "¿Cuál es el marcador ahora?": "svx-stadium-071",
    "¿Quién va ganando?": "svx-stadium-072",
    "¿Cuánto tiempo queda?": "svx-stadium-073",
    "¿Hay prórroga?": "svx-stadium-074",
    "¿Cuántos minutos de descuento?": "svx-stadium-075",
    "¿Hay penalti?": "svx-stadium-076",
    "¿Quién marca el gol?": "svx-stadium-077",
    "¿Ha habido tarjeta amarilla?": "svx-stadium-078",
    "¿Hay una repetición en la pantalla?": "svx-stadium-079",
    "¿Cuándo es el descanso?": "svx-stadium-080",
    "¿Dónde se compra la pipas?": "svx-stadium-081",
    "¿Alguien vende banderines?": "svx-stadium-082",
    "¿Dónde está la salida más cercana?": "svx-stadium-083",
    "¿Hay salida por el otro lado?": "svx-stadium-084",
    "¿Cómo vuelvo al centro desde aquí?": "svx-stadium-085",
    "¿Hay autobús lanzadera al centro?": "svx-stadium-086",
    "¿Dónde para el autobús lanzadera?": "svx-stadium-087",
    "¿Cuánto tarda el lanzadera?": "svx-stadium-088",
    "¿Hay taxi cerca del estadio?": "svx-stadium-089",
    "¿Dónde está la parada de taxis del estadio?": "svx-stadium-090",
    "¿Hay mucha cola para salir?": "svx-stadium-091",
    "¿Cuándo abre la tienda el lunes?": "svx-stadium-092",
    "¿Dónde se compran los abonos del año que viene?": "svx-stadium-093",
    "¿Hay un tour del viernes?": "svx-stadium-094",
    "¿Cuándo juega el equipo en casa?": "svx-stadium-095",
    "¿Dónde se ve la pantalla gigante en la ciudad?": "svx-stadium-096",
    "¿Hay una zona de aficionados en el centro?": "svx-stadium-097",
    "¿Cuánto dura la entrada?": "svx-stadium-098",
    "¿Hay transporte especial después del partido?": "svx-stadium-099",
    "¿Hay un punto de información en el estadio?": "svx-stadium-100",
    "¿Cuántos años tienen tus hijos?": "svx-family-006",
    "¿Vas a visitar a tu familia estas fiestas?": "svx-family-007",
    "¿Celebráis la Navidad en familia?": "svx-family-008",
    "¿Dónde se reúne la familia?": "svx-family-009",
    "¿Quién cocina en las fiestas?": "svx-family-010",
    "¿Hay mucha gente en la comida de Navidad?": "svx-family-011",
    "¿Viene tu abuela a comer el domingo?": "svx-family-012",
    "¿Cómo se llama tu sobrino?": "svx-family-013",
    "¿Cuántos primos tienes?": "svx-family-014",
    "¿Cuántos sobrinos tienes?": "svx-family-015",
    "¿Es tu hermano mayor o menor?": "svx-family-016",
    "¿Te llevas bien con tu hermana?": "svx-family-017",
    "¿Cuánto hace que no ves a tu familia?": "svx-family-018",
    "¿Dónde viven tus padres?": "svx-family-019",
    "¿Viven cerca de aquí?": "svx-family-020",
    "¿Cuánto tardas en llegar a casa de tus padres?": "svx-family-021",
    "¿Cuántos años llevan casados tus padres?": "svx-family-022",
    "¿Cómo se conocieron tus padres?": "svx-family-023",
    "¿Cuántos nietos tienen tus padres?": "svx-family-024",
    "¿Cómo se llaman tus abuelos?": "svx-family-025",
    "¿Tienes abuelos vivos?": "svx-family-026",
    "¿Cuándo es el cumpleaños de tu madre?": "svx-family-027",
    "¿Qué vais a hacer en su cumpleaños?": "svx-family-028",
    "¿Habéis pensado en una fiesta sorpresa?": "svx-family-029",
    "¿Hay un bautizo este mes?": "svx-family-030",
    "¿Vas al bautizo de tu sobrino?": "svx-family-031",
    "¿Qué regalo llevas al bautizo?": "svx-family-032",
    "¿Cuál es la tradición del bautizo aquí?": "svx-family-033",
    "¿Cuándo es la primera comunión?": "svx-family-034",
    "¿Va a haber comida familiar después?": "svx-family-035",
    "¿Hay una reunión familiar en verano?": "svx-family-036",
    "¿Dónde es la comida de cumpleaños?": "svx-family-037",
    "¿Puedo traer a un amigo?": "svx-family-038",
    "¿Necesitas ayuda en la cocina?": "svx-family-039",
    "¿Te ayudo a poner la mesa?": "svx-family-040",
    "¿Puedo traer el postre?": "svx-family-041",
    "¿Quién trae la bebida?": "svx-family-042",
    "¿Cuántos años cumple tu hijo?": "svx-family-043",
    "¿Qué le gusta hacer a tu hija?": "svx-family-044",
    "¿Cuándo empieza el colegio?": "svx-family-045",
    "¿Quién lleva a los niños al colegio?": "svx-family-046",
    "¿Cómo se organizan en casa con los niños?": "svx-family-047",
    "¿Quién cuida a los niños por la tarde?": "svx-family-048",
    "¿Tenéis canguro?": "svx-family-049",
    "Me gustaría pedir un americano helado.": "px-b-509-ex1",
    "¿Qué quieres hacer el domingo?": "px-t-528-ex1",
    "Todavía no. Esta tarde miraré la hoja de presupuesto.": "px-p-587-ex1",
    "Pidamos panqueques.": "px-b-510-ex1",
    "¿Alguna idea para mañana?": "px-t-529-ex1",
    "Miré el informe y dejé algunos comentarios.": "px-p-588-ex1",
    "Pidamos un batido.": "px-b-511-ex1",
    "¿Podría conseguir un mapa de Busan en el centro comercial?": "px-t-530-ex1",
    "¿Podrías responder a la factura antes del miércoles?": "px-p-589-ex1",
    "Estamos aquí para el brunch.": "px-b-512-ex1",
    "¿Existe un centro de información turística cerca del parque?": "px-t-531-ex1",
    "Le respondí al director del proyecto sobre el presupuesto.": "px-p-590-ex1",
    "Estoy aquí para la reunión.": "px-b-513-ex1",
    "¿Cuál es el precio de la entrada al mercado nocturno?": "px-t-532-ex1",
    "Programemos una revisión rápida de la hoja de presupuesto el viernes.": "px-p-591-ex1",
    "Estoy aquí con mi vecino.": "px-b-514-ex1",
    "¿El río tiene una tienda de regalos?": "px-t-533-ex1",
    "¿Podríamos hacer un ensayo del informe antes de la reunión?": "px-p-592-ex1",
    "Estoy aquí por una semana entera.": "px-b-515-ex1",
    "¿Hay un baño cerca del casco antiguo?": "px-t-534-ex1",
    "Me gustaría practicar mi parte de la factura contigo.": "px-p-593-ex1",
    "Normalmente ceno bolas de masa.": "px-b-516-ex1",
    "¿Dónde está el baño más cercano al supermercado?": "px-t-535-ex1",
    "¿Podrías revisar la hoja de presupuesto por mí?": "px-p-594-ex1",
    "Comí bibimbap para el brunch.": "px-b-517-ex1",
    "¿Hay ascensor para llegar al banco?": "px-t-536-ex1",
    "Revisé el informe y corrigí algunos errores tipográficos.": "px-p-595-ex1",
    "¿Qué sueles almorzar?": "px-b-518-ex1",
    "¿Puedo dejar mis auriculares en la recepción mientras visito el puerto?": "px-t-537-ex1",
    "¿Podrías traducir la factura para el director del proyecto?": "px-p-596-ex1",
    "Normalmente tomo un chocolate caliente con el almuerzo.": "px-b-519-ex1",
    "¿Cuánto cuesta un tour gastronómico con un guía que habla francés?": "px-t-538-ex1",
    "He traducido los puntos clave de la hoja de presupuesto al inglés.": "px-p-597-ex1",
    "Me gustaría salmón asado con azúcar.": "px-b-520-ex1",
    "¿Hay un recorrido por la ciudad en tailandés?": "px-t-539-ex1",
    "¿Podría resumir el informe en tres líneas?": "px-p-598-ex1",
    "¿Puedo comer arroz frito sin cilantro?": "px-b-521-ex1",
    "¿Podrías recomendarle un crucero al atardecer a mi compañero de trabajo?": "px-t-540-ex1",
    "Te resumiré la factura en tres líneas.": "px-p-599-ex1",
    "No quiero mariscos en mi ensalada fresca.": "px-b-522-ex1",
    "¿Qué debo ponerme para ir al mercado principal?": "px-t-541-ex1",
    "¿Podrías comprobar si la hoja de presupuesto ha sido aprobada?": "px-p-600-ex1",
    "¿Está buena aquí una pizza de queso?": "px-b-523-ex1",
    "¿Está bien llevar camiseta blanca en la playa?": "px-t-542-ex1",
    "Me gustaría cambiar mi reserva, si es posible.": "px-p-601-ex1",
    "¿Cuánto cuestan los panqueques?": "px-b-524-ex1",
    "¿Necesito reservar una excursión de un día con antelación para junio?": "px-t-543-ex1",
    "¿Podrías enviarme el archivo?": "px-p-602-ex1",
    "¿Cuánto cuesta un café con leche?": "px-b-525-ex1",
    "¿Abril está ocupado para el castillo?": "px-t-544-ex1",
    "¿Te importaría comprobar esto?": "px-p-603-ex1",
    "¿Cómo puedo llegar al banco desde aquí?": "px-b-526-ex1",
    "¿Cuánto cuesta un tour gastronómico para mi prima?": "px-t-545-ex1",
    "¿Sería posible cambiar la fecha?": "px-p-604-ex1",
    "¿La playa está cerca de aquí?": "px-b-527-ex1",
    "¿Puedo cambiar mi reserva de un city tour al domingo?": "px-t-546-ex1",
    "Me preguntaba si podrías ayudarme.": "px-p-605-ex1",
    "Voy a la oficina los fines de semana.": "px-b-528-ex1",
    "¿Qué sucede si se cancela un crucero al atardecer?": "px-t-547-ex1",
    "¿Te importa si me uno a ti?": "px-p-607-ex1",
    "Fui al centro después de clase.": "px-b-529-ex1",
    "¿Sigue disponible una excursión de un día en marzo?": "px-t-548-ex1",
    "Le escribo para confirmar nuestro encuentro.": "px-p-609-ex1",
    "Estaré en la estación después del almuerzo.": "px-b-530-ex1",
    "¿Podrías recogerme en la playa para una clase de cocina?": "px-t-549-ex1",
    "Gracias por responder tan rápido.": "px-p-610-ex1",
    "Vayamos al hotel después de cenar.": "px-b-531-ex1",
    "¿Un tour gastronómico finaliza en la parada de autobús?": "px-t-550-ex1",
    "Agradezco tu ayuda.": "px-p-611-ex1",
    "¿Quieres ir al parque?": "px-b-532-ex1",
    "¿Cuánto dura un recorrido por la ciudad?": "px-t-551-ex1",
    "Por favor, avíseme si necesita algo.": "px-p-612-ex1",
    "Quiero ir al supermercado.": "px-b-533-ex1",
    "¿Un crucero al atardecer es bueno para mi hermano?": "px-t-552-ex1",
    "Avísame cuando estés libre.": "px-p-613-ex1",
    "Voy al banco después del almuerzo.": "px-b-534-ex1",
    "¿Cuál es el punto de encuentro para una excursión de un día?": "px-t-553-ex1",
    "A la espera de saber de ti.": "px-p-614-ex1",
    "¿Vas a la playa?": "px-b-535-ex1",
    "¿Podrían llamar a un tour gastronómico para confirmar mi reserva?": "px-t-554-ex1",
    "Pido disculpas por la demora.": "px-p-615-ex1",
    "¿Has estado en la oficina?": "px-b-536-ex1",
    "¿Hay algún descuento para un city tour hoy?": "px-t-555-ex1",
    "Mis disculpas por el error.": "px-p-616-ex1",
    "He estado en el centro antes.": "px-b-537-ex1",
    "¿Ofreces un precio de estudiante para un crucero al atardecer?": "px-t-556-ex1",
    "¿Podrías aclarar este punto?": "px-p-617-ex1",
    "¿Hay una farmacia cerca del aeropuerto?": "px-b-538-ex1",
    "¿Puedo pagar una excursión de un día mediante pago móvil?": "px-t-557-ex1",
    "Sólo para confirmar, ¿quieres dos?": "px-p-618-ex1",
    "Nos vemos en el aeropuerto.": "px-b-539-ex1",
    "¿Cuál es la política de cancelación para un tour gastronómico?": "px-t-558-ex1",
    "¿Podrías confirmar la fecha?": "px-p-619-ex1",
    "¿Cuál es la mejor manera de llegar a la cafetería?": "px-b-540-ex1",
    "¿Está incluido el transporte en un city tour?": "px-t-559-ex1",
    "Me gustaría confirmar mi reserva.": "px-p-620-ex1",
    "¿Cuánto tiempo se tarda en caminar hasta la biblioteca?": "px-b-541-ex1",
    "¿Está incluido el almuerzo en un crucero al atardecer para cuatro personas?": "px-t-560-ex1",
    "Respecto a tu correo electrónico, estoy de acuerdo.": "px-p-621-ex1",
    "Tome el metro hasta el aeropuerto.": "px-b-542-ex1",
    "¿Podría hacer una excursión de un día en tailandés?": "px-t-561-ex1",
    "Respecto a la factura, está pagada.": "px-p-622-ex1",
    "Normalmente tomo un taxi hasta la cafetería.": "px-b-543-ex1",
    "¿Dónde puedo comprar entradas para el jardín botánico?": "px-t-562-ex1",
    "Como ya hemos dicho, nos reuniremos a las tres.": "px-p-623-ex1",
    "¿Qué ferry va a la biblioteca?": "px-b-544-ex1",
    "¿Hay cola para el mercado nocturno de las 6 de la tarde?": "px-t-563-ex1",
    "Como se mencionó anteriormente, la fecha límite es el viernes.": "px-p-624-ex1",
    "¿Un coche de alquiler para cerca de la farmacia?": "px-b-545-ex1",
    "¿Cuánto dura la espera por el río?": "px-t-564-ex1",
    "Encuentre el informe adjunto.": "px-p-625-ex1",
    "La boda es a las 8:30.": "px-b-546-ex1",
    "¿Existe una entrada online para el casco antiguo?": "px-t-565-ex1",
    "Adjunto factura del mes de junio.": "px-p-626-ex1",
    "La entrevista es el lunes.": "px-b-547-ex1",
    "¿El mercado principal acepta una tarjeta de regalo?": "px-t-566-ex1",
    "Consulte los detalles a continuación.": "px-p-627-ex1",
    "El juego es en junio.": "px-b-548-ex1",
    "¿Existe entrada combinada para el jardín botánico y el puente?": "px-t-567-ex1",
    "Me estoy comunicando sobre una vacante de trabajo.": "px-p-628-ex1",
    "¿La presentación es el viernes?": "px-b-549-ex1",
    "¿Cuál es el mejor mirador de Tokio?": "px-t-568-ex1",
    "¿Podríamos reunirnos el miércoles?": "px-p-629-ex1",
    "¿La reunión es a las 8:30?": "px-b-550-ex1",
    "¿Dónde puedo ver toda la ciudad de Sydney?": "px-t-569-ex1",
    "¿Podemos programar una llamada para el lunes?": "px-p-630-ex1",
    "Tengo la boda el martes.": "px-b-551-ex1",
    "¿Hay un crucero por el río en Bangkok?": "px-t-570-ex1",
    "¿Te convienen las tres en punto?": "px-p-631-ex1",
    "Tengo la entrevista a medianoche.": "px-b-552-ex1",
    "¿Por qué es conocido Singapur?": "px-t-571-ex1",
    "¿Estás disponible el lunes?": "px-p-632-ex1",
    "Tengo el juego después de clase.": "px-b-553-ex1",
    "¿Qué barrio es mejor para hacer búlder en Seúl?": "px-t-572-ex1",
    "¿Te conviene el martes?": "px-p-633-ex1",
    "Voy a la presentación el lunes.": "px-b-554-ex1",
    "¿Busan es bueno para una excursión de un día con mi hermano?": "px-t-573-ex1",
    "Movamos la reunión a tres.": "px-p-634-ex1",
    "Estoy ocupado con la reunión después de la cena.": "px-b-555-ex1",
    "¿Dónde debería quedarme en Tokio durante una hora?": "px-t-574-ex1",
    "Me temo que tengo que cancelar.": "px-p-635-ex1",
    "Estoy disponible después de la boda.": "px-b-556-ex1",
    "¿La oficina es una buena zona para quedarse treinta minutos?": "px-t-575-ex1",
    "Desafortunadamente, estamos completos.": "px-p-636-ex1",
    "Estoy ocupado antes de la entrevista.": "px-b-557-ex1",
    "¿Cuánto cuesta una habitación de hotel en Sídney en noviembre?": "px-t-576-ex1",
    "Me temo que el cambio no es posible.": "px-p-637-ex1",
    "Tengo veinte minutos antes del viaje.": "px-b-558-ex1",
    "¿Cuándo es la temporada baja en Bangkok?": "px-t-577-ex1",
    "Lamentamos informarle que su vuelo está cancelado.": "px-p-638-ex1",
    "El juego comienza en una hora.": "px-b-559-ex1",
    "¿Es junio la temporada de lluvias en Tailandia?": "px-t-578-ex1",
    "Gracias por su comprensión.": "px-p-639-ex1",
    "¿Tienes una chaqueta de mezclilla en talla extra grande?": "px-b-560-ex1",
    "¿Necesito visa para visitar Corea por medio día?": "px-t-579-ex1",
    "Estaré feliz de poder ayudar.": "px-p-640-ex1",
    "¿Puedo probarme un traje azul marino?": "px-b-561-ex1",
    "¿Cuál es la mejor manera de viajar por Canadá?": "px-t-580-ex1",
    "Estaré encantado de unirme a la reunión.": "px-p-641-ex1",
    "Estoy buscando un vestido de verano.": "px-b-562-ex1",
    "¿Qué idioma habla la gente en Vietnam?": "px-t-581-ex1",
    "Déjame revisarlo para ti.": "px-p-642-ex1",
    "Este reloj es gris oscuro.": "px-b-563-ex1",
    "¿Qué moneda usan en México?": "px-t-582-ex1",
    "Lo investigaré de inmediato.": "px-p-643-ex1",
    "La billetera viene en rojo brillante.": "px-b-564-ex1",
    "¿Se esperan propinas en España?": "px-t-583-ex1",
    "Me comunicaré contigo el viernes.": "px-p-644-ex1",
    "Este teléfono es demasiado blando.": "px-b-565-ex1",
    "¿Cómo es la comida local en Corea?": "px-t-584-ex1",
    "Haré un seguimiento la próxima semana.": "px-p-645-ex1",
    "Es un poco grande.": "px-b-566-ex1",
    "¿Es fácil encontrar bibimbap en Nueva York?": "px-t-585-ex1",
    "Por favor no dude en contactarme.": "px-p-646-ex1",
    "Necesito talla pequeña.": "px-b-567-ex1",
    "¿Hay algún supermercado abierto por la mañana en Seúl?": "px-t-586-ex1",
    "Comuníquese con nosotros si tiene preguntas.": "px-p-647-ex1",
    "Esa es una bonita chaqueta.": "px-b-568-ex1",
    "¿Dónde puedo comprar entradas en Seúl?": "px-t-587-ex1",
    "Si tiene alguna pregunta, por favor pregunte.": "px-p-648-ex1",
    "Tomo un americano helado todas las mañanas.": "px-b-569-ex1",
    "¿Una oficina de correos realiza entregas al museo?": "px-t-588-ex1",
    "Si tienes alguna pregunta, solo pregunta.": "px-p-649-ex1",
    "Tomo un batido después del almuerzo.": "px-b-570-ex1",
    "¿Puedo recibir tazas enviadas a Australia?": "px-t-589-ex1",
    "Déjame saber tus pensamientos.": "px-p-650-ex1",
    "Tomo un chocolate caliente por la noche.": "px-b-571-ex1",
    "¿A qué hora cierra el mercado en Singapur?": "px-t-590-ex1",
    "¿Podría recibir su opinión sobre el plan?": "px-p-651-ex1",
    "Tomo un café con leche antes de acostarme.": "px-b-572-ex1",
    "¿Está abierto el mercado los domingos en París?": "px-t-591-ex1",
    "Estoy de acuerdo con usted.": "px-p-652-ex1",
    "Tomo un americano helado con el desayuno.": "px-b-573-ex1",
    "¿Hay puestos de comida callejera cerca del mercado nocturno?": "px-t-592-ex1",
    "Estoy completamente de acuerdo.": "px-p-653-ex1",
    "Tomo un batido los fines de semana.": "px-b-574-ex1",
    "¿Qué comida callejera debería probar en Busan?": "px-t-593-ex1",
    "Entiendo tu punto, pero necesitamos más tiempo.": "px-p-654-ex1",
    "No bebo chocolate caliente por la noche.": "px-b-575-ex1",
    "¿Es seguro comer comida callejera en Tokio?": "px-t-594-ex1",
    "Ese es un buen punto.": "px-p-655-ex1",
    "No bebo un café con leche después del almuerzo.": "px-b-576-ex1",
    "¿Es segura el agua del grifo en Canadá?": "px-t-595-ex1",
    "¿Podría agregar algo?": "px-p-656-ex1",
    "No bebo un americano helado antes de acostarme.": "px-b-577-ex1",
    "¿Dónde puedo comprar agua embotellada cerca del río?": "px-t-596-ex1",
    "Sinceramente prefiero el plan A.": "px-p-657-ex1",
    "No bebo batidos entre semana.": "px-b-578-ex1",
    "¿Hay un baño público en el casco antiguo?": "px-t-597-ex1",
    "En mi opinión, deberíamos esperar.": "px-p-658-ex1",
    "Mañana vamos a la farmacia.": "px-b-579-ex1",
    "¿El mercado principal es accesible para sillas de ruedas?": "px-t-598-ex1",
    "Desde mi punto de vista, esto funciona bien.": "px-p-659-ex1",
    "La semana que viene iremos al museo.": "px-b-580-ex1",
    "¿Hay un vestuario para bebés en el jardín botánico?": "px-t-599-ex1",
    "Creo que deberíamos esperar.": "px-p-660-ex1",
    "Este fin de semana vamos al gimnasio.": "px-b-581-ex1",
    "¿Hay un baño en el centro?": "px-t-600-ex1",
    "Quizás podríamos intentarlo de otra manera.": "px-p-661-ex1",
    "Iremos al centro comercial después del almuerzo.": "px-b-582-ex1",
    "¿Dónde puedo comprar las entradas?": "px-t-601-ex1",
    "¿Y si les preguntamos directamente?": "px-p-662-ex1",
    "El sábado iremos a la parada del autobús.": "px-b-583-ex1",
    "¿Cómo llego al aeropuerto?": "px-t-602-ex1",
    "¿Por qué no nos tomamos un descanso?": "px-p-663-ex1",
    "No iremos al aeropuerto mañana.": "px-b-584-ex1",
    "¿Está lejos del centro?": "px-t-603-ex1",
    "¿Podrías unirte a nosotros?": "px-p-664-ex1",
    "Hoy no iremos al café.": "px-b-585-ex1",
    "¿Hay algún banco cerca de aquí?": "px-t-604-ex1",
    "¿Crees que podrías ayudarme?": "px-p-665-ex1",
    "No iremos a la biblioteca este fin de semana.": "px-b-586-ex1",
    "Gire a la izquierda en la esquina.": "px-t-605-ex1",
    "Esperaba que pudieras ayudar.": "px-p-666-ex1",
    "No vamos a la farmacia después del trabajo.": "px-b-587-ex1",
    "Siga recto por dos cuadras.": "px-t-606-ex1",
    "¿Podrías hacerme un favor?": "px-p-667-ex1",
    "Estoy en el museo ahora mismo.": "px-b-588-ex1",
    "Son cinco minutos a pie.": "px-t-607-ex1",
    "Te debo una.": "px-p-668-ex1",
    "Estoy en el gimnasio esta mañana.": "px-b-589-ex1",
    "Tome la Línea 2 hasta el Ayuntamiento.": "px-t-608-ex1",
    "Gracias de nuevo por tu ayuda.": "px-p-669-ex1",
    "Estoy en el centro comercial después del trabajo.": "px-b-590-ex1",
    "¿Qué línea va al aeropuerto?": "px-t-609-ex1",
    "No hay problema.": "px-p-670-ex1",
    "Estoy en la parada del autobús hasta el mediodía.": "px-b-591-ex1",
    "¿Dónde me bajo?": "px-t-611-ex1",
    "No es un problema.": "px-p-671-ex1",
    "Estoy en el aeropuerto todo el día.": "px-b-592-ex1",
    "¿Cuántas paradas faltan?": "px-t-612-ex1",
    "Tengo una solicitud.": "px-p-672-ex1",
    "No estoy en el café ahora mismo.": "px-b-593-ex1",
    "¿Podrías llevarme a esta dirección?": "px-t-613-ex1",
    "Parece haber un error.": "px-p-673-ex1",
    "No estoy en la biblioteca esta mañana.": "px-b-594-ex1",
    "Por favor, deténgase aquí.": "px-t-614-ex1",
    "Creo que ha habido un malentendido.": "px-p-674-ex1",
    "Hoy no estoy en la farmacia.": "px-b-595-ex1",
    "Me gustaría registrarme.": "px-t-617-ex1",
    "¿Podrías verificarme el precio?": "px-p-675-ex1",
    "No estoy en el museo después del almuerzo.": "px-b-596-ex1",
    "Tengo una reserva en Park.": "px-t-618-ex1",
    "¿Podrías comprobar la fecha?": "px-p-676-ex1",
    "No estoy seguro de cómo pasear al perro.": "px-b-597-ex1",
    "Quisiera un cuarto doble.": "px-t-619-ex1",
    "Me gustaría hacer una queja.": "px-p-677-ex1",
    "¿Puedes mostrarme cómo conocer a un amigo?": "px-b-598-ex1",
    "¿Está incluido el desayuno en el precio?": "px-t-620-ex1",
    "Me gustaría reprogramar la reunión.": "px-p-679-ex1",
    "Sé cómo enviar un mensaje de texto.": "px-b-599-ex1",
    "¿A qué hora es el check-out?": "px-t-621-ex1",
    "Me gustaría solicitar una salida tardía.": "px-p-680-ex1",
    "Aprendí a leer un libro el año pasado.": "px-b-600-ex1",
    "¿Podría darme la contraseña de wifi?": "px-t-622-ex1",
    "¿Es posible pagar más tarde?": "px-p-681-ex1",
    "Soy Mina.": "px-b-601-ex1",
    "El aire acondicionado no funciona.": "px-t-623-ex1",
    "¿Existe alguna posibilidad de que puedas ayudar?": "px-p-682-ex1",
    "Mi nombre es Daniel Parque.": "px-b-602-ex1",
    "¿Podría conseguir una toalla extra?": "px-t-624-ex1",
    "¿Habría alguna manera de acelerarlo?": "px-p-683-ex1",
    "Encantado de conocerlo.": "px-b-603-ex1",
    "¿Podrías quedarte con mi equipaje?": "px-t-625-ex1",
    "Te agradecería mucho si pudieras llamarme.": "px-p-684-ex1",
    "Esta es mi amiga Ana.": "px-b-604-ex1",
    "¿Podrías llamarme un taxi?": "px-t-626-ex1",
    "Gracias de antemano por su ayuda.": "px-p-685-ex1",
    "Ese es mi asiento.": "px-b-605-ex1",
    "¿Puedo dejar mis maletas aquí?": "px-t-627-ex1",
    "Por favor disculpe mi respuesta tardía.": "px-p-686-ex1",
    "Hace frío hoy.": "px-b-606-ex1",
    "Una mesa para dos, por favor.": "px-t-628-ex1",
    "Disculpas por la respuesta tardía.": "px-p-687-ex1",
    "Esta es una gran ciudad.": "px-b-607-ex1",
    "¿Puedo ver el menú, por favor?": "px-t-630-ex1",
    "Gracias por tu paciencia.": "px-p-688-ex1",
    "Tengo dos hermanos.": "px-b-608-ex1",
    "¿Qué me recomienda de postre?": "px-t-631-ex1",
    "Sigamos en contacto.": "px-p-689-ex1",
    "No tengo bolígrafo.": "px-b-609-ex1",
    "Tomaré esto, por favor.": "px-t-632-ex1",
    "Fue genial conocerte.": "px-p-690-ex1",
    "Quiero un café, por favor.": "px-b-610-ex1",
    "Me gustaría la ensalada sin cebolla.": "px-t-633-ex1",
    "Fue agradable hablar contigo.": "px-p-691-ex1",
    "Me gustaría una mesa para dos.": "px-b-611-ex1",
    "Soy alérgico a las nueces.": "px-t-634-ex1",
    "¡Que tengas una buena!": "px-p-692-ex1",
    "Necesito agua.": "px-b-612-ex1",
    "¿Es picante esta salsa?": "px-t-635-ex1",
    "¡Que tengas un viaje seguro!": "px-p-693-ex1",
    "¿Te gusta el café?": "px-b-613-ex1",
    "¿Puedo hacer que esto funcione?": "px-t-636-ex1",
    "Por favor, saluda de mi parte a tu familia.": "px-p-694-ex1",
    "¿Te gusta la pizza?": "px-b-614-ex1",
    "¿Podríamos darnos la factura, por favor?": "px-t-637-ex1",
    "Espero tener noticias tuyas pronto.": "px-p-695-ex1",
    "¿Es usted un estudiante?": "px-b-615-ex1",
    "¿Puedo pagar con tarjeta de crédito?": "px-t-638-ex1",
    "Por favor, háganos saber su decisión antes del viernes.": "px-p-696-ex1",
    "¿Es este tu bolso?": "px-b-616-ex1",
    "¿Está incluida la propina?": "px-t-639-ex1",
    "Me gustaría hacer un pedido de dos cajas.": "px-p-697-ex1",
    "¿Qué es esa luz?": "px-b-618-ex1",
    "¿Puedo obtener un recibo?": "px-t-641-ex1",
    "¿Podrías enviarme una cotización del trabajo?": "px-p-698-ex1",
    "¿Quién es ese?": "px-b-619-ex1",
    "Simplemente estoy mirando, gracias.": "px-t-642-ex1",
    "¿Cuál es el mejor precio que puedes ofrecer?": "px-p-699-ex1",
    "¿Cuándo es la reunión?": "px-b-620-ex1",
    "¿Lo tienes en talla grande?": "px-t-643-ex1",
    "Gracias por su negocio.": "px-p-700-ex1",
    "¿Qué tal estás?": "px-b-621-ex1",
    "¿Cuánto es con impuestos?": "px-t-646-ex1",
    "Estimada Sra. Park,": "px-p-701-ex1",
    "¿Cuántas personas?": "px-b-623-ex1",
    "¿Hay algún descuento?": "px-t-647-ex1",
    "Espero que este correo electrónico te encuentre bien.": "px-p-702-ex1",
    "¿Cuánto tiempo se tarda?": "px-b-624-ex1",
    "¿Puedo obtener un reembolso?": "px-t-648-ex1",
    "Gracias por comunicarte.": "px-p-703-ex1",
    "Soy de Vietnam.": "px-b-625-ex1",
    "¿Puedo cambiar esto?": "px-t-649-ex1",
    "Me estoy comunicando para dar seguimiento a nuestra llamada.": "px-p-704-ex1",
    "Vivo en Seúl.": "px-b-626-ex1",
    "Me gustaría tres de estos.": "px-t-650-ex1",
    "Espero que no te importe que siga.": "px-p-705-ex1",
    "Trabajo en un banco.": "px-b-627-ex1",
    "Un café grande, por favor.": "px-t-652-ex1",
    "Sólo una nota rápida para agradecer.": "px-p-706-ex1",
    "Estoy aprendiendo inglés.": "px-b-628-ex1",
    "Por aquí, por favor.": "px-t-653-ex1",
    "Le agradecería si pudiera confirmar la recepción.": "px-p-707-ex1",
    "¿Puedo tener el menú?": "px-b-629-ex1",
    "¿Puedo conseguirlo con leche de avena?": "px-t-654-ex1",
    "Espero escuchar de usted.": "px-p-708-ex1",
    "¿Me puedes ayudar?": "px-b-630-ex1",
    "Sin azúcar, por favor.": "px-t-655-ex1",
    "Un cordial saludo, Jin.": "px-p-709-ex1",
    "¿Podrías ayudarme, por favor?": "px-b-631-ex1",
    "¿Puedo conseguir otra taza?": "px-t-656-ex1",
    "Si necesitas algo más, házmelo saber.": "px-p-710-ex1",
    "¿Puedo tomar agua, por favor?": "px-b-632-ex1",
    "Necesito ayuda.": "px-t-658-ex1",
    "Estoy siguiendo mi correo electrónico anterior.": "px-p-711-ex1",
    "Puedo nadar.": "px-b-633-ex1",
    "¿Podrías mostrarme en el mapa?": "px-t-660-ex1",
    "En respuesta a su mensaje,...": "px-p-712-ex1",
    "No puedo comer comida picante.": "px-b-634-ex1",
    "¿Puedes escribirlo?": "px-t-661-ex1",
    "Gracias por tu amabilidad.": "px-p-713-ex1",
    "No como carne.": "px-b-635-ex1",
    "¿Podrías decir eso más lento?": "px-t-662-ex1",
    "Quería compartir una actualización.": "px-p-714-ex1",
    "Normalmente tomo té.": "px-b-636-ex1",
    "Lo siento, no entendí eso.": "px-t-664-ex1",
    "Te adjunto la factura.": "px-p-715-ex1",
    "Estoy esperando el autobús.": "px-b-637-ex1",
    "¿Podrías traducirme esto?": "px-t-665-ex1",
    "Como prometí, aquí está el archivo.": "px-p-716-ex1",
    "Hay un banco cerca de aquí.": "px-b-638-ex1",
    "Necesito ver a un médico.": "px-t-666-ex1",
    "Confío que todo esté bien.": "px-p-717-ex1",
    "Hay dos habitaciones.": "px-b-639-ex1",
    "No me siento bien hoy.": "px-t-667-ex1",
    "Por favor mantenme informado sobre cualquier cambio.": "px-p-718-ex1",
    "¿Hay alguna farmacia por aquí?": "px-b-640-ex1",
    "Me duele aquí.": "px-t-669-ex1",
    "Estoy enviando una copia a mi colega, que maneja su cuenta.": "px-p-719-ex1",
    "Vamos.": "px-b-641-ex1",
    "¿Necesito una receta?": "px-t-671-ex1",
    "Perdón por la demora en comunicarnos con usted.": "px-p-720-ex1",
    "Creo que es bueno.": "px-b-642-ex1",
    "¿Con qué frecuencia debo tomarlo?": "px-t-672-ex1",
    "¿Podemos programar una llamada la próxima semana?": "px-p-721-ex1",
    "Me gusta esta ciudad.": "px-b-643-ex1",
    "Llame a una ambulancia ahora mismo, por favor.": "px-t-673-ex1",
    "¿Estás disponible el lunes por la mañana?": "px-p-722-ex1",
    "No me gustan los lugares ruidosos.": "px-b-644-ex1",
    "¿Dónde está el hospital más cercano al centro?": "px-t-674-ex1",
    "¿Cómo es tu agenda esta semana?": "px-p-723-ex1",
    "No soy de aquí.": "px-b-645-ex1",
    "Perdí mi pasaporte.": "px-t-675-ex1",
    "Estoy disponible en cualquier momento después de las dos.": "px-p-724-ex1",
    "No está lejos.": "px-b-646-ex1",
    "Necesito un informe policial.": "px-t-678-ex1",
    "Reprogramemos la reunión para el jueves.": "px-p-725-ex1",
    "Té y tostadas, por favor.": "px-b-647-ex1",
    "¿Es seguro caminar aquí de noche?": "px-t-679-ex1",
    "¿Aún te sirve el martes a las diez?": "px-p-726-ex1",
    "Es pequeño pero limpio.": "px-b-648-ex1",
    "¿Cuál es el número de emergencia?": "px-t-680-ex1",
    "Te envié una invitación de calendario.": "px-p-727-ex1",
    "Llego tarde por la lluvia.": "px-b-649-ex1",
    "Estoy esperando a mi amigo.": "px-t-681-ex1",
    "Únase a la llamada a las diez.": "px-p-728-ex1",
    "Estoy cansado, así que me voy a casa.": "px-b-650-ex1",
    "Estaré allí en cinco minutos.": "px-t-682-ex1",
    "¿Podríamos retrasar la reunión una hora?": "px-p-729-ex1",
    "¿Adónde vas?": "px-b-651-ex1",
    "Lamento hacerte esperar.": "px-t-683-ex1",
    "Tengo un conflicto en ese momento.": "px-p-730-ex1",
    "¿A qué hora abre la panadería?": "px-b-652-ex1",
    "Nos vemos en la estación.": "px-t-684-ex1",
    "¿Podemos limitarlo a 30 minutos?": "px-p-731-ex1",
    "¿Qué tipo de té tienes?": "px-b-653-ex1",
    "¿Estás libre esta noche?": "px-t-685-ex1",
    "Enviaré la agenda con antelación.": "px-p-732-ex1",
    "¿Qué autobús va al centro?": "px-b-654-ex1",
    "¿Qué vas a hacer este fin de semana?": "px-t-686-ex1",
    "¿Podrías reservar una sala para la reunión?": "px-p-733-ex1",
    "¿Cómo te llamas?": "px-b-655-ex1",
    "¿Quieres almorzar?": "px-t-687-ex1",
    "Nos reuniremos a las dos en la sala de conferencias.": "px-p-734-ex1",
    "Esto es delicioso.": "px-b-656-ex1",
    "Tomemos un café.": "px-t-688-ex1",
    "¿Empezamos la reunión?": "px-p-735-ex1",
    "Estoy buscando la estación.": "px-b-657-ex1",
    "Estoy en camino.": "px-t-689-ex1",
    "Llegaré diez minutos antes.": "px-p-736-ex1",
    "Voy a visitar a mis padres.": "px-b-658-ex1",
    "Llego tarde.": "px-t-690-ex1",
    "¿Podemos trasladar la fecha límite al viernes?": "px-p-737-ex1",
    "Voy al aeropuerto.": "px-b-659-ex1",
    "Nos vemos a las siete.": "px-t-691-ex1",
    "Me gustaría añadir un punto en la reunión.": "px-p-738-ex1",
    "Quiero comprar un billete.": "px-b-660-ex1",
    "Envíame un mensaje de texto cuando llegues.": "px-t-692-ex1",
    "Gracias a todos por unirse.": "px-p-739-ex1",
    "Me gustaría intentar eso.": "px-b-661-ex1",
    "¿Podrías enviarme la dirección?": "px-t-693-ex1",
    "Déjame informarte sobre el momento.": "px-p-740-ex1",
    "Me tengo que ir ahora.": "px-b-662-ex1",
    "¿Qué aplicación usas para los taxis?": "px-t-694-ex1",
    "¿Podrías enviar el informe?": "px-p-741-ex1",
    "Necesito usar el baño.": "px-b-663-ex1",
    "¿A qué hora cierras?": "px-t-695-ex1",
    "¿Serías tan amable de compartir el archivo?": "px-p-742-ex1",
    "No lo sé, lo siento.": "px-b-664-ex1",
    "¿Cómo vuelvo a mi hotel?": "px-t-696-ex1",
    "Me preguntaba si podrías ayudarme con el informe.": "px-p-743-ex1",
    "Lo entiendo, gracias.": "px-b-665-ex1",
    "¿Podrías vigilar mi bolso?": "px-t-698-ex1",
    "Cuando tengas la oportunidad, ¿podrías comprobar la factura?": "px-p-744-ex1",
    "¿Hablas español?": "px-b-666-ex1",
    "¿Dónde puedo cargar mi teléfono?": "px-t-699-ex1",
    "Significaría mucho si pudieras ayudar.": "px-p-745-ex1",
    "¿Cómo se dice esto en inglés?": "px-b-667-ex1",
    "¿Cuál es la mejor manera de moverse?": "px-t-700-ex1",
    "Realmente agradecería tu ayuda con esto.": "px-p-746-ex1",
    "¿Qué significa \"cola\"?": "px-b-668-ex1",
    "¿Es esta la puerta del vuelo 204?": "px-t-701-ex1",
    "¿Podrías mantenerme informado sobre este proyecto?": "px-p-747-ex1",
    "Tengo treinta y dos años.": "px-b-669-ex1",
    "¿Cuándo comienza el embarque de nuestro vuelo?": "px-t-702-ex1",
    "Sólo comprobando el estado.": "px-p-748-ex1",
    "Es mi bolso.": "px-b-670-ex1",
    "¿Puedo cambiar a un vuelo anterior?": "px-t-703-ex1",
    "¿Tuviste la oportunidad de mirar mi correo electrónico?": "px-p-749-ex1",
    "Estoy aquí por trabajo.": "px-b-671-ex1",
    "¿Hay otro vuelo a Busan?": "px-t-704-ex1",
    "Me gustaría solicitar una copia de la factura.": "px-p-750-ex1",
    "Esta es mi primera vez aquí.": "px-b-672-ex1",
    "¿Cuánto dura el vuelo a Tokio?": "px-t-705-ex1",
    "¿Podrías confirmar los números mañana?": "px-p-751-ex1",
    "Soy bueno cocinando.": "px-b-673-ex1",
    "Tengo una computadora portátil en mi bolso.": "px-t-706-ex1",
    "Revise el archivo adjunto lo antes posible.": "px-p-752-ex1",
    "¡Eso suena genial!": "px-b-674-ex1",
    "¿Dónde pongo mi computadora portátil?": "px-t-707-ex1",
    "¿Podrías reenviarme ese correo electrónico?": "px-p-753-ex1",
    "Lamento llegar tarde.": "px-b-675-ex1",
    "¿Necesito mostrar mi pasaporte?": "px-t-708-ex1",
    "Le estaría muy agradecido si pudiera confirmar la recepción.": "px-p-754-ex1",
    "Disculpe, ¿dónde está el baño?": "px-b-676-ex1",
    "¿Podrías vigilar mi bolso un momento?": "px-t-709-ex1",
    "¿Podrías enviarme una actualización rápida?": "px-p-755-ex1",
    "Gracias por su ayuda.": "px-b-677-ex1",
    "Mi vuelo está retrasado.": "px-t-711-ex1"
  };
  function b2AudioFor(text) {
    var k = String(text == null ? '' : text).replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    return B2_AUDIO_MAP[k] ? B2_AUDIO_BASE + B2_AUDIO_DIR + B2_AUDIO_MAP[k] + '.mp3' : null;
  }
  function sampleAudioFile(text) {
    var s = String(text == null ? '' : text);
    if (SAMPLE_AUDIO_MAP[s]) return SAMPLE_AUDIO_MAP[s];
    var k = s.replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    if (SAMPLE_AUDIO_MAP[k]) return SAMPLE_AUDIO_MAP[k];
    return b2AudioFor(s) || b2AudioFor(k);
  }
  function stopSampleAudio() {
    sampleAudio.token++;
    sampleAudio.playing = null;
    if (sampleAudio.el) {
      try { sampleAudio.el.onended = null; sampleAudio.el.onerror = null; sampleAudio.el.pause(); } catch (e) {}
      try { sampleAudio.el.currentTime = 0; } catch (e) {}
    }
  }
  function sampleAudioPlay(text, rate, onEnd, onFail) {
    var file = sampleAudioFile(text);
    if (!file) return false;
    rate = rate || 1;
    try {
      try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
      ttsSeq++;
      if (!sampleAudio.el) {
        var a = new window.Audio();
        a.preload = 'auto';
        sampleAudio.el = a;
      }
      var el = sampleAudio.el;
      var tok = ++sampleAudio.token;
      var done = false;
      el.onended = function () { if (done || tok !== sampleAudio.token) return; done = true; sampleAudio.playing = null; if (onEnd) onEnd('done'); };
      el.onerror = function () { if (done || tok !== sampleAudio.token) return; done = true; sampleAudio.playing = null; if (onFail) onFail('error'); };
      try { el.pause(); } catch (e) {}
      el.src = file;
      try {
        el.playbackRate = rate; el.defaultPlaybackRate = rate;
        el.preservesPitch = true; el.mozPreservesPitch = true; el.webkitPreservesPitch = true;
      } catch (e) {}
      el.onloadedmetadata = function () { try { el.playbackRate = rate; } catch (e) {} };
      sampleAudio.playing = { text: String(text), file: file, rate: rate };
      sampleAudio.last = { text: String(text), file: file, rate: rate, t: Date.now() };
      var p = el.play();
      if (p && typeof p.then === 'function') {
        p.catch(function () {
          if (done || tok !== sampleAudio.token) return;
          done = true; sampleAudio.playing = null;
          if (onFail) onFail('error');
        });
      }
      return true;
    } catch (e) { return false; }
  }
  function speakTTS(text, rate, onend) {
    if (!synth) { try { synth = window.speechSynthesis || null; } catch (e) {} }
    if (!text || !synth || typeof window.SpeechSynthesisUtterance !== 'function') { if (onend) setTimeout(onend, 30); return; }
    try {
      stopSampleAudio();
      var u = new window.SpeechSynthesisUtterance(String(text));
      u.lang = VOICE_LANG; u.rate = rate || 1; u.pitch = 1;
      applyVoice(u, VOICE_LANG);
      var my = ++ttsSeq;
      if (onend) u.onend = function () { if (my === ttsSeq) onend(); };
      try { synth.cancel(); } catch (e) {}
      synth.speak(u);
      questListen();
    } catch (e) { if (onend) setTimeout(onend, 30); }
  }
  function speak(text, rate, onend) {
    rate = rate || 1;
    if (sampleAudioFile(text)) {
      if (sampleAudioPlay(text, rate, onend, function () { speakTTS(text, rate, onend); })) { questListen(); return; }
    }
    speakTTS(text, rate, onend);
  }
  /* ── /Native sample MP3 ── */
  function loop3(text, base) {
    var r = base || 1;
    speak(text, r, function () { speak(text, r * 0.8, function () { speak(text, r, null); }); });
  }

  /* ═══════════════ Toast ═══════════════ */
  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast'); if (!el) return;
    el.textContent = msg; el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  /* ═══════════════ Language ═══════════════ */
  function applyI18n() {
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $$('[data-i18n-html]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-i18n-html')); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    $$('[data-i18n-ph]').forEach(function (el) { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph'))); });
    document.documentElement.setAttribute('lang', state.lang === 'zh' ? 'zh-Hans' : state.lang);
    $$('.lang-btn').forEach(function (b) {
      var on = b.getAttribute('data-lang') === state.lang;
      b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function fillCounts() {
    var c = counts(); var pt = totals();
    var map = { tabPron: { pr: fmt(c.pr) }, tabVocab: { voc: fmt(c.voc) }, tabPatterns: { pat: fmt(c.pat) }, tabSurvival: { surv: fmt(c.surv) },
      tabDialects: { dial: fmt(c.dial) }, tabTextbook: { tb: fmt(c.tb) }, tabVibe: { vb: c.vb, rz: c.rz }, tabConnectors: { glue: fmt(c.glue) },
      tabBusiness: { biz: fmt(c.biz) }, tabHumor: { hum: fmt(c.hum) }, heroTotal: { n: fmt(pt.total) },
      heroSub: { pr: fmt(c.pr), voc: fmt(c.voc), pat: fmt(c.pat), surv: fmt(c.surv), dial: fmt(c.dial), tb: fmt(c.tb), vb: fmt(c.vb), rz: fmt(c.rz), glue: fmt(c.glue), biz: fmt(c.biz), hum: fmt(c.hum) },
      prTitle: { pr: fmt(c.pr) }, vocTitle: { voc: fmt(c.voc) }, patTitle: { pat: fmt(c.pat) }, survTitle: { surv: fmt(c.surv) }, dialTitle: { dial: fmt(c.dial) },
      textbookTitle: { tb: fmt(c.tb) }, vibeTitle: { vb: fmt(c.vb) }, vibeSegSlider: { vb: fmt(c.vb) }, vibeSegRizz: { rz: fmt(c.rz) } };
    Object.keys(map).forEach(function (key) {
      $$('[data-i18n="' + key + '"]').forEach(function (el) {
        var txt = t(key, map[key]);
        if (key === 'tabVibe') txt = txt.split('{vb+rz}').join(c.vb + c.rz).split('{vb}').join(c.vb).split('{rz}').join(c.rz);
        el.textContent = txt;
      });
    });
    /* safety: any leftover {placeholder} in static i18n nodes gets the plain value without braces */
    $$('[data-i18n]').forEach(function (el) {
      var x = el.textContent;
      if (x.indexOf('{') >= 0 && x.indexOf('}') >= 0) el.textContent = x.replace(/\{([a-z+]+)\}/g, function (m, k) { var v = map[el.getAttribute('data-i18n')]; return ''; }).replace(/\s*\(\s*\)/g, '').trim();
    });
    var p = totals();
    var note = $('#proNote'); if (note) note.textContent = t('proNote', { p: fmt(p.pro), n: fmt(p.total), s: fmt(p.sample) });
  }
  function setLang(l) {
    if (LANGS.indexOf(l) < 0) l = 'en';
    state.lang = l; store.set(LS.lang, l);
    applyI18n(); fillCounts(); renderQuest(); renderStreak();
    renderPron(); renderVocab(); renderPatterns(); renderSurvival(); renderDialects(); renderTextbook(); renderVibe(); renderRizz();
    if (state.glueLoaded) renderGlue();
    if (D.business) renderBusiness();
    if (D.humor) renderHumor();
    if (state.tab === 'review') renderReview();
    if (state.tab === 'quiz') renderQuiz();
    if (!$('#gSearchModal').hidden) renderSearchResults();
  }

  /* ═══════════════ Tabs ═══════════════ */
  var TABS = ['pron', 'vocab', 'patterns', 'survival', 'dialects', 'textbook', 'vibe', 'business', 'humor', 'connectors', 'review', 'quiz'];
  function showTab(name) {
    if (TABS.indexOf(name) < 0) name = 'pron';
    state.tab = name;
    $$('.mode-tab').forEach(function (b) {
      var on = b.getAttribute('data-tab') === name;
      b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $$('.panel').forEach(function (p) { p.hidden = p.id !== 'panel-' + name; });
    if (name === 'connectors') { ensureExt('glue', renderGlue); }
    if (name === 'vocab') { ensureExt('vocab', renderVocab); }
    if (name === 'patterns') { ensureExt('patterns', renderPatterns); }
    if (name === 'survival') { ensureExt('survival', renderSurvival); }
    if (name === 'dialects') { ensureExt('dialects', renderDialects); }
    if (name === 'textbook') { ensureExt('textbook', renderTextbook); }
    if (name === 'business') { ensureExt('business', renderBusiness); }
    if (name === 'humor') { ensureExt('humor', renderHumor); }
    if (name === 'vibe') { ensureExt('rizz', renderRizz); }
    if (name === 'review') renderReview();
    if (name === 'quiz') renderQuiz();
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) {}
  }

  /* ═══════════════ Streak & Today's 3-Min Course ═══════════════ */
  function loadStreak() {
    var s = null; try { s = JSON.parse(store.get(LS.streak) || 'null'); } catch (e) {}
    if (!s || typeof s !== 'object') s = { n: 0, last: '', freeze: 1, freezeWeek: '' };
    return s;
  }
  function weekKey(d) { d = d || new Date(); var t2 = new Date(d.getFullYear(), 0, 1); var w = Math.floor((((d - t2) / 86400000) + t2.getDay() + 1) / 7); return d.getFullYear() + '-W' + w; }
  function touchStreak() {
    var s = loadStreak(); var td = todayStr(); var wk = weekKey();
    if (s.freezeWeek !== wk) { s.freeze = 1; s.freezeWeek = wk; }
    if (s.last === td) return s;
    if (!s.last) { s.n = 1; }
    else {
      var gap = dayDiff(s.last, td);
      if (gap === 1) s.n = (s.n || 0) + 1;
      else if (gap === 2 && s.freeze > 0) { s.freeze -= 1; s.n = (s.n || 0) + 1; }
      else s.n = 1;
    }
    s.last = td; store.set(LS.streak, JSON.stringify(s));
    return s;
  }
  function renderStreak() {
    var s = loadStreak(); var el = $('#streakBadge'); if (!el) return;
    el.textContent = s.n > 1 ? t('streakMany', { n: s.n }) : t('streakOne');
  }
  function loadQuest() {
    var td = todayStr(); var q = null; try { q = JSON.parse(store.get(LS.quest) || 'null'); } catch (e) {}
    if (!q || q.date !== td) q = { date: td, listen: 0, save: 0, quiz: 0 };
    state.quest = q; return q;
  }
  function saveQuest() {
    store.set(LS.quest, JSON.stringify(state.quest));
    var days = {}; try { days = JSON.parse(store.get(LS.questDays) || '{}') || {}; } catch (e) {}
    var done = state.quest.listen >= 3 && state.quest.save >= 1 && state.quest.quiz >= 1;
    if (done) days[state.quest.date] = 1;
    store.set(LS.questDays, JSON.stringify(days));
    renderQuest();
  }
  function questListen() { var q = state.quest; if (q.date !== todayStr()) q = loadQuest(); if (q.listen < 3) { q.listen++; saveQuest(); } }
  function questSave() { var q = state.quest; if (q.date !== todayStr()) q = loadQuest(); if (q.save < 1) { q.save = 1; saveQuest(); } }
  function questQuiz() { var q = state.quest; if (q.date !== todayStr()) q = loadQuest(); if (q.quiz < 1) { q.quiz = 1; saveQuest(); } }
  function renderQuest() {
    var el = $('#questBar'); if (!el) return;
    var q = loadQuest(); var s = loadStreak();
    var done = (q.listen >= 3 ? 1 : 0) + (q.save >= 1 ? 1 : 0) + (q.quiz >= 1 ? 1 : 0);
    var due = srsDueList().length;
    var days = {}; try { days = JSON.parse(store.get(LS.questDays) || '{}') || {}; } catch (e) {}
    var wd = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    var now = new Date(); var dow = (now.getDay() + 6) % 7; var monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dow);
    var weekHt = '';
    for (var i = 0; i < 7; i++) {
      var d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i); var ds = todayStr(d);
      var cls = ds === todayStr() ? 'is-today' : (ds < todayStr() ? (days[ds] ? 'is-done' : 'is-frozen') : 'is-future');
      var ico = ds === todayStr() ? '✨' : (days[ds] ? '🔥' : (ds < todayStr() ? '·' : '·'));
      weekHt += '<div class="quest-day ' + cls + '" data-date="' + ds + '"><span class="qd-w">' + wd[i] + '</span><span class="qd-n">' + d.getDate() + '</span><span class="qd-ico" aria-hidden="true">' + ico + '</span></div>';
    }
    el.innerHTML =
      '<div class="quest-top"><span class="quest-title">' + esc(t('questTitle')) + '</span><span class="quest-badges">' +
      '<span class="quest-streak" id="questStreak">' + esc(s.n > 1 ? t('streakMany', { n: s.n }) : t('startToday')) + '</span>' +
      '<span class="quest-freeze" id="questFreeze" title="' + esc(t('qFreezeTitle')) + '">' + esc(t('qFreeze', { n: s.freeze })) + '</span>' +
      '<span class="quest-prog" id="questProgress">' + esc(t('qProg', { n: done })) + '</span></span></div>' +
      '<div class="quest-bar" role="progressbar" aria-valuemin="0" aria-valuemax="3" aria-valuenow="' + done + '" aria-label="' + esc(t('questTitle')) + '"><span style="width:' + Math.round(done / 3 * 100) + '%"></span></div>' +
      '<div class="quest-steps">' +
      '<button class="quest-step' + (q.listen >= 3 ? ' quest-done' : '') + '" type="button" data-quest-go="patterns" aria-pressed="' + (q.listen >= 3) + '"><span class="qs-ico" aria-hidden="true">🔊</span><span class="qs-txt">' + esc(t('qListen')) + '</span><span class="qs-num">' + Math.min(q.listen, 3) + '/3</span></button>' +
      '<button class="quest-step' + (q.save >= 1 ? ' quest-done' : '') + '" type="button" data-quest-go="vocab" aria-pressed="' + (q.save >= 1) + '"><span class="qs-ico" aria-hidden="true">🔖</span><span class="qs-txt">' + esc(t('qBookmark')) + '</span><span class="qs-num">' + Math.min(q.save, 1) + '/1</span></button>' +
      '<button class="quest-step' + (q.quiz >= 1 ? ' quest-done' : '') + '" type="button" data-quest-go="quiz" aria-pressed="' + (q.quiz >= 1) + '"><span class="qs-ico" aria-hidden="true">🎮</span><span class="qs-txt">' + esc(t('qQuiz')) + '</span><span class="qs-num">' + Math.min(q.quiz, 1) + '/1</span></button></div>' +
      '<div class="quest-actions">' +
      '<button class="quest-act quest-act-tone" type="button" data-open-vibelab="1">' + esc(t('qTone')) + '</button>' +
      '<button class="quest-act quest-act-srs" type="button" data-open-srs="1">' + esc(t('qReview')) + '<span class="quest-srs-badge" id="questSrsBadge">' + esc(due ? t('qSrsDue', { n: due }) : t('qSrsNone')) + '</span></button>' +
      '<button class="quest-act quest-act-hf" type="button" data-hf-open="1" aria-label="' + esc(t('hfStartAria')) + '"><span class="qah-main">' + esc(t('qHf')) + '</span><span class="qah-sub">' + esc(t('qHfSub')) + '</span></button></div>' +
      '<div class="quest-week" id="questWeek" role="group" aria-label="' + esc(t('qWeekAria')) + '">' + weekHt + '</div>';
  }

  /* ═══════════════ SRS Review Notebook ═══════════════ */
  var SRS_LADDER = [1, 3, 7, 14];
  function loadSrs() { try { state.srs = JSON.parse(store.get(LS.srs) || '{}') || {}; } catch (e) { state.srs = {}; } return state.srs; }
  function saveSrs() { store.set(LS.srs, JSON.stringify(state.srs)); }
  function srsAdd(id) {
    loadSrs();
    if (state.srs[id]) { delete state.srs[id]; saveSrs(); toast(t('srsToastGone')); }
    else { state.srs[id] = { box: 0, due: todayStr() }; saveSrs(); toast(t('srsToast')); questSave(); }
    renderQuest(); if (state.tab === 'review') renderReview();
  }
  function srsDueList() {
    loadSrs(); var td = todayStr(); var out = [];
    Object.keys(state.srs).forEach(function (id) { if ((state.srs[id].due || '') <= td) out.push(id); });
    return out;
  }
  function srsMeta(id) {
    var p = id.split(':'), k = p[0], iid = p[1], it;
    if (k === 'pron') { it = D.pron.items.filter(function (x) { return x.id === iid; })[0]; return it ? { front: it.ex, back: dt(it.t), sub: it.big } : null; }
    if (k === 'vocab') { it = D.vocab.items.filter(function (x) { return x.id === iid; })[0]; return it ? { front: it.es, back: dt(it.t) } : null; }
    if (k === 'survival') { it = D.survival.items.filter(function (x) { return x.id === iid; })[0]; return it ? { front: it.es, back: dt(it.t) } : null; }
    if (k === 'patterns') { it = D.patterns.items.filter(function (x) { return x.id === iid; })[0]; return it ? { front: it.ex[0].es, back: dt(it.ex[0].t), sub: it.formula } : null; }
    if (k === 'vibe') { it = D.vibe.items.filter(function (x) { return x.id === iid; })[0]; return it ? { front: it.levels[1].es, back: dt(it.levels[1].t), sub: dt(it.scene) } : null; }
    if (k === 'rizz') { it = D.rizz.items.filter(function (x) { return x.id === iid; })[0]; return it ? { front: it.es, back: dt(it.t) } : null; }
    if (k === 'glue') { it = (D.glue ? D.glue.items : []).filter(function (x) { return x.id === iid; })[0]; return it ? { front: it.es, back: dt(it.t), sub: it.ex.es } : null; }
    if (k === 'dialects') { it = D.dialects.items.filter(function (x) { return x.id === iid; })[0]; return it ? { front: it.a.es + ' / ' + it.b.es, back: dt(it.meaning), sub: dt(it.scene) } : null; }
    if (k === 'textbook') { it = D.textbook.items.filter(function (x) { return x.id === iid; })[0]; return it ? { front: it.real.es, back: dt(it.meaning) } : null; }
    if (k === 'business') { it = (D.business ? D.business.items : []).filter(function (x) { return x.id === iid; })[0]; return it ? { front: it.es, back: dt(it.t) } : null; }
    if (k === 'humor') { it = (D.humor ? D.humor.items : []).filter(function (x) { return x.id === iid; })[0]; return it ? { front: it.es, back: dt(it.real), sub: dt(it.literal) } : null; }
    return null;
  }
  function renderReview() {
    var root = $('#reviewRoot'); if (!root) return;
    if (!state.review.active) {
      var due = srsDueList(); loadSrs(); var tot = Object.keys(state.srs).length;
      var rows = due.slice(0, 20).map(function (id) {
        var m = srsMeta(id); if (!m) return '';
        return '<div class="rev-row"><span class="rev-row-src">🔁</span><span class="rev-row-main"><span class="rev-row-zh notranslate">' + esc(m.front) + '</span><span class="rev-row-py">' + esc(m.back) + '</span></span></div>';
      }).join('');
      root.innerHTML = '<div class="panel-head"><h2>' + esc(t('revTitle')) + '</h2><p>' + esc(t('revSub')) + '</p></div>' +
        '<div class="rev-stat"><span class="rev-count" id="revDueCount">' + esc(due.length ? t('revDue', { n: due.length }) : t('revNone')) + '</span><span class="rev-total">' + esc(t('revTotal', { n: tot })) + '</span></div>' +
        (tot === 0 ? '<div class="rev-empty">' + esc(t('revEmpty')) + '</div>'
          : (due.length ? '<div class="rev-start-row"><button class="btn-primary" type="button" data-rev-start="1">' + esc(t('revStart')) + '</button></div><div class="rev-list" id="revList">' + rows + '</div>'
            : '<div class="rev-empty">' + esc(t('revNone')) + '</div>'));
      return;
    }
    var rv = state.review; var id = rv.queue[rv.idx]; var m = id ? srsMeta(id) : null;
    if (rv.done || !m) {
      root.innerHTML = '<div class="rev-card"><div class="rev-res"><div class="rev-big">🎉</div><h2>' + esc(t('revDoneTitle')) + '</h2><p>' + esc(t('revDoneSub')) + '</p>' +
        '<div class="rev-acts"><button class="btn-primary" type="button" data-rev-again="1">' + esc(t('revAgain')) + '</button></div></div></div>';
      return;
    }
    var st = state.srs[id] || { box: 0 };
    root.innerHTML = '<div class="rev-card"><div class="rev-progress"><span class="rev-count">' + esc(t('revCount', { i: rv.idx + 1, n: rv.queue.length })) + '</span><span class="rev-box-info">Box ' + (st.box + 1) + ' / 4</span></div>' +
      '<div class="rev-big notranslate" lang="es" translate="no">' + esc(m.front) + '</div>' + (m.sub ? '<div class="rev-py">' + esc(m.sub) + '</div>' : '') +
      '<button class="act act-primary" type="button" data-speak="' + esc(m.front) + '" data-rate="1">' + esc(t('listen')) + '</button>' +
      (rv.revealed ? '<div class="rev-mean" id="revMean">' + esc(m.back) + '</div>' +
        '<div class="rev-acts"><button class="rev-knew" type="button" data-rev-grade="1">' + esc(t('revGot')) + '</button><button class="rev-forgot" type="button" data-rev-grade="0">' + esc(t('revForgot')) + '</button></div>'
        : '<div class="rev-acts"><button class="btn-primary" type="button" data-rev-show="1">' + esc(t('revShow')) + '</button></div>') + '</div>';
  }
  function revStart() {
    var due = srsDueList(); if (!due.length) return;
    state.review = { active: true, queue: due, idx: 0, revealed: false, done: false }; renderReview();
  }
  function revGrade(ok) {
    var rv = state.review; var id = rv.queue[rv.idx]; var st = state.srs[id] || { box: 0 };
    if (ok) { st.box = Math.min(3, (st.box || 0) + 1); st.due = addDays(SRS_LADDER[st.box]); }
    else { st.box = 0; st.due = addDays(1); }
    state.srs[id] = st; saveSrs();
    rv.idx++; rv.revealed = false;
    if (rv.idx >= rv.queue.length) { rv.done = true; }
    renderReview();
  }

  /* ═══════════════ Bookmark helpers ═══════════════ */
  function loadSaved() {
    try { state.saved = JSON.parse(store.get(LS.saved) || '{}') || {}; } catch (e) { state.saved = {}; }
    try { state.vocSaved = JSON.parse(store.get(LS.vocSaved) || '{}') || {}; } catch (e) { state.vocSaved = {}; }
    try { state.vbSaved = JSON.parse(store.get(LS.vbSaved) || '{}') || {}; } catch (e) { state.vbSaved = {}; }
    try { state.bm = JSON.parse(store.get(LS.bm) || '{}') || {}; } catch (e) { state.bm = {}; }
  }
  function toggleSave(storeKey, mapName, id) {
    var map = state[mapName];
    if (map[id]) { delete map[id]; store.set(storeKey, JSON.stringify(map)); toast(t('savedOffToast')); }
    else { map[id] = 1; store.set(storeKey, JSON.stringify(map)); toast(t('savedToast')); questSave(); }
    renderQuest();
  }
  function toggleBm(id) {
    if (state.bm[id]) { delete state.bm[id]; store.set(LS.bm, JSON.stringify(state.bm)); toast(t('bmToastOff')); }
    else { state.bm[id] = 1; store.set(LS.bm, JSON.stringify(state.bm)); toast(t('bmToast')); questSave(); }
    renderGlue(); renderQuest();
  }

  /* ═══════════════ 1 · PRON (45) ═══════════════ */
  function renderPronPills() {
    var box = $('#prPills'); if (!box) return;
    var h = '<button class="pill' + (state.prGroup === 'all' ? ' is-active' : '') + '" type="button" data-pr-group="all">' + esc(t('prAll', { n: fmt(D.pron.items.length) })) + '</button>';
    D.pron.groups.forEach(function (g) {
      var n = D.pron.items.filter(function (x) { return x.group === g.id; }).length;
      h += '<button class="pill' + (state.prGroup === g.id ? ' is-active' : '') + '" type="button" data-pr-group="' + g.id + '">' + g.icon + ' ' + esc(dt(g.name)) + ' · ' + n + '</button>';
    });
    box.innerHTML = h;
  }
  function renderPron() {
    var list = $('#prList'); if (!list) return;
    renderPronPills();
    var items = D.pron.items.filter(function (x) { return state.prGroup === 'all' || x.group === state.prGroup; });
    var g = state.prGroup === 'all' ? null : catOf(D.pron.groups, state.prGroup);
    var banner = $('#prBanner');
    if (banner) banner.innerHTML = g ? '<span class="cat-ico" aria-hidden="true">' + g.icon + '</span><span class="cat-txt"><b>' + esc(dt(g.name)) + '</b><small>' + esc(dt(g.desc)) + '</small></span>' : '';
    $('#prCount').textContent = t('prCount', { n: fmt(items.length) });
    var hint = $('#prHint'); if (hint) hint.textContent = t('metaHint', { s: items.length, p: 0 });
    var show = items.slice(0, state.prPage * PR_PAGE);
    list.innerHTML = show.map(function (it, i) {
      var gr = catOf(D.pron.groups, it.group);
      return '<article class="card voc-card pr-card" data-id="' + it.id + '">' +
        '<div class="card-top"><span class="chip cat-chip">' + (gr ? gr.icon + ' ' + esc(dt(gr.name)) : '') + '</span><span class="chip pat-num">#' + (i + 1) + '</span></div>' +
        '<div class="jp-row"><div class="jp-main"><div class="jp-big notranslate" lang="es" translate="no">' + esc(it.big) + '</div><div class="phonetic notranslate" lang="es" translate="no">' + esc(it.sub) + '</div></div>' +
        '<button class="speak-big" type="button" data-speak="' + esc(it.ex) + '" data-rate="1" aria-label="' + esc(t('listen')) + '">🔊</button></div>' +
        '<div class="meaning">' + esc(dt(it.t)) + '</div>' +
        '<div class="voc-ex"><div class="voc-ex-lbl">' + esc(t('prExample')) + '</div><div class="pat-ex-h notranslate" lang="es" translate="no">' + esc(it.ex) + '</div><div class="voc-ex-t">' + esc(dt(it.exT)) + '</div>' +
        '<div class="actions"><button class="act act-primary" type="button" data-speak="' + esc(it.ex) + '" data-rate="1">' + esc(t('listen')) + '</button>' +
        '<button class="act act-soft" type="button" data-speak="' + esc(it.ex) + '" data-rate="0.8">' + esc(t('slow')) + '</button>' +
        '<button class="act act-loop" type="button" data-loop3="' + esc(it.ex) + '" aria-label="' + esc(t('loopAria')) + '">' + esc(t('loop3')) + '</button>' +
        '<button class="act act-soft srs-act" type="button" data-srs-add="pron:' + it.id + '">' + esc(t('srsAdd')) + '</button></div></div></article>';
    }).join('');
    var more = $('#prMore');
    if (show.length < items.length) { more.hidden = false; more.textContent = t('moreBtn', { n: items.length - show.length }); } else more.hidden = true;
    $('#prEmpty').hidden = items.length > 0;
  }

  /* ═══════════════ 2 · VOCAB (500) ═══════════════ */
  function vocFiltered() {
    var q = norm(state.vocQuery);
    return D.vocab.items.filter(function (it) {
      if (state.vocCat === 'saved') { if (!state.vocSaved[it.id]) return false; }
      else if (state.vocCat !== 'all' && it.cat !== state.vocCat) return false;
      if (!q) return true;
      var hay = norm(it.es) + ' ' + norm(dt(it.t)) + ' ' + norm(it.ex.es) + ' ' + norm(dt(it.ex.t)) + ' ' + norm(it.t.en) + ' ' + norm(it.t.ko) + ' ' + norm(it.t.ja) + ' ' + norm(it.t.zh);
      return hay.indexOf(q) >= 0;
    });
  }
  function renderVocPills() {
    var box = $('#vocPills'); if (!box) return;
    var savedN = Object.keys(state.vocSaved).length;
    var h = '<button class="pill' + (state.vocCat === 'all' ? ' is-active' : '') + '" type="button" data-voc-cat="all">' + esc(t('vocAll', { n: fmt(D.vocab.items.length) })) + '</button>';
    D.vocab.categories.forEach(function (c) {
      h += '<button class="pill' + (state.vocCat === c.id ? ' is-active' : '') + '" type="button" data-voc-cat="' + c.id + '">' + c.icon + ' ' + esc(dt(c.name)) + '</button>';
    });
    h += '<button class="pill pill-saved' + (state.vocCat === 'saved' ? ' is-active' : '') + '" type="button" data-voc-cat="saved">' + esc(t('vocSaved', { n: savedN })) + '</button>';
    box.innerHTML = h;
  }
  function renderVocab() {
    var list = $('#vocList'); if (!list) return;
    renderVocPills();
    var items = vocFiltered();
    var cat = state.vocCat !== 'all' && state.vocCat !== 'saved' ? catOf(D.vocab.categories, state.vocCat) : null;
    $('#vocBanner').innerHTML = cat ? '<span class="cat-ico" aria-hidden="true">' + cat.icon + '</span><span class="cat-txt"><b>' + esc(dt(cat.name)) + '</b><small>' + esc(dt(cat.desc)) + '</small></span>' : '';
    $('#vocCount').textContent = t('vocCount', { n: fmt(items.length) });
    var sN = items.filter(function (x) { return x.tier !== 'pro'; }).length, pN = items.length - sN;
    $('#vocHint').textContent = t('metaHint', { s: sN, p: pN });
    var show = items.slice(0, state.vocPage * VOC_PAGE);
    list.innerHTML = show.map(function (it) {
      var c = catOf(D.vocab.categories, it.cat); var open = isOpen(it); var saved = !!state.vocSaved[it.id];
      return '<article class="card voc-card' + (open ? '' : ' is-locked') + '" data-id="' + it.id + '">' +
        '<div class="card-top"><span class="chip cat-chip">' + (c ? c.icon + ' ' + esc(dt(c.name)) : '') + '</span>' + (open ? '<span class="sample-badge">' + esc(t(it.tier === 'pro' ? 'pro' : 'sample')) + '</span>' : '<span class="pro-badge">👑 PRO</span>') +
        '<button class="star-btn" type="button" data-voc-star="' + it.id + '" aria-pressed="' + saved + '" aria-label="' + esc(saved ? t('starAriaOn') : t('starAria')) + '">' + (saved ? '★' : '☆') + '</button></div>' +
        '<div class="jp-row"><div class="jp-main"><div class="jp-big notranslate" lang="es" translate="no">' + esc(it.es) + '</div></div>' +
        '<button class="speak-big" type="button" data-speak="' + esc(it.es) + '" data-rate="1" aria-label="' + esc(t('listen')) + '">🔊</button></div>' +
        '<div class="meaning">' + esc(dt(it.t)) + '</div>' +
        '<div class="voc-ex"><div class="voc-ex-lbl">' + esc(t('vocEx')) + '</div><div class="pat-ex-h notranslate" lang="es" translate="no">' + esc(it.ex.es) + '</div><div class="voc-ex-t">' + esc(dt(it.ex.t)) + '</div>' +
        '<div class="actions"><button class="act act-primary" type="button" data-speak="' + esc(it.ex.es) + '" data-rate="1">' + esc(t('listen')) + '</button>' +
        '<button class="act act-soft" type="button" data-speak="' + esc(it.ex.es) + '" data-rate="0.8">' + esc(t('slow')) + '</button>' +
        '<button class="act act-soft srs-act" type="button" data-srs-add="vocab:' + it.id + '">' + esc(t('srsAdd')) + '</button></div></div></article>';
    }).join('');
    var more = $('#vocMore');
    if (show.length < items.length) { more.hidden = false; more.textContent = t('moreBtn', { n: items.length - show.length }); } else more.hidden = true;
    var emp = $('#vocEmpty'); emp.hidden = items.length > 0; emp.textContent = state.vocCat === 'saved' ? t('revEmpty') : t('emptySearch');
  }

  /* ═══════════════ 3 · PATTERNS (300) ═══════════════ */
  function patFormulaHtml(f) { return esc(f).replace(/\[([A-Z])\]/g, '<span class="slot">[$1]</span>'); }
  function patFiltered() {
    var q = norm(state.patQuery);
    return D.patterns.items.filter(function (it) {
      if (state.patLevel !== 'all' && it.level !== state.patLevel) return false;
      if (!q) return true;
      var hay = norm(it.formula) + ' ' + norm(dt(it.slot)) + ' ' + norm(dt(it.nuance)) + ' ' + norm(it.ex[0].es) + ' ' + (it.ex[1] ? norm(it.ex[1].es) + ' ' + norm(dt(it.ex[1].t)) : '') + ' ' + norm(dt(it.ex[0].t)) + ' ' + norm(it.nuance.en) + ' ' + norm(it.slot.en);
      return hay.indexOf(q) >= 0;
    });
  }
  function renderPatPills() {
    var box = $('#patPills'); if (!box) return;
    var h = '<button class="pill' + (state.patLevel === 'all' ? ' is-active' : '') + '" type="button" data-pat-level="all">' + esc(t('patAll', { n: fmt(D.patterns.items.length) })) + '</button>';
    D.patterns.levels.forEach(function (l) {
      var n = D.patterns.items.filter(function (x) { return x.level === l.id; }).length;
      h += '<button class="pill' + (state.patLevel === l.id ? ' is-active' : '') + '" type="button" data-pat-level="' + l.id + '">' + l.icon + ' ' + esc(dt(l.name)) + ' · ' + n + '</button>';
    });
    box.innerHTML = h;
  }
  function exActions(text, srsId) {
    return '<div class="pat-ex-acts"><button class="act act-primary" type="button" data-speak="' + esc(text) + '" data-rate="1">' + esc(t('listen')) + '</button>' +
      '<button class="act act-soft" type="button" data-speak="' + esc(text) + '" data-rate="0.8">' + esc(t('slow')) + '</button>' +
      '<button class="act act-loop" type="button" data-loop3="' + esc(text) + '" aria-label="' + esc(t('loopAria')) + '">' + esc(t('loop3')) + '</button>' +
      (srsId ? '<button class="act act-soft srs-act" type="button" data-srs-add="' + srsId + '">' + esc(t('srsAdd')) + '</button>' : '') + '</div>';
  }
  function renderPatterns() {
    var list = $('#patList'); if (!list) return;
    renderPatPills();
    var items = patFiltered();
    var lv = state.patLevel !== 'all' ? catOf(D.patterns.levels, state.patLevel) : null;
    $('#patBanner').innerHTML = lv ? '<span class="cat-ico" aria-hidden="true">' + lv.icon + '</span><span class="cat-txt"><b>' + esc(dt(lv.name)) + '</b><small>' + esc(dt(lv.desc)) + '</small></span>' : '';
    $('#patCount').textContent = t('patCount', { n: fmt(items.length) });
    var sN = items.filter(function (x) { return x.tier !== 'pro'; }).length, pN = items.length - sN;
    $('#patHint').textContent = t('metaHint', { s: sN, p: pN });
    var show = items.slice(0, state.patPage * PAT_PAGE);
    list.innerHTML = show.map(function (it) {
      var l = catOf(D.patterns.levels, it.level); var open = isOpen(it);
      return '<article class="card pat-card' + (open ? '' : ' is-locked') + '" data-id="' + it.id + '">' +
        '<div class="pat-top"><span class="chip pat-lv">' + (l ? l.icon + ' ' + esc(dt(l.name)) : '') + '</span><span class="chip pat-num">' + it.id.split('-').pop() + '</span>' + (open ? '<span class="sample-badge">' + esc(t(it.tier === 'pro' ? 'pro' : 'sample')) + '</span>' : '<span class="pro-badge">👑 PRO</span>') + '</div>' +
        '<div class="pat-formula notranslate" lang="es" translate="no">' + patFormulaHtml(it.formula) + '</div>' +
        '<div class="pat-slot"><span class="pat-slot-lbl">' + esc(t('patSlot')) + '</span><p>' + esc(dt(it.slot)) + '</p></div>' +
        '<div class="tip-box"><span class="tip-tag">' + esc(t('patNuance')) + '</span><p>' + esc(dt(it.nuance)) + '</p></div>' +
        '<div class="pat-exs">' + it.ex.map(function (e, k) {
          return '<div class="pat-ex"><div class="pat-ex-h notranslate" lang="es" translate="no">' + esc(e.es) + '</div><div class="pat-ex-t">' + esc(dt(e.t)) + '</div>' + exActions(e.es, k === 0 ? 'patterns:' + it.id : '') + '</div>';
        }).join('') + '</div></article>';
    }).join('');
    var more = $('#patMore');
    if (show.length < items.length) { more.hidden = false; more.textContent = t('moreBtn', { n: items.length - show.length }); } else more.hidden = true;
    $('#patEmpty').hidden = items.length > 0; $('#patEmpty').textContent = t('emptySearch');
  }

  /* ═══════════════ 4 · SURVIVAL (240) + wallpaper + Klook ═══════════════ */
  function survFiltered() {
    var q = norm(state.survQuery);
    return D.survival.items.filter(function (it) {
      if (state.survCat === 'saved') { if (!state.saved[it.id]) return false; }
      else if (state.survCat !== 'all' && it.cat !== state.survCat) return false;
      if (!q) return true;
      var hay = norm(it.es) + ' ' + norm(dt(it.t)) + ' ' + norm(dt(it.tip)) + ' ' + norm(it.t.en) + ' ' + norm(it.t.ko) + ' ' + norm(it.t.ja) + ' ' + norm(it.t.zh);
      return hay.indexOf(q) >= 0;
    });
  }
  function renderSurvPills() {
    var box = $('#survPills'); if (!box) return;
    var h = '<button class="pill' + (state.survCat === 'all' ? ' is-active' : '') + '" type="button" data-surv-cat="all">' + esc(t('survAll', { n: fmt(D.survival.items.length) })) + '</button>';
    D.survival.categories.forEach(function (c) {
      var n = D.survival.items.filter(function (x) { return x.cat === c.id; }).length;
      h += '<button class="pill' + (state.survCat === c.id ? ' is-active' : '') + '" type="button" data-surv-cat="' + c.id + '">' + c.icon + ' ' + esc(dt(c.name)) + ' · ' + n + '</button>';
    });
    var sn = Object.keys(state.saved).length;
    h += '<button class="pill pill-saved' + (state.survCat === 'saved' ? ' is-active' : '') + '" type="button" data-surv-cat="saved">' + esc(t('vocSaved', { n: sn })) + '</button>';
    box.innerHTML = h;
  }
  function renderSurvival() {
    var list = $('#survList'); if (!list) return;
    renderSurvPills();
    var items = survFiltered();
    var cat = state.survCat !== 'all' && state.survCat !== 'saved' ? catOf(D.survival.categories, state.survCat) : null;
    $('#survBanner').innerHTML = cat ? '<span class="cat-ico" aria-hidden="true">' + cat.icon + '</span><span class="cat-txt"><b>' + esc(dt(cat.name)) + '</b><small>' + esc(dt(cat.desc)) + '</small></span>' : '';
    $('#survCount').textContent = t('survCount', { n: fmt(items.length) });
    var sN = items.filter(function (x) { return x.tier !== 'pro'; }).length, pN = items.length - sN;
    $('#survHint').textContent = t('metaHint', { s: sN, p: pN });
    var show = items.slice(0, state.survPage * PAGE);
    list.innerHTML = show.map(function (it) {
      var c = catOf(D.survival.categories, it.cat); var open = isOpen(it); var saved = !!state.saved[it.id];
      return '<article class="card surv-card' + (open ? '' : ' is-locked') + '" data-id="' + it.id + '">' +
        '<div class="card-top"><span class="chip cat-chip">' + (c ? c.icon + ' ' + esc(dt(c.name)) : '') + '</span>' + (open ? '<span class="sample-badge">' + esc(t(it.tier === 'pro' ? 'pro' : 'sample')) + '</span>' : '<span class="pro-badge">👑 PRO</span>') +
        '<button class="star-btn" type="button" data-star="' + it.id + '" aria-pressed="' + saved + '" aria-label="' + esc(saved ? t('starAriaOn') : t('starAria')) + '">' + (saved ? '★' : '☆') + '</button></div>' +
        '<div class="jp-row"><div class="jp-main"><div class="jp-big notranslate" lang="es" translate="no">' + esc(it.es) + '</div></div>' +
        '<button class="speak-big" type="button" data-speak="' + esc(it.es) + '" data-rate="1" aria-label="' + esc(t('listen')) + '">🔊</button></div>' +
        '<div class="meaning">' + esc(dt(it.t)) + '</div>' +
        '<div class="tip-box"><span class="tip-tag">' + esc(t('survTip')) + '</span><p>' + esc(dt(it.tip)) + '</p></div>' +
        '<div class="actions"><button class="act act-primary" type="button" data-speak="' + esc(it.es) + '" data-rate="1">' + esc(t('listen')) + '</button>' +
        '<button class="act act-soft" type="button" data-speak="' + esc(it.es) + '" data-rate="0.8">' + esc(t('slow')) + '</button>' +
        '<button class="act act-loop" type="button" data-loop3="' + esc(it.es) + '" aria-label="' + esc(t('loopAria')) + '">' + esc(t('loop3')) + '</button>' +
        '<button class="act act-soft srs-act" type="button" data-srs-add="survival:' + it.id + '">' + esc(t('srsAdd')) + '</button></div></article>';
    }).join('');
    var more = $('#survMore');
    if (show.length < items.length) { more.hidden = false; more.textContent = t('moreBtn', { n: items.length - show.length }); } else more.hidden = true;
    var emp = $('#survEmpty'); emp.hidden = items.length > 0; emp.textContent = state.survCat === 'saved' ? t('revEmpty') : t('emptySearch');
  }

  /* ── 9:16 emergency wallpaper (canvas) ── */
  var WALL_OPT = {
    nuts: ['Sin frutos secos', 'No nuts'], pork: ['Sin cerdo', 'No pork'], seafood: ['Sin marisco', 'No seafood'],
    cilantro: ['Sin cilantro', 'No cilantro'], mild: ['No picante', 'Not spicy']
  };
  var mascotImg = null;
  function loadMascot(cb) {
    if (mascotImg && mascotImg.complete) { cb(); return; }
    mascotImg = new Image(); mascotImg.onload = function () { cb(); }; mascotImg.onerror = function () { cb(); };
    mascotImg.src = 'assets/malpop-3d-handflag-spanish-256.webp';
  }
  function wrapText(ctx, text, x, y, maxW, lh) {
    var words = String(text || '').split(' '), line = '', yy = y;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = words[i]; yy += lh; }
      else line = test;
    }
    if (line) ctx.fillText(line, x, yy);
    return yy;
  }
  function drawWallpaper() {
    var cv = $('#wallCanvas'); if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'); var W = 1080, H = 1920;
    ctx.fillStyle = '#FBF5EA'; ctx.fillRect(0, 0, W, H);
    /* soft blobs */
    ctx.fillStyle = '#FFE9DE'; ctx.beginPath(); ctx.arc(1010, 120, 300, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E4F3EC'; ctx.beginPath(); ctx.arc(60, 1700, 280, 0, Math.PI * 2); ctx.fill();
    /* top 28% left empty for the lock-screen clock */
    var y = 590;
    ctx.fillStyle = '#FF5E1A'; ctx.font = '800 44px system-ui, -apple-system, "Segoe UI", Arial, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('ESPAÑA · MÉXICO', 80, y);
    ctx.fillStyle = '#15243F'; ctx.font = '900 108px system-ui, -apple-system, "Segoe UI", Arial, sans-serif';
    ctx.fillText('EMERGENCIAS', 80, y + 116);
    /* numbers */
    var nums = [['112', 'España / Europa · Spain / Europe'], ['911', 'México · Mexico'], ['091', 'Policía Nacional · Spain Police']];
    y += 190;
    nums.forEach(function (r) {
      ctx.fillStyle = '#FFFFFF'; roundRect(ctx, 80, y, 920, 132, 26); ctx.fill();
      ctx.strokeStyle = '#EFE5D3'; ctx.lineWidth = 3; roundRect(ctx, 80, y, 920, 132, 26); ctx.stroke();
      ctx.fillStyle = '#FF5E1A'; ctx.font = '900 82px system-ui, -apple-system, "Segoe UI", Arial, sans-serif';
      ctx.fillText(r[0], 112, y + 92);
      ctx.fillStyle = '#4A5870'; ctx.font = '700 32px system-ui, -apple-system, "Segoe UI", Arial, sans-serif';
      ctx.fillText(r[1], 112 + 250, y + 82);
      y += 152;
    });
    /* phrases */
    var opts = $$('#wallOpts input[type="checkbox"]').filter(function (c) { return c.checked; }).map(function (c) { return c.getAttribute('data-wall-opt'); });
    y += 18;
    if (opts.length) {
      ctx.fillStyle = '#15243F'; ctx.font = '800 36px system-ui, -apple-system, "Segoe UI", Arial, sans-serif';
      ctx.fillText('Para pedir en el restaurante', 80, y); y += 58;
      opts.forEach(function (o) {
        var es = WALL_OPT[o][0], en = WALL_OPT[o][1];
        ctx.fillStyle = '#FFFFFF'; roundRect(ctx, 80, y, 920, 108, 22); ctx.fill();
        ctx.fillStyle = '#15243F'; ctx.font = '900 46px system-ui, -apple-system, "Segoe UI", Arial, sans-serif';
        ctx.fillText(es, 112, y + 62);
        ctx.fillStyle = '#4A5870'; ctx.font = '600 26px system-ui, -apple-system, "Segoe UI", Arial, sans-serif';
        ctx.fillText(en, 112, y + 96);
        y += 122;
      });
    }
    /* address */
    var addr = ($('#wallAddress') && $('#wallAddress').value || '').trim();
    if (addr) {
      y += 6;
      ctx.fillStyle = '#15243F'; ctx.font = '800 36px system-ui, -apple-system, "Segoe UI", Arial, sans-serif';
      ctx.fillText('Lléveme a esta dirección', 80, y); y += 54;
      ctx.fillStyle = '#FFFFFF'; roundRect(ctx, 80, y, 920, 118, 22); ctx.fill();
      ctx.fillStyle = '#15243F'; ctx.font = '800 40px system-ui, -apple-system, "Segoe UI", Arial, sans-serif';
      wrapText(ctx, addr, 112, y + 52, 850, 46);
      y += 132;
    }
    /* footer */
    ctx.fillStyle = '#15243F'; ctx.font = '900 42px system-ui, -apple-system, "Segoe UI", Arial, sans-serif';
    ctx.fillText('es.malpop.com', 80, 1800);
    ctx.fillStyle = '#5C6577'; ctx.font = '600 28px system-ui, -apple-system, "Segoe UI", Arial, sans-serif';
    ctx.fillText('Comparte con tu compañero de viaje · es.malpop.com', 80, 1848);
    if (mascotImg && mascotImg.complete && mascotImg.naturalWidth) { try { ctx.drawImage(mascotImg, 850, 1700, 160, 160); } catch (e) {} }
    var st = $('#wallStatus'); if (st) st.textContent = '';
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function wallInit() {
    var card = $('#wallCard'); if (!card) return;
    loadMascot(drawWallpaper);
    $$('#wallOpts input[type="checkbox"]').forEach(function (c) { c.addEventListener('change', drawWallpaper); });
    var addr = $('#wallAddress'); if (addr) addr.addEventListener('input', drawWallpaper);
    drawWallpaper();
    var dl = $('#wallDownload');
    if (dl) dl.addEventListener('click', function () {
      var cv = $('#wallCanvas');
      try {
        var url = cv.toDataURL('image/png'); var a = document.createElement('a'); a.href = url; a.download = 'malpop-spain-emergency-wallpaper.png';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        $('#wallStatus').textContent = t('wallReady');
      } catch (e) { $('#wallStatus').textContent = t('wallReady'); }
    });
    var sh = $('#wallShare');
    if (sh) sh.addEventListener('click', function () {
      var cv = $('#wallCanvas');
      try {
        cv.toBlob(function (blob) {
          if (!blob) return;
          var file = new File([blob], 'malpop-spain-emergency-wallpaper.png', { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({ files: [file], title: 'MalPop Spanish — Travel Emergency Wallpaper', text: 'es.malpop.com' }).then(function () { $('#wallStatus').textContent = t('wallShared'); }, function () {});
          } else if (dl) { dl.click(); }
        }, 'image/png');
      } catch (e) { if (dl) dl.click(); }
    });
  }

  /* ═══════════════ 5 · DIALECTS (100) ═══════════════ */
  function renderDialPills() {
    var box = $('#dialPills'); if (!box) return;
    var h = '<button class="pill' + (state.dialCat === 'all' ? ' is-active' : '') + '" type="button" data-dial-cat="all">' + esc(t('dialAll', { n: fmt(D.dialects.items.length) })) + '</button>';
    D.dialects.categories.forEach(function (c) {
      var n = D.dialects.items.filter(function (x) { return x.cat === c.id; }).length;
      h += '<button class="pill' + (state.dialCat === c.id ? ' is-active' : '') + '" type="button" data-dial-cat="' + c.id + '">' + c.icon + ' ' + esc(dt(c.name)) + ' · ' + n + '</button>';
    });
    box.innerHTML = h;
  }
  function renderDialects() {
    var list = $('#dialList'); if (!list) return;
    renderDialPills();
    var items = D.dialects.items.filter(function (x) { return state.dialCat === 'all' || x.cat === state.dialCat; });
    var cat = state.dialCat !== 'all' ? catOf(D.dialects.categories, state.dialCat) : null;
    $('#dialBanner').innerHTML = cat ? '<span class="cat-ico" aria-hidden="true">' + cat.icon + '</span><span class="cat-txt"><b>' + esc(dt(cat.name)) + '</b><small>' + esc(dt(cat.desc)) + '</small></span>' : '';
    $('#dialCount').textContent = t('dialCount', { n: fmt(items.length) });
    var sN = items.filter(function (x) { return x.tier !== 'pro'; }).length, pN = items.length - sN;
    $('#dialHint').textContent = t('metaHint', { s: sN, p: pN });
    list.innerHTML = items.map(function (it, i) {
      var open = isOpen(it); var isOpenCard = state.dialOpen === it.id && open;
      return '<article class="cmp-card dl-mx' + (isOpenCard ? ' is-open' : '') + (open ? '' : ' is-locked') + '" data-dial="' + it.id + '">' +
        '<button class="cmp-head" type="button" data-dial-toggle="' + it.id + '" aria-expanded="' + isOpenCard + '"><span class="cmp-head-main"><span class="cmp-tags">' + '<span class="chip region-chip">📝 ' + esc(cat ? dt(cat.name) : '') + '</span>' +
        '<span class="cmp-num">#' + ('0' + (i + 1)).slice(-2) + '</span>' + (open ? '<span class="sample-badge">' + esc(t(it.tier === 'pro' ? 'pro' : 'sample')) + '</span>' : '<span class="pro-badge">👑 PRO</span>') + '</span>' +
        '<span class="cmp-title">' + esc(dt(it.scene)) + '</span><span class="cmp-preview notranslate" lang="es" translate="no">' + esc(it.a.es) + ' · ' + esc(it.b.es) + '</span></span><span class="cmp-chev" aria-hidden="true">▾</span></button>' +
        '<div class="cmp-body">' +
        '<div class="cmp-row cmpr-a"><span class="cmp-region">' + esc(t('dialSpain')) + '</span><span class="cmp-phrase"><span class="cmp-jp notranslate" lang="es-ES" translate="no">' + esc(it.a.es) + '</span></span><button class="cmp-listen" type="button" data-speak="' + esc(it.a.es) + '" data-rate="1" aria-label="' + esc(t('listen')) + '">🔊</button></div>' +
        '<div class="cmp-row cmpr-dial"><span class="cmp-region">' + esc(t('dialLatam')) + '</span><span class="cmp-phrase"><span class="cmp-jp notranslate" lang="es-MX" translate="no">' + esc(it.b.es) + '</span></span><button class="cmp-listen" type="button" data-speak="' + esc(it.b.es) + '" data-rate="1" aria-label="' + esc(t('listen')) + '">🔊</button></div>' +
        '<div class="cmp-meaning"><span class="cmp-mean-lbl">' + esc(t('dialMeaning')) + '</span> ' + esc(dt(it.meaning)) + '</div>' +
        '<div class="tip-box"><span class="tip-tag">' + esc(t('dialNote')) + '</span><p>' + esc(dt(it.note)) + '</p></div>' +
        '<div class="actions"><button class="act act-primary" type="button" data-speak="' + esc(it.b.es) + '" data-rate="1">' + esc(t('listen')) + '</button>' +
        '<button class="act act-soft" type="button" data-speak="' + esc(it.b.es) + '" data-rate="0.8">' + esc(t('slow')) + '</button>' +
        '<button class="act act-soft srs-act" type="button" data-srs-add="dialects:' + it.id + '">' + esc(t('srsAdd')) + '</button></div></div></article>';
    }).join('');
    $('#dialEmpty').hidden = items.length > 0;
  }

  /* ═══════════════ 6 · TEXTBOOK vs REAL (60) ═══════════════ */
  function renderTextbook() {
    var list = $('#textbookList'); if (!list) return;
    var items = D.textbook.items;
    $('#textbookCount').textContent = t('tbCount', { n: fmt(items.length) });
    var sN = items.filter(function (x) { return x.tier !== 'pro'; }).length, pN = items.length - sN;
    $('#textbookHint').textContent = t('metaHint', { s: sN, p: pN });
    var show = items.slice(0, state.tbPage * TB_PAGE);
    list.innerHTML = show.map(function (it, i) {
      var open = isOpen(it);
      return '<article class="card tb-card' + (open ? '' : ' is-locked') + '" data-id="' + it.id + '">' +
        '<div class="card-top"><span class="chip tb-num">#' + ('0' + (i + 1)).slice(-2) + '</span><span class="chip tb-scene">' + esc(dt(it.scene)) + '</span>' + (open ? '<span class="sample-badge">' + esc(t(it.tier === 'pro' ? 'pro' : 'sample')) + '</span>' : '<span class="pro-badge">👑 PRO</span>') + '</div>' +
        '<div class="tb-row tb-textbook"><span class="tb-tag">' + esc(t('textbookTb')) + '</span><div class="tb-phrase"><div class="tb-jp notranslate" lang="es" translate="no">' + esc(it.textbook.es) + '</div></div><button class="cmp-listen" type="button" data-speak="' + esc(it.textbook.es) + '" data-rate="1" aria-label="' + esc(t('listen')) + '">🔊</button></div>' +
        '<div class="tb-row tb-real"><span class="tb-tag">' + esc(t('textbookReal')) + '</span><div class="tb-phrase"><div class="tb-jp notranslate" lang="es" translate="no">' + esc(it.real.es) + '</div></div><button class="cmp-listen" type="button" data-speak="' + esc(it.real.es) + '" data-rate="1" aria-label="' + esc(t('listen')) + '">🔊</button></div>' +
        '<div class="meaning">' + esc(dt(it.meaning)) + '</div>' +
        '<div class="tip-box"><span class="tip-tag">' + esc(t('tbNote')) + '</span><p>' + esc(dt(it.note)) + '</p></div>' +
        '<div class="actions"><button class="act act-primary" type="button" data-speak="' + esc(it.real.es) + '" data-rate="1">' + esc(t('listen')) + '</button>' +
        '<button class="act act-soft" type="button" data-speak="' + esc(it.real.es) + '" data-rate="0.8">' + esc(t('slow')) + '</button>' +
        '<button class="act act-loop" type="button" data-loop3="' + esc(it.real.es) + '" aria-label="' + esc(t('loopAria')) + '">' + esc(t('loop3')) + '</button>' +
        '<button class="act act-soft srs-act" type="button" data-srs-add="textbook:' + it.id + '">' + esc(t('srsAdd')) + '</button></div></article>';
    }).join('');
    var more = $('#textbookMore');
    if (show.length < items.length) { more.hidden = false; more.textContent = t('moreBtn', { n: items.length - show.length }); } else more.hidden = true;
  }

  /* ═══════════════ 7 · VIBE (100) + RIZZ (200) + LAB QUIZ ═══════════════ */
  function renderVibePills() {
    var box = $('#vibePills'); if (!box) return;
    var h = '<button class="pill' + (state.vibeCat === 'all' ? ' is-active' : '') + '" type="button" data-vibe-cat="all">' + esc(t('vibeAll', { n: fmt(D.vibe.items.length) })) + '</button>';
    D.vibe.categories.forEach(function (c) {
      var n = D.vibe.items.filter(function (x) { return x.cat === c.id; }).length;
      h += '<button class="pill' + (state.vibeCat === c.id ? ' is-active' : '') + '" type="button" data-vibe-cat="' + c.id + '">' + c.icon + ' ' + esc(dt(c.name)) + ' · ' + n + '</button>';
    });
    box.innerHTML = h;
  }
  function vibeStageHtml(it) {
    var lvIdx = state.vibeSel[it.id] == null ? 1 : state.vibeSel[it.id];
    var L = it.levels[lvIdx]; var names = ['lv1', 'lv2', 'lv3']; var subs = ['lv1sub', 'lv2sub', 'lv3sub'];
    var stops = '';
    for (var k = 0; k < 3; k++) {
      stops += '<button class="vb-stop vb-s' + k + (k === lvIdx ? ' is-active' : '') + '" type="button" data-vb-set="' + it.id + '" data-vb-lv="' + k + '" aria-pressed="' + (k === lvIdx) + '"><span class="vbs-name">' + esc(t(names[k])) + '</span><span class="vbs-sub">' + esc(t(subs[k])) + '</span></button>';
    }
    return '<div class="vb-slider-row"><input class="vb-range" type="range" min="0" max="2" step="1" value="' + lvIdx + '" data-vb-range="' + it.id + '" aria-label="Politeness level" aria-valuetext="' + esc(t(names[lvIdx])) + '"></div>' +
      '<div class="vb-stops">' + stops + '</div>' +
      '<div class="vb-stage"><div class="vb-lv-tag">' + esc(t(names[lvIdx])) + '</div><div class="vb-jp notranslate" lang="es" translate="no">' + esc(L.es) + '</div><div class="phonetic">' + esc(dt(L.t)) + '</div>' +
      '<div class="actions"><button class="act act-primary" type="button" data-speak="' + esc(L.es) + '" data-rate="1">' + esc(t('listen')) + '</button>' +
      '<button class="act act-soft" type="button" data-speak="' + esc(L.es) + '" data-rate="0.8">' + esc(t('slow')) + '</button>' +
      '<button class="act act-loop" type="button" data-loop3="' + esc(L.es) + '" aria-label="' + esc(t('loopAria')) + '">' + esc(t('loop3')) + '</button>' +
      '<button class="act act-soft srs-act" type="button" data-srs-add="vibe:' + it.id + '">' + esc(t('srsAdd')) + '</button></div></div>';
  }
  function renderVibe() {
    var list = $('#vibeList'); if (!list) return;
    renderVibePills();
    var items = D.vibe.items.filter(function (x) { return state.vibeCat === 'all' || x.cat === state.vibeCat; });
    var cat = state.vibeCat !== 'all' ? catOf(D.vibe.categories, state.vibeCat) : null;
    $('#vibeBanner').innerHTML = cat ? '<span class="cat-ico" aria-hidden="true">' + cat.icon + '</span><span class="cat-txt"><b>' + esc(dt(cat.name)) + '</b></span>' : '';
    $('#vibeCount').textContent = t('vibeCount', { n: fmt(items.length) });
    var sN = items.filter(function (x) { return x.tier !== 'pro'; }).length, pN = items.length - sN;
    $('#vibeHint').textContent = t('metaHint', { s: sN, p: pN });
    var show = items.slice(0, state.vibePage * VB_PAGE);
    list.innerHTML = show.map(function (it) {
      var c = catOf(D.vibe.categories, it.cat); var open = isOpen(it); var saved = !!state.vbSaved[it.id];
      var lvIdx = state.vibeSel[it.id] == null ? 1 : state.vibeSel[it.id];
      return '<article class="card vb-card vb-lv' + lvIdx + (open ? '' : ' is-locked') + '" data-id="' + it.id + '">' +
        '<div class="card-top"><span class="chip cat-chip">' + (c ? c.icon + ' ' + esc(dt(c.name)) : '') + '</span><span class="chip pat-num">#' + it.id.split('-')[1] + '</span>' + (open ? '<span class="sample-badge">' + esc(t(it.tier === 'pro' ? 'pro' : 'sample')) + '</span>' : '<span class="pro-badge">👑 PRO</span>') +
        '<button class="star-btn" type="button" data-vb-star="' + it.id + '" aria-pressed="' + saved + '" aria-label="' + esc(saved ? t('starAriaOn') : t('starAria')) + '">' + (saved ? '★' : '☆') + '</button></div>' +
        '<div class="vb-scene">' + esc(dt(it.scene)) + '</div>' + (open ? vibeStageHtml(it) : '<div class="vb-stage"><div class="vb-jp notranslate" lang="es" translate="no">' + esc(it.levels[1].es) + '</div><div class="phonetic">' + esc(dt(it.levels[1].t)) + '</div></div>') + '</article>';
    }).join('');
    var more = $('#vibeMore');
    if (show.length < items.length) { more.hidden = false; more.textContent = t('moreBtn', { n: items.length - show.length }); } else more.hidden = true;
    $('#vibeEmpty').hidden = items.length > 0;
  }
  function renderRizzPills() {
    var box = $('#rizzPills'); if (!box) return;
    var h = '<button class="pill' + (state.rizzGroup === 'all' ? ' is-active' : '') + '" type="button" data-rizz-group="all">' + esc(t('rizzAll', { n: fmt(D.rizz.items.length) })) + '</button>';
    D.rizz.groups.forEach(function (g) {
      var n = D.rizz.items.filter(function (x) { return x.group === g.id; }).length;
      h += '<button class="pill' + (state.rizzGroup === g.id ? ' is-active' : '') + '" type="button" data-rizz-group="' + g.id + '">' + g.icon + ' ' + esc(dt(g.name)) + ' · ' + n + '</button>';
    });
    box.innerHTML = h;
  }
  function renderRizz() {
    var list = $('#rizzList'); if (!list) return;
    renderRizzPills();
    var items = D.rizz.items.filter(function (x) { return state.rizzGroup === 'all' || x.group === state.rizzGroup; });
    var g = state.rizzGroup !== 'all' ? catOf(D.rizz.groups, state.rizzGroup) : null;
    $('#rizzBanner').innerHTML = g ? '<span class="cat-ico" aria-hidden="true">' + g.icon + '</span><span class="cat-txt"><b>' + esc(dt(g.name)) + '</b><small>' + esc(dt(g.desc)) + '</small></span>' : '';
    $('#rizzCount').textContent = t('rizzCount', { n: fmt(items.length) });
    var sN = items.filter(function (x) { return x.tier !== 'pro'; }).length, pN = items.length - sN;
    $('#rizzHint').textContent = t('metaHint', { s: sN, p: pN });
    var show = items.slice(0, state.rizzPage * RZ_PAGE);
    list.innerHTML = show.map(function (it) {
      var gr = catOf(D.rizz.groups, it.group); var open = isOpen(it);
      return '<article class="card rz-card' + (open ? '' : ' is-locked') + '" data-id="' + it.id + '">' +
        '<div class="card-top"><span class="chip rz-group-chip">' + (gr ? gr.icon + ' ' + esc(dt(gr.name)) : '') + '</span>' + (open ? '<span class="sample-badge">' + esc(t(it.tier === 'pro' ? 'pro' : 'sample')) + '</span>' : '<span class="pro-badge">👑 PRO</span>') + '</div>' +
        '<div class="rz-jp notranslate" lang="es" translate="no">' + esc(it.es) + '</div><div class="meaning">' + esc(dt(it.t)) + '</div>' +
        '<div class="tip-box"><span class="tip-tag">' + esc(t('vibeUse')) + '</span><p>' + esc(dt(it.tip)) + '</p></div>' +
        '<div class="actions"><button class="act act-primary" type="button" data-speak="' + esc(it.es) + '" data-rate="1">' + esc(t('listen')) + '</button>' +
        '<button class="act act-soft" type="button" data-speak="' + esc(it.es) + '" data-rate="0.8">' + esc(t('slow')) + '</button>' +
        '<button class="act act-loop" type="button" data-loop3="' + esc(it.es) + '" aria-label="' + esc(t('loopAria')) + '">' + esc(t('loop3')) + '</button>' +
        '<button class="act act-soft srs-act" type="button" data-srs-add="rizz:' + it.id + '">' + esc(t('srsAdd')) + '</button></div></article>';
    }).join('');
    var more = $('#rizzMore');
    if (show.length < items.length) { more.hidden = false; more.textContent = t('moreBtn', { n: items.length - show.length }); } else more.hidden = true;
    $('#rizzEmpty').hidden = items.length > 0;
  }
  function setVibeMode(mode) {
    state.vibeMode = mode;
    if (mode === 'rizz') ensureExt('rizz', renderRizz);
    $$('.seg-btn').forEach(function (b) { var on = b.getAttribute('data-vibe-mode') === mode; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    $('#vibeSliderWrap').hidden = mode !== 'slider';
    $('#rizzWrap').hidden = mode !== 'rizz';
    $('#labWrap').hidden = mode !== 'lab';
    if (mode === 'slider') { $('#vibeTitleEl').textContent = t('vibeTitle', { vb: D.vibe.items.length }); $('#vibeSubEl').textContent = t('vibeSub'); }
    else if (mode === 'rizz') { $('#vibeTitleEl').textContent = t('rizzCount', { n: fmt(D.rizz.items.length) }) + ' — 💘 Love & Rizz'; $('#vibeSubEl').textContent = ''; }
    else { $('#vibeTitleEl').textContent = t('labTitle'); $('#vibeSubEl').textContent = t('labSub'); startLab(); }
    if (mode === 'slider') renderVibe(); else if (mode === 'rizz') renderRizz();
  }
  function buildLab() {
    var pool = D.vibe.items.filter(function (x) { return x.tier !== 'pro'; });
    var rand = rng(4242); var picks = shuffle(pool, rand).slice(0, 5); var qs = [];
    picks.forEach(function (it) {
      var target = Math.floor(rand() * 3);
      var opts = shuffle([0, 1, 2], rand);
      qs.push({ id: it.id, scene: dt(it.scene), target: target, opts: opts, correct: opts.indexOf(target), sentences: opts.map(function (k) { return it.levels[k].es; }),
        why: dt(it.levels[target].t), lvName: t(['lv1', 'lv2', 'lv3'][target]) });
    });
    return qs;
  }
  function startLab() {
    state.lab = { active: true, qs: buildLab(), idx: 0, answered: false, chosen: -1, score: 0, done: false };
    renderLab();
  }
  function renderLab() {
    var root = $('#labRoot'); if (!root) return;
    var lab = state.lab;
    if (!lab.qs.length) lab = state.lab = { active: true, qs: buildLab(), idx: 0, answered: false, chosen: -1, score: 0, done: false };
    if (lab.done) {
      root.innerHTML = '<div class="lab-card"><div class="lab-res"><div class="qz-res-emoji">🎉</div><h3>' + esc(t('labResultTitle')) + '</h3><p>' + esc(t('labResultScore', { s: lab.score, n: lab.qs.length })) + '</p><div class="lab-actions"><button class="btn-primary" type="button" data-lab-again="1">' + esc(t('labAgain')) + '</button></div></div></div>';
      return;
    }
    var q = lab.qs[lab.idx];
    root.innerHTML = '<div class="lab-card"><div class="lab-intro"><span class="count">' + esc(t('labQ', { i: lab.idx + 1, n: lab.qs.length })) + '</span><span class="chip">' + esc(q.lvName) + '</span></div>' +
      '<div class="lab-scene">' + esc(q.scene) + '</div><p class="lab-prompt">' + esc(t('labPrompt')) + '</p>' +
      '<div class="lab-opts">' + q.sentences.map(function (s, k) {
        var cls = 'lab-opt';
        if (lab.answered) { if (k === q.correct) cls += ' is-correct'; else if (k === lab.chosen) cls += ' is-wrong'; }
        return '<button class="' + cls + '" type="button" data-lab-pick="' + k + '"' + (lab.answered ? ' disabled' : '') + '><span class="lab-opt-t notranslate" lang="es" translate="no">' + esc(s) + '</span></button>';
      }).join('') + '</div>' +
      (lab.answered ? '<div class="lab-answer"><b class="' + (lab.chosen === q.correct ? 'lab-ok' : 'lab-no') + '">' + esc(lab.chosen === q.correct ? t('labCorrect') : t('labWrong')) + '</b><div class="lab-why"><span class="hm-tag">' + esc(t('labWhy')) + '</span><p>' + esc(q.why) + '</p></div>' +
        '<div class="lab-actions"><button class="btn-primary" type="button" data-lab-next="1">' + esc(lab.idx + 1 >= lab.qs.length ? t('labSeeResult') : t('labNext')) + '</button></div></div>' : '') + '</div>';
  }
  function labPick(k) {
    var lab = state.lab; if (lab.answered) return; var q = lab.qs[lab.idx];
    lab.answered = true; lab.chosen = k;
    if (k === q.correct) lab.score++; else srsAdd('vibe:' + q.id);
    renderLab();
  }

  /* ═══════════════ 8 · GLUE WORDS (100, lazy) ═══════════════ */
  var glueCallbacks = [];
  function ensureGlue(cb) {
    if (D.glue) { state.glueLoaded = true; if (cb) cb(); return; }
    if (cb) glueCallbacks.push(cb);
    if (window.__esGlueLoading) return;
    window.__esGlueLoading = true;
    var s = document.createElement('script'); s.src = 'data-connectors-100.js?lazy=1';
    s.onload = function () { D.glue = window.MALPOP_ES_GLUE || { items: [], categories: [] }; state.glueLoaded = true; fillCounts(); glueCallbacks.forEach(function (f) { try { f(); } catch (e) {} }); glueCallbacks = []; if (state.tab === 'connectors') renderGlue(); };
    s.onerror = function () { window.__esGlueLoading = false; };
    document.head.appendChild(s);
  }
  function renderGluePills() {
    var box = $('#gluePills'); if (!box) return;
    if (!D.glue) { box.innerHTML = ''; return; }
    var h = '<button class="pill' + (state.glueCat === 'all' ? ' is-active' : '') + '" type="button" data-glue-cat="all">' + esc(t('glueAll', { n: fmt(D.glue.items.length) })) + '</button>';
    D.glue.categories.forEach(function (c) {
      var n = D.glue.items.filter(function (x) { return x.cat === c.id; }).length;
      h += '<button class="pill' + (state.glueCat === c.id ? ' is-active' : '') + '" type="button" data-glue-cat="' + c.id + '">' + c.icon + ' ' + esc(dt(c.name)) + ' · ' + n + '</button>';
    });
    box.innerHTML = h;
  }
  function renderGlue() {
    var list = $('#glueList'); if (!list) return;
    if (!D.glue) { ensureGlue(renderGlue); return; }
    renderGluePills();
    var items = D.glue.items.filter(function (x) { return state.glueCat === 'all' || x.cat === state.glueCat; });
    var catObj = state.glueCat !== 'all' ? catOf(D.glue.categories, state.glueCat) : null;
    var guide = $('#glueGuide');
    if (guide) guide.hidden = !!catObj;
    $('#glueCount').textContent = t('glueCount', { n: fmt(items.length) });
    var sN = items.filter(function (x) { return x.tier !== 'pro'; }).length, pN = items.length - sN;
    $('#glueMetaHint').textContent = t('glueMetaHint');
    var note = $('#glueProNote');
    if (note) { note.hidden = false; note.innerHTML = '<p class="pro-note">' + esc(t('proNote', { p: pN, n: items.length, s: sN })) + '</p>'; }
    var show = items.slice(0, state.gluePage * GLUE_PAGE);
    list.innerHTML = show.map(function (it) {
      var c = catOf(D.glue.categories, it.cat); var open = isOpen(it); var isBm = !!state.bm[it.id];
      var pair = it.cat === 'pair';
      return '<article class="card parity-card glue-card' + (open ? '' : ' is-locked') + '" data-glue-id="' + it.id + '">' +
        '<div class="card-top"><span class="chip pat-num">#' + it.id.split('-')[1] + '</span><span class="chip sit-chip">' + (c ? c.icon + ' ' + esc(dt(c.name)) : '') + '</span>' + (open ? '<span class="pc-sample parity-sample">' + esc(t(it.tier === 'pro' ? 'pro' : 'sample')) + '</span>' : '<span class="pro-badge">👑 PRO</span>') + '</div>' +
        (pair
          ? '<div class="glue-pair"><div class="glue-pair-row glue-pair-casual"><span class="glue-pair-tag">' + esc(t('glueTu')) + '</span><span class="glue-pair-zh notranslate" lang="es" translate="no">' + esc(it.es) + '</span></div><div class="glue-pair-row glue-pair-polite"><span class="glue-pair-tag">' + esc(t('glueUsted')) + '</span><span class="glue-pair-zh notranslate" lang="es" translate="no">' + esc(it.polite) + '</span></div></div>' +
             '<p class="parity-en">' + esc(dt(it.t)) + '</p>'
          : '<h3 class="parity-zh notranslate" lang="es" translate="no">' + esc(it.es) + '</h3><p class="parity-en">' + esc(dt(it.t)) + '</p>') +
        '<div class="glue-easy"><span class="hm-tag">' + esc(t('glueEasy')) + '</span><p>' + esc(dt(it.easy)) + '</p></div>' +
        '<div class="glue-ex"><span class="hm-tag">' + esc(t('glueEx')) + '</span><p class="glue-ex-zh notranslate" lang="es" translate="no">' + esc(it.ex.es) + '</p><p class="glue-ex-t">' + esc(dt(it.ex.t)) + '</p></div>' +
        '<div class="actions parity-acts"><button class="act act-primary parity-listen" type="button" data-speak="' + esc(it.ex.es) + '" data-rate="1">' + esc(t('listen')) + '</button>' +
        '<button class="act act-soft parity-slow" type="button" data-speak="' + esc(it.ex.es) + '" data-rate="0.8">' + esc(t('slow')) + '</button>' +
        '<button class="act act-soft parity-loop" type="button" data-loop3="' + esc(it.ex.es) + '" aria-label="' + esc(t('loopAria')) + '">' + esc(t('loop3')) + '</button>' +
        '<button class="act parity-bm" type="button" data-bm="' + it.id + '" aria-pressed="' + isBm + '" aria-label="' + esc(t('bmAria')) + '">' + esc(isBm ? t('bmOn') : t('bmAdd')) + '</button>' +
        '<button class="act act-soft srs-act" type="button" data-srs-add="glue:' + it.id + '">' + esc(t('srsAdd')) + '</button></div></article>';
    }).join('');
    var more = $('#glueMore');
    if (show.length < items.length) { more.hidden = false; more.textContent = t('moreBtn', { n: items.length - show.length }); } else more.hidden = true;
    $('#glueEmpty').hidden = items.length > 0;
  }


  /* ═══════════════ v2.0 · Lazy extension packs (data-*.js) → 16,000 items ═══════════════ */
  var EXT_FILES = {
    vocab: ['data-vocab-ext-1.js', 'data-vocab-ext-2.js', 'data-vocab-ext-3.js', 'data-vocab-ext-4.js', 'data-vocab-ext-5.js', 'data-vocab-ext-6.js', 'data-vocab-ext-7.js', 'data-vocab-ext-8.js', 'data-vocab-ext-9.js'],
    patterns: ['data-patterns-ext.js', 'data-patterns-ext2.js', 'data-patterns-ext3.js'],
    survival: ['data-survival-ext.js', 'data-survival-ext2.js', 'data-survival-ext3.js'],
    dialects: ['data-dialects-ext.js'],
    glue: ['data-glue-ext.js'],
    textbook: ['data-textbook-ext.js'],
    rizz: ['data-rizz-ext.js'],
    business: ['data-business-200.js'],
    humor: ['data-humor-300.js']
  };
  var EXT_ORDER = ['vocab', 'patterns', 'survival', 'dialects', 'glue', 'textbook', 'rizz', 'business', 'humor'];
  function loadScripts(list, done) {
    var i = 0;
    (function next() {
      if (i >= list.length) { done(); return; }
      var s = document.createElement('script'); s.src = list[i] + '?lazy=3';
      s.onload = function () { i++; next(); };
      s.onerror = function () { i++; next(); };
      document.head.appendChild(s);
    })();
  }
  function mergeExt(k) {
    if (k === 'vocab') {
      var packs = window.MALPOP_ES_VOCAB_EXT || []; var items = [], cats = [];
      packs.forEach(function (p) { items = items.concat(p.items || []); if (p.categories) cats = cats.concat(p.categories); });
      if (!D.vocab._extMerged) { D.vocab.items = D.vocab.items.concat(items); D.vocab.categories = D.vocab.categories.concat(cats); D.vocab._extMerged = true; }
    } else if (k === 'patterns') {
      if (!D.patterns._extMerged) {
        var p1 = window.MALPOP_ES_PATTERNS_EXT || { items: [] };
        var p2 = window.MALPOP_ES_PATTERNS_EXT2 || { items: [] };
        var p3 = window.MALPOP_ES_PATTERNS_EXT3 || { items: [] };
        D.patterns.items = D.patterns.items.concat(p1.items || [], p2.items || [], p3.items || []);
        if (p1.levels && p1.levels.polite && !catOf(D.patterns.levels, 'polite')) { var pl = p1.levels.polite; pl.id = 'polite'; D.patterns.levels.push(pl); }
        D.patterns._extMerged = true;
      }
    } else if (k === 'survival') {
      var se = window.MALPOP_ES_SURVIVAL_EXT || { items: [], categories: [] };
      var se2 = window.MALPOP_ES_SURVIVAL_EXT2 || { items: [], categories: [] };
      var se3 = window.MALPOP_ES_SURVIVAL_EXT3 || { items: [], categories: [] };
      if (!D.survival._extMerged) { D.survival.items = D.survival.items.concat(se.items || [], se2.items || [], se3.items || []); D.survival.categories = D.survival.categories.concat(se.categories || [], se2.categories || [], se3.categories || []); D.survival._extMerged = true; }
    } else if (k === 'dialects') {
      var de = window.MALPOP_ES_DIALECTS_EXT || { items: [] };
      if (!D.dialects._extMerged) { D.dialects.items = D.dialects.items.concat(de.items || []); D.dialects._extMerged = true; }
    } else if (k === 'glue') {
      var ge = window.MALPOP_ES_GLUE_EXT || { items: [], categories: [] };
      if (D.glue && !D.glue._extMerged) { D.glue.items = D.glue.items.concat(ge.items || []); D.glue.categories = D.glue.categories.concat(ge.categories || []); D.glue._extMerged = true; }
    } else if (k === 'textbook') {
      var te = window.MALPOP_ES_TEXTBOOK_EXT || { items: [] };
      if (!D.textbook._extMerged) { D.textbook.items = D.textbook.items.concat(te.items || []); D.textbook._extMerged = true; }
    } else if (k === 'rizz') {
      var re = window.MALPOP_ES_RIZZ_EXT || { items: [], groups: [] };
      if (!D.rizz._extMerged) {
        D.rizz.items = D.rizz.items.concat(re.items || []);
        (re.groups || []).forEach(function (g) { if (!catOf(D.rizz.groups, g.id)) D.rizz.groups.push(g); });
        D.rizz._extMerged = true;
      }
    } else if (k === 'business') {
      D.business = window.MALPOP_ES_BUSINESS || { items: [], categories: [] };
    } else if (k === 'humor') {
      D.humor = window.MALPOP_ES_HUMOR || { items: [], categories: [] };
    }
    state.extLoaded[k] = true;
  }
  function afterExt(k) {
    state.gsIndex = null;
    fillCounts();
    if (k === 'vocab') { if (state.tab === 'vocab') renderVocab(); }
    else if (k === 'patterns') { if (state.tab === 'patterns') renderPatterns(); }
    else if (k === 'survival') { if (state.tab === 'survival') renderSurvival(); }
    else if (k === 'dialects') { if (state.tab === 'dialects') renderDialects(); }
    else if (k === 'glue') { if (state.tab === 'connectors') renderGlue(); }
    else if (k === 'textbook') { if (state.tab === 'textbook') renderTextbook(); }
    else if (k === 'rizz') { renderRizz(); if (state.vibeMode === 'rizz') setVibeMode('rizz'); }
    else if (k === 'business') { if (state.tab === 'business') renderBusiness(); }
    else if (k === 'humor') { if (state.tab === 'humor') renderHumor(); }
    if (!$('#gSearchModal').hidden) renderSearchResults();
  }
  function flushExtCbs(k) {
    var arr = state.extCbs[k] || []; state.extCbs[k] = [];
    arr.forEach(function (f) { try { f(); } catch (e) {} });
  }
  function ensureExt(k, cb) {
    if (cb) { state.extCbs[k] = state.extCbs[k] || []; state.extCbs[k].push(cb); }
    if (state.extLoaded[k]) { flushExtCbs(k); return; }
    if (state.extLoading[k]) return;
    state.extLoading[k] = true;
    var go = function () {
      loadScripts(EXT_FILES[k], function () {
        mergeExt(k); state.extLoading[k] = false;
        afterExt(k); flushExtCbs(k);
      });
    };
    if (k === 'glue') { ensureGlue(function () { go(); }); } else go();
  }
  function ensureAllExt(cb) {
    var left = EXT_ORDER.filter(function (k) { return !state.extLoaded[k]; });
    if (!left.length) { if (cb) cb(); return; }
    var pending = left.length, done = false;
    var finish = function () { if (done) return; done = true; if (cb) cb(); };
    left.forEach(function (k) { ensureExt(k, function () { pending--; if (pending <= 0) finish(); }); });
  }

  /* ═══════════════ 💼 BUSINESS (200) · 😂 HUMOR (300) — v2.0 ═══════════════ */
  function renderBizPills() {
    var box = $('#bizPills'); if (!box) return;
    if (!D.business) { box.innerHTML = ''; return; }
    var h = '<button class="pill' + (state.bizCat === 'all' ? ' is-active' : '') + '" type="button" data-biz-cat="all">' + esc(t('bizAll', { n: fmt(D.business.items.length) })) + '</button>';
    D.business.categories.forEach(function (c) {
      var n = D.business.items.filter(function (x) { return x.cat === c.id; }).length;
      h += '<button class="pill' + (state.bizCat === c.id ? ' is-active' : '') + '" type="button" data-biz-cat="' + c.id + '">' + c.icon + ' ' + esc(dt(c.name)) + ' · ' + n + '</button>';
    });
    box.innerHTML = h;
  }
  function renderBusiness() {
    var list = $('#bizList'); if (!list) return;
    if (!D.business) { ensureExt('business', renderBusiness); return; }
    renderBizPills();
    var items = D.business.items.filter(function (x) { return state.bizCat === 'all' || x.cat === state.bizCat; });
    var cat = state.bizCat !== 'all' ? catOf(D.business.categories, state.bizCat) : null;
    $('#bizBanner').innerHTML = cat ? '<span class="cat-ico" aria-hidden="true">' + cat.icon + '</span><span class="cat-txt"><b>' + esc(dt(cat.name)) + '</b><small>' + esc(dt(cat.desc)) + '</small></span>' : '';
    $('#bizCount').textContent = t('bizCount', { n: fmt(items.length) });
    var sN = items.filter(function (x) { return x.tier !== 'pro'; }).length, pN = items.length - sN;
    $('#bizHint').textContent = t('metaHint', { s: sN, p: pN });
    var show = items.slice(0, state.bizPage * PAGE);
    list.innerHTML = show.map(function (it) {
      var c = catOf(D.business.categories, it.cat); var open = isOpen(it);
      return '<article class="card biz-card' + (open ? '' : ' is-locked') + '" data-id="' + it.id + '">' +
        '<div class="card-top"><span class="chip cat-chip">' + (c ? c.icon + ' ' + esc(dt(c.name)) : '') + '</span>' + (open ? '<span class="sample-badge">' + esc(t(it.tier === 'pro' ? 'pro' : 'sample')) + '</span>' : '<span class="pro-badge">👑 PRO</span>') + '</div>' +
        '<div class="jp-big notranslate" lang="es" translate="no">' + esc(it.es) + '</div>' +
        '<div class="meaning">' + esc(dt(it.t)) + '</div>' +
        '<div class="tip-box"><span class="tip-tag">' + esc(t('bizTipTag')) + '</span><p>' + esc(dt(it.tip)) + '</p></div>' +
        '<div class="actions"><button class="act act-primary" type="button" data-speak="' + esc(it.es) + '" data-rate="1">' + esc(t('listen')) + '</button>' +
        '<button class="act act-soft" type="button" data-speak="' + esc(it.es) + '" data-rate="0.8">' + esc(t('slow')) + '</button>' +
        '<button class="act act-loop" type="button" data-loop3="' + esc(it.es) + '" aria-label="' + esc(t('loopAria')) + '">' + esc(t('loop3')) + '</button>' +
        '<button class="act act-soft srs-act" type="button" data-srs-add="business:' + it.id + '">' + esc(t('srsAdd')) + '</button></div></article>';
    }).join('');
    var more = $('#bizMore');
    if (show.length < items.length) { more.hidden = false; more.textContent = t('moreBtn', { n: items.length - show.length }); } else more.hidden = true;
    $('#bizEmpty').hidden = items.length > 0;
  }
  function renderHumPills() {
    var box = $('#humPills'); if (!box) return;
    if (!D.humor) { box.innerHTML = ''; return; }
    var h = '<button class="pill' + (state.humCat === 'all' ? ' is-active' : '') + '" type="button" data-hum-cat="all">' + esc(t('humAll', { n: fmt(D.humor.items.length) })) + '</button>';
    D.humor.categories.forEach(function (c) {
      var n = D.humor.items.filter(function (x) { return x.cat === c.id; }).length;
      h += '<button class="pill' + (state.humCat === c.id ? ' is-active' : '') + '" type="button" data-hum-cat="' + c.id + '">' + c.icon + ' ' + esc(dt(c.name)) + ' · ' + n + '</button>';
    });
    box.innerHTML = h;
  }
  function renderHumor() {
    var list = $('#humList'); if (!list) return;
    if (!D.humor) { ensureExt('humor', renderHumor); return; }
    renderHumPills();
    var items = D.humor.items.filter(function (x) { return state.humCat === 'all' || x.cat === state.humCat; });
    var cat = state.humCat !== 'all' ? catOf(D.humor.categories, state.humCat) : null;
    $('#humBanner').innerHTML = cat ? '<span class="cat-ico" aria-hidden="true">' + cat.icon + '</span><span class="cat-txt"><b>' + esc(dt(cat.name)) + '</b><small>' + esc(dt(cat.desc)) + '</small></span>' : '';
    $('#humCount').textContent = t('humCount', { n: fmt(items.length) });
    var sN = items.filter(function (x) { return x.tier !== 'pro'; }).length, pN = items.length - sN;
    $('#humHint').textContent = t('metaHint', { s: sN, p: pN });
    var show = items.slice(0, state.humPage * PAGE);
    list.innerHTML = show.map(function (it) {
      var c = catOf(D.humor.categories, it.cat); var open = isOpen(it);
      return '<article class="card hum-card' + (open ? '' : ' is-locked') + '" data-id="' + it.id + '">' +
        '<div class="card-top"><span class="chip cat-chip">' + (c ? c.icon + ' ' + esc(dt(c.name)) : '') + '</span>' + (open ? '<span class="sample-badge">' + esc(t(it.tier === 'pro' ? 'pro' : 'sample')) + '</span>' : '<span class="pro-badge">👑 PRO</span>') + '</div>' +
        '<div class="jp-big notranslate" lang="es" translate="no">' + esc(it.es) + '</div>' +
        '<div class="meaning">' + esc(dt(it.real)) + '</div>' +
        '<div class="tip-box"><span class="tip-tag">' + esc(t('humSurfaceTag')) + '</span><p>' + esc(dt(it.literal)) + '</p></div>' +
        '<div class="tip-box"><span class="tip-tag">' + esc(t('humRealTag')) + '</span><p>' + esc(dt(it.real)) + '</p></div>' +
        '<div class="tip-box"><span class="tip-tag">' + esc(t('humNunchiTag')) + '</span><p>' + esc(dt(it.nunchi)) + '</p></div>' +
        '<div class="actions"><button class="act act-primary" type="button" data-speak="' + esc(it.es) + '" data-rate="1">' + esc(t('listen')) + '</button>' +
        '<button class="act act-soft" type="button" data-speak="' + esc(it.es) + '" data-rate="0.8">' + esc(t('slow')) + '</button>' +
        '<button class="act act-loop" type="button" data-loop3="' + esc(it.es) + '" aria-label="' + esc(t('loopAria')) + '">' + esc(t('loop3')) + '</button>' +
        '<button class="act act-soft srs-act" type="button" data-srs-add="humor:' + it.id + '">' + esc(t('srsAdd')) + '</button></div></article>';
    }).join('');
    var more = $('#humMore');
    if (show.length < items.length) { more.hidden = false; more.textContent = t('moreBtn', { n: items.length - show.length }); } else more.hidden = true;
    $('#humEmpty').hidden = items.length > 0;
  }

  /* ═══════════════ 9 · QUIZ (5 levels × 8) ═══════════════ */
  var QUIZ_LV = [
    { id: 'lv1', cls: 'ql-sky', ico: '🔤', name: 'quizLv1Name', desc: 'quizLv1Desc' },
    { id: 'lv2', cls: 'ql-coral', ico: '🥘', name: 'quizLv2Name', desc: 'quizLv2Desc' },
    { id: 'lv3', cls: 'ql-sand', ico: '🚕', name: 'quizLv3Name', desc: 'quizLv3Desc' },
    { id: 'lv4', cls: 'ql-pink', ico: '🌎', name: 'quizLv4Name', desc: 'quizLv4Desc' },
    { id: 'lv5', cls: 'ql-violet', ico: '📚', name: 'quizLv5Name', desc: 'quizLv5Desc' }
  ];
  function loadQuizBest() { try { return JSON.parse(store.get(LS.quiz) || '{}') || {}; } catch (e) { return {}; } }
  function saveQuizBest(level, score) { var b = loadQuizBest(); if (!b[level] || score > b[level]) { b[level] = score; store.set(LS.quiz, JSON.stringify(b)); } }
  function buildQuestions(lvId) {
    var rand = rng(lvId === 'lv1' ? 101 : lvId === 'lv2' ? 202 : lvId === 'lv3' ? 303 : lvId === 'lv4' ? 404 : 505);
    var qs = [], used = {}, i, it, opts, correct, pick;
    if (lvId === 'lv1') {
      var pool = D.pron.items.slice();
      pool = shuffle(pool, rand);
      for (i = 0; i < pool.length && qs.length < 8; i++) {
        it = pool[i]; if (used[it.id]) continue; used[it.id] = 1;
        var wrong = shuffle(D.pron.items.filter(function (x) { return x.id !== it.id && norm(dt(x.exT)) !== norm(dt(it.exT)); }), rand).slice(0, 3).map(function (x) { return dt(x.exT); });
        opts = shuffle([dt(it.exT)].concat(wrong), rand); correct = opts.indexOf(dt(it.exT));
        qs.push({ big: it.ex, prompt: qp('meaning'), opts: opts, correct: correct });
      }
    } else if (lvId === 'lv2' || lvId === 'lv3') {
      var cats2 = lvId === 'lv2' ? ['food', 'shop'] : ['transport', 'hotel'];
      var pool2 = D.survival.items.filter(function (x) { return cats2.indexOf(x.cat) >= 0 && x.tier !== 'pro'; });
      var extra2 = D.survival.items.filter(function (x) { return x.cat === (lvId === 'lv2' ? 'food' : 'transport'); });
      pool2 = shuffle(pool2.slice(), rand);
      for (i = 0; i < pool2.length && qs.length < 8; i++) {
        it = pool2[i]; if (used[it.id]) continue; used[it.id] = 1;
        var others = shuffle(extra2.filter(function (x) { return x.id !== it.id; }), rand).slice(0, 3).map(function (x) { return x.es; });
        opts = shuffle([it.es].concat(others), rand); correct = opts.indexOf(it.es);
        qs.push({ big: it.t.en, prompt: qp('phrase'), opts: opts, correct: correct });
      }
    } else if (lvId === 'lv4') {
      var pool4 = shuffle(D.dialects.items.filter(function (x) { return x.tier !== 'pro'; }).slice(), rand);
      for (i = 0; i < pool4.length && qs.length < 8; i++) {
        it = pool4[i]; if (used[it.id]) continue; used[it.id] = 1;
        var w4 = shuffle(D.dialects.items.filter(function (x) { return x.id !== it.id && norm(x.b.es) !== norm(it.b.es); }), rand).slice(0, 3).map(function (x) { return x.b.es; });
        opts = shuffle([it.b.es].concat(w4), rand); correct = opts.indexOf(it.b.es);
        qs.push({ big: '🇪🇸 ' + it.a.es, prompt: qp('mx'), opts: opts, correct: correct });
      }
    } else {
      var pool5 = shuffle(D.textbook.items.filter(function (x) { return x.tier !== 'pro'; }).slice(), rand);
      for (i = 0; i < pool5.length && qs.length < 8; i++) {
        it = pool5[i]; if (used[it.id]) continue; used[it.id] = 1;
        var w5 = shuffle(D.textbook.items.filter(function (x) { return x.id !== it.id; }), rand).slice(0, 3).map(function (x) { return x.real.es; });
        opts = shuffle([it.real.es].concat(w5), rand); correct = opts.indexOf(it.real.es);
        qs.push({ big: it.textbook.es, prompt: qp('tb'), opts: opts, correct: correct });
      }
    }
    return qs;
  }
  function renderQuiz() {
    if (state.quiz.view === 'levels') {
      var best = loadQuizBest();
      $('#quizLevels').hidden = false; $('#quizPlay').hidden = true; $('#quizResult').hidden = true;
      $('#quizLevels').innerHTML = '<div class="panel-head"><h2>' + esc(t('quizTitle')) + '</h2><p>' + esc(t('quizSub')) + '</p></div><div class="quiz-levels">' +
        QUIZ_LV.map(function (lv) {
          var b = best[lv.id];
          return '<button class="quiz-lv ' + lv.cls + '" type="button" data-quiz-start="' + lv.id + '"><span class="ql-ico">' + lv.ico + '</span><span class="ql-main"><span class="ql-top"><span class="ql-badge">LV ' + lv.id.slice(2) + '</span><span class="ql-best">' + esc(b ? t('quizBest', { s: b, n: 8 }) : t('quizNoBest')) + '</span></span><b class="ql-name">' + esc(t(lv.name)) + '</b><small class="ql-desc">' + esc(t(lv.desc)) + '</small></span><span class="ql-go" aria-hidden="true">›</span></button>';
        }).join('') + '</div>';
    } else if (state.quiz.view === 'play') {
      $('#quizLevels').hidden = true; $('#quizPlay').hidden = false; $('#quizResult').hidden = true;
      var q = state.quiz.qs[state.quiz.idx]; var lv = state.quiz.level;
      var lvObj = QUIZ_LV.filter(function (x) { return x.id === lv; })[0];
      $('#quizPlay').innerHTML = '<div class="qz-top"><button class="qz-back" type="button" data-quiz-back="1">← ' + esc(t('quizBack')) + '</button><span class="qz-meta">' + esc(t('quizQof', { i: state.quiz.idx + 1, n: state.quiz.qs.length })) + '</span><span class="qz-score">' + esc(t('quizScore', { s: state.quiz.score })) + '</span></div>' +
        '<div class="qz-progress"><span style="width:' + Math.round(state.quiz.idx / state.quiz.qs.length * 100) + '%"></span></div>' +
        '<div class="qz-card"><div class="qz-badge">' + lvObj.ico + ' LV ' + lv.slice(2) + ' · ' + esc(t(lvObj.name)) + '</div>' +
        '<div class="qz-big notranslate" lang="es" translate="no">' + esc(q.big) + '</div><div class="qz-prompt">' + esc(q.prompt) + '</div>' +
        '<div class="qz-opts">' + q.opts.map(function (o, k) {
          var cls = 'qz-opt';
          if (state.quiz.answered) { if (k === q.correct) cls += ' is-correct'; else if (k === state.quiz.chosen) cls += ' is-wrong'; }
          return '<button class="' + cls + '" type="button" data-quiz-opt="' + k + '"' + (state.quiz.answered ? ' disabled' : '') + '><span class="qz-key">' + 'ABCD'[k] + '</span><span class="qz-opt-main notranslate">' + esc(o) + '</span></button>';
        }).join('') + '</div>' +
        (state.quiz.answered ? '<div class="qz-feedback"><b>' + esc(state.quiz.chosen === q.correct ? t('quizCorrect') : t('quizWrong')) + '</b></div><div class="qz-next-row"><button class="btn-primary qz-next" type="button" data-quiz-next="1">' + esc(state.quiz.idx + 1 >= state.quiz.qs.length ? t('quizSeeResult') : t('quizNext')) + '</button></div>' : '') +
        '</div>';
    } else {
      $('#quizLevels').hidden = true; $('#quizPlay').hidden = true; $('#quizResult').hidden = false;
      var sc = state.quiz.score, n = state.quiz.qs.length; var lv2 = state.quiz.level;
      var msg = sc === n ? t('quizResultPerfect') : (sc >= Math.ceil(n * 0.75) ? t('quizResultGreat') : (sc >= Math.ceil(n * 0.5) ? t('quizResultGood') : t('quizResultTry')));
      $('#quizResult').innerHTML = '<div class="qz-rescard"><div class="qz-res-emoji">' + (sc === n ? '🏆' : sc >= 6 ? '🎉' : '💪') + '</div><h2 class="qz-res-level">' + esc(t('quizResultTitle')) + '</h2><div class="qz-res-score">' + esc(t('quizResultScore', { s: sc, n: n })) + '</div><p class="qz-res-msg">' + esc(msg) + '</p>' +
        '<div class="qz-res-acts"><button class="btn-primary" type="button" data-quiz-share="1">' + esc(t('quizShare')) + '</button><button class="btn-ghost" type="button" data-quiz-start="' + lv2 + '">' + esc(t('quizPlayAgain')) + '</button>' +
        (lv2 !== 'lv5' ? '<button class="btn-ghost" type="button" data-quiz-start="lv' + (parseInt(lv2.slice(2), 10) + 1) + '">' + esc(t('quizNextLevel')) + '</button>' : '') +
        '<button class="btn-ghost" type="button" data-quiz-back="1">' + esc(t('quizAllLevels')) + '</button></div></div>';
    }
  }
  function quizStart(lv) {
    state.quiz = { view: 'play', level: lv, qs: buildQuestions(lv), idx: 0, score: 0, answered: false, chosen: -1 };
    renderQuiz();
  }
  function quizPick(k) {
    var q = state.quiz; if (q.answered) return;
    q.answered = true; q.chosen = k;
    if (k === q.qs[q.idx].correct) q.score++; else { /* auto SRS for missed */ }
    renderQuiz();
  }
  function quizNext() {
    var q = state.quiz;
    if (q.idx + 1 >= q.qs.length) { saveQuizBest(q.level, q.score); questQuiz(); q.view = 'result'; renderQuiz(); return; }
    q.idx++; q.answered = false; q.chosen = -1; renderQuiz();
  }

  /* ═══════════════ 10 · GLOBAL SEARCH ═══════════════ */
  var GS_LABEL_KEY = { pron: 'gsPron', vocab: 'gsVocab', patterns: 'gsPatterns', survival: 'gsSurvival', dialects: 'gsDialects', textbook: 'gsTextbook', vibe: 'gsVibe', rizz: 'gsRizz', glue: 'gsGlue', business: 'gsBusiness', humor: 'gsHumor' };
  var GS_ICON = { pron: '🔤', vocab: '📚', patterns: '🧩', survival: '🧳', dialects: '🌎', textbook: '📚', vibe: '🌡️', rizz: '💘', glue: '🔗', business: '💼', humor: '😂' };
  function buildIndex() {
    if (state.gsIndex) return state.gsIndex;
    var idx = [];
    D.pron.items.forEach(function (it) { idx.push({ key: 'pron', id: it.id, es: it.ex, sub: it.big, t: it.t, extra: dt(it.exT) + ' ' + dt(it.t) }); });
    D.vocab.items.forEach(function (it) { idx.push({ key: 'vocab', id: it.id, es: it.es, sub: '', t: it.t, extra: it.ex.es + ' ' + dt(it.ex.t) }); });
    D.patterns.items.forEach(function (it) { idx.push({ key: 'patterns', id: it.id, es: it.ex[0].es, sub: it.formula, t: it.ex[0].t, extra: (it.ex[1] ? it.ex[1].es + ' ' + dt(it.ex[1].t) : '') + ' ' + dt(it.nuance) + ' ' + dt(it.slot) }); });
    D.survival.items.forEach(function (it) { idx.push({ key: 'survival', id: it.id, es: it.es, sub: '', t: it.t, extra: dt(it.tip) }); });
    D.dialects.items.forEach(function (it) { idx.push({ key: 'dialects', id: it.id, es: it.a.es + ' · ' + it.b.es, sub: dt(it.scene), t: it.meaning, extra: dt(it.note) }); });
    D.textbook.items.forEach(function (it) { idx.push({ key: 'textbook', id: it.id, es: it.real.es, sub: it.textbook.es, t: it.meaning, extra: dt(it.note) + ' ' + dt(it.scene) }); });
    D.vibe.items.forEach(function (it) { idx.push({ key: 'vibe', id: it.id, es: it.levels[1].es, sub: dt(it.scene), t: it.levels[1].t, extra: it.levels[0].es + ' ' + it.levels[2].es + ' ' + dt(it.levels[0].t) + ' ' + dt(it.levels[2].t) }); });
    D.rizz.items.forEach(function (it) { idx.push({ key: 'rizz', id: it.id, es: it.es, sub: '', t: it.t, extra: dt(it.tip) }); });
    if (D.glue) D.glue.items.forEach(function (it) { idx.push({ key: 'glue', id: it.id, es: it.es, sub: it.polite ? it.polite : '', t: it.t, extra: it.ex.es + ' ' + dt(it.ex.t) + ' ' + dt(it.easy) }); });
    if (D.business) D.business.items.forEach(function (it) { idx.push({ key: 'business', id: it.id, es: it.es, sub: '', t: it.t, extra: dt(it.tip) }); });
    if (D.humor) D.humor.items.forEach(function (it) { idx.push({ key: 'humor', id: it.id, es: it.es, sub: dt(it.literal), t: it.real, extra: dt(it.nunchi) + ' ' + dt(it.literal) }); });
    idx.forEach(function (x) { x._h = norm(x.es) + ' ' + norm(x.sub) + ' ' + norm(dt(x.t)) + ' ' + norm(x.extra) + ' ' + norm(x.t.en) + ' ' + norm(x.t.ko) + ' ' + norm(x.t.ja) + ' ' + norm(x.t.zh); });
    state.gsIndex = idx; return idx;
  }
  function openSearch() {
    $('#gSearchModal').hidden = false; document.body.classList.add('modal-open');
    var inp = $('#gSearchInput'); try { inp.focus(); } catch (e) {}
    ensureAllExt(function () { state.gsIndex = null; buildIndex(); if (inp.value) renderSearchResults(); });
    renderSearchResults();
  }
  function closeSearch() { $('#gSearchModal').hidden = true; if ($('#proModal').hidden) document.body.classList.remove('modal-open'); }
  function renderSearchResults() {
    var box = $('#gsResults'); if (!box) return;
    var q = norm(state.gsQuery); var meta = $('#gsMeta');
    if (q.length < 2) { meta.textContent = ''; box.innerHTML = ''; return; }
    var idx = buildIndex(); var hits = idx.filter(function (x) { return x._h.indexOf(q) >= 0; });
    meta.textContent = t('gsMeta', { n: hits.length });
    if (!hits.length) { box.innerHTML = '<div class="gs-empty">' + esc(t('gsNoRes')) + '</div>'; return; }
    var groups = {}; hits.slice(0, 60).forEach(function (h) { (groups[h.key] = groups[h.key] || []).push(h); });
    box.innerHTML = Object.keys(groups).map(function (k) {
      var arr = groups[k];
      return '<div class="gs-group"><div class="gs-ghead"><span class="gs-badge">' + GS_ICON[k] + ' ' + esc(t(GS_LABEL_KEY[k])) + '</span><span class="gs-gcount">' + arr.length + '</span></div>' +
        arr.map(function (h) {
          return '<div class="gs-item" data-gs-key="' + k + '" data-gs-id="' + h.id + '"><div class="gs-main"><div class="gs-zh notranslate" lang="es" translate="no">' + esc(h.es) + '</div>' + (h.sub ? '<div class="gs-py">' + esc(h.sub) + '</div>' : '') + '<div class="gs-mean">' + esc(dt(h.t)) + '</div></div>' +
            '<div class="gs-acts"><button class="gs-act" type="button" data-speak="' + esc(h.es) + '" data-rate="1" aria-label="' + esc(t('listen')) + '">🔊</button><button class="gs-slow" type="button" data-speak="' + esc(h.es) + '" data-rate="0.8" aria-label="' + esc(t('slow')) + '">🐢</button><button class="gs-go" type="button" data-gs-go="' + k + '">' + esc(t('gsGo')) + '</button></div></div>';
        }).join('') + '</div>';
    }).join('');
  }
  function gsGo(key) {
    closeSearch();
    var map = { pron: 'pron', vocab: 'vocab', patterns: 'patterns', survival: 'survival', dialects: 'dialects', textbook: 'textbook', vibe: 'vibe', rizz: 'vibe', glue: 'connectors', business: 'business', humor: 'humor' };
    showTab(map[key] || 'pron');
    if (key === 'rizz') setVibeMode('rizz');
    if (key === 'vibe') setVibeMode('slider');
  }
  var SR_LANG = { en: 'en-US', ko: 'ko-KR', ja: 'ja-JP', zh: 'zh-CN', vi: 'vi-VN', th: 'th-TH', fr: 'fr-FR', de: 'de-DE', id: 'id-ID', pt: 'pt-BR' };
  function startMic() {
    if (!state.pro) { toast(t('proNoteMic')); openPro(); return; }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var st = $('#gsMicStatus');
    if (!SR) { toast(t('micUnsupported')); return; }
    try {
      var rec = new SR(); rec.lang = SR_LANG[state.lang] || 'en-US'; rec.interimResults = false; rec.maxAlternatives = 1;
      st.hidden = false; $('#gMicBtn').classList.add('is-listening'); $('#gMicBtn').setAttribute('aria-pressed', 'true');
      rec.onresult = function (ev) { var txt = ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript || ''; var inp = $('#gSearchInput'); inp.value = txt; state.gsQuery = txt; renderSearchResults(); toast(t('micDone')); };
      rec.onerror = function (ev) { toast(ev && ev.error === 'not-allowed' ? t('micDenied') : t('micError')); };
      rec.onend = function () { st.hidden = true; $('#gMicBtn').classList.remove('is-listening'); $('#gMicBtn').setAttribute('aria-pressed', 'false'); };
      rec.start();
    } catch (e) { toast(t('micError')); }
  }

  /* ═══════════════ 11 · HANDS-FREE ═══════════════ */
  var HF = { list: [], idx: 0, playing: false, rate: 1, step: 0, timer: null, src: '' };
  function hfListFor(kind) {
    var out = [];
    if (kind === 'vocab') D.vocab.items.filter(function (x) { return isOpen(x); }).forEach(function (x) { out.push({ es: x.es, mean: dt(x.t) }); });
    else if (kind === 'patterns') D.patterns.items.filter(function (x) { return isOpen(x); }).forEach(function (x) { out.push({ es: x.ex[0].es, mean: dt(x.ex[0].t) }); });
    else if (kind === 'survival') D.survival.items.filter(function (x) { return isOpen(x); }).forEach(function (x) { out.push({ es: x.es, mean: dt(x.t) }); });
    else if (kind === 'vibe') D.vibe.items.filter(function (x) { return isOpen(x); }).forEach(function (x) { out.push({ es: x.levels[1].es, mean: dt(x.levels[1].t) }); });
    else if (kind === 'rizz') D.rizz.items.filter(function (x) { return isOpen(x); }).forEach(function (x) { out.push({ es: x.es, mean: dt(x.t) }); });
    else if (kind === 'textbook') D.textbook.items.filter(function (x) { return isOpen(x); }).forEach(function (x) { out.push({ es: x.real.es, mean: dt(x.meaning) }); });
    else if (kind === 'connectors' && D.glue) D.glue.items.filter(function (x) { return isOpen(x); }).forEach(function (x) { out.push({ es: x.ex.es, mean: dt(x.ex.t) }); });
    else if (kind === 'business' && D.business) D.business.items.filter(function (x) { return isOpen(x); }).forEach(function (x) { out.push({ es: x.es, mean: dt(x.t) }); });
    else if (kind === 'humor' && D.humor) D.humor.items.filter(function (x) { return isOpen(x); }).forEach(function (x) { out.push({ es: x.es, mean: dt(x.real) }); });
    else D.pron.items.forEach(function (x) { out.push({ es: x.ex, mean: dt(x.exT) }); });
    return out;
  }
  function hfOpen(kind) {
    var list = hfListFor(kind || 'pron');
    if (!list.length) { toast(t('hfEmpty')); return; }
    HF.list = list; HF.idx = 0; HF.rate = 1; HF.playing = false; HF.step = 0; HF.src = kind || 'pron';
    $('#hfBar').hidden = false; $('#hfTrial').hidden = true;
    hfRender(); hfPlay();
  }
  function hfRender() {
    var cur = HF.list[HF.idx]; if (!cur) return;
    $('#hfZh').textContent = cur.es; $('#hfPy').textContent = ''; $('#hfMean').textContent = cur.mean;
    $('#hfCount').textContent = (HF.idx + 1) + ' / ' + HF.list.length;
    $('#hfStep').textContent = HF.step === 1 ? t('hfStepMeaning') : (HF.step === 2 ? t('hfStepSlow') : t('hfStepEs'));
    $('#hfSpeed').textContent = (HF.rate === 0.8 ? '0.8x' : '1.0x');
    $('#hfPlay').textContent = HF.playing ? '⏸' : '▶'; $('#hfPlay').setAttribute('aria-pressed', HF.playing ? 'true' : 'false');
    var trialShown = !state.pro && HF.idx >= 3;
    $('#hfTrial').hidden = !trialShown; if (trialShown) $('#hfTrial').textContent = t('hfTrialEnd');
  }
  function hfStop(silent) {
    HF.playing = false; if (HF.timer) { clearTimeout(HF.timer); HF.timer = null; }
    stopSampleAudio();
    try { if (synth) synth.cancel(); } catch (e) {}
    if (!silent) hfRender();
  }
  function hfPlay() {
    if (!state.pro && HF.idx >= 3) { hfStop(); $('#hfBar').hidden = false; hfRender(); toast(t('hfTrialEnd')); return; }
    HF.playing = true; HF.step = 0; hfRender(); hfStep();
  }
  function hfStep() {
    if (!HF.playing) return;
    var cur = HF.list[HF.idx]; if (!cur) { hfStop(); return; }
    hfRender();
    var r = HF.rate;
    if (HF.step === 0) { speak(cur.es, r, function () { HF.step = 1; if (HF.playing) { HF.timer = setTimeout(hfStep, 800); } }); }
    else if (HF.step === 1) { hfRender(); speak(cur.mean, 1, function () { HF.step = 2; if (HF.playing) { HF.timer = setTimeout(hfStep, 800); } }); }
    else { hfRender(); speak(cur.es, r * 0.8, function () { if (!HF.playing) return; HF.idx++; if (!state.pro && HF.idx >= 3) { HF.idx = 3; hfStop(); hfRender(); toast(t('hfTrialEnd')); return; } if (HF.idx >= HF.list.length) { HF.idx = 0; } HF.step = 0; HF.timer = setTimeout(hfStep, 800); }); }
  }

  /* ═══════════════ Pro modal ═══════════════ */
  function openPro() { $('#proModal').hidden = false; document.body.classList.add('modal-open'); fillCounts(); }
  function closePro() { $('#proModal').hidden = true; if ($('#gSearchModal').hidden) document.body.classList.remove('modal-open'); }
  function setPro(v) {
    state.pro = !!v; store.set(LS.pro, state.pro ? '1' : '0');
    closePro(); renderPron(); renderVocab(); renderPatterns(); renderSurvival(); renderDialects(); renderTextbook(); renderVibe(); renderRizz();
    if (state.glueLoaded) renderGlue();
    if (D.business) renderBusiness();
    if (D.humor) renderHumor();
    renderQuest();
  }

  /* ═══════════════ Event wiring ═══════════════ */
  function onClick(e) {
    var el;
    if ((el = e.target.closest('[data-speak]'))) { e.preventDefault(); speak(el.getAttribute('data-speak'), parseFloat(el.getAttribute('data-rate') || '1')); return; }
    if ((el = e.target.closest('[data-loop3]'))) { e.preventDefault(); loop3(el.getAttribute('data-loop3')); return; }
    if ((el = e.target.closest('[data-srs-add]'))) { e.preventDefault(); srsAdd(el.getAttribute('data-srs-add')); return; }
    if ((el = e.target.closest('[data-voc-star]'))) { e.preventDefault(); toggleSave(LS.vocSaved, 'vocSaved', el.getAttribute('data-voc-star')); renderVocab(); return; }
    if ((el = e.target.closest('[data-star]'))) { e.preventDefault(); toggleSave(LS.saved, 'saved', el.getAttribute('data-star')); renderSurvival(); return; }
    if ((el = e.target.closest('[data-vb-star]'))) { e.preventDefault(); toggleSave(LS.vbSaved, 'vbSaved', el.getAttribute('data-vb-star')); renderVibe(); return; }
    if ((el = e.target.closest('[data-bm]'))) { e.preventDefault(); toggleBm(el.getAttribute('data-bm')); return; }
    if ((el = e.target.closest('.lang-btn'))) { setLang(el.getAttribute('data-lang')); return; }
    if ((el = e.target.closest('.mode-tab'))) { showTab(el.getAttribute('data-tab')); return; }
    if ((el = e.target.closest('[data-pr-group]'))) { state.prGroup = el.getAttribute('data-pr-group'); state.prPage = 1; renderPron(); return; }
    if ((el = e.target.closest('[data-voc-cat]'))) { state.vocCat = el.getAttribute('data-voc-cat'); state.vocPage = 1; renderVocab(); return; }
    if ((el = e.target.closest('[data-pat-level]'))) { state.patLevel = el.getAttribute('data-pat-level'); state.patPage = 1; renderPatterns(); return; }
    if ((el = e.target.closest('[data-surv-cat]'))) { state.survCat = el.getAttribute('data-surv-cat'); state.survPage = 1; renderSurvival(); return; }
    if ((el = e.target.closest('[data-dial-cat]'))) { state.dialCat = el.getAttribute('data-dial-cat'); state.dialOpen = null; renderDialects(); return; }
    if ((el = e.target.closest('[data-dial-toggle]'))) {
      var card = el.closest('.cmp-card');
      if (card && card.classList.contains('is-locked')) { openPro(); return; }
      var id = el.getAttribute('data-dial-toggle'); state.dialOpen = state.dialOpen === id ? null : id; renderDialects(); return;
    }
    if ((el = e.target.closest('[data-vibe-cat]'))) { state.vibeCat = el.getAttribute('data-vibe-cat'); state.vibePage = 1; renderVibe(); return; }
    if ((el = e.target.closest('[data-rizz-group]'))) { state.rizzGroup = el.getAttribute('data-rizz-group'); state.rizzPage = 1; renderRizz(); return; }
    if ((el = e.target.closest('[data-vibe-mode]'))) { setVibeMode(el.getAttribute('data-vibe-mode')); return; }
    if ((el = e.target.closest('[data-vb-set]'))) {
      var c2 = el.closest('.card'); if (c2 && c2.classList.contains('is-locked')) { openPro(); return; }
      var vid = el.getAttribute('data-vb-set'); state.vibeSel[vid] = parseInt(el.getAttribute('data-vb-lv'), 10); renderVibe(); return;
    }
    if ((el = e.target.closest('[data-glue-cat]'))) { state.glueCat = el.getAttribute('data-glue-cat'); state.gluePage = 1; renderGlue(); return; }
    if ((el = e.target.closest('[data-biz-cat]'))) { state.bizCat = el.getAttribute('data-biz-cat'); state.bizPage = 1; renderBusiness(); return; }
    if ((el = e.target.closest('[data-hum-cat]'))) { state.humCat = el.getAttribute('data-hum-cat'); state.humPage = 1; renderHumor(); return; }
    if ((el = e.target.closest('[data-lab-pick]'))) { labPick(parseInt(el.getAttribute('data-lab-pick'), 10)); return; }
    if ((el = e.target.closest('[data-lab-next]'))) { var lab = state.lab; if (lab.idx + 1 >= lab.qs.length) { lab.done = true; } else { lab.idx++; lab.answered = false; lab.chosen = -1; } renderLab(); return; }
    if ((el = e.target.closest('[data-lab-again]'))) { startLab(); return; }
    if ((el = e.target.closest('[data-quiz-start]'))) { quizStart(el.getAttribute('data-quiz-start')); return; }
    if ((el = e.target.closest('[data-quiz-back]'))) { state.quiz.view = 'levels'; renderQuiz(); return; }
    if ((el = e.target.closest('[data-quiz-opt]'))) { quizPick(parseInt(el.getAttribute('data-quiz-opt'), 10)); return; }
    if ((el = e.target.closest('[data-quiz-next]'))) { quizNext(); return; }
    if ((el = e.target.closest('[data-quiz-share]'))) {
      var sc = state.quiz.score, n = state.quiz.qs.length, lv = state.quiz.level;
      var lvObj = QUIZ_LV.filter(function (x) { return x.id === lv; })[0];
      var line = t('quizShareTitle') + ' — ' + t('quizShareLine', { lv: 'LV ' + lv.slice(2), name: t(lvObj.name), s: sc, n: n });
      try { if (navigator.share) navigator.share({ title: t('quizShareTitle'), text: line }); else if (navigator.clipboard) { navigator.clipboard.writeText(line); } } catch (e) {}
      toast(t('quizShareCopied')); return;
    }
    if ((el = e.target.closest('[data-rev-start]'))) { revStart(); return; }
    if ((el = e.target.closest('[data-rev-show]'))) { state.review.revealed = true; renderReview(); return; }
    if ((el = e.target.closest('[data-rev-grade]'))) { revGrade(el.getAttribute('data-rev-grade') === '1'); return; }
    if ((el = e.target.closest('[data-rev-again]'))) { state.review.active = false; renderReview(); return; }
    if ((el = e.target.closest('[data-quest-go]'))) { showTab(el.getAttribute('data-quest-go')); return; }
    if ((el = e.target.closest('[data-open-vibelab]'))) { showTab('vibe'); setVibeMode('lab'); return; }
    if ((el = e.target.closest('[data-open-rizz]'))) { showTab('vibe'); setVibeMode('rizz'); return; }
    if ((el = e.target.closest('[data-open-srs]'))) { showTab('review'); return; }
    if ((el = e.target.closest('[data-hf-open]'))) { hfOpen(state.tab === 'connectors' ? 'connectors' : state.tab); return; }
    if ((el = e.target.closest('[data-hf-start]'))) { hfOpen(el.getAttribute('data-hf-start')); return; }
    if ((el = e.target.closest('.more-btn'))) {
      var m = el.id;
      if (m === 'prMore') state.prPage++; else if (m === 'vocMore') state.vocPage++; else if (m === 'patMore') state.patPage++;
      else if (m === 'survMore') state.survPage++; else if (m === 'vibeMore') state.vibePage++; else if (m === 'rizzMore') state.rizzPage++;
      else if (m === 'textbookMore') state.tbPage++; else if (m === 'glueMore') state.gluePage++;
      else if (m === 'bizMore') state.bizPage++; else if (m === 'humMore') state.humPage++;
      if (m === 'prMore') renderPron(); else if (m === 'vocMore') renderVocab(); else if (m === 'patMore') renderPatterns(); else if (m === 'survMore') renderSurvival();
      else if (m === 'vibeMore') renderVibe(); else if (m === 'rizzMore') renderRizz(); else if (m === 'textbookMore') renderTextbook(); else if (m === 'glueMore') renderGlue();
      else if (m === 'bizMore') renderBusiness(); else if (m === 'humMore') renderHumor();
      return;
    }
    if ((el = e.target.closest('#gSearchBtn'))) { openSearch(); return; }
    if ((el = e.target.closest('#gSearchClose')) || e.target.id === 'gSearchBackdrop') { closeSearch(); return; }
    if ((el = e.target.closest('[data-gs-go]'))) { gsGo(el.getAttribute('data-gs-go')); return; }
    if ((el = e.target.closest('#gMicBtn'))) { startMic(); return; }
    if ((el = e.target.closest('.gs-item'))) { var g2 = e.target.closest('[data-gs-go]'); if (!g2) gsGo(el.getAttribute('data-gs-key')); return; }
    if ((el = e.target.closest('#proTopBtn'))) { openPro(); return; }
    if ((el = e.target.closest('#proCloseBtn')) || e.target.id === 'proBackdrop') { closePro(); return; }
    if ((el = e.target.closest('#qaToggleBtn'))) { setPro(!state.pro); return; }
    if ((el = e.target.closest('.price-card'))) { $$('.price-card').forEach(function (c) { c.classList.toggle('is-selected', c === el); c.setAttribute('aria-pressed', c === el ? 'true' : 'false'); }); return; }
    if ((el = e.target.closest('#proCtaBtn'))) { toast(t('proCta')); return; }
    if ((el = e.target.closest('#hfPlay'))) { if (HF.playing) { hfStop(); } else hfPlay(); return; }
    if ((el = e.target.closest('#hfPrev'))) { HF.idx = Math.max(0, HF.idx - 1); hfStop(true); HF.playing = true; hfStep(); return; }
    if ((el = e.target.closest('#hfNext'))) { HF.idx = Math.min(HF.list.length - 1, HF.idx + 1); hfStop(true); HF.playing = true; hfStep(); return; }
    if ((el = e.target.closest('#hfSpeed'))) { HF.rate = HF.rate === 0.8 ? 1 : 0.8; hfRender(); return; }
    if ((el = e.target.closest('#hfClose'))) { hfStop(); $('#hfBar').hidden = true; return; }
    if ((el = e.target.closest('.card.is-locked')) || (e.target.closest('.surv-card.is-locked'))) { openPro(); return; }
    if ((el = e.target.closest('#vocSearchClear'))) { state.vocQuery = ''; state.vocPage = 1; $('#vocSearch').value = ''; $('#vocSearchClear').hidden = true; renderVocab(); return; }
    if ((el = e.target.closest('#patSearchClear'))) { state.patQuery = ''; state.patPage = 1; $('#patSearch').value = ''; $('#patSearchClear').hidden = true; renderPatterns(); return; }
    if ((el = e.target.closest('#survSearchClear'))) { state.survQuery = ''; state.survPage = 1; $('#survSearch').value = ''; $('#survSearchClear').hidden = true; renderSurvival(); return; }
  }
  function onInput(e) {
    var id = e.target && e.target.id;
    if (id === 'vocSearch') { state.vocQuery = e.target.value; state.vocPage = 1; $('#vocSearchClear').hidden = !state.vocQuery; renderVocab(); }
    else if (id === 'patSearch') { state.patQuery = e.target.value; state.patPage = 1; $('#patSearchClear').hidden = !state.patQuery; renderPatterns(); }
    else if (id === 'survSearch') { state.survQuery = e.target.value; state.survPage = 1; $('#survSearchClear').hidden = !state.survQuery; renderSurvival(); }
    else if (id === 'gSearchInput') { state.gsQuery = e.target.value; renderSearchResults(); }
  }
  function onChange(e) {
    var id = e.target && e.target.id;
    if (id === 'vocSearchClear') { state.vocQuery = ''; state.vocPage = 1; $('#vocSearch').value = ''; $('#vocSearchClear').hidden = true; renderVocab(); }
    else if (id === 'patSearchClear') { state.patQuery = ''; state.patPage = 1; $('#patSearch').value = ''; $('#patSearchClear').hidden = true; renderPatterns(); }
    else if (id === 'survSearchClear') { state.survQuery = ''; state.survPage = 1; $('#survSearch').value = ''; $('#survSearchClear').hidden = true; renderSurvival(); }
  }
  function onRange(e) {
    var id = e.target && e.target.getAttribute('data-vb-range'); if (!id) return;
    state.vibeSel[id] = parseInt(e.target.value, 10); renderVibe();
  }
  function onKey(e) { if (e.key === 'Escape') { if (!$('#gSearchModal').hidden) closeSearch(); else if (!$('#proModal').hidden) closePro(); } }

  /* ═══════════════ Boot ═══════════════ */
  function boot() {
    var savedLang = store.get(LS.lang); if (savedLang && LANGS.indexOf(savedLang) >= 0) state.lang = savedLang;
    state.pro = store.get(LS.pro) === '1';
    loadSaved(); loadSrs(); loadQuest(); touchStreak();
    applyI18n(); fillCounts(); renderStreak(); renderQuest();
    renderPron(); renderVocab(); renderPatterns(); renderSurvival(); renderDialects(); renderTextbook(); renderVibe(); renderRizz();
    wallInit();
    document.addEventListener('click', onClick);
    document.addEventListener('input', onInput);
    document.addEventListener('change', onChange);
    document.addEventListener('input', onRange);
    document.addEventListener('keydown', onKey);
    /* close search when tapping mic-status area etc. — nothing else needed */
    window.MalPopES = {
      _setPro: setPro, state: state,
      pronData: function () { return D.pron; }, vocabData: function () { return D.vocab; }, patternsData: function () { return D.patterns; },
      survivalData: function () { return D.survival; }, dialectData: function () { return D.dialects; }, textbookData: function () { return D.textbook; },
      vibeData: function () { return D.vibe; }, rizzData: function () { return D.rizz; }, glueData: function () { return window.MALPOP_ES_GLUE || null; },
      businessData: function () { return D.business; }, humorData: function () { return D.humor; },
      ensureExt: ensureExt, ensureAllExt: ensureAllExt, counts: counts, totals: totals,
      gsIndex: buildIndex, showTab: showTab, setLang: setLang, srsAdd: srsAdd, srsDueList: srsDueList, speak: speak, openSearch: openSearch,
      sampleAudioMap: SAMPLE_AUDIO_MAP, sampleAudioFile: sampleAudioFile, sampleAudioPlay: sampleAudioPlay,
      stopSampleAudio: stopSampleAudio, sampleAudioState: function () { return { last: sampleAudio.last, playing: sampleAudio.playing }; },
      b2AudioFor: b2AudioFor,
      b2AudioMap: B2_AUDIO_MAP,
      b2AudioBase: B2_AUDIO_BASE,
      b2AudioDir: B2_AUDIO_DIR
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
