#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""🧳 MalPop (es · de · Wave 2) — Travel Survival v3.0 · 검색창 + 1줄 카테고리 아코디언 UX (2027-01-02)

  A. static
     · sit-accordion.js · sit-accordion.css 존재 · index.html 이 css/js?v=20270102acc1 로드
     · SITE_GROUPS: 이 사이트의 기존 상황 카테고리를 100% 한 번씩 (중복 0 · 누락 0) → 8개 묶음 (+ ⭐ 저장됨 행)
     · 11개 UI 언어(ko·ja·zh·es·vi·th·fr·de·id·pt·en) 그룹명·1줄 요약·검색결과·빈 결과 문구 모두 존재 (하드코딩 0)
     · index.html: #sitSearchInput(placeholder data-i18n-ph=survSearch) · #sitSearchClear · #sitAccordion · #sitSearchPanel
                   · 🎟️ Klook · 🚨 긴급번호 · 🖼️ 비상 배경화면 · 🎧 핸즈프리 · aff-note 유지 · 옛 #survList/#survPills 제거
     · app.js: renderSurv → MalPopSitAcc.render 위임 · _survCard/_savedCount 공개 · (de) gsJump reset 훅 · (es) survival() 별칭
     · B2_AUDIO_MAP · audio/ · audio/b2_map.json 무변경 (git diff) · 타사 이름 0건
  B. Playwright LOCAL(로컬 http) / --live(https://<site>.malpop.com/)
     · 390×844 모바일 · 1280×800 데스크톱 · 검색창 + 카테고리 9줄(8+⭐) 전부 보임 · 기본 전체 접힘
     · 접힘 높이(전 → 후) · 펼침(1개만) → 하위 상황 칩 → 카드 12 → 더 보기 24 → 접힘
     · 검색 즉시 결과 · 상황 칩 점프 · 빈 결과 · × 지우기 · 더 보기
     · ja/zh UI 전환: 그룹명·칩·placeholder·빈 결과 모두 해당 언어 (한국어/영어 혼입 0)
     · ⭐ 저장 → 저장됨 행 · PRO 잠금 모달 · 🔊 재생 · 🎧 핸즈프리 · WHY 3칩 · Commute · 문화·금기 · ↑ 맨 위로 유지
     · 콘솔 에러 0 · 가로 오버플로 0

usage: python3 qa/verify_sit_accordion_20270102.py [--live] [--out FILE] [--shots DIR] [--collage FILE]
"""
import functools, http.server, json, os, re, socketserver, subprocess, sys, threading, time, urllib.request

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu')
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
SITE = open(os.path.join(REPO, 'CNAME')).read().strip().split('.')[0] if os.path.exists(os.path.join(REPO, 'CNAME')) else 'es'
LIVE = '--live' in sys.argv
WORK = '/workspace/work-sit-accordion-wave2'
os.makedirs(WORK, exist_ok=True)
OUT = os.path.join(WORK, 'qa_acc_%s_%s.json' % (SITE, 'live' if LIVE else 'local'))
SHOTS = os.path.join(WORK, 'shots_%s_%s' % (SITE, 'live' if LIVE else 'local'))
COLLAGE = None
for i, a in enumerate(sys.argv):
    if a == '--out' and i + 1 < len(sys.argv): OUT = sys.argv[i + 1]
    if a == '--shots' and i + 1 < len(sys.argv): SHOTS = sys.argv[i + 1]
    if a == '--collage' and i + 1 < len(sys.argv): COLLAGE = sys.argv[i + 1]
os.makedirs(SHOTS, exist_ok=True)

VER_JS = 'sit-accordion.js?v=20270102acc1'
VER_CSS = 'sit-accordion.css?v=20270102acc1'
LANGS11 = ['ko', 'ja', 'zh', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt', 'en']

CFG = {
    'es': {'api': 'MalPopES', 'tabfn': 'showTab', 'locale': 'ko-KR', 'lang': 'ko', 'total': 3000, 'cats': 31,
           'before': {'390x844': 6678, '1280x800': 4656},
           'first': {'ko': '출발·입국', 'ja': '出発・入国', 'zh': '出发与入境'},
           'search_term': 'taxi',
           'app_ver': 'app.js?v=20270102p0sample2',
           'kept': ['id="klookBanner"', 'id="emergBar"', 'id="wallCard"', 'id="survAffiliate"', 'data-hf-start="survival"'],
           'klook': 'klookBanner', 'emg': 'emergBar', 'wall': 'wallCard',
           'hf_btn': '[data-hf-start="survival"]',
           'star_on': '.star-btn[aria-pressed="true"]',
           'zh_more': '显示更多',
           'cats_expected': ['airport', 'hotel', 'food', 'shop', 'transport', 'health', 'emergency', 'immigration', 'taxi',
                             'cafe', 'phone', 'bank', 'tour', 'car', 'lost', 'rent', 'night', 'post', 'tickets', 'salon',
                             'gym', 'beach', 'delivery', 'pet', 'cinema', 'laundry', 'school', 'neighbor', 'weather',
                             'stadium', 'family']},
    'de': {'api': 'MalPopDE', 'tabfn': 'selectTab', 'locale': 'en-US', 'lang': 'en', 'total': 3000, 'cats': 29,
           'before': {'390x844': 6125, '1280x800': 4055},
           'first': {'en': 'Departure & border', 'ja': '出発・入国', 'zh': '出发与入境'},
           'search_term': 'hotel',
           'app_ver': 'app.js?v=20270102p0sample2',
           'kept': ['id="klookCard"', 'id="emgBar"', 'id="emgWall"', 'id="survHandsfree"', 'id="survAffNote"'],
           'klook': 'klookCard', 'emg': 'emgBar', 'wall': 'emgWall',
           'hf_btn': '#survHandsfree',
           'star_on': '.star-btn.is-on',
           'zh_more': '再看',
           'cats_expected': ['airport', 'immigration', 'hotel', 'restaurant', 'transport', 'cafe', 'shopping', 'hospital',
                             'emergency', 'nightlife', 'post', 'rent', 'salon', 'boat', 'temple', 'delivery', 'accident',
                             'paperwork', 'wedding', 'bank', 'school', 'gym', 'car', 'police', 'office', 'vet', 'online',
                             'beach', 'camping']},
}[SITE]
API = CFG['api']
result = {'run': 'live' if LIVE else 'local', 'site': SITE, 'checks': [], 'facts': {}, 'console': [], 'pageerrors': []}


def check(name, ok, detail=None):
    ok = bool(ok)
    result['checks'].append({'name': name, 'ok': ok, 'detail': detail})
    print(('PASS ' if ok else 'FAIL ') + name + ('' if detail is None else '  ' + str(detail)[:180]), flush=True)
    return ok


def read(p):
    return open(p, encoding='utf-8').read()


def js_data(src, varname):
    m = re.search(r'var ' + re.escape(varname) + r' = (\{.*?\});\n', src, re.S)
    assert m, varname
    return json.loads(m.group(1))


# ───────────── A. static ─────────────
def static_checks():
    js_p = os.path.join(REPO, 'sit-accordion.js')
    css_p = os.path.join(REPO, 'sit-accordion.css')
    check('static.files.exist', os.path.exists(js_p) and os.path.exists(css_p))
    js = read(js_p); css = read(css_p)
    idx = read(os.path.join(REPO, 'index.html'))
    app = read(os.path.join(REPO, 'app.js'))

    sg = js_data(js, 'SITE_GROUPS')
    gt = js_data(js, 'GROUP_TEXT_ALL')
    ui = js_data(js, 'UI')
    groups = sg[SITE]
    keys = [g['key'] for g in groups]
    all_cats = [c for g in groups for c in g['cats']]
    check('static.groups.8', len(groups) == 8 and len(set(keys)) == 8 and keys == ['arrive', 'stay', 'food', 'move', 'shop', 'help', 'fun', 'daily'], keys)
    check('static.groups.cats_covered_once', len(all_cats) == len(set(all_cats)) == len(CFG['cats_expected'])
          and set(all_cats) == set(CFG['cats_expected']), [len(all_cats), len(set(all_cats)), len(CFG['cats_expected'])])

    miss = []
    for l in LANGS11:
        if l not in gt.get(SITE, {}): miss.append('%s:site' % l); continue
        for k in keys:
            row = gt[SITE][l].get(k)
            if not row or len(row) != 2 or not row[0] or not row[1]: miss.append('%s:%s' % (l, k))
        for k in ['all', 'catAria', 'searchAria', 'chipsAria', 'panelAria', 'resTitle', 'resCount', 'resCatsAria',
                  'emptyTitle', 'emptyBody', 'resNone', 'savedName', 'savedSub', 'moreBtn', 'emptySaved', 'emptyCat']:
            if not ui.get(l, {}).get(k): miss.append('%s:ui.%s' % (l, k))
    check('static.i18n.11langs.complete', not miss, miss[:8])
    bad = [l + ':' + k for l in LANGS11 for k in keys if not str(gt[SITE][l][k][1]).endswith('…')]
    check('static.i18n.subs_ellipsis', not bad, bad[:5])
    same = [k for k in ['all', 'chipsAria', 'resTitle', 'resCount', 'emptyTitle', 'emptyBody', 'savedSub'] if ui['ko'][k] == ui['ja'][k]]
    check('static.i18n.ko_ne_ja', not same, same)
    # 11개 언어 그룹명이 서로 다른가 (복사 방지) — 각 언어 첫 그룹 이름
    names_by_lang = {l: gt[SITE][l]['arrive'][0] for l in LANGS11}
    check('static.i18n.names_distinct', len(set(names_by_lang.values())) >= 10, names_by_lang)
    check('static.js.api', all(x in js for x in ['function renderSearch(', 'function renderPanel(', 'function buildItem(',
                                                  'function syncState(', 'function initSearchInput(', 'window.MalPopSitAcc =']))
    check('static.js.site', ("var SITE = '%s';" % SITE) in js and ('window.%s;' % API) in js)
    check('static.css.tokens', all(x in css for x in ['var(--card)', 'var(--ink)', 'var(--line)', 'var(--sand)', 'grid-template-rows:0fr',
                                                      'grid-template-rows:1fr', 'text-overflow:ellipsis']))
    check('static.css.accordion', '#sitAccordion' in css and '.sit-item.open > .sit-panel{grid-template-rows:1fr}' in css)

    # index.html
    check('static.index.css_js', VER_CSS in idx and VER_JS in idx and 'commute.js?v=20270102cm1' in idx)
    check('static.index.search_box', 'id="sitSearchInput"' in idx and 'id="sitSearchClear"' in idx and 'data-i18n-ph="survSearch"' in idx)
    check('static.index.accordion', 'id="sitAccordion"' in idx and 'id="sitSearchPanel"' in idx)
    check('static.index.old_list_removed', 'id="survList"' not in idx and 'id="survPills"' not in idx and 'id="survSearch"' not in idx
          and 'id="survMore"' not in idx and 'id="survBanner"' not in idx and 'id="survCount"' not in idx)
    check('static.index.kept', all(x in idx for x in CFG['kept']), [x for x in CFG['kept'] if x not in idx])
    order_tokens = (['id="panel-survival"', 'class="sit-search"', 'id="sitAccordion"', 'id="sitSearchPanel"', 'data-hf-start="survival"',
                     'id="emergBar"', 'id="wallCard"', 'id="klookBanner"', 'id="survAffiliate"'] if SITE == 'es' else
                    ['id="panel-survival"', 'class="sit-search"', 'id="sitAccordion"', 'id="sitSearchPanel"', 'id="survHandsfree"',
                     'id="klookCard"', 'id="emgBar"', 'id="emgWall"', 'id="survAffNote"'])
    order = [idx.find(x) for x in order_tokens]
    check('static.index.order', all(x > 0 for x in order) and order == sorted(order), order)
    check('static.index.hf_once', idx.count('data-hf-start="survival"' if SITE == 'es' else 'id="survHandsfree"') == 1)

    # app.js
    check('static.app.delegate', 'window.MalPopSitAcc.render()' in app)
    if SITE == 'de':
        check('static.app.exports', '_survCard: survCard' in app and '_savedCount: savedCount' in app)
        check('static.app.gsjump_reset', 'window.MalPopSitAcc.reset()' in app and 'function renderSurv() {' in app)
    else:
        check('static.app.exports', '_survCard: survCard' in app and '_savedCount: savedCount' in app and 'survival: function () { return D.survival; }' in app)
        check('static.app.delegate_fn', 'function renderSurvival() {' in app and 'function survCard(it) {' in app)

    # B2_AUDIO_MAP · audio/ 무변경 (git)
    r = subprocess.run(['git', '-C', REPO, 'diff', '-U0', 'HEAD', '--', 'app.js'], capture_output=True, text=True)
    touched = [l for l in r.stdout.split('\n') if (l.startswith('+') or l.startswith('-')) and not l.startswith('+++') and not l.startswith('---')]
    check('static.audio_map_untouched', not any(('B2_AUDIO_MAP' in l or 'B2_AUDIO_BASE' in l or 'b2AudioMap' in l or 'b2AudioBase' in l) for l in touched), len(touched))
    r2 = subprocess.run(['git', '-C', REPO, 'diff', '--name-only', 'HEAD', '--', 'audio/'], capture_output=True, text=True)
    check('static.audio_dir_untouched', not r2.stdout.strip(), r2.stdout.strip()[:80])
    check('static.app_version_same', CFG['app_ver'] in idx)

    banned = ['Duolingo', '듀오링고', 'Babbel', 'Rosetta', 'Busuu', 'Memrise', 'Quizlet', '카카오', 'Kakao']
    hit = [(f, b) for f in ['sit-accordion.js', 'sit-accordion.css'] for b in banned if b in read(os.path.join(REPO, f))]
    check('static.banned_names.0', not hit, hit[:5])


# ───────────── local server ─────────────
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def serve_local():
    handler = functools.partial(Quiet, directory=REPO)
    srv = socketserver.TCPServer(('127.0.0.1', 0), handler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, 'http://127.0.0.1:%d/index.html' % port


HOOK = """
(() => {
  window.__speaks = []; window.__plays = [];
  try {
    const orig = window.speechSynthesis && window.speechSynthesis.speak;
    if (window.speechSynthesis && orig) window.speechSynthesis.speak = function (u) { window.__speaks.push(String(u && u.text || '')); return orig.apply(this, arguments); };
  } catch (e) {}
  try {
    const op = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { try { window.__plays.push({ src: String(this.src || this.currentSrc || ''), rate: Number(this.playbackRate || 1) }); } catch (e) {} return op.apply(this, arguments); };
  } catch (e) {}
})();
"""

WAIT_LOADED = """() => { const s = window.%s.survival ? window.%s.survival() : window.%s.survivalData(); return s ? s.items.length : 0; }"""


def wait_survival(pg, want=3000, tries=60):
    for _ in range(tries):
        try:
            n = pg.evaluate(WAIT_LOADED % (API, API, API))
            if n >= want: return n
        except Exception:
            pass
        pg.wait_for_timeout(500)
    return 0


# ───────────── B. Playwright ─────────────
def run_playwright(base):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'])
        # ───────── mobile 390×844 ─────────
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, locale=CFG['locale'])
        ctx.add_init_script(HOOK)
        pg = ctx.new_page(); errs = []
        pg.on('console', lambda m: (errs.append(m.text), result['console'].append(m.text)) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: (errs.append(str(e)), result['pageerrors'].append(str(e))))
        pg.goto(base, wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_timeout(1200 if not LIVE else 2200)
        pg.evaluate("window.%s.%s('survival')" % (API, CFG['tabfn']))
        loaded = wait_survival(pg, CFG['total'])
        pg.wait_for_timeout(900)
        result['facts']['loaded_items'] = loaded

        f = pg.evaluate("""() => {
          const acc = document.getElementById('sitAccordion');
          const items = [...acc.querySelectorAll('.sit-item')];
          const rows = items.map(i => i.querySelector('.sit-row'));
          const inp = document.getElementById('sitSearchInput');
          const s = window.%s.survival();
          return {
            total: s.items.length, cats: s.categories.length,
            docH: document.documentElement.scrollHeight, vh: innerHeight,
            items: items.length, keys: items.map(i => i.dataset.group),
            names: items.map(i => i.querySelector('.sit-name').textContent),
            subs: items.map(i => i.querySelector('.sit-sub').textContent),
            ns: items.map(i => parseInt(i.querySelector('.sit-n').textContent.replace(/,/g, ''), 10)),
            open: document.querySelectorAll('.sit-item.open').length,
            cards: document.querySelectorAll('#panel-survival .surv-card').length,
            rowHs: rows.map(r => Math.round(r.getBoundingClientRect().height)),
            accH: Math.round(acc.getBoundingClientRect().height),
            ph: inp ? inp.placeholder : '', phApi: window.%s.t('survSearch'),
            clearHidden: document.getElementById('sitSearchClear').hidden,
            lang: window.%s.state.lang,
            overflowX: document.documentElement.scrollWidth - innerWidth,
            site: window.MalPopSitAcc.site
          };
        }""" % (API, API, API), )
        result['facts']['m.collapsed'] = f
        check('pw.m.site', f['site'] == SITE, f['site'])
        check('pw.m.total', f['total'] == CFG['total'] and f['cats'] == CFG['cats'], (f['total'], f['cats']))
        check('pw.m.rows9_collapsed', f['items'] == 9 and f['keys'][:8] == ['arrive', 'stay', 'food', 'move', 'shop', 'help', 'fun', 'daily']
              and f['keys'][8] == '__saved' and f['open'] == 0 and f['cards'] == 0, f['keys'])
        check('pw.m.group_sum_equals_total', sum(f['ns'][:8]) == CFG['total'] and min(f['ns'][:8]) > 0, f['ns'])
        check('pw.m.rows_single_line', all(h <= 58 for h in f['rowHs']), f['rowHs'])
        check('pw.m.subs_ellipsis', all(s.endswith('…') and len(s) >= 8 for s in f['subs']), f['subs'][:3])
        check('pw.m.placeholder_i18n', bool(f['ph']) and f['ph'] == f['phApi'], (f['ph'], f['phApi']))
        check('pw.m.lang_default', f['lang'] == CFG['lang'], f['lang'])
        check('pw.m.no_overflow_x', f['overflowX'] == 0, f['overflowX'])
        before = CFG['before']['390x844']
        result['facts']['m.before_docH'] = before
        check('pw.m.docH.compressed', f['docH'] < before * 0.5, '%d -> %d (-%.1f%%)' % (before, f['docH'], 100 * (1 - f['docH'] / before)))
        pg.screenshot(path=os.path.join(SHOTS, 'collapsed_m390.png'))

        # 첫 화면: panel-head 를 스티키 탭바 바로 아래로 → 카테고리 9줄이 한 화면에
        pg.evaluate("""() => { const ph = document.querySelector('#panel-survival .panel-head'); window.scrollTo(0, Math.max(0, scrollY + ph.getBoundingClientRect().top - 64)); }""")
        pg.wait_for_timeout(600)
        vis = pg.evaluate("""() => { const rows = [...document.querySelectorAll('#sitAccordion .sit-row')]; const vh = innerHeight;
          const bar = document.querySelector('.tabs-wrap'); const bt = Math.max(0, bar.getBoundingClientRect().bottom);
          return { vis: rows.filter(r => { const b = r.getBoundingClientRect(); return b.top >= bt - 2 && b.bottom <= vh + 1; }).length,
                   inpVis: (() => { const i = document.getElementById('sitSearchInput'); const r = i.getBoundingClientRect(); return r.top >= 0 && r.bottom <= vh; })() }; }""")
        result['facts']['m.firstscreen'] = vis
        check('pw.m.firstscreen.search+rows9', vis['vis'] >= 9 and vis['inpVis'], vis)
        pg.screenshot(path=os.path.join(SHOTS, 'collapsed_m390_screen.png'))

        # 모바일 스크롤 UX 유지: ↑ 맨 위로
        pg.evaluate("window.scrollTo(0, 900)"); pg.wait_for_timeout(600)
        st = pg.evaluate("() => { const t = document.getElementById('stTop') || document.getElementById('toTop'); return { id: t ? t.id : null, exists: !!t, show: !!(t && t.classList.contains('show')) }; }")
        check('pw.m.scrollux.to_top', st['exists'] and st['show'], st)
        pg.evaluate("window.scrollTo(0, 0)"); pg.wait_for_timeout(400)

        # 펼침 (하위 상황 3개 이상인 그룹)
        grp = 'food'
        pg.locator('#sitAccordion .sit-item[data-group="%s"] .sit-row' % grp).scroll_into_view_if_needed()
        pg.wait_for_timeout(200)
        pg.locator('#sitAccordion .sit-item[data-group="%s"] .sit-row' % grp).click()
        pg.wait_for_timeout(900)
        o = pg.evaluate("""() => { const it = document.querySelector('#sitAccordion .sit-item[data-group="food"]');
          const pn = it.querySelector('.sit-panel'); const pin = it.querySelector('.sit-panel-in');
          return { open: document.querySelectorAll('.sit-item.open').length, aria: it.querySelector('.sit-row').getAttribute('aria-expanded'),
            inert: pn.inert, vis: getComputedStyle(pin).visibility, cards: it.querySelectorAll('.surv-card').length,
            chips: [...it.querySelectorAll('.sit-chip')].map(c => c.textContent.trim()),
            chipOn: it.querySelector('.sit-chip.on') ? it.querySelector('.sit-chip.on').textContent.trim() : '',
            more: it.querySelector('.sit-more') ? it.querySelector('.sit-more').textContent : '',
            st: window.MalPopSitAcc.getState(), survCat: window.%s.state.survCat,
            overflowX: document.documentElement.scrollWidth - innerWidth }; }""" % API)
        result['facts']['m.open_food'] = o
        check('pw.m.open.one_only', o['open'] == 1 and o['aria'] == 'true' and o['inert'] is False and o['vis'] == 'visible', o['aria'])
        check('pw.m.open.cards12', o['cards'] == 12, o['cards'])
        check('pw.m.open.chips', len(o['chips']) >= 3 and o['chipOn'] == o['chips'][0], o['chips'])
        check('pw.m.open.more', o['more'] != '' and re.search(r'\d', o['more']) is not None, o['more'])
        check('pw.m.open.no_overflow_x', o['overflowX'] == 0, o['overflowX'])
        pg.screenshot(path=os.path.join(SHOTS, 'open_m390.png'))

        # 하위 상황 칩 전환
        chip2 = pg.evaluate("""() => { const c = document.querySelectorAll('#sitAccordion .sit-item.open .sit-chip')[1]; return c ? { tag: c.getAttribute('data-tag'), n: parseInt(c.querySelector('.sit-chip-n').textContent.replace(/,/g, ''), 10) } : null; }""")
        pg.locator('#sitAccordion .sit-item.open .sit-chip').nth(1).click()
        pg.wait_for_timeout(700)
        o2 = pg.evaluate("""() => ({ cards: document.querySelectorAll('#sitAccordion .sit-item.open .surv-card').length,
          chipOn: document.querySelector('#sitAccordion .sit-item.open .sit-chip.on').getAttribute('data-tag'),
          st: window.MalPopSitAcc.getState(), survCat: window.%s.state.survCat, chipTag: null })""" % API)
        o2['chipTag'] = chip2['tag']
        check('pw.m.chip.filter', o2['chipOn'] == chip2['tag'] and o2['cards'] == min(12, chip2['n']) and o2['st']['sub'] == chip2['tag']
              and o2['survCat'] == chip2['tag'], (o2, chip2))

        # 전체 칩 → 더 보기 24장
        pg.locator('#sitAccordion .sit-item.open .sit-chip').nth(0).click(); pg.wait_for_timeout(600)
        pg.locator('#sitAccordion .sit-item.open .sit-more').click(); pg.wait_for_timeout(700)
        n24 = pg.evaluate("""() => ({ cards: document.querySelectorAll('#sitAccordion .sit-item.open .surv-card').length,
          pages: window.MalPopSitAcc.getState().pages, more: document.querySelector('#sitAccordion .sit-item.open .sit-more') ? document.querySelector('#sitAccordion .sit-item.open .sit-more').textContent : '' })""")
        check('pw.m.more.24', n24['cards'] == 24 and n24['pages'] == 2, n24)

        # 다른 그룹 열면 기존 닫힘
        pg.locator('#sitAccordion .sit-item[data-group="stay"] .sit-row').click(); pg.wait_for_timeout(800)
        o3 = pg.evaluate("""() => ({ open: [...document.querySelectorAll('.sit-item.open')].map(i => i.dataset.group),
          foodInert: document.querySelector('#sitAccordion .sit-item[data-group="food"] .sit-panel').inert,
          cards: document.querySelectorAll('#sitAccordion .sit-item.open .surv-card').length,
          st: window.MalPopSitAcc.getState() })""")
        check('pw.m.accordion.exclusive', o3['open'] == ['stay'] and o3['foodInert'] is True and o3['cards'] == 12 and o3['st']['pages'] == 1, o3)

        # 접힘
        pg.locator('#sitAccordion .sit-item.open .sit-row').click(); pg.wait_for_timeout(700)
        o4 = pg.evaluate("""() => ({ open: document.querySelectorAll('.sit-item.open').length, accH: Math.round(document.getElementById('sitAccordion').getBoundingClientRect().height),
          st: window.MalPopSitAcc.getState(), survCat: window.%s.state.survCat })""" % API)
        check('pw.m.collapse.back', o4['open'] == 0 and o4['accH'] <= 56 * 9 + 24 and o4['st']['open'] is None and o4['survCat'] == 'all', o4)

        # 검색 (es 'taxi' · de 'hotel')
        ST = CFG['search_term']
        pg.evaluate("window.scrollTo(0, document.querySelector('#panel-survival .panel-head').getBoundingClientRect().top + scrollY - 60)"); pg.wait_for_timeout(300)
        pg.fill('#sitSearchInput', ST); pg.wait_for_timeout(1000)
        s = pg.evaluate("""() => ({ accHidden: document.getElementById('sitAccordion').hidden, panelShown: !document.getElementById('sitSearchPanel').hidden,
          head: document.querySelector('.sit-res-head b') ? document.querySelector('.sit-res-head b').textContent : '',
          n: document.querySelector('.sit-res-n') ? document.querySelector('.sit-res-n').textContent : '',
          cats: [...document.querySelectorAll('#sitSearchPanel .sit-chip')].map(c => c.textContent.trim()),
          cards: document.querySelectorAll('#sitSearchPanel .surv-card').length,
          more: document.querySelector('#sitSearchPanel .sit-more') ? document.querySelector('#sitSearchPanel .sit-more').textContent : '',
          clearShown: !document.getElementById('sitSearchClear').hidden, st: window.MalPopSitAcc.getState(),
          overflowX: document.documentElement.scrollWidth - innerWidth })
        """)
        result['facts']['m.search_taxi'] = s
        check('pw.m.search.instant', s['accHidden'] and s['panelShown'] and ST.lower() in s['head'].lower() and s['cards'] == 12 and len(s['cats']) >= 1 and s['clearShown'], (s['head'], s['n'], s['cats'][:3]))
        check('pw.m.search.no_overflow_x', s['overflowX'] == 0, s['overflowX'])
        pg.screenshot(path=os.path.join(SHOTS, 'search_m390.png'))

        # 검색 더 보기
        pg.locator('#sitSearchPanel .sit-more').click(); pg.wait_for_timeout(700)
        n24s = pg.evaluate("document.querySelectorAll('#sitSearchPanel .surv-card').length")
        check('pw.m.search.more24', n24s == 24, n24s)

        # 결과 칩 → 해당 카테고리 열림 + 검색 지우기
        cj = pg.evaluate("""() => { const c = document.querySelector('#sitSearchPanel .sit-chip'); return { g: c.getAttribute('data-group'), tag: c.getAttribute('data-tag') }; }""")
        pg.locator('#sitSearchPanel .sit-chip').first.click(); pg.wait_for_timeout(1000)
        s2 = pg.evaluate("""() => ({ q: document.getElementById('sitSearchInput').value, accHidden: document.getElementById('sitAccordion').hidden,
          open: [...document.querySelectorAll('.sit-item.open')].map(i => i.dataset.group),
          chipOn: document.querySelector('#sitAccordion .sit-item.open .sit-chip.on') ? document.querySelector('#sitAccordion .sit-item.open .sit-chip.on').getAttribute('data-tag') : '',
          cards: document.querySelectorAll('#sitAccordion .sit-item.open .surv-card').length, st: window.MalPopSitAcc.getState() })
        """)
        check('pw.m.search.cat_jump', s2['q'] == '' and s2['accHidden'] is False and s2['open'] == [cj['g']] and s2['chipOn'] == cj['tag'] and s2['cards'] == 12, (s2, cj))

        # 빈 결과 + × 지우기
        pg.fill('#sitSearchInput', 'zzzzqqq'); pg.wait_for_timeout(700)
        e = pg.evaluate("""() => ({ empty: document.querySelector('.sit-empty') ? document.querySelector('.sit-empty').textContent : '',
          cards: document.querySelectorAll('#sitSearchPanel .surv-card').length,
          head: document.querySelector('.sit-res-head b') ? document.querySelector('.sit-res-head b').textContent : '' })""")
        check('pw.m.search.empty_state', 'zzzzqqq' in e['empty'] and e['cards'] == 0 and 'zzzzqqq' in e['head'], e['empty'][:60])
        pg.locator('#sitSearchClear').click(); pg.wait_for_timeout(700)
        e2 = pg.evaluate("""() => ({ v: document.getElementById('sitSearchInput').value, accHidden: document.getElementById('sitAccordion').hidden,
          clearHidden: document.getElementById('sitSearchClear').hidden, rows: document.querySelectorAll('#sitAccordion .sit-item').length })""")
        check('pw.m.search.clear_btn', e2['v'] == '' and e2['accHidden'] is False and e2['clearHidden'] is True and e2['rows'] == 9, e2)

        # ⭐ 저장 → 저장됨 행 (검색 칩 점프로 이미 stay 가 열려 있으면 그대로 사용)
        if pg.evaluate("() => window.MalPopSitAcc.getState().open") != 'stay':
            pg.locator('#sitAccordion .sit-item[data-group="stay"] .sit-row').click(); pg.wait_for_timeout(800)
        pg.locator('#sitAccordion .sit-item.open .star-btn').first.click(); pg.wait_for_timeout(800)
        sv = pg.evaluate("""(sel) => ({ open: [...document.querySelectorAll('.sit-item.open')].map(i => i.dataset.group),
          cards: document.querySelectorAll('#sitAccordion .sit-item.open .surv-card').length,
          on: document.querySelectorAll('#sitAccordion .sit-item.open ' + sel).length,
          nSaved: document.querySelector('#sitAccordion .sit-item[data-group="__saved"] .sit-n').textContent,
          saved: Object.keys(window.%s.state.saved).length })""" % API, CFG['star_on'])
        check('pw.m.star.keeps_open', sv['open'] == ['stay'] and sv['cards'] == 12 and sv['on'] == 1 and sv['nSaved'] == '1' and sv['saved'] == 1, sv)
        pg.locator('#sitAccordion .sit-item[data-group="__saved"] .sit-row').click(); pg.wait_for_timeout(800)
        sv2 = pg.evaluate("""() => ({ open: [...document.querySelectorAll('.sit-item.open')].map(i => i.dataset.group),
          cards: document.querySelectorAll('#sitAccordion .sit-item.open .surv-card').length, survCat: window.%s.state.survCat })""" % API)
        check('pw.m.saved_row', sv2['open'] == ['__saved'] and sv2['cards'] == 1 and sv2['survCat'] == 'saved', sv2)

        # PRO 잠금 모달 (게스트)
        pg.locator('#sitAccordion .sit-item[data-group="stay"] .sit-row').click(); pg.wait_for_timeout(800)
        lock = pg.evaluate("""() => ({ locked: document.querySelectorAll('#sitAccordion .sit-item.open .surv-card.is-locked').length })""")
        check('pw.m.guest.locked_cards', lock['locked'] > 0, lock)
        pg.locator('#sitAccordion .sit-item.open .surv-card.is-locked .act.act-primary').first.click(); pg.wait_for_timeout(600)
        pm = pg.evaluate("() => ({ open: !document.getElementById('proModal').hidden })")
        check('pw.m.guest.pro_modal', pm['open'] is True, pm)
        pg.locator('#proCloseBtn').click(); pg.wait_for_timeout(400)

        # 🔊 재생 (SAMPLE 카드 → 오디오 또는 TTS)
        pg.locator('#sitAccordion .sit-item.open .surv-card:not(.is-locked) .act.act-primary').first.click(); pg.wait_for_timeout(1300)
        au = pg.evaluate("""() => ({ audio: (window.%s && window.%s.sampleAudioState) ? window.%s.sampleAudioState() : null,
          speaks: window.__speaks ? window.__speaks.length : 0, plays: window.__plays ? window.__plays.slice(-2) : [] })""" % (API, API, API))
        check('pw.m.card.audio_play', (au['audio'] and au['audio'].get('last')) or au['speaks'] > 0 or len(au['plays']) > 0, au)

        # 🎧 핸즈프리
        pg.locator(CFG['hf_btn']).first.click(); pg.wait_for_timeout(1000)
        if SITE == 'de':
            hf = pg.evaluate("window.MalPopDE.handsfreeState()")
            okhf = hf['active'] is True and hf['kind'] == 'survival' and hf['total'] > 0
            pg.evaluate("window.MalPopDE.stopHandsfree()"); pg.wait_for_timeout(300)
        else:
            hf = pg.evaluate("""() => ({ shown: !document.getElementById('hfBar').hidden, count: (document.getElementById('hfCount')||{}).textContent || '', now: (document.getElementById('hfZh')||{}).textContent || '' })""")
            okhf = hf['shown'] is True and bool(hf['now']) and re.search(r'/\s*\d+', hf['count']) is not None
            pg.locator('#hfClose').click(); pg.wait_for_timeout(300)
        check('pw.m.handsfree', okhf, hf)

        # 기존 기능 보존: WHY 3칩 · Commute · 문화·금기 · 통합검색 · FOUC
        pres = pg.evaluate("""() => ({ why: document.querySelectorAll('.why-chip').length, commute: !!window.MalPopCommute,
          taboos: !!document.getElementById('panel-taboos'), vibe: !!document.getElementById('panel-vibe'),
          gsearch: !!document.getElementById('gSearchBtn'), stTop: !!(document.getElementById('stTop') || document.getElementById('toTop')),
          fouc: !document.documentElement.classList.contains('mp-i18n-wait') && getComputedStyle(document.body).opacity === '1',
          klook: !!document.getElementById('%s') && document.getElementById('%s').getBoundingClientRect().height > 30,
          emg: !!document.getElementById('%s') && document.getElementById('%s').getBoundingClientRect().height > 30,
          wall: !!document.getElementById('%s') && document.getElementById('%s').getBoundingClientRect().height > 30 })""" % (
            CFG['klook'], CFG['klook'], CFG['emg'], CFG['emg'], CFG['wall'], CFG['wall']))
        result['facts']['m.preserved'] = pres
        check('pw.m.preserved.why3', pres['why'] == 3, pres['why'])
        check('pw.m.preserved.others', pres['commute'] and pres['taboos'] and pres['vibe'] and pres['gsearch'] and pres['stTop']
              and pres['fouc'] and pres['klook'] and pres['emg'] and pres['wall'], pres)

        # UI 언어 전환: ja → zh → 기본
        pg.evaluate("window.%s.setLang('ja')" % API); pg.wait_for_timeout(800)
        ja = pg.evaluate("""() => ({ names: [...document.querySelectorAll('#sitAccordion .sit-name')].map(n => n.textContent),
          subs: [...document.querySelectorAll('#sitAccordion .sit-sub')].map(n => n.textContent),
          ph: document.getElementById('sitSearchInput').placeholder, aria: document.querySelector('#panel-survival .sit-search').getAttribute('aria-label'),
          accAria: document.getElementById('sitAccordion').getAttribute('aria-label'),
          open: [...document.querySelectorAll('.sit-item.open')].map(i => i.dataset.group),
          chips: [...document.querySelectorAll('#sitAccordion .sit-item.open .sit-chip')].map(c => c.textContent.trim()),
          nsaved: document.querySelector('#sitAccordion .sit-item[data-group="__saved"] .sit-name').textContent })
        """)
        result['facts']['m.ja'] = ja
        check('pw.m.lang.ja', ja['names'][0] == CFG['first']['ja'] and '検索' in ja['ph'] and '状況' in ja['aria'] and ja['nsaved'] == '保存済み',
              (ja['names'][:2], ja['ph'], ja['aria'], ja['nsaved']))
        check('pw.m.lang.ja.keeps_open', ja['open'] == ['stay'], ja['open'])
        # ja 이름·요약·칩에 영어 단어 혼입 0 (ATM·SIM·U-Bahn·112 같은 고유 표기만 허용)
        allow = {'ATM', 'SIM', 'Bahn', 'U', 'PRO'}
        lat = re.compile(r'[A-Za-z]{2,}')
        leaks = [x for x in ja['names'] + ja['subs'] + ja['chips'] for w in lat.findall(x) if w not in allow]
        check('pw.m.lang.ja.no_latin_leak', not leaks, leaks[:6])
        pg.locator('#sitAccordion .sit-item[data-group="food"] .sit-row').click(); pg.wait_for_timeout(800)
        ja2 = pg.evaluate("""() => ({ chips: [...document.querySelectorAll('#sitAccordion .sit-item.open .sit-chip')].map(c => c.textContent.trim()),
          more: document.querySelector('#sitAccordion .sit-item.open .sit-more') ? document.querySelector('#sitAccordion .sit-item.open .sit-more').textContent : '',
          sub: document.querySelector('#sitAccordion .sit-item.open .sit-sub').textContent })""")
        check('pw.m.lang.ja.chips', any('すべて' in c for c in ja2['chips']) and 'もっと見る' in ja2['more'], (ja2['chips'][:2], ja2['more'], ja2['sub']))
        pg.screenshot(path=os.path.join(SHOTS, 'open_ja_m390.png'))
        pg.evaluate("window.%s.setLang('zh')" % API); pg.wait_for_timeout(800)
        zh = pg.evaluate("""() => ({ names: [...document.querySelectorAll('#sitAccordion .sit-name')].map(n => n.textContent),
          ph: document.getElementById('sitSearchInput').placeholder,
          chips: [...document.querySelectorAll('#sitAccordion .sit-item.open .sit-chip')].map(c => c.textContent.trim()),
          more: document.querySelector('#sitAccordion .sit-item.open .sit-more') ? document.querySelector('#sitAccordion .sit-item.open .sit-more').textContent : '',
          nsaved: document.querySelector('#sitAccordion .sit-item[data-group="__saved"] .sit-name').textContent })
        """)
        result['facts']['m.zh'] = zh
        check('pw.m.lang.zh', zh['names'][0] == CFG['first']['zh'] and '搜' in zh['ph'] and zh['nsaved'] == '已收藏'
              and any('全部' in c for c in zh['chips']) and CFG['zh_more'] in zh['more'], (zh['names'][0], zh['ph'], zh['chips'][:2], zh['more']))
        # zh 빈 결과 문구
        pg.fill('#sitSearchInput', 'zzzzqqq'); pg.wait_for_timeout(800)
        ze = pg.evaluate("() => ({ head: document.querySelector('.sit-res-head b').textContent, n: document.querySelector('.sit-res-n').textContent, empty: document.querySelector('.sit-empty').textContent })")
        check('pw.m.lang.zh.empty', '搜索结果' in ze['head'] and '分类 0 · 句子 0' in ze['n'] and '没有与' in ze['empty'] and '返回分类列表' in ze['empty'], (ze['head'], ze['n']))
        pg.evaluate("window.%s.setLang('%s')" % (API, CFG['lang'])); pg.wait_for_timeout(700)
        pg.locator('#sitSearchClear').click(); pg.wait_for_timeout(600)

        real = [e for e in errs if 'favicon' not in e and 'quiz-data.json' not in e]
        check('pw.m.console_errors.0', not real, real[:3])
        ctx.close()

        # ───────── desktop 1280×800 ─────────
        ctx = b.new_context(viewport={'width': 1280, 'height': 800}, locale=CFG['locale'])
        pg = ctx.new_page(); errs2 = []
        pg.on('console', lambda m: (errs2.append(m.text), result['console'].append(m.text)) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: (errs2.append(str(e)), result['pageerrors'].append(str(e))))
        pg.goto(base, wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_timeout(1200 if not LIVE else 2200)
        pg.evaluate("window.%s.%s('survival')" % (API, CFG['tabfn']))
        wait_survival(pg, CFG['total'])
        pg.wait_for_timeout(900)
        d = pg.evaluate("""() => ({ docH: document.documentElement.scrollHeight, items: document.querySelectorAll('#sitAccordion .sit-item').length,
          open: document.querySelectorAll('.sit-item.open').length, overflowX: document.documentElement.scrollWidth - innerWidth,
          accW: Math.round(document.getElementById('sitAccordion').getBoundingClientRect().width) })""")
        result['facts']['d.collapsed'] = d
        bd = CFG['before']['1280x800']
        result['facts']['d.before_docH'] = bd
        check('pw.d.collapsed', d['items'] == 9 and d['open'] == 0 and d['overflowX'] == 0, d)
        check('pw.d.docH.compressed', d['docH'] < bd * 0.65, '%d -> %d (-%.1f%%)' % (bd, d['docH'], 100 * (1 - d['docH'] / bd)))
        pg.evaluate("document.querySelector('#panel-survival .panel-head').scrollIntoView({block:'start'})"); pg.wait_for_timeout(400)
        pg.screenshot(path=os.path.join(SHOTS, 'collapsed_d1280.png'))
        pg.locator('#sitAccordion .sit-item[data-group="food"] .sit-row').click(); pg.wait_for_timeout(900)
        do = pg.evaluate("""() => { const it = document.querySelector('#sitAccordion .sit-item.open'); const cs = getComputedStyle(it.querySelector('.sit-cards'));
          return { cards: it.querySelectorAll('.surv-card').length, display: cs.display, cols: cs.gridTemplateColumns.split(' ').length,
            overflowX: document.documentElement.scrollWidth - innerWidth }; }""")
        result['facts']['d.open'] = do
        check('pw.d.open.two_cols', do['cards'] == 12 and do['display'] == 'grid' and do['cols'] == 2 and do['overflowX'] == 0, do)
        pg.screenshot(path=os.path.join(SHOTS, 'open_d1280.png'))
        real2 = [e for e in errs2 if 'favicon' not in e and 'quiz-data.json' not in e]
        check('pw.d.console_errors.0', not real2, real2[:3])
        ctx.close()
        b.close()


def live_version_check():
    try:
        html = urllib.request.urlopen('https://%s.malpop.com/' % SITE, timeout=30).read().decode('utf-8', 'ignore')
        check('live.index.serves_acc1', 'sit-accordion.css?v=20270102acc1' in html and 'sit-accordion.js?v=20270102acc1' in html)
        js = urllib.request.urlopen('https://%s.malpop.com/sit-accordion.js?v=20270102acc1' % SITE, timeout=30).read().decode('utf-8', 'ignore')
        local = read(os.path.join(REPO, 'sit-accordion.js'))
        import hashlib
        check('live.js.serves_module', 'window.MalPopSitAcc =' in js and 'SITE_GROUPS' in js
              and hashlib.md5(js.encode('utf-8')).hexdigest() == hashlib.md5(local.encode('utf-8')).hexdigest())
    except Exception as e:
        check('live.index.serves_acc1', False, str(e))


if __name__ == '__main__':
    static_checks()
    if LIVE:
        live_version_check()
        base = 'https://%s.malpop.com/' % SITE
    else:
        srv, base = serve_local()
    ok = False
    result['checks'] = [c for c in result['checks'] if not c['name'].startswith('pw.')]
    for attempt in range(3):
        try:
            run_playwright(base)
            ok = True
            break
        except Exception as ex:
            print('RETRY', attempt, str(ex)[:1200], flush=True)
            result['checks'] = [c for c in result['checks'] if not c['name'].startswith('pw.')]
            result['console'] = []; result['pageerrors'] = []
            time.sleep(3)
    passed = sum(1 for c in result['checks'] if c['ok'])
    total = len(result['checks'])
    result['summary'] = {'passed': passed, 'total': total, 'completed': ok}
    json.dump(result, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('SUMMARY %s %d/%d %s' % (SITE, passed, total, 'ALL PASS' if passed == total and ok else ('FAILURES' if ok else 'RUN FAILED')))
    sys.exit(0 if passed == total and ok else 1)
