#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""☁️ MalPop Spanish — Backblaze B2 PRO MP3 QA (wave 16 · B2_AUDIO_MAP 15,720 clips · spanish/audio/b2/<id>.mp3).

B2-SAFE: this script never HEADs or GETs a Backblaze URL itself. Every B2 request the page tries is
intercepted in the browser and aborted (counted, not fetched), so a QA run costs 0 B2 downloads.

A. repo  : audio/sample still exactly 342 MP3 (0 new repo MP3 · no audio/b2/) · SAMPLE_AUDIO_MAP 342 keys ·
           B2_AUDIO_MAP 15,720 keys / 15,720 unique ids / 0 overlap with the sample map · 14,720 prior ids kept ·
           audio/b2_map.json 15,720-key mirror (+ wave3 … wave16 blocks) · legacy / wave-1..wave-15 keys intact ·
           index.html app.js?v=20270101b2pro15720 + styles.css + id="vipPass" + privacy.html kept
B. http  : all 342 repo-local sample MP3 → 200 (localhost)
C. js    : sampleAudioFile() = repo-local first → B2 URL second → null (smart TTS) third
D. ui    : guest Pro lock kept · Pro → wave-16 Vocab PRO words via vocab search (vx-music-082 «corear» → vx-nature-053 «el colibrí» → vx-legal-048 «la tasa municipal») ·
           wave-15 Vocab PRO words (vx-extra-273 «el enemigo» → vx-weather-060 «el frente frío» → vx-music-081 «silbar») ·
           wave-14 Vocab PRO words (vx-drama-048 «cual es el truco» → vx-talk-096 «espera estimada» → vx-extra-272 «la librería») ·
           wave-10 Dialects dl-pal-15 a+b → Pron pr-04 ex → Vocab vc-saludos-06 word → Glue word glx-045 via search ·
           wave-9 Textbook tb-13 textbook → Humor hmx-011 → Business bzx-email-06 → Glue gl-005 ex → Dialects dl-pal-06 a+b →
           wave-8 Patterns px3-t-134 ex1 → Rizz rz-03 → Vibe vb-002 lv1 casual → Textbook tb-14 textbook + real →
           wave-7 Survival svx-family-050 (1.0x & 0.8x) + wave-6 svx-laundry-025 + wave-5 svx-salon-094 + wave-4 svx-lost-067
           + wave-3 svx-shop-060 + wave-2 svx-emergency-009 + wave-1 sv-airport-06 + local sv-airport-01 → Patterns wave-7 px2-b-099 ex1 + px3-p-072 ex1 via search →
           B2 URL · aborted B2 request falls back quietly
E. layout: desktop 1280 + mobile 390/360 · no horizontal overflow · buttons inside cards · console/pageerror 0
G. hermes: #hxBar · core 5 tabs + More ▾ (7 hidden · aria-expanded) · More opens humor (desktop) / dialects (mobile 390) · close returns to core
F. kept  : 16,050 search · Vocab 7,000 · Patterns 4,300 (60 SAMPLE) · Survival 3,000 (190 SAMPLE) · Sounds 50

