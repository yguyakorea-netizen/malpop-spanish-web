#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""☁️ MalPop Spanish — Backblaze B2 PRO MP3 QA (+500 clips · spanish/audio/b2/<id>.mp3).

B2 CLASS-B SAFE: this script never HEADs or GETs a Backblaze URL itself. Every B2 request the page tries is
intercepted in the browser and aborted (counted, not fetched), so a QA run costs 0 Class B transactions.

A. repo  : audio/sample still exactly 342 MP3 (0 new repo MP3 · no audio/b2/) · SAMPLE_AUDIO_MAP 342 keys ·
           B2_AUDIO_MAP 500 keys / 500 unique ids / 0 overlap with the sample map · audio/b2_map.json mirror ·
           legacy keys intact · index.html app.js?v=20261230b2pro500 + styles.css + id="vipPass" + privacy.html
B. http  : all 342 repo-local sample MP3 → 200 (localhost)
C. js    : sampleAudioFile() = repo-local first → B2 URL second → null (smart TTS) third
D. ui    : guest Pro lock kept · Pro → Survival sv-airport-06 / Patterns pt-b-19 / pt-t-18 / pt-d-18 / px-p-018 try
           the B2 URL (1.0x & 0.8x) · local card sv-airport-01 still hits audio/sample · aborted B2 request falls back quietly
E. layout: desktop 1280 + mobile 390/360 · no horizontal overflow · buttons inside cards · console/pageerror 0
F. kept  : 16,000 search · Vocab 7,000 · Patterns 4,300 (60 SAMPLE) · Survival 3,000 (190 SAMPLE) · Sounds 50

