"""Una dirección por pantalla y los avisos como estado (#41): cada sección, pestaña y ficha pone la suya; recargar o abrirla
lleva al mismo lugar; «Atrás» la acompaña; una que no existe lo dice. Los avisos van en un botón de la barra que abre su
panel, sin empujar la pantalla; un error lo abre solo. Y ninguna pantalla se desplaza de costado, de 360 a 1300 px."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import origen_local, carpeta_datos, levantar, Chequeo, ir_a_referencia
from playwright.sync_api import sync_playwright
ok = Chequeo()
# (dirección, texto que tiene que estar en <main>)
LUGARES = [('tier-lists/tv-general', 'Tier lists'), ('modos/world-boss', 'Jefe mundial'), ('objetos/jarvis', 'J.A.R.V.I.S.'),
           ('glosario/app', 'Atravesar protecciones'), ('historico/balance/thor', 'Thor'), ('guia', 'Guía'), ('equipos', 'Equipos'),
           ('mi-cuenta/plan', 'Qué jugar hoy'), ('ajustes', 'Ajustes'), ('personaje/thor/base/armado', 'Thor'),
           ('comparar/thor::base/hulk::base', 'Comparativa')]
MALAS = ['nada', 'personaje/no-existe', 'personaje/thor/no-existe', 'personaje/thor/base/nada', 'modos/no-existe', 'objetos/nada',
         'comparar/thor::base/no-existe::base', 'historico/nada', '%zz']
ESTADO = "({ hash: decodeURIComponent(location.hash), view: history.state.view, main: document.querySelector('main').innerText.toLowerCase(), n: history.state.n })"
srv, url = levantar(carpeta_datos(), origen_local())
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1300, 'height': 900}); errores = []
        pg.on('pageerror', lambda e: errores.append(str(e)))
        pg.goto(url); pg.wait_for_selector('.ccard')
        est = lambda: pg.evaluate(ESTADO)
        ok('1 sin dirección abre el roster, y la pone', est()['hash'] == '#/roster', est()['hash'])

        # 1. la dirección sigue lo que se toca, y «Atrás» la acompaña
        ir_a_referencia(pg, 'goObjetos'); pg.click('[data-a="objTab"][data-v="iso"]')
        ok('1 Objetos › ISO-8', est()['hash'] == '#/objetos/iso', est()['hash'])
        ir_a_referencia(pg, 'goGlosario'); pg.click('[data-a="glTab"][data-v="app"]')
        ok('1 Glosario › Efectos de la app', est()['hash'] == '#/glosario/app', est()['hash'])
        pg.go_back(); pg.go_back(); pg.wait_for_timeout(300)      # la portada de Referencia está en el medio
        ok('1 «Atrás» vuelve a Objetos › ISO-8 con su dirección', est()['hash'] == '#/objetos/iso' and est()['view'] == 'objetos', est()['hash'])
        pg.go_forward(); pg.go_forward(); pg.wait_for_timeout(300)
        ok('1 y adelante, a la pestaña del Glosario en que se estaba', est()['hash'] == '#/glosario/app' and 'atravesar protecciones' in est()['main'], est()['hash'])

        # 2. abrir una dirección y recargar
        for d, texto in LUGARES:
            pg.evaluate("h => { location.hash = '#/' + h }", d); pg.wait_for_timeout(200)
            a = est(); pg.reload(); pg.wait_for_selector('main'); pg.wait_for_timeout(300); r = est()
            ok(f'2 {d}: escrita a mano abre su lugar, y recargar lo conserva', a['hash'].startswith('#/' + d) and texto.lower() in a['main']
               and r['hash'] == a['hash'] and r['view'] == a['view'] and texto.lower() in r['main'] and pg.locator('#avisosbtn').is_hidden(), (a['hash'], r['hash']))

        # 3. las que no existen
        for d in MALAS:
            pg.evaluate("h => { location.hash = '#/' + h }", d); pg.wait_for_timeout(200)
            ok(f'3 {d}: al roster, y lo dice con el panel abierto', est()['view'] == 'roster' and pg.locator('#avisos').is_visible()
               and '#/' + d in pg.locator('#avisos').inner_text(), pg.evaluate("document.querySelector('#avisos').innerText")[:120])
        ok('3 el botón dice el aviso', pg.locator('#avisosbtn').inner_text() == 'Dirección desconocida', pg.locator('#avisosbtn').inner_text())
        ok('3 el panel ocupa su lugar: no tapa la vista', pg.evaluate("document.querySelector('#avisos').getBoundingClientRect().bottom <= document.querySelector('main').getBoundingClientRect().top + .5"))
        pg.keyboard.press('Escape')
        y = pg.evaluate("document.querySelector('main').getBoundingClientRect().top + scrollY")
        ok('3 Esc cierra el panel y el botón queda', pg.locator('#avisos').is_hidden() and pg.locator('#avisosbtn').is_visible())
        pg.click('#avisosbtn'); pg.click('[data-a="ocultarDireccion"]')
        ok('3 ocultarlo saca el botón, y la pantalla vuelve a su lugar', pg.locator('#avisosbtn').is_hidden() and pg.locator('#avisos').is_hidden()
           and pg.evaluate("document.querySelector('main').getBoundingClientRect().top + scrollY") == y)
        ok('sin errores de página', not errores, errores[:3])
        pg.close()

        # 4. anchos: sin desplazamiento de costado, con y sin aviso
        for w in (360, 390, 768, 1024, 1300):
            pg = b.new_page(viewport={'width': w, 'height': 800}); pg.on('pageerror', lambda e: errores.append(str(e)))
            pg.goto(url); pg.wait_for_selector('main'); anchas = []
            for d in ['roster'] + [d for d, _ in LUGARES]:
                pg.evaluate("h => { location.hash = '#/' + h }", d); pg.wait_for_timeout(150)
                x = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
                if x > 0: anchas.append((d, x))
            ok(f'4 a {w} px ninguna pantalla se desplaza de costado', not anchas, anchas)
            pg.evaluate("location.hash = '#/nada'"); pg.wait_for_timeout(200)
            r = pg.evaluate("(() => { const r = document.querySelector('#avisosbtn').getBoundingClientRect(); return [r.left, r.right, document.documentElement.scrollWidth] })()")
            ok(f'4 a {w} px el botón de los avisos está a la vista', r[0] >= 0 and r[1] <= w and r[2] <= w, r)
            pg.close()
        ok('sin errores de página en ningún ancho', not errores, errores[:3])
        b.close()
finally:
    srv.terminate(); srv.wait()
ok.fin()
