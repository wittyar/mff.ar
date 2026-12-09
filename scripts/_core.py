import collections, glob, json, os, re, unicodedata
d = json.load(open('work/characters.json'))
SK = json.load(open('work/skills_parsed.json'))       # skills por retrato + tablas de texto
UNI = json.load(open('work/uniforms.json'))           # costos y materiales por uniforme
# La versión del juego en que salió cada uniforme, de /api/updates (added_in, por retrato). /api/uniforms la trae en update,
# pero no a todos (el 5 de octubre de 2026 le faltaba a Red Skull — The Crimson Fall y a Sister Grimm — Princess Tsukimi,
# de la 12.2.5): la versión sale de acá, y si /api/uniforms trae otra, el build para.
VERSION_UNI = {u['portrait']: u['added_in'] for x in json.load(open('work/updates.json')) for u in x.get('uniforms') or []}
# Cada lista de thanosvibs define sus propias filas rotuladas ("Meta", "T4 / s",
# "strikers"...). No son rangos S-D: aplastarlas a S-D renombraba un striker top
# como "D". Se importan con sus filas tal cual y el orden de la fuente.
TL_FILES = sorted(glob.glob('work/tierlists/*.json'))
from dominio import TYPE, ALLIES, GENDER, SIDE, ORIGIN, INSTINCT, ABIL
import modelo
import catalogo
import propio
# Los retratos propios (fuentes/propio/retratos/) van con su imagen; los demás, con la de thanosvibs (imagenes.py). Un
# personaje o uniforme propio que thanosvibs todavía no publica (_propio.tv null) no tiene retrato allá: sin uno propio, va
# sin retrato (la app dice «SIN RETRATO»), no con una imagen que no existe. Uno que thanosvibs publica como adelanto sin
# nombre (_propio.adelanto, propio.py) sí: el retrato es el de esa fila.
_RETRATOS_PROPIOS = propio.retratos()
def retrato(r):
    p = r['portrait']
    if p in _RETRATOS_PROPIOS:
        return f'images/propio/{p}.png'
    m = r.get('_propio', {})
    return None if m.get('tv', True) is None and not m.get('adelanto') else f'images/{p}.png'
