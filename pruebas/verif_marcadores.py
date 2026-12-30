"""Marcadores de facción/tipo/raza ($HEROSUBTYPE1, $HEROCLASS1).

A. marcadores.py con tablas a mano de prueba (sobre los datos reales de work/): valor a mano
   en español y en inglés, valor de otra clase, cabecera mala, BOM, id que la API no trae,
   valor a mano distinto de la wiki, "Neutral" de bando, y la plantilla.
B. Lo que resolvió la wiki, contra la página con código aparte: el valor y el porcentaje
   juntos en una oración, en el mismo sentido (infligido/recibido).
C. La ficha (Playwright): valor subrayado con su origen, "sin especificar" con el aviso de
   la tabla a mano, en inglés, y de punta a punta con una tabla a mano de prueba (build
   completo -> data.js -> ficha).
"""
import csv, json, os, re, shutil, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import origen_local, carpeta_datos, levantar, Chequeo, datos_js, RAIZ
os.chdir(RAIZ)
sys.path.insert(0, f'{RAIZ}/scripts')
import marcadores as M

ok = Chequeo()
TABLA_REAL = M.TABLA
tmp = tempfile.mkdtemp(prefix='marc-')


def con_tabla(texto, bom=False):
    ruta = os.path.join(tmp, 'm.csv')
    with open(ruta, 'w', encoding='utf-8-sig' if bom else 'utf-8', newline='') as f:
        f.write(texto)
    M.TABLA = ruta
    return ruta


def corre(texto, bom=False):
    con_tabla(texto, bom)
    try:
        return M.resolver(), None
    except SystemExit as e:
        return None, str(e)


CAB = 'id,valor,personaje,skill,efecto,fuente\n'
# ---------------------------------------------------------------- A
(base, efs, av), err = corre(CAB)
de_f = {f: sum(1 for v in base.values() if v[1] == f) for f in 'lwm'}
ok('A0 tabla vacía: resuelven Leads & Supports y la wiki, nada a mano, sin avisos de la tabla', err is None and de_f['w'] and de_f['l'] and not de_f['m']
   and not av['huerfanos'] and not av['mano_wiki'] and not av['mano_soportes'], (de_f, av))
clase_de = {e['id']: e['clase'] for e in efs}
(r, _, av), err = corre(CAB + '1007760012,Superhéroe,,,,prueba\n1007760013,Super Villain,,,,prueba\n')
ok('A1 a mano en español y en inglés', err is None and r[1007760012] == ('Superhéroe', 'm') and r[1007760013] == ('Supervillano', 'm'),
   (r.get(1007760012), r.get(1007760013), err))
_, err = corre(CAB + '1007760012,Mutante,,,,prueba\n')
ok('A2 valor de otra clase corta el build y lista los posibles', err is not None and 'fila 2' in err and 'Superhéroe' in err
   and 'Mutante' not in err.split('posibles son:')[1], err)
_, err = corre('id;valor;personaje;skill;efecto\n1007760012;Superhéroe;;;\n')
ok('A3 cabecera distinta (separador ;) corta el build', err is not None and 'primera fila' in err, err)
(r, _, _), err = corre(CAB + '1007760012,Superhéroe,,,,prueba\n', bom=True)
ok('A4 con BOM (Bloc de notas) se lee igual', err is None and r[1007760012] == ('Superhéroe', 'm'), err)
(r, _, av), err = corre(CAB + '999999999,Superhéroe,,,,prueba\n1007760012,,,,,\n')
ok('A5 id que la API no trae: aviso, y la fila vacía no cuenta', err is None and av['huerfanos'] == [999999999]
   and 1007760012 not in r, av)