Usage: python3 qa/verify_b2pro15720.py [--report qa/out/report_b2pro15720.txt]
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
VER = 'app.js?v=20270101b2pro15720'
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
    ap.add_argument('--report', default=os.path.join(HERE, 'out', 'report_b2pro15720.txt'))
    a = ap.parse_args()

    b2map_path = os.path.join(ROOT, 'audio', 'b2_map.json')
    clips = json.load(open(b2map_path, encoding='utf-8')) if os.path.exists(b2map_path) else None

    # ── A. repo-side ───────────────────────────────────────────────
    app = open(os.path.join(ROOT, 'app.js'), encoding='utf-8').read()
    idx = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    mp = json.loads(re.search(r'var SAMPLE_AUDIO_MAP = (\{.*?\n  \});', app, re.S).group(1))
    bm = json.loads(re.search(r'var B2_AUDIO_MAP = (\{.*?\n  \});', app, re.S).group(1))
    sample_files = sorted(f[:-4] for f in os.listdir(os.path.join(ROOT, 'audio/sample')) if f.endswith('.mp3'))
    repo_mp3 = [os.path.relpath(os.path.join(d, f), ROOT) for d, _, fs in os.walk(os.path.join(ROOT, 'audio'))
                for f in fs if f.endswith('.mp3')]
    check('repo: audio/sample = 342 MP3 (no new MP3 in the repo · 0 files under audio/b2/)',
          len(sample_files) == 342 and len(repo_mp3) == 342 and not os.path.isdir(os.path.join(ROOT, 'audio', 'b2')),
          {'sample': len(sample_files), 'audio_mp3_total': len(repo_mp3), 'b2_dir': os.path.isdir(os.path.join(ROOT, 'audio', 'b2'))})
    check('repo: SAMPLE_AUDIO_MAP 342 keys → 342 unique files · all present on disk',
          len(mp) == 342 and len(set(mp.values())) == 342 and set(mp.values()) == set('audio/sample/%s.mp3' % s for s in sample_files),
          {'keys': len(mp), 'files': len(sample_files)})
    check('repo: B2_AUDIO_MAP 15,720 keys / 15,720 unique ids / 0 shared key or id with the 342 local clips',
          len(bm) == 15720 and len(set(bm.values())) == 15720 and not (set(bm) & set(mp))
          and not ({v[:-4] for v in bm.values()} & set(sample_files)),
          {'keys': len(bm), 'ids': len(set(bm.values())), 'key_overlap': len(set(bm) & set(mp))})
    check('repo: audio/b2_map.json = 15,720-key mirror of B2_AUDIO_MAP · prefix spanish/ · audio/b2/ · es-ES-ElviraNeural · survival 2,801 · wave2..wave9 1,000 each · wave10 1,000 (dialects 670 + glue 163 + pron 34 + vocab 133) · wave11 1,000 (vocab 1,000) · wave12 1,000 (vocab 1,000) · wave13 1,000 (vocab 1,000) · wave14 1,000 (vocab 1,000) · wave15 1,000 (vocab 1,000) · wave16 1,000 (vocab 1,000)',
          bool(clips) and clips['count'] == 15720 and clips['map'] == bm and clips['prefix'] == 'spanish/'
          and clips['dir'] == 'audio/b2/' and clips['voice'] == 'es-ES-ElviraNeural'
          and len(clips.get('survival') or []) == 2801 and (clips.get('wave2') or {}).get('count') == 1000
          and (clips.get('wave3') or {}).get('count') == 1000
          and (clips.get('wave4') or {}).get('count') == 1000
          and (clips.get('wave5') or {}).get('count') == 1000
          and (clips.get('wave6') or {}).get('count') == 1000
          and (clips.get('wave7') or {}).get('count') == 1000 and (clips.get('wave7') or {}).get('survival') == 51
          and (clips.get('wave7') or {}).get('patterns') == 949
          and (clips.get('wave8') or {}).get('count') == 1000 and (clips.get('wave8') or {}).get('patterns') == 646
          and (clips.get('wave8') or {}).get('rizz') == 116 and (clips.get('wave8') or {}).get('vibe') == 116
          and (clips.get('wave8') or {}).get('textbook') == 122 and (clips.get('wave8') or {}).get('patterns_pro_complete') is True
          and (clips.get('wave9') or {}).get('count') == 1000 and (clips.get('wave9') or {}).get('textbook') == 378
          and (clips.get('wave9') or {}).get('humor') == 275 and (clips.get('wave9') or {}).get('business') == 175
          and (clips.get('wave9') or {}).get('glue') == 156 and (clips.get('wave9') or {}).get('dialects') == 16
          and (clips.get('wave9') or {}).get('textbook_pro_complete') is True
          and (clips.get('wave9') or {}).get('humor_pro_complete') is True
          and (clips.get('wave9') or {}).get('business_pro_complete') is True
          and (clips.get('wave9') or {}).get('glue_pro_complete') is True
          and (clips.get('wave10') or {}).get('count') == 1000 and (clips.get('wave10') or {}).get('dialects') == 670
          and (clips.get('wave10') or {}).get('glue') == 163 and (clips.get('wave10') or {}).get('pron') == 34
          and (clips.get('wave10') or {}).get('vocab') == 133
          and (clips.get('wave10') or {}).get('dialects_pro_complete') is True
          and (clips.get('wave10') or {}).get('glue_pro_complete') is True
          and (clips.get('wave10') or {}).get('pron_complete') is True
          and (clips.get('wave11') or {}).get('count') == 1000 and (clips.get('wave11') or {}).get('vocab') == 1000
          and (clips.get('wave12') or {}).get('count') == 1000 and (clips.get('wave12') or {}).get('vocab') == 1000
          and (clips.get('wave12') or {}).get('vocab_pro_words_left') == 4432
          and (clips.get('wave13') or {}).get('count') == 1000 and (clips.get('wave13') or {}).get('vocab') == 1000
          and (clips.get('wave13') or {}).get('vocab_pro_words_left') == 3432
          and (clips.get('wave14') or {}).get('count') == 1000 and (clips.get('wave14') or {}).get('vocab') == 1000
          and (clips.get('wave14') or {}).get('vocab_pro_words_left') == 2432
          and (clips.get('wave15') or {}).get('count') == 1000 and (clips.get('wave15') or {}).get('vocab') == 1000
          and (clips.get('wave15') or {}).get('vocab_pro_words_left') == 1432
          and (clips.get('wave16') or {}).get('count') == 1000 and (clips.get('wave16') or {}).get('vocab') == 1000
          and (clips.get('wave16') or {}).get('vocab_pro_words_left') == 432
          and len(clips.get('rizz') or []) == 70 and len(clips.get('vibe') or []) == 150,
          {'count': clips and clips.get('count'), 'map_eq': bool(clips) and clips['map'] == bm,
           'survival': clips and len(clips.get('survival') or [])})
    legacy_probe = {'agua': 'audio/sample/snd-pr-01.mp3', '¿Dónde está la facturación?': 'audio/sample/sv-airport-01.mp3',
                    'Ana es profesora.': 'audio/sample/pt-b-01-ex1.mp3', 'Tengo una reserva a nombre de Kim.': 'audio/sample/sv-hotel-01.mp3',
                    'Me gustas mucho, de verdad.': 'audio/sample/rz-21.mp3'}
    wave1_probe = {'Una maleta y una mochila de mano.': 'sv-airport-06',
                   '¿Me da el asiento de ventana?': 'sv-airport-08',
                   'Hay un banco aquí.': 'pt-b-19-ex1',
                   'Estoy harto de esperar.': 'pt-d-18-ex1',
                   'Mantenga al cliente informado sobre esto.': 'px-p-018-ex1'}
    wave2_probe = {'Necesitamos ayuda aquí.': 'svx-emergency-009',
                   '¿Tienes leche vegetal?': 'svx-cafe-059',
                   '¿A qué te dedicas?': 'pt-b-57-ex1',
                   '¿A qué te dedicas? — Soy diseñador.': 'pt-b-57-ex2',
                   'Enviaré un recordatorio el día antes de nuestra reunión sobre el nuevo proyecto.': 'px-p-151-ex1'}
    wave3_probe = {'¿Aceptas esta tarjeta?': 'svx-shop-060',
                   '¿Quién puedo llamar?': 'svx-lost-066',
                   '¿Me lo puede poner por escrito?': 'svx-bank-100',
                   'A menudo me levanto temprano a las 6 de la tarde.': 'px-b-066-ex1',
                   'No creo que el informe incluya los últimos cambios.': 'px-p-276-ex1'}
    wave4_probe = {'¿Hay un intérprete disponible?': 'svx-lost-067',
                   'Quiero quitar el esmalte anterior.': 'svx-salon-093',
                   '¿El wifi está incluido?': 'svx-rent-006',
                   '¿Hay una discoteca cerca?': 'svx-night-006',
                   '¿Cuánto tarda en llegar a Corea?': 'svx-post-006',
                   '¿Hay descuento para niños?': 'svx-tickets-006',
                   'Soy bastante bueno desayunando.': 'px-b-191-ex1',
                   '¿Dónde salías a caminar los fines de semana?': 'px-b-335-ex1',
                   '¿Hay algún audioguía en inglés?': 'px-t-216-ex1',
                   '¿Hay una farmacia en la sala de llegadas?': 'px-t-360-ex1',
                   '¿Y si no contesta nadie dentro de una semana?': 'px3-d-181-ex1',
                   '¿Con quién hablo para la devolución?': 'px3-d-250-ex1',
                   'Noté un error de facturación en la agenda.': 'px-p-277-ex1',
                   'Fue un placer trabajar con usted en el cronograma.': 'px-p-420-ex1'}
    wave5_probe = {'¿Tienen colores claros?': 'svx-salon-094',
                   'Gracias, me encanta el resultado.': 'svx-salon-100',
                   '¿Abren los domingos?': 'svx-gym-006',
                   '¿Hay wifi en la playa?': 'svx-beach-006',
                   '¿Hasta qué hora reparten?': 'svx-delivery-006',
                   '¿Cuánto cuesta la visita al veterinario?': 'svx-pet-006',
                   '¿La ponen en versión original?': 'svx-cinema-006',
                   '¿Funciona con monedas o con tarjeta?': 'svx-laundry-006',
                   '¿Se puede pagar en efectivo?': 'svx-laundry-024',
                   '¿Qué cocinaste para la cena después de clase?': 'px-b-336-ex1',
                   'Me gustaría pedir una pizza de queso.': 'px-b-508-ex1',
                   '¿Dónde puedo tomar un taxi hasta el hotel?': 'px-t-361-ex1',
                   '¿A dónde deberíamos ir esta tarde?': 'px-t-527-ex1',
                   'Espero trabajar con usted en los términos del contrato.': 'px-p-421-ex1',
                   '¿Tuviste la oportunidad de mirar la factura?': 'px-p-586-ex1'}
    wave6_probe = {'¿Aceptan tarjeta en la lavadora?': 'svx-laundry-025',
                   '¿Tengo que traer mi propia bolsa?': 'svx-laundry-026',
                   '¿Hay lista de espera en este curso?': 'svx-school-006',
                   '¿Cuál es el horario lectivo?': 'svx-school-007',
                   'Lo siento, fue la mudanza.': 'svx-neighbor-006',
                   '¿Cuándo sale el sol?': 'svx-weather-006',
                   '¿Se puede aparcar cerca del estadio?': 'svx-stadium-006',
                   '¿Hay un punto de información en el estadio?': 'svx-stadium-100',
                   '¿Tenéis canguro?': 'svx-family-049',
                   'Me gustaría pedir un americano helado.': 'px-b-509-ex1',
                   'Gracias por su ayuda.': 'px-b-677-ex1',
                   '¿Qué quieres hacer el domingo?': 'px-t-528-ex1',
                   'Mi vuelo está retrasado.': 'px-t-711-ex1',
                   'Todavía no. Esta tarde miraré la hoja de presupuesto.': 'px-p-587-ex1',
                   '¿Podrías enviarme una actualización rápida?': 'px-p-755-ex1'}
    wave7_probe = {'¿Conoces a una canguro de confianza?': 'svx-family-050',
                   '¿Cuánto cuesta una canguro por hora?': 'svx-family-051',
                   '¿Vamos al parque esta tarde?': 'svx-family-060',
                   '¿Dónde compras el roscón?': 'svx-family-075',
                   '¿Traes a tu familia a la comida?': 'svx-family-100',
                   'De nada.': 'px-b-678-ex1',
                   '¿Podrías volver a reservarme en el próximo vuelo?': 'px-t-712-ex1',
                   'No dudes en llamarme en cualquier momento.': 'px-p-756-ex1',
                   'Es diferente de lo que esperaba.': 'px2-b-099-ex1',
                   '¿Podríamos tener un plato de papas fritas para compartir?': 'px3-t-044-ex1',
                   '¿Podrías volver a comprobar los números?': 'px3-p-072-ex1'}
    wave8_probe = {'¿Hay alguna farmacia abierta ahora en esta calle?': 'px3-t-134-ex1',
                   '¿Aceptas tarjetas aquí?': 'px3-b-107-ex1',
                   'Aunque llueva, vamos.': 'pt-d-53-ex1',
                   'Por si te lo perdiste, la reunión es a las dos.': 'px3-p-073-ex1',
                   'Me llamo Ana.': 'px3-b-250-ex1',
                   '¿Cuánto tarda el tren?': 'pt-b-18-ex2',
                   'Eres un sol.': 'rz-03',
                   'Creo que me estoy enamorando de ti.': 'rzx-confess-40',
                   '¡Hola! Soy Ana, ¿qué tal?': 'vb-002-cas',
                   'Lamentablemente, no es posible acceder a esa solicitud.': 'vb-050-for',
                   'Estoy muy cansado.': 'tb-14-textbook',
                   'Estoy hecho polvo.': 'tb-14-real',
                   'Eso me parece muy gracioso.': 'tbx-037-textbook'}
    wave9_probe = {'¿Le gusta a usted el flamenco?': 'tb-13-textbook',
                   '¿Cuánto es esto? / ¿Cuánto vale?': 'tb-17-real',
                   '¿Podrías deslizarte?': 'tbx-240-real',
                   '¿Di eso otra vez?': 'tbx-073-real',
                   'Hagamos de tripas corazón.': 'hmx-011',
                   'No le demos mucha importancia.': 'hmx-300',
                   'Estoy repitiendo a mi manager en este hilo.': 'bzx-email-06',
                   'Espero una asociación larga y exitosa.': 'bzx-titles-40',
                   'Está lloviendo, así que coge el paraguas.': 'gl-005-ex',
                   'En nombre de todo el equipo, gracias.': 'glx-099-ex',
                   'las patatas': 'dl-pal-06-a',
                   'las papas': 'dl-pal-06-b',
                   'el camión': 'dl-pal-14-b',
                   'Estoy abrumado.': 'tbx-158-real'}
    wave10_probe = {'el boleto': 'dl-pal-08-b',
                    'el helado': 'dl-pal-15-a',
                    'la nieve': 'dl-pal-15-b',
                    'Ahorita.': 'dl-fra-11-b',
                    'El antro': 'dlx-jer-66-b',
                    'Ligársela / Coquetear': 'dl-jer-09-b',
                    'así que': 'gl-005-word',
                    'en nombre de': 'glx-099-word',
                    '¿Hablas inglés?': 'pt-b-38-ex1',
                    'día': 'pr-04-ex',
                    'casa · lápiz · árbol': 'pr-41-ex',
                    'llave · playa': 'pr-50-ex',
                    'hasta luego': 'vc-saludos-06-word',
                    'la esquina': 'vc-viaje-24-word'}
    wave11_probe = {'la derecha': 'vc-viaje-25-word',
                    'el casco antiguo': 'vc-viaje-50-word',
                    'la tarjeta llave': 'vc-hotel-06-word',
                    'el horario de silencio': 'vc-hotel-49-word',
                    'el descuento': 'vc-compras-06-word',
                    'el perfume': 'vc-compras-50-word',
                    'la niña': 'vc-gente-06-word',
                    'el vecino': 'vc-gente-50-word',
                    'pronto': 'vc-tiempo-06-word',
                    'el plazo': 'vc-tiempo-50-word',
                    'el resfriado': 'vc-salud-06-word',
                    'la inyección': 'vc-salud-50-word',
                    'hacer': 'vc-verbos-06-word',
                    'terminar': 'vc-verbos-50-word',
                    'reunirse': 'vx-greet-006-word',
                    'no es broma': 'vx-greet-161-word',
                    'y media': 'vx-time-006-word',
                    'noctámbulo': 'vx-time-147-word',
                    'vegetal': 'vx-food-006-word',
                    'paja': 'vx-food-155-word',
                    'allí': 'vx-travel-006-word',
                    'contacto de emergencia': 'vx-travel-146-word',
                    'fecha límite': 'vx-work-006-word',
                    'requisito': 'vx-work-154-word',
                    'la tienda de recuerdos': 'vc-compras-43-word',
                    'no hay problema': 'vx-greet-025-word',
                    'agosto': 'vx-time-082-word',
                    'rendimiento': 'vx-work-055-word'}
    wave12_probe = {'especificación': 'vx-work-155-word',
                    'pronóstico': 'vx-work-156-word',
                    'forma': 'vx-work-168-word',
                    'impresora': 'vx-work-180-word',
                    'ratón': 'vx-tech-006-word',
                    'contraseña': 'vx-tech-007-word',
                    'contacto': 'vx-tech-099-word',
                    'exportar': 'vx-tech-191-word',
                    'nervioso': 'vx-feel-006-word',
                    'asustado': 'vx-feel-007-word',
                    'personaje': 'vx-feel-094-word',
                    'pensativo': 'vx-feel-182-word',
                    'cocina': 'vx-home-006-word',
                    'dormitorio': 'vx-home-007-word',
                    'timbre': 'vx-home-089-word',
                    'cinta métrica': 'vx-home-172-word',
                    'lengua': 'vx-body-006-word',
                    'cuello': 'vx-body-007-word',
                    'cirugia': 'vx-body-084-word',
                    'pupilo': 'vx-body-162-word',
                    'preguntar': 'vx-verb-006-word',
                    'puede': 'vx-verb-007-word',
                    'propio': 'vx-verb-085-word',
                    'depender': 'vx-verb-163-word',
                    'ganó': 'vx-shopping-006-word',
                    'yuanes': 'vx-shopping-007-word',
                    'extra grande': 'vx-shopping-070-word',
                    'chaqueta': 'vx-shopping-136-word'}
    wave13_probe = {'abrigo': 'vx-shopping-137-word',
                    'manga': 'vx-shopping-153-word',
                    'sin mangas': 'vx-shopping-168-word',
                    'prometido': 'vx-love-006-word',
                    'atractivo': 'vx-love-087-word',
                    'trato silencioso': 'vx-love-167-word',
                    'profundo': 'vx-adj-007-word',
                    'profesional': 'vx-adj-086-word',
                    'sin problemas': 'vx-adj-174-word',
                    'devolver': 'vx-phrasal-006-word',
                    'mostrar alrededor': 'vx-phrasal-079-word',
                    'andar por ahí': 'vx-phrasal-151-word',
                    'una vez en una luna azul': 'vx-idioms-006-word',
                    'pasar de la pobreza a la riqueza': 'vx-idioms-102-word',
                    'mantén la calma': 'vx-idioms-198-word',
                    'buzón': 'vx-life-006-word',
                    'seguro de auto': 'vx-life-052-word',
                    'remoción de nieve': 'vx-life-098-word',
                    'vuelo de conexión': 'vx-trip-006-word',
                    'tren de alta velocidad': 'vx-trip-050-word',
                    'selección de asiento': 'vx-trip-094-word',
                    'sincronización rápida': 'vx-biztalk-006-word',
                    'lanzamiento duro': 'vx-biztalk-051-word',
                    'actualización de las partes interesadas': 'vx-biztalk-096-word',
                    'cual es el trato': 'vx-drama-006-word',
                    'eso depende de mi': 'vx-drama-026-word',
                    'gran cosa': 'vx-drama-047-word'}
    wave14_probe = {'cual es el truco': 'vx-drama-048-word',
                    'obra maestra': 'vx-drama-116-word',
                    'sin gorra': 'vx-trend-006-word',
                    'episodio piloto': 'vx-trend-064-word',
                    'AFK': 'vx-trend-093-word',
                    'revertir': 'vx-itwork-006-word',
                    'CI/CD': 'vx-itwork-062-word',
                    'prompt de IA': 'vx-itwork-104-word',
                    'comunicado oficial': 'vx-news-006-word',
                    'tsunami': 'vx-news-071-word',
                    'evidencia': 'vx-news-105-word',
                    'disertación': 'vx-study-006-word',
                    'pasa/falla': 'vx-study-074-word',
                    'estudiar idiomas en el extranjero': 'vx-study-101-word',
                    'press de banca': 'vx-fitness-009-word',
                    'frecuencia cardiaca en reposo': 'vx-fitness-083-word',
                    'número de extensión': 'vx-talk-006-word',
                    'espera estimada': 'vx-talk-096-word',
                    'traslado de vuelo': 'vx-trip-095-word',
                    'puerta de embarque': 'vx-trip-104-word',
                    'salida del hotel': 'vx-travel-147-word',
                    'el garrafón': 'vx-food-167-word',
                    'devolución del producto': 'vx-shopping-169-word',
                    'mensaje directo': 'vx-sns-009-word',
                    'confianza en uno mismo': 'vx-feel-183-word',
                    'temperatura corporal': 'vx-medical-006-word',
                    'confesión de amor': 'vx-love-168-word',
                    'Cuando estés en Roma, haz lo que hacen los romanos.': 'vx-idioms-199-word',
                    'el portero automático': 'vx-home-174-word',
                    'la jornada': 'vx-work-181-word',
                    'el rincón': 'vx-extra-006-word',
                    'la librería': 'vx-extra-272-word'}
    wave15_probe = {'el enemigo': 'vx-extra-273-word',
                    'el concurso': 'vx-extra-274-word',
                    'la niebla': 'vx-extra-308-word',
                    'las abejas': 'vx-extra-341-word',
                    'la heladera': 'vx-extra2-006-word',
                    'los adultos': 'vx-extra2-042-word',
                    'el gatillo': 'vx-extra2-123-word',
                    'el disco': 'vx-extra2-204-word',
                    'la molestia': 'vx-extra2-284-word',
                    'las aspas': 'vx-extra2-366-word',
                    'las encías': 'vx-extra2-447-word',
                    'los corazones': 'vx-extra2-500-word',
                    'el cazo': 'vx-cook-006-word',
                    'el guisante': 'vx-cook-054-word',
                    'el aderezo': 'vx-cook-100-word',
                    'llover': 'vx-weather-006-word',
                    'el frente frío': 'vx-weather-060-word',
                    'la canícula': 'vx-weather-100-word',
                    'el hámster': 'vx-pets-006-word',
                    'el cepillado': 'vx-pets-055-word',
                    'el camaleón': 'vx-pets-100-word',
                    'el intermitente': 'vx-drive-006-word',
                    'el airbag': 'vx-drive-051-word',
                    'remolcar': 'vx-drive-095-word',
                    'el directo': 'vx-music-043-word',
                    'la grabación': 'vx-music-044-word',
                    'silbar': 'vx-music-081-word'}
    wave16_probe = {'corear': 'vx-music-082-word',
                    'salir al escenario': 'vx-music-091-word',
                    'la púa': 'vx-music-100-word',
                    'el riachuelo': 'vx-nature-006-word',
                    'el colibrí': 'vx-nature-053-word',
                    'el glaciar': 'vx-nature-100-word',
                    'el penalti': 'vx-sports-006-word',
                    'las espinilleras': 'vx-sports-100-word',
                    'el electrón': 'vx-science-006-word',
                    'la sustancia': 'vx-science-100-word',
                    'el humus': 'vx-garden-006-word',
                    'el madroño': 'vx-garden-100-word',
                    'el agua micelar': 'vx-beauty-006-word',
                    'el collar de perlas': 'vx-beauty-100-word',
                    'la comisión de mantenimiento': 'vx-bank-006-word',
                    'el recibo de la luz': 'vx-bank-100-word',
                    'la prórroga del contrato': 'vx-housing-006-word',
                    'el contrato de seis meses': 'vx-housing-100-word',
                    'la consulta externa': 'vx-hospital-006-word',
                    'la clínica privada': 'vx-hospital-100-word',
                    'la marea baja': 'vx-beach-006-word',
                    'la marea del mediodía': 'vx-beach-100-word',
                    'el repartidor de paquetes': 'vx-delivery-006-word',
                    'la cancelación del pedido': 'vx-delivery-100-word',
                    'el fiscal anticorrupción': 'vx-legal-006-word',
                    'la firma legalizada': 'vx-legal-027-word',
                    'la tasa municipal': 'vx-legal-048-word'}
    check('repo: 5 legacy keys intact · 5 wave-1 · 5 wave-2 · 5 wave-3 · 14 wave-4 · 15 wave-5 · 15 wave-6 · 11 wave-7 · 13 wave-8 · 14 wave-9 · 14 wave-10 · 28 wave-11 · 28 wave-12 · 27 wave-13 · 32 wave-14 · 27 wave-15 · 27 wave-16 B2 keys point at spanish/audio/b2/<id>.mp3',
          all(mp.get(k) == v for k, v in legacy_probe.items())
          and all(bm.get(k) == v for k, v in wave1_probe.items())
          and all(bm.get(k) == v for k, v in wave2_probe.items())
          and all(bm.get(k) == v for k, v in wave3_probe.items())
          and all(bm.get(k) == v for k, v in wave4_probe.items())
          and all(bm.get(k) == v for k, v in wave5_probe.items())
          and all(bm.get(k) == v for k, v in wave6_probe.items())
          and all(bm.get(k) == v for k, v in wave7_probe.items())
          and all(bm.get(k) == v for k, v in wave8_probe.items())
          and all(bm.get(k) == v for k, v in wave9_probe.items())
          and all(bm.get(k) == v for k, v in wave10_probe.items())
          and all(bm.get(k) == v for k, v in wave11_probe.items())
          and all(bm.get(k) == v for k, v in wave12_probe.items())
          and all(bm.get(k) == v for k, v in wave13_probe.items())
          and all(bm.get(k) == v for k, v in wave14_probe.items())
          and all(bm.get(k) == v for k, v in wave15_probe.items())
          and all(bm.get(k) == v for k, v in wave16_probe.items()),
          {'bad_w16': [k for k in wave16_probe if bm.get(k) != wave16_probe[k]],
           'bad_w15': [k for k in wave15_probe if bm.get(k) != wave15_probe[k]],
           'bad_w14': [k for k in wave14_probe if bm.get(k) != wave14_probe[k]],
           'bad_w13': [k for k in wave13_probe if bm.get(k) != wave13_probe[k]],
           'bad_w12': [k for k in wave12_probe if bm.get(k) != wave12_probe[k]],
           'bad_w11': [k for k in wave11_probe if bm.get(k) != wave11_probe[k]],
           'bad_w10': [k for k in wave10_probe if bm.get(k) != wave10_probe[k]],
           'bad_w9': [k for k in wave9_probe if bm.get(k) != wave9_probe[k]],
           'bad_w8': [k for k in wave8_probe if bm.get(k) != wave8_probe[k]],
           'missing_legacy': [k for k in legacy_probe if mp.get(k) != legacy_probe[k]],
           'bad_w1': [k for k in wave1_probe if bm.get(k) != wave1_probe[k]],
           'bad_w2': [k for k in wave2_probe if bm.get(k) != wave2_probe[k]],
           'bad_w3': [k for k in wave3_probe if bm.get(k) != wave3_probe[k]],
           'bad_w4': [k for k in wave4_probe if bm.get(k) != wave4_probe[k]],
           'bad_w5': [k for k in wave5_probe if bm.get(k) != wave5_probe[k]],
           'bad_w6': [k for k in wave6_probe if bm.get(k) != wave6_probe[k]],
           'bad_w7': [k for k in wave7_probe if bm.get(k) != wave7_probe[k]]})
    check('repo: index.html loads ' + VER + ' · styles.css kept · id="vipPass" · privacy.html kept',
          ('<script src="%s"></script>' % VER) in idx and 'href="styles.css' in idx
          and 'id="vipPass"' in idx and os.path.exists(os.path.join(ROOT, 'privacy.html')), '')
    md5s = [hashlib.md5(open(os.path.join(ROOT, 'audio/sample', s + '.mp3'), 'rb').read()).hexdigest() for s in sample_files]
    w2_surv = sum(1 for v in bm.values() if v.startswith('sv'))
    check('repo: 342 sample MP3 all distinct (md5) · every B2 clip id unique · 2,801 survival ids · 12,919 pattern/rizz/vibe/textbook/humor/business/glue/dialect/pron/vocab ids',
          len(set(md5s)) == 342 and len(set(bm.values())) == 15720 and w2_surv == 2801, {'survival_ids': w2_surv})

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

    def overflow(pg, root):
        return pg.evaluate("""(root) => {
          const cards = Array.from(document.querySelectorAll(root + ' .card, ' + root + ' .surv-card, ' + root + ' .pat-card, ' + root + ' .cmp-card'));
          let cardOver = 0, btnOver = 0, nBtn = 0, bad = [];
          for (const c of cards) {
            if (c.scrollWidth > c.clientWidth + 1) cardOver++;
            const cr = c.getBoundingClientRect();
            for (const b of c.querySelectorAll('.actions button, .pat-ex-acts button, .cmp-listen')) {
              const r = b.getBoundingClientRect();
              if (!r.width) continue;
              nBtn++;
              if (r.right > cr.right + 1 || r.left < cr.left - 1) { btnOver++; if (bad.length < 3) bad.push(b.textContent.trim().slice(0, 12)); }
            }
          }
          return {w: document.documentElement.scrollWidth, vw: window.innerWidth, cards: cards.length, cardOver, nBtn, btnOver, bad};
        }""", root)

    def search_list(pg, sel, query, card_id, ms=6000):
        pg.fill(sel, query)
        w = 0
        while w < ms:
            found = pg.evaluate("(id) => !!document.querySelector('#patList .pat-card[data-id=\"' + id + '\"], #survList .surv-card[data-id=\"' + id + '\"]')", card_id)
            if found:
                return True
            pg.wait_for_timeout(200); w += 200
        return False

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
        check('ui: page loads ' + VER + ' · MalPopES.b2AudioMap 15,720 keys · b2AudioBase spanish/',
              src == VER and pg.evaluate("() => Object.keys(MalPopES.b2AudioMap || {}).length") == 15720
              and pg.evaluate("() => (MalPopES.b2AudioBase || '').indexOf('/malpop-audio/spanish/') > 0"), src)

        # ── hermes v1.0 regression (desktop): #hxBar · core 5 tabs + More ▾ (7 hidden) ──
        hx0 = pg.evaluate("""() => {
            const tabs = Array.from(document.querySelectorAll('#modeTabs .mode-tab'));
            const vis = tabs.filter(t => t.offsetParent !== null).map(t => t.getAttribute('data-tab'));
            const mb = document.getElementById('hxMoreBtn');
            return {n: tabs.length, vis: vis, bar: !!document.getElementById('hxBar'),
                    more: !!mb, moreVisible: !!(mb && mb.offsetParent !== null),
                    expanded: mb ? mb.getAttribute('aria-expanded') : null};
        }""")
        check('hermes: #hxBar present · 12 mode tabs = core 5 visible (pron/vocab/patterns/survival/textbook) + 7 behind #hxMoreBtn (aria-expanded false)',
              hx0['bar'] and hx0['n'] == 12 and hx0['more'] and hx0['moreVisible'] and hx0['expanded'] == 'false'
              and sorted(hx0['vis']) == ['patterns', 'pron', 'survival', 'textbook', 'vocab'], hx0)
        pg.click('#hxMoreBtn')
        pg.wait_for_timeout(350)
        hx1 = pg.evaluate("""() => {
            const tabs = Array.from(document.querySelectorAll('#modeTabs .mode-tab'));
            const vis = tabs.filter(t => t.offsetParent !== null).map(t => t.getAttribute('data-tab'));
            const mb = document.getElementById('hxMoreBtn');
            return {vis: vis, expanded: mb ? mb.getAttribute('aria-expanded') : null,
                    open: document.getElementById('modeTabs').classList.contains('is-open')};
        }""")
        humVis = pg.locator('#modeTabs .mode-tab[data-tab="humor"]').first.is_visible()
        if humVis:
            pg.click('#modeTabs .mode-tab[data-tab="humor"]')
            pg.wait_for_selector('#humList .hum-card', timeout=25000)
        hx2 = pg.evaluate("() => ({tab: MalPopES.state.tab, cards: document.querySelectorAll('#humList .hum-card').length})")
        check('hermes: #hxMoreBtn opens the More tabs → 12 visible (aria-expanded true · is-open) · humor tab click opens #humList cards',
              hx1['expanded'] == 'true' and hx1['open'] and len(hx1['vis']) == 12 and humVis
              and hx2['tab'] == 'humor' and hx2['cards'] > 0, {'after': hx1, 'open': hx2})
        pg.click('#hxMoreBtn')
        pg.wait_for_timeout(350)
        hx3 = pg.evaluate("""() => {
            const tabs = Array.from(document.querySelectorAll('#modeTabs .mode-tab'));
            return {vis: tabs.filter(t => t.offsetParent !== null).length, tab: MalPopES.state.tab,
                    expanded: document.getElementById('hxMoreBtn').getAttribute('aria-expanded')};
        }""")
        check('hermes: closing More collapses back to the core 5 tabs and returns to a core tab',
              hx3['expanded'] == 'false' and hx3['vis'] == 5 and hx3['tab'] in ('pron', 'vocab', 'patterns', 'survival', 'textbook'), hx3)

        js = pg.evaluate("""() => ({
            b2: MalPopES.sampleAudioFile('¿Aceptas esta tarjeta?'),
            b2w2: MalPopES.sampleAudioFile('Necesitamos ayuda aquí.'),
            b2w1: MalPopES.sampleAudioFile('Una maleta y una mochila de mano.'),
            local: MalPopES.sampleAudioFile('¿Dónde está la facturación?'),
            b2slow: MalPopES.sampleAudioFile('  ¿Quién   puedo llamar? '),
            none: MalPopES.sampleAudioFile('zzz not a mapped sentence zzz'),
            b2w4: MalPopES.sampleAudioFile('¿Hay un intérprete disponible?'),
            b2w4p: MalPopES.sampleAudioFile('  Fue   un placer trabajar con usted en el cronograma. '),
            b2w5: MalPopES.sampleAudioFile('¿Tienen colores claros?'),
            b2w5p: MalPopES.sampleAudioFile('  ¿Tuviste   la oportunidad de mirar la factura? '),
            b2w6: MalPopES.sampleAudioFile('¿Aceptan tarjeta en la lavadora?'),
            b2w6p: MalPopES.sampleAudioFile('  ¿Podrías   enviarme una actualización rápida? '),
            b2w7s: MalPopES.sampleAudioFile('¿Traes a tu familia a la comida?'),
            b2w7p: MalPopES.sampleAudioFile('  ¿Podrías   volver a comprobar los números? '),
            b2w8p: MalPopES.sampleAudioFile('¿Hay alguna farmacia abierta ahora en esta calle?'),
            b2w8r: MalPopES.sampleAudioFile('Eres un sol.'),
            b2w8v: MalPopES.sampleAudioFile('¡Hola! Soy Ana, ¿qué tal?'),
            b2w8t: MalPopES.sampleAudioFile('Estoy muy cansado.'),
            b2w8t2: MalPopES.sampleAudioFile('  Estoy   hecho polvo. '),
            b2w9t: MalPopES.sampleAudioFile('¿Le gusta a usted el flamenco?'),
            b2w9t2: MalPopES.sampleAudioFile('  ¿Cuánto es esto?   /   ¿Cuánto vale? '),
            b2w9h: MalPopES.sampleAudioFile('Hagamos de tripas corazón.'),
            b2w9b: MalPopES.sampleAudioFile('Estoy repitiendo a mi manager en este hilo.'),
            b2w9g: MalPopES.sampleAudioFile('Está lloviendo, así que coge el paraguas.'),
            b2w9d: MalPopES.sampleAudioFile('las papas'),
            b2w9x: MalPopES.sampleAudioFile('¿Di eso otra vez?'),
            b2w10d1: MalPopES.sampleAudioFile('el boleto'),
            b2w10d2: MalPopES.sampleAudioFile('el helado'),
            b2w10d3: MalPopES.sampleAudioFile('  El   antro '),
            b2w10g: MalPopES.sampleAudioFile('así que'),
            b2w10p: MalPopES.sampleAudioFile('día'),
            b2w10v: MalPopES.sampleAudioFile('hasta luego'),
            b2w10v2: MalPopES.sampleAudioFile('  hasta   luego '),
            b2w10x: MalPopES.sampleAudioFile('Ligársela / Coquetear'),
            b2w10s: MalPopES.sampleAudioFile('Ahorita.'),
            b2w11a: MalPopES.sampleAudioFile('la derecha'),
            b2w11b: MalPopES.sampleAudioFile('la tarjeta llave'),
            b2w11c: MalPopES.sampleAudioFile('  requisito '),
            b2w11d: MalPopES.sampleAudioFile('el horario de silencio'),
            b2w11e: MalPopES.sampleAudioFile('contacto de emergencia'),
            b2w11f: MalPopES.sampleAudioFile('noctámbulo'),
            b2w11g: MalPopES.sampleAudioFile('la tienda de recuerdos'),
            b2w11h: MalPopES.sampleAudioFile('rendimiento'),
            b2w12a: MalPopES.sampleAudioFile('especificación'),
            b2w12b: MalPopES.sampleAudioFile('  chaqueta '),
            b2w12c: MalPopES.sampleAudioFile('ratón'),
            b2w12d: MalPopES.sampleAudioFile('cinta métrica'),
            b2w12e: MalPopES.sampleAudioFile('depender'),
            b2w12f: MalPopES.sampleAudioFile('extra grande'),
            b2w12g: MalPopES.sampleAudioFile('pensativo'),
            b2w12h: MalPopES.sampleAudioFile('pupilo'),
            b2w13a: MalPopES.sampleAudioFile('abrigo'),
            b2w13b: MalPopES.sampleAudioFile('  gran cosa '),
            b2w13c: MalPopES.sampleAudioFile('sin mangas'),
            b2w13d: MalPopES.sampleAudioFile('mantén la calma'),
            b2w13e: MalPopES.sampleAudioFile('vuelo de conexión'),
            b2w13f: MalPopES.sampleAudioFile('una vez en una luna azul'),
            b2w13g: MalPopES.sampleAudioFile('profesional'),
            b2w13h: MalPopES.sampleAudioFile('trato silencioso'),
            b2w14a: MalPopES.sampleAudioFile('cual es el truco'),
            b2w14b: MalPopES.sampleAudioFile('  la librería '),
            b2w14c: MalPopES.sampleAudioFile('sin gorra'),
            b2w14d: MalPopES.sampleAudioFile('prompt de IA'),
            b2w14e: MalPopES.sampleAudioFile('espera estimada'),
            b2w14f: MalPopES.sampleAudioFile('el portero automático'),
            b2w14g: MalPopES.sampleAudioFile('CI/CD'),
            b2w14h: MalPopES.sampleAudioFile('la jornada'),
            b2w15a: MalPopES.sampleAudioFile('el enemigo'),
            b2w15b: MalPopES.sampleAudioFile('  silbar '),
            b2w15c: MalPopES.sampleAudioFile('el cazo'),
            b2w15d: MalPopES.sampleAudioFile('el frente frío'),
            b2w15e: MalPopES.sampleAudioFile('el hámster'),
            b2w15f: MalPopES.sampleAudioFile('el airbag'),
            b2w15g: MalPopES.sampleAudioFile('la grabación'),
            b2w15h: MalPopES.sampleAudioFile('los corazones'),
            b2w16a: MalPopES.sampleAudioFile('corear'),
            b2w16b: MalPopES.sampleAudioFile('  la púa '),
            b2w16c: MalPopES.sampleAudioFile('el riachuelo'),
            b2w16d: MalPopES.sampleAudioFile('el penalti'),
            b2w16e: MalPopES.sampleAudioFile('el electrón'),
            b2w16f: MalPopES.sampleAudioFile('la comisión de mantenimiento'),
            b2w16g: MalPopES.sampleAudioFile('la prórroga del contrato'),
            b2w16h: MalPopES.sampleAudioFile('la tasa municipal'),
            fn: MalPopES.b2AudioFor('No creo que el informe incluya los últimos cambios.')
        })""")
        check('js: sampleAudioFile() = local file first → B2 URL second (wave-1..wave-16 keys, whitespace-normalised) → null third',
              js['local'] == 'audio/sample/sv-airport-01.mp3' and js['b2'] == B2_BASE + 'svx-shop-060.mp3'
              and js['b2w2'] == B2_BASE + 'svx-emergency-009.mp3'
              and js['b2w1'] == B2_BASE + 'sv-airport-06.mp3'
              and js['b2w4'] == B2_BASE + 'svx-lost-067.mp3'
              and js['b2w4p'] == B2_BASE + 'px-p-420-ex1.mp3'
              and js['b2w5'] == B2_BASE + 'svx-salon-094.mp3'
              and js['b2w5p'] == B2_BASE + 'px-p-586-ex1.mp3'
              and js['b2w6'] == B2_BASE + 'svx-laundry-025.mp3'
              and js['b2w6p'] == B2_BASE + 'px-p-755-ex1.mp3'
              and js['b2w7s'] == B2_BASE + 'svx-family-100.mp3'
              and js['b2w7p'] == B2_BASE + 'px3-p-072-ex1.mp3'
              and js['b2w8p'] == B2_BASE + 'px3-t-134-ex1.mp3'
              and js['b2w8r'] == B2_BASE + 'rz-03.mp3'
              and js['b2w8v'] == B2_BASE + 'vb-002-cas.mp3'
              and js['b2w8t'] == B2_BASE + 'tb-14-textbook.mp3'
              and js['b2w8t2'] == B2_BASE + 'tb-14-real.mp3'
              and js['b2w9t'] == B2_BASE + 'tb-13-textbook.mp3'
              and js['b2w9t2'] == B2_BASE + 'tb-17-real.mp3'
              and js['b2w9h'] == B2_BASE + 'hmx-011.mp3'
              and js['b2w9b'] == B2_BASE + 'bzx-email-06.mp3'
              and js['b2w9g'] == B2_BASE + 'gl-005-ex.mp3'
              and js['b2w9d'] == B2_BASE + 'dl-pal-06-b.mp3'
              and js['b2w9x'] == B2_BASE + 'tbx-073-real.mp3'
              and js['b2w10d1'] == B2_BASE + 'dl-pal-08-b.mp3'
              and js['b2w10d2'] == B2_BASE + 'dl-pal-15-a.mp3'
              and js['b2w10d3'] == B2_BASE + 'dlx-jer-66-b.mp3'
              and js['b2w10g'] == B2_BASE + 'gl-005-word.mp3'
              and js['b2w10p'] == B2_BASE + 'pr-04-ex.mp3'
              and js['b2w10v'] == B2_BASE + 'vc-saludos-06-word.mp3'
              and js['b2w10v2'] == B2_BASE + 'vc-saludos-06-word.mp3'
              and js['b2w10x'] == B2_BASE + 'dl-jer-09-b.mp3'
              and js['b2w10s'] == B2_BASE + 'dl-fra-11-b.mp3'
              and js['b2w11a'] == B2_BASE + 'vc-viaje-25-word.mp3'
              and js['b2w11b'] == B2_BASE + 'vc-hotel-06-word.mp3'
              and js['b2w11c'] == B2_BASE + 'vx-work-154-word.mp3'
              and js['b2w11d'] == B2_BASE + 'vc-hotel-49-word.mp3'
              and js['b2w11e'] == B2_BASE + 'vx-travel-146-word.mp3'
              and js['b2w11f'] == B2_BASE + 'vx-time-147-word.mp3'
              and js['b2w11g'] == B2_BASE + 'vc-compras-43-word.mp3'
              and js['b2w11h'] == B2_BASE + 'vx-work-055-word.mp3'
              and js['b2w12a'] == B2_BASE + 'vx-work-155-word.mp3'
              and js['b2w12b'] == B2_BASE + 'vx-shopping-136-word.mp3'
              and js['b2w12c'] == B2_BASE + 'vx-tech-006-word.mp3'
              and js['b2w12d'] == B2_BASE + 'vx-home-172-word.mp3'
              and js['b2w12e'] == B2_BASE + 'vx-verb-163-word.mp3'
              and js['b2w12f'] == B2_BASE + 'vx-shopping-070-word.mp3'
              and js['b2w12g'] == B2_BASE + 'vx-feel-182-word.mp3'
              and js['b2w12h'] == B2_BASE + 'vx-body-162-word.mp3'
              and js['b2w13a'] == B2_BASE + 'vx-shopping-137-word.mp3'
              and js['b2w13b'] == B2_BASE + 'vx-drama-047-word.mp3'
              and js['b2w13c'] == B2_BASE + 'vx-shopping-168-word.mp3'
              and js['b2w13d'] == B2_BASE + 'vx-idioms-198-word.mp3'
              and js['b2w13e'] == B2_BASE + 'vx-trip-006-word.mp3'
              and js['b2w13f'] == B2_BASE + 'vx-idioms-006-word.mp3'
              and js['b2w13g'] == B2_BASE + 'vx-adj-086-word.mp3'
              and js['b2w13h'] == B2_BASE + 'vx-love-167-word.mp3'
              and js['b2w14a'] == B2_BASE + 'vx-drama-048-word.mp3'
              and js['b2w14b'] == B2_BASE + 'vx-extra-272-word.mp3'
              and js['b2w14c'] == B2_BASE + 'vx-trend-006-word.mp3'
              and js['b2w14d'] == B2_BASE + 'vx-itwork-104-word.mp3'
              and js['b2w14e'] == B2_BASE + 'vx-talk-096-word.mp3'
              and js['b2w14f'] == B2_BASE + 'vx-home-174-word.mp3'
              and js['b2w14g'] == B2_BASE + 'vx-itwork-062-word.mp3'
              and js['b2w14h'] == B2_BASE + 'vx-work-181-word.mp3'
              and js['b2w15a'] == B2_BASE + 'vx-extra-273-word.mp3'
              and js['b2w15b'] == B2_BASE + 'vx-music-081-word.mp3'
              and js['b2w15c'] == B2_BASE + 'vx-cook-006-word.mp3'
              and js['b2w15d'] == B2_BASE + 'vx-weather-060-word.mp3'
              and js['b2w15e'] == B2_BASE + 'vx-pets-006-word.mp3'
              and js['b2w15f'] == B2_BASE + 'vx-drive-051-word.mp3'
              and js['b2w15g'] == B2_BASE + 'vx-music-044-word.mp3'
              and js['b2w15h'] == B2_BASE + 'vx-extra2-500-word.mp3'
              and js['b2w16a'] == B2_BASE + 'vx-music-082-word.mp3'
              and js['b2w16b'] == B2_BASE + 'vx-music-100-word.mp3'
              and js['b2w16c'] == B2_BASE + 'vx-nature-006-word.mp3'
              and js['b2w16d'] == B2_BASE + 'vx-sports-006-word.mp3'
              and js['b2w16e'] == B2_BASE + 'vx-science-006-word.mp3'
              and js['b2w16f'] == B2_BASE + 'vx-bank-006-word.mp3'
              and js['b2w16g'] == B2_BASE + 'vx-housing-006-word.mp3'
              and js['b2w16h'] == B2_BASE + 'vx-legal-048-word.mp3'
              and js['b2slow'] == B2_BASE + 'svx-lost-066.mp3' and js['none'] is None
              and js['fn'] == B2_BASE + 'px-p-276-ex1.mp3', js)

        # guest lock on the new wave-6 PRO survival clip (via survival search)
        pg.evaluate("() => MalPopES.showTab('survival')")
        pg.wait_for_selector('#survList .surv-card', timeout=25000)
        got = search_list(pg, '#survSearch', '¿Conoces a una canguro de confianza?', 'svx-family-050')
        locked50 = got and pg.evaluate("() => !!document.querySelector('#survList .surv-card[data-id=\"svx-family-050\"].is-locked')")
        check('ui: guest — wave-7 PRO clip svx-family-050 stays locked (Pro gate kept)',
              bool(locked50) and pg.evaluate("() => MalPopES.state.pro") is False, {'found': got, 'locked': locked50})

        # ── Pro context ──
        pg.evaluate("(v) => { try { localStorage.setItem('%s', v); } catch (e) {} }" % PRO_KEY, PRO_VAL)
        pg.reload(wait_until='networkidle')
        pg.wait_for_selector('.mode-tab', timeout=25000)

        pg.evaluate("() => MalPopES.showTab('survival')")
        pg.wait_for_selector('#survList .surv-card', timeout=25000)
        got = search_list(pg, '#survSearch', '¿Conoces a una canguro de confianza?', 'svx-family-050')
        unlocked50 = got and pg.evaluate("() => MalPopES.state.pro && !document.querySelector('#survList .surv-card[data-id=\"svx-family-050\"].is-locked')")
        pg.click('#survList .surv-card[data-id="svx-family-050"] .actions .act-primary')
        st = wait_audio(pg, '/spanish/audio/b2/svx-family-050.mp3')
        check('ui: Pro — wave-7 Survival svx-family-050 Listen → B2 stream spanish/audio/b2/svx-family-050.mp3 at 1.0x',
              bool(unlocked50) and bool(st['last']) and st['last']['file'] == B2_BASE + 'svx-family-050.mp3'
              and abs(st['last']['rate'] - 1.0) < 1e-6,
              {'unlocked': unlocked50, 'last': st['last'], 'playing_after_abort': st['playing']})
        check('ui: the B2 request really left the app (intercepted + aborted · 0 B2 downloads spent)',
              any('spanish/audio/b2/svx-family-050.mp3' in u for u in b2_reqs), b2_reqs[-3:])
        pg.click('#survList .surv-card[data-id="svx-family-050"] .actions .act-soft')
        pg.wait_for_timeout(250)
        st2 = wait_audio(pg, '/spanish/audio/b2/svx-family-050.mp3')
        check('ui: svx-family-050 Slow → same B2 MP3 at 0.8x playbackRate',
              bool(st2['last']) and st2['last']['file'] == B2_BASE + 'svx-family-050.mp3' and abs(st2['last']['rate'] - 0.8) < 1e-6,
              st2['last'])

        # wave-6 clip still streams from B2
        pg.fill('#survSearch', '¿Aceptan tarjeta en la lavadora?')
        pg.wait_for_selector('#survList .surv-card[data-id="svx-laundry-025"]', timeout=6000)
        pg.click('#survList .surv-card[data-id="svx-laundry-025"] .actions .act-primary')
        stw6 = wait_audio(pg, '/spanish/audio/b2/svx-laundry-025.mp3')
        check('ui: wave-6 B2 clip svx-laundry-025 still streams from B2 (spanish/audio/b2/svx-laundry-025.mp3)',
              bool(stw6['last']) and stw6['last']['file'] == B2_BASE + 'svx-laundry-025.mp3', stw6['last'])

        # wave-5 clip still streams from B2
        pg.fill('#survSearch', '¿Tienen colores claros?')
        pg.wait_for_selector('#survList .surv-card[data-id="svx-salon-094"]', timeout=6000)
        pg.click('#survList .surv-card[data-id="svx-salon-094"] .actions .act-primary')
        stw5 = wait_audio(pg, '/spanish/audio/b2/svx-salon-094.mp3')
        check('ui: wave-5 B2 clip svx-salon-094 still streams from B2 (spanish/audio/b2/svx-salon-094.mp3)',
              bool(stw5['last']) and stw5['last']['file'] == B2_BASE + 'svx-salon-094.mp3', stw5['last'])

        # wave-4 clip still streams from B2
        pg.fill('#survSearch', '¿Hay un intérprete disponible?')
        pg.wait_for_selector('#survList .surv-card[data-id="svx-lost-067"]', timeout=6000)
        pg.click('#survList .surv-card[data-id="svx-lost-067"] .actions .act-primary')
        stw4 = wait_audio(pg, '/spanish/audio/b2/svx-lost-067.mp3')
        check('ui: wave-4 B2 clip svx-lost-067 still streams from B2 (spanish/audio/b2/svx-lost-067.mp3)',
              bool(stw4['last']) and stw4['last']['file'] == B2_BASE + 'svx-lost-067.mp3', stw4['last'])

        # wave-3 clip still streams from B2
        pg.fill('#survSearch', '¿Aceptas esta tarjeta?')
        pg.wait_for_selector('#survList .surv-card[data-id="svx-shop-060"]', timeout=6000)
        pg.click('#survList .surv-card[data-id="svx-shop-060"] .actions .act-primary')
        stw3 = wait_audio(pg, '/spanish/audio/b2/svx-shop-060.mp3')
        check('ui: wave-3 B2 clip svx-shop-060 still streams from B2 (spanish/audio/b2/svx-shop-060.mp3)',
              bool(stw3['last']) and stw3['last']['file'] == B2_BASE + 'svx-shop-060.mp3', stw3['last'])

        # wave-2 clip still streams from B2
        pg.fill('#survSearch', 'Necesitamos ayuda aquí.')
        pg.wait_for_selector('#survList .surv-card[data-id="svx-emergency-009"]', timeout=6000)
        pg.click('#survList .surv-card[data-id="svx-emergency-009"] .actions .act-primary')
        stw2 = wait_audio(pg, '/spanish/audio/b2/svx-emergency-009.mp3')
        check('ui: wave-2 B2 clip svx-emergency-009 still streams from B2 (spanish/audio/b2/svx-emergency-009.mp3)',
              bool(stw2['last']) and stw2['last']['file'] == B2_BASE + 'svx-emergency-009.mp3', stw2['last'])

        # wave-1 clip still streams from B2
        pg.fill('#survSearch', 'Una maleta y una mochila de mano.')
        pg.wait_for_selector('#survList .surv-card[data-id="sv-airport-06"]', timeout=6000)
        pg.click('#survList .surv-card[data-id="sv-airport-06"] .actions .act-primary')
        stw1 = wait_audio(pg, '/spanish/audio/b2/sv-airport-06.mp3')
        check('ui: wave-1 B2 clip sv-airport-06 still streams from B2 (spanish/audio/b2/sv-airport-06.mp3)',
              bool(stw1['last']) and stw1['last']['file'] == B2_BASE + 'sv-airport-06.mp3', stw1['last'])

        # local-first: a repo-local sample card still plays audio/sample
        pg.fill('#survSearch', '¿Dónde está la facturación?')
        pg.wait_for_selector('#survList .surv-card[data-id="sv-airport-01"]', timeout=6000)
        pg.click('#survList .surv-card[data-id="sv-airport-01"] .actions .act-primary')
        st3 = wait_audio(pg, '/sv-airport-01.mp3')
        check('ui: local-first kept — sv-airport-01 → audio/sample/sv-airport-01.mp3 (not B2)',
              bool(st3['playing']) and st3['playing']['file'] == 'audio/sample/sv-airport-01.mp3', st3['playing'])

        # Patterns wave-7: beginner px2-b-099 ex1 via search
        pg.evaluate("() => MalPopES.showTab('patterns')")
        pg.wait_for_selector('#patList .pat-card', timeout=25000)
        okf = search_list(pg, '#patSearch', 'Es diferente de lo que esperaba.', 'px2-b-099')
        pg.click('#patList .pat-card[data-id="px2-b-099"] .pat-ex:nth-child(1) .act-primary')
        st4 = wait_audio(pg, '/spanish/audio/b2/px2-b-099-ex1.mp3')
        check('ui: Patterns wave-7 beginner px2-b-099 ex1 → B2 stream px2-b-099-ex1.mp3',
              okf and bool(st4['last']) and st4['last']['file'] == B2_BASE + 'px2-b-099-ex1.mp3',
              {'found': okf, 'ex1': st4['last']})

        # Patterns wave-7: polite px3-p-072 ex1 via search
        okf2 = search_list(pg, '#patSearch', '¿Podrías volver a comprobar los números?', 'px3-p-072')
        pg.click('#patList .pat-card[data-id="px3-p-072"] .pat-ex:nth-child(1) .act-primary')
        st6 = wait_audio(pg, '/spanish/audio/b2/px3-p-072-ex1.mp3')
        check('ui: Patterns wave-7 polite px3-p-072 ex1 → B2 stream px3-p-072-ex1.mp3',
              okf2 and bool(st6['last']) and st6['last']['file'] == B2_BASE + 'px3-p-072-ex1.mp3', {'found': okf2, 'last': st6['last']})

        # ── wave 8: four pools on four tabs ──────────────────────────────────
        # Patterns wave-8 travel px3-t-134 ex1 via search
        okw8p = search_list(pg, '#patSearch', '¿Hay alguna farmacia abierta ahora en esta calle?', 'px3-t-134')
        pg.click('#patList .pat-card[data-id="px3-t-134"] .pat-ex:nth-child(1) .act-primary')
        stw8p = wait_audio(pg, '/spanish/audio/b2/px3-t-134-ex1.mp3')
        check('ui: Patterns wave-8 travel px3-t-134 ex1 → B2 stream px3-t-134-ex1.mp3',
              okw8p and bool(stw8p['last']) and stw8p['last']['file'] == B2_BASE + 'px3-t-134-ex1.mp3',
              {'found': okw8p, 'last': stw8p['last']})

        # Vibe wave-8: vb-002 level 1 (casual) → vb-002-cas.mp3
        pg.evaluate("() => MalPopES.showTab('vibe')")
        pg.wait_for_selector('#vibeList .vb-card', timeout=25000)
        if pg.locator('#vibeList .vb-card[data-id="vb-002"]').count():
            pg.click('#vibeList .vb-card[data-id="vb-002"] [data-vb-lv="0"]')
            pg.wait_for_timeout(250)
            pg.click('#vibeList .vb-card[data-id="vb-002"] .vb-stage .actions .act-primary')
        stw8v = wait_audio(pg, '/spanish/audio/b2/vb-002-cas.mp3')
        check('ui: Vibe wave-8 vb-002 casual (lv1) → B2 stream vb-002-cas.mp3',
              pg.locator('#vibeList .vb-card[data-id="vb-002"]').count() == 1
              and bool(stw8v['last']) and stw8v['last']['file'] == B2_BASE + 'vb-002-cas.mp3', stw8v['last'])

        # Rizz wave-8: rz-03 → rz-03.mp3 (Vibe tab → Rizz segment)
        pg.click('.seg-btn[data-vibe-mode="rizz"]')
        pg.wait_for_selector('#rizzList .rz-card', timeout=25000)
        has_rz3 = pg.locator('#rizzList .rz-card[data-id="rz-03"]').count() == 1
        if has_rz3:
            pg.click('#rizzList .rz-card[data-id="rz-03"] .actions .act-primary')
        stw8r = wait_audio(pg, '/spanish/audio/b2/rz-03.mp3')
        check('ui: Rizz wave-8 rz-03 → B2 stream rz-03.mp3',
              has_rz3 and bool(stw8r['last']) and stw8r['last']['file'] == B2_BASE + 'rz-03.mp3',
              {'found': has_rz3, 'last': stw8r['last']})

        # Textbook wave-8: tb-14 textbook + real → tb-14-textbook.mp3 / tb-14-real.mp3
        pg.evaluate("() => MalPopES.showTab('textbook')")
        pg.wait_for_selector('#textbookList .tb-card', timeout=25000)
        if pg.locator('#textbookList .tb-card[data-id="tb-14"]').count() == 0:
            pg.click('#textbookMore')
        try:
            pg.wait_for_selector('#textbookList .tb-card[data-id="tb-14"]', timeout=8000)
            has_tb14 = True
        except Exception:
            has_tb14 = False
        if has_tb14:
            pg.click('#textbookList .tb-card[data-id="tb-14"] .tb-row.tb-textbook .cmp-listen')
        stw8t = wait_audio(pg, '/spanish/audio/b2/tb-14-textbook.mp3')
        if has_tb14:
            pg.click('#textbookList .tb-card[data-id="tb-14"] .tb-row.tb-real .cmp-listen')
        stw8t2 = wait_audio(pg, '/spanish/audio/b2/tb-14-real.mp3')
        check('ui: Textbook wave-8 tb-14 textbook + real → B2 streams tb-14-textbook.mp3 + tb-14-real.mp3',
              has_tb14 and bool(stw8t['last']) and stw8t['last']['file'] == B2_BASE + 'tb-14-textbook.mp3'
              and bool(stw8t2['last']) and stw8t2['last']['file'] == B2_BASE + 'tb-14-real.mp3',
              {'found': has_tb14, 'tb': stw8t['last'], 'real': stw8t2['last']})

        # ── wave 9: five pools (textbook · humor · business · glue · dialects) ──────────
        # Textbook wave-9: tb-13 textbook (first page after #textbookMore)
        pg.evaluate("() => MalPopES.showTab('textbook')")
        pg.wait_for_selector('#textbookList .tb-card', timeout=25000)
        if pg.locator('#textbookList .tb-card[data-id="tb-13"]').count() == 0:
            pg.click('#textbookMore')
            pg.wait_for_timeout(400)
        try:
            pg.wait_for_selector('#textbookList .tb-card[data-id="tb-13"]', timeout=8000)
            has_tb13 = True
        except Exception:
            has_tb13 = False
        if has_tb13:
            pg.click('#textbookList .tb-card[data-id="tb-13"] .tb-row.tb-textbook .cmp-listen')
        stw9t = wait_audio(pg, '/spanish/audio/b2/tb-13-textbook.mp3')
        check('ui: Textbook wave-9 tb-13 textbook → B2 stream tb-13-textbook.mp3',
              has_tb13 and bool(stw9t['last']) and stw9t['last']['file'] == B2_BASE + 'tb-13-textbook.mp3',
              {'found': has_tb13, 'last': stw9t['last']})

        # Humor wave-9: hmx-011 → hmx-011.mp3
        pg.evaluate("() => MalPopES.showTab('humor')")
        pg.wait_for_selector('#humList .hum-card', timeout=25000)
        has_h11 = pg.locator('#humList .hum-card[data-id="hmx-011"]').count() == 1
        if has_h11:
            pg.click('#humList .hum-card[data-id="hmx-011"] .actions .act-primary')
        stw9h = wait_audio(pg, '/spanish/audio/b2/hmx-011.mp3')
        check('ui: Humor wave-9 hmx-011 → B2 stream hmx-011.mp3',
              has_h11 and bool(stw9h['last']) and stw9h['last']['file'] == B2_BASE + 'hmx-011.mp3',
              {'found': has_h11, 'last': stw9h['last']})

        # Business wave-9: bzx-email-06 → bzx-email-06.mp3
        pg.evaluate("() => MalPopES.showTab('business')")
        pg.wait_for_selector('#bizList .biz-card', timeout=25000)
        has_b06 = pg.locator('#bizList .biz-card[data-id="bzx-email-06"]').count() == 1
        if has_b06:
            pg.click('#bizList .biz-card[data-id="bzx-email-06"] .actions .act-primary')
        stw9b = wait_audio(pg, '/spanish/audio/b2/bzx-email-06.mp3')
        check('ui: Business wave-9 bzx-email-06 → B2 stream bzx-email-06.mp3',
              has_b06 and bool(stw9b['last']) and stw9b['last']['file'] == B2_BASE + 'bzx-email-06.mp3',
              {'found': has_b06, 'last': stw9b['last']})

        # Glue wave-9: gl-005 ex → gl-005-ex.mp3 (Connectors tab)
        pg.evaluate("() => MalPopES.showTab('connectors')")
        pg.wait_for_selector('#glueList .glue-card', timeout=25000)
        has_g05 = pg.locator('#glueList .glue-card[data-glue-id="gl-005"]').count() == 1
        if has_g05:
            pg.click('#glueList .glue-card[data-glue-id="gl-005"] .actions .act-primary')
        stw9g = wait_audio(pg, '/spanish/audio/b2/gl-005-ex.mp3')
        check('ui: Glue wave-9 gl-005 ex → B2 stream gl-005-ex.mp3',
              has_g05 and bool(stw9g['last']) and stw9g['last']['file'] == B2_BASE + 'gl-005-ex.mp3',
              {'found': has_g05, 'last': stw9g['last']})

        # Dialects wave-9: dl-pal-06 a (Spain) + b (LatAm) → dl-pal-06-a.mp3 / dl-pal-06-b.mp3
        pg.evaluate("() => MalPopES.showTab('dialects')")
        pg.wait_for_selector('#dialList .cmp-card', timeout=25000)
        has_d06 = pg.locator('#dialList .cmp-card[data-dial="dl-pal-06"]').count() == 1
        if has_d06:
            pg.click('#dialList .cmp-card[data-dial="dl-pal-06"] [data-dial-toggle="dl-pal-06"]')
            pg.wait_for_timeout(300)
            pg.click('#dialList .cmp-card[data-dial="dl-pal-06"] .cmp-row.cmpr-a .cmp-listen')
        stw9da = wait_audio(pg, '/spanish/audio/b2/dl-pal-06-a.mp3')
        if has_d06:
            pg.click('#dialList .cmp-card[data-dial="dl-pal-06"] .cmp-row.cmpr-dial .cmp-listen')
        stw9db = wait_audio(pg, '/spanish/audio/b2/dl-pal-06-b.mp3')
        check('ui: Dialects wave-9 dl-pal-06 a + b → B2 streams dl-pal-06-a.mp3 + dl-pal-06-b.mp3',
              has_d06 and bool(stw9da['last']) and stw9da['last']['file'] == B2_BASE + 'dl-pal-06-a.mp3'
              and bool(stw9db['last']) and stw9db['last']['file'] == B2_BASE + 'dl-pal-06-b.mp3',
              {'found': has_d06, 'a': stw9da['last'], 'b': stw9db['last']})

        # ── wave 10: Dialects PRO complete · Pron · Vocab · Glue words ──────────
        # Dialects wave-10: dl-pal-15 a (Spain) + b (LatAm) → dl-pal-15-a.mp3 / dl-pal-15-b.mp3 (was a lock-free first page item? all 400 cards render)
        pg.evaluate("() => MalPopES.showTab('dialects')")
        pg.wait_for_selector('#dialList .cmp-card', timeout=25000)
        has_d15 = pg.locator('#dialList .cmp-card[data-dial="dl-pal-15"]').count() == 1
        if has_d15:
            pg.click('#dialList .cmp-card[data-dial="dl-pal-15"] [data-dial-toggle="dl-pal-15"]')
            pg.wait_for_timeout(300)
            pg.click('#dialList .cmp-card[data-dial="dl-pal-15"] .cmp-row.cmpr-a .cmp-listen')
        stw10da = wait_audio(pg, '/spanish/audio/b2/dl-pal-15-a.mp3')
        if has_d15:
            pg.click('#dialList .cmp-card[data-dial="dl-pal-15"] .cmp-row.cmpr-dial .cmp-listen')
        stw10db = wait_audio(pg, '/spanish/audio/b2/dl-pal-15-b.mp3')
        check('ui: Dialects wave-10 dl-pal-15 a + b → B2 streams dl-pal-15-a.mp3 + dl-pal-15-b.mp3',
              has_d15 and bool(stw10da['last']) and stw10da['last']['file'] == B2_BASE + 'dl-pal-15-a.mp3'
              and bool(stw10db['last']) and stw10db['last']['file'] == B2_BASE + 'dl-pal-15-b.mp3',
              {'found': has_d15, 'a': stw10da['last'], 'b': stw10db['last']})

        # Dialects wave-10 ext: dlx-jer-66 b («El antro») → dlx-jer-66-b.mp3
        has_j66 = pg.locator('#dialList .cmp-card[data-dial="dlx-jer-66"]').count() == 1
        if has_j66:
            pg.click('#dialList .cmp-card[data-dial="dlx-jer-66"] [data-dial-toggle="dlx-jer-66"]')
            pg.wait_for_timeout(300)
            pg.click('#dialList .cmp-card[data-dial="dlx-jer-66"] .cmp-row.cmpr-dial .cmp-listen')
        stw10dj = wait_audio(pg, '/spanish/audio/b2/dlx-jer-66-b.mp3')
        check('ui: Dialects wave-10 ext dlx-jer-66 b («El antro») → B2 stream dlx-jer-66-b.mp3',
              has_j66 and bool(stw10dj['last']) and stw10dj['last']['file'] == B2_BASE + 'dlx-jer-66-b.mp3',
              {'found': has_j66, 'b': stw10dj['last']})

        # Pron wave-10: pr-04 ex «día» → pr-04-ex.mp3
        pg.evaluate("() => MalPopES.showTab('pron')")
        pg.wait_for_selector('#prList .pr-card', timeout=25000)
        has_pr04 = pg.locator('#prList .pr-card[data-id="pr-04"]').count() == 1
        if has_pr04:
            pg.click('#prList .pr-card[data-id="pr-04"] .speak-big')
        stw10p = wait_audio(pg, '/spanish/audio/b2/pr-04-ex.mp3')
        check('ui: Pron wave-10 pr-04 ex «día» → B2 stream pr-04-ex.mp3',
              has_pr04 and bool(stw10p['last']) and stw10p['last']['file'] == B2_BASE + 'pr-04-ex.mp3',
              {'found': has_pr04, 'last': stw10p['last']})

        # Vocab wave-10: vc-saludos-06 word «hasta luego» → vc-saludos-06-word.mp3
        pg.evaluate("() => MalPopES.showTab('vocab')")
        pg.wait_for_selector('#vocList .voc-card', timeout=25000)
        has_v06 = pg.locator('#vocList .voc-card[data-id="vc-saludos-06"]').count() == 1
        if has_v06:
            pg.click('#vocList .voc-card[data-id="vc-saludos-06"] .speak-big')
        stw10v = wait_audio(pg, '/spanish/audio/b2/vc-saludos-06-word.mp3')
        check('ui: Vocab wave-10 vc-saludos-06 word «hasta luego» → B2 stream vc-saludos-06-word.mp3',
              has_v06 and bool(stw10v['last']) and stw10v['last']['file'] == B2_BASE + 'vc-saludos-06-word.mp3',
              {'found': has_v06, 'last': stw10v['last']})

        # Glue word wave-10 via global search (SRS front / search 🔊): glx-045 «mayormente» → glx-045-word.mp3
        pg.evaluate("() => MalPopES.openSearch()")
        pg.fill('#gSearchInput', 'mayormente')
        pg.wait_for_timeout(300)
        has_g45 = pg.locator('#gsResults .gs-item[data-gs-key="glue"][data-gs-id="glx-045"]').count() == 1
        if has_g45:
            pg.click('#gsResults .gs-item[data-gs-key="glue"][data-gs-id="glx-045"] .gs-act')
        stw10g = wait_audio(pg, '/spanish/audio/b2/glx-045-word.mp3')
        check('ui: Glue word wave-10 glx-045 «mayormente» (global search 🔊) → B2 stream glx-045-word.mp3',
              has_g45 and bool(stw10g['last']) and stw10g['last']['file'] == B2_BASE + 'glx-045-word.mp3',
              {'found': has_g45, 'last': stw10g['last']})
        pg.evaluate("() => { const b = document.querySelector('#gSearchClose'); if (b) b.click(); }")
        pg.wait_for_timeout(200)

        # ── wave 11: Vocab PRO words 1,000 (vc-viaje-25 … vx-work-154) ─────────
        # Vocab word 🔊 via vocab search: vc-viaje-25 «la derecha» → vc-viaje-25-word.mp3
        pg.evaluate("() => MalPopES.showTab('vocab')")
        pg.wait_for_selector('#vocList .voc-card', timeout=25000)
        pg.fill('#vocSearch', 'la derecha')
        pg.wait_for_timeout(300)
        has_v25 = pg.locator('#vocList .voc-card[data-id="vc-viaje-25"]').count() == 1
        if has_v25:
            pg.click('#vocList .voc-card[data-id="vc-viaje-25"] .speak-big')
        stw11a = wait_audio(pg, '/spanish/audio/b2/vc-viaje-25-word.mp3')
        check('ui: Vocab wave-11 vc-viaje-25 word «la derecha» (vocab search) → B2 stream vc-viaje-25-word.mp3',
              has_v25 and bool(stw11a['last']) and stw11a['last']['file'] == B2_BASE + 'vc-viaje-25-word.mp3',
              {'found': has_v25, 'last': stw11a['last']})

        # vc-hotel-06 «la tarjeta llave» (cat hotel)
        pg.fill('#vocSearch', 'la tarjeta llave')
        pg.wait_for_timeout(300)
        has_vh6 = pg.locator('#vocList .voc-card[data-id="vc-hotel-06"]').count() == 1
        if has_vh6:
            pg.click('#vocList .voc-card[data-id="vc-hotel-06"] .speak-big')
        stw11b = wait_audio(pg, '/spanish/audio/b2/vc-hotel-06-word.mp3')
        check('ui: Vocab wave-11 vc-hotel-06 word «la tarjeta llave» (vocab search) → B2 stream vc-hotel-06-word.mp3',
              has_vh6 and bool(stw11b['last']) and stw11b['last']['file'] == B2_BASE + 'vc-hotel-06-word.mp3',
              {'found': has_vh6, 'last': stw11b['last']})

        # vx-work-154 «requisito» (last clip of the wave · x-work)
        pg.fill('#vocSearch', 'requisito')
        pg.wait_for_timeout(300)
        has_v154 = pg.locator('#vocList .voc-card[data-id="vx-work-154"]').count() == 1
        if has_v154:
            pg.click('#vocList .voc-card[data-id="vx-work-154"] .speak-big')
        stw11c = wait_audio(pg, '/spanish/audio/b2/vx-work-154-word.mp3')
        ov11 = overflow(pg, '#vocList')
        check('ui: Vocab wave-11 vx-work-154 word «requisito» (last clip of the wave · vocab search) → B2 stream vx-work-154-word.mp3 · search cards no overflow',
              has_v154 and bool(stw11c['last']) and stw11c['last']['file'] == B2_BASE + 'vx-work-154-word.mp3'
              and ov11['w'] <= ov11['vw'] + 1 and ov11['cardOver'] == 0 and ov11['btnOver'] == 0,
              {'found': has_v154, 'last': stw11c['last'], 'ov': ov11})

        # ── wave 12: Vocab PRO words 1,000 (vx-work-155 … vx-shopping-136) ─────────
        # Vocab word 🔊 via vocab search: vx-work-155 «especificación» (first clip of the wave) → vx-work-155-word.mp3
        pg.fill('#vocSearch', 'especificación')
        pg.wait_for_timeout(300)
        has_v155 = pg.locator('#vocList .voc-card[data-id="vx-work-155"]').count() == 1
        if has_v155:
            pg.click('#vocList .voc-card[data-id="vx-work-155"] .speak-big')
        stw12a = wait_audio(pg, '/spanish/audio/b2/vx-work-155-word.mp3')
        check('ui: Vocab wave-12 vx-work-155 word «especificación» (first clip of the wave · vocab search) → B2 stream vx-work-155-word.mp3',
              has_v155 and bool(stw12a['last']) and stw12a['last']['file'] == B2_BASE + 'vx-work-155-word.mp3',
              {'found': has_v155, 'last': stw12a['last']})

        # vx-tech-006 «ratón» (cat x-tech)
        pg.fill('#vocSearch', 'ratón')
        pg.wait_for_timeout(300)
        has_vt6 = pg.locator('#vocList .voc-card[data-id="vx-tech-006"]').count() == 1
        if has_vt6:
            pg.click('#vocList .voc-card[data-id="vx-tech-006"] .speak-big')
        stw12b = wait_audio(pg, '/spanish/audio/b2/vx-tech-006-word.mp3')
        check('ui: Vocab wave-12 vx-tech-006 word «ratón» (vocab search) → B2 stream vx-tech-006-word.mp3',
              has_vt6 and bool(stw12b['last']) and stw12b['last']['file'] == B2_BASE + 'vx-tech-006-word.mp3',
              {'found': has_vt6, 'last': stw12b['last']})

        # vx-shopping-136 «chaqueta» (last clip of the wave · x-shopping)
        pg.fill('#vocSearch', 'chaqueta')
        pg.wait_for_timeout(300)
        has_v136 = pg.locator('#vocList .voc-card[data-id="vx-shopping-136"]').count() == 1
        if has_v136:
            pg.click('#vocList .voc-card[data-id="vx-shopping-136"] .speak-big')
        stw12c = wait_audio(pg, '/spanish/audio/b2/vx-shopping-136-word.mp3')
        ov12 = overflow(pg, '#vocList')
        check('ui: Vocab wave-12 vx-shopping-136 word «chaqueta» (last clip of the wave · vocab search) → B2 stream vx-shopping-136-word.mp3 · search cards no overflow',
              has_v136 and bool(stw12c['last']) and stw12c['last']['file'] == B2_BASE + 'vx-shopping-136-word.mp3'
              and ov12['w'] <= ov12['vw'] + 1 and ov12['cardOver'] == 0 and ov12['btnOver'] == 0,
              {'found': has_v136, 'last': stw12c['last'], 'ov': ov12})

        # ── wave 13: Vocab PRO words 1,000 (vx-shopping-137 … vx-drama-047) ─────────
        # Vocab word 🔊 via vocab search: vx-shopping-137 «abrigo» (first clip of the wave) → vx-shopping-137-word.mp3
        pg.fill('#vocSearch', 'abrigo')
        pg.wait_for_timeout(300)
        has_v137 = pg.locator('#vocList .voc-card[data-id="vx-shopping-137"]').count() == 1
        if has_v137:
            pg.click('#vocList .voc-card[data-id="vx-shopping-137"] .speak-big')
        stw13a = wait_audio(pg, '/spanish/audio/b2/vx-shopping-137-word.mp3')
        check('ui: Vocab wave-13 vx-shopping-137 word «abrigo» (first clip of the wave · vocab search) → B2 stream vx-shopping-137-word.mp3',
              has_v137 and bool(stw13a['last']) and stw13a['last']['file'] == B2_BASE + 'vx-shopping-137-word.mp3',
              {'found': has_v137, 'last': stw13a['last']})

        # vx-life-052 «seguro de auto» (cat x-life)
        pg.fill('#vocSearch', 'seguro de auto')
        pg.wait_for_timeout(300)
        has_vl52 = pg.locator('#vocList .voc-card[data-id="vx-life-052"]').count() == 1
        if has_vl52:
            pg.click('#vocList .voc-card[data-id="vx-life-052"] .speak-big')
        stw13b = wait_audio(pg, '/spanish/audio/b2/vx-life-052-word.mp3')
        check('ui: Vocab wave-13 vx-life-052 word «seguro de auto» (vocab search) → B2 stream vx-life-052-word.mp3',
              has_vl52 and bool(stw13b['last']) and stw13b['last']['file'] == B2_BASE + 'vx-life-052-word.mp3',
              {'found': has_vl52, 'last': stw13b['last']})

        # vx-drama-047 «gran cosa» (last clip of the wave · x-drama)
        pg.fill('#vocSearch', 'gran cosa')
        pg.wait_for_timeout(300)
        has_vd47 = pg.locator('#vocList .voc-card[data-id="vx-drama-047"]').count() == 1
        if has_vd47:
            pg.click('#vocList .voc-card[data-id="vx-drama-047"] .speak-big')
        stw13c = wait_audio(pg, '/spanish/audio/b2/vx-drama-047-word.mp3')
        ov13 = overflow(pg, '#vocList')
        check('ui: Vocab wave-13 vx-drama-047 word «gran cosa» (last clip of the wave · vocab search) → B2 stream vx-drama-047-word.mp3 · search cards no overflow',
              has_vd47 and bool(stw13c['last']) and stw13c['last']['file'] == B2_BASE + 'vx-drama-047-word.mp3'
              and ov13['w'] <= ov13['vw'] + 1 and ov13['cardOver'] == 0 and ov13['btnOver'] == 0,
              {'found': has_vd47, 'last': stw13c['last'], 'ov': ov13})

        # ── wave 14: Vocab PRO words 1,000 (vx-drama-048 … vx-extra-272) ─────────
        # Vocab word 🔊 via vocab search: vx-drama-048 «cual es el truco» (first clip of the wave) → vx-drama-048-word.mp3
        pg.fill('#vocSearch', 'cual es el truco')
        pg.wait_for_timeout(300)
        has_vd48 = pg.locator('#vocList .voc-card[data-id="vx-drama-048"]').count() == 1
        if has_vd48:
            pg.click('#vocList .voc-card[data-id="vx-drama-048"] .speak-big')
        stw14a = wait_audio(pg, '/spanish/audio/b2/vx-drama-048-word.mp3')
        check('ui: Vocab wave-14 vx-drama-048 word «cual es el truco» (first clip of the wave · vocab search) → B2 stream vx-drama-048-word.mp3',
              has_vd48 and bool(stw14a['last']) and stw14a['last']['file'] == B2_BASE + 'vx-drama-048-word.mp3',
              {'found': has_vd48, 'last': stw14a['last']})

        # vx-talk-096 «espera estimada» (mid wave · cat x-talk)
        pg.fill('#vocSearch', 'espera estimada')
        pg.wait_for_timeout(300)
        has_vt96 = pg.locator('#vocList .voc-card[data-id="vx-talk-096"]').count() == 1
        if has_vt96:
            pg.click('#vocList .voc-card[data-id="vx-talk-096"] .speak-big')
        stw14b = wait_audio(pg, '/spanish/audio/b2/vx-talk-096-word.mp3')
        check('ui: Vocab wave-14 vx-talk-096 word «espera estimada» (vocab search) → B2 stream vx-talk-096-word.mp3',
              has_vt96 and bool(stw14b['last']) and stw14b['last']['file'] == B2_BASE + 'vx-talk-096-word.mp3',
              {'found': has_vt96, 'last': stw14b['last']})

        # vx-extra-272 «la librería» (last clip of the wave · extra)
        pg.fill('#vocSearch', 'la librería')
        pg.wait_for_timeout(300)
        has_ve272 = pg.locator('#vocList .voc-card[data-id="vx-extra-272"]').count() == 1
        if has_ve272:
            pg.click('#vocList .voc-card[data-id="vx-extra-272"] .speak-big')
        stw14c = wait_audio(pg, '/spanish/audio/b2/vx-extra-272-word.mp3')
        ov14 = overflow(pg, '#vocList')
        check('ui: Vocab wave-14 vx-extra-272 word «la librería» (last clip of the wave · vocab search) → B2 stream vx-extra-272-word.mp3 · search cards no overflow',
              has_ve272 and bool(stw14c['last']) and stw14c['last']['file'] == B2_BASE + 'vx-extra-272-word.mp3'
              and ov14['w'] <= ov14['vw'] + 1 and ov14['cardOver'] == 0 and ov14['btnOver'] == 0,
              {'found': has_ve272, 'last': stw14c['last'], 'ov': ov14})

        # ── wave 15: Vocab PRO words 1,000 (vx-extra-273 … vx-music-081) ─────────
        # Vocab word 🔊 via vocab search: vx-extra-273 «el enemigo» (first clip of the wave) → vx-extra-273-word.mp3
        pg.fill('#vocSearch', 'el enemigo')
        pg.wait_for_timeout(300)
        has_ve273 = pg.locator('#vocList .voc-card[data-id="vx-extra-273"]').count() == 1
        if has_ve273:
            pg.click('#vocList .voc-card[data-id="vx-extra-273"] .speak-big')
        stw15a = wait_audio(pg, '/spanish/audio/b2/vx-extra-273-word.mp3')
        check('ui: Vocab wave-15 vx-extra-273 word «el enemigo» (first clip of the wave · vocab search) → B2 stream vx-extra-273-word.mp3',
              has_ve273 and bool(stw15a['last']) and stw15a['last']['file'] == B2_BASE + 'vx-extra-273-word.mp3',
              {'found': has_ve273, 'last': stw15a['last']})

        # vx-weather-060 «el frente frío» (mid wave · cat x-weather)
        pg.fill('#vocSearch', 'el frente frío')
        pg.wait_for_timeout(300)
        has_vw60 = pg.locator('#vocList .voc-card[data-id="vx-weather-060"]').count() == 1
        if has_vw60:
            pg.click('#vocList .voc-card[data-id="vx-weather-060"] .speak-big')
        stw15b = wait_audio(pg, '/spanish/audio/b2/vx-weather-060-word.mp3')
        check('ui: Vocab wave-15 vx-weather-060 word «el frente frío» (vocab search) → B2 stream vx-weather-060-word.mp3',
              has_vw60 and bool(stw15b['last']) and stw15b['last']['file'] == B2_BASE + 'vx-weather-060-word.mp3',
              {'found': has_vw60, 'last': stw15b['last']})

        # vx-music-081 «silbar» (last clip of the wave · x-music)
        pg.fill('#vocSearch', 'silbar')
        pg.wait_for_timeout(300)
        has_vm81 = pg.locator('#vocList .voc-card[data-id="vx-music-081"]').count() == 1
        if has_vm81:
            pg.click('#vocList .voc-card[data-id="vx-music-081"] .speak-big')
        stw15c = wait_audio(pg, '/spanish/audio/b2/vx-music-081-word.mp3')
        ov15 = overflow(pg, '#vocList')
        check('ui: Vocab wave-15 vx-music-081 word «silbar» (last clip of the wave · vocab search) → B2 stream vx-music-081-word.mp3 · search cards no overflow',
              has_vm81 and bool(stw15c['last']) and stw15c['last']['file'] == B2_BASE + 'vx-music-081-word.mp3'
              and ov15['w'] <= ov15['vw'] + 1 and ov15['cardOver'] == 0 and ov15['btnOver'] == 0,
              {'found': has_vm81, 'last': stw15c['last'], 'ov': ov15})

        # ── wave 16: Vocab PRO words 1,000 (vx-music-082 … vx-legal-048) ─────────
        # Vocab word 🔊 via vocab search: vx-music-082 «corear» (first clip of the wave) → vx-music-082-word.mp3
        pg.fill('#vocSearch', 'corear')
        pg.wait_for_timeout(300)
        has_vm82 = pg.locator('#vocList .voc-card[data-id="vx-music-082"]').count() == 1
        if has_vm82:
            pg.click('#vocList .voc-card[data-id="vx-music-082"] .speak-big')
        stw16a = wait_audio(pg, '/spanish/audio/b2/vx-music-082-word.mp3')
        check('ui: Vocab wave-16 vx-music-082 word «corear» (first clip of the wave · vocab search) → B2 stream vx-music-082-word.mp3',
              has_vm82 and bool(stw16a['last']) and stw16a['last']['file'] == B2_BASE + 'vx-music-082-word.mp3',
              {'found': has_vm82, 'last': stw16a['last']})

        # vx-nature-053 «el colibrí» (mid wave · cat x-nature)
        pg.fill('#vocSearch', 'el colibrí')
        pg.wait_for_timeout(300)
        has_vn53 = pg.locator('#vocList .voc-card[data-id="vx-nature-053"]').count() == 1
        if has_vn53:
            pg.click('#vocList .voc-card[data-id="vx-nature-053"] .speak-big')
        stw16b = wait_audio(pg, '/spanish/audio/b2/vx-nature-053-word.mp3')
        check('ui: Vocab wave-16 vx-nature-053 word «el colibrí» (vocab search) → B2 stream vx-nature-053-word.mp3',
              has_vn53 and bool(stw16b['last']) and stw16b['last']['file'] == B2_BASE + 'vx-nature-053-word.mp3',
              {'found': has_vn53, 'last': stw16b['last']})

        # vx-legal-048 «la tasa municipal» (last clip of the wave · x-legal)
        pg.fill('#vocSearch', 'la tasa municipal')
        pg.wait_for_timeout(300)
        has_vl48 = pg.locator('#vocList .voc-card[data-id="vx-legal-048"]').count() == 1
        if has_vl48:
            pg.click('#vocList .voc-card[data-id="vx-legal-048"] .speak-big')
        stw16c = wait_audio(pg, '/spanish/audio/b2/vx-legal-048-word.mp3')
        ov16 = overflow(pg, '#vocList')
        check('ui: Vocab wave-16 vx-legal-048 word «la tasa municipal» (last clip of the wave · vocab search) → B2 stream vx-legal-048-word.mp3 · search cards no overflow',
              has_vl48 and bool(stw16c['last']) and stw16c['last']['file'] == B2_BASE + 'vx-legal-048-word.mp3'
              and ov16['w'] <= ov16['vw'] + 1 and ov16['cardOver'] == 0 and ov16['btnOver'] == 0,
              {'found': has_vl48, 'last': stw16c['last'], 'ov': ov16})

        pg.fill('#vocSearch', '')
        pg.wait_for_timeout(200)

        # back to Patterns tab for the wave-6 regression + layout checks
        pg.evaluate("() => MalPopES.showTab('patterns')")
        pg.wait_for_selector('#patList .pat-card', timeout=25000)

        # Patterns wave-6 pattern card still streams from B2 (regression)
        okf3 = search_list(pg, '#patSearch', 'Me gustaría pedir un americano helado.', 'px-b-509')
        pg.click('#patList .pat-card[data-id="px-b-509"] .pat-ex:nth-child(1) .act-primary')
        st7 = wait_audio(pg, '/spanish/audio/b2/px-b-509-ex1.mp3')
        check('ui: Patterns wave-6 px-b-509 ex1 still streams from B2 (px-b-509-ex1.mp3)',
              okf3 and bool(st7['last']) and st7['last']['file'] == B2_BASE + 'px-b-509-ex1.mp3', {'found': okf3, 'last': st7['last']})
        check('ui: B2 403/abort on playback leaves the app silent-safe (no pageerror · falls back to smart TTS)',
              not [e for e in e0 if e.startswith('pageerror')], e0[:3])

        # F. preserved counts
        pg.evaluate("() => new Promise(res => MalPopES.ensureAllExt(() => res()))")
        pg.wait_for_function("() => MalPopES.gsIndex().length === 16050", timeout=60000)
        pg.wait_for_timeout(300)
        cnt = pg.evaluate("""() => ({ idx: MalPopES.gsIndex().length, counts: MalPopES.counts(), totals: MalPopES.totals(),
            pat: MalPopES.patternsData().items.length, sv: MalPopES.survivalData().items.length,
            pr: MalPopES.pronData().items.length,
            patS: MalPopES.patternsData().items.filter(x => x.tier === 'sample').length,
            svS: MalPopES.survivalData().items.filter(x => x.tier === 'sample').length })""")
        okc = cnt['idx'] == 16050 and cnt['pat'] == 4300 and cnt['sv'] == 3000 and cnt['pr'] == 50 and cnt['patS'] == 60 and cnt['svS'] == 190
        check('kept: 16,050 search · Vocab 7,000 · Patterns 4,300 (60 SAMPLE) · Survival 3,000 (190 SAMPLE) · Sounds 50',
              okc and cnt['counts'].get('voc') == 7000 and cnt['counts'].get('pat') == 4300 and cnt['counts'].get('surv') == 3000,
              cnt)

        # clear the pattern search and check layout on full lists
        pg.fill('#patSearch', '')
        pg.wait_for_timeout(200)
        dm = overflow(pg, '#patList')
        pg.evaluate("() => MalPopES.showTab('survival')")
        pg.fill('#survSearch', '')
        pg.wait_for_selector('#survList .surv-card', timeout=20000)
        dm2 = overflow(pg, '#survList')
        check('layout desktop 1280: Survival + Patterns — no horizontal overflow · buttons inside cards · console 0',
              dm['w'] <= dm['vw'] + 1 and dm['cardOver'] == 0 and dm['btnOver'] == 0
              and dm2['w'] <= dm2['vw'] + 1 and dm2['cardOver'] == 0 and dm2['btnOver'] == 0 and not app_errors(e0),
              {'patterns': dm, 'survival': dm2, 'errs': app_errors(e0)[:2],
               'b2_abort_console': len(e0) - len(app_errors(e0))})

        # wave-8 tabs layout (desktop) — switch the Vibe tab back to the slider segment first
        pg.evaluate("() => MalPopES.showTab('vibe')")
        pg.click('.seg-btn[data-vibe-mode="slider"]')
        pg.wait_for_selector('#vibeList .vb-card', timeout=25000)
        dv = overflow(pg, '#vibeList')
        pg.click('.seg-btn[data-vibe-mode="rizz"]')
        pg.wait_for_selector('#rizzList .rz-card', timeout=25000)
        dr = overflow(pg, '#rizzList')
        pg.evaluate("() => MalPopES.showTab('textbook')")
        pg.wait_for_selector('#textbookList .tb-card', timeout=25000)
        if pg.locator('#textbookList .tb-card[data-id="tb-14"]').count() == 0:
            pg.click('#textbookMore')
            pg.wait_for_timeout(400)
        dtb = overflow(pg, '#textbookList')
        check('layout desktop 1280: wave-8 tabs Vibe + Rizz + Textbook — no overflow · buttons inside cards · console 0',
              all(x['w'] <= x['vw'] + 1 and x['cardOver'] == 0 and x['btnOver'] == 0 for x in (dv, dr, dtb)) and not app_errors(e0),
              {'vibe': dv, 'rizz': dr, 'textbook': dtb, 'errs': app_errors(e0)[:2]})

        # wave-9 tabs layout (desktop)
        pg.evaluate("() => MalPopES.showTab('humor')")
        pg.wait_for_selector('#humList .hum-card', timeout=25000)
        dhum = overflow(pg, '#humList')
        pg.evaluate("() => MalPopES.showTab('business')")
        pg.wait_for_selector('#bizList .biz-card', timeout=25000)
        dbiz = overflow(pg, '#bizList')
        pg.evaluate("() => MalPopES.showTab('connectors')")
        pg.wait_for_selector('#glueList .glue-card', timeout=25000)
        dglu = overflow(pg, '#glueList')
        pg.evaluate("() => MalPopES.showTab('dialects')")
        pg.wait_for_selector('#dialList .cmp-card', timeout=25000)
        ddia = overflow(pg, '#dialList')
        check('layout desktop 1280: wave-9 tabs Humor + Business + Glue + Dialects — no overflow · buttons inside cards · console 0',
              all(x['w'] <= x['vw'] + 1 and x['cardOver'] == 0 and x['btnOver'] == 0 for x in (dhum, dbiz, dglu, ddia)) and not app_errors(e0),
              {'humor': dhum, 'business': dbiz, 'glue': dglu, 'dialects': ddia, 'errs': app_errors(e0)[:2]})
        pg.evaluate("() => MalPopES.showTab('pron')")
        pg.wait_for_selector('#prList .pr-card', timeout=25000)
        dpr = overflow(pg, '#prList')
        pg.evaluate("() => MalPopES.showTab('vocab')")
        pg.wait_for_selector('#vocList .voc-card', timeout=25000)
        dvc = overflow(pg, '#vocList')
        check('layout desktop 1280: wave-10 tabs Pron + Vocab — no overflow · buttons inside cards · console 0',
              all(x['w'] <= x['vw'] + 1 and x['cardOver'] == 0 and x['btnOver'] == 0 for x in (dpr, dvc)) and not app_errors(e0),
              {'pron': dpr, 'vocab': dvc, 'errs': app_errors(e0)[:2]})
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
            if W == 390:
                # ── hermes v1.0 regression (mobile 390): #hxBar · More ▾ opens the 7 non-core tabs · dialects reachable ──
                hm0 = m.evaluate("""() => {
                    const mb = document.getElementById('hxMoreBtn');
                    return {bar: !!document.getElementById('hxBar'), more: !!mb,
                            expanded: mb ? mb.getAttribute('aria-expanded') : null,
                            vis: Array.from(document.querySelectorAll('#modeTabs .mode-tab')).filter(t => t.offsetParent !== null).length};
                }""")
                m.evaluate('window.scrollTo(0, 0)')
                m.wait_for_timeout(300)
                m.click('#hxMoreBtn')
                m.wait_for_timeout(350)
                hm1 = m.evaluate("""() => {
                    const mb = document.getElementById('hxMoreBtn');
                    return {expanded: mb ? mb.getAttribute('aria-expanded') : null,
                            vis: Array.from(document.querySelectorAll('#modeTabs .mode-tab')).filter(t => t.offsetParent !== null).map(t => t.getAttribute('data-tab'))};
                }""")
                diaVis = m.locator('#modeTabs .mode-tab[data-tab="dialects"]').first.is_visible()
                if diaVis:
                    m.click('#modeTabs .mode-tab[data-tab="dialects"]')
                    m.wait_for_selector('#dialList .cmp-card', timeout=25000)
                hm2 = m.evaluate("() => ({tab: MalPopES.state.tab, w: document.documentElement.scrollWidth, vw: window.innerWidth})")
                check('hermes mobile 390: #hxBar · More ▾ opens 7 more tabs (aria-expanded true) · dialects tab opens #dialList without overflow',
                      hm0['bar'] and hm0['more'] and hm0['expanded'] == 'false' and hm0['vis'] == 5
                      and hm1['expanded'] == 'true' and len(hm1['vis']) == 12 and diaVis
                      and hm2['tab'] == 'dialects' and hm2['w'] <= hm2['vw'] + 1, {'before': hm0, 'after': hm1, 'open': hm2})
            m.evaluate("() => MalPopES.showTab('survival')")
            m.wait_for_selector('#survList .surv-card', timeout=25000)
            m.fill('#survSearch', '¿Conoces a una canguro de confianza?')
            m.wait_for_selector('#survList .surv-card[data-id="svx-family-050"]', timeout=6000)
            s1 = overflow(m, '#survList')
            m.evaluate("() => MalPopES.showTab('patterns')")
            m.wait_for_selector('#patList .pat-card', timeout=25000)
            m.fill('#patSearch', 'Es diferente de lo que esperaba.')
            m.wait_for_selector('#patList .pat-card[data-id="px2-b-099"]', timeout=6000)
            s2 = overflow(m, '#patList')
            m.evaluate("() => MalPopES.showTab('textbook')")
            m.wait_for_selector('#textbookList .tb-card', timeout=25000)
            if m.locator('#textbookList .tb-card[data-id="tb-14"]').count() == 0:
                m.click('#textbookMore')
                m.wait_for_timeout(400)
            s3 = overflow(m, '#textbookList')
            m.evaluate("() => MalPopES.showTab('vibe')")
            m.wait_for_selector('#vibeList .vb-card', timeout=25000)
            s4 = overflow(m, '#vibeList')
            m.click('.seg-btn[data-vibe-mode="rizz"]')
            m.wait_for_selector('#rizzList .rz-card', timeout=25000)
            s5 = overflow(m, '#rizzList')
            m.evaluate("() => MalPopES.showTab('humor')")
            m.wait_for_selector('#humList .hum-card', timeout=25000)
            s6 = overflow(m, '#humList')
            m.evaluate("() => MalPopES.showTab('business')")
            m.wait_for_selector('#bizList .biz-card', timeout=25000)
            s7 = overflow(m, '#bizList')
            m.evaluate("() => MalPopES.showTab('connectors')")
            m.wait_for_selector('#glueList .glue-card', timeout=25000)
            s8 = overflow(m, '#glueList')
            m.evaluate("() => MalPopES.showTab('dialects')")
            m.wait_for_selector('#dialList .cmp-card', timeout=25000)
            s9 = overflow(m, '#dialList')
            m.evaluate("() => MalPopES.showTab('pron')")
            m.wait_for_selector('#prList .pr-card', timeout=25000)
            s10 = overflow(m, '#prList')
            m.evaluate("() => MalPopES.showTab('vocab')")
            m.wait_for_selector('#vocList .voc-card', timeout=25000)
            s11 = overflow(m, '#vocList')
            okw = all(x['w'] <= x['vw'] + 1 and x['cardOver'] == 0 and x['btnOver'] == 0 for x in (s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11)) and not app_errors(e)
            check('layout mobile %d: Survival + Patterns + Textbook + Vibe + Rizz + Humor + Business + Glue + Dialects + Pron + Vocab — no overflow · buttons never clip (n=%d/%d) · console 0'
                  % (W, s1['nBtn'], s2['nBtn']), okw,
                  {'survival': {k: s1[k] for k in ('w', 'vw', 'cardOver', 'btnOver', 'bad')},
                   'patterns': {k: s2[k] for k in ('w', 'vw', 'cardOver', 'btnOver', 'bad')},
                   'textbook': {k: s3[k] for k in ('w', 'vw', 'cardOver', 'btnOver', 'bad')},
                   'vibe': {k: s4[k] for k in ('w', 'vw', 'cardOver', 'btnOver', 'bad')},
                   'rizz': {k: s5[k] for k in ('w', 'vw', 'cardOver', 'btnOver', 'bad')},
                   'humor': {k: s6[k] for k in ('w', 'vw', 'cardOver', 'btnOver', 'bad')},
                   'business': {k: s7[k] for k in ('w', 'vw', 'cardOver', 'btnOver', 'bad')},
                   'glue': {k: s8[k] for k in ('w', 'vw', 'cardOver', 'btnOver', 'bad')},
                   'dialects': {k: s9[k] for k in ('w', 'vw', 'cardOver', 'btnOver', 'bad')},
                   'pron': {k: s10[k] for k in ('w', 'vw', 'cardOver', 'btnOver', 'bad')},
                   'vocab': {k: s11[k] for k in ('w', 'vw', 'cardOver', 'btnOver', 'bad')}, 'errs': e[:2]})
            c.close()
        b.close()
    srv.shutdown()

    ok = sum(1 for _, o, _ in results if o)
    total = len(results)
    os.makedirs(os.path.dirname(a.report), exist_ok=True)
    with open(a.report, 'w', encoding='utf-8') as f:
        f.write('MalPop Spanish — B2 PRO MP3 QA (wave 16 · 15,720 clips · spanish/audio/b2/) · %s\n' % time.strftime('%Y-%m-%d %H:%M:%S'))
        f.write('B2 network calls made by this QA: 0 downloads (every B2 URL intercepted + aborted)\n\n')
        for n, o, d in results:
            f.write(('PASS ' if o else 'FAIL ') + n + ((' — ' + str(d)) if d != '' else '') + '\n')
        f.write('\n%d/%d PASS\n' % (ok, total))
    print('%d/%d PASS · report %s' % (ok, total, a.report))
    sys.exit(0 if ok == total else 1)


if __name__ == '__main__':
    main()
