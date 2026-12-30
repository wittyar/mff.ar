"""Arranque de la app del repo para las pruebas: carpeta de datos nueva con el data.js
recién construido, y un origen local que publica ese mismo datos.json y un latest.json
de la misma versión (así la app no baja nada de GitHub en medio de la prueba).

Los datos (data.js, datos.json, docs/ e images/) salen de DATOS: el repo, o la carpeta que diga
la variable de entorno MFF_DATOS (una carpeta armada con el build sobre work/, cuando el data.js del
repo es de un formato anterior al de version.json: ver LEEME.md). El programa sale siempre de RAIZ."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from rutas import RAIZ  # noqa: E401
import http.server, json, os, shutil, subprocess, sys, tempfile, threading, time

from playwright.sync_api import Error

DATOS = os.environ.get('MFF_DATOS', RAIZ)
if DATOS != RAIZ:
    print(f'datos de las pruebas: {DATOS} (MFF_DATOS), no los del repo', flush=True)


def origen_local():
    pub = tempfile.mkdtemp(prefix='mffpub-')
    shutil.copy(os.path.join(DATOS, 'datos.json'), pub)
    # Desde la 1.0.30 la app lee los de su formato, en datos/<formato>/ (#1); la raíz, las versiones anteriores.
    f = json.load(open(os.path.join(DATOS, 'datos.json'), encoding='utf-8'))['formato']
    os.makedirs(os.path.join(pub, 'datos', str(f)))
    shutil.copy(os.path.join(DATOS, 'datos.json'), os.path.join(pub, 'datos', str(f)))
    v = json.load(open(os.path.join(RAIZ, 'version.json'), encoding='utf-8'))
    json.dump({'version': v['version'], 'python': v['python'], 'notas': '', 'formato_datos': v['formato_datos'],
               'parche': {'url': 'x', 'sha256': '0' * 64, 'bytes': 1},
               'instalador': {'url': 'https://github.com/wittyar/mff.ar/releases/latest', 'sha256': '0' * 64, 'bytes': 1}},
              open(os.path.join(pub, 'latest.json'), 'w'))

    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k): super().__init__(*a, directory=pub, **k)
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{srv.server_port}/'


def carpeta_datos(primer_uso=False):
    """Carpeta de datos nueva. Sin primer_uso lleva una capa guardada vacía (capa.json con {}), como la de quien ya abrió
    la app: sin capa, la app abre la bienvenida del recorrido encima de todo (1.0.54). Con primer_uso, sin capa.json: lo
    que ve alguien que la abre por primera vez (verif_recorrido, verif_capa)."""
    d = tempfile.mkdtemp(prefix='mffdatos-')
    for f in ('data.js', 'datos.json'):
        shutil.copy(os.path.join(DATOS, f), d)
    shutil.copytree(os.path.join(DATOS, 'docs'), os.path.join(d, 'docs'))
    os.symlink(os.path.join(DATOS, 'images'), os.path.join(d, 'images'))
    if not primer_uso:
        json.dump({}, open(os.path.join(d, 'capa.json'), 'w'))
    return d


def programa_parchado():
    """Una copia del programa como queda después de un parche: los archivos nuevos con los datos iniciales de la versión
    instalada, de un formato anterior. Ahí la app no abre con lo que trae el programa (#62) y baja los publicados."""
    d = tempfile.mkdtemp(prefix='mffprog-')
    for f in ('index.html', 'app.js', 'styles.css', 'version.json'):
        shutil.copy(os.path.join(RAIZ, f), d)
    shutil.copytree(os.path.join(RAIZ, 'desktop'), os.path.join(d, 'desktop'))
    m = json.load(open(os.path.join(DATOS, 'datos.json'), encoding='utf-8'))
    json.dump({**m, 'formato': m['formato'] - 1}, open(os.path.join(d, 'datos.json'), 'w'))
    shutil.copy(os.path.join(DATOS, 'data.js'), d)
    return d


def levantar(datos, origen, raiz=RAIZ):
    # --espera-latido 900: las pruebas evalúan en la página bloques de minutos (verif_consistencia), y mientras
    # tanto la página no late; con los 180 s de siempre, dos pruebas pesadas a la vez apagaban el servidor.
    srv = subprocess.Popen([sys.executable, 'desktop/lanzador.py', '--datos', datos, '--sin-ventana', '--espera-latido', '900',
                            '--origen-datos', origen, '--origen-app', origen + 'latest.json'],
                           cwd=raiz, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    for _ in range(40):
        linea = srv.stdout.readline()
        if 'abriendo' in linea:
            return srv, linea.split('abriendo')[1].strip()
    raise SystemExit('el servidor no arrancó')


def esperar(pg, expresion, arg=None, timeout=30000):
    """Hasta que la expresión dé verdadero en la página. En lugar de page.wait_for_function, que la evalúa con eval desde
    adentro de la página y la política de contenido del servidor no lo deja."""
    limite = time.monotonic() + timeout / 1000
    while True:
        try:
            if pg.evaluate(expresion, arg):
                return
        except Error as e:
            if 'context was destroyed' not in str(e) and 'navigation' not in str(e):   # la página se está recargando
                raise
        if time.monotonic() > limite:
            raise TimeoutError(f'no pasó en {timeout / 1000:.0f} s: {expresion[:200]}')
        pg.wait_for_timeout(100)


class Chequeo:
    """Los chequeos de una prueba. fin(), al final de todo, termina el programa con 1 si alguno falló o si no hubo ninguno."""

    def __init__(self):
        self.n, self.fallas = 0, []

    def __call__(self, nombre, cond, detalle=''):
        print(('OK   ' if cond else 'FALLA'), nombre, '|', detalle)
        self.n += 1
        if not cond:
            self.fallas.append(nombre)

    def fin(self):
        print('\nFALLAS:', self.fallas or ('ninguna' if self.n else 'no se corrió ningún chequeo'))
        sys.exit(1 if self.fallas or not self.n else 0)


def datos_js(*globales):
    """Globales de data.js (vía node), para sacar ids y nombres sin depender de la app."""
    js = ("const vm=require('vm'),fs=require('fs');const c={window:{}};vm.createContext(c);"
          f"vm.runInContext(fs.readFileSync('{DATOS}/data.js','utf8'),c);"
          f"process.stdout.write(JSON.stringify({{{','.join(f'{g}:c.window.{g}' for g in globales)}}}));")
    return json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)


# Los apartados de Mi cuenta, por lugar (CUENTA_LUGARES de app.js): la segunda sub-barra es la del lugar abierto.
LUGARES = {'roster': 'roster', 'progreso': 'roster', 'propios': 'roster', 'marcas': 'roster', 'plan': 'plan', 'cromos': 'cromos', 'capa': 'cromos'}


def ir_a_cuenta(pg, tab):
    """Mi cuenta › el lugar › el apartado (cuentaTab)."""
    pg.click('nav.topnav [data-a="goCuenta"]')
    pg.locator(f'.cutabs [data-a="cuentaTab"][data-v="{LUGARES[tab]}"]').first.click()
    if tab != LUGARES[tab]:
        pg.click(f'.cusub [data-a="cuentaTab"][data-v="{tab}"]')


def ir_a_equipos(pg):
    """Mi cuenta › Tus equipos."""
    pg.click('nav.topnav [data-a="goCuenta"]'); pg.click('.cutabs [data-a="goTeams"]')


def ir_a_referencia(pg, accion):
    """Referencia › Objetos, Guía, Glosario o Histórico (accion: goObjetos, goGuia, goGlosario, goHistorico)."""
    pg.click('nav.topnav [data-a="goReferencia"]'); pg.click(f'.puerta[data-a="{accion}"]')


def menu(pg, accion):
    """Una acción del menú de la barra (goSettings, ayudaToggle, recorrido, lang), y lo deja cerrado."""
    if not pg.is_visible('#navmenu'):
        pg.click('nav.topnav [data-a="menuToggle"]')
    pg.click(f'#navmenu [data-a="{accion}"]')
    if pg.is_visible('#navmenu'):
        pg.click('nav.topnav [data-a="menuToggle"]')


def uniforme(pg, uid):
    """Elige en la ficha un uniforme por su retrato ('base', sin uniforme)."""
    pg.click(f'.funi[data-uid="{uid}"]')


def uniforme_actual(pg):
    """El uniforme de la ficha abierta ('base', sin uniforme)."""
    return pg.evaluate("location.hash").split('/')[3]


def desplegar(pg):
    """Abre lo que el Resumen de la ficha trae plegado (soportes, análisis, listas, guía)."""
    pg.evaluate("document.querySelectorAll('.plegados > details').forEach(d => { d.open = true; })")


def abrir_mesa(pg):
    """Abre la mesa (el botón «Mesa» de la barra) si está cerrada. Desde la 1.0.52 no se ve hasta que se abre."""
    if pg.get_attribute('nav.topnav [data-a="mesaToggle"]', 'aria-pressed') != 'true':
        pg.click('nav.topnav [data-a="mesaToggle"]')
