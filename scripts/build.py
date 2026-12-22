#!/usr/bin/env python3
"""Reconstruye data.js, datos.json, mff-thanosvibs-import.json, docs/AUDITORIA.md,
docs/CATALOGO.md, docs/COMPLETITUD.md, docs/HISTORICO.md y docs/NOTAS_COREANO.md desde work/, fuentes/foro/ y
fuentes/cafe/. Correr tras fetch_all.py, parse_instinto.py, foro.py y cafe.py.

Orden: propio.py (el contenido propio de fuentes/propio/ sobre work/), skills_api.py (work/skills_parsed.json), fuentes.py (work/fuentes.json),
catalogo.py (valida el catálogo de efectos contra los datos; docs/CATALOGO.md),
auditar.py (work/verificacion.json y docs/AUDITORIA.md) y _core.py (personajes y tier
lists, work/build2.json); acá se junta todo en data.js, con el histórico de los personajes (historico.py, con
las notas del foro de fuentes/foro/; lo que no cierra, en docs/HISTORICO.md). Al final, completitud.py lee el
data.js y el datos.json recién escritos y dice qué le falta a cada variante
(docs/COMPLETITUD.md).

datos.json es lo que la app instalada consulta en GitHub para saber si hay datos nuevos:
versión, formato, sha256 y tamaño de cada archivo que baja, y la lista de imágenes con
su origen. Se publica en la raíz y, con los archivos que lista, en datos/<formato>/
(carpeta_formato.py), que es de donde los baja la app desde la 1.0.30. Por eso data.js y el informe se escriben en UTF-8 con finales de línea \n
en cualquier sistema, y .gitattributes impide que git los convierta: el hash publicado
tiene que ser el de lo que se descarga."""
import hashlib, json, os, re, datetime
import subprocess, sys
# Los módulos del pipeline (dominio, version_juego) viven al lado de este script.
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
# Sin los insumos de fetch_all no hay nada que construir. Se avisa en una linea en vez
# de reventar con un traceback: este script lo corre la app de escritorio y el texto
# va directo a la pantalla del usuario.
_faltan = [f for f in ('work/characters.json', 'work/instintos.json', 'work/uniforms.json',
                       'work/updates.json', 'work/ctps.json', 'work/artifacts.json', 'work/abxl.json',
                       'work/supports.json', 'work/rotations.json', 'work/wiki_artifact.json', 'work/cards.json',
                       'work/odins.json', 'work/emblems.json', 'work/emblems_static.json', 'work/emblems_levels.json',
                       'work/wiki_iso.json', 'work/adelantos.json',
                       'work/guia/changelog.json', 'work/guia/parte1.txt', 'work/guia/parte2.txt')
           if not os.path.exists(f)]
if not os.path.isdir('work/skills_api') or not os.listdir('work/skills_api'):
    _faltan.append('work/skills_api/')
if _faltan:
    raise SystemExit('Faltan datos para construir: ' + ', '.join(_faltan) +
                     '\nCorre primero: python scripts/fetch_all.py --datos'
                     '  (o el boton "Actualizar datos del juego" en Ajustes)')
# El contenido propio (fuentes/propio/) sobre lo bajado de thanosvibs, antes que nada lo lea (propio.py).
subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), 'propio.py')], check=True)
subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), 'skills_api.py')], check=True)
subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), 'fuentes.py')], check=True)
subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), 'catalogo.py')], check=True)
# Los términos del juego en español mandan sobre las traducciones propias (#32): si no cierran, se corta.
subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), 'terminos_es.py')], check=True)
subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), 'auditar.py')], check=True)
exec(open(os.path.join(os.path.dirname(__file__), '_core.py')).read())