sq = next(e['id'] for e in efs if base.get(e['id'], ('', ''))[1] == 'w' and e['clase'] == 'tipo' and base[e['id']][0] != 'Combate')
(r, _, av), err = corre(CAB + f'{sq},Combate,,,,prueba\n')
ok('A6 a mano distinto de la wiki: gana la tabla y se avisa', err is None and r[sq] == ('Combate', 'm') and av['mano_wiki'] == [sq], (r[sq], av))
fac = next(i for i, k in clase_de.items() if k == 'faccion' and i not in base)
pjs = next(i for i, k in clase_de.items() if k == 'personajes' and i not in base)
(r, _, _), err = corre(CAB + f'{fac},Neutral,,,,prueba\n{pjs},Neutral,,,,prueba\n')
ok('A7 "Neutral" es el bando, no el género (Neutro)', err is None and r[fac] == ('Neutral', 'm') and r[pjs] == ('Neutral', 'm'),
   (r.get(fac), r.get(pjs), err))
_, err = corre(CAB + f'{pjs},Neutro,,,,prueba\n')
ok('A8 "Neutro" (género) no sirve en un efecto de personajes', err is not None, err)
# plantilla: conserva lo cargado, agrega solo lo que falta, no agrega lo que resolvió la wiki
ruta = con_tabla(CAB + '1007760012,Superhéroe,a mano,x,y,prueba\n')
M.plantilla()
filas = list(csv.DictReader(open(ruta, encoding='utf-8')))
pend = {e['id'] for e in efs if e['id'] not in base}
ok('A9 plantilla: conserva la fila cargada tal cual y agrega las que faltan',
   filas[0] == {'id': '1007760012', 'valor': 'Superhéroe', 'personaje': 'a mano', 'skill': 'x', 'efecto': 'y', 'fuente': 'prueba'}
   and {int(f['id']) for f in filas} == pend and len(filas) == len(pend) and all(not f['valor'] for f in filas[1:]), len(filas))
M.plantilla()
ok('A10 plantilla corrida dos veces no duplica', len(list(csv.DictReader(open(ruta, encoding='utf-8')))) == len(filas))
real = list(csv.DictReader(open(TABLA_REAL, encoding='utf-8')))
ids = {int(f['id']) for f in real}
ok('A11 la tabla del repo: una fila por marcador que ninguna fuente resuelve; las demás filas, con su valor y su fuente',
   len(real) == len(ids) and pend <= ids and all(f['valor'] and f['fuente'] for f in real if int(f['id']) not in pend), (len(real), sorted(pend - ids)))
M.TABLA = TABLA_REAL

# ---------------------------------------------------------------- B
import dominio as D
EN = {}
for mapa in (D.SIDE, D.TYPE, D.ALLIES, D.GENDER, D.ABIL):
    for en, es in mapa.items():
        EN.setdefault(es, en)
chars = json.load(open('work/characters.json'))
base_de = {r['portrait']: r['base_portrait'] for r in chars}
nom = {r['base_portrait']: r['character'] for r in chars if r['uniformed'] == 'False'}


def pagina(p):
    wt = json.load(open(f"work/wikitext/{re.sub(r'[^A-Za-z0-9]+', '_', nom[base_de[p]])}.json"))['wt']
    wt = re.sub(r'\[\[File:[^\]]*\]\]', '', wt)
    wt = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', wt)
    return re.sub(r"<[^>]+>|'''?", ' ', wt)


malos = []
for e in efs:
    if base.get(e['id'], (None, ''))[1] != 'w':
        continue
    en = EN[base[e['id']][0]]
    txt = pagina(e['p'])
    hall = False
    for m in re.finditer(rf'(?i)({re.escape(en)}[^.%\n]{{0,45}}?\b{re.escape(e["pct"])}\s*%|\b{re.escape(e["pct"])}\s*%[^.%\n]{{0,60}}?{re.escape(en)})', txt):
        ini = max(txt.rfind('.', 0, m.start()), txt.rfind('\n', 0, m.start())) + 1
        oracion = txt[ini:m.end()]
        if ('received' in oracion.lower()) == ('received' in e['texto']):
            hall = True
    if not hall:
        malos.append((e['p'], e['skill'], e['texto'], en))
ok('B la wiki nombra cada valor resuelto con su % y su sentido', not malos, malos[:5])

