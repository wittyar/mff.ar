"""El programa y la red (#62, #63, #64, #67): la app no pide nada afuera de la propia máquina, las tipografías salen del
programa, el servidor manda la política de contenido (y ni la app ni la pantalla de rescate la chocan), las descargas solo
salen de los sitios de la app y con tope de tamaño, una versión nueva abre sin red con los datos que trae, y el panel de
los avisos no tapa la vista."""
import http.server, json, os, shutil, subprocess, sys, tempfile, threading, urllib.request
from playwright.sync_api import sync_playwright
from harness import esperar, RAIZ, DATOS, origen_local, carpeta_datos, levantar, Chequeo, menu, ir_a_referencia
sys.path.insert(0, os.path.join(RAIZ, 'desktop')); sys.path.insert(0, os.path.join(RAIZ, 'scripts'))
import actualizador, armar_tipografias  # noqa: E402

ok = Chequeo()
origen = origen_local()
srv, url = levantar(carpeta_datos(), origen)
base = url.rsplit('/', 1)[0]

with sync_playwright() as pw:
    b = pw.chromium.launch()
    pg = b.new_page(viewport={'width': 1440, 'height': 900})
    pedidos, consola = [], []
    pg.on('request', lambda q: pedidos.append(q.url))
    pg.on('console', lambda m: consola.append(m.text) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: consola.append(str(e)))
    pg.goto(url); pg.wait_for_selector('.ccard')
    entradas = pg.locator('nav.topnav .navlink')
    for i in range(entradas.count()):
        entradas.nth(i).click(); pg.wait_for_timeout(150)
    for a in ('goObjetos', 'goGuia', 'goGlosario', 'goHistorico'): ir_a_referencia(pg, a); pg.wait_for_timeout(150)
    menu(pg, 'goSettings'); pg.wait_for_timeout(150)
    ok('1 se pasó por las secciones de la barra', entradas.count() == 5, entradas.count())
    afuera = [u for u in pedidos if not u.startswith((base, 'data:', 'blob:'))]
    ok('1 abrir la app y pasar por todas las secciones no pide nada afuera', not afuera, afuera[:3])
    ok('1 la política de contenido no frena nada de la app', not [c for c in consola if 'Content Security' in c or 'Refused' in c], consola[:3])
    familias = pg.evaluate("""async () => { await document.fonts.ready;
      const usa = [...new Set(['--font-display', '--font-body'].map(v =>
        getComputedStyle(document.documentElement).getPropertyValue(v).split(',')[0].trim().replace(/['"]/g, '')))];
      const caras = [...document.fonts];
      return usa.map(f => [f, caras.some(c => c.family.replace(/['"]/g, '') === f && c.status === 'loaded')]); }""")
    ok('2 las tipografías de la app cargan del programa', familias and all(x[1] for x in familias), familias)
    pg.evaluate("() => { const s = document.createElement('script'); s.textContent = 'window.__colado = 1'; document.body.append(s); }")
    ok('3 un script en línea no corre', pg.evaluate('window.__colado') is None)

    r = b.new_page(); mal = []
    r.on('console', lambda m: mal.append(m.text) if m.type == 'error' else None); r.on('pageerror', lambda e: mal.append(str(e)))
    r.goto(base + '/rescate'); esperar(r, "document.querySelector('#version').textContent")
    ok('3 la pantalla de rescate anda con la política', not mal and r.inner_text('#motivo'), mal[:2])
    r.close()

    # El panel de los avisos, abierto por un error, no tapa las pestañas de Mi cuenta.
    for ancho in (1440, 390):
        pg.set_viewport_size({'width': ancho, 'height': 844})
        pg.goto(url); pg.reload(); pg.wait_for_selector('.ccard'); pg.click('[data-a="goCuenta"]'); pg.wait_for_selector('main .cutab')
        pg.route('**/api/**', lambda x: x.abort()); pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        pg.wait_for_selector('#avisos .srvcaido')
        visible = pg.locator('#avisos .srvcaido').is_visible()
        fallo = None
        try:
            n = pg.locator('main .cutab').count()
            for i in range(n):
                pg.locator('main .cutab').nth(i).click(timeout=3000)
        except Exception as e:
            fallo = str(e)[:200]
        pg.unroute('**/api/**')
        ok(f'4 a {ancho} px, con el error a la vista, se cambia de pestaña en Mi cuenta', visible and n > 2 and not fallo, (visible, n, fallo))
    b.close()

