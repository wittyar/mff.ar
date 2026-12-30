#!/usr/bin/env python3
"""Contenido propio sobre lo bajado de thanosvibs (Ezequiel, 13 de octubre de 2026: «me gustaría poder empezar a generar
mi propio contenido y luego apoyarme en thanosvibs como confirmación»).

fuentes/propio/ trae, de las fuentes del juego (las notas de los foros oficiales en inglés y en coreano), lo que thanosvibs
todavía no publica o publica distinto, en sus mismas formas:
  personajes.json   filas de /api/characters (nuevas o en lugar de las de thanosvibs), cambios de campos sobre las de
                    thanosvibs, entradas de /api/uniforms y de /api/updates (un parche de mitad de mes, con «dentro»:
                    la versión mayor en la que va, como lo escribe thanosvibs).
  skills/<p>.json   las skills de un retrato como /api/skills: las de otro retrato (desde, el de thanosvibs) con los slots
                    que el juego cambia o agrega encima (slots).
  artefactos.json   filas de /api/artifacts.      ctps.json   filas de /api/ctps.
  cromos.json       filas de /api/cards (los cromos de cómic, por nombre), con lo que da cada opción según la nota
                    (valores), que thanosvibs no publica; y las colecciones, que lee cromos.py.
  retratos/<p>.png  el retrato, de la ficha de la nota, solo mientras thanosvibs no publica el suyo: el de thanosvibs
                    tiene el fondo transparente de los demás, el de la ficha es blanco (Ezequiel, 16 de octubre de 2026).
  colecciones_uniformes.json  las colecciones de uniformes de las notas, transcriptas: la app todavía no tiene dónde
                    mostrarlas y este script no las lee.

El id numérico de un personaje es la clave de thanosvibs (sus tier lists lo nombran por él), no contenido: cuando
thanosvibs publica la fila, va su id; el de fuentes/propio/ vale solo mientras no la publica.
Lo propio manda: este script lo pone en work/ antes del build (build.py lo corre primero), guardando en cada dato que
reemplaza el de thanosvibs (_propio.tv, o null si thanosvibs no lo tenía), y al empezar deshace lo de la vez anterior: se
puede correr las veces que haga falta sobre la misma bajada. Cuando thanosvibs publica lo mismo, compara: lo que coincide
queda confirmado y lo que difiere va a work/propio.json, que auditar.py pone en docs/AUDITORIA.md (sección 13), junto con
los campos que las fuentes no dicen (sin_confirmar); la salida del build lo resume en una línea (el total, por tipo y lo
nuevo o cambiado desde la corrida anterior, que se lee del work/propio.json de esa corrida). Las fuentes de cada dato
tienen que estar en contenido/guia.json.
Lo que thanosvibs publica y Ezequiel decidió que mande se saca de fuentes/propio/ (no hay una regla para eso acá). Una
diferencia en la que decidió que mande lo propio se declara donde está el dato, en «esperado» (la fila, la versión, o
en skills/<p>.json por slot): {"motivo": por qué manda lo propio, "thanosvibs": lo que thanosvibs publicaba al decidirlo,
campo por campo de lo que se compara}. Si thanosvibs publica eso mismo, va a «decidido» (aparte en la auditoría y fuera
del aviso); si publica otra cosa, vuelve a «difiere», como diferencia nueva.
Dos casos aparte: una fila propia de un adelanto de thanosvibs (una fila sin nombre, «???», que fetch_all.py deja fuera de
work/characters.json y anota en work/adelantos.json) va con _propio.adelanto: thanosvibs la publica, con su retrato, pero
se compara recién cuando tenga nombre y entre a work/. Y una versión que thanosvibs ya tiene queda con su nombre y con la
fecha propia, la de la nota (Ezequiel, 11 de diciembre de 2026); lo propio la agrega si no está.
Solo biblioteca estándar."""
import collections, copy, glob, json, os, re, shutil

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
PROPIO = os.path.join(RAIZ, 'fuentes', 'propio')
W = os.path.join(RAIZ, 'work')
IMAGENES = os.path.join(RAIZ, 'images', 'propio')
GUIA = os.path.join(RAIZ, 'scripts', 'contenido', 'guia.json')
MARCA = '_propio'
# Lo que el contenido propio agrega a una fila y que thanosvibs no tiene: sin_confirmar, notas y esperado no entran en la
# fila; la fuente sí (la app dice de dónde sale lo propio), pero no se compara.
META = ('sin_confirmar', 'notas', 'esperado')


def cargar(ruta):
    with open(ruta, encoding='utf-8') as f:
        return json.load(f)


