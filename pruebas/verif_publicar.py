"""La cadena que publica los datos, sin red (#61): fetch_all.py con respuestas de ejemplo termina en error si algo no se
pudo bajar (y con permiso explícito sigue) o si un identificador de afuera no sirve de nombre de archivo;
actualizar_datos.py, en un repo de juguete con pasos de mentira, no commitea ni empuja si falla la descarga, si caen las
variantes completas o si la app no abre con los datos, y empuja si está todo bien. No abre el navegador del todo:
probar_datos.py de verdad corre con el data.js de estas pruebas y con uno roto."""
import json, os, shutil, subprocess, sys, tempfile
from harness import RAIZ, DATOS, Chequeo

ok = Chequeo()
PNG = '\\x89PNG....'

# --- fetch_all.py: se corre tal cual, con urlopen cambiado por respuestas de ejemplo ---
FALSO = r'''
import io, json, os, runpy, sys, time, urllib.error, urllib.parse, urllib.request
FALLA, MALO = os.environ.get('FALLA', ''), os.environ.get('MALO', '')
def fila(p, uni):
    return {'portrait': p, 'base_portrait': 'thor', 'character': 'Thor', 'uniform': uni, 'uniformed': str(p != 'thor'), 'ability': ['God']}
API = {'/api/characters': [fila('thor', ''), fila(MALO or 'thor2', 'Gladiator')], '/api/uniforms': [], '/api/updates': [],
       '/api/ctps': [{'name': 'Rage'}], '/api/artifacts': [{'portrait': 'thor'}], '/api/abxl-data': {'teams': []}, '/api/supports': [],
       '/api/rotations/default': [], '/api/cards': [], '/api/odins-blessings': {'blessings': []}, '/api/emblems': [],
       '/api/emblems/static': {}, '/api/emblems/levels': {}, '/api/beginners/changelog': [{'update_version': '1'}],
       '/api/tierlists/projects': []}
def responder(req, timeout=None):
    url = req.full_url; p = urllib.parse.urlsplit(url); q = dict(urllib.parse.parse_qsl(p.query))
    if FALLA and FALLA in url: raise urllib.error.URLError('caída de prueba')
    if p.path.endswith('/skills'): r = [{'text': 'Physical Damage : 1'}]
    elif p.path in API: r = API[p.path]
    elif '/mff-content/' in p.path: return io.BytesIO(b'texto')
    elif p.netloc == 'docs.google.com': raise urllib.error.URLError('sin planilla')
    elif p.path.endswith('.png'): return io.BytesIO(b'\x89PNG0000')
    elif q.get('action') == 'query': r = {'query': {'pages': {'1': {'title': t} for t in q['titles'].split('|')}}}
    elif q.get('action') == 'parse': r = {'parse': {'wikitext': {'*': 'texto de ' + q['page']}}}
    else: raise AssertionError('pedido sin respuesta de ejemplo: ' + url)
    return io.BytesIO(json.dumps(r).encode())
urllib.request.urlopen = responder; time.sleep = lambda s: None
sys.argv = ['fetch_all.py', *sys.argv[2:]]
runpy.run_path(os.environ['FETCH'], run_name='__main__')
'''


def fetch(*args, **entorno):
    d = tempfile.mkdtemp(prefix='mff-fetch-')
    shutil.copytree(os.path.join(RAIZ, 'scripts'), os.path.join(d, 'scripts'))
    shutil.copytree(os.path.join(RAIZ, 'fuentes', 'guia-armado'), os.path.join(d, 'fuentes', 'guia-armado'))
    open(os.path.join(d, 'falso.py'), 'w', encoding='utf-8').write(FALSO)
    r = subprocess.run([sys.executable, 'falso.py', '--', '--no-portraits', *args], cwd=d, capture_output=True, text=True,
                       env={**os.environ, 'PYTHONUTF8': '1', 'FETCH': os.path.join(d, 'scripts', 'fetch_all.py'), **entorno})
    return r.returncode, r.stdout + r.stderr, d


c, s, d = fetch()
sk = os.path.join(d, 'work', 'skills_api', 'thor2.json')
ok('1 con todo bajado, fetch_all termina bien', c == 0 and os.path.exists(sk), s[-300:])
ok('1 y limpia el espacio antes de los dos puntos', os.path.exists(sk) and json.load(open(sk))[0]['text'] == 'Physical Damage: 1')
c, s, _ = fetch(FALLA='/thor2/skills')
ok('2 una skill que no baja: error, y dice cuál', c != 0 and 'skills de thor2' in s, s[-250:])
c, s, _ = fetch(FALLA='action=parse&page=Thor')
ok('2 un texto de wiki que no baja: error, y dice cuál', c != 0 and 'texto de wiki de Thor' in s, s[-250:])
c, s, _ = fetch('--permitir-faltantes', FALLA='/thor2/skills')
ok('2 con permiso sigue, y lo dice', c == 0 and 'skills de thor2' in s, s[-250:])
c, s, d = fetch(MALO='../../fuera')
ok('3 un identificador con una ruta adentro: corta', c != 0 and 'no sirve de nombre de archivo' in s, s[-250:])


