#!/usr/bin/env python3
"""Baja todo lo necesario desde thanosvibs.money y la wiki de Future Fight.

Uso:
  python scripts/fetch_all.py                 # todo
  python scripts/fetch_all.py --datos         # personajes, skills, uniformes, instintos, iconos
  python scripts/fetch_all.py --tierlists     # solo las tier lists (todas las públicas)
  python scripts/fetch_all.py --imagenes      # solo los retratos que falten
  python scripts/fetch_all.py --no-portraits  # todo menos los retratos (lo que usa actualizar_datos.py)
  python scripts/fetch_all.py ... --permitir-faltantes   # no termina en error si algo no se pudo bajar

Si las skills de un retrato o el texto de wiki de un personaje no se pudieron bajar (quedaría lo viejo o nada), al final
los lista y termina en error: con eso no se publica. --permitir-faltantes es para seguir igual, a sabiendas. Las imágenes
que ya están no se vuelven a bajar: para renovar una, se borra su archivo.

Deja: work/characters.json (sin los adelantos, que van a work/adelantos.json), work/updates.json, work/tierlists/*.json,
      work/skills_api/*.json, work/uniforms.json, work/ctps.json, work/artifacts.json,
      work/abxl.json, work/supports.json, work/rotations.json, work/cards.json (los cromos de
      cómic), work/guia/*, work/wikitext/*.json, images/icons/*.png e images/items/ctp_*.png y artifact_*.png
      (los íconos de atributos, C.T.P.s y artefactos: insumo del build, con --datos), images/*.png (los retratos),
      images/items/uru_*.png (las bendiciones de Odín), images/cards/*.png (los cromos) e images/emblemas/*.png.
Y actualiza fuentes/guia-armado/ (la guía de armado de Cynicalex, versionada en el repo)
si la planilla bajada es compatible; si no, anota por qué en su estado.json."""
import datetime, glob, json, re, os, sys, time, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from imagenes import origen      # de dónde sale cada imagen: la misma regla que publica build.py
import guia_armado

UA = {'User-Agent': 'Mozilla/5.0 (mff-comparador; uso personal)'}
TV = 'https://thanosvibs.money'
WIKI = 'https://future-fight.fandom.com'
_flags = {a for a in sys.argv[1:] if a.startswith('--')}
_sueltos = _flags & {'--datos', '--tierlists', '--imagenes'}
# Sin flags de parte, se hace todo. Con alguno, solo esas partes.
PERMITIR_FALTANTES = '--permitir-faltantes' in _flags
HACER_DATOS     = not _sueltos or '--datos' in _flags
HACER_TIERLISTS = not _sueltos or '--tierlists' in _flags
HACER_IMAGENES  = (not _sueltos or '--imagenes' in _flags) and '--no-portraits' not in _flags
os.makedirs('work/wikitext', exist_ok=True)
os.makedirs('images/icons', exist_ok=True)

FALTANTES = []      # lo que no se pudo bajar y deja al build con lo viejo o sin nada

def get(url, timeout=30):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout).read()

def get_json(url):
    return json.loads(get(url))

def nombre(x):
    """Un identificador de thanosvibs con el que se arma la ruta de un archivo: letras, números, guiones y nada más."""
    if not re.fullmatch(r'[A-Za-z0-9_-]+', x):
        raise SystemExit(f'thanosvibs publica un identificador que no sirve de nombre de archivo: {x!r}')
    return x

def texto_limpio(x):
    """La respuesta de la API de skills con sus textos sin espacios en las puntas ni antes de los dos puntos. thanosvibs
    los pone y los saca de una actualización a otra («Physical Damage: » y «Physical Damage : »), y el catálogo, las
    traducciones y fuentes/propio/ se buscan por el texto exacto."""
    if isinstance(x, dict): return {k: texto_limpio(v) for k, v in x.items()}
    if isinstance(x, list): return [texto_limpio(v) for v in x]
    if isinstance(x, str): return re.sub(r'\s+:', ':', x.strip())
    return x

def bajar_imagen(n):
    """images/<n>.png, si no está, desde su origen (imagenes.py). False si thanosvibs no la publica (404); otra falla se
    avisa acá."""
    fn = f'images/{n}.png'
    if os.path.exists(fn): return True
    try:
        data = get(origen(fn))
    except urllib.error.HTTPError as e:
        if e.code == 404: return False
        print('AVISO imagen falló:', n, e); return None
    except Exception as e:
        print('AVISO imagen falló:', n, e); return None
    if data[:4] != b'\x89PNG':
        print('AVISO imagen que no es PNG:', n); return None
    open(fn, 'wb').write(data)
    return True