b = json.load(open('work/build2.json'))
chars, images, assign, tierlists = b['characters'], b['images'], b['assign'], b['tierlists']
vocab, SKILLS, TABLAS, BUFFS = b['vocab'], b['skills'], b['tablas'], b['buffs']
PERFILES, ANALISIS = b['perfiles'], b['analisis']
# El catálogo de efectos (scripts/contenido/catalogo.json, validado por catalogo.py): lo que la
# app necesita para mostrar el análisis de cada variante, y a quién le sirve cada stat de liderazgo,
# soporte o bono de equipo (soporte).
_CAT = json.load(open(os.path.join(os.path.dirname(__file__), 'contenido', 'catalogo.json'), encoding='utf-8'))
CATALOGO = {k: _CAT[k] for k in ('certeza', 'sirve', 'contra', 'grupos', 'efectos', 'skills', 'soporte', 'pvp')}
# valor: para cada patrón de texto de las skills (índice en MFF_TABLAS.desc) y cada efecto que el catálogo saca de él,
# cuál de sus números es el del efecto (índice en los valores del efecto de la skill, v), o null (modelo.valores).
CATALOGO['valor'] = b['valores']
# El glosario de skills del juego, en inglés y en coreano (scripts/contenido/glosario.json,
# validado por catalogo.py): la solapa Glosario de la app.
GLOSARIO = json.load(open(os.path.join(os.path.dirname(__file__), 'contenido', 'glosario.json'), encoding='utf-8'))
FUENTES = json.load(open('work/fuentes.json', encoding='utf-8'))
# Roles por contexto (scripts/contenido/roles_listas.json): qué rol le da a quien está en ella cada
# fila de las tier lists de thanosvibs de PvP (Arena) y de PvE (Alianza y WBL), para el puntaje de
# los equipos. Tienen que estar todas las filas de esas listas, con el rótulo de la fuente: si
# thanosvibs cambia una, el build para en vez de darle a alguien un rol que la lista ya no dice.
_ROLES = json.load(open(os.path.join(os.path.dirname(__file__), 'contenido', 'roles_listas.json'), encoding='utf-8'))
_filas_de = {t['id']: {r['id']: r['label'] for r in t['rows']} for t in tierlists}
_mal = []
for _ctx in ('pvp', 'pve'):
    for _lid, _fs in _ROLES[_ctx].items():
        if _lid not in _filas_de:
            _mal.append(f'{_ctx}: la lista {_lid} no se importó')
            continue
        _dadas = {f['fila']: f for f in _fs}
        if set(_dadas) != set(_filas_de[_lid]):
            _mal.append(f'{_ctx}/{_lid}: sobran o faltan las filas {sorted(set(_dadas) ^ set(_filas_de[_lid]))}')
        for f in _fs:
            if f['fila'] in _filas_de[_lid] and _filas_de[_lid][f['fila']] != f['rotulo']:
                _mal.append(f"{_ctx}/{_lid}: la fila {f['fila']} se llama {_filas_de[_lid][f['fila']]!r}, no {f['rotulo']!r}")
            if f['rol'] not in ('dps', 'soporte', 'lider', 'striker', 'fuera') or f['nivel'] not in (0, 1, 2, 3):
                _mal.append(f"{_ctx}/{_lid}: rol o nivel desconocido en la fila {f['fila']}: {f['rol']!r}, {f['nivel']!r}")
if _mal:
    raise SystemExit('scripts/contenido/roles_listas.json no coincide con las tier lists de thanosvibs:\n- ' + '\n- '.join(_mal))
ROLES_LISTAS = {c: {lid: {f['fila']: [f['rol'], f['nivel']] for f in fs} for lid, fs in _ROLES[c].items()} for c in ('pvp', 'pve')}
# Cuánto vale un equipo en PvP y en PvE (scripts/contenido/valor_equipos.json, validado por catalogo.py): el
# requisito, los pesos del liderazgo, de los DPS, los soportes y los bonos, y qué hacen los strikers.
_VALOR = json.load(open(os.path.join(os.path.dirname(__file__), 'contenido', 'valor_equipos.json'), encoding='utf-8'))
VALOR = {k: v for k, v in _VALOR.items() if k != 'nota'}
# Bonos de equipo (scripts/bonos.py): fuentes.py los deja con los nombres de sus integrantes; la app
# los busca por id de personaje.
_CID = {c['name']: c['id'] for c in chars}
BONOS = [{**b, 'm': [_CID[n] for n in b['m']]} for b in FUENTES['bonos']]
# Strikers (scripts/strikers.py), también por id: solo los personajes con la pestaña Striker en la wiki.
STRIKERS = {_CID[n]: [[_CID[x], p, c] for x, p, c in filas] for n, filas in FUENTES['strikers'].items()}
VERIF = json.load(open('work/verificacion.json', encoding='utf-8'))['por_retrato']
# Lo que va por retrato es de un retrato del roster: una fila que entra a medias (sus skills, su liderazgo derivado o su
# perfil sin la variante; el adelanto blackbolt5, el 19 de noviembre de 2026) corta acá, no en una tabla que la app no usa.
_retratos = {c['p'] for c in chars} | {u['p'] for c in chars for u in c['uniforms']}
_a_medias = {k: sorted(set(t) - _retratos) for k, t in (
    ('MFF_SKILLS', SKILLS), ('MFF_BUFFS', BUFFS), ('MFF_PERFIL', PERFILES), ('MFF_ANALISIS', ANALISIS),
    ('MFF_CANCELS', FUENTES['cancels']), ('MFF_SOPORTES', FUENTES['soportes']), ('MFF_ROTACIONES', FUENTES['rotaciones']),
    ('MFF_GUIA_PJ', FUENTES['guia_pj']), ('MFF_GUIA_ARMADO', FUENTES['armado']['pj']),
    ('MFF_VERIFICACION', VERIF))}
if any(_a_medias.values()):
    raise SystemExit('retratos que entran a medias (en esas tablas y no en el roster):\n- '
                     + '\n- '.join(f'{k}: {", ".join(v)}' for k, v in _a_medias.items() if v))
# Íconos de C.T.P.s y artefactos: insumo del build, como los de images/icons/ (los baja fetch_all.py --datos). El que
# thanosvibs no publica (un artefacto recién llegado o lo propio que no tiene, como el C.T.P. de Ascenso) no está en
# images/items/: va sin ícono, con un aviso que los nombra (antes la app lo pedía y daba 404). Cuando thanosvibs lo
# publique, fetch_all.py lo baja y entra solo.
if not os.path.isdir('images/items'):
    raise SystemExit('falta images/items/ (los íconos de C.T.P.s y artefactos) — corre scripts/fetch_all.py --datos')
