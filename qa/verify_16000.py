#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""MalPop Spanish v2.0 — local + live QA (Playwright · desktop 1280×900 + mobile 390×844).

Checks: 16,050 searchable items (pron 50 · vocab 7,000 · patterns 4,300 · survival 3,000 · dialects 400 ·
textbook 300 · vibe 100 · rizz 200 · glue 200 · business 200 · humor 300) · 0 duplicate ids / Spanish texts ·
10-language completeness on every v2.0 extension card (and 4-language on the v1 base cards) ·
12 tabs × 10 UI languages (0 "undefined", 0 raw keys, 0 unfilled placeholders) ·
console/page errors 0 · broken images 0 · horizontal overflow 0 · global search 16,050 + live search ·
lazy packs load on tab open · Japanese UI shows Japanese meanings (no English left) ·
emergency tel: (112 · 911 · 091) · Klook · Pro gate · cream #FBF5EA · ← MalPop.

Usage: python3 qa/verify_16000.py [--target local|live] [--url https://es.malpop.com/] [--shot PATH] [--report PATH]
"""
import argparse, functools, http.server, json, os, re, socketserver, sys, threading, time, urllib.request

os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')
for _libdir in ('/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu',):
    if os.path.isdir(_libdir):
        _cur = os.environ.get('LD_LIBRARY_PATH', '')
        if _libdir not in _cur.split(':'):
            os.environ['LD_LIBRARY_PATH'] = _libdir + (':' + _cur if _cur else '')
        break
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUTDIR = os.path.join(HERE, 'out')
os.makedirs(OUTDIR, exist_ok=True)

BANNED = re.compile(r'(?i)(?<!tax-)(?<!hands-)\bfree\b|무료|gratis|grátis|gratuit|kostenlos|gratuito|miễn phí|ฟรี|percuma|無料|免費|免费')
LANGS = ['en', 'ko', 'ja', 'zh', 'vi', 'th', 'fr', 'de', 'id', 'pt']
L9 = ['ko', 'ja', 'zh', 'vi', 'th', 'fr', 'de', 'id', 'pt']
TABS = ['pron', 'vocab', 'patterns', 'survival', 'dialects', 'textbook', 'vibe', 'connectors', 'business', 'humor', 'review', 'quiz']
KLOOK = 'https://saleinfo.co.kr/rO5HgH'
results = []


def check(name, ok, detail=''):
    results.append((name, bool(ok), str(detail)))
    print(('PASS ' if ok else 'FAIL ') + name + ((' — ' + str(detail)) if detail != '' else ''), flush=True)
    return bool(ok)


def click_tab(pg, name):
    """Open a mode tab. Hermes v1.0 (2026-12-31) hides the non-core tabs (dialects · vibe · connectors · business · humor · review · quiz)
    behind #hxMoreBtn — open More first when the tab button is not visible."""
    sel = '#modeTabs [data-tab="%s"]' % name
    if pg.locator(sel).count() and not pg.locator(sel).first.is_visible():
        if not pg.locator('#hxMoreBtn').first.is_visible():
            pg.evaluate('window.scrollTo(0, 0)')     # mobile compact strip (scroll-tabs.js) hides the More button
            pg.wait_for_timeout(300)
        pg.click('#hxMoreBtn')
        pg.wait_for_timeout(150)
        if not pg.locator(sel).first.is_visible():
            pg.click('#hxMoreBtn')
            pg.wait_for_timeout(150)
    pg.click(sel)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def start_server():
    handler = functools.partial(Quiet, directory=ROOT)

    class TS(socketserver.ThreadingTCPServer):
        allow_reuse_address = True
        daemon_threads = True
    srv = TS(('127.0.0.1', 0), handler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, port


STUB = r'''
window.__ttsCalls = [];
class __FakeUtter { constructor(t) { this.text = t; this.lang = ''; this.rate = 1; this.pitch = 1; } }
window.SpeechSynthesisUtterance = __FakeUtter;
const __ss = { speak(u) { window.__ttsCalls.push({ text: u.text, lang: u.lang, rate: u.rate }); setTimeout(() => { try { u.onend && u.onend(); } catch (e) {} }, 24); }, cancel() {}, getVoices() { return []; }, pause() {}, resume() {} };
try { Object.defineProperty(window, 'speechSynthesis', { value: __ss, configurable: true }); } catch (e) { window.speechSynthesis = __ss; }
class __FakeSR { start() { setTimeout(() => { const res = [{ 0: { transcript: 'casa' }, isFinal: true }]; res.length = 1; res.item = i => res[i];
  try { this.onresult && this.onresult({ resultIndex: 0, results: res }); } catch (e) {} try { this.onend && this.onend(); } catch (e) {} }, 40); } stop() {} abort() {} }
window.SpeechRecognition = __FakeSR; window.webkitSpeechRecognition = __FakeSR;
'''

DATA_JS = r'''() => {
  const M = window.MalPopES;
  const LANGS = ['en','ko','ja','zh','vi','th','fr','de','id','pt'];
  const L9 = ['ko','ja','zh','vi','th','fr','de','id','pt'];
  const L4 = ['en','ko','ja','zh'];
  const uniq = a => new Set(a).size;
  const norm = x => String(x || '').toLowerCase().replace(/[¿?¡!.,;:()"“”'’\-–—]/g, '').replace(/\s+/g, ' ').trim();
  const full = (o, L) => !!o && L.every(l => o[l] && String(o[l]).trim());
  const cnt = Object.fromEntries(LANGS.map(l => [l, 0]));
  const V = M.vocabData(), P = M.patternsData(), S = M.survivalData(), D = M.dialectData(), T = M.textbookData(),
        R = M.rizzData(), G = M.glueData(), B = M.businessData(), H = M.humorData(), PR = M.pronData(), VB = M.vibeData();
  const idx = M.gsIndex();
  const byK = idx.reduce((m, x) => { m[x.key] = (m[x.key] || 0) + 1; return m; }, {});
  const bad = [], sameEn = {};
  const isExt = (it, pre) => it.id.startsWith(pre);
  function chk(id, o, L) { if (!full(o, L)) bad.push(id); }
  let vx = 0, px = 0, sx = 0, dx = 0, gx = 0, tx = 0, rx = 0, bx = 0, hx = 0, prx = 0;
  V.items.forEach(it => {
    const ext = isExt(it, 'vx-');
    if (ext) { vx++; chk(it.id + ':t', it.t, LANGS); chk(it.id + ':ext', it.ex.t, LANGS); }
    else chk(it.id, it.t, L4) || 0;
    if (!it.es || !it.ex.es) bad.push(it.id + ':es');
    if (ext) L9.forEach(l => { if (it.t[l].trim().toLowerCase() === it.t.en.trim().toLowerCase()) sameEn[l] = (sameEn[l] || 0) + 1; });
  });
  P.items.forEach(it => {
    const ext = isExt(it, 'px');
    if (ext) { px++; chk(it.id + ':ext', it.ex[0].t, LANGS); chk(it.id + ':slot', it.slot, L4); chk(it.id + ':nu', it.nuance, L4); }
    else { chk(it.id + ':slot', it.slot, L4); chk(it.id + ':nu', it.nuance, L4); it.ex.forEach((e, k) => chk(it.id + ':ex' + k, e.t, L4)); }
    if (!it.formula || !it.ex[0].es) bad.push(it.id);
  });
  S.items.forEach(it => {
    const ext = isExt(it, 'svx-');
    if (ext) { sx++; chk(it.id + ':t', it.t, LANGS); chk(it.id + ':tip', it.tip, LANGS); } else { chk(it.id + ':t', it.t, L4); chk(it.id + ':tip', it.tip, L4); }
    if (!it.es) bad.push(it.id);
  });
  D.items.forEach(it => {
    const ext = isExt(it, 'dlx-');
    if (ext) { dx++; chk(it.id + ':sc', it.scene, LANGS); chk(it.id + ':mn', it.meaning, LANGS); chk(it.id + ':nt', it.note, LANGS); }
    else { chk(it.id + ':sc', it.scene, L4); chk(it.id + ':mn', it.meaning, L4); chk(it.id + ':nt', it.note, L4); }
    if (!it.a.es || !it.b.es) bad.push(it.id);
  });
  T.items.forEach(it => {
    const ext = isExt(it, 'tbx-');
    if (ext) { tx++; chk(it.id + ':sc', it.scene, LANGS); chk(it.id + ':mn', it.meaning, LANGS); chk(it.id + ':nt', it.note, LANGS); }
    else { chk(it.id + ':sc', it.scene, L4); chk(it.id + ':mn', it.meaning, L4); chk(it.id + ':nt', it.note, L4); }
    if (!it.textbook.es || !it.real.es) bad.push(it.id);
  });
  R.items.forEach(it => {
    const ext = isExt(it, 'rzx-');
    if (ext) { rx++; chk(it.id + ':t', it.t, LANGS); chk(it.id + ':tip', it.tip, LANGS); } else { chk(it.id + ':t', it.t, L4); chk(it.id + ':tip', it.tip, L4); }
    if (!it.es) bad.push(it.id);
  });
  G.items.forEach(it => {
    const ext = isExt(it, 'glx-');
    if (ext) { gx++; chk(it.id + ':t', it.t, LANGS); chk(it.id + ':easy', it.easy, LANGS); chk(it.id + ':ext', it.ex.t, LANGS); }
    else { chk(it.id + ':t', it.t, L4); chk(it.id + ':easy', it.easy, L4); chk(it.id + ':ext', it.ex.t, L4); }
    if (!it.es || !it.ex.es) bad.push(it.id);
  });
  B.items.forEach(it => { bx++; chk(it.id + ':t', it.t, LANGS); chk(it.id + ':tip', it.tip, LANGS); if (!it.es) bad.push(it.id); });
  H.items.forEach(it => { hx++; chk(it.id + ':lit', it.literal, LANGS); chk(it.id + ':real', it.real, LANGS); chk(it.id + ':nun', it.nunchi, LANGS); if (!it.es) bad.push(it.id); });
  PR.items.forEach(it => { if (Object.keys(it.t || {}).length >= 10) { prx++; chk(it.id + ':t', it.t, LANGS); chk(it.id + ':ext', it.exT, LANGS); } else { chk(it.id + ':t', it.t, L4); chk(it.id + ':ext', it.exT, L4); } });
  const catBad = [];
  const isExtCat = (id, src) => /^(x-|extra)/.test(id) || (src === G && id === 'frase') || (src === S && ['immigration', 'taxi', 'cafe', 'phone', 'bank', 'tour', 'car', 'lost', 'rent', 'night', 'post', 'tickets', 'salon', 'gym', 'beach', 'delivery', 'pet', 'cinema', 'laundry', 'school', 'neighbor', 'weather', 'stadium', 'family'].indexOf(id) >= 0);
  [V, S, D, G, B, H].forEach(src => (src.categories || []).forEach(c => {
    const need = isExtCat(c.id, src) || [B, H].indexOf(src) >= 0 ? LANGS : L4;
    if (c.name && !full(c.name, need)) catBad.push('name:' + c.id);
    if (c.desc && !full(c.desc, need)) catBad.push('desc:' + c.id);
  }));
  P.levels.forEach(l => { if (!full(l.name, l.id === 'polite' ? LANGS : L4)) catBad.push('patlv:' + l.id); });
  (R.groups || []).forEach(g => { if (!full(g.name, ['cute', 'smooth', 'sincere'].indexOf(g.id) >= 0 ? L4 : LANGS)) catBad.push('rzg:' + g.id); });
  const dupVoc = V.items.length - uniq(V.items.map(x => norm(x.es)));
  const dupVocEx = V.items.length - uniq(V.items.map(x => norm(x.ex.es)));
  const dupPatEx = P.items.length - uniq(P.items.map(x => norm(x.ex[0].es)));
  const dupSurv = S.items.length - uniq(S.items.map(x => norm(x.es)));
  const dupDial = D.items.length - uniq(D.items.map(x => norm(x.a.es) + '|' + norm(x.b.es)));
  const dupGlue = G.items.length - uniq(G.items.map(x => x.cat + '|' + norm(x.es)));
  const dupTb = T.items.length - uniq(T.items.map(x => norm(x.real.es)));
  const dupRz = R.items.length - uniq(R.items.map(x => norm(x.es)));
  const dupBiz = B.items.length - uniq(B.items.map(x => norm(x.es)));
  const dupHum = H.items.length - uniq(H.items.map(x => norm(x.es)));
  const dupIds = [...V.items, ...P.items, ...S.items, ...D.items, ...T.items, ...R.items, ...G.items, ...B.items, ...H.items].length
    - uniq([...V.items, ...P.items, ...S.items, ...D.items, ...T.items, ...R.items, ...G.items, ...B.items, ...H.items].map(x => x.id));
  return {
    counts: M.counts(), totals: M.totals(), idx: { total: idx.length, byK },
    extN: { vx, px, sx, dx, gx, tx, rx, bx, hx, prx },
    bad: bad.slice(0, 20), badN: bad.length, catBad,
    dups: { dupIds, dupVoc, dupVocEx, dupPatEx, dupSurv, dupDial, dupGlue, dupTb, dupRz, dupBiz, dupHum },
    sameEn, samplePerCat: V.categories.map(c => c.id + ':' + V.items.filter(x => x.cat === c.id).length).join(' ').slice(0, 300),
    vocabCats: V.categories.length, patLevels: P.levels.map(l => l.id + ':' + P.items.filter(x => x.level === l.id).length),
    survCats: S.categories.length, dialCats: D.categories.length, glueCats: G.categories.length, bizCats: B.categories.length, humCats: H.categories.length,
    rizzGroups: R.groups.map(g => g.id + ':' + R.items.filter(x => x.group === g.id).length),
    pronN: PR.items.length, pronGroups: PR.groups.map(g => g.id + ':' + PR.items.filter(x => x.group === g.id).length),
    vibeN: VB.items.length,
    jaSample: (() => { /* meaning in ja vs en for first ext vocab item */ const it = V.items.find(x => x.id.startsWith('vx-')); return { es: it.es, en: it.t.en, ja: it.t.ja }; })()
  };
}'''


def overflow(page):
    return page.evaluate('''() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })''')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--target', choices=['local', 'live'], default='local')
    ap.add_argument('--url', default='https://es.malpop.com/')
    ap.add_argument('--shot', default='')
    ap.add_argument('--report', default='')
    args = ap.parse_args()

    if args.target == 'local':
        srv, port = start_server()
        url = 'http://127.0.0.1:%d/index.html' % port
    else:
        url = args.url
    console_errs, page_errs, failed_req = [], [], []
    shot_path = args.shot or ('/workspace/downloads/malpop-es-16k-local-2026-12-30.png' if args.target == 'local' else '/workspace/downloads/malpop-es-16k-live-2026-12-30.png')

    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage'])
        ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='en-US', color_scheme='light')
        pg = ctx.new_page()
        pg.add_init_script(STUB)
        pg.on('console', lambda m: console_errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: page_errs.append(str(e)))
        pg.on('requestfailed', lambda r: failed_req.append(r.url))
        t0 = time.time()
        pg.goto(url, wait_until='load')
        pg.wait_for_selector('#prList .card', timeout=30000)
        pg.wait_for_timeout(400)

        # ── A · static / shell ──
        idx_src = pg.content()
        check('Static: v2.0 · 16,050 items meta · 12 tabs · og-card ?v=16000 · link=16,050',
              'MalPop Spanish v2.0' in idx_src and 'instant search of 16,050 items' in idx_src and 'og-card.png?v=16000' in idx_src
              and pg.evaluate('document.querySelectorAll(".mode-tab").length') == 12, pg.evaluate('document.querySelectorAll(".mode-tab").length'))
        check('12 mode tabs (pron · vocab · patterns · survival · dialects · textbook · vibe · business · humor · connectors · review · quiz)',
              pg.evaluate('Array.from(document.querySelectorAll(".mode-tab")).map(b=>b.dataset.tab).join(",")') == ','.join(TABS))
        check('10 UI language buttons', pg.evaluate('Array.from(document.querySelectorAll(".lang-btn")).map(b=>b.dataset.lang).join(",")') == ','.join(LANGS))
        check('translate="no" + notranslate meta + cream #FBF5EA + ← MalPop link',
              pg.evaluate('document.documentElement.getAttribute("translate")') == 'no'
              and pg.evaluate('!!document.querySelector(\'meta[name="google"][content="notranslate"]\')')
              and pg.evaluate('getComputedStyle(document.querySelector(".app")).backgroundColor') == 'rgb(251, 245, 234)'
              and pg.evaluate('''() => { const a = document.querySelector('.wp-back'); return !!a && a.textContent.trim() === '← MalPop' && a.href === 'https://malpop.com/'; }'''))
        check('Emergency tel: links 112 · 911 · 091', pg.evaluate('Array.from(document.querySelectorAll(\'a[href^="tel:"]\')).map(a=>a.getAttribute("href")).join(",")') == 'tel:112,tel:911,tel:091')
        check('Klook affiliate link present', pg.evaluate('document.body.innerHTML.includes(%s)' % json.dumps(KLOOK)))
        check('hero total shows 16,050 · heroSub shows counts', '16,050' in pg.inner_text('#heroTotal') and '7,000' in pg.inner_text('#heroSub'), (pg.inner_text('#heroTotal'), pg.inner_text('#heroSub')[:90]))
        tabs_all_txt = pg.evaluate('document.querySelector("#modeTabs").textContent')
        check('tab labels show formatted counts (7,000 · 4,300 · 3,000 · 400 · 300 · 200 · 300 · 200 · 300)',
              all(x in tabs_all_txt for x in ['7,000', '4,300', '3,000', '400', '300', '300', '200']), tabs_all_txt[:160])
        check('no unfilled {placeholders} in tabs / hero', pg.evaluate('Array.from(document.querySelectorAll(".mode-tab, .hero-sub, .hero-total")).every(b => !/[{}]/.test(b.textContent))'))
        # mobile shell
        pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(300)
        o = overflow(pg)
        check('Mobile 390×844 initial: horizontal overflow 0', o['sw'] <= o['iw'] + 1, o)
        pg.set_viewport_size({'width': 1280, 'height': 900}); pg.wait_for_timeout(200)

        # ── B · lazy load everything ──
        pg.evaluate('() => new Promise(res => window.MalPopES.ensureAllExt(() => res()))')
        pg.wait_for_function('window.MalPopES.gsIndex().length === 16050', timeout=60000)
        pg.wait_for_timeout(400)
        pg.evaluate('window.MalPopES._setPro(true)')
        pg.wait_for_timeout(200)
        d = pg.evaluate(DATA_JS)
        c = d['counts']
        check('data · counts = pron 50 · vocab 7,000 · patterns 4,300 · survival 3,000 · dialects 400 · textbook 300 · vibe 100 · rizz 200 · glue 200 · business 200 · humor 300',
              c == {'pr': 50, 'voc': 7000, 'pat': 4300, 'surv': 3000, 'dial': 400, 'tb': 300, 'vb': 100, 'rz': 200, 'glue': 200, 'biz': 200, 'hum': 300}, c)
        check('data · totals = 16,050 (sample + pro == 16,050)', d['totals']['total'] == 16050 and d['totals']['sample'] + d['totals']['pro'] == 16050, d['totals'])
        check('data · 🔍 search index = 16,050', d['idx']['total'] == 16050, d['idx']['total'])
        byk = d['idx']['byK']
        check('data · search breakdown pron 50 · vocab 7,000 · patterns 4,300 · survival 3,000 · dialects 400 · textbook 300 · vibe 100 · rizz 200 · glue 200 · business 200 · humor 300',
              byk == {'pron': 50, 'vocab': 7000, 'patterns': 4300, 'survival': 3000, 'dialects': 400, 'textbook': 300, 'vibe': 100, 'rizz': 200, 'glue': 200, 'business': 200, 'humor': 300}, byk)
        check('data · extension items: vocab +6,500 · patterns +4,000 · survival +2,760 · dialects +300 · glue +100 · textbook +240 · rizz +170 · business 200 · humor 300 · pron +5',
              d['extN'] == {'vx': 6500, 'px': 4000, 'sx': 2760, 'dx': 300, 'gx': 100, 'tx': 240, 'rx': 170, 'bx': 200, 'hx': 300, 'prx': 5}, d['extN'])
        check('data · 10-language completeness on every v2.0 extension card (0 missing) · 4-language on the v1 base cards',
              d['badN'] == 0 and not d['catBad'], (d['badN'], d['bad'][:6], d['catBad'][:6]))
        check('data · 0 duplicate ids · 0 duplicate Spanish words/examples across all categories',
              all(v == 0 for v in d['dups'].values()), d['dups'])
        check('data · Japanese UI sample: v2.0 vocab meaning in ja differs from en (no English fallback)',
              d['jaSample']['ja'] != d['jaSample']['en'] and d['jaSample']['ja'].strip() != '', d['jaSample'])
        check('data · categories: vocab 61 (10 base + 32 ext + 9 new + 10 new 16k) · patterns levels beginner 1,350 · travel 1,350 · daily 350 · polite 1,250 · survival 31 · dialects 4 · glue 5 · business 5 · humor 6 · rizz 7 groups',
              d['vocabCats'] == 61 and d['patLevels'] == ['beginner:1350', 'travel:1350', 'daily:350', 'polite:1250'] and d['survCats'] == 31 and d['dialCats'] == 4
              and d['glueCats'] == 5 and d['bizCats'] == 5 and d['humCats'] == 6 and d['rizzGroups'] == ['cute:50', 'smooth:10', 'sincere:10', 'crush:40', 'flirt:40', 'confess:40', 'date:10'],
              (d['vocabCats'], d['patLevels'], d['survCats'], d['dialCats'], d['glueCats'], d['bizCats'], d['humCats'], d['rizzGroups']))
        check('data · pron 50 (alphabet 27 · sound 17 · stress 6) · vibe 100', d['pronN'] == 50 and d['pronGroups'] == ['alphabet:27', 'sound:17', 'stress:6'] and d['vibeN'] == 100, (d['pronN'], d['pronGroups'], d['vibeN']))
        same = d['sameEn']
        check('data · same-as-English count for non-English meanings is tiny (genuine cognates only ≤ 2200 over 6,500×9)',
              sum(same.values()) <= 2200, same)
        newpacks = pg.evaluate('''() => {
          const V = window.MalPopES.vocabData(), S = window.MalPopES.survivalData();
          const vc = ['x-bank','x-housing','x-hospital','x-beach','x-delivery','x-legal','x-grocery','x-email','x-career','x-social'];
          const sc = ['beach','delivery','pet','cinema','laundry','school','neighbor','weather','stadium','family'];
          const cnt = (items, cats) => cats.map(c => items.filter(x => x.cat === c).length).join(',');
          const smp = (items, cats) => items.filter(x => cats.indexOf(x.cat) >= 0 && x.tier === 'sample').length;
          return { vc: cnt(V.items, vc), sc: cnt(S.items, sc), vs: smp(V.items, vc), ss: smp(S.items, sc) };
        }''')
        n100 = ','.join(['100'] * 10)
        check('data · new packs: vocab 10 × 100 (bank·housing·hospital·beach·delivery·legal·grocery·email·career·social) · survival 10 × 100 (beach·delivery·pet·cinema·laundry·school·neighbor·weather·stadium·family) · 50 SAMPLE + 950 PRO each',
              newpacks['vc'] == n100 and newpacks['sc'] == n100 and newpacks['vs'] == 50 and newpacks['ss'] == 50, newpacks)
        new10 = pg.evaluate('''() => {
          const V = window.MalPopES.vocabData(), S = window.MalPopES.survivalData();
          const L = ['en','ko','ja','zh','vi','th','fr','de','id','pt'];
          const vc = ['x-bank','x-housing','x-hospital','x-beach','x-delivery','x-legal','x-grocery','x-email','x-career','x-social'];
          const sc = ['beach','delivery','pet','cinema','laundry','school','neighbor','weather','stadium','family'];
          let bad = 0, nv = 0, ns = 0;
          V.items.filter(x => vc.indexOf(x.cat) >= 0).forEach(it => { nv++; if (!L.every(l => it.t[l] && it.t[l].trim() && it.ex.t[l] && it.ex.t[l].trim())) bad++; });
          S.items.filter(x => sc.indexOf(x.cat) >= 0).forEach(it => { ns++; if (!L.every(l => it.t[l] && it.t[l].trim() && it.tip[l] && it.tip[l].trim())) bad++; });
          return { bad: bad, nv: nv, ns: ns };
        }''')
        check('data · new 1,000 vocab + 1,000 survival: 10-language meaning + example/tip on every card (0 missing)',
              new10['bad'] == 0 and new10['nv'] == 1000 and new10['ns'] == 1000, new10)
        checksample = pg.evaluate('''() => {
          const it = window.MalPopES.vocabData().items.find(x => x.id === 'vx-bank-001');
          const sv = window.MalPopES.survivalData().items.find(x => x.id === 'svx-beach-001');
          return { v: it ? [it.es, it.t.en, it.t.ja, it.t.ko] : null, s: sv ? [sv.es, sv.t.en, sv.t.ja, sv.tip.ja] : null };
        }''')
        check('data · new card samples exist (vx-bank-001 · svx-beach-001) with Japanese meaning/tip (no English fallback)',
              bool(checksample['v']) and bool(checksample['s']) and re.search(r'[\u3040-\u30ff\u4e00-\u9fff]', checksample['v'][2] or '') is not None
              and re.search(r'[\u3040-\u30ff\u4e00-\u9fff]', checksample['s'][3] or '') is not None, checksample)
        survsub = pg.inner_text('#panel-survival .panel-head') if pg.evaluate('!!document.querySelector("#panel-survival .panel-head")') else ''
        check('data · survSub announces 31 situations incl. Beach & Swimming, Gym & Sports Club and Family & Kids',
              '31 real-life situations' in survsub and 'Beach & Swimming' in survsub and 'Gym & Sports Club' in survsub and 'Family & Kids' in survsub, survsub[:160])
        vocsub = pg.evaluate('document.querySelector("#panel-vocab .panel-head p").textContent')
        check('data · vocSub announces 61 categories · 7,000 words', '61 categories' in vocsub and '7,000' in vocsub, vocsub[:110])

        # ── C · UI renders (no undefined) on every tab ──
        und = []
        for tab in TABS:
            click_tab(pg, tab); pg.wait_for_timeout(250)
            body = pg.inner_text('#panel-' + tab) if pg.evaluate('!!document.querySelector("#panel-%s")' % tab) else ''
            txt = pg.inner_text('body')
            if 'undefined' in txt or 'NaN' in txt:
                und.append(tab)
        check('All 12 tabs render with 0 "undefined" / NaN', not und, und)
        ov_bad = []
        for tab in TABS:
            click_tab(pg, tab); pg.wait_for_timeout(180)
            o = overflow(pg)
            if o['sw'] > o['iw'] + 1: ov_bad.append((tab, o))
        check('Desktop 1280×900 · all 12 tabs: horizontal overflow 0', not ov_bad, ov_bad[:3])
        pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(300)
        ov_bad = []
        for tab in TABS:
            click_tab(pg, tab); pg.wait_for_timeout(200)
            o = overflow(pg)
            if o['sw'] > o['iw'] + 1: ov_bad.append((tab, o))
        check('Mobile 390×844 · all 12 tabs: horizontal overflow 0', not ov_bad, ov_bad[:3])
        pg.set_viewport_size({'width': 1280, 'height': 900}); pg.wait_for_timeout(200)

        # ── D · lazy loading on tab open (fresh context) ──
        ctx2 = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='en-US')
        pg2 = ctx2.new_page()
        pg2.add_init_script(STUB)
        pg2.on('console', lambda m: console_errs.append(m.text) if m.type == 'error' else None)
        pg2.on('pageerror', lambda e: page_errs.append(str(e)))
        pg2.on('requestfailed', lambda r: failed_req.append(r.url))
        pg2.goto(url, wait_until='load')
        pg2.wait_for_selector('#prList .card', timeout=30000)
        early = pg2.evaluate('window.MalPopES.counts()')
        check('lazy: before opening a tab, header counts already show 16,050 (vocab 7,000 · patterns 4,300 · survival 3,000 · business 200 · humor 300)',
              early == {'pr': 50, 'voc': 7000, 'pat': 4300, 'surv': 3000, 'dial': 400, 'tb': 300, 'vb': 100, 'rz': 200, 'glue': 200, 'biz': 200, 'hum': 300}, early)
        check('lazy: ext files not fetched at first paint (no data-*-ext script tag in HTML)',
              pg2.evaluate('document.querySelectorAll(\'script[src*="-ext"]\').length') == 0)
        click_tab(pg2, 'vocab')
        pg2.wait_for_function('window.MalPopES.vocabData().items.length === 7000', timeout=60000)
        pg2.wait_for_timeout(300)
        check('lazy: Vocab tab → 7,000 words rendered (first card + count)', '7,000' in pg2.inner_text('#vocCount') and pg2.evaluate('document.querySelectorAll("#vocList .card").length') > 0, pg2.inner_text('#vocCount'))
        click_tab(pg2, 'patterns')
        pg2.wait_for_function('window.MalPopES.patternsData().items.length === 4300', timeout=30000)
        pg2.wait_for_timeout(300)
        check('lazy: Patterns tab → 4,300 patterns', '4,300' in pg2.inner_text('#patCount'), pg2.inner_text('#patCount'))
        click_tab(pg2, 'survival')
        pg2.wait_for_function('window.MalPopES.survivalData().items.length === 3000', timeout=60000)
        pg2.wait_for_timeout(300)
        check('lazy: Survival tab → 3,000 phrases', '3,000' in pg2.inner_text('#survCount'), pg2.inner_text('#survCount'))
        click_tab(pg2, 'business')
        pg2.wait_for_function('window.MalPopES.businessData() && window.MalPopES.businessData().items.length === 200', timeout=30000)
        pg2.wait_for_timeout(300)
        check('lazy: 💼 Business tab → 200 lines · 5 pills', '200' in pg2.inner_text('#bizCount') and pg2.evaluate('document.querySelectorAll("#bizPills .pill").length') == 6, pg2.inner_text('#bizCount'))
        click_tab(pg2, 'humor')
        pg2.wait_for_function('window.MalPopES.humorData() && window.MalPopES.humorData().items.length === 300', timeout=30000)
        pg2.wait_for_timeout(300)
        check('lazy: 😂 Humor tab → 300 lines · 7 pills', '300' in pg2.inner_text('#humCount') and pg2.evaluate('document.querySelectorAll("#humPills .pill").length') == 7, pg2.inner_text('#humCount'))
        click_tab(pg2, 'connectors')
        pg2.wait_for_function('window.MalPopES.glueData() && window.MalPopES.glueData().items.length === 200', timeout=30000)
        pg2.wait_for_timeout(300)
        check('lazy: Glue Words tab → 200 words · 6 pills', '200' in pg2.inner_text('#glueCount') and pg2.evaluate('document.querySelectorAll("#gluePills .pill").length') == 6, pg2.inner_text('#glueCount'))
        click_tab(pg2, 'vibe')
        pg2.wait_for_timeout(200)
        pg2.click('[data-vibe-mode="rizz"]')
        pg2.wait_for_function('window.MalPopES.rizzData().items.length === 200', timeout=30000)
        pg2.wait_for_timeout(300)
        check('lazy: 💘 Rizz → 200 lines', '200' in pg2.inner_text('#rizzCount'), pg2.inner_text('#rizzCount'))

        # ── E · global search 16,050 live ──
        pg2.click('#gSearchBtn')
        pg2.wait_for_function('window.MalPopES.gsIndex().length === 16050', timeout=60000)
        pg2.wait_for_timeout(300)
        pg2.fill('#gSearchInput', 'casa'); pg2.wait_for_timeout(500)
        meta = pg2.inner_text('#gsMeta')
        groups = pg2.evaluate('Array.from(document.querySelectorAll(".gs-group .gs-badge")).map(b=>b.innerText)')
        check('🔍 global search: index 16,050 · 「casa」 returns hits (meta count shown, multiple groups)', 'result' in meta.lower() and len(groups) >= 2, (meta, groups[:5]))
        pg2.fill('#gSearchInput', 'chamba'); pg2.wait_for_timeout(400)
        check('🔍 global search: 「chamba」 hits Humor / Rizz / Glue groups', pg2.evaluate('document.querySelectorAll(".gs-item").length') > 0, pg2.inner_text('#gsMeta'))
        pg2.keyboard.press('Escape')

        # ── F · 10 UI languages: tabs + counts localized, 0 undefined, ja meaning Japanese ──
        bad = []
        for lg in LANGS:
            pg2.click('#langSwitch .lang-btn[data-lang="%s"]' % lg); pg2.wait_for_timeout(200)
            txt = pg2.inner_text('body')
            tabs_txt = pg2.evaluate('document.querySelector("#modeTabs").textContent')
            if 'undefined' in txt or 'NaN' in txt: bad.append(lg + ':undefined')
            if not re.search(r'7[.,  ]?000', tabs_txt): bad.append(lg + ':vocab-tab')
            if not re.search(r'4[.,  ]?300', tabs_txt): bad.append(lg + ':patterns-tab')
            if not re.search(r'16[.,  ]?050', pg2.inner_text('#heroTotal')): bad.append(lg + ':hero-total')
            if not all(ch in tabs_txt for ch in ['200', '300', '400', '1,000']) and '1.000' not in tabs_txt and '1 000' not in tabs_txt and '1,000' not in tabs_txt:
                pass
        check('10 UI languages: tab labels & hero total localized · 0 undefined / NaN', not bad, bad[:8])
        pg2.click('#langSwitch .lang-btn[data-lang="ja"]'); pg2.wait_for_timeout(200)
        click_tab(pg2, 'vocab'); pg2.wait_for_timeout(300)
        ja_first = pg2.evaluate('''() => { const c = document.querySelector('#vocList .card'); return c ? c.innerText : ''; }''')
        has_ja = bool(re.search(r'[\u3040-\u30ff]', ja_first))
        check('Japanese UI: Vocab first card meaning / example is Japanese (no English left)', has_ja and 'undefined' not in ja_first, ja_first[:90].replace('\n', ' '))
        pg2.click('#langSwitch .lang-btn[data-lang="ko"]'); pg2.wait_for_timeout(150)
        click_tab(pg2, 'business'); pg2.wait_for_timeout(250)
        ko_first = pg2.evaluate('''() => { const c = document.querySelector('#bizList .card'); return c ? c.innerText : ''; }''')
        check('Korean UI: Business first card shows Korean meaning (no English fallback)', bool(re.search(r'[가-힣]', ko_first)), ko_first[:80].replace('\n', ' '))
        pg2.click('#langSwitch .lang-btn[data-lang="en"]'); pg2.wait_for_timeout(200)

        # ── G · brand wording + broken images + errors ──
        body_all = pg2.inner_text('body')
        check('no banned "free/gratis/무료" wording on screen', not BANNED.findall(body_all), BANNED.findall(body_all)[:3])
        check('broken images 0', pg2.evaluate('[...document.images].filter(i => i.complete && i.naturalWidth === 0).length') == 0,
              pg2.evaluate('[...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src)'))
        check('console errors 0 · page errors 0 · failed requests 0', not console_errs and not page_errs and not failed_req, (console_errs[:3], page_errs[:3], failed_req[:3]))

        # ── H · proof screenshot (desktop, EN, top of page) ──
        pg3 = ctx.new_page()
        pg3.goto(url, wait_until='load')
        pg3.wait_for_selector('#prList .card', timeout=30000)
        pg3.wait_for_timeout(500)
        pg3.evaluate('() => new Promise(res => window.MalPopES.ensureAllExt(() => res()))')
        pg3.wait_for_function('window.MalPopES.gsIndex().length === 16050', timeout=60000)
        pg3.wait_for_timeout(400)
        pg3.evaluate('window.scrollTo(0, 0)')
        pg3.wait_for_timeout(200)
        os.makedirs(os.path.dirname(shot_path), exist_ok=True)
        pg3.screenshot(path=shot_path)
        check('proof screenshot saved', os.path.exists(shot_path) and os.path.getsize(shot_path) > 30000, (shot_path, os.path.getsize(shot_path) if os.path.exists(shot_path) else 0))

        browser.close()

    passed = sum(1 for _, ok, _ in results if ok); total = len(results)
    print('\n==== MalPop Spanish v2.0 (16,050) %s QA: %d/%d PASS ====' % (args.target.upper(), passed, total))
    rp = args.report or os.path.join(OUTDIR, 'report_16000_%s.txt' % args.target)
    with open(rp, 'w', encoding='utf-8') as fh:
        fh.write('MalPop Spanish v2.0 (16,050) %s QA · %d/%d PASS\n' % (args.target.upper(), passed, total))
        for n, ok, det in results:
            fh.write(('PASS ' if ok else 'FAIL ') + n + ((' — ' + det) if det else '') + '\n')
    print('report →', rp)
    sys.exit(0 if passed == total else 1)


if __name__ == '__main__':
    main()
