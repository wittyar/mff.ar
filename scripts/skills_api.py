#!/usr/bin/env python3
"""Transforma work/skills_api/*.json (la API de skills de thanosvibs) al formato del
snapshot, en los dos idiomas.

Por qué esta fuente y no la wiki: la API es el modelo de datos del juego. Trae las
skills de cada uniforme, la Uniform Passive y la Striker Skill, el cooldown y el
porcentaje de carga de ult y de striker, y cada efecto ya viene tipado (abilityId +
etiqueta) en vez de ser texto libre. De la wiki sale solo el instinto; auditar.py la usa
además para contrastar daño y recarga, sin cambiar nada de lo que sale de acá.
Lo que se pierde: la geometría del golpe (hits, melee/ranged, área, empuje), que la
API no publica.

Formato de salida
-----------------
Los 41.152 efectos usan solo 299 descripciones distintas y 228 etiquetas. Guardar el
texto en cada efecto, y encima en dos idiomas, daba 11 MB. En vez de eso el efecto
guarda el índice del patrón y sus números, y el texto se arma en el navegador:

    {"a": 12, "p": 3, "v": [152, 1067]}   ->  "Daño físico: 152% del ataque físico.
                                               504 de daño físico adicional."

Los diccionarios (patrones, etiquetas, elementos, objetivos, activaciones, nombres)
viajan una sola vez con las dos versiones.

Algunos textos traen un marcador sin resolver ($HEROSUBTYPE1, $HEROCLASS1: la facción,
el tipo, la raza o la habilidad a la que se refiere el efecto). marcadores.py lo completa
con la tabla a mano, con Leads & Supports o con la wiki; el efecto lleva el valor (g) y de
dónde salió (gs).
"""
import json, glob, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import traducir
import marcadores
import codigos
from dominio import OBJETIVO_GRUPO, OBJETIVO_SIN_GRUPO, OBJETIVO_SIN_NOMBRE

BOLD = re.compile(r'</?b>')
# Un «Give Power» cuyo tiempo la API no publica ($TIME sin duración) no tiene tiempo: lo que otorga es constante, como
# la pasiva de uniforme de Jessica Jones — Jewel (Ezequiel, 10 de octubre de 2026: «Hay muchas habilidades que no
# tienen tiempo y son constantes... Ponelas sin tiempo»). Su texto va sin el tiempo. Otro texto con $TIME sin duración
# sigue con el marcador («sin especificar» en la app) y se avisa.
# Skills que el juego muestra distinto de la API: scripts/contenido/skills_juego.json (se usa lo del juego, con aviso).
JUEGO = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'contenido', 'skills_juego.json')
# Objetivos «Target ID: N» con lo que dicen las fichas de los foros: scripts/contenido/objetivos_juego.json.
OBJETIVOS_JUEGO = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'contenido', 'objetivos_juego.json')
SIN_TIEMPO = {'Acquires the following effect for $TIME sec.': 'Acquires the following effect.'}
NUM = re.compile(r'\d+(?:\.\d+)?')

# Los patrones de daño tienen todos la misma forma: elemento, porcentaje sobre un
# atributo, y daño extra plano. Se anotan los índices para que la app pueda leer esos
# números sin volver a parsear el texto.
DMG_HEAD = re.compile(r'^(?P<elem>[A-Za-z ]+?) Damage:\s*#%\s*of\s*(?P<src>Physical Attack|Energy Attack|HP)')
# Un texto que parece de daño: si DMG_HEAD no lo lee, main() corta (sin él, los perfiles de combate salen vacíos).
DMG_PARECE = re.compile(r'Damage\W*#%\s*of\s*(?:Physical Attack|Energy Attack|HP)')
DMG_FLAT = re.compile(r'Additional\s*#\s*[A-Za-z ]*?Damage\.?\s*$')

ORDEN = ['Leader Skill', 'Passive', 'Tier-2 Passive', 'Uniform Passive',
         'Active 1', 'Active 2', 'Active 3', 'Active 4', 'Active 5', 'Active Ult', 'Striker Skill']
# Claves del objeto `skills` que no son skills. `cancels` dice qué skills aplican cada
# control que corta los ataques especiales del jefe en Alliance Battle (Silence, Paralyze
# y Burn en Extreme; Snare, Shock y Fracture en Legend). Se guarda aparte: tomarla como
# skill creaba un slot "cancels" sin nombre ni etapas.
NO_SKILLS = {'cancels'}
# La fuente pone recarga 1 (o 0) a las skills que no se recargan por tiempo sino con
# una barra: la Definitiva de Tier-3 (barra de ult) y la Striker Skill (barra de
# striker). La Definitiva de los Trascendidos sí trae su recarga real (40 a 60 s). Se
# guardan sin recarga en vez de mostrar "CD 1s".
CON_BARRA = {'Active Ult', 'Striker Skill'}