def escribir(ruta, x):
    with open(ruta, 'w', encoding='utf-8') as f:
        json.dump(x, f, ensure_ascii=False)


def sin_meta(x):
    return {k: v for k, v in x.items() if k not in META}


# -- deshacer lo de la vez anterior -----------------------------------------------------------------------------------
def restaurar_lista(ruta):
    """Una lista de work/ sin lo propio: cada fila marcada vuelve a la de thanosvibs, o sale si thanosvibs no la tenía."""
    out = []
    for x in cargar(ruta):
        if isinstance(x, dict) and MARCA in x:
            if x[MARCA]['tv'] is not None:
                out.append(x[MARCA]['tv'])
        else:
            out.append(x)
    escribir(ruta, out)


def restaurar_dict(ruta):
    d = cargar(ruta)
    for k in [k for k, v in d.items() if isinstance(v, dict) and MARCA in v]:
        if d[k][MARCA]['tv'] is None:
            del d[k]
        else:
            d[k] = d[k][MARCA]['tv']
    escribir(ruta, d)


def restaurar_updates(ruta):
    out = []
    for v in cargar(ruta):
        if MARCA in v:
            continue
        for k in ('characters', 'uniforms', 't3s', 't4s', 'potes'):
            if v.get(k):
                v[k] = [x[MARCA]['tv'] if MARCA in x else x for x in v[k] if MARCA not in x or x[MARCA]['tv'] is not None]
        out.append(v)
    escribir(ruta, out)


def restaurar_skills():
    for f in glob.glob(os.path.join(W, 'skills_api', '*.json')):
        d = cargar(f)
        if MARCA in d:
            if d[MARCA]['tv'] is None:
                os.remove(f)
            else:
                escribir(f, d[MARCA]['tv'])


def restaurar():
    restaurar_lista(os.path.join(W, 'characters.json'))
    restaurar_lista(os.path.join(W, 'artifacts.json'))
    restaurar_lista(os.path.join(W, 'ctps.json'))
    restaurar_lista(os.path.join(W, 'cards.json'))
    restaurar_dict(os.path.join(W, 'uniforms.json'))
    restaurar_updates(os.path.join(W, 'updates.json'))
    restaurar_skills()


# -- comparar con thanosvibs ------------------------------------------------------------------------------------------
def sin_marcas(s):
    return re.sub(r'\s+', ' ', re.sub(r'</?b>|\^', '', s or '')).strip()


def huella_skill(sk):
    """Lo que se compara de una skill: nombre, recarga y cada efecto (etiqueta, texto y duración), sin orden ni golpes
    repetidos (thanosvibs repite la etapa de daño por golpe; la ficha de la nota no dice cuántos golpes da)."""
    fx = sorted({(a.get('abilityId'), sin_marcas(a.get('description')), a.get('duration'))
                 for st in sk.get('stages', []) for a in st.get('abils', [])}, key=str)
    return {'name': sk.get('name'), 'cooldown': sk.get('cooldown'), 'fx': fx}


def distintos_campos(propio, tv, campos=None):
    return [k for k in (campos or sorted(set(propio) | set(tv))) if k != 'fuente' and propio.get(k) != tv.get(k)]


def diferencias(propio, tv, campos=None):
    return [f'{k}: propio {propio.get(k)!r}, thanosvibs {tv.get(k)!r}' for k in distintos_campos(propio, tv, campos)]


def como_json(x):
    """x como queda escrito en un JSON (las tuplas de huella_skill, listas), para compararlo con lo declarado."""
    return json.loads(json.dumps(x))


def validar_esperado(e, donde):
    if not (isinstance(e, dict) and set(e) == {'motivo', 'thanosvibs'} and isinstance(e['motivo'], str) and e['motivo']
            and isinstance(e['thanosvibs'], dict) and e['thanosvibs']):
        raise SystemExit(f'fuentes/propio: {donde}: «esperado» tiene que ser {{"motivo": texto, "thanosvibs": {{campo: '
                         f'valor}}}}')