def slug(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii','ignore').decode()
    return re.sub(r'[^a-z0-9]+','-', s.lower()).strip('-')
def norm(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii','ignore').decode().lower()
    s = re.sub(r"marvel studios'?|marvel'?s|avengers:|\bthe\b", '', s)
    return re.sub(r'[^a-z0-9]+','', s)
def tier_of(row):
    if row['tier-4'] == 'True': return 'T4'
    if row['skill6'] != 'False': return 'T3'
    return 'T2'
# El modelo de cada retrato (modelo.py, docs/MODELO.md): su perfil de combate (con qué pega),
# lo que hace con sus skills según el catálogo de efectos y, de ahí, sus roles. Los roles no
# existen en el juego: dicen qué le aporta al equipo cada variante (cada uniforme tiene los
# suyos). Un retrato sin skills en la API (se avisa abajo) solo tiene Daño.
CAT = catalogo.cargar(catalogo.RUTA)
perfiles = {p: modelo.perfil(sks, SK['tablas']['desc']) for p, sks in SK['skills'].items()}
# Daño según la resistencia (res): de su Striker y del artefacto exclusivo del personaje, que
# thanosvibs publica por su retrato base.
_base_de = {r['portrait']: r['base_portrait'] for r in d}
_artefacto = {a['portrait']: a['text'] for a in json.load(open('work/artifacts.json'))}
for p, sks in SK['skills'].items():
    perfiles[p]['res'] = modelo.segun_resistencia(sks, SK['tablas']['ab'], perfiles[p]['ele'],
                                                  _artefacto.get(_base_de.get(p)))
analisis = {p: modelo.analisis(sks, SK['tablas'], CAT, perfiles[p]) for p, sks in SK['skills'].items()}
# El número de cada efecto en los textos de sus skills (la comparativa por efecto, #6; valores de catalogo.json).
valores, _mal, _avisos = modelo.valores(analisis, SK['skills'], SK['tablas'], CAT)
for _x in _avisos:
    print('AVISO: catálogo de efectos:', _x)
if _mal:
    raise SystemExit('scripts/contenido/catalogo.json (valores) no cierra con las skills:\n- ' + '\n- '.join(_mal))
def roles_de(p):
    return modelo.roles(analisis[p], SK['skills'][p], CAT) if p in analisis else modelo.roles({'fx': []}, [], CAT)
nuevas = sorted({a for r in d for a in r['ability']} - set(ABIL))
if nuevas:
    raise SystemExit(f'habilidades sin traducir en ABIL: {nuevas} — agregalas a scripts/_core.py')
byid = {}
for x in d: byid.setdefault(x['id'], []).append(x)
characters, images, uindex, seen = [], {}, {}, set()
SIN_VERSION_UNI = []   # uniformes cuya versión no trae /api/uniforms y sale solo de /api/updates
sin_skills = []
for numid, rows in sorted(byid.items(), key=lambda kv: int(kv[0])):
    # Una sola fila sin uniforme: la base. Otra (el adelanto blackbolt5 del 19 de noviembre de 2026, que fetch_all.py ya
    # deja fuera) no sería ni la base ni un uniforme y quedaría fuera del roster con sus skills en las tablas.
    bases = [r for r in rows if r['uniformed']=='False']
    if len(bases) != 1:
        raise SystemExit(f"/api/characters: el personaje {numid} tiene {len(bases)} filas sin uniforme, no una: "
                         f"{', '.join(r['portrait'] + ' (' + r['uniform'] + ')' for r in bases)}")
    base = bases[0]
    cid = slug(base['character'])
    if cid in seen: cid = f"{cid}-{numid}"
    seen.add(cid)
    ins = INSTINCT[base['instinct']]   # el de thanosvibs, con lo visto en el juego encima (propio.py)

    def anotar_sin_skills(portrait, quien):
        # Cada retrato tiene su propio set en la API. Si falta, se avisa: no hay
        # fuente alternativa desde que la wiki dejo de aportar skills.
        if portrait not in SK['skills']:
            sin_skills.append(quien)

    anotar_sin_skills(base['base_portrait'], base['character'])
    uniforms = []
    for i, r in enumerate([r for r in rows if r['uniformed']=='True']):
        uid = f"{cid}-{r.get('uniform_id') or 'u'+str(i)}"
        uname = r['uniform']
        if r['character'] != base['character']: uname = f"{uname} ({r['character']})"
        u = {'id': uid, 'name': uname, 'tier': tier_of(r), 'p': r['portrait'],
             'cost': r.get('uniform_cost',''), 'striker': r['striker_skill'],
             'wba': ABIL[r['world_boss_ability']], 'trans': r['skill6'] == 'Transcended',
             'new': r['new'] == 'True'}
        # Un uniforme del contenido propio (fuentes/propio/, propio.py) lleva sus fuentes: la app lo marca.
        if r.get('fuente'): u['pr'] = r['fuente']
        # El uniforme puede cambiar tipo, bando, raza, género o habilidades respecto de la
        # base (Ms. Marvel es inhumana, salvo con los uniformes del MCU, que es humana; Loki
        # con Lady Loki es femenino).
        if TYPE[r['type']] != TYPE[base['type']]: u['c'] = TYPE[r['type']]
        if SIDE[r['side']] != SIDE[base['side']]: u['f'] = SIDE[r['side']]
        if ALLIES[r['allies']] != ALLIES[base['allies']]: u['race'] = ALLIES[r['allies']]
        if GENDER[r['gender']] != GENDER[base['gender']]: u['gender'] = GENDER[r['gender']]
        if r['ability'] != base['ability']: u['ab'] = [ABIL[a] for a in r['ability']]
        if roles_de(r['portrait']) != roles_de(base['base_portrait']): u['r'] = roles_de(r['portrait'])
        # La versión del juego en que salió (up.update), de /api/updates; costos, materiales y XP de mejora, de /api/uniforms.
        if r['portrait'] not in VERSION_UNI:
            raise SystemExit(f"/api/updates no dice en qué versión salió el uniforme {r['portrait']} ({uid})")
        ver = VERSION_UNI[r['portrait']]
        up = UNI.get(r['portrait']) or {}
        if up.get('update') and up['update'] != ver:
            raise SystemExit(f"versión del uniforme {r['portrait']}: /api/uniforms dice {up['update']} y /api/updates, {ver}")
        if not up.get('update'):
            SIN_VERSION_UNI.append(f"{r['portrait']} ({ver})")
        up = dict(up, update=ver)
        u['up'] = {k: up[k] for k in ('uniform_xp','uniform_kits','gold','totals','update','flags') if up.get(k)}
        for mk in ('material1','material2'):
            if up.get(mk): u['up'][mk] = up[mk]
        # Opciones de uniforme: los retratos de los uniformes que habilitan sus opciones
        # Advanced, Rare, Heroic, Legendary y Mythic, en ese orden.
        if up.get('options'): u['op'] = up['options']
        anotar_sin_skills(r['portrait'], f"{base['character']} / {r['uniform']}")
        uniforms.append(u)
        if retrato(r):
            images['portrait-'+uid] = retrato(r)
        uindex[(numid, r.get('uniform_id'))] = (cid, uid)

    characters.append({
        'id': cid, 'name': base['character'], 'c': TYPE[base['type']], 'f': SIDE[base['side']],
        'r': roles_de(base['base_portrait']), 'ins': ins, 'race': ALLIES[base['allies']],
        'gender': GENDER[base['gender']], 't': tier_of(base),
        'abilities': [ABIL[a] for a in base['ability']], 'origin': ORIGIN[base['original']],
        'tuc': base.get('tuc', []), 'stats': base.get('stats', {}),
        'striker': base['striker_skill'], 'wba': ABIL[base['world_boss_ability']],
        'trans': base['skill6'] == 'Transcended', 'new': base['new'] == 'True',
        'p': base['base_portrait'], 'uniforms': uniforms, **({'pr': base['fuente']} if base.get('fuente') else {})})
    if retrato(base):
        images['portrait-'+cid] = retrato(base)
    uindex[(numid, None)] = (cid, None)
if sin_skills:
    print(f'AVISO: {len(sin_skills)} retratos sin skills en la API:', sin_skills[:5])
if SIN_VERSION_UNI:
    print(f'AVISO: {len(SIN_VERSION_UNI)} uniformes sin versión en /api/uniforms; va la de /api/updates:', ', '.join(SIN_VERSION_UNI))
tierlists, assign = [], {}
for fn in TL_FILES:
    tl = json.load(open(fn))
    v, slug, proj = tl['version'], tl['slug'], tl['project']
    # Las filas "Landing" son el area de descarte del editor de thanosvibs, no un nivel.
    rows = [{'id': t['id'], 'label': t['label'].strip()} for t in v.get('tiers', [])
            if not t['id'].startswith('tier-landing')]
    valid = {r['id'] for r in rows}
    orden_filas = {r['id']: i for i, r in enumerate(rows)}
    # Una entrada puede estar en varias filas a la vez: muchas listas son por categoría
    # ("PVE High Meta" y "PVE Support") y ponen al mismo personaje en las dos a
    # propósito. Cada entrada guarda sus filas en el orden de la lista.
    a, sin_cruzar = {}, []
    for cellkey, items in v['cellContents'].items():
        row = cellkey.split(':', 1)[1]
        if row not in valid: continue
        for it in items:
            pair = uindex.get((it['id'], it.get('uniform_id') if it['uniformed']=='True' else None))
            if not pair:
                sin_cruzar.append(f"{it.get('character')} / {it.get('uniform')}")
                continue
            cid, uid = pair
            key = f"{cid}::{uid}" if uid else f"{cid}::base"
            filas = a.setdefault(key, [])
            if row not in filas:   # la misma fila en dos columnas de la fuente es una sola ubicación
                filas.append(row)
    for filas in a.values():
        filas.sort(key=orden_filas.get)
    if sin_cruzar:
        # Una entrada que no cruza con el roster (un personaje o uniforme que thanosvibs ya
        # no publica en /api/characters) no se puede ubicar: se avisa en vez de perderla.
        print(f"AVISO {slug}: {len(sin_cruzar)} entradas sin personaje en el roster: {sin_cruzar[:5]}")
    tierlists.append({'id': slug, 'order': tl['order'], 'group': tl['group'],
                      'name': tl['name_es'], 'nameEn': tl['name_en'], 'source': tl['title'],
                      'author': v.get('author', ''), 'gameVersion': v.get('gameVersion', ''),
                      'published': (v.get('publishDate') or '')[:10],
                      # Textos del autor, en su idioma: igual que los rótulos de las filas,
                      # no se traducen.
                      'description': re.sub(r'\n{3,}', '\n\n', (v.get('description') or '').strip()),
                      'notes': re.sub(r'\n{3,}', '\n\n', (v.get('updateNotes') or '').strip()),
                      'tags': v.get('tags') or [],
                      'rating': proj.get('averageRating'), 'ratings': proj.get('totalRatings'),
                      'rows': rows})
    assign[slug] = a
    print(f"tier list {slug}: {len(rows)} filas, {len(a)} entradas en {sum(len(f) for f in a.values())} ubicaciones"
          f" ({len([i for c in v['cellContents'].values() for i in c])} celdas en la fuente)")
# íconos: el mapa valor-ES -> archivo es fijo; los archivos los baja fetch_all y son
# insumo del build. Si falta alguno el build corta: un data.js sin íconos sería una
# regresión silenciosa (la app simplemente dejaría de mostrarlos).
import os as _os
ICON_ES = {**{v: re.sub(r'[^a-z0-9]','',k.lower()) for k,v in ABIL.items()},
 'Combate':'combat','Detonación':'blast','Velocidad':'speed','Universal':'universal',
 'Humano':'human','Mutante':'mutant','Inhumano':'inhuman','Alienígena':'alien','Criatura':'creature','Otro':'other',
 'Masculino':'male','Femenino':'female','Neutro':'neutral','Superhéroe':'hero','Supervillano':'villain'}
faltan = sorted({s for s in ICON_ES.values() if not _os.path.exists(f'images/icons/{s}.png')})
if faltan:
    raise SystemExit(f'faltan {len(faltan)} iconos en images/icons/ {faltan} — corre scripts/fetch_all.py')
for val, s in ICON_ES.items():
    images['icon-'+val] = f'images/icons/{s}.png'
# Vocabulario de dominio para el botón de idioma de la app: el snapshot guarda los
# valores en español, así que se emite el inverso de los mismos mapas que se usaron
# para traducirlos. Un solo lugar de verdad: si acá se agrega un valor, la app lo tiene.
VOCAB_EN = {}
for _mapa in (TYPE, ALLIES, GENDER, SIDE, ORIGIN, INSTINCT, ABIL):
    for _en, _es in _mapa.items():
        VOCAB_EN[_es] = _en
VOCAB_EN.update({
 'Desconocido':'Unknown', 'Neutral':'Neutral',
 # los tiers se escriben igual en los dos idiomas, pero se listan para que el mapa
 # sea completo y la app no tenga que adivinar qué hacer con un valor ausente
 'T2':'T2', 'T3':'T3', 'T4':'T4',
 # roles (modelo.roles)
 'Daño':'Damage', 'Soporte':'Support', 'Control':'Control', 'Tanque':'Tank',
 # slots que arma parse_skills
 'Liderazgo':'Leadership', 'Pasiva':'Passive', 'Definitiva':'Ultimate',
 **{f'Activa {i}': f'Active {i}' for i in range(1, 12)},
 # tipos de daño
 'Físico':'Physical', 'Energía':'Energy', 'PG':'Mind', 'Ninguno':'None',
 # etiquetas de effects_to_tags
 'Aturdir':'Stun', 'Inmovilizar':'Bind', 'Miedo':'Fear', 'Silencio':'Silence',
 'Provocar':'Provoke', 'Ralentizar':'Slow', 'Sangrado':'Bleed', 'DoT':'DoT',
 'Curación':'Healing', 'Escudo':'Shield', 'Invencibilidad':'Invincibility',
 'Perfora Inmunidad':'Pierce Immunity', 'Ignora Evasión':'Ignore Dodge',
 'Perfora DEF':'Ignore Defense', 'Limpia Debuffs':'Cleanse', 'Buff Crítico':'Critical Buff',
 'Buff ATQ':'Attack Buff', 'Buff DEF':'Defense Buff', 'Buff VEL':'Speed Buff',
 'Buff Evasión':'Dodge Buff', 'Empuje':'Pushback', 'Derribo':'Knockdown',
 # claves de stats del API
 'recovery_rate':'Recovery Rate', 'fire_resist':'Fire Resist', 'cold_resist':'Cold Resist',
 'lightning_resist':'Lightning Resist', 'poison_resist':'Poison Resist', 'mind_resist':'Mind Resist',
})

# Dos listas de la comunidad con el mismo título ("Personal Tier List") se distinguen por
# su autor, que es lo único que las diferencia en el selector.
_titulos = collections.Counter(t['source'] for t in tierlists if t['group'] == 'comunidad')
for t in tierlists:
    if t['group'] == 'comunidad' and _titulos[t['source']] > 1:
        t['name'] = t['nameEn'] = f"{t['source']} ({t['author']})"
# Primero las cinco principales en su orden fijo; después las de la comunidad, de la
# publicada más recientemente a la más vieja.
tierlists.sort(key=lambda t: t['published'], reverse=True)
tierlists.sort(key=lambda t: t['order'])
json.dump({'characters':characters,'images':images,'assign':assign,'tierlists':tierlists,
           'vocab':VOCAB_EN,'skills':SK['skills'],'tablas':SK['tablas'],'buffs':SK['buffs'],
           'perfiles':perfiles,'analisis':analisis,'valores':valores},
          open('work/build2.json','w'), ensure_ascii=False)
print('chars:', len(characters), '| imágenes:', len(images),
      '| listas:', len(tierlists), '| ubicaciones:', sum(len(f) for a in assign.values() for f in a.values()),
      '| sets de skills:', len(SK['skills']))