def limpio(txt):
    return re.sub(r'\s{2,}', ' ', BOLD.sub('', txt or '')).strip()

class Tabla:
    """Diccionario inglés->español convertido en lista indexada, con las dos versiones."""
    def __init__(self, traduccion, por_patron=False):
        self.tr, self.por_patron = traduccion, por_patron
        self.idx, self.filas, self.faltan = {}, [], set()
    def id(self, valor):
        if not valor: return None
        clave = traducir.patron(valor) if self.por_patron else valor
        if clave in self.idx: return self.idx[clave]
        es = self.tr(clave)
        if es is None: self.faltan.add(clave)
        elif self.por_patron and es.count('#') != clave.count('#'):
            # La app reinyecta los números en orden: un '#' de más o de menos mostraría
            # una cifra equivocada. Es un error de la tabla y corta el build.
            raise SystemExit(f'traducción con otra cantidad de "#" que el original\n  en: {clave!r}\n  es: {es!r}')
        fila = {'en': clave, 'es': es}
        if self.por_patron:
            m = DMG_HEAD.match(clave)
            if m:
                # posición del % y del daño extra dentro de los números de la línea
                fila['pi'] = 0
                if DMG_FLAT.search(clave): fila['fi'] = 1
                fila['src'] = m.group('src')
                fila['elem'] = m.group('elem').strip()
        self.idx[clave] = len(self.filas)
        self.filas.append(fila)
        return self.idx[clave]