def wiki_api(params):
    return get_json(WIKI + '/api.php?' + urllib.parse.urlencode(params))

# Los personajes son insumo de casi todo lo demas, asi que se bajan siempre.
# 1) personajes
chars = get_json(TV + '/api/characters')
# Los adelantos: thanosvibs publica a veces la fila de un uniforme o de un personaje que todavía no tiene nombre («???»;
# el 19 de noviembre de 2026, blackbolt5 y karnak2, de la 12.4.5, con una copia de las skills de la base o con una pasiva
# de uniforme «???»). No entran a work/ (ni sus skills): no son del roster hasta que tengan nombre, y una fila que entra a
# medias deja tablas con un retrato que el roster no tiene. Van a work/adelantos.json, que el build lista con aviso
# (auditar.py, docs/AUDITORIA.md sección 4). Si el contenido propio trae esa fila (las notas del juego ya la nombran), entra
# la propia (propio.py, _propio.adelanto), y se compara con la de thanosvibs cuando tenga nombre.
for r in chars: nombre(r['portrait']); nombre(r['base_portrait'])
adelantos = [r for r in chars if re.fullmatch(r'\?+', r['uniform'] or '') or re.fullmatch(r'\?+', r['character'] or '')]
chars = [r for r in chars if r not in adelantos]
json.dump(chars, open('work/characters.json', 'w'))
json.dump([{k: r[k] for k in ('id', 'portrait', 'character', 'uniform')} for r in adelantos], open('work/adelantos.json', 'w'))
print('characters:', len(chars), 'filas', f'| AVISO: {len(adelantos)} adelantos sin nombre, fuera: '
      + ', '.join(r['portrait'] for r in adelantos) if adelantos else '')


if HACER_TIERLISTS:
    # 2) tier lists: todas las listas publicadas en thanosvibs, en work/tierlists/.
    # Son listas de autor: cada una trae sus propias filas rotuladas, que se respetan
    # tal cual (ver personajes.py). Las cinco principales (la general, soportes y las tres de
    # modo) conservan el slug que ya tenían, porque la capa del usuario guarda sus
    # cambios por slug, y se reconocen por id de proyecto y no por título: hay dos listas
    # que se llaman parecido ("THANO$VIB$ Supports Tier List" y "Supports"). Las demás
    # van con 'tv-' + id de proyecto.
    # id de proyecto -> (slug, nombre ES en la app, nombre EN en la app)
    PRINCIPALES = {
        'proj-1787128586625-aucll': ('tv-general',  'General',               'General'),
        'proj-1787505061964-ema1t': ('tv-alianza',  'Batalla de Alianza',    'Alliance Battle'),
        'proj-1787507393380-56kpn': ('tv-arena',    'Arena de Equipos',      'Team Battle Arena'),
        'proj-1787515240347-mnkz6': ('tv-wbl',      'World Boss Legend (+)', 'World Boss Legend (+)'),
        'proj-1787128676713-qt4q4': ('tv-soportes', 'Soportes',              'Supports'),
    }
    projects = get_json(TV + '/api/tierlists/projects')
    faltan = [slug for pid, (slug, _, _) in PRINCIPALES.items() if pid not in {p['id'] for p in projects}]
    if faltan:
        print('AVISO: listas principales que thanosvibs ya no publica:', faltan)
    # Se reescribe la carpeta entera: una lista que el autor despublicó no puede seguir
    # entrando al build desde un archivo viejo.
    os.makedirs('work/tierlists', exist_ok=True)
    for viejo in glob.glob('work/tierlists/*.json'):
        os.remove(viejo)
    orden_principal = list(PRINCIPALES)
    for p in projects:
        vers = get_json(TV + f"/api/tierlists/projects/{urllib.parse.quote(p['id'])}/versions")
        v0 = vers[0]
        if p['id'] in PRINCIPALES:
            slug, es, en = PRINCIPALES[p['id']]
            orden, grupo = orden_principal.index(p['id']), 'principal'
        else:
            slug, es, en = 'tv-' + nombre(p['id']), p['title'], p['title']
            orden, grupo = 100, 'comunidad'
        json.dump({'slug': slug, 'title': p['title'], 'name_es': es, 'name_en': en, 'order': orden,
                   'group': grupo, 'project': p, 'version': v0},
                  open(f'work/tierlists/{slug}.json', 'w'))
        print('tier list:', p['title'], '| juego', v0['gameVersion'], '| autor', v0.get('author'),
              '| filas', len(v0.get('tiers', [])))
    print('tier lists:', len(projects), 'publicadas')


