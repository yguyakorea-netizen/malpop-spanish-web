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
   +2,720 PRO clips (2026-12-30 · 1호기 500 + 2호기 1,000 + 3호기 70 Rizz + 4호기 150 Vibe + 5호기 1,000) live on Backblaze B2 → see B2_AUDIO_MAP below (local audio/sample first → B2 stream → TTS). */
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
  /* ═══════════════ ☁️ Backblaze B2 PRO MP3 index (spanish/audio/b2/<id>.mp3 · 2,720 clips · 2026-12-30 · es-ES-ElviraNeural · edge-tts)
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
     Streamed from the public Backblaze B2 bucket `malpop-audio`:
     https://f004.backblazeb2.com/file/malpop-audio/spanish/audio/b2/<id>.mp3 (CORS + Range enabled · audio/mpeg).
     Playback order: repo-local audio/sample/*.mp3 (SAMPLE_AUDIO_MAP · 342 clips) FIRST → B2 stream (this map · 2,720 clips) → smart es-ES TTS.
     Mirror of audio/b2_map.json (2,720 keys). ═══════════════ */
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
    "No creo que el informe incluya los últimos cambios.": "px-p-276-ex1"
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