# --- actualizar_datos.py: repo de juguete, con el origen en otra carpeta ---
def git(d, *a):
    return subprocess.run(['git', '-C', d, '-c', 'user.name=prueba', '-c', 'user.email=prueba@example.com', *a], capture_output=True, text=True, check=True).stdout.strip()


def repo(fetch_codigo=0, completas=95, abre=0):
    base = tempfile.mkdtemp(prefix='mff-act-'); d, o = os.path.join(base, 'r'), os.path.join(base, 'o.git')
    os.makedirs(os.path.join(d, 'scripts')); os.makedirs(os.path.join(d, 'docs'))
    subprocess.run(['git', 'init', '-q', '--bare', '-b', 'main', o], check=True)
    subprocess.run(['git', 'init', '-q', '-b', 'main', d], check=True)
    shutil.copy(os.path.join(RAIZ, 'scripts', 'actualizar_datos.py'), os.path.join(d, 'scripts'))
    paso = lambda n, t: open(os.path.join(d, 'scripts', n), 'w', encoding='utf-8').write(t)
    paso('fetch_all.py', f"import sys; sys.exit(0 if '--permitir-faltantes' in sys.argv else {fetch_codigo})")
    for n in ('parse_instinto.py', 'foro.py', 'cafe.py'): paso(n, '')
    paso('build.py', f"open('data.js','w').write('nuevo'); open('docs/COMPLETITUD.md','w').write('{completas} de 200 variantes completas (x%)')")
    paso('probar_datos.py', f'import sys; sys.exit({abre})')
    for r in ('data.js', 'datos.json', 'mff-thanosvibs-import.json', 'docs/AUDITORIA.md', 'docs/CATALOGO.md', 'docs/HISTORICO.md',
              'docs/NOTAS_COREANO.md', 'datos/x', 'fuentes/guia-armado/x', 'fuentes/foro/x', 'fuentes/cafe/x'):
        os.makedirs(os.path.dirname(os.path.join(d, r)), exist_ok=True); open(os.path.join(d, r), 'w').write('viejo')
    open(os.path.join(d, 'docs', 'COMPLETITUD.md'), 'w').write('100 de 200 variantes completas (50%)')
    open(os.path.join(d, '.gitignore'), 'w').write('work/\n__pycache__/\n')
    git(d, 'config', 'user.name', 'prueba'); git(d, 'config', 'user.email', 'prueba@example.com'); git(d, 'config', 'commit.gpgsign', 'false')
    git(d, 'add', '-A'); git(d, 'commit', '-qm', 'inicio'); git(d, 'remote', 'add', 'origin', o); git(d, 'push', '-qu', 'origin', 'main')
    return d, o


def actualizar(caso, *args):
    d, o = repo(**caso); antes = git(o, 'rev-parse', 'main')
    r = subprocess.run([sys.executable, 'scripts/actualizar_datos.py', *args], cwd=d, capture_output=True, text=True)
    empujo = git(o, 'rev-parse', 'main') != antes
    return r.returncode, r.stdout + r.stderr, empujo, git(d, 'rev-parse', 'HEAD') != antes


for nombre, caso, args, debe, dice in (
        ('todo bien: commitea y empuja', {}, (), True, 'empujado a origin/main'),
        ('la descarga termina en error: no publica', {'fetch_codigo': 1}, (), False, 'terminó con el código 1'),
        ('la descarga con permiso: publica', {'fetch_codigo': 1}, ('--permitir-faltantes',), True, 'empujado'),
        ('caen las variantes completas: no publica', {'completas': 10}, (), False, 'cayeron de 100 a 10'),
        ('caen, con permiso: publica', {'completas': 10}, ('--permitir-menos-completas',), True, 'empujado'),
        ('la app no abre con los datos: no publica', {'abre': 1}, (), False, 'la app no abre')):
    c, s, empujo, commit = actualizar(caso, *args)
    ok('4 ' + nombre, (c == 0) == debe and empujo == debe and commit == debe and dice in s, s[-250:])


# --- probar_datos.py: con los datos de las pruebas y con un data.js roto ---
def probar(romper):
    d = tempfile.mkdtemp(prefix='mff-probar-')
    for f in ('index.html', 'app.js', 'styles.css', 'version.json'): shutil.copy(os.path.join(RAIZ, f), d)
    for c in ('desktop', 'scripts'): shutil.copytree(os.path.join(RAIZ, c), os.path.join(d, c))
    shutil.copy(os.path.join(DATOS, 'datos.json'), d)
    js = open(os.path.join(DATOS, 'data.js'), encoding='utf-8').read()
    open(os.path.join(d, 'data.js'), 'w', encoding='utf-8').write(romper(js))
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw: navegador = pw.chromium.executable_path
    r = subprocess.run([sys.executable, 'scripts/probar_datos.py'], cwd=d, capture_output=True, text=True, env={**os.environ, 'MFF_NAVEGADOR': navegador})
    return r.returncode, r.stdout + r.stderr


c, s = probar(lambda js: js)
ok('5 con los datos buenos la app abre', c == 0 and s.count('abre') >= 2, s[-300:])
c, s = probar(lambda js: js.replace('window.MFF_JEFE_MUNDIAL = ', 'window.MFF_JEFE_OTRO = ', 1))
ok('5 con datos a los que les falta una parte, no, y dice por qué', c != 0 and 'Jefe mundial' in s, s[-300:])
ok.fin()