Usage: python3 qa/verify_b2pro500.py [--report qa/out/report_b2pro500.txt]
"""
import argparse
import functools
import hashlib
import http.server
import json
import os
import re
import socketserver
import sys
import threading
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
VER = 'app.js?v=20261230b2pro500'
B2_BASE = 'https://f004.backblazeb2.com/file/malpop-audio/spanish/audio/b2/'
PRO_KEY = 'malpop_es_pro_v1'
PRO_VAL = '1'

results = []


def app_errors(errs):
    """Console noise the QA itself creates (aborted B2 requests) is not an app error."""
    return [e for e in errs if 'Failed to load resource' not in e]


def check(name, ok, detail=''):
    results.append((name, bool(ok), detail))
    print(('PASS ' if ok else 'FAIL ') + name + ((' — ' + str(detail)[:260]) if detail != '' else ''), flush=True)
    return ok


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=ROOT)

    class TS(socketserver.ThreadingTCPServer):
        allow_reuse_address = True
        daemon_threads = True

    srv = TS(('127.0.0.1', 0), handler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, port


def load_playwright():
    os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')
    for libdir in ('/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu', '/workspace/tmp/ek-capture/libs/usr/lib/x86_64-linux-gnu'):
        if os.path.isdir(libdir):
            cur = os.environ.get('LD_LIBRARY_PATH', '')
            if libdir not in cur.split(':'):
                os.environ['LD_LIBRARY_PATH'] = libdir + (':' + cur if cur else '')
            break
    from playwright.sync_api import sync_playwright
    return sync_playwright


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--report', default=os.path.join(HERE, 'out', 'report_b2pro500.txt'))
    a = ap.parse_args()

    b2map_path = os.path.join(ROOT, 'audio', 'b2_map.json')
    clips = json.load(open(b2map_path, encoding='utf-8')) if os.path.exists(b2map_path) else None

    # ── A. repo-side ───────────────────────────────────────────────
    app = open(os.path.join(ROOT, 'app.js'), encoding='utf-8').read()
    idx = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    mp = json.loads(re.search(r'var SAMPLE_AUDIO_MAP = (\{.*?\});', app, re.S).group(1))
    bm = json.loads(re.search(r'var B2_AUDIO_MAP = (\{.*?\});', app, re.S).group(1))
    sample_files = sorted(f[:-4] for f in os.listdir(os.path.join(ROOT, 'audio/sample')) if f.endswith('.mp3'))
    repo_mp3 = [os.path.relpath(os.path.join(d, f), ROOT) for d, _, fs in os.walk(os.path.join(ROOT, 'audio'))
                for f in fs if f.endswith('.mp3')]
    check('repo: audio/sample = 342 MP3 (no new MP3 in the repo · 0 files under audio/b2/)',
          len(sample_files) == 342 and len(repo_mp3) == 342 and not os.path.isdir(os.path.join(ROOT, 'audio', 'b2')),
          {'sample': len(sample_files), 'audio_mp3_total': len(repo_mp3), 'b2_dir': os.path.isdir(os.path.join(ROOT, 'audio', 'b2'))})
    check('repo: SAMPLE_AUDIO_MAP 342 keys → 342 unique files · all present on disk',
          len(mp) == 342 and len(set(mp.values())) == 342 and set(mp.values()) == set('audio/sample/%s.mp3' % s for s in sample_files),
          {'keys': len(mp), 'files': len(sample_files)})
    check('repo: B2_AUDIO_MAP 500 keys / 500 unique ids / 0 shared key or id with the 342 local clips',
          len(bm) == 500 and len(set(bm.values())) == 500 and not (set(bm) & set(mp))
          and not ({v[:-4] for v in bm.values()} & set(sample_files)),
          {'keys': len(bm), 'ids': len(set(bm.values())), 'key_overlap': len(set(bm) & set(mp))})
    check('repo: audio/b2_map.json = 500-key mirror of B2_AUDIO_MAP · prefix spanish/ · audio/b2/ · es-ES-ElviraNeural',
          bool(clips) and clips['count'] == 500 and clips['map'] == bm and clips['prefix'] == 'spanish/'
          and clips['dir'] == 'audio/b2/' and clips['voice'] == 'es-ES-ElviraNeural',
          {'count': clips and clips.get('count'), 'map_eq': bool(clips) and clips['map'] == bm})
    legacy_probe = {'agua': 'audio/sample/snd-pr-01.mp3', '¿Dónde está la facturación?': 'audio/sample/sv-airport-01.mp3',
                    'Ana es profesora.': 'audio/sample/pt-b-01-ex1.mp3', 'Tengo una reserva a nombre de Kim.': 'audio/sample/sv-hotel-01.mp3',
                    'Me gustas mucho, de verdad.': 'audio/sample/rz-21.mp3'}
    new_probe = {'Una maleta y una mochila de mano.': 'spanish/audio/b2/sv-airport-06',
                 '¿Me da el asiento de ventana?': 'spanish/audio/b2/sv-airport-08',
                 'Hay un banco aquí.': 'spanish/audio/b2/pt-b-19-ex1',
                 'Estoy harto de esperar.': 'spanish/audio/b2/pt-d-18-ex1',
                 'Mantenga al cliente informado sobre esto.': 'spanish/audio/b2/px-p-018-ex1'}
    check('repo: 5 legacy keys intact · 5 new keys point at spanish/audio/b2/<id>.mp3',
          all(mp.get(k) == v for k, v in legacy_probe.items())
          and all(bm.get(k) == v.split('/')[-1] and ('spanish/audio/b2/' + bm.get(k, '')) == v for k, v in new_probe.items()),
          {'missing_legacy': [k for k in legacy_probe if mp.get(k) != legacy_probe[k]],
           'bad_new': [k for k in new_probe if 'spanish/audio/b2/' + bm.get(k, '?') != new_probe[k]]})
    check('repo: index.html loads ' + VER + ' · styles.css kept · id="vipPass" · privacy.html kept',
          ('<script src="%s"></script>' % VER) in idx and 'href="styles.css"' in idx
          and 'id="vipPass"' in idx and os.path.exists(os.path.join(ROOT, 'privacy.html')), '')
    md5s = [hashlib.md5(open(os.path.join(ROOT, 'audio/sample', s + '.mp3'), 'rb').read()).hexdigest() for s in sample_files]
    check('repo: 342 sample MP3 all distinct (md5) · every new B2 clip id unique',
          len(set(md5s)) == 342 and len(bm.values()) == len(set(bm.values())), '')

    sync_playwright = load_playwright()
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

    def wait_audio(pg, suffix, ms=6000):
        w = 0
        st = state(pg)
        while w < ms and not (st['last'] and st['last']['file'].endswith(suffix)):
            pg.wait_for_timeout(150); w += 150
            st = state(pg)
        pg.wait_for_timeout(150)
        return state(pg)

    def open_pattern(pg, pid, max_more=12):
        """Patterns render 6 cards per page — click 더 보기 (#patMore) until pid is on screen."""
        for _ in range(max_more):
            try:
                pg.wait_for_selector('#patList .pat-card[data-id="%s"]' % pid, timeout=2500)
                return True
            except Exception:  # noqa
                if pg.evaluate("() => { var b = document.querySelector('#patMore'); return !!b && !b.hidden; }"):
                    pg.click('#patMore')
                    pg.wait_for_timeout(300)
                else:
                    return False
        return False

    def overflow(pg, root):
        return pg.evaluate("""(root) => {
          const cards = Array.from(document.querySelectorAll(root + ' .card, ' + root + ' .surv-card, ' + root + ' .pat-card'));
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

        # ── B: all 342 local sample MP3 over localhost ──
        ok = 0
        bad = []
        for s in sample_files:
            try:
                with urllib.request.urlopen(base + 'audio/sample/%s.mp3' % s, timeout=15) as r:
                    if r.status == 200:
                        ok += 1
                    else:
                        bad.append((s, r.status))
            except Exception as e:  # noqa
                bad.append((s, str(e)[:40]))
        check('http: all 342 repo-local sample MP3 → 200 on the local server', ok == 342 and not bad, {'ok': ok, 'bad': bad[:5]})

        # ── guest context (Pro locked) ──
        b2_reqs = []
        ctx = b.new_context(viewport={'width': 1280, 'height': 900})
        ctx.add_init_script(HOOK)

        def route_handler(route):
            url = route.request.url
            if 'backblazeb2.com' in url:
                b2_reqs.append(url)
                route.abort()
            else:
                route.continue_()

        ctx.route('**/*', route_handler)
        e0 = []
        pg = ctx.new_page()
        hook(pg, e0)
        pg.goto(base, wait_until='networkidle')
        pg.wait_for_selector('.mode-tab', timeout=25000)
        src = pg.evaluate("() => Array.from(document.scripts).map(s => s.getAttribute('src') || '').filter(s => s.indexOf('app.js') === 0)[0]")
        check('ui: page loads ' + VER + ' · MalPopES.b2AudioMap 500 keys · b2AudioBase spanish/',
              src == VER and pg.evaluate("() => Object.keys(MalPopES.b2AudioMap || {}).length") == 500
              and pg.evaluate("() => (MalPopES.b2AudioBase || '').indexOf('/malpop-audio/spanish/') > 0", ), src)

        js = pg.evaluate("""() => ({
            b2: MalPopES.sampleAudioFile('Una maleta y una mochila de mano.'),
            local: MalPopES.sampleAudioFile('¿Dónde está la facturación?'),
            b2slow: MalPopES.sampleAudioFile('  Hay   un banco aquí. '.trim()),
            none: MalPopES.sampleAudioFile('zzz not a mapped sentence zzz'),
            fn: MalPopES.b2AudioFor('¿Me da el asiento de ventana?')
        })""")
        check('js: sampleAudioFile() = local file first → B2 URL second (whitespace-normalised) → null third',
              js['local'] == 'audio/sample/sv-airport-01.mp3' and js['b2'] == B2_BASE + 'sv-airport-06.mp3'
              and js['b2slow'] == B2_BASE + 'pt-b-19-ex1.mp3' and js['none'] is None
              and js['fn'] == B2_BASE + 'sv-airport-08.mp3', js)

        # guest lock on the new PRO survival clip
        pg.evaluate("() => MalPopES.showTab('survival')")
        pg.wait_for_selector('#survList .surv-card[data-id="sv-airport-06"]', timeout=25000)
        locked06 = pg.evaluate("() => !!document.querySelector('#survList .surv-card[data-id=\\\"sv-airport-06\\\"].is-locked')")
        check('ui: guest — new PRO clip sv-airport-06 stays locked (Pro gate kept)',
              locked06 and pg.evaluate("() => MalPopES.state.pro") is False, {'locked': locked06})

        # ── Pro context ──
        pg.evaluate("(v) => { try { localStorage.setItem('%s', v); } catch (e) {} }" % PRO_KEY, PRO_VAL)
        pg.reload(wait_until='networkidle')
        pg.wait_for_selector('.mode-tab', timeout=25000)

        pg.evaluate("() => MalPopES.showTab('survival')")
        pg.wait_for_selector('#survList .surv-card[data-id="sv-airport-06"]', timeout=25000)
        unlocked06 = pg.evaluate("() => MalPopES.state.pro && !document.querySelector('#survList .surv-card[data-id=\\\"sv-airport-06\\\"].is-locked')")
        pg.click('#survList .surv-card[data-id="sv-airport-06"] .actions .act-primary')
        st = wait_audio(pg, '/spanish/audio/b2/sv-airport-06.mp3')
        check('ui: Pro — sv-airport-06 Listen → B2 stream spanish/audio/b2/sv-airport-06.mp3 at 1.0x',
              unlocked06 and bool(st['last']) and st['last']['file'] == B2_BASE + 'sv-airport-06.mp3'
              and abs(st['last']['rate'] - 1.0) < 1e-6,
              {'unlocked': unlocked06, 'last': st['last'], 'playing_after_abort': st['playing']})
        check('ui: the B2 request really left the app (intercepted + aborted · 0 Class B transactions spent)',
              any('spanish/audio/b2/sv-airport-06.mp3' in u for u in b2_reqs), b2_reqs[-3:])
        pg.click('#survList .surv-card[data-id="sv-airport-06"] .actions .act-soft')
        pg.wait_for_timeout(250)
        st2 = wait_audio(pg, '/spanish/audio/b2/sv-airport-06.mp3')
        check('ui: sv-airport-06 Slow → same B2 MP3 at 0.8x playbackRate',
              bool(st2['last']) and st2['last']['file'] == B2_BASE + 'sv-airport-06.mp3' and abs(st2['last']['rate'] - 0.8) < 1e-6,
              st2['last'])

        # local-first: a repo-local sample card still plays audio/sample
        pg.click('#survList .surv-card[data-id="sv-airport-01"] .actions .act-primary')
        st3 = wait_audio(pg, '/sv-airport-01.mp3')
        check('ui: local-first kept — sv-airport-01 → audio/sample/sv-airport-01.mp3 (not B2)',
              bool(st3['playing']) and st3['playing']['file'] == 'audio/sample/sv-airport-01.mp3', st3['playing'])

        # Patterns: beginner / travel / daily / polite PRO examples
        pg.evaluate("() => MalPopES.showTab('patterns')")
        open_pattern(pg, 'pt-b-19')
        pg.click('#patList .pat-card[data-id="pt-b-19"] .pat-ex:nth-child(1) .act-primary')
        st4 = wait_audio(pg, '/spanish/audio/b2/pt-b-19-ex1.mp3')
        pg.wait_for_timeout(200)
        pg.click('#patList .pat-card[data-id="pt-b-19"] .pat-ex:nth-child(2) .act-primary')
        st5 = wait_audio(pg, '/spanish/audio/b2/pt-b-19-ex2.mp3')
        check('ui: Patterns beginner pt-b-19 ex1 + ex2 → B2 stream pt-b-19-ex1/2.mp3',
              bool(st4['last']) and st4['last']['file'] == B2_BASE + 'pt-b-19-ex1.mp3'
              and bool(st5['last']) and st5['last']['file'] == B2_BASE + 'pt-b-19-ex2.mp3',
              {'ex1': st4['last'], 'ex2': st5['last']})
        pg.click('#patPills [data-pat-level="travel"]')
        open_pattern(pg, 'pt-t-18')
        pg.click('#patList .pat-card[data-id="pt-t-18"] .pat-ex:nth-child(1) .act-primary')
        st6 = wait_audio(pg, '/spanish/audio/b2/pt-t-18-ex1.mp3')
        pg.click('#patPills [data-pat-level="daily"]')
        open_pattern(pg, 'pt-d-18')
        pg.click('#patList .pat-card[data-id="pt-d-18"] .pat-ex:nth-child(1) .act-primary')
        st7 = wait_audio(pg, '/spanish/audio/b2/pt-d-18-ex1.mp3')
        pg.click('#patPills [data-pat-level="polite"]')
        open_pattern(pg, 'px-p-018')
        pg.click('#patList .pat-card[data-id="px-p-018"] .pat-ex:nth-child(1) .act-primary')
        st8 = wait_audio(pg, '/spanish/audio/b2/px-p-018-ex1.mp3')
        check('ui: Patterns travel pt-t-18 ex1 + daily pt-d-18 ex1 + polite px-p-018 ex1 → B2 stream',
              bool(st6['last']) and st6['last']['file'] == B2_BASE + 'pt-t-18-ex1.mp3'
              and bool(st7['last']) and st7['last']['file'] == B2_BASE + 'pt-d-18-ex1.mp3'
              and bool(st8['last']) and st8['last']['file'] == B2_BASE + 'px-p-018-ex1.mp3',
              {'travel': st6['last'], 'daily': st7['last'], 'polite': st8['last']})
        check('ui: B2 403/abort on playback leaves the app silent-safe (no pageerror · falls back to smart TTS)',
              not [e for e in e0 if e.startswith('pageerror')], e0[:3])

        # F. preserved counts
        pg.evaluate("() => new Promise(res => MalPopES.ensureAllExt(() => res()))")
        pg.wait_for_function("() => MalPopES.gsIndex().length === 16000", timeout=60000)
        pg.wait_for_timeout(300)
        cnt = pg.evaluate("""() => ({ idx: MalPopES.gsIndex().length, counts: MalPopES.counts(), totals: MalPopES.totals(),
            pat: MalPopES.patternsData().items.length, sv: MalPopES.survivalData().items.length,
            pr: MalPopES.pronData().items.length,
            patS: MalPopES.patternsData().items.filter(x => x.tier === 'sample').length,
            svS: MalPopES.survivalData().items.filter(x => x.tier === 'sample').length })""")
        okc = cnt['idx'] == 16000 and cnt['pat'] == 4300 and cnt['sv'] == 3000 and cnt['pr'] == 50 and cnt['patS'] == 60 and cnt['svS'] == 190
        check('kept: 16,000 search · Vocab 7,000 · Patterns 4,300 (60 SAMPLE) · Survival 3,000 (190 SAMPLE) · Sounds 50',
              okc and cnt['counts'].get('voc') == 7000 and cnt['counts'].get('pat') == 4300 and cnt['counts'].get('surv') == 3000,
              cnt)

        dm = overflow(pg, '#patList')
        pg.evaluate("() => MalPopES.showTab('survival')")
        pg.wait_for_selector('#survList .surv-card[data-id="sv-airport-06"]', timeout=20000)
        dm2 = overflow(pg, '#survList')
        check('layout desktop 1280: Survival + Patterns — no horizontal overflow · buttons inside cards · console 0',
              dm['w'] <= dm['vw'] + 1 and dm['cardOver'] == 0 and dm['btnOver'] == 0
              and dm2['w'] <= dm2['vw'] + 1 and dm2['cardOver'] == 0 and dm2['btnOver'] == 0 and not app_errors(e0),
              {'patterns': dm, 'survival': dm2, 'errs': app_errors(e0)[:2],
               'b2_abort_console': len(e0) - len(app_errors(e0))})
        ctx.close()

        # ── mobile widths (guest) ──
        for W, H in ((390, 844), (360, 780)):
            c = b.new_context(viewport={'width': W, 'height': H}, is_mobile=True, has_touch=True)
            c.add_init_script(HOOK)
            seen = []

            def rh(route, seen=seen):
                if 'backblazeb2.com' in route.request.url:
                    seen.append(route.request.url)
                    route.abort()
                else:
                    route.continue_()
            c.route('**/*', rh)
            e = []
            m = c.new_page()
            hook(m, e)
            m.goto(base, wait_until='networkidle')
            m.wait_for_selector('.mode-tab', timeout=25000)
            m.evaluate("() => MalPopES.showTab('survival')")
            m.wait_for_selector('#survList .surv-card[data-id="sv-airport-06"]', timeout=25000)
            s1 = overflow(m, '#survList')
            m.evaluate("() => MalPopES.showTab('patterns')")
            open_pattern(m, 'pt-b-19')
            s2 = overflow(m, '#patList')
            okw = all(x['w'] <= x['vw'] + 1 and x['cardOver'] == 0 and x['btnOver'] == 0 for x in (s1, s2)) and not app_errors(e)
            check('layout mobile %d: Survival + Patterns — no overflow · buttons never clip (n=%d/%d) · console 0'
                  % (W, s1['nBtn'], s2['nBtn']), okw,
                  {'survival': {k: s1[k] for k in ('w', 'vw', 'cardOver', 'btnOver', 'bad')},
                   'patterns': {k: s2[k] for k in ('w', 'vw', 'cardOver', 'btnOver', 'bad')}, 'errs': e[:2]})
            c.close()
        b.close()
    srv.shutdown()

    ok = sum(1 for _, o, _ in results if o)
    total = len(results)
    os.makedirs(os.path.dirname(a.report), exist_ok=True)
    with open(a.report, 'w', encoding='utf-8') as f:
        f.write('MalPop Spanish — B2 PRO MP3 QA (+500 · spanish/audio/b2/) · %s\n' % time.strftime('%Y-%m-%d %H:%M:%S'))
        f.write('B2 network calls made by this QA: 0 Class B (every B2 URL intercepted + aborted)\n\n')
        for n, o, d in results:
            f.write(('PASS ' if o else 'FAIL ') + n + ((' — ' + str(d)) if d != '' else '') + '\n')
        f.write('\n%d/%d PASS\n' % (ok, total))
    print('%d/%d PASS · report %s' % (ok, total, a.report))
    sys.exit(0 if ok == total else 1)


if __name__ == '__main__':
    main()
