"""Validación de las correspondencias a mano de los liderazgos (scripts/contenido/liderazgos_api.json), sin work/.

1. liderazgos.validar() no encuentra problemas en el contenido del repo, contra las tablas de la API que trae el data.js
   del repo (MFF_TABLAS) y el catálogo de efectos (scripts/contenido/catalogo.json).
2. Con una copia rota a propósito, validar() dice cada problema: un stat que no es del catálogo, un texto o una
   activación que la API no tiene, un efecto o una activación repetidos, un efecto que el catálogo clasifica distinto
   que su stat, un texto con dos números, un efecto sin stat, un «Give Power» mal formado y una clave de más o de menos.

  python3 pruebas/liderazgos_api/prueba.py"""
import copy, json, os, re, sys

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(REPO, 'scripts'))
import liderazgos as L  # noqa: E402

fallas = []


def chequeo(nombre, cond, detalle=''):
    print(('OK   ' if cond else 'FALLA'), nombre, '|', detalle)
    if not cond:
        fallas.append(nombre)


def tablas(ruta):
    """MFF_TABLAS del data.js."""
    texto = open(ruta, encoding='utf-8').read()
    m = re.search(r'^window\.MFF_TABLAS = ', texto, re.M)
    return json.JSONDecoder().raw_decode(texto, m.end())[0]


T = tablas(os.path.join(REPO, 'data.js'))
MANUAL = json.load(open(os.path.join(REPO, 'scripts', 'contenido', 'liderazgos_api.json'), encoding='utf-8'))
CAT = json.load(open(os.path.join(REPO, 'scripts', 'contenido', 'catalogo.json'), encoding='utf-8'))

problemas = L.validar(MANUAL, T, CAT)
chequeo('1 el contenido del repo valida contra MFF_TABLAS y el catálogo', problemas == [], problemas)

malo = copy.deepcopy(MANUAL)
malo['efectos'] += [
    {'ab': 'POISON RESIST ↑', 'desc': 'Increases Poison Resist by #%.', 'stat': 'Stat inventado'},        # stat que no existe
    {'ab': 'FLAME RESIST ↑', 'desc': 'Increases Flame Resist by #%', 'stat': 'Fire Resist'},               # texto que no es el de la API
    {'ab': 'FLAME RESIST ↑', 'desc': 'Increases Flame Resist by #%', 'stat': 'Fire Resist'},               # repetido
    {'ab': 'ENERGY SHIELD', 'desc': 'Creates an energy Shield equal to #% of Max HP', 'stat': 'Physical Defense'},  # otra clasificación
    {'ab': 'HP STEAL', 'desc': 'Recovers HP equal to #% of damage dealt to a target<br>Cannot recover more than #% HP each time damage is dealt.', 'stat': 'Heal'},  # dos números
    {'ab': 'PHYSICAL DEFENSE ↑', 'desc': '#% increase of Physical Defense.'},                              # sin stat
]
malo['activaciones'] += [MANUAL['activaciones'][0], 'cuando nadie lo espera']
malo['otorga'] += [{'p': 'sentry2', 'skill': 'Shining Hero', 'fx': []}]
problemas = L.validar(malo, T, CAT)
for p in problemas:
    print('   ', p)
esperados = ['«Stat inventado» no es un stat del catálogo', 'la API no tiene ese texto', 'repetido', 'y a «Physical Defense», como',
             'a lo sumo un número', 'lleva ab, desc y stat', f"«{MANUAL['activaciones'][0]}»: repetida",
             '«cuando nadie lo espera»: la API no tiene ese texto', 'lleva p, skill, fx, fuente y juego']
chequeo('2 validar dice cada problema de la copia rota', all(any(e in p for p in problemas) for e in esperados),
        [e for e in esperados if not any(e in p for p in problemas)])
chequeo('2 validar: una clave de más o de menos', L.validar({'efectos': [], 'activaciones': []}, T, CAT) != [])

print('\nFALLAS:', ', '.join(fallas) if fallas else 'ninguna')
sys.exit(1 if fallas else 0)
