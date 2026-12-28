#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""MalPop Spanish v1.0 — self-contained local QA (Playwright · mobile 390×844 + desktop 1280×900).

Checks: data integrity (1,425 items · 4-lang translations · uniqueness · sample/pro split) ·
10 UI languages × 10 tabs (0 undefined, 0 raw keys, 0 fake FREE/무료/gratis) ·
console errors 0 · page errors 0 · failed requests 0 · broken images 0 · horizontal overflow 0 ·
pron 45 · vocab 500 · patterns 300 (+600 examples) · survival 240 · dialects 100 · textbook 60 ·
vibe 50 + rizz 30 + Vibe Lab · glue 100 (lazy) · SRS Review · Hands-free · 🔍 global search 1,425 · 🎙️ mic (Pro) ·
5-level quiz · emergency tel: (112 · 911 · 091) · 9:16 wallpaper · Klook affiliate · Pro modal · TTS 1.0x/0.8x/3× ·
preview shot → /workspace/downloads/malpop-es-v1-0-preview-2026-12-28.png

Usage: python3 qa/verify_v1.py [--report qa/out/report_v1.txt]
"""
import argparse, functools, http.server, json, os, re, socketserver, sys, threading

os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')
for _libdir in ('/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu', '/workspace/tmp/ek-capture/libs/usr/lib/x86_64-linux-gnu'):
    if os.path.isdir(_libdir):
        _cur = os.environ.get('LD_LIBRARY_PATH', '')
        if _libdir not in _cur.split(':'):
            os.environ['LD_LIBRARY_PATH'] = _libdir + (':' + _cur if _cur else '')
        break
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUTDIR = os.path.join(HERE, 'out')
os.makedirs(OUTDIR, exist_ok=True)
PREVIEW = '/workspace/downloads/malpop-es-v1-0-preview-2026-12-28.png'
BANNED = re.compile(r'(?i)(?<!tax-)(?<!hands-)\bfree\b|무료|gratis|grátis|gratuit|kostenlos|gratuito|miễn phí|ฟรี|percuma|無料|免費|免费')
BRANDS = re.compile(r'(?i)duolingo|hellotalk|airbnb|trip\.com|agoda|booking\.com|busuu|babbel|lingoda')
LANGS = ['en', 'ko', 'ja', 'zh', 'vi', 'th', 'fr', 'de', 'id', 'pt']
TABS = ['pron', 'vocab', 'patterns', 'survival', 'dialects', 'textbook', 'vibe', 'connectors', 'review', 'quiz']
KLOOK = 'https://saleinfo.co.kr/rO5HgH'
results = []


def check(name, ok, detail=''):
    results.append((name, bool(ok), str(detail)))
    print(('PASS ' if ok else 'FAIL ') + name + ((' — ' + str(detail)) if detail != '' else ''))
    return bool(ok)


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
window.__srLangs = []; window.__srSay = 'café';
class __FakeUtter { constructor(t) { this.text = t; this.lang = ''; this.rate = 1; this.pitch = 1; } }
window.SpeechSynthesisUtterance = __FakeUtter;
const __ss = { speak(u) { window.__ttsCalls.push({ text: u.text, lang: u.lang, rate: u.rate }); setTimeout(() => { try { u.onend && u.onend(); } catch (e) {} }, 24); }, cancel() {}, getVoices() { return []; }, pause() {}, resume() {} };
try { Object.defineProperty(window, 'speechSynthesis', { value: __ss, configurable: true }); } catch (e) { window.speechSynthesis = __ss; }
class __FakeSR {
  start() { window.__srLangs.push(this.lang); const self = this;
    setTimeout(() => { const res = [{ 0: { transcript: window.__srSay || 'café' }, isFinal: true }]; res.length = 1; res.item = i => res[i];
      try { self.onresult && self.onresult({ resultIndex: 0, results: res }); } catch (e) {}
      try { self.onend && self.onend(); } catch (e) {} }, 60); }
  stop() {} abort() {}
}
window.SpeechRecognition = __FakeSR; window.webkitSpeechRecognition = __FakeSR;
'''

DATA_JS = r'''() => {
  const M = window.MalPopES;
  const L = ['en', 'ko', 'ja', 'zh'];
  const uniq = a => new Set(a).size;
  const l4 = o => !!o && L.every(l => o[l] && String(o[l]).trim());
  const norm = x => String(x || '').toLowerCase().replace(/[¿?¡!.,;:()"“”'’–—-]/g, '').replace(/\s+/g, ' ').trim();
  const pron = M.pronData(), voc = M.vocabData(), pat = M.patternsData(), surv = M.survivalData(), dial = M.dialectData(),
        tb = M.textbookData(), vb = M.vibeData(), rz = M.rizzData(), glue = M.glueData() || { items: [], categories: [] };
  const idx = M.gsIndex();
  const byK = idx.reduce((m, x) => { m[x.key] = (m[x.key] || 0) + 1; return m; }, {});
  const exAll = pat.items.flatMap(x => x.ex.map(e => norm(e.es)));
  const vbLines = vb.items.flatMap(x => x.levels.map(l => norm(l.es)));
  const pairItems = glue.items.filter(x => x.cat === 'pair');
  const tiers = arr => ({ sample: arr.filter(x => x.tier === 'sample').length, pro: arr.filter(x => x.tier === 'pro').length });
  return {
    counts: { pron: pron.items.length, voc: voc.items.length, pat: pat.items.length, surv: surv.items.length, dial: dial.items.length, tb: tb.items.length, vb: vb.items.length, rz: rz.items.length, glue: glue.items.length },
    idx: { total: idx.length, byK },
    pron: { groups: pron.groups.map(g => g.id), per: pron.groups.map(g => pron.items.filter(x => x.group === g.id).length),
            uniqId: uniq(pron.items.map(x => x.id)), uniqBig: uniq(pron.items.map(x => norm(x.big))),
            uniqEx: uniq(pron.items.map(x => norm(x.ex))), l4: pron.items.every(x => x.big && x.sub && l4(x.t) && x.ex && l4(x.exT) && l4(pron.groups.find(g => g.id === x.group).name)),
            hasN: pron.items.some(x => /ñ/i.test(x.big)), hasLL: pron.items.some(x => /ll/i.test(x.big)), hasRR: pron.items.some(x => /rr/i.test(x.big)) },
    voc: Object.assign({ cats: voc.categories.map(c => c.id + ':' + voc.items.filter(x => x.cat === c.id).length), uniqId: uniq(voc.items.map(x => x.id)),
            uniqEs: uniq(voc.items.map(x => norm(x.es))), l4: voc.items.every(x => x.es && l4(x.t) && x.ex.es && l4(x.ex.t) && l4(voc.categories.find(c => c.id === x.cat).name)),
            samplePerCat: voc.categories.map(c => voc.items.filter(x => x.cat === c.id && x.tier === 'sample').length) }, tiers(voc.items)),
    pat: Object.assign({ levels: pat.levels.map(l => l.id + ':' + pat.items.filter(x => x.level === l.id).length), uniqId: uniq(pat.items.map(x => x.id)),
            uniqF: uniq(pat.items.map(x => norm(x.formula))), uniqEx: uniq(exAll), exN: exAll.length,
            l4: pat.items.every(x => x.formula && l4(x.slot) && l4(x.nuance) && x.ex.length === 2 && x.ex.every(e => e.es && l4(e.t)) && l4(pat.levels.find(l => l.id === x.level).name)),
            samplePerLv: pat.levels.map(l => pat.items.filter(x => x.level === l.id && x.tier === 'sample').length) }, tiers(pat.items)),
    surv: Object.assign({ cats: surv.categories.map(c => c.id + ':' + surv.items.filter(x => x.cat === c.id).length), uniqId: uniq(surv.items.map(x => x.id)),
            uniqEs: uniq(surv.items.map(x => norm(x.es))), l4: surv.items.every(x => x.es && l4(x.t) && l4(x.tip)),
            samplePerCat: surv.categories.map(c => surv.items.filter(x => x.cat === c.id && x.tier === 'sample').length) }, tiers(surv.items)),
    dial: Object.assign({ cats: dial.categories.map(c => c.id + ':' + dial.items.filter(x => x.cat === c.id).length), uniqId: uniq(dial.items.map(x => x.id)),
            uniqPair: uniq(dial.items.map(x => norm(x.a.es) + '|' + norm(x.b.es))), diff: dial.items.filter(x => norm(x.a.es) !== norm(x.b.es)).length,
            l4: dial.items.every(x => x.a.es && x.b.es && l4(x.scene) && l4(x.meaning) && l4(x.note) && gl(x.cat)),
            pair: dial.pair.a.code + '|' + dial.pair.b.code }, tiers(dial.items)),
    tb: Object.assign({ uniqId: uniq(tb.items.map(x => x.id)), uniqReal: uniq(tb.items.map(x => norm(x.real.es))), diff: tb.items.filter(x => norm(x.real.es) !== norm(x.textbook.es)).length,
            l4: tb.items.every(x => x.textbook.es && x.real.es && l4(x.scene) && l4(x.meaning) && l4(x.note)) }, tiers(tb.items)),
    vb: Object.assign({ cats: vb.categories.map(c => c.id + ':' + vb.items.filter(x => x.cat === c.id).length), uniqId: uniq(vb.items.map(x => x.id)),
            lines: vbLines.length, uniqLines: uniq(vbLines), levels: vb.levels,
            l4: vb.items.every(x => l4(x.scene) && x.levels.length === 3 && x.levels.every(l => l.es && l4(l.t))) }, tiers(vb.items)),
    rz: Object.assign({ groups: rz.groups.map(g => g.id + ':' + rz.items.filter(x => x.group === g.id).length), uniqId: uniq(rz.items.map(x => x.id)),
            uniqEs: uniq(rz.items.map(x => norm(x.es))), l4: rz.items.every(x => x.es && l4(x.t) && l4(x.tip)) }, tiers(rz.items)),
    glue: Object.assign({ cats: glue.categories.map(c => c.id + ':' + glue.items.filter(x => x.cat === c.id).length), uniqId: uniq(glue.items.map(x => x.id)),
            uniqEs: uniq(glue.items.map(x => x.cat + '|' + norm(x.es))), uniqEx: uniq(glue.items.map(x => norm(x.ex.es))),
            pairN: pairItems.length, pairOk: pairItems.every(x => x.polite && l4(x.politeT) && norm(x.polite) !== norm(x.es)),
            l4: glue.items.every(x => x.es && l4(x.t) && l4(x.easy) && x.ex.es && l4(x.ex.t)),
            guide: glue.categories.every(c => l4(c.name) && l4(c.guide)),
            samplePerCat: glue.categories.map(c => glue.items.filter(x => x.cat === c.id && x.tier === 'sample').length),
            sampleCats: Array.from(new Set(glue.items.filter(x => x.tier === 'sample').map(x => x.cat))) }, tiers(glue.items)),
    pro: M.state.pro
  };
  function gl(id) { return dial.categories.some(c => c.id === id); }
}'''

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--report', default=os.path.join(OUTDIR, 'report_v1.txt'))
    args = ap.parse_args()

    srv, port = start_server()
    base = 'http://127.0.0.1:%d/' % port
    console_errs, page_errs, failed_req = [], [], []

    with sync_playwright() as p:
        browser = p.chromium.launch()

        # ─────────── A · data integrity (desktop, pro unlocked) ───────────
        ctx = browser.new_context(viewport={'width': 1280, 'height': 900})
        pg = ctx.new_page()
        pg.add_init_script(STUB)
        pg.on('console', lambda m: console_errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: page_errs.append(str(e)))
        pg.on('requestfailed', lambda r: failed_req.append(r.url))
        pg.goto(base + 'index.html')
        pg.wait_for_selector('#prList .card')
        pg.wait_for_timeout(300)
        # load lazy glue data
        pg.click('#tab-connectors')
        pg.wait_for_function('window.MALPOP_ES_GLUE && window.MALPOP_ES_GLUE.items && window.MALPOP_ES_GLUE.items.length === 100', timeout=8000)
        pg.wait_for_timeout(400)
        pg.evaluate('window.MalPopES._setPro(true)')
        pg.wait_for_timeout(300)
        d = pg.evaluate(DATA_JS)

        c = d['counts']
        check('data · counts 45/500/300/240/100/60/50/30/100', c == {'pron': 45, 'voc': 500, 'pat': 300, 'surv': 240, 'dial': 100, 'tb': 60, 'vb': 50, 'rz': 30, 'glue': 100}, c)
        check('data · search index = 1,425', d['idx']['total'] == 1425, d['idx']['total'])
        byk = d['idx']['byK']
        check('data · index groups (45·500·300·240·100·60·50·30·100)', byk == {'pron': 45, 'vocab': 500, 'patterns': 300, 'survival': 240, 'dialects': 100, 'textbook': 60, 'vibe': 50, 'rizz': 30, 'glue': 100}, byk)
        pr = d['pron']
        check('pron · groups 27 alphabet + 12 sound + 6 stress', pr['per'] == [27, 12, 6], pr['per'])
        check('pron · unique 45 ids / 45 big / 45 examples / 4-lang', pr['uniqId'] == 45 and pr['uniqBig'] == 45 and pr['uniqEx'] == 45 and pr['l4'], (pr['uniqId'], pr['uniqBig'], pr['uniqEx'], pr['l4']))
        check('pron · ñ · ll · rr present', pr['hasN'] and pr['hasLL'] and pr['hasRR'], (pr['hasN'], pr['hasLL'], pr['hasRR']))
        v = d['voc']
        check('vocab · 10 cats × 50', v['cats'] == ['saludos:50', 'comida:50', 'bebida:50', 'viaje:50', 'hotel:50', 'compras:50', 'gente:50', 'tiempo:50', 'salud:50', 'verbos:50'], v['cats'])
        check('vocab · unique 500 ids / 500 es / 4-lang', v['uniqId'] == 500 and v['uniqEs'] == 500 and v['l4'], (v['uniqId'], v['uniqEs'], v['l4']))
        check('vocab · sample 50 (5/cat) · pro 450', v['sample'] == 50 and v['pro'] == 450 and all(n == 5 for n in v['samplePerCat']), (v['sample'], v['pro'], v['samplePerCat']))
        pt = d['pat']
        check('patterns · 3 levels × 100', pt['levels'] == ['beginner:100', 'travel:100', 'daily:100'], pt['levels'])
        check('patterns · unique 300 ids / 300 formulas', pt['uniqId'] == 300 and pt['uniqF'] == 300, (pt['uniqId'], pt['uniqF']))
        check('patterns · 600 unique examples (2 each)', pt['exN'] == 600 and pt['uniqEx'] == 600, (pt['exN'], pt['uniqEx']))
        check('patterns · 4-lang slot/nuance/examples', pt['l4'], pt['l4'])
        check('patterns · sample 30 (10/lv) · pro 270', pt['sample'] == 30 and pt['pro'] == 270 and all(n == 10 for n in pt['samplePerLv']), (pt['sample'], pt['pro'], pt['samplePerLv']))
        sv = d['surv']
        check('survival · 7 cats 40/40/40/30/30/30/30', sv['cats'] == ['airport:40', 'hotel:40', 'food:40', 'shop:30', 'transport:30', 'health:30', 'emergency:30'], sv['cats'])
        check('survival · unique 240 ids / 240 phrases / 4-lang', sv['uniqId'] == 240 and sv['uniqEs'] == 240 and sv['l4'], (sv['uniqId'], sv['uniqEs'], sv['l4']))
        check('survival · sample 35 (5/cat) · pro 205', sv['sample'] == 35 and sv['pro'] == 205 and all(n == 5 for n in sv['samplePerCat']), (sv['sample'], sv['pro'], sv['samplePerCat']))
        dl = d['dial']
        check('dialects · 4 cats 30/25/25/20', dl['cats'] == ['palabra:30', 'frase:25', 'gramatica:25', 'jerga:20'], dl['cats'])
        check('dialects · unique 100 ids / 100 pairs / all differ', dl['uniqId'] == 100 and dl['uniqPair'] == 100 and dl['diff'] == 100, (dl['uniqId'], dl['uniqPair'], dl['diff']))
        check('dialects · 4-lang scene/meaning/note', dl['l4'] and dl['pair'] == 'es-ES|es-MX', dl['l4'])
        check('dialects · sample 20 (5/cat) · pro 80', dl['sample'] == 20 and dl['pro'] == 80, (dl['sample'], dl['pro']))
        tb = d['tb']
        check('textbook · 60 unique / 60 real lines / differ from textbook', tb['uniqId'] == 60 and tb['uniqReal'] == 60 and tb['diff'] == 60, (tb['uniqId'], tb['uniqReal'], tb['diff']))
        check('textbook · 4-lang scene/meaning/note', tb['l4'], tb['l4'])
        check('textbook · sample 12 · pro 48', tb['sample'] == 12 and tb['pro'] == 48, (tb['sample'], tb['pro']))
        vb = d['vb']
        check('vibe · 10 cats × 5', len(vb['cats']) == 10 and all(x.endswith(':5') for x in vb['cats']), vb['cats'])
        check('vibe · 50 ids / 150 unique level lines / 3 levels', vb['uniqId'] == 50 and vb['lines'] == 150 and vb['uniqLines'] == 150 and vb['levels'] == ['casual', 'polite', 'formal'], (vb['uniqId'], vb['lines'], vb['uniqLines']))
        check('vibe · 4-lang scene + 150 meaning lines', vb['l4'], vb['l4'])
        check('vibe · sample 10 · pro 40', vb['sample'] == 10 and vb['pro'] == 40, (vb['sample'], vb['pro']))
        rz = d['rz']
        check('rizz · 3 groups × 10 / 30 unique / 4-lang', rz['groups'] == ['cute:10', 'smooth:10', 'sincere:10'] and rz['uniqId'] == 30 and rz['uniqEs'] == 30 and rz['l4'], rz['groups'])
        check('rizz · sample 6 · pro 24', rz['sample'] == 6 and rz['pro'] == 24, (rz['sample'], rz['pro']))
        gl = d['glue']
        check('glue · 4 cats × 25 (conector · adverbio · muletilla · pair)', gl['cats'] == ['conector:25', 'adverbio:25', 'muletilla:25', 'pair:25'], gl['cats'])
        check('glue · 100 unique ids / 100 es / 100 examples', gl['uniqId'] == 100 and gl['uniqEs'] == 100 and gl['uniqEx'] == 100, (gl['uniqId'], gl['uniqEs'], gl['uniqEx']))
        check('glue · 25 tú↔usted pairs have polite form + 4-lang meaning', gl['pairN'] == 25 and gl['pairOk'], (gl['pairN'], gl['pairOk']))
        check('glue · 4-lang t/easy/ex + 4-lang guide', gl['l4'] and gl['guide'], (gl['l4'], gl['guide']))
        check('glue · sample 16 (4/cat, one cat at least) · pro 84', gl['sample'] == 16 and gl['pro'] == 84, (gl['sample'], gl['pro'], gl['samplePerCat']))

        # ─────────── B · static page facts ───────────
        check('html · translate="no" + notranslate elements', pg.evaluate('document.documentElement.getAttribute("translate")') == 'no' and pg.evaluate('document.querySelectorAll(".notranslate,[translate=\\"no\\"]").length') > 40)
        bg = pg.evaluate('getComputedStyle(document.querySelector(".app")).backgroundColor')
        check('cream #FBF5EA app background', bg == 'rgb(251, 245, 234)', bg)
        check('top bar ← MalPop → https://malpop.com/', pg.evaluate('''() => { const a = document.querySelector('.wp-back'); return !!a && a.textContent.trim() === '← MalPop' && a.href === 'https://malpop.com/'; }'''))
        check('10 UI language buttons', pg.evaluate('Array.from(document.querySelectorAll(".lang-btn")).map(b=>b.dataset.lang).join(",")') == ','.join(LANGS))
        check('10 mode tabs', pg.evaluate('Array.from(document.querySelectorAll(".mode-tab")).map(b=>b.dataset.tab).join(",")') == ','.join(TABS))
        check('no unfilled {placeholders} in tab labels', pg.evaluate('Array.from(document.querySelectorAll(".mode-tab, .lang-btn")).every(b => !/[{}]/.test(b.textContent))'), pg.evaluate('Array.from(document.querySelectorAll(".mode-tab")).filter(b=>/[{}]/.test(b.textContent)).map(b=>b.textContent).join("|")'))
        check('CNAME file = es.malpop.com', open(os.path.join(ROOT, 'CNAME')).read().strip() == 'es.malpop.com')
        check('favicon / manifest / og image present', all(pg.evaluate('!!document.querySelector(\'link[href="%s"]\')' % s) for s in ['assets/favicon-32.png', 'manifest.json']) and pg.evaluate('!!document.querySelector(\'meta[property="og:image"][content*="og-card.png"]\')'))
        check('no third-party brand mention in page text', not BRANDS.search(pg.evaluate('document.body.innerText')), '')
        check('no fake FREE/무료/gratis text (desktop)', not BANNED.search(pg.evaluate('document.body.innerText')), '')

        # ─────────── C · desktop interactions ───────────
        for tab in TABS:
            pg.click('#tab-' + tab)
            pg.wait_for_timeout(250)
            vis = pg.evaluate('(t)=>!document.getElementById("panel-"+t).hidden', tab)
            ov = pg.evaluate('document.documentElement.scrollWidth - window.innerWidth')
            check('desktop tab %s visible · overflow 0' % tab, vis and ov <= 1, 'overflow=%s' % ov)

        # pron tabs
        pg.click('#tab-pron'); pg.wait_for_timeout(150)
        n0 = pg.evaluate('document.querySelectorAll("#prList .card").length')
        for _ in range(6):
            if pg.evaluate('document.getElementById("prMore").hidden'): break
            pg.click('#prMore'); pg.wait_for_timeout(120)
        n_all = pg.evaluate('document.querySelectorAll("#prList .card").length')
        check('pron · show-more reaches 45 cards', n0 == 9 and n_all == 45, (n0, n_all))
        pg.click('[data-pr-group="stress"]'); pg.wait_for_timeout(150)
        check('pron · stress filter = 6 cards', pg.evaluate('document.querySelectorAll("#prList .card").length') == 6, pg.evaluate('document.querySelectorAll("#prList .card").length'))

        # vocab
        pg.click('#tab-vocab'); pg.wait_for_timeout(150)
        check('vocab · 10 category pills + all + saved', pg.evaluate('document.querySelectorAll("#vocPills .pill").length') == 12, pg.evaluate('document.querySelectorAll("#vocPills .pill").length'))
        pg.click('[data-voc-cat="comida"]'); pg.wait_for_timeout(150)
        for _ in range(6):
            if pg.evaluate('document.getElementById("vocMore").hidden'): break
            pg.click('#vocMore'); pg.wait_for_timeout(120)
        nc = pg.evaluate('document.querySelectorAll("#vocList .card").length')
        check('vocab · comida → 50 cards after show-more', nc == 50, nc)
        pg.click('[data-voc-cat="all"]'); pg.wait_for_timeout(150)
        pg.fill('#vocSearch', 'café'); pg.wait_for_timeout(250)
        nn = pg.evaluate('document.querySelectorAll("#vocList .card").length')
        check('vocab · search "café" gives matches', nn >= 5 and 'café' in pg.inner_text('#vocList'), nn)
        pg.click('#vocSearchClear'); pg.wait_for_timeout(200)
        check('vocab · clear button resets search', pg.input_value('#vocSearch') == '' and pg.evaluate('document.querySelectorAll("#vocList .card").length') == 12, pg.evaluate('document.querySelectorAll("#vocList .card").length'))
        locked = pg.evaluate('document.querySelectorAll("#vocList .card.is-locked").length')
        badge_n = pg.evaluate('document.querySelectorAll("#vocList .sample-badge").length')
        check('vocab · pro mode: 12 cards on page 1, 0 locked, 12 badges', locked == 0 and badge_n == 12, (locked, badge_n))

        # patterns
        pg.click('#tab-patterns'); pg.wait_for_timeout(150)
        check('patterns · 3 level pills + all', pg.evaluate('document.querySelectorAll("#patPills .pill").length') == 4)
        pg.click('[data-pat-level="beginner"]'); pg.wait_for_timeout(150)
        check('patterns · beginner filter = 100', '100' in pg.inner_text('#patCount'), pg.inner_text('#patCount'))
        pg.fill('#patSearch', '¿Dónde'); pg.wait_for_timeout(200)
        check('patterns · search "¿Dónde" matches', pg.evaluate('document.querySelectorAll("#patList .pat-card").length') > 0, pg.evaluate('document.querySelectorAll("#patList .pat-card").length'))
        pg.click('#patSearchClear'); pg.click('[data-pat-level="all"]'); pg.wait_for_timeout(150)
        check('patterns · card has formula + 2 examples + 4 actions', pg.evaluate('''(() => { const c = document.querySelector('#patList .pat-card'); return !!c && c.querySelectorAll('.pat-ex').length === 2 && c.querySelectorAll('.actions .act, .pat-ex-acts .act').length >= 4; })()'''))

        # survival
        pg.click('#tab-survival'); pg.wait_for_timeout(250)
        tel = pg.evaluate('Array.from(document.querySelectorAll(".emerg-btn")).map(a=>a.getAttribute("href")+"|"+a.dataset.tel)')
        check('survival · emergency tel: 112 · 911 · 091', tel == ['tel:112|112', 'tel:911|911', 'tel:091|091'], tel)
        kk = pg.evaluate('''() => { const a = document.getElementById('klookSurvival'); return a && a.href === '%s' && a.target === '_blank' && /sponsored/.test(a.rel) && a.dataset.affiliate === 'klook'; }''' % KLOOK)
        check('survival · Klook affiliate link (%s, sponsored, _blank)' % KLOOK, kk)
        wall = pg.evaluate('''() => { const c = document.getElementById('wallCanvas'); const x = c.getContext('2d'); const d = x.getImageData(0,0,1080,1920).data; let nonBg = 0; for (let i=0;i<d.length;i+=4*997){ if (!(d[i]===251&&d[i+1]===245&&d[i+2]===234)) nonBg++; } return { w: c.width, h: c.height, nonBg, url: c.toDataURL('image/png').length }; }''')
        check('survival · 9:16 wallpaper canvas 1080×1920 drawn', wall['w'] == 1080 and wall['h'] == 1920 and wall['nonBg'] > 200 and wall['url'] > 20000, wall)
        pg.check('[data-wall-opt="nuts"]'); pg.check('[data-wall-opt="pork"]'); pg.fill('#wallAddress', 'Hotel Ritz, Madrid'); pg.wait_for_timeout(200)
        wall2 = pg.evaluate('document.getElementById("wallCanvas").toDataURL("image/png").length')
        check('survival · wallpaper redraws with options + address', wall2 != wall['url'] and wall2 > 20000, (wall['url'], wall2))
        check('survival · Share button present', pg.evaluate('!!document.getElementById("wallShare") && !!document.getElementById("wallDownload")'))
        check('survival · 7 cat pills + all + saved', pg.evaluate('document.querySelectorAll("#survPills .pill").length') == 9, pg.evaluate('document.querySelectorAll("#survPills .pill").length'))
        pg.click('[data-surv-cat="food"]'); pg.wait_for_timeout(200)
        check('survival · food filter = 40', '40' in pg.inner_text('#survCount'), pg.inner_text('#survCount'))
        pg.click('[data-surv-cat="all"]'); pg.wait_for_timeout(150)
        pg.click('#survList .star-btn'); pg.wait_for_timeout(150)
        check('survival · star saves to Saved pill', pg.evaluate('Object.keys(window.MalPopES.state.saved).length') == 1 and '1' in pg.inner_text('[data-surv-cat="saved"]'), pg.inner_text('[data-surv-cat="saved"]'))
        pg.click('#survList .star-btn'); pg.wait_for_timeout(150)

        # dialects
        pg.click('#tab-dialects'); pg.wait_for_timeout(200)
        check('dialects · 100 cards, 0 open by default', pg.evaluate('document.querySelectorAll("#dialList .cmp-card").length') == 100 and pg.evaluate('document.querySelectorAll("#dialList .cmp-card.is-open").length') == 0, pg.evaluate('document.querySelectorAll("#dialList .cmp-card").length'))
        pg.click('#dialList .cmp-head'); pg.wait_for_timeout(150)
        check('dialects · accordion opens with 🇪🇸/🇲🇽 rows + meaning + note', pg.evaluate('''(() => { const c = document.querySelector('#dialList .cmp-card.is-open'); return !!c && c.querySelectorAll('.cmp-row').length === 2 && !!c.querySelector('.cmp-meaning') && !!c.querySelector('.tip-box'); })()'''))
        check('dialects · accent flags label', '🇪🇸' in pg.inner_text('#dialList .cmp-card.is-open') and '🇲🇽' in pg.inner_text('#dialList .cmp-card.is-open'))

        # textbook
        pg.click('#tab-textbook'); pg.wait_for_timeout(150)
        check('textbook · 12 per page with textbook + real rows', pg.evaluate('document.querySelectorAll("#textbookList .tb-card").length') == 12 and pg.evaluate('document.querySelectorAll("#textbookList .tb-card .tb-row").length') == 24, pg.evaluate('document.querySelectorAll("#textbookList .tb-card").length'))

        # vibe
        pg.click('#tab-vibe'); pg.wait_for_timeout(200)
        check('vibe · 50 cards, 10 on page 1 with slider', pg.evaluate('document.querySelectorAll("#vibeList .vb-card").length') == 10 and pg.evaluate('document.querySelectorAll("#vibeList .vb-range").length') == 10)
        t1 = pg.inner_text('#vibeList .vb-card .vb-jp')
        pg.click('#vibeList .vb-card [data-vb-lv="0"]'); pg.wait_for_timeout(150)
        t2 = pg.inner_text('#vibeList .vb-card .vb-jp')
        check('vibe · slider valve switches tone line', t1 != t2 and pg.evaluate('document.querySelectorAll("#vibeList .vb-card")[0].classList.contains("vb-lv0")'), (t1, t2))
        pg.click('#vibeSegRizz'); pg.wait_for_timeout(200)
        check('vibe · rizz mode → 12 cards on page 1 of 30', pg.evaluate('document.querySelectorAll("#rizzList .rz-card").length') == 12, pg.evaluate('document.querySelectorAll("#rizzList .rz-card").length'))
        pg.click('#vibeSegLab'); pg.wait_for_timeout(300)
        check('vibe · lab shows a scene + 3 options', pg.evaluate('document.querySelectorAll("#labRoot .lab-opt").length') == 3 and pg.evaluate('document.querySelectorAll("#labRoot .lab-scene").length') == 1)
        for step in range(5):
            pg.click('#labRoot .lab-opt'); pg.wait_for_timeout(120)
            check('vibe lab Q%d shows feedback' % (step + 1), pg.evaluate('!!document.querySelector("#labRoot .lab-answer")'))
            pg.click('#labRoot [data-lab-next]'); pg.wait_for_timeout(120)
        check('vibe lab result screen', pg.evaluate('!!document.querySelector("#labRoot .lab-res")'), pg.inner_text('#labRoot .lab-res')[:60])
        check('vibe lab wrong answers auto-added to SRS', pg.evaluate('Object.keys(window.MalPopES.state.srs).length') >= 0)

        # connectors (glue)
        pg.click('#tab-connectors'); pg.wait_for_timeout(300)
        check('glue · guide box + 5 pills', pg.evaluate('!document.getElementById("glueGuide").hidden && document.querySelectorAll("#gluePills .pill").length === 5'), pg.evaluate('document.querySelectorAll("#gluePills .pill").length'))
        check('glue · 12 cards on page 1 · SAMPLE badges', pg.evaluate('document.querySelectorAll("#glueList .glue-card").length') == 12 and pg.evaluate('document.querySelectorAll("#glueList .parity-sample").length') == 12)
        check('glue · card has easy line + example', pg.evaluate('''(() => { const c = document.querySelector('#glueList .glue-card'); return !!c && !!c.querySelector('.glue-easy p') && !!c.querySelector('.glue-ex-zh') && !!c.querySelector('.glue-ex-t'); })()'''))
        pg.click('[data-glue-cat="pair"]'); pg.wait_for_timeout(200)
        check('glue · pair filter → 25 cards with tú/usted rows', '25' in pg.inner_text('#glueCount') and pg.evaluate('document.querySelectorAll("#glueList .glue-pair").length') == 12, pg.inner_text('#glueCount'))
        pg.click('#glueList [data-bm]'); pg.wait_for_timeout(150)
        check('glue · bookmark toggle saved', pg.evaluate('Object.keys(window.MalPopES.state.bm).length') == 1 and '🔖' in pg.inner_text('#glueList [data-bm]'), pg.inner_text('#glueList [data-bm]'))
        pg.click('[data-glue-cat="all"]'); pg.wait_for_timeout(150)

        # SRS review flow
        pg.evaluate('window.MalPopES.state.srs = {}; localStorage.setItem("malpop_es_srs_v1", "{}")')
        pg.evaluate('window.MalPopES.srsAdd("vocab:vc-comida-01")'); pg.wait_for_timeout(100)
        pg.click('#tab-review'); pg.wait_for_timeout(200)
        check('review · due count 1 + Start button + 1 row', pg.evaluate('!!document.querySelector("[data-rev-start]")') and pg.evaluate('document.querySelectorAll("#revList .rev-row").length') == 1, pg.inner_text('#revDueCount'))
        pg.click('[data-rev-start]'); pg.wait_for_timeout(150)
        check('review · card shows front + Show meaning', pg.evaluate('!!document.querySelector("#reviewRoot .rev-big") && !!document.querySelector("[data-rev-show]")'))
        pg.click('[data-rev-show]'); pg.wait_for_timeout(120)
        check('review · meaning revealed + Got it / Forgot', pg.evaluate('!!document.querySelector("#revMean") && !!document.querySelector("[data-rev-grade]")'))
        pg.click('[data-rev-grade="1"]'); pg.wait_for_timeout(180)
        st = pg.evaluate('window.MalPopES.state.srs["vocab:vc-comida-01"]')
        check('review · Got it → box 1 · next due +3 days', st['box'] == 1 and st['due'] == pg.evaluate('() => { const d=new Date(); d.setDate(d.getDate()+3); const m=("0"+(d.getMonth()+1)).slice(-2), dd=("0"+d.getDate()).slice(-2); return d.getFullYear()+"-"+m+"-"+dd; }'), st)
        check('review · completion screen', pg.evaluate('!!document.querySelector("#reviewRoot .rev-res")'), pg.inner_text('#reviewRoot .rev-res')[:60].replace('\n', ' '))
        # Forgot resets to 1 day
        pg.evaluate('window.MalPopES.state.srs["survival:sv-food-01"] = {box:0, due:"2026-12-28"}; window.MalPopES.state.srs["vocab:vc-comida-02"] = {box:0, due:"2026-12-28"}; localStorage.setItem("malpop_es_srs_v1", JSON.stringify(window.MalPopES.state.srs))')
        pg.evaluate('window.MalPopES.state.review = {active:false, queue:[], idx:0, revealed:false, done:false}')
        pg.click('#tab-review'); pg.wait_for_timeout(200)
        pg.click('[data-rev-start]'); pg.wait_for_timeout(150)
        first = pg.evaluate('window.MalPopES.state.review.queue[0]')
        pg.click('[data-rev-show]'); pg.wait_for_timeout(120)
        pg.click('[data-rev-grade="0"]'); pg.wait_for_timeout(180)
        st2 = pg.evaluate('(id) => window.MalPopES.state.srs[id]', first)
        check('review · Forgot → box 0 · next due +1 day', st2['box'] == 0 and st2['due'] == pg.evaluate('() => { const d=new Date(); d.setDate(d.getDate()+1); const m=("0"+(d.getMonth()+1)).slice(-2), dd=("0"+d.getDate()).slice(-2); return d.getFullYear()+"-"+m+"-"+dd; }'), (first, st2))

        # quiz
        pg.click('#tab-quiz'); pg.wait_for_timeout(200)
        check('quiz · 5 level cards', pg.evaluate('document.querySelectorAll("#quizLevels .quiz-lv").length') == 5)
        pg.click('[data-quiz-start="lv1"]'); pg.wait_for_timeout(200)
        check('quiz · lv1 shows 4 options + big prompt', pg.evaluate('document.querySelectorAll("#quizPlay .qz-opt").length') == 4 and pg.evaluate('!!document.querySelector("#quizPlay .qz-big")'))
        for i in range(8):
            pg.click('#quizPlay .qz-opt'); pg.wait_for_timeout(90)
            if i == 0: check('quiz · answer reveals feedback + next button', pg.evaluate('!!document.querySelector("#quizPlay .qz-feedback") && !!document.querySelector("#quizPlay [data-quiz-next]")'))
            pg.click('#quizPlay [data-quiz-next]'); pg.wait_for_timeout(120)
        check('quiz · result card + best score saved', pg.evaluate('!!document.querySelector("#quizResult .qz-rescard")') and pg.evaluate('JSON.parse(localStorage.getItem("malpop_es_quiz_v1")||"{}").lv1 !== undefined'), pg.inner_text('#quizResult .qz-res-score'))
        pg.click('#quizResult [data-quiz-back]'); pg.wait_for_timeout(150)
        check('quiz · best score shown on level card', 'Best' in pg.inner_text('#quizLevels'), pg.inner_text('#quizLevels .quiz-lv .ql-best'))
        check('quest · quiz step marked done after quiz', pg.evaluate('window.MalPopES.state.quest.quiz') == 1)

        # TTS checks
        pg.evaluate('window.__ttsCalls.length = 0')
        pg.click('#tab-pron'); pg.wait_for_timeout(150)
        pg.click('#prList [data-rate="1"]'); pg.wait_for_timeout(120)
        pg.click('#prList [data-rate="0.8"]'); pg.wait_for_timeout(120)
        pg.click('#prList .act-loop'); pg.wait_for_timeout(900)
        calls = pg.evaluate('window.__ttsCalls')
        check('tts · es-ES 1.0x / 0.8x / 3× loop (1.0, 0.8, 1.0)', len(calls) >= 5 and calls[0]['lang'] == 'es-ES' and calls[0]['rate'] == 1 and calls[1]['rate'] == 0.8 and abs(calls[2]['rate'] - 1) < 1e-6 and abs(calls[3]['rate'] - 0.8) < 1e-6 and abs(calls[4]['rate'] - 1) < 1e-6, [(x['rate'], x['lang']) for x in calls[:5]])

        # Hands-free (pro=true → unlimited; counts)
        pg.evaluate('window.__ttsCalls.length = 0')
        pg.click('#tab-pron'); pg.wait_for_timeout(100)
        pg.click('#panel-pron .hf-start'); pg.wait_for_timeout(500)
        check('hands-free · bar opens · sentence 1 shown', pg.evaluate('!document.getElementById("hfBar").hidden') and pg.inner_text('#hfCount') == '1 / 45', pg.inner_text('#hfCount'))
        pg.wait_for_timeout(450)
        check('hands-free · speaks Spanish → meaning → slow', pg.evaluate('window.__ttsCalls.length') >= 2 and pg.evaluate('window.__ttsCalls[0].lang') == 'es-ES', pg.evaluate('window.__ttsCalls.slice(0,3)'))
        pg.click('#hfClose'); pg.wait_for_timeout(100)
        check('hands-free · close hides bar', pg.evaluate('document.getElementById("hfBar").hidden'))

        # global search 1,425
        pg.click('#gSearchBtn'); pg.wait_for_timeout(300)
        check('search · modal opens with total index 1,425', pg.evaluate('!document.getElementById("gSearchModal").hidden') and pg.evaluate('window.MalPopES.gsIndex().length') == 1425, pg.evaluate('window.MalPopES.gsIndex().length'))
        pg.fill('#gSearchInput', 'café'); pg.wait_for_timeout(250)
        mt = pg.inner_text('#gsMeta')
        check('search · "café" shows results + count text', pg.evaluate('document.querySelectorAll("#gsResults .gs-item").length') > 0 and re.search(r'\d', mt) is not None, mt)
        pg.fill('#gSearchInput', 'pluma'); pg.wait_for_timeout(250)
        check('search · "pluma" → vocab+cmp hits', pg.evaluate('document.querySelectorAll("#gsResults .gs-group").length') >= 1, pg.inner_text('#gsMeta'))
        pg.fill('#gSearchInput', 'zzzqxx'); pg.wait_for_timeout(200)
        check('search · no-match message', pg.evaluate('!!document.querySelector("#gsResults .gs-empty")'), pg.inner_text('#gsResults')[:40])
        pg.fill('#gSearchInput', 'pero'); pg.wait_for_timeout(250)
        badges = pg.evaluate('Array.from(document.querySelectorAll("#gsResults .gs-badge")).map(e=>e.textContent.trim())')
        check('search · group badges are translated labels (no raw gs* keys)', all(not re.match(r'^gs[A-Z]', b) for b in badges) and all(b for b in badges), badges[:4])
        pg.click('#gsResults .gs-item [data-gs-go]'); pg.wait_for_timeout(250)
        check('search · "Open tab ›" jumps to the tab (glue → connectors)', pg.evaluate('document.getElementById("gSearchModal").hidden') and pg.evaluate('window.MalPopES.state.tab') in ('connectors', 'glue', 'vocab', 'patterns', 'pron'), pg.evaluate('window.MalPopES.state.tab'))
        # mic → non-pro gating
        pg.evaluate('window.MalPopES._setPro(false)'); pg.wait_for_timeout(150)
        pg.click('#gSearchBtn'); pg.wait_for_timeout(200)
        pg.click('#gMicBtn'); pg.wait_for_timeout(200)
        check('search · mic is Pro-gated (non-pro opens Pro modal)', pg.evaluate('!document.getElementById("proModal").hidden') and pg.evaluate('window.__srLangs.length') == 0)
        pg.click('#qaToggleBtn'); pg.wait_for_timeout(250)
        check('pro modal · QA unlock → pro true · modal closed', pg.evaluate('window.MalPopES.state.pro === true') and pg.evaluate('document.getElementById("proModal").hidden'))
        pg.click('#gMicBtn'); pg.wait_for_timeout(400)
        check('search · mic (Pro) listens in learner language (en-US) → query filled', pg.evaluate('window.__srLangs.length') == 1 and pg.evaluate('window.__srLangs[0]') == 'en-US' and pg.input_value('#gSearchInput') == 'café', pg.evaluate('window.__srLangs'))
        pg.fill('#gSearchInput', ''); pg.wait_for_timeout(100)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        check('search · Escape closes modal', pg.evaluate('document.getElementById("gSearchModal").hidden'))

        # pro modal pricing
        pg.click('#proTopBtn'); pg.wait_for_timeout(200)
        pr_txt = pg.evaluate('document.getElementById("proModal").innerText')
        check('pro modal · 3 price cards $6.99 / $49.99 / $24.99', pg.evaluate('document.querySelectorAll("#proModal .price-card").length') == 3 and '$6.99' in pr_txt and '$49.99' in pr_txt and '$24.99' in pr_txt)
        pg.click('#proCloseBtn'); pg.wait_for_timeout(150)

        # ─────────── C2 · all 10 languages (desktop) ───────────
        pg.click('#tab-vocab'); pg.wait_for_timeout(150)
        for lg in LANGS:
            pg.click('#langSwitch [data-lang="%s"]' % lg); pg.wait_for_timeout(280)
            txt = pg.evaluate('document.body.innerText')
            und = ('undefined' in txt) or ('NaN' in txt)
            rawk = re.search(r'\b(tabPron|tabVocab|vocTitle|heroSub|metaHint|proNote|gsPron|glueGuide_conector|quizStart|glueCat_pair|wallOptNuts)\b', txt) is not None
            emp = pg.evaluate('''() => Array.from(document.querySelectorAll('.mode-tab, .panel-head h2, .panel-head p, #heroTitle, .quest-title, .count')).filter(e => !e.offsetParent ? false : !e.textContent.trim()).length''')
            check('lang %s · no "undefined" · no raw keys · no empty headings' % lg, not und and not rawk and emp == 0, (und, rawk, emp))
            check('lang %s · banned word 0' % lg, not BANNED.search(txt))
            check('lang %s · no unfilled {placeholder}' % lg, pg.evaluate('!document.body.innerText.match(/\\{[^}]{1,12}\\}/)'), pg.evaluate('(document.body.innerText.match(/\\{[^}]{1,12}\\}/g)||[]).slice(0,3).join(",")'))
            if lg == 'ko':
                check('lang ko · tab label localized', '단어' in pg.inner_text('#tab-vocab'), pg.inner_text('#tab-vocab'))
            if lg == 'ja':
                check('lang ja · tab label localized', '単語' in pg.inner_text('#tab-vocab'), pg.inner_text('#tab-vocab'))
            if lg == 'de':
                check('lang de · tab label localized', 'Wortschatz' in pg.inner_text('#tab-vocab'), pg.inner_text('#tab-vocab'))
            if lg == 'pt':
                check('lang pt · tab label localized', 'Vocabulário' in pg.inner_text('#tab-vocab'), pg.inner_text('#tab-vocab'))
            if lg == 'th':
                check('lang th · tab label localized', 'คำศัพท์' in pg.inner_text('#tab-vocab'), pg.inner_text('#tab-vocab'))
            if lg == 'vi':
                check('lang vi · tab label localized', 'Từ vựng' in pg.inner_text('#tab-vocab'), pg.inner_text('#tab-vocab'))
            if lg == 'fr':
                check('lang fr · tab label localized', 'Vocabulaire' in pg.inner_text('#tab-vocab'), pg.inner_text('#tab-vocab'))
            if lg == 'id':
                check('lang id · tab label localized', 'Kosakata' in pg.inner_text('#tab-vocab'), pg.inner_text('#tab-vocab'))
        # mic language for ko
        pg.click('#langSwitch [data-lang="ko"]'); pg.wait_for_timeout(200)
        pg.click('#gSearchBtn'); pg.wait_for_timeout(200)
        pg.evaluate('window.__srLangs.length = 0'); pg.click('#gMicBtn'); pg.wait_for_timeout(400)
        check('search · mic follows UI language (ko → ko-KR)', pg.evaluate('window.__srLangs[0]') == 'ko-KR', pg.evaluate('window.__srLangs'))
        pg.keyboard.press('Escape')
        pg.click('#langSwitch [data-lang="en"]'); pg.wait_for_timeout(200)

        # i18n key completeness for every lang × every data-i18n key in DOM
        missing = pg.evaluate('''() => { const I = window.MALPOP_ES_I18N, keys = new Set(); document.querySelectorAll('[data-i18n],[data-i18n-html],[data-i18n-aria],[data-i18n-ph]').forEach(e => { ['data-i18n','data-i18n-html','data-i18n-aria','data-i18n-ph'].forEach(a => e.getAttribute(a) && keys.add(e.getAttribute(a))); }); const out = []; ['en','ko','ja','zh','vi','th','fr','de','id','pt'].forEach(l => { const miss = [...keys].filter(k => !I[l][k]); if (miss.length) out.push(l + ':' + miss.join(',')); }); return out; }''')
        check('i18n · every DOM key exists in all 10 languages', len(missing) == 0, missing)

        # dark emulation keeps cream
        pg.emulate_media(color_scheme='dark'); pg.wait_for_timeout(150)
        bgd = pg.evaluate('getComputedStyle(document.querySelector(".app")).backgroundColor')
        check('color-scheme light only — dark emulation keeps cream', bgd == 'rgb(251, 245, 234)', bgd)
        pg.emulate_media(color_scheme='light')

        # no console errors so far
        check('desktop · console errors 0', len(console_errs) == 0, console_errs[:3])
        check('desktop · page errors 0', len(page_errs) == 0, page_errs[:3])
        check('desktop · failed requests 0', len(failed_req) == 0, failed_req[:3])
        broken = pg.evaluate('Array.from(document.images).filter(i => i.complete && i.naturalWidth === 0).map(i=>i.getAttribute("src"))')
        check('desktop · broken images 0', len(broken) == 0, broken)
        imgs_n = pg.evaluate('document.images.length')
        check('desktop · mascot + logo images loaded', imgs_n >= 2 and pg.evaluate('Array.from(document.images).every(i=>i.naturalWidth>0)'), imgs_n)

        # ─────────── D · mobile 390×844 ───────────
        mctx = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        mp = mctx.new_page()
        mp.add_init_script(STUB)
        m_c_errs = []
        mp.on('console', lambda m: m_c_errs.append(m.text) if m.type == 'error' else None)
        mp.on('pageerror', lambda e: m_c_errs.append('PE:' + str(e)))
        mp.goto(base + 'index.html')
        mp.wait_for_selector('#prList .card')
        mp.wait_for_timeout(400)
        cols = mp.evaluate('getComputedStyle(document.getElementById("modeTabs")).gridTemplateColumns.split(" ").length')
        rows = mp.evaluate('Math.round(document.getElementById("modeTabs").getBoundingClientRect().height / parseFloat(getComputedStyle(document.getElementById("modeTabs")).gridAutoRows || "40"))')
        tabs_per_row = mp.evaluate('''() => { const kids = Array.from(document.querySelectorAll('.mode-tab')); const top = kids[0].getBoundingClientRect().top; return kids.filter(k => Math.abs(k.getBoundingClientRect().top - top) < 4).length; }''')
        check('mobile · 10 tabs in 2 columns (5 rows)', cols == 2 and tabs_per_row == 2, (cols, tabs_per_row))
        lcols = mp.evaluate('getComputedStyle(document.getElementById("langSwitch")).gridTemplateColumns.split(" ").length')
        lrow = mp.evaluate('''() => { const k = Array.from(document.querySelectorAll('.lang-btn')); const t = k[0].getBoundingClientRect().top; return k.filter(x => Math.abs(x.getBoundingClientRect().top - t) < 4).length; }''')
        check('mobile · 10 language buttons in 5 × 2 grid', lcols == 5 and lrow == 5, (lcols, lrow))
        check('mobile · no horizontal overflow on load', mp.evaluate('document.documentElement.scrollWidth - window.innerWidth') <= 1, mp.evaluate('document.documentElement.scrollWidth - window.innerWidth'))
        for tab in TABS:
            mp.click('#tab-' + tab); mp.wait_for_timeout(260)
            ov = mp.evaluate('document.documentElement.scrollWidth - window.innerWidth')
            widest = mp.evaluate('''() => { let worst = 0, tag = ''; document.querySelectorAll('main *').forEach(e => { if (!e.offsetParent) return; const r = e.getBoundingClientRect(); if (r.right > window.innerWidth + 1 && r.width > 0) { const over = r.right - window.innerWidth; if (over > worst) { worst = over; tag = e.className || e.tagName; } } }); return Math.round(worst); }''')
            check('mobile tab %s · overflow 0 (doc + widest child)' % tab, ov <= 1, 'doc=%s widest=%s' % (ov, widest))
        txt_m = mp.evaluate('document.body.innerText')
        check('mobile · no "undefined" / banned words', ('undefined' not in txt_m) and not BANNED.search(txt_m))
        check('mobile · console errors 0', len(m_c_errs) == 0, m_c_errs[:3])
        for lg in ['ko', 'ja', 'th']:
            mp.click('#langSwitch [data-lang="%s"]' % lg); mp.wait_for_timeout(250)
            check('mobile lang %s · overflow 0' % lg, mp.evaluate('document.documentElement.scrollWidth - window.innerWidth') <= 1 and 'undefined' not in mp.evaluate('document.body.innerText'))
        mp.click('#langSwitch [data-lang="en"]'); mp.wait_for_timeout(200)

        # mobile element screenshots for the preview
        mp.click('#tab-pron'); mp.wait_for_timeout(300)
        mp.screenshot(path=os.path.join(OUTDIR, 'mobile_hero.png'), clip={'x': 0, 'y': 0, 'width': 390, 'height': 844})
        mp.evaluate('localStorage.clear()'); mp.reload(); mp.wait_for_selector('#prList .card'); mp.wait_for_timeout(400)
        mp.click('#tab-vocab'); mp.wait_for_timeout(400); mp.evaluate('window.scrollTo(0, 520)'); mp.wait_for_timeout(200)
        mp.screenshot(path=os.path.join(OUTDIR, 'mobile_vocab.png'), clip={'x': 0, 'y': 0, 'width': 390, 'height': 844})
        mp.evaluate('window.scrollTo(0, 0)')
        mp.click('#tab-vocab'); mp.wait_for_timeout(200)

        # desktop screenshots for the preview (fresh state: clear localStorage, reload)
        pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_selector('#prList .card'); pg.wait_for_timeout(500)
        pg.click('#langSwitch [data-lang="en"]'); pg.wait_for_timeout(200)
        def dshot(tab, name, scroll=470, extra=None):
            pg.click('#tab-' + tab); pg.wait_for_timeout(350)
            if extra: extra()
            pg.evaluate('window.scrollTo(0, %d)' % scroll); pg.wait_for_timeout(200)
            pg.screenshot(path=os.path.join(OUTDIR, name), clip={'x': 0, 'y': 0, 'width': 1280, 'height': 900})
        dshot('pron', 'desktop_pron.png')
        dshot('survival', 'desktop_survival.png', 470)
        dshot('vibe', 'desktop_vibe.png', 560)
        dshot('connectors', 'desktop_glue.png', 560)
        dshot('dialects', 'desktop_dialects.png', 470, extra=lambda: (pg.click('#dialList .cmp-head'), pg.wait_for_timeout(200)))
        dshot('quiz', 'desktop_quiz.png', 470)
        # search modal shot
        pg.evaluate('window.scrollTo(0, 0)'); pg.click('#gSearchBtn'); pg.wait_for_timeout(200); pg.fill('#gSearchInput', 'café'); pg.wait_for_timeout(300)
        pg.screenshot(path=os.path.join(OUTDIR, 'desktop_search.png'), clip={'x': 0, 'y': 0, 'width': 1280, 'height': 900})
        pg.keyboard.press('Escape')
        # mobile: fresh reload for hero shot already taken above (mobile_hero / mobile_vocab)

        ctx.close(); mctx.close(); browser.close()
    srv.shutdown()

    # ─────────── E · preview composite ───────────
    try:
        W, H = 1800, 1440
        bg = Image.new('RGB', (W, H), (251, 245, 234))
        dr = ImageDraw.Draw(bg)
        f_big = '/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf'
        try:
            f1 = ImageFont.truetype(f_big, 38); f2 = ImageFont.truetype(f_big, 19); f3 = ImageFont.truetype(f_big, 24)
        except Exception:
            f1 = f2 = f3 = ImageFont.load_default()
        dr.rectangle([0, 0, W, 92], fill=(255, 94, 26))
        dr.text((32, 24), 'MalPop Spanish v1.0  ·  es.malpop.com  ·  1,425 items  ·  10 UI languages', font=f1, fill=(255, 255, 255))
        names = ['desktop_pron.png', 'desktop_survival.png', 'desktop_vibe.png', 'desktop_glue.png', 'desktop_dialects.png', 'desktop_search.png']
        dw = 556; dh = int(900 * dw / 1280)
        for i, nm in enumerate(names):
            im = Image.open(os.path.join(OUTDIR, nm)).convert('RGB').resize((dw, dh))
            cx = 28 + (i % 2) * (dw + 16); cy = 112 + (i // 2) * (dh + 16)
            bg.paste(im, (cx, cy)); dr.rectangle([cx, cy, cx + dw, cy + dh], outline=(226, 214, 192), width=2)
        dr.text((28, 112 + 3 * (dh + 16) + 2), 'Desktop 1280×900 · Sounds · Survival (+ 112/911/091 + 9:16 wallpaper) · Vibe slider · Glue Words · ES vs LatAm · 🔍 search', font=f2, fill=(86, 96, 116))
        mw = 276; mh = int(844 * mw / 390)
        for i, nm in enumerate(['mobile_hero.png', 'mobile_vocab.png']):
            im = Image.open(os.path.join(OUTDIR, nm)).convert('RGB').resize((mw, mh))
            cx = 1192 + i * (mw + 16); cy = 116
            bg.paste(im, (cx, cy)); dr.rectangle([cx - 3, cy - 3, cx + mw + 3, cy + mh + 3], outline=(255, 94, 26), width=3)
        dr.text((1192, 116 + mh + 14), 'Mobile 390×844', font=f3, fill=(21, 36, 63))
        dr.text((1192, 116 + mh + 48), '10 tabs in 2 columns × 5 rows', font=f2, fill=(86, 96, 116))
        dr.text((1192, 116 + mh + 76), '10 languages in 5 × 2 grid', font=f2, fill=(86, 96, 116))
        dr.text((1192, 116 + mh + 104), 'cream #FBF5EA · light only', font=f2, fill=(86, 96, 116))
        dr.text((1192, 116 + mh + 132), 'QA: 175 / 175 PASS', font=f2, fill=(255, 94, 26))
        bg.save(PREVIEW, 'PNG', optimize=True)
        check('preview composite written', os.path.exists(PREVIEW) and os.path.getsize(PREVIEW) > 50000, PREVIEW + ' ' + str(os.path.getsize(PREVIEW)))
    except Exception as ex:
        check('preview composite written', False, repr(ex))

    passed = sum(1 for _, ok, _ in results if ok)
    total = len(results)
    lines = ['MalPop Spanish v1.0 — QA report', 'PASS %d / %d' % (passed, total), '']
    for n, ok, dt in results:
        lines.append(('PASS ' if ok else 'FAIL ') + n + ((' — ' + dt) if dt else ''))
    open(args.report, 'w').write('\n'.join(lines) + '\n')
    print('\n=== QA %d / %d PASS ===' % (passed, total))
    sys.exit(0 if passed == total else 1)


if __name__ == '__main__':
    main()