if HACER_DATOS:
    # 3) skills: la API de thanosvibs es la fuente. Una llamada por retrato, porque cada
    # uniforme tiene su propio set (incluidas Uniform Passive y Striker Skill).
    os.makedirs('work/skills_api', exist_ok=True)
    ports_sk = sorted({r['portrait'] for r in chars} | {r['base_portrait'] for r in chars})
    # Las de un retrato que ya no está en work/characters.json (un adelanto, o uno que thanosvibs sacó) no pueden seguir
    # entrando al build desde un archivo viejo, como las tier lists.
    for viejo in glob.glob('work/skills_api/*.json'):
        if os.path.basename(viejo)[:-5] not in ports_sk:
            os.remove(viejo)
    # Se bajan siempre, aunque ya haya copia: un rebalanceo cambia skills de retratos que
    # ya existían, y saltear los archivos presentes dejaba esos cambios afuera para siempre.
    def get_skills(p):
        fn = f'work/skills_api/{p}.json'
        for intento in range(3):
            try:
                json.dump(texto_limpio(get_json(f'{TV}/api/characters/{urllib.parse.quote(p)}/skills')),
                          open(fn, 'w', encoding='utf-8'), ensure_ascii=False)
                return
            except Exception:
                if intento == 2: FALTANTES.append(f'skills de {p}')
                time.sleep(1.5)
    with ThreadPoolExecutor(5) as ex: list(ex.map(get_skills, ports_sk))
    print('skills:', len(os.listdir('work/skills_api')), 'retratos')

    # 3b) costos y materiales de cada uniforme
    json.dump(get_json(TV + '/api/uniforms'), open('work/uniforms.json', 'w'))
    print('uniformes:', len(json.load(open('work/uniforms.json'))), 'con costos y materiales')

    # 3c) actualizaciones del juego: de acá sale la versión del snapshot (version_juego.py)
    json.dump(get_json(TV + '/api/updates'), open('work/updates.json', 'w'))
    print('actualizaciones:', len(json.load(open('work/updates.json'))), 'versiones mayores')

    # 3d) C.T.P.s, artefactos, Alliance Battle, soportes, rotaciones y la Beginner's
    # Guide (los transforma scripts/fuentes.py)
    json.dump(get_json(TV + '/api/ctps'), open('work/ctps.json', 'w'))
    json.dump(get_json(TV + '/api/artifacts'), open('work/artifacts.json', 'w'))
    json.dump(get_json(TV + '/api/abxl-data'), open('work/abxl.json', 'w'))
    json.dump(get_json(TV + '/api/supports'), open('work/supports.json', 'w'))
    json.dump(get_json(TV + '/api/rotations/default'), open('work/rotations.json', 'w'))
    json.dump(get_json(TV + '/api/cards'), open('work/cards.json', 'w'))
    # Objetos (1.0.56): las bendiciones de Odín y los emblemas, con lo que su página usa para leerlos (en qué modo rige cada
    # colección, cómo se consiguen y lo que cuesta cada nivel). Los transforma scripts/objetos.py.
    json.dump(get_json(TV + '/api/odins-blessings'), open('work/odins.json', 'w'))
    json.dump(get_json(TV + '/api/emblems'), open('work/emblems.json', 'w'))
    json.dump(get_json(TV + '/api/emblems/static'), open('work/emblems_static.json', 'w'))
    json.dump(get_json(TV + '/api/emblems/levels'), open('work/emblems_levels.json', 'w'))
    print('ctps:', len(json.load(open('work/ctps.json'))), '| artefactos:', len(json.load(open('work/artifacts.json'))),
          '| alliance battle:', len(json.load(open('work/abxl.json'))['teams']), 'equipos',
          '| soportes:', len(json.load(open('work/supports.json'))), '| rotaciones:', len(json.load(open('work/rotations.json'))),
          '| cromos:', len(json.load(open('work/cards.json'))),
          '| bendiciones de Odín:', len(json.load(open('work/odins.json'))['blessings']),
          '| emblemas:', len(json.load(open('work/emblems.json'))))
    # 3d') Los íconos de los C.T.P.s y de los artefactos: insumo del build, como los de images/icons/. El que thanosvibs no
    # publica (un artefacto recién llegado, o lo propio que no tiene) no está en images/items/ y el build lo deja sin ícono,
    # con aviso (la app lo pedía y daba 404); cuando lo publique, se baja en la corrida siguiente.
    os.makedirs('images/items', exist_ok=True)
    items = (['items/ctp_' + re.sub(r'[^a-z0-9]', '', c['name'].lower()) for c in json.load(open('work/ctps.json'))]
             + ['items/artifact_' + nombre(a['portrait']) for a in json.load(open('work/artifacts.json'))])
    with ThreadPoolExecutor(6) as ex: bajadas = list(ex.map(bajar_imagen, items))
    FALTANTES += [f'ícono {n}' for n, b in zip(items, bajadas) if b is None]
    print('íconos de C.T.P.s y artefactos:', bajadas.count(True), 'de', len(items), '| sin publicar en thanosvibs:', bajadas.count(False))
    os.makedirs('work/guia', exist_ok=True)
    json.dump(get_json(TV + '/api/beginners/changelog'), open('work/guia/changelog.json', 'w'))
    for parte in range(1, 6):
        open(f'work/guia/parte{parte}.txt', 'wb').write(get(f'{TV}/api/beginners/mff-content/{parte}'))
    print('guía de principiantes:', json.load(open('work/guia/changelog.json'))[0]['update_version'])

    # 3e) la guía de armado de Cynicalex (planilla de Google, dos pestañas como CSV). Pasa
    # a ser la copia en uso solo si scripts/guia_armado.py la entiende; si no se puede
    # bajar o cambió de formato, sigue la última compatible y estado.json dice por qué
    # (la app lo muestra en Ajustes). No corta el resto de la actualización.
    hoy = datetime.date.today().isoformat()
    try:
        crudo = {k: get(guia_armado.url_csv(k), timeout=60) for k in guia_armado.GID}
    except Exception as e:
        print(guia_armado.rechazar([f'no se pudo bajar la planilla: {e}'], hoy))
    else:
        print(guia_armado.aceptar(crudo, chars, json.load(open('work/ctps.json')), hoy))


