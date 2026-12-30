"""La cuenta no se pierde ni rompe la app (#56, #57, #58 y #59). Lo guardado se mira en capa.json y en respaldos/.

1  dos ventanas (#56): la segunda no pisa lo de la primera, avisa y ofrece recargar; recargada, vuelve a guardar
2  importar (#57): un archivo que no es una cuenta sana no toca el disco; uno sano pide confirmación con lo que se reemplaza
   y deja copia previa; borrar todo, también
3  rescate (#57): con una cuenta que impide arrancar, la pantalla de rescate restaura un respaldo y la app abre
4  integrantes que ya no están (#58): un equipo sin su líder, uno sin nadie, un favorito y la mesa abren y dicen quién falta;
   en la mesa, quitar saca al que se tocó
5  ediciones (#59): se guarda solo lo cambiado, con lo demás de los datos de hoy; una edición entera de antes se convierte
"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from rutas import SALIDA  # noqa: E401
import glob, json, subprocess, re
from playwright.sync_api import sync_playwright
from harness import esperar
import harness

ok = harness.Chequeo()
SEM = {c['id']: c for c in harness.datos_js('MFF_SEED_CHARACTERS')['MFF_SEED_CHARACTERS']}
GR = SEM['ghost-rider']
U1 = GR['uniforms'][0]
A, B, C = 'ghost-rider::base', 'captain-america::base', 'hulk::base'
FUERA = 'ghost-rider::u-ya-no-esta'
origen = harness.origen_local()


def leer(d): return json.load(open(os.path.join(d, 'capa.json'), encoding='utf-8'))
def copias(d, p): return sorted(glob.glob(os.path.join(d, 'respaldos', p)))


def abrir(b, capa):
    d = harness.carpeta_datos()
    json.dump(capa, open(os.path.join(d, 'capa.json'), 'w'))
    srv, url = harness.levantar(d, origen)
    ctx = b.new_context(viewport={'width': 1500, 'height': 1000})
    return d, srv, url, ctx


def pagina(ctx, url, errores, dialogos=None):
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errores.append(str(e)))
    pg.on('console', lambda m: errores.append(m.text) if m.type == 'error' and 'status of' not in m.text else None)
    def dialogo(d):
        if dialogos is not None: dialogos.append((d.type, d.message))
        d.accept()
    pg.on('dialog', dialogo)
    pg.goto(url); pg.wait_for_selector('main')
    return pg


with sync_playwright() as p:
    b = p.chromium.launch()

    # 1: dos ventanas
    errores = []
    d, srv, url, ctx = abrir(b, {})
    v1, v2 = pagina(ctx, url, errores), pagina(ctx, url, errores)
    v1.wait_for_selector('.ccard'); v2.wait_for_selector('.ccard')
    v1.click('nav.topnav [data-a="mesaToggle"]'); v1.wait_for_timeout(500)
    ok('1 la primera ventana guarda', leer(d)['prefs']['mesa'] is True)
    v2.click('[data-a="lang"]'); v2.wait_for_timeout(500)
    ok('1 la segunda no pisa lo de la primera', leer(d)['prefs']['mesa'] is True and leer(d)['prefs']['lang'] == 'es', leer(d)['prefs']['lang'])
    aviso = v2.inner_text('#avisos')
    ok('1 y lo dice, con el botón para recargar', 'Another window' in aviso and v2.locator('#avisos [data-a="usarDatos"]').count() == 1, aviso[:120])
    v2.click('#avisos [data-a="usarDatos"]'); v2.wait_for_selector('.ccard'); v2.wait_for_timeout(300)
    ok('1 recargada ve lo de la primera', v2.get_attribute('nav.topnav [data-a="mesaToggle"]', 'aria-pressed') == 'true')
    v2.click('[data-a="lang"]'); v2.wait_for_timeout(500)
    ok('1 y vuelve a guardar', leer(d)['prefs']['lang'] == 'en' and leer(d)['prefs']['mesa'] is True)
    ok('1 sin errores', not errores, errores)
    ctx.close(); srv.terminate()

    # 2: importar y borrar
    errores, dialogos = [], []
    propia = {'teams': [{'id': 'eq-1', 'name': 'Mi equipo', 'members': [A, B], 'lider': A, 'reason': '', 'modeId': ''}], 'ruta': {'hulk': 't2'}}
    d, srv, url, ctx = abrir(b, propia)
    pg = pagina(ctx, url, errores, dialogos)
    pg.click('nav.topnav [data-a="goCuenta"]'); pg.click('.cutabs [data-a="cuentaTab"][data-v="capa"]')
    def importar(contenido):
        ruta = os.path.join(d, 'importar.json'); open(ruta, 'w').write(contenido if isinstance(contenido, str) else json.dumps(contenido))
        dialogos.clear(); antes = open(os.path.join(d, 'capa.json')).read()
        pg.set_input_files('[data-a="importUser"]', ruta); pg.wait_for_timeout(700)
        return open(os.path.join(d, 'capa.json')).read() != antes, list(dialogos)
    eq = lambda **k: {'teams': [dict({'id': 'e', 'name': 'x', 'members': [A, B], 'lider': A}, **k)]}
    malos = {'no es JSON': '{roto', 'una lista': [], 'nada de una cuenta': {'hola': 1}, 'un equipo sin integrantes': eq(members=[], lider=None),
             'un equipo sin la lista': {'teams': [{'id': 'e', 'name': 'x'}]}, 'un líder ajeno': eq(lider=C),
             'un id con comillas': eq(id='e" onclick="x'), 'una clave con etiquetas': eq(members=['<img>::base', A]),
             'una imagen de afuera': {'images': {'brand-logo': 'https://ejemplo.com/x.png'}},
             'una imagen con comillas': {'images': {'brand-logo': 'data:image/png;base64,AA" onerror="x'}},
             'un modo sin número': {'modes': [{'id': 'm', 'name': 'm', 'teamSize': '3" x="'}]},
             'una lista sin filas': {'lists': [{'id': 'l', 'name': 'l'}]}, 'equipos que no son lista': {'teams': {'a': 1}}}
    for nombre, x in malos.items():
        cambio, ds = importar(x)
        ok(f'2 importar {nombre}: lo rechaza y no toca el disco', not cambio and [t for t, _ in ds] == ['alert'], ds)
    ok('2 y la app sigue con la cuenta de antes', pg.evaluate("location.hash") != '' and 'Mi equipo' in (pg.click('.cutabs [data-a="goTeams"]') or pg.inner_text('main')))
    pg.click('.cutabs [data-a="cuentaTab"][data-v="capa"]')
    n = len(copias(d, 'antes-*.json'))
    cambio, ds = importar({'teams': [], 'prefs': {'lang': 'es'}})
    ok('2 uno sano pide confirmación con lo que se reemplaza', len(ds) == 1 and ds[0][0] == 'confirm' and '1 equipos' in ds[0][1] and '0 equipos' in ds[0][1], ds)
    ok('2 lo guarda y deja copia previa', cambio and len(copias(d, 'antes-*.json')) == n + 1
       and json.load(open(copias(d, 'antes-*.json')[-1]))['teams'][0]['name'] == 'Mi equipo')
    exportada = dict(leer(d), teams=propia['teams'])
    cambio, ds = importar(exportada)
    ok('2 una cuenta exportada por la app entra entera', cambio and leer(d)['teams'][0]['name'] == 'Mi equipo', ds)
    pg.click('[data-a="resetUser"]'); pg.wait_for_timeout(600)
    ok('2 borrar todo deja copia previa', leer(d)['teams'] == [] and json.load(open(copias(d, 'antes-*.json')[-1]))['teams'][0]['name'] == 'Mi equipo')
    ok('2 sin errores', not errores, errores)
    ctx.close(); srv.terminate()

    # 3: rescate
    errores = []
    d, srv, url, ctx = abrir(b, {})
    json.dump(propia, open(os.path.join(d, 'capa.json'), 'w'))
    os.makedirs(os.path.join(d, 'respaldos'), exist_ok=True)
    json.dump(propia, open(os.path.join(d, 'respaldos', 'capa-2026-12-01.json'), 'w'))
    open(os.path.join(d, 'capa.json'), 'w').write('{"teams": [{"members": 3}]}')
    pg = pagina(ctx, url, [])
    pg.wait_for_selector('.fatal')
    r = pagina(ctx, url.replace('index.html', 'rescate'), errores)
    r.wait_for_selector('#restaurar:not([hidden])')
    ok('3 el rescate ofrece el respaldo', r.locator('#restaurar option').count() == 1, r.inner_text('#restaurar'))
    r.screenshot(path=f'{SALIDA}/rescate_restaurar.png')
    r.click('#restaurar button'); esperar(r, "document.querySelector('#aviso').textContent.includes('restaurada')")
    ok('3 lo restaura y guarda la rota aparte', leer(d) == propia and '"members": 3' in open(copias(d, 'antes-*.json')[-1]).read())
    pg.goto('about:blank'); pg.goto(url); pg.wait_for_selector('.ccard')
    ok('3 la app abre', pg.locator('.ccard').count() > 0)
    ok('3 sin errores', not errores, errores)
    ctx.close(); srv.terminate()

    # 4: integrantes que ya no están
    errores = []
    capa = {'teams': [{'id': 'eq-1', 'name': 'Sin líder', 'members': [B, FUERA], 'lider': FUERA, 'reason': '', 'modeId': ''},
                      {'id': 'eq-2', 'name': 'Sin nadie', 'members': ['nadie::base', FUERA], 'reason': '', 'modeId': ''}],
            'favoritos': [{'id': 'fav-1', 'members': [FUERA, 'nadie::base', 'nadie2::base'], 'ctx': None}, {'id': 'fav-2', 'members': [FUERA, B, C], 'ctx': 'pvp'}],
            'descartados': [['nadie', 'hulk', 'captain-america']], 'mesa': {'members': [FUERA, B, C], 'modeId': '', 'abxDia': 1, 'abxDif': '', 'name': ''}, 'prefs': {'mesa': True}}
    d, srv, url, ctx = abrir(b, capa)
    pg = pagina(ctx, url, errores); pg.wait_for_selector('.ccard')
    harness.ir_a_equipos(pg)
    main = pg.inner_text('main')
    ok('4 Equipos abre y dice quién falta', main.count('Ya no está en los datos') == 4 and 'Ghost Rider (el uniforme que llevaba)' in main and 'nadie::base' in main, main.count('Ya no está en los datos'))
    ok('4 la mesa muestra al que falta y no deja guardar', pg.locator('.mslot').count() >= 3 and 'Ghost Rider (el uniforme que llevaba)' in pg.inner_text('.mesa')
       and pg.is_disabled('[data-a="mesaGuardar"]'))
    pg.screenshot(path=f'{SALIDA}/equipos_ausentes.png')
    pg.click(f'.mesa [data-a="mesaQuitar"][data-key="{B}"]'); pg.wait_for_timeout(400)
    ok('4 quitar en la mesa saca al que se tocó', leer(d)['mesa']['members'] == [FUERA, C], leer(d)['mesa']['members'])
    pg.click(f'.mesa [data-a="mesaLider"][data-key="{C}"]'); pg.wait_for_timeout(400)
    ok('4 y «hacer líder» sube al que se tocó', leer(d)['mesa']['members'] == [C, FUERA], leer(d)['mesa']['members'])
    pg.goto(url + '#/personaje/hulk/base/cuenta'); pg.wait_for_timeout(800)
    ok('4 la ficha abre con esos equipos', pg.locator('main h1').count() > 0)
    ok('4 sin errores', not errores, errores)
    ctx.close(); srv.terminate()

    # 5: ediciones
    errores = []
    vieja = json.loads(json.dumps(GR)); vieja['name'] = 'Motoquero'; vieja['stats'] = {'recovery_rate': '99'}; vieja['uniforms'] = vieja['uniforms'][:1]
    vieja['uniforms'][0]['cost'] = 'gratis'
    d, srv, url, ctx = abrir(b, {'charEdits': {'ghost-rider': vieja}})
    pg = pagina(ctx, url, errores); pg.wait_for_selector('.ccard'); pg.wait_for_timeout(400)
    esp = {'campos': {'name': 'Motoquero'}, 'uniformes': {'editados': {U1['id']: {'cost': 'gratis'}}, 'nuevos': [], 'quitados': []}}
    ok('5 la edición entera de antes queda en lo que cambia', leer(d)['ediciones'] == {'ghost-rider': esp} and not leer(d).get('charEdits'), leer(d)['ediciones'])
    pg.click('nav.topnav [data-a="goCuenta"]'); pg.click('.cutabs [data-a="cuentaTab"][data-v="propios"]')
    main = pg.inner_text('main')
    ok('5 Tus personajes avisa y dice qué cambia', 'congelados' in main and 'Uniformes (1)' in main, main[:300])
    pg.goto(url + '#/personaje/ghost-rider/base/resumen'); pg.wait_for_timeout(800)
    op = pg.locator('[data-a="uniformSel"] option').count() or pg.locator(f'[data-uid^="ghost-rider-"]').count()
    ok('5 los uniformes que la copia vieja no tenía se ven, con el nombre editado', op >= len(GR['uniforms']) and 'motoquero' in pg.inner_text('main').lower(), (op, len(GR['uniforms'])))
    # editar un campo desde el editor
    pg.click('nav.topnav [data-a="goCuenta"]'); pg.click('.cutabs [data-a="cuentaTab"][data-v="propios"]')
    pg.click('[data-a="edit"][data-cid="ghost-rider"]')
    pg.fill('[data-a="edField"][data-f="name"]', GR['name']); pg.fill('[data-a="edField"][data-f="striker"]', '2')
    pg.click('[data-a="edNext"]'); pg.click('[data-a="edNext"]'); pg.click('[data-a="edSave"]'); pg.wait_for_timeout(500)
    esp['campos'] = {'striker': '2'}
    ok('5 el editor guarda solo lo que cambia', leer(d)['ediciones']['ghost-rider'] == esp, leer(d)['ediciones']['ghost-rider'])
    ok('5 sin errores', not errores, errores)
    ctx.close(); srv.terminate()
    b.close()
ok.fin()