for ruta, donde in (('/index.html', 'la app'), ('/rescate', 'el rescate'), ('/data.js', 'data.js')):
    with urllib.request.urlopen(base + ruta) as x:
        c = x.headers
        ok(f'3 cabeceras de {donde}', "default-src 'none'" in c['Content-Security-Policy'] and "frame-ancestors 'none'" in c['Content-Security-Policy']
           and c['X-Content-Type-Options'] == 'nosniff', c['Content-Type'])
srv.terminate()

with open(os.path.join(RAIZ, 'desktop', 'tipografias.py'), encoding='utf-8') as f:
    ok('2 desktop/tipografias.py es el de la carpeta tipografias/, con sus licencias', armar_tipografias.modulo() == f.read())


# Las descargas: sitio, redirección y tamaño.
class Otro(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/redirige':
            self.send_response(302); self.send_header('Location', f'http://localhost:{self.server.server_port}/chico'); self.end_headers(); return
        n = 10 if self.path == '/chico' else 5000
        self.send_response(200); self.end_headers(); self.wfile.write(b'x' * n)
    def log_message(self, *a): pass


o = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Otro); threading.Thread(target=o.serve_forever, daemon=True).start()
B = f'http://127.0.0.1:{o.server_port}'


def corta(u, tope=100):
    try: actualizador.bajar(u, tope)
    except RuntimeError as e: return str(e)


ok('5 un sitio que no es de la app no se baja', 'fuera de los sitios' in (corta(B + '/chico') or ''))
ok('5 ni un sitio de la app sin HTTPS', 'fuera de los sitios' in (corta('http://github.com/x') or ''))
actualizador.permitir(B + '/')
ok('5 el origen con el que se arrancó, sí', corta(B + '/chico') is None)
ok('5 una redirección a otro sitio corta', 'fuera de los sitios' in (corta(B + '/redirige') or ''))
ok('5 una descarga que pasa del tope corta', 'pasa de lo esperado' in (corta(B + '/grande') or ''))


# Una versión nueva sobre datos de otro formato, sin red.
def arrancar(formato_local, formato_incluido):
    prog, d = tempfile.mkdtemp(prefix='mff-prog-'), tempfile.mkdtemp(prefix='mff-sinred-')
    for f in ('index.html', 'app.js', 'styles.css', 'version.json'): shutil.copy(os.path.join(RAIZ, f), prog)
    shutil.copytree(os.path.join(RAIZ, 'desktop'), os.path.join(prog, 'desktop'))
    shutil.copy(os.path.join(DATOS, 'data.js'), prog)
    m = json.load(open(os.path.join(DATOS, 'datos.json'), encoding='utf-8'))
    json.dump({**m, 'formato': formato_incluido or m['formato']}, open(os.path.join(prog, 'datos.json'), 'w'))
    open(os.path.join(d, 'data.js'), 'w').write('window.MFF_META={formato:1};')
    json.dump({**m, 'formato': formato_local or m['formato'], 'imagenes': []}, open(os.path.join(d, 'datos.json'), 'w'))
    json.dump({}, open(os.path.join(d, 'capa.json'), 'w'))
    p = subprocess.Popen([sys.executable, os.path.join(prog, 'desktop', 'lanzador.py'), '--datos', d, '--sin-ventana',
                          '--origen-datos', 'http://127.0.0.1:9/', '--origen-app', 'http://127.0.0.1:9/latest.json'],
                         stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    for linea in p.stdout:
        if 'abriendo' in linea: return p, linea.split('abriendo')[1].strip(), d
    raise SystemExit('el lanzador no arrancó')


p, u, d = arrancar(1, None)
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(); pg.goto(u)
    try: pg.wait_for_selector('.ccard', timeout=20000); abre = True
    except Exception: abre = False
    ok('6 con datos de un formato anterior y sin red, abre con los del programa', abre, pg.inner_text('body')[:150])
    b.close()
p.terminate(); p.wait()
ok('6 y queda en el registro', 'se copiaron los del programa' in open(os.path.join(d, 'registro.txt'), encoding='utf-8').read())
for nombre, args in (('del formato que usa la versión', (None, None)), ('de otro formato, si los del programa tampoco sirven', (1, 2))):
    p, u, d = arrancar(*args); p.terminate(); p.wait()
    ok(f'6 los datos {nombre} no se tocan', open(os.path.join(d, 'data.js')).read().startswith('window.MFF_META={formato:1}'))
ok.fin()