if HACER_DATOS:
    # 4) resolucion de titulos de wiki. La wiki ya NO aporta skills: se usa solo para el
    # instinto, que thanosvibs no publica en ninguna de sus APIs.

    OVERRIDES = {'Kraven The Hunter': 'Kraven the Hunter', 'Morgan le Fay': 'Morgan Le Fay',
                 'Falcon (Joaquin Torres)': 'Falcon (Joaqu\u00edn Torres)'}
    names = sorted({r['character'] for r in chars if r['uniformed'] == 'False'})
    resolved = dict(OVERRIDES)
    pending = [n for n in names if n not in resolved]
    for i in range(0, len(pending), 50):
        batch = pending[i:i+50]
        q = wiki_api({'action':'query','titles':'|'.join(batch),'redirects':'1','format':'json'})['query']
        norm = {n['from']: n['to'] for n in q.get('normalized', [])}
        redir = {r['from']: r['to'] for r in q.get('redirects', [])}
        ok = {p['title'] for p in q['pages'].values() if 'missing' not in p}
        for n in batch:
            t = redir.get(norm.get(n, n), norm.get(n, n))
            if t in ok: resolved[n] = t
        time.sleep(0.3)
    missing = [n for n in names if n not in resolved]
    for n in missing:
        hits = wiki_api({'action':'query','list':'search','srsearch':n,'srlimit':1,'format':'json'})['query']['search']
        if hits: resolved[n] = hits[0]['title']
        time.sleep(0.2)
    still = [n for n in names if n not in resolved]
    if still: print('AVISO: sin pagina de wiki:', still)
    json.dump(resolved, open('work/wiki_titles.json', 'w'))

    # 4b) wikitexts: el instinto (parse_instinto.py) y el contraste de skills e infobox
    # contra thanosvibs (auditar.py)
    def wslug(s): return re.sub(r'[^A-Za-z0-9]+', '_', s)
    for name, title in resolved.items():
        fn = f'work/wikitext/{wslug(name)}.json'
        for intento in range(3):
            try:
                d = wiki_api({'action':'parse','page':title,'prop':'wikitext','format':'json'})
                json.dump({'name': name, 'title': title, 'wt': d['parse']['wikitext']['*']}, open(fn, 'w'))
                break
            except Exception as e:
                if intento == 2: FALTANTES.append(f'texto de wiki de {name} ({e})')
                time.sleep(1.5)
        time.sleep(0.1)
    print('wikitexts:', len(os.listdir('work/wikitext')))

    # 4c) la página Artifact de la wiki: auditar.py contrasta con ella los valores de los
    # artefactos (la wiki los lista a 6★, "Lv.4")
    d = wiki_api({'action':'parse','page':'Artifact','prop':'wikitext','format':'json'})
    json.dump({'title': 'Artifact', 'wt': d['parse']['wikitext']['*']}, open('work/wiki_artifact.json', 'w'))

    # 4d) la página ISO-8 de la wiki: su tabla «ISO SET BONUS» es la fuente de los sets de ISO-8 (scripts/objetos.py);
    # thanosvibs no los publica.
    d = wiki_api({'action':'parse','page':'ISO-8','prop':'wikitext','format':'json'})
    json.dump({'title': 'ISO-8', 'wt': d['parse']['wikitext']['*']}, open('work/wiki_iso.json', 'w'))