_sin_icono = {'C.T.P.': [], 'artefactos de': []}
for _que, _clave, _ruta, _nombre in ([('C.T.P.', 'ctp-' + c['id'], f"images/items/ctp_{c['id']}.png", c['name']) for c in FUENTES['ctps']]
                                     + [('artefactos de', 'art-' + a['p'], f"images/items/artifact_{a['p']}.png", a['p'])
                                        for a in FUENTES['artefactos']]):
    if os.path.exists(_ruta):
        images[_clave] = _ruta
    else:
        _sin_icono[_que].append(_nombre)
if any(_sin_icono.values()):
    print(f"AVISO: {sum(map(len, _sin_icono.values()))} íconos que thanosvibs no publica, van sin ícono: "
          + '; '.join(f"{k} {', '.join(v)}" for k, v in _sin_icono.items() if v))
# Los cromos de cómic (#35, scripts/cromos.py), con sus imágenes (las baja fetch_all --imagenes, como los íconos).
import cromos
CROMOS, _img_cromos = cromos.armar(json.load(open('work/cards.json', encoding='utf-8')),
                                   json.load(open(os.path.join(os.path.dirname(__file__), 'contenido', 'guia.json'), encoding='utf-8'))['stats'])
images.update(_img_cromos)
# Objetos (1.0.56, scripts/objetos.py): las bendiciones de Odín, los emblemas, los sets de ISO-8 y J.A.R.V.I.S., con los
# íconos de las bendiciones y de los emblemas. El detalle de los C.T.P. viaja en MFF_CTPS (fuentes.ctps).
import objetos
def _work(f):
    return json.load(open(os.path.join('work', f), encoding='utf-8'))
OBJETOS, _img_objetos = objetos.armar(
    _work('odins.json'), _work('emblems.json'), _work('emblems_static.json'), _work('emblems_levels.json'), _work('wiki_iso.json'),
    json.load(open(os.path.join(os.path.dirname(__file__), 'contenido', 'guia.json'), encoding='utf-8')),
    json.load(open(os.path.join(os.path.dirname(__file__), 'contenido', 'cromos.json'), encoding='utf-8'))['nombres'],
    FUENTES['modos'])
images.update(_img_objetos)
# Jefe mundial para el planificador de Mi cuenta (1.0.59, scripts/jefe_mundial.py): los jefes, sus restricciones por fase y
# lo que pide cada dificultad, de las tablas del juego según mffguide.fyi.
import jefe_mundial
JEFE_MUNDIAL = jefe_mundial.armar(json.load(open(os.path.join(os.path.dirname(__file__), 'contenido', 'guia.json'), encoding='utf-8')))
# La Guía de la app (1.0.59, scripts/guia_corta.py): progreso, rutina y cómo decidir, con sus fuentes y enlaces a lo que
# ya tiene la app; un enlace o una fuente que no existe corta el build.
import guia_corta
GUIA_CORTA = guia_corta.armar(c['id'] for c in chars)


def _aplica_artefacto(en):
    """A quién se aplica la pasiva de un artefacto, del texto de su «Applies to:»: 'propio' (Self), None (All Allies) o la
    restricción [tipo, valor] con los valores del roster, como los objetivos de grupo de las skills (MFF_TABLAS.tgt): la
    fila de la tabla con ese texto o, si no está, el valor del roster cuyo nombre en inglés es el del texto («Allies with
    FLAME Ability», «Universal Allies»). Lo que no se resuelve corta el build."""
    if en == 'Self':
        return 'propio'
    if en == 'All Allies':
        return None
    fila = next((x for x in TABLAS['tgt'] if x['en'].strip().lower() == en.lower() and x.get('r')), None)
    if fila:
        return fila['r']
    m = re.match(r'^Allies with (.+) Ability$', en) or re.match(r'^(.+) Allies$', en)
    es = [k for k, v in vocab.items() if m and v.lower() == m.group(1).lower()]
    valores = {'Type': set(), 'Allies': set(), 'Side': set(), 'Ability': set()}
    for c in chars:
        for x in [c] + c['uniforms']:
            valores['Type'].add(x.get('c', c['c'])); valores['Side'].add(x.get('f', c['f']))
            valores['Allies'].add(x.get('race', c['race'])); valores['Ability'].update(x.get('ab', c['abilities']))
    hay = [[tipo, v] for v in es for tipo, vs in valores.items() if v in vs]
    if len(hay) != 1:
        raise SystemExit(f'artefacto: no se resuelve a quién se aplica «Applies to: {en}» ({hay or "nada en el roster"})')
    return hay[0]


for a in FUENTES['artefactos']:
    a['a'] = _aplica_artefacto(a['a'])
# Cada efecto que alguien puede tener a su favor (de sus skills, para él, el equipo o sus invocaciones, o de su
# artefacto) dice si se acumula: la comparativa por potenciador lo suma o toma el mayor.
_sin_acumula = sorted({CATALOGO['efectos'][ie]['id'] for an in ANALISIS.values() for ie, d, *_ in an['fx'] if d != 'r'
                       if 'acumula' not in CATALOGO['efectos'][ie]}
                      | {e for a in FUENTES['artefactos'] for f in a['fx'] for e in CATALOGO['soporte'][f['s']]['efectos']
                         if 'acumula' not in next(x for x in CATALOGO['efectos'] if x['id'] == e)})
