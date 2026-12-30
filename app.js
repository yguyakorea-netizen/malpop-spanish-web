/* MalPop Spanish v2.0 — app logic
   Pure vanilla JS. No external requests, no CDN, no build step.
   Base data: data-pron.js (50) · data-vocab.js (500) · data-patterns.js (300) · data-survival.js (240) ·
         data-dialects.js (100) · data-textbook.js (60) · data-vibe.js (50) · data-rizz.js (30) ·
         data-connectors-100.js (100, lazy)
   Lazy v2.0 packs (loaded on first need): data-vocab-ext-1..9.js (+6,500 → 7,000) · data-patterns-ext.js + ext2 + ext3 (+4,000 → 4,300) ·
         data-survival-ext.js + ext2 + ext3 (+2,760 → 3,000) · data-dialects-ext.js (+300 → 400) · data-glue-ext.js (+100 → 200) ·
         data-textbook-ext.js (+240 → 300) · data-rizz-ext.js (+170 → 200) · data-business-200.js (200) · data-humor-300.js (300)
         →  16,000 searchable items
   UI: 10 learner languages (i18n.js: EN · KO · JA · ZH · VI · TH · FR · DE · ID · PT) · v2.0 packs carry 10-language meanings.
   TTS: Web Speech API (es-ES) with a safe silent fallback.
   +500 PRO clips (2026-12-30) live on Backblaze B2 → see B2_AUDIO_MAP below (local audio/sample first → B2 stream → TTS). */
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
    vibe: window.MALPOP_ES_VIBE || { items: [], categories: [] },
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
  /* ═══════════════ ☁️ Backblaze B2 PRO MP3 index (spanish/audio/b2/<id>.mp3 · 500 clips · 2026-12-30 · es-ES-ElviraNeural · edge-tts)
     PRO cards that have no repo-local file — Survival 250 (PRO front: base pack sv-airport-06 … sv-emergency-28
     + ext pack head svx-airport-006 … svx-health-009)
     + Patterns 250 (143 patterns: beginner pt-b-19 … pt-b-56 · travel pt-t-18 … pt-t-78 · daily pt-d-18 … pt-d-52 · polite px-p-018 … px-p-053).
     Streamed from the public Backblaze B2 bucket `malpop-audio`:
     https://f004.backblazeb2.com/file/malpop-audio/spanish/audio/b2/<id>.mp3 (CORS + Range enabled · audio/mpeg).
     Playback order: repo-local audio/sample/*.mp3 (SAMPLE_AUDIO_MAP · 342 clips) FIRST → B2 stream (this map · 500 clips) → smart es-ES TTS.
     Mirror of audio/b2_map.json (500 keys). ═══════════════ */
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
    "Movamos esta conversación al correo electrónico para tener un registro del cronograma.": "px-p-053-ex1"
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

  /* ═══════════════ 7 · VIBE (50) + RIZZ (30) + LAB QUIZ ═══════════════ */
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
      var s = document.createElement('script'); s.src = list[i] + '?lazy=2';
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
    else if (k === 'rizz') { renderRizz(); }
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