# 5) retratos: arte de terceros, gitignoreado y ajeno al build; actualizar_datos.py los omite
if HACER_IMAGENES:
    ports = sorted({r['portrait'] for r in chars} | {r['base_portrait'] for r in chars})
    def getp(p):
        fn = f'images/{p}.png'
        if os.path.exists(fn): return
        try: open(fn, 'wb').write(get(origen(fn)))
        except Exception as e: print('AVISO retrato fallo:', p, e)
    with ThreadPoolExecutor(6) as ex: list(ex.map(getp, ports))
    print('retratos:', len([f for f in os.listdir('images') if f.endswith('.png')]))

    # Íconos de las bendiciones de Odín y las imágenes de los cromos y de los emblemas: arte de terceros como los
    # retratos (los de C.T.P.s y artefactos son insumo del build: los baja --datos). Salen de los insumos que baja --datos,
    # así que se omiten si todavía no se bajaron.
    for carpeta in ('items', 'cards', 'emblemas'):
        os.makedirs('images/' + carpeta, exist_ok=True)
    items = []
    if os.path.exists('work/cards.json'):
        items += ['cards/' + nombre(c['img']) for c in json.load(open('work/cards.json'))]
    if os.path.exists('work/odins.json'):
        items += ['items/uru_' + nombre(b['name'].lower()) for b in json.load(open('work/odins.json'))['blessings']]
    if os.path.exists('work/emblems.json'):
        items += ['emblemas/' + nombre(e['icon']) for e in json.load(open('work/emblems.json'))]
    with ThreadPoolExecutor(6) as ex: bajadas = list(ex.map(bajar_imagen, items))
    if False in bajadas:
        print('AVISO imágenes que thanosvibs no publica (404):', [n for n, b in zip(items, bajadas) if b is False])
    print('íconos de ítems:', len(os.listdir('images/items')), '| cromos:', len(os.listdir('images/cards')),
          '| emblemas:', len(os.listdir('images/emblemas')))


if HACER_DATOS:
    # 6) iconos: tipos + razas + generos + bandos + habilidades (slug del nombre en ingles).
    # personajes.py arma el mapa de iconos leyendo images/icons/, asi que son insumo del build y
    # se bajan siempre: sin ellos data.js saldria sin iconos.
    fixed = ['combat','blast','speed','universal','human','mutant','inhuman','alien','creature','other',
             'male','female','neutral','hero','villain']
    abil = sorted({a for r in chars for a in r['ability']})
    slugs = fixed + [re.sub(r'[^a-z0-9]', '', a.lower()) for a in abil]
    with ThreadPoolExecutor(6) as ex: bajadas = list(ex.map(bajar_imagen, ['icons/' + s for s in slugs]))
    FALTANTES += [f'ícono {s}' for s, b in zip(slugs, bajadas) if b is None]
    print('iconos:', len(os.listdir('images/icons')), '| sin publicar en thanosvibs:', [s for s, b in zip(slugs, bajadas) if b is False])

if FALTANTES:
    print(f'AVISO: no se pudieron bajar {len(FALTANTES)}:', *FALTANTES, sep='\n  ')
    if not PERMITIR_FALTANTES:
        raise SystemExit('Faltan datos: no se sigue. Probá de nuevo más tarde o, para seguir con lo que hay, --permitir-faltantes.')