# ---------------------------------------------------------------- C
from playwright.sync_api import sync_playwright
DJ = datos_js('MFF_SEED_CHARACTERS', 'MFF_SKILLS', 'MFF_VOCAB_EN')
var = {}
for c in DJ['MFF_SEED_CHARACTERS']:
    var[c['p']] = (c['id'], '', c['name'])
    for u in c['uniforms']:
        var[u['p']] = (c['id'], u['id'], c['name'])


def esperados(p, lang):
    """Los valores con g, en orden de aparición, en las skills del retrato."""
    con = []
    for sk in DJ['MFF_SKILLS'][p]:
        for st in sk.get('st') or []:
            for f in st['fx']:
                if f.get('g'):
                    v = f['g'] if lang == 'es' else DJ['MFF_VOCAB_EN'][f['g']]
                    con.append((v, f['gs']))
    return con


def abrir(pg, p):
    cid, uid, nombre = var[p]
    pg.evaluate("document.querySelector('nav.topnav button').click()"); pg.wait_for_selector('#q')
    pg.fill('#q', ''); pg.wait_for_timeout(50); pg.fill('#q', nombre); pg.wait_for_timeout(200)
    pg.click(f'.ccard[data-cid="{cid}"][data-uid=""]'); pg.wait_for_selector('.fcab')
    if uid:
        pg.select_option('select[data-a="uniformSel"]', uid); pg.wait_for_timeout(120)
    pg.click('[data-a="fichaTab"][data-v="skills"]'); pg.wait_for_timeout(150)


TITULO = {'w': {'es': 'Dato de la wiki de Future Fight', 'en': 'From the Future Fight wiki'},
          'l': {'es': 'Dato de Leads & Supports de thanosvibs', 'en': 'From thanosvibs Leads & Supports'},
          'm': {'es': 'Dato cargado a mano', 'en': 'Entered by hand'}}
PEND = {'es': 'Se completa a mano en scripts/contenido/marcadores.csv', 'en': 'filled in by hand in scripts/contenido/marcadores.csv'}
SIN = {'es': 'sin especificar', 'en': 'unspecified'}


def leer(pg):
    ok_ = pg.evaluate("""() => [...document.querySelectorAll('.fxitems .tpl-ok')].map(e => [e.textContent, e.title])""")
    pend = pg.evaluate("""() => [...document.querySelectorAll('.fxitems .tpl')].map(e => [e.textContent, e.title])""")
    crudo = pg.evaluate("() => /\\$HERO/.test(document.querySelector('.fcuerpo').textContent)")
    return ok_, pend, crudo


def chequear(pg, p, lang, etiqueta, debe_pend=None):
    abrir(pg, p)
    ok_, pend, crudo = leer(pg)
    esp = esperados(p, lang)
    vistos = sorted(set((v, tt) for v, tt in ok_))
    quiero = sorted(set((v, gs) for v, gs in esp))
    bien = (sorted({v for v, _ in ok_}) == sorted({v for v, _ in esp})
            and all(any(TITULO[gs][lang] in tt for v2, tt in ok_ if v2 == v) for v, gs in esp)
            and not crudo)
    ok(f'C {etiqueta} [{lang}] valores completados con su origen', bien and len(ok_) >= len(set(esp)), (vistos, quiero))
    if debe_pend is not None:
        bien_p = (len(pend) > 0) == debe_pend and all(t_ == SIN[lang] and PEND[lang] in tt for t_, tt in pend
                                                      if PEND[lang] in tt or t_ == SIN[lang])
        ok(f'C {etiqueta} [{lang}] sin especificar con el aviso de la tabla', bien_p, pend[:3])


def ficha_casos(url, casos, lang_en=True, extra=None):
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1300, 'height': 900}); errores = []
        pg.on('pageerror', lambda e: errores.append(str(e)))
        pg.goto(url); pg.wait_for_selector('.ccard')
        for retrato, etq, pend in casos:
            chequear(pg, retrato, 'es', etq, pend)
        if extra:
            extra(pg)
        if lang_en:
            pg.click('[data-a="lang"]'); pg.wait_for_timeout(300)
            for retrato, etq, pend in casos:
                chequear(pg, retrato, 'en', etq, pend)
            pg.click('[data-a="lang"]'); pg.wait_for_timeout(300)
        ok('C sin errores de página', not errores, errores[:3])
        b.close()