if _sin_acumula:
    raise SystemExit('scripts/contenido/catalogo.json: efectos a favor sin acumula: ' + ', '.join(_sin_acumula))
from version_juego import ultima
import historico
HISTORICO, _historico_md = historico.armar(chars, json.load(open('work/updates.json', encoding='utf-8')),
                                           os.path.join(os.path.dirname(__file__), '..', 'fuentes', 'foro'), FUENTES['modos'])
with open('docs/HISTORICO.md', 'w', encoding='utf-8', newline='\n') as _f:
    _f.write(_historico_md)
# Los nombres de los C.T.P. en el juego en español (#43, fuentes/juego-es/ctps.json): el del base, el poderoso y el
# brillante; el juego no siempre los llama igual (Judgment: «de justiciero» y «de juicio»), y la app muestra el del base.
_CTP_ES = {c['id']: c for c in json.load(open(os.path.join(os.path.dirname(__file__), '..', 'fuentes', 'juego-es', 'ctps.json'),
                                               encoding='utf-8'))['ctps']}
# Un C.T.P. propio (fuentes/propio/ctps.json) trae el suyo (es_propio, o null si todavía no se vio en el juego en español:
# la app muestra el nombre en inglés).
_ctp_tv = {c['id'] for c in FUENTES['ctps'] if 'es_propio' not in c}
if _ctp_tv != set(_CTP_ES):
    raise SystemExit('fuentes/juego-es/ctps.json no tiene los mismos C.T.P. que thanosvibs: '
                     f"{sorted(_ctp_tv ^ set(_CTP_ES))}")
for c in FUENTES['ctps']:
    c['es'] = c.pop('es_propio') if 'es_propio' in c else {k: _CTP_ES[c['id']][k] for k in ('base', 'poderoso', 'brillante')}
# La información dudosa entre el coreano, el inglés y el español (#32, scripts/contenido/dudas.json).
import dudas
DUDAS = dudas.armar(FUENTES['ctps'], json.load(open(os.path.join(os.path.dirname(__file__), 'contenido', 'guia.json'), encoding='utf-8')),
                    _CAT, GLOSARIO, SKILLS, HISTORICO)
# Las notas en inglés contra sus pares coreanas (#3): docs/NOTAS_COREANO.md.
import cotejo_ko
cotejo_ko.escribir(os.path.join(os.path.dirname(__file__), '..', 'fuentes', 'foro'),
                   os.path.join(os.path.dirname(__file__), '..', 'fuentes', 'cafe'), 'docs/NOTAS_COREANO.md')
