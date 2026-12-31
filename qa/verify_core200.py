#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""🎙️ MalPop Spanish — +200 core MP3 QA (Survival +100 · Patterns +100 → 342 sample clips).

Checks (local server by default · --live runs the same checks against https://es.malpop.com/):
  A. Repo: audio/sample 342 files (sv/svx 121 · pt-*-ex*/px-p-* 114 · other 107) · SAMPLE_AUDIO_MAP 342 keys → 342 unique files
           · legacy 142 entries intact (spot-checked) · new keys mapped · shared-key slots kept
           · index.html app.js?v=20261230core200 · id="vipPass" · privacy.html kept
  B. HTTP: all 342 sample MP3 return 200
  C. UI: Survival sv-airport-02 (new) Listen → sv-airport-02.mp3 · Slow 0.8x · 🔁 3x loop 1.0 → 0.8 → 1.0
         new survival situation immigration svx-immigration-002 → svx-immigration-002.mp3 · shop sv-shop-02 → sv-shop-02.mp3
         Patterns pt-b-03 ex1/ex2 → pt-b-03-ex1/2.mp3 · pt-b-05 ex1 → sv-shop-02.mp3 (shared with new Survival key)
         travel pt-t-03 ex1 → pt-t-03-ex1.mp3 · pt-t-09 ex2 → vc-viaje-01-ex.mp3 (shared legacy key)
         daily pt-d-03 ex1 → pt-d-03-ex1.mp3 · polite px-p-003 ex1 → px-p-003-ex1.mp3
         PRO pt-b-11 locked for guest → unlocked with Pro record (malpop_es_pro_v1='1') → pt-b-11-ex1.mp3
  D. Preserved: search index 16,050 · counts (vocab 7,000 · patterns 4,300 · survival 3,000 …) · guest Pro lock
  E. Desktop 1280 + mobile 390/360/320: no horizontal overflow · .actions buttons never clip · console/page errors 0

Usage: python3 qa/verify_core200.py [--live] [--report qa/out/report_core200.txt]
"""
import argparse, functools, hashlib, http.server, json, os, re, socketserver, sys, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUTDIR = os.path.join(HERE, 'out')
os.makedirs(OUTDIR, exist_ok=True)
LIVE = 'https://es.malpop.com/'
VER = 'app.js?v=20270101b2pro13720'
PRO_KEY = 'malpop_es_pro_v1'
PRO_VAL = '1'

os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')
for _libdir in ('/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu',):
    if os.path.isdir(_libdir):
        _cur = os.environ.get('LD_LIBRARY_PATH', '')
        if _libdir not in _cur.split(':'):
            os.environ['LD_LIBRARY_PATH'] = _libdir + (':' + _cur if _cur else '')
        break

results = []


def check(name, ok, detail=''):
    results.append((name, bool(ok), str(detail)))
    print(('PASS ' if ok else 'FAIL ') + name + ((' — ' + str(detail)[:260]) if detail != '' else ''), flush=True)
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


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--live', action='store_true')
    ap.add_argument('--report', default='')
    a = ap.parse_args()
    live = a.live
    tag = 'LIVE' if live else 'LOCAL'

    # ── A. repo-side ─────────────────────────────────────────────
    app = open(os.path.join(ROOT, 'app.js'), encoding='utf-8').read()
    idx = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    mm = re.search(r'var SAMPLE_AUDIO_MAP = \{(.*?)\n  \};', app, re.S)
    mp = {}
    for k, v in re.findall(r'    ("(?:[^"\\]|\\.)*"): "(audio/sample/[^"]+)"', mm.group(1) if mm else ''):
        mp[json.loads(k)] = v
    sample_files = sorted(f[:-4] for f in os.listdir(os.path.join(ROOT, 'audio/sample')) if f.endswith('.mp3'))
    check('repo: audio/sample = 342 MP3 files', len(sample_files) == 342, len(sample_files))
    check('repo: SAMPLE_AUDIO_MAP 342 keys → 342 unique files · all present on disk',
          len(mp) == 342 and len(set(mp.values())) == 342 and set(mp.values()) == set('audio/sample/%s.mp3' % s for s in sample_files),
          {'keys': len(mp), 'files': len(sample_files), 'missing': sorted(set('audio/sample/%s.mp3' % s for s in sample_files) - set(mp.values()))[:5]})
    vals = list(mp.values())
    sv_n = sum(1 for v in vals if re.search(r'/svx?-[^/]+\.mp3$', v))
    pt_n = sum(1 for v in vals if re.search(r'/(pt-[btd]-\d+-ex\d|px-p-\d+-ex\d)\.mp3$', v))
    check('repo: Survival 121 files (21 legacy + 100 new) · Patterns 114 files (14 legacy + 100 new) · other 107 legacy → 342',
          sv_n == 121 and pt_n == 114 and len(vals) - sv_n - pt_n == 107, {'sv': sv_n, 'pt': pt_n, 'other': len(vals) - sv_n - pt_n})
    legacy_probe = ['agua', 'hola', 'gracias', '¿Dónde está la facturación?',
                    'Tengo una reserva a nombre de Kim.', 'Ana es profesora.', '¿Podrías ayudarme un momento?',
                    'Me gustas mucho, de verdad.', '¿Cómo estás?', 'ya', 'el pan', 'la crema hidratante']
    legacy_ok = all(k in mp for k in legacy_probe) \
        and mp.get('agua') == 'audio/sample/snd-pr-01.mp3' \
        and mp.get('¿Dónde está la facturación?') == 'audio/sample/sv-airport-01.mp3' \
        and mp.get('Ana es profesora.') == 'audio/sample/pt-b-01-ex1.mp3' \
        and mp.get('Tengo una reserva a nombre de Kim.') == 'audio/sample/sv-hotel-01.mp3' \
        and mp.get('¿Podrías ayudarme un momento?') == 'audio/sample/pt-d-01-ex1.mp3' \
        and mp.get('Me gustas mucho, de verdad.') == 'audio/sample/rz-21.mp3'
    check('repo: legacy 142 entries intact (spot-check 12 legacy keys · 6 exact paths)', legacy_ok, [k for k in legacy_probe if k not in mp])
    new_probe = {'Vuelo a Madrid, por favor.': 'audio/sample/sv-airport-02.mp3',
                 '¿Me recomienda un bar por aquí?': 'audio/sample/svx-night-002.mp3',
                 '¿Dónde está el baño?': 'audio/sample/pt-b-03-ex1.mp3',
                 '¿Dónde están las llaves?': 'audio/sample/pt-b-03-ex2.mp3',
                 '¿Cómo voy a la catedral?': 'audio/sample/pt-t-03-ex1.mp3',
                 '¿Te importa si abro la ventana?': 'audio/sample/pt-d-03-ex1.mp3',
                 'Gracias por responderme tan cansado.': 'audio/sample/px-p-003-ex1.mp3',
                 'Encuentre la factura adjunta a este correo electrónico.': 'audio/sample/px-p-010-ex1.mp3',
                 '¿A qué hora llega el tren a Sevilla?': 'audio/sample/pt-t-11-ex1.mp3'}
    check('repo: new keys mapped (sv-airport-02 · svx-night-002 · pt-b-03-ex1/ex2 · pt-t-03-ex1 · pt-d-03-ex1 · px-p-003-ex1 · px-p-010-ex1 · pt-t-11-ex1)',
          all(mp.get(k) == v for k, v in new_probe.items()), {k: mp.get(k) for k in new_probe if mp.get(k) != v})
    shared_ok = mp.get('Un billete de ida y vuelta, por favor.') == 'audio/sample/vc-viaje-01-ex.mp3' \
        and mp.get('¿Tiene esto en otra talla?') == 'audio/sample/sv-shop-02.mp3' \
        and mp.get('Me llamo Jiho.') == 'audio/sample/tb-02-real.mp3' \
        and mp.get('¿Está incluido el desayuno?') == 'audio/sample/svx-hotel-004.mp3' \
        and mp.get('Soy de Corea del Sur.') == 'audio/sample/vc-verbos-01-ex.mp3'
    check('repo: shared-key slots kept — pt-t-09 ex2 → vc-viaje-01-ex.mp3 · pt-b-05 ex2 → new sv-shop-02.mp3 · pt-b-15 ex1 → tb-02-real.mp3 · pt-t-16 ex1 → new svx-hotel-004.mp3 · pt-b-17 ex2 → vc-verbos-01-ex.mp3',
          shared_ok, {k: mp.get(k) for k in ['Un billete de ida y vuelta, por favor.', '¿Tiene esto en otra talla?', 'Me llamo Jiho.', '¿Está incluido el desayuno?', 'Soy de Corea del Sur.']})
    check('repo: index.html loads ' + VER + ' · styles.css kept · id="vipPass" · privacy.html kept',
          ('<script src="%s"></script>' % VER) in idx and 'styles.css' in idx and 'id="vipPass"' in idx
          and os.path.exists(os.path.join(ROOT, 'privacy.html')), '')
    new_files = ['sv-airport-02', 'sv-shop-02', 'svx-immigration-002', 'svx-night-002', 'pt-b-03-ex1', 'pt-t-03-ex1', 'pt-d-03-ex1', 'px-p-003-ex1', 'pt-b-18-ex1']
    check('repo: new MP3 sizes ≥ 800 B (24 kHz mono 48 kbps)', all(os.path.getsize(os.path.join(ROOT, 'audio/sample', s + '.mp3')) >= 800 for s in new_files), new_files)
    md5s = [hashlib.md5(open(os.path.join(ROOT, 'audio/sample', s + '.mp3'), 'rb').read()).hexdigest() for s in sample_files]
    check('repo: 342 sample MP3 all distinct (md5 unique → 0 duplicate audio)', len(set(md5s)) == 342, {'files': len(md5s), 'unique': len(set(md5s))})

    from playwright.sync_api import sync_playwright
    srv = None
    if live:
        base = LIVE
    else:
        srv, port = start_server()
        base = 'http://127.0.0.1:%d/' % port

    HOOK = """
      window.__audioLog = [];
      (function(){
        var orig = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = function(){
          try { window.__audioLog.push({src: this.src || this.currentSrc, rate: this.playbackRate, t: Date.now()}); } catch(e){}
          return orig.apply(this, arguments);
        };
      })();
    """

    def hook(pg, bucket):
        pg.on('console', lambda m: bucket.append('console: ' + m.text[:200]) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: bucket.append('pageerror: ' + str(e)[:300]))

    def state(pg):
        return pg.evaluate("""() => { const s = window.MalPopES.sampleAudioState(); return { last: s.last, playing: s.playing,
            log: (window.__audioLog || []).slice(-1)[0] || null, logN: (window.__audioLog || []).length }; }""")

    def wait_audio(pg, suffix, rate=None, ms=6000, text=None):
        w = 0
        st = state(pg)
        while w < ms:
            l = st['last']
            if l and l['file'].endswith(suffix) and (rate is None or abs(l['rate'] - rate) < 1e-6) and (text is None or l['text'] == text):
                break
            pg.wait_for_timeout(150); w += 150
            st = state(pg)
        pg.wait_for_timeout(150)
        return state(pg)

    def overflow_metrics(pg, root):
        return pg.evaluate("""(root) => {
          const cards = Array.from(document.querySelectorAll(root + ' .card'));
          let cardOver = 0, btnOver = 0, nBtn = 0, bad = [];
          for (const c of cards) {
            if (c.scrollWidth > c.clientWidth + 1) cardOver++;
            const cr = c.getBoundingClientRect();
            for (const b of c.querySelectorAll('.actions button, .pat-ex-acts button')) {
              nBtn++;
              const r = b.getBoundingClientRect();
              if (r.right > cr.right + 1 || r.left < cr.left - 1) { btnOver++; if (bad.length < 3) bad.push(b.textContent.trim().slice(0, 12)); }
            }
          }
          return {w: document.documentElement.scrollWidth, vw: window.innerWidth, cards: cards.length, cardOver, nBtn, btnOver, bad};
        }""", root)

    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'])
        # ── B + C + D: desktop 1280 ─────────────────────────────
        c0 = b.new_context(viewport={'width': 1280, 'height': 900})
        c0.add_init_script(HOOK)
        e0 = []
        pg = c0.new_page(); hook(pg, e0)
        pg.goto(base + ('?qa=' + tag.lower() if live else ''), wait_until='networkidle')
        pg.wait_for_selector('.mode-tab', timeout=25000)
        script_src = pg.evaluate("() => Array.from(document.scripts).map(s => s.getAttribute('src') || '').filter(s => s.indexOf('app.js') === 0)[0]")
        check(tag + ': page loads ' + VER, script_src == VER, script_src)
        assets = pg.evaluate("""async () => {
          const M = MalPopES.sampleAudioMap || {};
          const vals = Array.from(new Set(Object.values(M)));
          const bad = []; let ok = 0;
          for (let i = 0; i < vals.length; i += 40) {
            const res = await Promise.all(vals.slice(i, i + 40).map(f => fetch(f, {cache: 'no-store'}).then(r => [f, r.status]).catch(e => [f, 0])));
            res.forEach(([f, s]) => { if (s === 200) ok++; else bad.push(f + ':' + s); });
          }
          return {n: vals.length, ok, bad: bad.slice(0, 5), keys: Object.keys(M).length};
        }""")
        check(tag + ': all 342 sample MP3 HTTP 200 (incl. +200 new)', assets['n'] == 342 and assets['ok'] == 342 and not assets['bad'] and assets['keys'] == 342,
              {'ok': assets['ok'], 'n': assets['n'], 'keys': assets['keys'], 'bad': assets['bad']})

        # Survival: new sample card sv-airport-02 on first page
        pg.evaluate("() => MalPopES.showTab('survival')")
        pg.wait_for_selector('#survList .surv-card[data-id="sv-airport-02"]', timeout=25000)
        pg.click('#survList .surv-card[data-id="sv-airport-02"] .actions .act-primary')
        st = wait_audio(pg, '/sv-airport-02.mp3', rate=1.0)
        ok = bool(st['playing']) and st['playing']['file'].endswith('/sv-airport-02.mp3') and abs(st['playing']['rate'] - 1.0) < 1e-6
        check(tag + ': Survival sv-airport-02 Listen → <audio> audio/sample/sv-airport-02.mp3 1.0x playing', ok, st['playing'])
        pg.click('#survList .surv-card[data-id="sv-airport-02"] .actions .act-soft')
        st2 = wait_audio(pg, '/sv-airport-02.mp3', rate=0.8)
        check(tag + ': Survival sv-airport-02 Slow → same MP3 at 0.8x playbackRate',
              bool(st2['playing']) and st2['playing']['file'].endswith('/sv-airport-02.mp3') and abs(st2['playing']['rate'] - 0.8) < 1e-6, st2['playing'])
        # loop 3x 1.0 → 0.8 → 1.0 on sv-airport-02
        pg.evaluate("() => { window.__audioLog.length = 0; }")
        pg.click('#survList .surv-card[data-id="sv-airport-02"] .actions .act-loop')
        pg.wait_for_function("() => window.__audioLog.length >= 3", timeout=20000)
        rates = [round(x['rate'], 2) for x in pg.evaluate("() => window.__audioLog.slice(0, 3)")]
        srcs = [x['src'].split('/')[-1] for x in pg.evaluate("() => window.__audioLog.slice(0, 3)")]
        check(tag + ': Survival sv-airport-02 🔁 3회 루프 → same MP3 1.0 → 0.8 → 1.0', rates == [1.0, 0.8, 1.0] and srcs == ['sv-airport-02.mp3'] * 3, {'rates': rates, 'srcs': srcs})
        pg.click('#survList .surv-card[data-id="sv-airport-02"] .actions .act-loop'); pg.wait_for_timeout(250)
        pg.evaluate("() => MalPopES.stopSampleAudio()")
        # survival ext situation: immigration svx-immigration-002
        pg.wait_for_function("() => MalPopES.survivalData().items.length === 3000", timeout=30000)
        pg.click('#survPills [data-surv-cat="immigration"]')
        pg.wait_for_selector('#survList .surv-card[data-id="svx-immigration-002"]', timeout=20000)
        pg.click('#survList .surv-card[data-id="svx-immigration-002"] .actions .act-primary')
        st3 = wait_audio(pg, '/svx-immigration-002.mp3', rate=1.0)
        check(tag + ': Survival immigration svx-immigration-002 Listen → audio/sample/svx-immigration-002.mp3 playing',
              bool(st3['playing']) and st3['playing']['file'].endswith('/svx-immigration-002.mp3') and abs(st3['playing']['rate'] - 1.0) < 1e-6, st3['playing'])
        # survival shop sv-shop-02 (the key shared with pt-b-05 ex1)
        pg.click('#survPills [data-surv-cat="shop"]')
        pg.wait_for_selector('#survList .surv-card[data-id="sv-shop-02"]', timeout=20000)
        pg.click('#survList .surv-card[data-id="sv-shop-02"] .actions .act-primary')
        st4 = wait_audio(pg, '/sv-shop-02.mp3', rate=1.0, text='¿Tiene esto en otra talla?')
        check(tag + ': Survival shop sv-shop-02 Listen → audio/sample/sv-shop-02.mp3 (text ¿Tiene esto en otra talla?)',
              bool(st4['playing']) and st4['playing']['file'].endswith('/sv-shop-02.mp3') and st4['playing']['text'] == '¿Tiene esto en otra talla?', st4['playing'])
        # guest Pro lock kept: sv-airport-06 (PRO) locked on survival all
        pg.click('#survPills [data-surv-cat="all"]'); pg.wait_for_timeout(300)
        pg.wait_for_selector('#survList .surv-card[data-id="sv-airport-06"]', timeout=20000)
        locked06 = pg.evaluate("() => !!document.querySelector('#survList .surv-card[data-id=\"sv-airport-06\"].is-locked')")
        ispro_guest = pg.evaluate("() => MalPopES.state.pro")
        check(tag + ': PRO survival sv-airport-06 stays locked for guests (guest Pro lock kept, state.pro false)',
              locked06 and ispro_guest is False, {'locked06': locked06, 'pro': ispro_guest})

        # Patterns: new SAMPLE pt-b-03 ex1/ex2
        pg.evaluate("() => MalPopES.showTab('patterns')")
        pg.wait_for_selector('#patList .pat-card[data-id="pt-b-03"]', timeout=25000)
        pg.click('#patList .pat-card[data-id="pt-b-03"] .pat-ex:nth-child(1) .act-primary')
        st5 = wait_audio(pg, '/pt-b-03-ex1.mp3', rate=1.0)
        check(tag + ': Patterns pt-b-03 ex1 Listen → <audio> audio/sample/pt-b-03-ex1.mp3 playing',
              bool(st5['playing']) and st5['playing']['file'].endswith('/pt-b-03-ex1.mp3') and st5['playing']['text'] == '¿Dónde está el baño?', st5['playing'])
        pg.wait_for_timeout(200)
        pg.click('#patList .pat-card[data-id="pt-b-03"] .pat-ex:nth-child(2) .act-primary')
        st6 = wait_audio(pg, '/pt-b-03-ex2.mp3', rate=1.0)
        check(tag + ': Patterns pt-b-03 ex2 Listen → audio/sample/pt-b-03-ex2.mp3',
              bool(st6['playing']) and st6['playing']['file'].endswith('/pt-b-03-ex2.mp3') and st6['playing']['text'] == '¿Dónde están las llaves?', st6['playing'])
        # pt-b-05 ex2 → shared new survival MP3 sv-shop-02.mp3 · ex1 → its own new clip pt-b-05-ex1.mp3
        pg.click('#patList .pat-card[data-id="pt-b-05"] .pat-ex:nth-child(2) .act-primary')
        st7 = wait_audio(pg, '/sv-shop-02.mp3', rate=1.0)
        check(tag + ': pt-b-05 ex2 (¿Tiene esto en otra talla?) keeps shared new Survival MP3 → sv-shop-02.mp3',
              bool(st7['playing']) and st7['playing']['file'].endswith('/sv-shop-02.mp3') and st7['playing']['text'] == '¿Tiene esto en otra talla?', st7['playing'])
        pg.click('#patList .pat-card[data-id="pt-b-05"] .pat-ex:nth-child(1) .act-primary')
        st7b = wait_audio(pg, '/pt-b-05-ex1.mp3', rate=1.0)
        check(tag + ': pt-b-05 ex1 Listen → audio/sample/pt-b-05-ex1.mp3',
              bool(st7b['playing']) and st7b['playing']['file'].endswith('/pt-b-05-ex1.mp3') and st7b['playing']['text'] == '¿Tiene una mesa para dos?', st7b['playing'])
        # travel level: pt-t-03 ex1 then pt-t-09 ex2 (shared legacy key vc-viaje-01-ex.mp3)
        pg.click('#patPills [data-pat-level="travel"]')
        pg.wait_for_selector('#patList .pat-card[data-id="pt-t-03"]', timeout=20000)
        pg.click('#patList .pat-card[data-id="pt-t-03"] .pat-ex:nth-child(1) .act-primary')
        st8 = wait_audio(pg, '/pt-t-03-ex1.mp3', rate=1.0)
        check(tag + ': Patterns travel pt-t-03 ex1 Listen → audio/sample/pt-t-03-ex1.mp3',
              bool(st8['playing']) and st8['playing']['file'].endswith('/pt-t-03-ex1.mp3'), st8['playing'])
        pg.click('#patMore'); pg.wait_for_selector('#patList .pat-card[data-id="pt-t-09"]', timeout=20000)
        pg.click('#patList .pat-card[data-id="pt-t-09"] .pat-ex:nth-child(2) .act-primary')
        st9 = wait_audio(pg, '/vc-viaje-01-ex.mp3', rate=1.0)
        check(tag + ': pt-t-09 ex2 keeps legacy shared MP3 → vc-viaje-01-ex.mp3',
              bool(st9['playing']) and st9['playing']['file'].endswith('/vc-viaje-01-ex.mp3'), st9['playing'])
        # daily level: pt-d-03 ex1
        pg.click('#patPills [data-pat-level="daily"]')
        pg.wait_for_selector('#patList .pat-card[data-id="pt-d-03"]', timeout=20000)
        pg.click('#patList .pat-card[data-id="pt-d-03"] .pat-ex:nth-child(1) .act-primary')
        st10 = wait_audio(pg, '/pt-d-03-ex1.mp3', rate=1.0)
        check(tag + ': Patterns daily pt-d-03 ex1 Listen → audio/sample/pt-d-03-ex1.mp3',
              bool(st10['playing']) and st10['playing']['file'].endswith('/pt-d-03-ex1.mp3'), st10['playing'])
        # polite level: px-p-003 ex1
        pg.click('#patPills [data-pat-level="polite"]')
        pg.wait_for_selector('#patList .pat-card[data-id="px-p-003"]', timeout=20000)
        pg.click('#patList .pat-card[data-id="px-p-003"] .pat-ex:nth-child(1) .act-primary')
        st11 = wait_audio(pg, '/px-p-003-ex1.mp3', rate=1.0)
        check(tag + ': Patterns polite px-p-003 ex1 Listen → audio/sample/px-p-003-ex1.mp3',
              bool(st11['playing']) and st11['playing']['file'].endswith('/px-p-003-ex1.mp3'), st11['playing'])

        # PRO pattern pt-b-11: locked for guest → unlock via Pro record → plays
        pg.click('#patPills [data-pat-level="beginner"]')
        pg.wait_for_selector('#patList .pat-card[data-id="pt-b-03"]', timeout=20000)
        pg.click('#patMore'); pg.wait_for_selector('#patList .pat-card[data-id="pt-b-11"]', timeout=20000)
        locked11 = pg.evaluate("() => !!document.querySelector('#patList .pat-card[data-id=\"pt-b-11\"].is-locked')")
        pg.evaluate("(v) => { try { localStorage.setItem('malpop_es_pro_v1', v); } catch (e) {} }", PRO_VAL)
        pg.reload(wait_until='networkidle')
        pg.wait_for_selector('.mode-tab', timeout=25000)
        pg.evaluate("() => MalPopES.showTab('patterns')")
        pg.wait_for_selector('#patList .pat-card[data-id="pt-b-03"]', timeout=25000)
        pg.click('#patMore'); pg.wait_for_selector('#patList .pat-card[data-id="pt-b-11"]', timeout=20000)
        unlocked11 = pg.evaluate("() => MalPopES.state.pro && !document.querySelector('#patList .pat-card[data-id=\"pt-b-11\"].is-locked')")
        check(tag + ': pt-b-11 PRO card locked for guest · unlocked with Pro record (malpop_es_pro_v1=1)', locked11 and unlocked11, {'guestLocked': locked11, 'proUnlocked': unlocked11})
        pg.click('#patList .pat-card[data-id="pt-b-11"] .pat-ex:nth-child(1) .act-primary')
        st12 = wait_audio(pg, '/pt-b-11-ex1.mp3', rate=1.0)
        check(tag + ': Patterns PRO pt-b-11 ex1 Listen → audio/sample/pt-b-11-ex1.mp3 playing',
              bool(st12['playing']) and st12['playing']['file'].endswith('/pt-b-11-ex1.mp3'), st12['playing'])
        # pt-b-17 (PRO, pro record on): ex1 new pt-b-17-ex1.mp3 · ex2 shared legacy vc-verbos-01-ex.mp3
        pg.click('#patMore'); pg.wait_for_selector('#patList .pat-card[data-id="pt-b-17"]', timeout=20000)
        pg.click('#patList .pat-card[data-id="pt-b-17"] .pat-ex:nth-child(1) .act-primary')
        st13 = wait_audio(pg, '/pt-b-17-ex1.mp3', rate=1.0)
        check(tag + ': Patterns PRO pt-b-17 ex1 Listen → audio/sample/pt-b-17-ex1.mp3',
              bool(st13['playing']) and st13['playing']['file'].endswith('/pt-b-17-ex1.mp3'), st13['playing'])
        pg.click('#patList .pat-card[data-id="pt-b-17"] .pat-ex:nth-child(2) .act-primary')
        st14 = wait_audio(pg, '/vc-verbos-01-ex.mp3', rate=1.0)
        check(tag + ': pt-b-17 ex2 (Soy de Corea del Sur.) keeps legacy shared MP3 → vc-verbos-01-ex.mp3',
              bool(st14['playing']) and st14['playing']['file'].endswith('/vc-verbos-01-ex.mp3'), st14['playing'])

        # Preserved counts (Pro record on → full data)
        pg.evaluate("() => new Promise(res => MalPopES.ensureAllExt(() => res()))")
        pg.wait_for_function("() => MalPopES.gsIndex().length === 16050", timeout=60000)
        pg.wait_for_timeout(300)
        cnt = pg.evaluate("""() => ({ idx: MalPopES.gsIndex().length, counts: MalPopES.counts(), totals: MalPopES.totals(),
            pat: MalPopES.patternsData().items.length, sv: MalPopES.survivalData().items.length,
            patS: MalPopES.patternsData().items.filter(x => x.tier === 'sample').length,
            svS: MalPopES.survivalData().items.filter(x => x.tier === 'sample').length })""")
        okc = cnt['idx'] == 16050 and cnt['counts'] == {'pr': 50, 'voc': 7000, 'pat': 4300, 'surv': 3000, 'dial': 400, 'tb': 300, 'vb': 100, 'rz': 200, 'glue': 200, 'biz': 200, 'hum': 300} and cnt['totals']['total'] == 16050 and cnt['pat'] == 4300 and cnt['sv'] == 3000 and cnt['patS'] == 60 and cnt['svS'] == 190
        check(tag + ' 보존: search index 16,050 · Vocab 7,000 · Patterns 4,300 (60 SAMPLE) · Survival 3,000 (190 SAMPLE) · totals 16,050', okc, cnt)

        # Desktop layout
        pg.click('#patPills [data-pat-level="all"]'); pg.wait_for_timeout(300)
        dm = overflow_metrics(pg, '#patList')
        check(tag + ' desktop 1280: Patterns — no horizontal overflow · buttons inside card · 0 console errors',
              dm['w'] <= dm['vw'] + 1 and dm['cardOver'] == 0 and dm['btnOver'] == 0 and not e0, {'m': dm, 'errs': e0[:2]})
        pg.evaluate("() => MalPopES.showTab('survival')")
        pg.wait_for_selector('#survList .surv-card[data-id="sv-airport-02"]', timeout=25000)
        dm2 = overflow_metrics(pg, '#survList')
        check(tag + ' desktop 1280: Survival — no horizontal overflow · buttons inside card',
              dm2['w'] <= dm2['vw'] + 1 and dm2['cardOver'] == 0 and dm2['btnOver'] == 0, dm2)
        c0.close()

        # ── E. mobile widths (fresh guest context: Pro locked) ──
        for W, H in ((390, 844), (360, 780), (320, 640)):
            ctx = b.new_context(viewport={'width': W, 'height': H}, is_mobile=True, has_touch=True)
            ctx.add_init_script(HOOK)
            e = []
            m = ctx.new_page(); hook(m, e)
            m.goto(base + ('?qa=' + tag.lower() + str(W) if live else ''), wait_until='networkidle')
            m.wait_for_selector('.mode-tab', timeout=25000)
            m.evaluate("() => MalPopES.showTab('survival')")
            m.wait_for_selector('#survList .surv-card[data-id="sv-airport-02"]', timeout=25000)
            s1 = overflow_metrics(m, '#survList')
            m.wait_for_function("() => MalPopES.survivalData().items.length === 3000", timeout=30000)
            m.click('#survPills [data-surv-cat="shop"]')
            m.wait_for_selector('#survList .surv-card[data-id="sv-shop-02"]', timeout=20000)
            s2 = overflow_metrics(m, '#survList')
            m.evaluate("() => MalPopES.showTab('patterns')")
            m.wait_for_selector('#patList .pat-card[data-id="pt-b-03"]', timeout=25000)
            p1 = overflow_metrics(m, '#patList')
            okw = all(x['w'] <= x['vw'] + 1 and x['cardOver'] == 0 and x['btnOver'] == 0 for x in (s1, s2, p1)) and not e
            check(tag + ' mobile %d: new Survival + Patterns cards — no overflow · buttons never clip (n=%d/%d/%d) · console 0' % (W, s1['nBtn'], s2['nBtn'], p1['nBtn']),
                  okw, {'airport': {k: s1[k] for k in ('w', 'vw', 'cardOver', 'nBtn', 'btnOver', 'bad')},
                        'shop': {k: s2[k] for k in ('w', 'vw', 'cardOver', 'nBtn', 'btnOver', 'bad')},
                        'patterns': {k: p1[k] for k in ('w', 'vw', 'cardOver', 'nBtn', 'btnOver', 'bad')}, 'errs': e[:2]})
            if W == 390:
                m.evaluate("() => MalPopES.showTab('survival')")
                m.click('#survPills [data-surv-cat="all"]')
                m.wait_for_selector('#survList .surv-card[data-id="sv-airport-02"]', timeout=25000)
                m.click('#survList .surv-card[data-id="sv-airport-02"] .actions .act-primary')
                stm = wait_audio(m, '/sv-airport-02.mp3', rate=1.0)
                check(tag + ' mobile 390: sv-airport-02 Listen → audio/sample/sv-airport-02.mp3 playing',
                      bool(stm['playing']) and stm['playing']['file'].endswith('/sv-airport-02.mp3'), stm['playing'])
                m.evaluate("() => MalPopES.showTab('patterns')")
                m.wait_for_selector('#patList .pat-card[data-id="pt-b-03"]', timeout=25000)
                m.click('#patList .pat-card[data-id="pt-b-03"] .pat-ex:nth-child(1) .act-primary')
                stm2 = wait_audio(m, '/pt-b-03-ex1.mp3', rate=1.0)
                check(tag + ' mobile 390: pt-b-03 ex1 Listen → audio/sample/pt-b-03-ex1.mp3 playing',
                      bool(stm2['playing']) and stm2['playing']['file'].endswith('/pt-b-03-ex1.mp3'), stm2['playing'])
            ctx.close()
        b.close()
    if srv:
        srv.shutdown()

    ok = sum(1 for _, o, _ in results if o)
    total = len(results)
    head = 'MalPop Spanish · +200 core MP3 (342 clips) · %s QA — %d/%d PASS · %s' % (tag, ok, total, time.strftime('%Y-%m-%d %H:%M:%S'))
    rp = a.report or os.path.join(OUTDIR, 'report_core200_%s.txt' % ('live' if live else 'local'))
    lines = [head, ''] + [('PASS ' if o else 'FAIL ') + n + ((' — ' + str(d)) if d != '' else '') for n, o, d in results]
    os.makedirs(os.path.dirname(rp), exist_ok=True)
    open(rp, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    print('\n' + head)
    print('report →', rp)
    return ok == total


if __name__ == '__main__':
    sys.exit(0 if main() else 1)