# un retrato por clase de marcador resuelta; y, con la tabla del repo, uno con parte sin resolver y uno con todo sin resolver
hoy, _, _ = M.resolver()
por_clase = {}
for e in efs:
    if e['id'] in hoy and e['clase'] not in por_clase and e['p'] in var:
        por_clase[e['clase']] = e['p']
print('retratos por clase:', por_clase)
de_p = {}
for e in efs:
    if e['p'] in var: de_p.setdefault(e['p'], []).append(e)
sin_valor = {p_: [e for e in es if e['id'] not in hoy] for p_, es in de_p.items()}
completo = next(p_ for p_, s in sorted(sin_valor.items()) if not s and p_ != var[p_][0])
parte = next(p_ for p_, s in sorted(sin_valor.items()) if s and len(s) < len(de_p[p_]))
nada = next(p_ for p_, s in sorted(sin_valor.items()) if s and len(s) == len(de_p[p_]))
casos = [(p_, f'{k} ({p_})', None) for k, p_ in por_clase.items()]
casos += [(completo, f'{completo}: todo resuelto', False), (parte, f'{parte}: una parte sin resolver', True), (nada, f'{nada}: todo sin resolver', True)]
srv, url = levantar(carpeta_datos(), origen_local())
try:
    ficha_casos(url, casos)
finally:
    srv.terminate(); srv.wait()

# De punta a punta, en una copia del repo (con su work/): una tabla con los que faltan de un retrato -> build -> ficha.
copia = os.path.join(tmp, 'repo')
shutil.copytree(RAIZ, copia, ignore=lambda d, fs: [f for f in fs if f in ('.git', '__pycache__', 'images', 'dist', 'salida') or f.endswith(('.bundle', '.exe'))])
os.symlink(os.path.join(RAIZ, 'images'), os.path.join(copia, 'images'))
VALORES = {'faccion': 'Superhéroe', 'tipo': 'Combate', 'personajes': 'Superhéroe', 'habilidad': None, 'tipos2': None}
nuevo = next(p_ for p_, s in sorted(sin_valor.items()) if s and all(VALORES[e['clase']] for e in s))
a_mano = {str(e['id']): VALORES[e['clase']] for e in sin_valor[nuevo]}
tabla = os.path.join(copia, os.path.relpath(TABLA_REAL, RAIZ) if os.path.isabs(TABLA_REAL) else TABLA_REAL)
filas = list(csv.DictReader(open(tabla, encoding='utf-8')))
for f in filas:
    if f['id'] in a_mano: f.update(valor=a_mano[f['id']], fuente='prueba')
with open(tabla, 'w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, M.COLUMNAS, lineterminator='\n'); w.writeheader(); w.writerows(filas)
antes = open('docs/AUDITORIA.md', encoding='utf-8').read()
subprocess.run([sys.executable, 'scripts/build.py'], check=True, capture_output=True, cwd=copia)
aud = open(os.path.join(copia, 'docs', 'AUDITORIA.md'), encoding='utf-8').read()
ok(f'C build con la tabla: AUDITORIA listaba los {len(a_mano)} de {nuevo} y ya no', all(f'| {i} |' in antes and f'| {i} |' not in aud for i in a_mano), a_mano)
js = open(os.path.join(copia, 'data.js'), encoding='utf-8').read()
DJ = {k: json.JSONDecoder().raw_decode(js, js.index(f'window.{k} = ') + len(f'window.{k} = '))[0] for k in DJ}
d = carpeta_datos(); shutil.copy(os.path.join(copia, 'data.js'), d); shutil.copy(os.path.join(copia, 'datos.json'), d)
srv, url = levantar(d, origen_local())
try:
    ficha_casos(url, [(nuevo, f'{nuevo} con la tabla de prueba: todo a mano o resuelto', False)])
finally:
    srv.terminate(); srv.wait()
shutil.rmtree(tmp)
ok.fin()