hoy = datetime.date.today()
gv = ultima(json.load(open('work/updates.json')), hoy)[1]
# Las habilidades de todas las variantes (un uniforme puede traer otras que su base: Zombi, Guardianes de la
# Galaxia): de acá sale el filtro de habilidad del roster.
ABIL_VALUES = sorted({a for c in chars for a in c['abilities']} | {a for c in chars for u in c['uniforms'] for a in u.get('ab', [])})
SEED = {
 'CLASSES': ['Combate','Detonación','Velocidad','Universal'],
 'ROLES': ['Daño','Soporte','Control','Tanque'],
 'TIERS': ['T2','T3','T4'],
 'INSTINCTS': ['Justicia','Orden','Destrucción','Crueldad','Desconocido'],
 'RACES': ['Humano','Mutante','Inhumano','Alienígena','Criatura','Otro'],
 'GENDERS': ['Masculino','Femenino','Neutro'],
 'SKILL_TAGS': ABIL_VALUES,
 'FACTIONS': ['Superhéroe','Supervillano','Neutral'],
 # Ventaja de tipo: a qué clases le gana cada una y con qué fuerza. Combate > Velocidad >
 # Detonación > Combate (wiki, páginas de cada clase; guía del juego, Type Affinity);
 # Universal le gana a las otras tres con una ventaja menor y no tiene debilidad (guía de
 # thanosvibs, parte 3, Type Enhancement; confirmado por Ezequiel). docs/MODELO.md, etapa 1.
 'VENTAJA_TIPO': {'Combate': {'Velocidad': 'normal'}, 'Velocidad': {'Detonación': 'normal'},
                  'Detonación': {'Combate': 'normal'},
                  'Universal': {'Combate': 'menor', 'Velocidad': 'menor', 'Detonación': 'menor'}}
}
hoy = hoy.isoformat()
# Version del juego y fecha del snapshot, como dato de la app (no solo como comentario):
# la app de escritorio las compara contra thanosvibs para avisar si hay una mas nueva.
# FORMATO sube cuando una app y unos datos de versiones distintas ya no se entienden: a la
# app nueva le falta algo que los datos viejos no traen, o la anterior leería mal los nuevos.
# La app solo acepta datos de su mismo formato: con datos de otro, los baja al arrancar o
# avisa que hace falta actualizarla.
# 2: el perfil de combate de cada retrato viene calculado (MFF_PERFIL) y la app ya no lo
#    deduce de las skills: la app nueva no puede usar datos sin él.
# 3: el análisis de cada variante (MFF_ANALISIS) y el catálogo de efectos (MFF_CATALOGO) para
#    mostrarlo; los uniformes traen sus propios roles; los bonos de equipo (MFF_BONOS).
# 4: el glosario de skills del juego (MFF_GLOSARIO) para la solapa Glosario.
# 5: el perfil de combate trae res (los elementos cuya resistencia le sube el daño), con el que
#    la app decide a quién le sirve un liderazgo o un soporte de resistencias; los strikers de cada
#    personaje (MFF_STRIKERS); el rol que da cada fila de las listas de PvP y PvE (MFF_ROLES_LISTAS).
# 6: los marcadores de las skills también se completan con Leads & Supports (gs 'l'); la app
#    anterior los mostraría como datos de la wiki.
# 7: el catálogo trae a quién le sirve cada stat de liderazgo, soporte y bono de equipo
#    (MFF_CATALOGO.soporte), y la tabla de valor de los equipos (MFF_VALOR) trae los pesos de PvP y
#    PvE: la app ya no tiene escrito ninguno de los dos. MFF_SOPORTES trae además los liderazgos que
#    el build deriva de la Leader Skill de la API ("src": "api", scripts/liderazgos.py), que la app de
#    formato 7 muestra con su fuente. En MFF_GLOSARIO, cada C.T.P. que da un efecto dice de qué opción
#    sale (opcion: fija o reforjado), donde la 6 decía si iba reforjado. Una línea de artefacto que el
#    build corrige con el juego trae la de thanosvibs (tv) y su fuente (f), y la app la marca. Un
#    liderazgo derivado cuyo «Give Power» resuelve el juego trae su fuente (otorga), que la app cita.
# 8: cada stat de liderazgo, soporte y bono de equipo del catálogo (MFF_CATALOGO.soporte) dice si se acumula cuando a un
#    integrante le llega de dos fuentes (acumula: las estadísticas se suman, las habilidades cuentan una vez) y, si la guía
#    le pone uno, su tope (tope: claves de MFF_GUIA.topes). La app de formato 8 los necesita: con ellos decide qué se le
#    aplica a cada uno y avisa cuando lo que suman los buffs pasa el tope.
# 9: todos los uniformes traen la versión del juego en que salieron (up.update), de /api/updates de thanosvibs; /api/uniforms
#    no se la trae a todos (Red Skull — The Crimson Fall y Sister Grimm — Princess Tsukimi). La app de formato 9 la necesita
#    para «Solo el último uniforme» y ya no tiene la regla de los uniformes sin versión.
# 10: el histórico de los personajes (MFF_HISTORICO, scripts/historico.py): las versiones del juego con su nombre y fecha,
#     las notas del foro oficial de cada una y lo que llegó o cambió de cada personaje, con su nota. La app de formato 10
#     tiene la pestaña Histórico y el bloque «Historial» de la ficha.
# 11: cada C.T.P. trae su nombre en el juego en español (MFF_CTPS[].es: base, poderoso y brillante), y la información
#     dudosa entre el coreano, el inglés y el español (MFF_DUDAS, scripts/dudas.py), que la app de formato 11 muestra en
#     un «≠» junto a lo que corresponde.
# 12: el histórico trae los modos de juego (#4): hechos de tipo «modo» con la clave «modo:<id de MFF_MODOS>», de las
#     secciones de las notas que nombran un modo. La app de formato 11 no los entiende (busca un personaje con esa clave).
# 13: el catálogo trae el número de cada efecto en los textos de las skills (MFF_CATALOGO.valor, de los valores de
#     catalogo.json y modelo.valores), con el que la app de formato 13 compara efecto por efecto (#6).
# 14: el catálogo trae lo que más vale en PvP (MFF_CATALOGO.pvp: los efectos que son prioridad para él y los de soporte, de
#     Ezequiel), que la app de formato 14 marca en el análisis de cada personaje (#33).
# 15: cada artefacto trae los stats que da (MFF_ARTEFACTOS[].st, de contenido/artefactos_stats.json), con los que la app de
#     formato 15 filtra el roster por «Su artefacto da» (Ezequiel, 10 de octubre de 2026).
# 16: cada artefacto trae, en lugar de st, lo que da con su número (MFF_ARTEFACTOS[].fx: stat, renglón y marcador) y a quién
#     se aplica (a); cada efecto del catálogo que alguien puede tener a su favor dice si se acumula (MFF_CATALOGO.efectos[].
#     acumula). Con eso la app de formato 16 compara por potenciador (Ezequiel, 11 de octubre de 2026).
# 17: el contenido propio (fuentes/propio/, propio.py; Ezequiel, 13 de octubre de 2026): personajes, uniformes, skills y
#     artefactos llevan sus fuentes (pr), un artefacto puede no tener puntaje de thanosvibs (pve y pvp null) y un C.T.P.
#     puede no tener nombre en español (es null). La app de formato 16 se cae con un C.T.P. sin es.
# 18: Alliance Battle tiene su propio contexto de C.T.P. (ctp «abx» en modos.json) y la guía de armado trae lo que su
#     leyenda dice de él (MFF_GUIA_ARMADO.leyenda.abx: Rage, y Judgement reforjado en su lugar; #25). La app de formato 17
#     se cae con un equipo de Alliance Battle.
# 19: los cromos de cómic (MFF_CROMOS, scripts/cromos.py; #35): cada uno con sus fijas, sus opciones por grado y sus
#     activaciones, los nombres de sus stats, los tipos y las colecciones, y sus imágenes. La app de formato 19 tiene la
#     sección Cromos y Mi cuenta › Cromos; la de formato 18 no los lee.
# 20: Objetos (1.0.56): cada C.T.P. trae sus opciones con los valores de cada grado y de dónde se consigue (MFF_CTPS[].op y
#     .obt), y MFF_OBJETOS las bendiciones de Odín, los emblemas, los sets de ISO-8 y J.A.R.V.I.S. (scripts/objetos.py), con
#     los íconos de las bendiciones y de los emblemas. La app de formato 20 tiene la sección Objetos; la de formato 19 no
#     los lee.
# 21: los cromos con las tablas del juego según mffguide.fyi (1.0.59; Ezequiel, 23 de noviembre de 2026): MFF_CROMOS trae
#     los valores (fijas por calidad, cada casilla y el efecto propio, en valores y en cada cromo: fijas[].cal o .v, act, vf),
#     las 35 colecciones (n con es y en, sin grado), de dónde sale cada cromo (obt, obtencion), su nombre del juego en
#     español (es), si es premium (p), lo que la guía dice distinto (dif), los siete que solo tiene la guía (mg) y cómo
#     escribe el juego cada stat en el cromo (stats[].j). La app de formato 20 se cae con las colecciones nuevas (lee el
#     nombre y el grado de antes) y no tiene dónde mostrar lo demás. Y MFF_JEFE_MUNDIAL (scripts/jefe_mundial.py, de las
#     mismas tablas): los 21 jefes con sus consejos del juego, las restricciones por rango de fases de Leyenda, Leyenda+ y
#     Mítico, y lo que pide cada dificultad a los principales y a los aliados, para el planificador de Mi cuenta. Y
#     MFF_GUIA_CORTA (scripts/guia_corta.py, de contenido/guia_corta.json): la sección Guía, que la app de formato 20 no
#     tiene.
# 22: cinco modos más en MFF_MODOS (misión de envío, batalla legendaria, evento mundial, supervivencia en la línea temporal y
#     torneo de alianza; #46), con dos frecuencias nuevas («siempre» y «evento»). La app de formato 21 se cae en Modos: no
#     tiene cómo nombrarlas.
FORMATO = 22
VERSION = {'juego': gv, 'generado': hoy, 'formato': FORMATO}
header = f"""// data.js — TA GUIANAEL MFF (generado por scripts/build.py el {hoy}; juego {gv})
// Fuentes: thanosvibs.money (personajes, uniformes, skills, tier lists, C.T.P., artefactos,
// soportes, rotaciones, Alliance Battle, cromos, bendiciones de Odín, emblemas, guía, retratos e íconos), mffguide.fyi
// (valores, colecciones y obtención de los cromos; jefes, restricciones por fase y requisitos de Jefe mundial),
// future-fight.fandom.com (instintos, bonos de equipo, sets de ISO-8 y el contraste de docs/AUDITORIA.md), las notas
// oficiales (J.A.R.V.I.S.) y la guía de armado de
// Cynicalex Mega Guides (Google Sheets). Crédito: THANO$VIB$, Future Fight Wiki y Cynicalex
// Mega Guides.
// Uso personal.
"""
# Las listas llegan con las filas rotuladas de la fuente; el rango S-D solo se usa
# como plantilla para las listas que arme el usuario dentro de la app.
DEFAULT_ROWS = [{'id': r, 'label': r} for r in ['S', 'A', 'B', 'C', 'D']]
tl = tierlists
parts = [header,
 'window.MFF_VERSION = ' + json.dumps(VERSION, ensure_ascii=False) + ';\n',
 'window.MFF_SEED = ' + json.dumps(SEED, ensure_ascii=False, indent=1) + ';\n',
 'window.MFF_SEED_CHARACTERS = ' + json.dumps(chars, ensure_ascii=False) + ';\n',
 '// Skills por retrato. Cada efecto guarda el índice de su patrón y sus números;\n'
 '// el texto se arma en la app desde MFF_TABLAS, en el idioma activo.\n',
 'window.MFF_SKILLS = ' + json.dumps(SKILLS, ensure_ascii=False) + ';\n',
 'window.MFF_TABLAS = ' + json.dumps(TABLAS, ensure_ascii=False) + ';\n',
 'window.MFF_BUFFS = ' + json.dumps(BUFFS, ensure_ascii=False) + ';\n',
 '// Perfil de combate por retrato (scripts/modelo.py, docs/MODELO.md): de qué ataque sale su daño\n'
 '// (esc: [ataque, % del total]), los tipos de daño (tip) y los elementos (ele).\n',
 'window.MFF_PERFIL = ' + json.dumps(PERFILES, ensure_ascii=False) + ';\n',
 '// Lo que hace cada variante con sus skills (scripts/modelo.py, docs/MODELO.md): por retrato, cada\n'
 '// efecto del catálogo con su destino (e: él, q: el equipo, r: el rival, i: sus invocaciones), a qué\n'
 '// aliados va, y de qué skills sale ([skill, etapa, efecto] en MFF_SKILLS); ns: lo que es para él y\n'
 '// no le sirve; sc: lo que el catálogo no clasifica.\n',
 'window.MFF_ANALISIS = ' + json.dumps(ANALISIS, ensure_ascii=False, separators=(',', ':')) + ';\n',
 '// Catálogo de efectos (scripts/contenido/catalogo.json, docs/CATALOGO.md): grupos, efectos, etiquetas de las\n'
 '// skills (skills) y stats de liderazgo, soporte y bono de equipo (soporte), cada uno con a quién le sirve, si se\n'
 '// acumula y su tope; el número de cada efecto en los textos de las skills (valor: patrón → efecto → índice en v);\n'
 '// y lo que más vale en PvP (pvp: los efectos que son prioridad para él y los de soporte).\n',
 'window.MFF_CATALOGO = ' + json.dumps(CATALOGO, ensure_ascii=False) + ';\n',
 '// Glosario de skills del juego, en inglés y en coreano (scripts/contenido/glosario.json): los errores\n'
 '// que se repiten en el inglés y cada término con lo que dice, lo que el inglés traduce distinto y los\n'
 '// efectos del catálogo a los que corresponde.\n',
 'window.MFF_GLOSARIO = ' + json.dumps(GLOSARIO, ensure_ascii=False) + ';\n',
 '// Roles por contexto (scripts/contenido/roles_listas.json): por contexto (pvp, pve) y tier list, el rol\n'
 '// [dps, soporte, lider, striker o fuera] y su nivel (3, la mejor fila) que da cada fila.\n',
 'window.MFF_ROLES_LISTAS = ' + json.dumps(ROLES_LISTAS, ensure_ascii=False, separators=(',', ':')) + ';\n',
 '// Cuánto vale un equipo (scripts/contenido/valor_equipos.json): por contexto (pvp, pve), el requisito, el peso de\n'
 '// cada stat del liderazgo por integrante, el del condicional, el de cada nivel de DPS, el de cada soporte y bono, y\n'
 '// los strikers (desempatan); anti_mermas: los stats que cuentan como anti-mermas; propuesta: si los pesos lo son.\n',
 'window.MFF_VALOR = ' + json.dumps(VALOR, ensure_ascii=False, separators=(',', ':')) + ';\n',
 '// Bonos de equipo (scripts/bonos.py): nombre (n), integrantes (m, ids de personaje), stats (v: más de\n'
 '// una versión si las páginas de la wiki empatan; la recarga y la duración de control, en negativo) y\n'
 '// fuentes (f).\n',
 'window.MFF_BONOS = ' + json.dumps(BONOS, ensure_ascii=False, separators=(',', ':')) + ';\n',
 '// Strikers (scripts/strikers.py): por personaje, [striker, % de aparecer, "ataca" (cuando él ataca) o\n'
 '// "atacado" (cuando lo atacan)], de la pestaña Striker de la wiki. Sin la pestaña, no está.\n',
 'window.MFF_STRIKERS = ' + json.dumps(STRIKERS, ensure_ascii=False, separators=(',', ':')) + ';\n',
 '// C.T.P.s, artefactos, Alliance Battle, soportes, rotaciones, guía y modos\n'
 '// (scripts/fuentes.py y scripts/contenido/).\n',
 'window.MFF_CTPS = ' + json.dumps(FUENTES['ctps'], ensure_ascii=False) + ';\n',
 'window.MFF_ARTEFACTOS = ' + json.dumps(FUENTES['artefactos'], ensure_ascii=False) + ';\n',
 'window.MFF_ABX = ' + json.dumps(FUENTES['abx'], ensure_ascii=False) + ';\n',
 'window.MFF_CANCELS = ' + json.dumps(FUENTES['cancels'], ensure_ascii=False) + ';\n',
 'window.MFF_SOPORTES = ' + json.dumps(FUENTES['soportes'], ensure_ascii=False) + ';\n',
 'window.MFF_ROTACIONES = ' + json.dumps(FUENTES['rotaciones'], ensure_ascii=False) + ';\n',
 '// Cromos de cómic (scripts/cromos.py, scripts/contenido/cromos.json): cada uno con sus fijas, sus opciones por grado\n'
 '// y sus activaciones; los valores, las colecciones y de dónde sale, de las tablas del juego según mffguide.fyi.\n',
 'window.MFF_CROMOS = ' + json.dumps(CROMOS, ensure_ascii=False, separators=(',', ':')) + ';\n',
 '// Objetos (scripts/objetos.py, scripts/contenido/objetos.json): bendiciones de Odín, emblemas, sets de ISO-8 y J.A.R.V.I.S.\n',
 'window.MFF_OBJETOS = ' + json.dumps(OBJETOS, ensure_ascii=False, separators=(',', ':')) + ';\n',
 '// Jefe mundial (scripts/jefe_mundial.py, de las tablas del juego según mffguide.fyi): dificultades con lo que piden a los\n'
 '// principales y a los aliados (y el paso de la hoja de ruta que lo cumple), jefes con sus consejos del juego y sus\n'
 '// restricciones por rango de fases ([desde, hasta, [valores]]: hay que cumplirlas todas).\n',
 'window.MFF_JEFE_MUNDIAL = ' + json.dumps(JEFE_MUNDIAL, ensure_ascii=False, separators=(',', ':')) + ';\n',
 '// La Guía de la app (scripts/guia_corta.py, scripts/contenido/guia_corta.json): temas, bloques y puntos; cada parte con\n'
 '// su tipo (k: dato, criterio, mg, dif, app, orden, topes), sus fuentes (claves de MFF_GUIA.fuentes) y sus enlaces (ir).\n',
 'window.MFF_GUIA_CORTA = ' + json.dumps(GUIA_CORTA, ensure_ascii=False, separators=(',', ':')) + ';\n',
 '// Contraste con la wiki y chequeos internos por retrato (scripts/auditar.py; informe en docs/AUDITORIA.md).\n',
 'window.MFF_VERIFICACION = ' + json.dumps(VERIF, ensure_ascii=False) + ';\n',
 'window.MFF_GUIA_PJ = ' + json.dumps(FUENTES['guia_pj'], ensure_ascii=False) + ';\n',
 'window.MFF_GUIA = ' + json.dumps({**FUENTES['guia'], 'version_fuente': FUENTES['version_guia_fuente']}, ensure_ascii=False) + ';\n',
 'window.MFF_MODOS = ' + json.dumps(FUENTES['modos'], ensure_ascii=False) + ';\n',
 '// Guía de armado de Cynicalex (copia en uso de fuentes/guia-armado/, por retrato del mejor\n'
 '// uniforme) y el estado de su última comprobación (scripts/guia_armado.py).\n',
 'window.MFF_GUIA_ARMADO = ' + json.dumps(FUENTES['armado'], ensure_ascii=False) + ';\n',
 '// Traducciones de los textos de esas fuentes: inglés -> español (lo que falta viaja en inglés).\n',
 'window.MFF_TXT = ' + json.dumps(FUENTES['txt'], ensure_ascii=False) + ';\n',
 '// Histórico de los personajes (scripts/historico.py; lo que no cierra entre thanosvibs y el foro, en docs/HISTORICO.md).\n',
 'window.MFF_HISTORICO = ' + json.dumps(HISTORICO, ensure_ascii=False, separators=(',', ':')) + ';\n',
 '// Lo que un idioma del juego dice distinto de otro, con lo que quiere decir el coreano (scripts/contenido/dudas.json).\n',
 'window.MFF_DUDAS = ' + json.dumps(DUDAS, ensure_ascii=False) + ';\n',
 'window.MFF_SEED_IMAGES = ' + json.dumps(images, ensure_ascii=False) + ';\n',
 'window.MFF_VOCAB_EN = ' + json.dumps(vocab, ensure_ascii=False, indent=1) + ';\n',
 'window.MFF_DEFAULT_TIER_ROWS = ' + json.dumps(DEFAULT_ROWS, ensure_ascii=False) + ';\n',
 'window.MFF_SEED_TIERLISTS = ' + json.dumps(tl, ensure_ascii=False) + ';\n',
 'window.MFF_SEED_TIER_ASSIGNMENTS = ' + json.dumps(assign, ensure_ascii=False) + ';\n',
 """
"""]
with open('data.js', 'w', encoding='utf-8', newline='\n') as f:
    f.write('\n'.join(parts))