# -- aplicar ----------------------------------------------------------------------------------------------------------
def main():
    restaurar()
    guia = cargar(GUIA)['fuentes']
    P = cargar(os.path.join(PROPIO, 'personajes.json'))
    A = cargar(os.path.join(PROPIO, 'artefactos.json'))
    T = cargar(os.path.join(PROPIO, 'ctps.json'))
    C = cargar(os.path.join(PROPIO, 'cromos.json'))
    S = {os.path.basename(f)[:-5]: cargar(f) for f in sorted(glob.glob(os.path.join(PROPIO, 'skills', '*.json')))}
    informe = {'aplicado': [], 'confirmado': [], 'difiere': [], 'decidido': [], 'sin_confirmar': []}
    # Lo que difería en la corrida anterior (su work/propio.json), para decir qué es nuevo.
    previo = os.path.join(W, 'propio.json')
    antes = set(cargar(previo)['difiere']) if os.path.exists(previo) else None
    distintos = []   # (tipo, nombre) de cada diferencia, en el orden de informe['difiere']

    def comparar(tipo, nombre, propio, tv, campos=None, esperado=None, nota=''):
        """Lo que coincide queda confirmado. Lo que difiere es decidido si coincide con lo declarado en esperado (cada campo
        que difiere, con lo que thanosvibs publica hoy); si no, va al informe con su tipo (el resumen del build)."""
        ks = distintos_campos(propio, tv, campos)
        d = '; '.join(diferencias(propio, tv, ks))
        if esperado is not None:
            validar_esperado(esperado, nombre)
        if not ks:
            informe['confirmado'].append(nombre + (' (lo declarado en «esperado» ya no difiere: se puede sacar)'
                                                   if esperado else ''))
        elif esperado and set(esperado['thanosvibs']) == set(ks) and all(
                esperado['thanosvibs'][k] == como_json(tv.get(k)) for k in ks):
            informe['decidido'].append(f'{nombre}{nota}: {d}. Manda lo propio: {esperado["motivo"]}')
        else:
            cambio = (' (tiene una diferencia declarada en «esperado», pero thanosvibs publica otra cosa que la que se '
                      'aceptó)') if esperado else ''
            informe['difiere'].append(f'{nombre}{nota}{cambio}: {d}')
            distintos.append((tipo, nombre))
    adelantos = {r['portrait'] for r in cargar(os.path.join(W, 'adelantos.json'))}
    def sin_tv(p, que, lo='lo'):
        return (f'{que} {p} (thanosvibs {lo} publica en un adelanto sin nombre: se compara cuando lo tenga)' if p in adelantos
                else f'{que} {p} (thanosvibs no {lo} publica)')

    # Las fuentes de todo, en la guía.
    def fuentes(x, donde):
        if not x.get('fuente'):
            raise SystemExit(f'fuentes/propio: {donde} sin fuente')
        malas = [k for k in x['fuente'] if k not in guia]
        if malas:
            raise SystemExit(f'fuentes/propio: {donde}: fuente sin definir en contenido/guia.json: {malas}')
        for c in x.get('sin_confirmar', []):
            informe['sin_confirmar'].append(f'{donde}: {c}')

    # Personajes y uniformes.
    ruta = os.path.join(W, 'characters.json')
    filas = cargar(ruta)
    por_p = {r['portrait']: i for i, r in enumerate(filas)}
    for r in P['filas']:
        p = r['portrait']
        fuentes(r, f'personaje {p}')
        nueva = sin_meta(r)
        if p in por_p:
            tv = filas[por_p[p]]
            # El id numérico es la clave con la que thanosvibs nombra a cada personaje (sus tier lists lo cruzan por él),
            # no un dato del juego: si thanosvibs publica la fila, va el suyo. El propio vale solo mientras no la publica
            # (y entonces ninguna lista de thanosvibs lo puede nombrar). Con el 9001 propio de Agatha contra el 294 de
            # thanosvibs, sus tier lists no la cruzaban (y lo mismo Vulcan, Lilandra y Deathbird).
            nueva['id'] = tv['id']
            comparar('personajes', f'personaje {p}', nueva, tv, esperado=r.get('esperado'))
            filas[por_p[p]] = {**nueva, MARCA: {'tv': tv}}
        else:
            filas.append({**nueva, MARCA: {'tv': None, 'adelanto': p in adelantos}})
            informe['aplicado'].append(sin_tv(p, 'personaje'))
    for c in P['cambios']:
        p = c['portrait']
        fuentes(c, f'cambio en {p}')
        if p not in por_p:
            raise SystemExit(f'fuentes/propio/personajes.json: cambio en {p}, que thanosvibs no publica')
        tv = filas[por_p[p]]
        if MARCA in tv:
            raise SystemExit(f'fuentes/propio/personajes.json: {p} tiene una fila propia y un cambio')
        d = {k: v for k, v in c['campos'].items() if tv.get(k) != v}
        if d:
            filas[por_p[p]] = {**tv, **c['campos'], MARCA: {'tv': tv}}
            informe['aplicado'].append(f'cambio en {p}: ' + ', '.join(f'{k} {tv.get(k)!r} → {v!r}' for k, v in d.items()))
        else:
            informe['confirmado'].append(f'cambio en {p}: thanosvibs ya publica {c["campos"]}')
    escribir(ruta, filas)

    ruta = os.path.join(W, 'uniforms.json')
    uni = cargar(ruta)
    for p, u in P['uniformes'].items():
        fuentes(u, f'uniforme {p}')
        nuevo = sin_meta(u)
        uni[p] = {**(uni.get(p) or {}), **nuevo, MARCA: {'tv': uni.get(p)}}
    escribir(ruta, uni)

    ruta = os.path.join(W, 'updates.json')
    ups = cargar(ruta)
    for v in P['versiones']:
        fuentes(v, f'versión {v["version"]}')
        # Un parche de mitad de mes (12.3.5) va dentro de su versión mayor (dentro: 12.3), como lo escribe thanosvibs:
        # un pote más y lo que trae con added_in de la versión del parche.
        mayor = v.get('dentro')
        e = next((x for x in ups if x['version'] == (mayor or v['version'])), None)
        i = next((i for i, x in enumerate(e['potes']) if x['version'] == v['version']), None) if e else None
        if i is not None:
            # thanosvibs ya la tiene: el nombre queda el suyo y la fecha es la propia, la de la nota (thanosvibs fecha
            # cada versión unos días antes o después).
            pote = e['potes'][i]
            comparar('versiones', f'versión {v["version"]}', {'name': v['subtitle'], 'date': v['fecha']},
                     {'name': pote['name'], 'date': pote['date']}, esperado=v.get('esperado'),
                     nota=' (la app usa la fecha propia y el nombre de thanosvibs)')
            if pote['date'] != v['fecha']:
                e['potes'][i] = {**pote, 'date': v['fecha'], MARCA: {'tv': pote}}
        if mayor:
            if e is None:
                raise SystemExit(f'fuentes/propio/personajes.json: la versión {v["version"]} va dentro de {mayor}, que no está')
            if i is None:
                e['potes'].append({'version': v['version'], 'name': v['subtitle'], 'date': v['fecha'], 'icon': '',
                                   'main': 'False', MARCA: {'tv': None}})
        elif e is None:
            e = {'version': v['version'], 'subtitle': v['subtitle'], 'img_format': 'jpg', 'themes': [],
                 'potes': [{'version': v['version'], 'name': v['subtitle'], 'date': v['fecha'], 'icon': '', 'main': 'True'}],
                 'characters': [], 'uniforms': [], 't3s': [], 'tps': [], 't4s': [], 'banners': [], MARCA: {'tv': None}}
            ups.insert(0, e)
        for k in ('characters', 'uniforms', 't3s', 't4s'):
            ya = {x['portrait'] for x in e.get(k) or []}
            e.setdefault(k, []).extend({'portrait': p, 'added_in': v['version'], MARCA: {'tv': None}}
                                       for p in v[k] if p not in ya)
    escribir(ruta, ups)

    # Skills: todas desde lo de thanosvibs ya restaurado, antes de escribir ninguna.
    def tv_skills(p):
        f = os.path.join(W, 'skills_api', p + '.json')
        return cargar(f) if os.path.exists(f) else None
    salida = {}
    for p, s in S.items():
        fuentes(s, f'skills de {p}')
        base = tv_skills(s['desde']) if s['desde'] else None
        if s['desde'] and base is None:
            raise SystemExit(f'fuentes/propio/skills/{p}.json: thanosvibs no publica las skills de {s["desde"]}')
        skills = copy.deepcopy(base['skills']) if base else {}
        tv = tv_skills(p)
        # Los «cancels» (qué skills cortan a los jefes de Alliance Battle) son del retrato, no de las skills de las que
        # sale (desde): van los que thanosvibs publica para este retrato; si no lo publica, no hay y se dice.
        skills.pop('cancels', None)
        if tv and tv['skills'].get('cancels'):
            skills['cancels'] = copy.deepcopy(tv['skills']['cancels'])
        elif tv is None:
            informe['sin_confirmar'].append(f'cancels de {p}: thanosvibs no publica el retrato; Alliance Battle no '
                                            f'sabe qué skills suyas cortan al jefe')
        for sl, sk in s['slots'].items():
            if sk['type'] != sl:
                raise SystemExit(f'fuentes/propio/skills/{p}.json: el slot {sl} trae una skill de tipo {sk["type"]}')
            skills[sl] = {**sk, 'fuente': s['fuente']}
        esperado = s.get('esperado', {})
        sobran = [sl for sl in esperado if sl not in s['slots']]
        if sobran:
            raise SystemExit(f'fuentes/propio/skills/{p}.json: «esperado» de slots que no trae: {sobran}')
        if tv is None:
            informe['aplicado'].append(sin_tv(p, 'skills de', 'las'))
        else:
            # Slot por slot, también cuando las demás salen de otro retrato (desde).
            for sl, sk in s['slots'].items():
                if sl in tv['skills']:
                    comparar('skills', f'{sl} de {p}', huella_skill(sk), huella_skill(tv['skills'][sl]),
                             esperado=esperado.get(sl))
                else:
                    informe['aplicado'].append(f'{sl} de {p} (thanosvibs no lo publica)')
        for n in s.get('notas', []):
            informe['sin_confirmar'].append(f'skills de {p}: {n}')
        salida[p] = {'portrait': p, 'skills': skills, MARCA: {'tv': tv}}
    for p, d in salida.items():
        escribir(os.path.join(W, 'skills_api', p + '.json'), d)

    # Artefactos, C.T.P.s y cromos. No se compara lo que thanosvibs pone por su cuenta (id, puntajes, de dónde se
    # consigue) ni lo que la fuente propia da y thanosvibs no publica (los valores de los cromos y su nota). La imagen de un
    # cromo sí: cuando thanosvibs lo publique, la auditoría dice que el propio no la tiene.
    for archivo, clave, lista, campo, tipo, sin_comparar in (
            ('artifacts.json', 'portrait', A['artefactos'], 'artefacto', 'artefactos', ('id', 'pve_score', 'pvp_score', 'acquisition')),
            ('ctps.json', 'name', T['ctps'], 'C.T.P.', 'C.T.P.', ('id', 'pve_score', 'pvp_score', 'acquisition')),
            ('cards.json', 'name', C['cromos'], 'cromo', 'cromos', ('id', 'valores', 'nota'))):
        ruta = os.path.join(W, archivo)
        filas = cargar(ruta)
        por = {r[clave]: i for i, r in enumerate(filas)}
        for r in lista:
            fuentes(r, f'{campo} {r[clave]}')
            nueva = sin_meta(r)
            if r[clave] in por:
                tv = filas[por[r[clave]]]
                comparar(tipo, f'{campo} {r[clave]}', nueva, tv, [k for k in nueva if k not in sin_comparar],
                         esperado=r.get('esperado'))
                filas[por[r[clave]]] = {**nueva, MARCA: {'tv': tv}}
            else:
                filas.append({**nueva, MARCA: {'tv': None}})
                informe['aplicado'].append(f'{campo} {r[clave]} (thanosvibs no lo publica)')
        escribir(ruta, filas)

    # Retratos: la app los baja de fuentes/propio/retratos/ (imagenes.origen); acá, para la app servida desde el repo.
    os.makedirs(IMAGENES, exist_ok=True)
    for f in glob.glob(os.path.join(PROPIO, 'retratos', '*.png')):
        shutil.copyfile(f, os.path.join(IMAGENES, os.path.basename(f)))

    escribir(os.path.join(W, 'propio.json'), informe)
    print(f"contenido propio: {len(informe['aplicado'])} sin thanosvibs, {len(informe['confirmado'])} confirmados, "
          f"{len(informe['difiere'])} distintos de thanosvibs sin decidir, {len(informe['decidido'])} distintos y "
          f"decididos, {len(informe['sin_confirmar'])} sin confirmar")
    # Una línea con el total y por tipo: el detalle está en la auditoría y en work/propio.json. Lo nuevo (o cambiado) desde
    # la corrida anterior, con su nombre.
    if distintos:
        por_tipo = collections.Counter(t for t, _ in distintos)
        if antes is None:
            nuevas = 'sin corrida anterior con la que comparar'
        else:
            n = [nombre for (_, nombre), x in zip(distintos, informe['difiere']) if x not in antes]
            nuevas = f'nuevas o cambiadas desde la corrida anterior: {len(n)}' + (f" ({', '.join(n)})" if n else '')
        print(f"AVISO: contenido propio distinto de thanosvibs, sin decidir: {len(distintos)} "
              f"({', '.join(f'{t} {k}' for t, k in por_tipo.items())}); el detalle, en docs/AUDITORIA.md (sección 13) y "
              f"work/propio.json; {nuevas}")


def retratos():
    """Los retratos propios (los nombres de fuentes/propio/retratos/), para personajes.py."""
    return {os.path.basename(f)[:-4] for f in glob.glob(os.path.join(PROPIO, 'retratos', '*.png'))}


if __name__ == '__main__':
    main()