def main():
    T = {'desc': Tabla(traducir.EFECTOS.get, por_patron=True),
         'ab':   Tabla(traducir.traducir_etiqueta),
         'elem': Tabla(traducir.traducir_elemento),
         'tgt':  Tabla(traducir.traducir_objetivo),
         'act':  Tabla(lambda p: traducir.ACTIVACIONES.get(p), por_patron=True),
         'name': Tabla(traducir.traducir_skill)}
    salida, buffs, cancels = {}, {}, {}
    desconocidas = {}
    n_sk = n_st = n_fx = n_barra = 0
    grupos, con_marcador, avisos = marcadores.resolver()
    juego = {(c['p'], c['slot']): c for c in json.load(open(JUEGO, encoding='utf-8'))['correcciones']}
    usadas_juego = set()
    nombres_pj = {r['character'] for r in json.load(open('work/characters.json', encoding='utf-8'))}
    objetivos_juego, pj_objetivo = {}, set()
    for o in json.load(open(OBJETIVOS_JUEGO, encoding='utf-8'))['objetivos']:
        for x in o['efectos']:
            if x not in ('All Allies', 'Self') and x not in OBJETIVO_GRUPO:
                if x not in nombres_pj:
                    raise SystemExit(f"objetivos_juego.json: «{x}» no es un objetivo de la API ni un personaje del roster")
                pj_objetivo.add(x)
        for p_ in o['retratos']:
            objetivos_juego[(p_, o['objetivo'])] = o
    usados_obj = set()

    def partir(p, st):
        """Las etapas de una etapa con un objetivo «Target ID: N» que objetivos_juego.json resuelve: una por objetivo,
        con los efectos que van a él, en orden; o [st]."""
        o = objetivos_juego.get((p, st.get('target')))
        if o is None:
            return [st]
        if len(o['efectos']) != len(st.get('abils', [])):
            raise SystemExit(f"objetivos_juego.json: {p} «{st.get('target')}» da {len(o['efectos'])} objetivos y la etapa "
                             f"tiene {len(st.get('abils', []))} efectos")
        usados_obj.add((p, st.get('target')))
        out = []
        for a, tg in zip(st['abils'], o['efectos']):
            if out and out[-1]['target'] == tg:
                out[-1]['abils'].append(a)
            else:
                out.append(dict(st, target=tg, abils=[a]))
        return out
    n_sin_tiempo, time_sin_duracion = [0], set()
    # Los ids de habilidad de la API con su etiqueta, para nombrar los que el texto publica como número (codigos.py).
    etiquetas = {}
    for fn in sorted(glob.glob('work/skills_api/*.json')):
        for s_ in (json.load(open(fn, encoding='utf-8')).get('skills') or {}).values():
            for st in (s_.get('stages') or []) if isinstance(s_, dict) else []:
                for a in st.get('abils') or []:
                    if a.get('abilityId') is not None:
                        etiquetas.setdefault(a['abilityId'], set()).add(a['ability'])
    etiqueta_de = {}
    for i, labs in etiquetas.items():
        if len(labs) == 1:
            en = next(iter(labs))
            es = traducir.traducir_etiqueta(en)
            if es is not None:
                etiqueta_de[i] = (en.strip().rstrip('.'), es.strip().rstrip('.'))
    codigos_a_mano = codigos.a_mano()

    def efecto(a):
        d = limpio(a.get('description'))
        if '$TIME' in d and a.get('duration') is None:
            if d in SIN_TIEMPO:
                d = SIN_TIEMPO[d]
                n_sin_tiempo[0] += 1
            else:
                time_sin_duracion.add(d)
        f = {'a': T['ab'].id(a.get('ability')), 'p': T['desc'].id(d)}
        v = [float(x) if '.' in x else int(x) for x in NUM.findall(d)]
        if v: f['v'] = v
        if a.get('duration') is not None: f['d'] = a['duration']
        if a.get('tick') is not None: f['t'] = a['tick']
        if a.get('persistent'): f['m'] = 1
        if a.get('team_buff'): f['b'] = 1
        if a.get('id') in grupos: f['g'], f['gs'] = grupos[a['id']]
        cn = codigos.nombres(traducir.patron(d), v, etiqueta_de, codigos_a_mano) if v else None
        if cn: f['cn'] = cn
        return f

    def etapa(st):
        e = {'fx': [efecto(a) for a in st.get('abils', [])]}
        if st.get('element'): e['el'] = T['elem'].id(st['element'])
        if st.get('target'): e['tg'] = T['tgt'].id(st['target'])
        if st.get('activation'):
            act = limpio(st['activation'])
            e['ac'] = T['act'].id(act)
            av = [float(x) if '.' in x else int(x) for x in NUM.findall(act)]
            if av: e['av'] = av
        return e

    for fn in sorted(glob.glob('work/skills_api/*.json')):
        d = json.load(open(fn, encoding='utf-8'))
        p = d.get('portrait') or os.path.basename(fn)[:-5]
        sk = d.get('skills') or {}
        # Una clave que no es skill conocida ni dato conocido corta el build: tomarla
        # como skill inventaría un slot, y descartarla en silencio perdería un dato.
        for tipo in sk:
            if tipo not in ORDEN and tipo not in NO_SKILLS:
                desconocidas.setdefault(tipo, []).append(p)
        if sk.get('cancels'):
            cancels[p] = sk['cancels']
        lista = []
        for tipo in [t for t in ORDEN if t in sk]:
            s = sk[tipo]
            c = juego.get((p, tipo))
            if c is not None:
                usadas_juego.add((p, tipo))
                api = [[(a.get('ability'), a.get('description'), a.get('duration')) for a in st.get('abils', [])]
                       + [st.get('target'), st.get('activation')] for st in s.get('stages', [])]
                nueva = [[(a['ability'], a['description'], a.get('duration')) for a in st['abils']]
                         + [st.get('target'), st.get('activation')] for st in c['stages']]
                if api == nueva and s.get('cooldown') == c['cooldown']:
                    print(f'AVISO: skills_juego.json: {p} {tipo}: la API ya publica lo mismo, sobra')
                else:
                    print(f'AVISO: skill {p} {tipo} ({s.get("name")}): la API publica otra cosa; se usa lo del juego '
                          f'({", ".join(c["fuente"])})')
                s = dict(s, cooldown=c['cooldown'], stages=c['stages'])
            cd = s.get('cooldown')
            if tipo in CON_BARRA and cd is not None and cd <= 1:
                cd = None
                n_barra += 1
            out = {'sl': tipo, 'n': T['name'].id(s.get('name')), 'cd': cd,
                   'st': [etapa(y) for x in s.get('stages', []) for y in partir(p, x)]}
            if c is not None: out['j'] = list(c['fuente'])
            # Una skill del contenido propio (fuentes/propio/, propio.py) lleva sus fuentes: la app la marca.
            if s.get('fuente'): out['pr'] = list(s['fuente'])
            if s.get('ult_charge') is not None: out['ult'] = s['ult_charge']
            if s.get('striker_charge') is not None: out['stk'] = s['striker_charge']
            lista.append(out)
            n_sk += 1; n_st += len(out['st'])
            n_fx += sum(len(x['fx']) for x in out['st'])
        salida[p] = lista
        if d.get('key_abilities'):
            buffs[p] = {k: v.get('skills', []) for k, v in d['key_abilities'].items()}

    sobran_obj = sorted(set(objetivos_juego) - usados_obj)
    if sobran_obj:
        print(f'AVISO: objetivos_juego.json: la API ya no tiene esos objetivos, sobran: {sobran_obj}')
    sin_skill = sorted(set(juego) - usadas_juego)
    if sin_skill:
        raise SystemExit(f'skills_juego.json: la API no tiene esas skills: {sin_skill}')
    if desconocidas:
        raise SystemExit('claves de skills desconocidas en la API: ' +
                         '; '.join(f'{k} (en {len(v)} retratos, p.ej. {v[0]})' for k, v in desconocidas.items()) +
                         ' — decidir en scripts/skills_api.py si es skill (ORDEN) o dato aparte (NO_SKILLS)')
    # Un objetivo que es un grupo de aliados (clase, bando, raza o habilidad) lleva la
    # restricción que lo define: la app muestra quiénes lo cumplen. Uno nuevo que no está
    # clasificado en dominio.py se avisa; la app lo muestra sin lista.
    sin_clasificar = []
    for fila in T['tgt'].filas:
        if fila['en'] in OBJETIVO_GRUPO:
            fila['r'] = list(OBJETIVO_GRUPO[fila['en']])
        elif fila['en'] in pj_objetivo:
            fila['r'] = ['Character', fila['en']]
        elif fila['en'] not in OBJETIVO_SIN_GRUPO and not OBJETIVO_SIN_NOMBRE.match(fila['en']):
            sin_clasificar.append(fila['en'])
    if sin_clasificar:
        print('AVISO: objetivos sin clasificar como grupo o no en scripts/dominio.py (la app no lista '
              f'quiénes los cumplen): {sin_clasificar}')
    sin_leer = [f['en'] for f in T['desc'].filas if DMG_PARECE.search(f['en']) and 'src' not in f]
    if sin_leer:
        raise SystemExit('textos de daño que DMG_HEAD (scripts/skills_api.py) no lee; cambió la forma en que los escribe '
                         'la API:\n  ' + '\n  '.join(sin_leer))
    tablas = {k: t.filas for k, t in T.items()}
    json.dump({'skills': salida, 'buffs': buffs, 'cancels': cancels, 'tablas': tablas},
              open('work/skills_parsed.json', 'w'), ensure_ascii=False)
    for k, t in T.items():
        json.dump(sorted(t.faltan), open(f'work/sin_traducir_{k}.json', 'w'), ensure_ascii=False, indent=1)
    # Lo que sigue sin resolver va a docs/AUDITORIA.md (auditar.py), para cargarlo a mano,
    # con lo que cada fuente resolvió y los avisos de las tres.
    pend = [e for e in con_marcador if e['id'] not in grupos]
    n = {gs: sum(1 for x in grupos.values() if x[1] == gs) for gs in 'mlw'}
    n_ids = len({e['id'] for e in con_marcador})
    json.dump({'pendientes': pend, 'manual': n['m'], 'soportes': n['l'], 'wiki': n['w'], 'ids': n_ids, **avisos},
              open('work/marcadores.json', 'w', encoding='utf-8'), ensure_ascii=False)
    print(f"marcadores ($HEROSUBTYPE1/$HEROCLASS1): {n_ids} efectos | a mano {n['m']} | de Leads & Supports {n['l']} | "
          f"de la wiki {n['w']} | sin resolver {len({e['id'] for e in pend})}"
          + ''.join(f' | AVISO {k}: {v}' for k, v in avisos.items() if v))
    tam = os.path.getsize('work/skills_parsed.json') / 1024 / 1024
    print(f'portraits: {len(salida)} | skills: {n_sk} | etapas: {n_st} | efectos: {n_fx} | {tam:.1f} MB'
          f' | con cancels: {len(cancels)} | de barra, sin recarga: {n_barra}')
    print('tablas: ' + ' | '.join(f'{k} {len(t.filas)}' for k, t in T.items())
          + f" | objetivos de grupo {sum('r' in f for f in T['tgt'].filas)}")
    print(f'«Give Power» sin tiempo publicado, sin tiempo: {n_sin_tiempo[0]} efectos'
          + ''.join(f' | AVISO $TIME sin duración: «{x}»' for x in sorted(time_sin_duracion)))
    faltan = {k: len(t.faltan) for k, t in T.items() if t.faltan}
    print('sin traducir:', faltan or 'nada')

if __name__ == '__main__':
    main()