state = {
  'characters': chars, 'teams': [],
  'modes': [{'id': m['id'], 'name': m['nombre'], 'teamSize': m['equipo']['tam']}
            for m in FUENTES['modos'] if m.get('equipo')],
  'customTierLists': tl, 'tierAssignments': assign,
  'taxonomies': {
    'factions': [{'value':v,'icon':images.get('icon-'+v,'')} for v in SEED['FACTIONS']],
    'instincts': [{'value':v,'icon':''} for v in SEED['INSTINCTS']],
    'races': [{'value':v,'icon':images.get('icon-'+v,'')} for v in SEED['RACES']],
    'genders': [{'value':v,'icon':images.get('icon-'+v,'')} for v in SEED['GENDERS']],
    'skillTags': [{'value':v,'icon':images.get('icon-'+v,'')} for v in SEED['SKILL_TAGS']],
  },
  'images': images, 'logo': ''}
json.dump(state, open('mff-thanosvibs-import.json', 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
from imagenes import origen
def huella(ruta):
    with open(ruta, 'rb') as f:
        contenido = f.read()
    return {'sha256': hashlib.sha256(contenido).hexdigest(), 'bytes': len(contenido)}
manifiesto = {'formato': FORMATO, 'juego': gv, 'generado': hoy,
              'archivos': {r: huella(r) for r in ('data.js', 'docs/AUDITORIA.md')},
              'imagenes': [[r, origen(r)] for r in sorted(set(images.values()))]}
with open('datos.json', 'w', encoding='utf-8', newline='\n') as f:
    json.dump(manifiesto, f, ensure_ascii=False, indent=1)
    f.write('\n')
# Los mismos datos, en la carpeta de su formato: de ahí los baja la app instalada (#1).
subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), 'carpeta_formato.py')], check=True)
print(f"data.js {os.path.getsize('data.js')//1024} KB | import {os.path.getsize('mff-thanosvibs-import.json')//1024} KB"
      f" | juego {gv} | listas {len(tl)} | sets de skills {len(SKILLS)}")
# Qué le falta a cada variante, sobre el data.js y el datos.json recién escritos (docs/COMPLETITUD.md).
subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), 'completitud.py')], check=True)
