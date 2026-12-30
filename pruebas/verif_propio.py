"""Contenido propio (fuentes/propio/, scripts/propio.py; Ezequiel, 13 de octubre de 2026): lo que se carga de las notas del
juego antes de que thanosvibs lo publique. Agatha Harkness, Vulcan, Lilandra y Deathbird (personajes nuevos), los uniformes Wiccan — Young Avengers y
Morgan Le Fay — Classic, sus Tier-4 y el artefacto de Morgan cambiado; Dormammu y Clea (27 de octubre); Black Bolt — War of
Kings, Karnak — Deadly Hands y la Tier-4 de Karnak (8 de diciembre de 2026, adelantos sin nombre en thanosvibs); Doctor Doom,
Thor, M'Baku y Shang-Chi — Marvel Studios' Avengers: Doomsday y la Tier-4 de M'Baku (21 de diciembre de 2026, que thanosvibs no
publica: van sin retrato): en el roster,
en la ficha (retrato de thanosvibs, skills con su marca), en el histórico y en la comparativa por potenciador; y las tier
lists de thanosvibs los cruzan por su id (1.0.61). Desde la 1.0.62 (Ezequiel, 11 de diciembre de 2026), lo que thanosvibs ya
publica y se decidió que mande el suyo sale de thanosvibs: las filas de personaje, los artefactos, las activas y la
definitiva de Tier-3 (con sus golpes y cargas); lo propio que manda (strikers de Nv. 6, «Give Power» de la ficha, los efectos
de la ficha sobre las etapas de thanosvibs, la fecha de las versiones) está declarado en fuentes/propio/ y va como
diferencia decidida. Lo que se espera sale de fuentes/propio/ y de lo bajado de thanosvibs (work/ de la carpeta de los
datos), no de app.js."""
import datetime, glob, json, os, re, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from rutas import RAIZ, SALIDA  # noqa: E401
from harness import origen_local, carpeta_datos, levantar, Chequeo, datos_js, DATOS
from playwright.sync_api import sync_playwright

ok = Chequeo()
PROP = os.path.join(RAIZ, 'fuentes', 'propio')
FILAS = {r['portrait']: r for r in json.load(open(os.path.join(PROP, 'personajes.json'), encoding='utf-8'))['filas']}
SK = {os.path.basename(f)[:-5]: json.load(open(f, encoding='utf-8')) for f in glob.glob(os.path.join(PROP, 'skills', '*.json'))}
D = datos_js('MFF_SEED_CHARACTERS')
W = os.path.join(DATOS, 'work')
def skills_tv(p):
    """Las skills de thanosvibs de un retrato, de lo bajado (work/skills_api, sin lo propio)."""
    d = json.load(open(os.path.join(W, 'skills_api', p + '.json'), encoding='utf-8'))
    return (d['_propio']['tv'] if '_propio' in d else d)['skills']
por_nombre = {c['name']: c for c in D['MFF_SEED_CHARACTERS']}

srv, url = levantar(carpeta_datos(), origen_local())
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1300, 'height': 900}); errores = []
        pg.on('pageerror', lambda e: errores.append(str(e)))
        # Los retratos pedidos (images/<p>.png, images/propio/<p>.png) que dan error. (Los íconos de artefacto que thanosvibs
        # no publica van sin ícono desde la 1.0.61: los mira verif_humo, por la consola.)
        fallidas = []
        pg.on('response', lambda r: fallidas.append(f'{r.status} {r.url}') if r.status >= 400
              and re.search(r'/images/(propio/)?[^/]+\.png$', r.url) else None)
        pg.goto(url); pg.wait_for_selector('.ccard')

        # 1. Agatha en el roster, con el retrato de thanosvibs (fondo transparente; Ezequiel, 16 de octubre de 2026)
        ag = por_nombre.get('Agatha Harkness')
        ok('1 Agatha Harkness está en los datos', ag is not None and ag['p'] == 'agathaharkness')
        pg.fill('#q', 'Agatha'); pg.wait_for_timeout(300)
        carta = pg.locator(f'.ccard[data-cid="{ag["id"]}"][data-uid=""]')
        src = carta.locator('img').first.get_attribute('src') if carta.locator('img').count() else ''
        ok('1 en el roster, con el retrato de thanosvibs', carta.count() == 1 and (src or '').endswith('images/agathaharkness.png'), src)
        nat = pg.evaluate("(s) => new Promise(r => { const i = new Image(); i.onload = () => r(i.naturalWidth); i.onerror = () => r(0); i.src = s; })", src)
        ok('1 el retrato carga', nat == 256, nat)

        # 2. su ficha: la fila de thanosvibs (sin «propio» en la cabecera), 10 skills y marcadas solo las propias (liderazgo,
        # pasivas y striker), el artefacto de thanosvibs
        carta.click(); pg.wait_for_selector('.fcab')
        ok('2 la cabecera no dice «propio» (la fila es la de thanosvibs)', pg.locator('.fcab .propio').count() == 0)
        pg.click('[data-a="fichaTab"][data-v="skills"]'); pg.wait_for_timeout(200)
        n_sk = pg.locator('.skill:not(#sk-artefacto)').count(); n_pr = pg.locator('.skill:not(#sk-artefacto) .propio').count()
        ok(f'2 10 skills, marcadas las {len(SK["agathaharkness"]["slots"])} de la nota', n_sk == 10
           and n_pr == len(SK['agathaharkness']['slots']), (n_sk, n_pr))
        txt = pg.locator('.skill', has_text='Witch Duel').first.inner_text() if pg.locator('.skill', has_text='Witch Duel').count() else ''
        ok('2 la Activa 5 (de thanosvibs) con la resistencia mental −20%, hasta −80%', '20' in txt and '80' in txt, txt[:200])
        art = pg.locator('#sk-artefacto')
        ok('2 el artefacto, el de thanosvibs (sin marca «propio»)', art.count() == 1 and 'Vishanti' in art.inner_text()
           and art.locator('.propio').count() == 0, art.inner_text()[:300] if art.count() else '')
        pg.screenshot(path=f'{SALIDA}/propio_agatha_1300.png')

        # 3. Wiccan: el uniforme nuevo y la Tier-4 en todos sus retratos
        wi = por_nombre['Wiccan']
        ok('3 Wiccan es T4 y trae Young Avengers', wi['t'] == 'T4' and any(u['p'] == 'wiccan1' for u in wi['uniforms']))
        pg.click('[data-a="back"]'); pg.fill('#q', 'Wiccan'); pg.wait_for_timeout(300)
        pg.click(f'.ccard[data-cid="{wi["id"]}"][data-uid=""]'); pg.wait_for_selector('.fcab')
        uid = next(u['id'] for u in wi['uniforms'] if u['p'] == 'wiccan1')
        pg.select_option('select[data-a="uniformSel"]', uid); pg.wait_for_timeout(300)
        pg.click('[data-a="fichaTab"][data-v="skills"]'); pg.wait_for_timeout(200)
        nombres = pg.evaluate("[...document.querySelectorAll('.skill .nm')].map(x => x.textContent)")
        ok('3 Young Avengers: las skills de la nota y el striker de Tier-4', any('Staff Smash' in n for n in nombres)
           and any("Demiurge's Potential" in n for n in nombres), nombres)
        pg.select_option('select[data-a="uniformSel"]', 'base'); pg.wait_for_timeout(300)
        nombres = pg.evaluate("[...document.querySelectorAll('.skill .nm')].map(x => x.textContent)")
        ok('3 la base también trae el striker de Tier-4', any("Demiurge's Potential" in n for n in nombres), nombres)

        # 3b. el parche del 27 de octubre de 2026: Dormammu, su uniforme nuevo y su Tier-4 (lo mismo vale para Clea)
        do = por_nombre['Dormammu']
        ok('3b Dormammu es T4 y trae The Living Dark Planet', do['t'] == 'T4' and any(u['p'] == 'dormammu2' for u in do['uniforms']))
        pg.click('[data-a="back"]'); pg.fill('#q', 'Dormammu'); pg.wait_for_timeout(300)
        pg.click(f'.ccard[data-cid="{do["id"]}"][data-uid=""]'); pg.wait_for_selector('.fcab')
        uid = next(u['id'] for u in do['uniforms'] if u['p'] == 'dormammu2')
        pg.select_option('select[data-a="uniformSel"]', uid); pg.wait_for_timeout(300)
        pg.click('[data-a="fichaTab"][data-v="skills"]'); pg.wait_for_timeout(200)
        nombres = pg.evaluate("[...document.querySelectorAll('.skill .nm')].map(x => x.textContent)")
        ok('3b The Living Dark Planet: las skills de la nota y el striker de Tier-4', any('Dark Star Crush' in n for n in nombres)
           and any('Chaos and Fear' in n for n in nombres), nombres)
        pg.locator('.skill .nm', has_text='Mindless Meteor').first.click(); pg.wait_for_selector('#skpop')
        pop = pg.locator('#skpop').inner_text()
        ok('3b el daño dice el elemento y de qué ataque sale, como el juego (Daño de fuego: 90% del ataque de energía)',
           'Daño de fuego: 90% del ataque de energía' in pop, [l for l in pop.split('\n') if 'año' in l][:4])
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        cl = por_nombre['Clea']
        ok('3b Clea es T4 y trae Death of Doctor Strange', cl['t'] == 'T4' and any(u['p'] == 'clea1' for u in cl['uniforms']))

        # 3c. la actualización del 17 de noviembre de 2026 (War of Kings): Vulcan, Lilandra y Deathbird, personajes nuevos con su
        # Tier-3, su Tier-4 y su artefacto; con el retrato de thanosvibs, que lo publica desde el 19 de noviembre de 2026 (el
        # temporal de fuentes/propio/retratos/, de la 1.0.55, salió)
        for nombre, defin, striker, artefacto in (('Vulcan', 'Vulcan The Emperor', 'Twisted Rage', 'Vulcan the Kingbreaker'),
                                                  ('Lilandra', 'Lux Gloriana', "Majestrix's Strategy", "Empress of the Shi'ar Empire"),
                                                  ('Deathbird', "Shi'ar Spear", 'Violent Rage', 'Exiled Princess')):
            c = por_nombre.get(nombre)
            fila = {'portrait': nombre.lower()}
            ok(f'3c {nombre} está en los datos, T4, con la fila de thanosvibs (sin marca «propio»)', c is not None
               and c['t'] == 'T4' and c['p'] == fila['portrait'] and not c.get('pr'), c and (c['t'], c['p'], c.get('pr')))
            tv_png = f'images/{fila["portrait"]}.png'
            ok(f'3c {nombre}: sin retrato propio en fuentes/propio/retratos/',
               not os.path.isfile(os.path.join(PROP, 'retratos', fila['portrait'] + '.png')))
            pg.click('[data-a="back"]'); pg.fill('#q', nombre); pg.wait_for_timeout(300)
            carta = pg.locator(f'.ccard[data-cid="{c["id"]}"][data-uid=""]')
            src = carta.locator('img').first.get_attribute('src') if carta.locator('img').count() else ''
            nat = pg.evaluate("(s) => new Promise(r => { const i = new Image(); i.onload = () => r(i.naturalWidth); i.onerror = () => r(0); i.src = s; })", src) if src else 0
            ok(f'3c {nombre}: en el roster, con el retrato de thanosvibs, que carga', (src or '').endswith(tv_png) and nat == 256
               and carta.locator('.ph').count() == 0, (src, nat))
            carta.click(); pg.wait_for_selector('.fcab')
            src = pg.locator('.fcab-face img').first.get_attribute('src') if pg.locator('.fcab-face img').count() else ''
            ok(f'3c {nombre}: la cabecera de la ficha, con el retrato de thanosvibs', (src or '').endswith(tv_png), src)
            ok(f'3c {nombre}: la cabecera no dice «propio»', pg.locator('.fcab .propio').count() == 0)
            pg.click('[data-a="fichaTab"][data-v="skills"]'); pg.wait_for_timeout(200)
            slots = SK[fila['portrait']]['slots']
            n_sk = pg.locator('.skill:not(#sk-artefacto)').count(); n_pr = pg.locator('.skill:not(#sk-artefacto) .propio').count()
            ok(f'3c {nombre}: 10 skills, marcadas las {len(slots)} propias', n_sk == 10 and n_pr == len(slots), (n_sk, n_pr))
            nombres = pg.evaluate("[...document.querySelectorAll('.skill .nm')].map(x => x.textContent)")
            ok(f'3c {nombre}: la definitiva de Tier-3 y el striker de Tier-4', any(defin in n for n in nombres)
               and any(striker in n for n in nombres), nombres)
            art = pg.locator('#sk-artefacto')
            ok(f'3c {nombre}: el artefacto, el de thanosvibs (sin marca «propio»)', art.count() == 1
               and artefacto.lower() in art.inner_text().lower() and art.locator('.propio').count() == 0,
               art.inner_text()[:200] if art.count() else '')
        pg.click('[data-a="back"]'); pg.fill('#q', 'Lilandra'); pg.wait_for_timeout(300)
        pg.click(f'.ccard[data-cid="{por_nombre["Lilandra"]["id"]}"][data-uid=""]'); pg.wait_for_selector('.fcab')
        pg.click('[data-a="fichaTab"][data-v="skills"]'); pg.wait_for_timeout(200)
        txt = pg.locator('.skill', has_text='Gate of Chandilar').first.inner_text()
        ok('3c Lilandra, Activa 2: el sangrado con la baja del índice de recuperación (50%)', 'recuperación' in txt and '50' in txt, txt[:300])

        # 3d. el parche del 8 de diciembre de 2026 (foro-1898569): los uniformes Black Bolt <War of Kings> y Karnak <Deadly
        # Hands> (adelantos sin nombre en thanosvibs: entra la fila propia, con el retrato de thanosvibs), la Tier-4 de Karnak
        # (el striker en todos sus retratos) y el ignorar objetivo de la definitiva de Black Bolt (en la nota; la app no tiene
        # dónde mostrarlo: es un atributo que se marca a mano). Lo que se espera sale de fuentes/propio/.
        H = datos_js('MFF_HISTORICO')['MFF_HISTORICO']
        v1245 = next((v for v in H['versiones'] if v[0] == '12.4.5'), None)
        ok('3d la 12.4.5 está en el histórico, con la nota del 8 de diciembre', v1245 is not None and 1898569 in v1245[3], v1245)
        for nombre, p, uni, defin, striker in (('Black Bolt', 'blackbolt5', 'War of Kings', "Fallen King's Scream", 'Celestial Sound'),
                                               ('Karnak', 'karnak2', 'Deadly Hands', 'One Blow', 'Flaw Detection')):
            c = por_nombre[nombre]; fila = FILAS[p]
            u = next((u for u in c['uniforms'] if u['p'] == p), None)
            ok(f'3d {nombre} trae {uni}, T4 y marcado propio', c['t'] == 'T4' and u is not None and u['name'] == uni
               and u.get('pr') == fila['fuente'], u and (u['name'], u.get('pr')))
            ok(f'3d {nombre}: el uniforme una sola vez', sum(1 for x in c['uniforms'] if x['p'] == p) == 1)
            pg.click('[data-a="back"]'); pg.fill('#q', nombre); pg.wait_for_timeout(300)
            carta = pg.locator(f'.ccard[data-cid="{c["id"]}"][data-uid="{u["id"]}"]')
            src = carta.locator('img').first.get_attribute('src') if carta.locator('img').count() else ''
            nat = pg.evaluate("(s) => new Promise(r => { const i = new Image(); i.onload = () => r(i.naturalWidth); i.onerror = () => r(0); i.src = s; })", src) if src else 0
            ok(f'3d {uni}: en el roster, con el retrato de thanosvibs, que carga', (src or '').endswith(f'images/{p}.png')
               and nat == 256, (src, nat))
            carta.click(); pg.wait_for_selector('.fcab')
            ok(f'3d {uni}: la cabecera dice «propio»', pg.locator('.fcab .propio').count() == 1)
            pg.click('[data-a="fichaTab"][data-v="skills"]'); pg.wait_for_timeout(200)
            nombres = pg.evaluate("[...document.querySelectorAll('.skill .nm')].map(x => x.textContent)")
            slots = json.load(open(os.path.join(PROP, 'skills', p + '.json'), encoding='utf-8'))['slots']
            ok(f'3d {uni}: las skills de la ficha, la definitiva y el striker', all(any(s['name'] in n for n in nombres)
               for s in slots.values()) and any(defin in n for n in nombres) and any(striker in n for n in nombres), nombres)
            pg.screenshot(path=f'{SALIDA}/propio_{p}_1300.png')
        # El striker de Karnak en la base y en All-New, All-Different, y la marca en sus efectos.
        ka = por_nombre['Karnak']
        pg.click('[data-a="back"]'); pg.fill('#q', 'Karnak'); pg.wait_for_timeout(300)
        pg.click(f'.ccard[data-cid="{ka["id"]}"][data-uid=""]'); pg.wait_for_selector('.fcab')
        pg.click('[data-a="fichaTab"][data-v="skills"]'); pg.wait_for_timeout(200)
        sk = pg.locator('.skill', has_text='Flaw Detection')
        txt = sk.first.inner_text() if sk.count() else ''
        ok('3d Karnak (base): el striker de Tier-4, con el daño contra los marcados (120%) y la marca', '120' in txt
           and 'Marca' in txt, txt[:400])
        uid = next(u['id'] for u in ka['uniforms'] if u['p'] == 'karnak1')
        pg.select_option('select[data-a="uniformSel"]', uid); pg.wait_for_timeout(300)
        nombres = pg.evaluate("[...document.querySelectorAll('.skill .nm')].map(x => x.textContent)")
        ok('3d Karnak — All-New, All-Different: también el striker', any('Flaw Detection' in n for n in nombres), nombres)
        # Black Bolt: el cambio de la definitiva (ignorar objetivo) entra al histórico con la nota; las skills no cambian.
        bb = por_nombre['Black Bolt']
        ok('3d Black Bolt: el ignorar objetivo de la definitiva de Tier-3, en el histórico',
           any(h[0] == bb['id'] and h[1] == 'balance' and h[3] == 1898569 and any('Ignore Targeting' in x for x in h[4])
               for h in H['hechos']))

        # 3e. la actualización del 21 de diciembre de 2026 (foro-1898987): los cuatro uniformes Marvel Studios' Avengers: Doomsday
        # (thanosvibs no los publica: van con el retrato temporal de fuentes/propio/retratos/, recortado de su ficha) y la Tier-4 de M'Baku (el striker en todos sus retratos). Lo
        # que se espera sale de fuentes/propio/.
        PJ = json.load(open(os.path.join(PROP, 'personajes.json'), encoding='utf-8'))
        v125 = next(v for v in PJ['versiones'] if v['version'] == '12.5')
        ok('3e la 12.5 está en el histórico, con su nombre y la fecha de la nota, y antes solo hay más nuevas',
           [(x[1], x[2]) for x in H['versiones'] if x[0] == '12.5' and v125['subtitle'] in x[1]][0][1] == '2026-12-21'
           and all(x[2] > '2026-12-21' for x in H['versiones'][:[x[0] for x in H['versiones']].index('12.5')]), H['versiones'][:2])
        for nombre, p, defin, striker in (('Doctor Doom', 'doctordoom3', 'Inevitable Doom', 'High-Tech Science'),
                                          ('Thor', 'thor11', 'Thunder Blow', 'King of the Realms'),
                                          ("M'Baku", 'mbaku2', 'Gorilla Chop', 'The bravery of Jabari'),
                                          ('Shang-Chi', 'shangchi3', 'Tranquil Focus', 'The Chi-Master')):
            c = por_nombre[nombre]; fila = FILAS[p]
            u = next((u for u in c['uniforms'] if u['p'] == p), None)
            ok(f'3e {nombre} trae {fila["uniform"]}, T4 y marcado propio', c['t'] == 'T4' and u is not None
               and u['name'] == fila['uniform'] and u['tier'] == 'T4' and u.get('pr') == fila['fuente']
               and u['cost'] == fila['uniform_cost'], u and (u['name'], u['tier'], u.get('pr'), u['cost']))
            ok(f'3e {nombre}: el uniforme una sola vez, en la 12.5', sum(1 for x in c['uniforms'] if x['p'] == p) == 1
               and u['up'].get('update') == '12.5', u['up'])
            ok(f'3e {nombre}: en el histórico, el uniforme en la 12.5', any(h[0] == f'{c["id"]}::{u["id"]}' and h[1] == 'uniforme'
               and h[2] == '12.5' for h in H['hechos']))
            pg.click('[data-a="back"]'); pg.fill('#q', nombre); pg.wait_for_timeout(300)
            carta = pg.locator(f'.ccard[data-cid="{c["id"]}"][data-uid="{u["id"]}"]')
            ok(f'3e {nombre}: con retrato propio en fuentes/propio/retratos/', os.path.isfile(os.path.join(PROP, 'retratos', p + '.png')))
            img = carta.locator('.shot > img')
            src = img.get_attribute('src') if img.count() == 1 else None
            nat = img.evaluate('i => i.complete ? i.naturalWidth : new Promise(r => i.onload = () => r(i.naturalWidth))') if src else 0
            ok(f'3e {nombre} — {fila["uniform"]}: en el roster, con el retrato propio, que carga', carta.count() == 1
               and (src or '').split('?')[0].endswith(f'images/propio/{p}.png') and nat == 256, (src, nat))
            carta.click(); pg.wait_for_selector('.fcab')
            ok(f'3e {nombre} — {fila["uniform"]}: la cabecera dice «propio»', pg.locator('.fcab .propio').count() == 1)
            pg.click('[data-a="fichaTab"][data-v="skills"]'); pg.wait_for_timeout(200)
            nombres = pg.evaluate("[...document.querySelectorAll('.skill .nm')].map(x => x.textContent)")
            slots = SK[p]['slots']
            ok(f'3e {nombre}: las skills de la ficha, la definitiva y el striker', all(any(s['name'].strip() in n for n in nombres)
               for s in slots.values()) and any(defin in n for n in nombres) and any(striker in n for n in nombres), nombres)
            n_sk = pg.locator('.skill:not(#sk-artefacto)').count(); n_pr = pg.locator('.skill:not(#sk-artefacto) .propio').count()
            ok(f'3e {nombre}: 11 skills, marcadas las {len(slots)} de la nota', n_sk == 11 and n_pr == len(slots), (n_sk, n_pr))
            pg.screenshot(path=f'{SALIDA}/propio_{p}_1300.png')
        # Lo que la ficha da y la API dice a su modo: el ataque a quien ignora el objetivo (Doctor Doom, Activa 2), el reflejo que
        # la definitiva de Shang-Chi agrega y la skill que reinicia su pasiva, por su nombre.
        S5 = datos_js('MFF_SKILLS')['MFF_SKILLS']; TB5 = datos_js('MFF_TABLAS')['MFF_TABLAS']
        def textos(p, sl):
            return [TB5['desc'][f['p']]['en'] for s in S5[p] if s['sl'] == sl for st in s['st'] for f in st['fx']]
        ok('3e Doctor Doom, Activa 2: ataca a quien ignora el objetivo', 'Targets enemies with the Ignore Targeting effect'
           in textos('doctordoom3', 'Active 2'), textos('doctordoom3', 'Active 2'))
        ok('3e Shang-Chi, definitiva: el reflejo de la ficha', any(x.startswith('Reflects #% of damage received') for x in
           textos('shangchi3', 'Active Ult')), textos('shangchi3', 'Active Ult'))
        ok('3e Shang-Chi, pasiva: reinicia Ten Rings Dance', 'Resets Cooldown for skill, Ten Rings Dance.'
           in textos('shangchi3', 'Passive'), textos('shangchi3', 'Passive'))
        # La Tier-4 de M'Baku: T4 y el striker de Nv. 6 en la base, con +40% de ataque físico por segundo hasta +120%.
        mb = por_nombre["M'Baku"]
        ok("3e M'Baku es T4", mb['t'] == 'T4', mb['t'])
        pg.click('[data-a="back"]'); pg.fill('#q', "M'Baku"); pg.wait_for_timeout(300)
        pg.click(f'.ccard[data-cid="{mb["id"]}"][data-uid=""]'); pg.wait_for_selector('.fcab')
        pg.click('[data-a="fichaTab"][data-v="skills"]'); pg.wait_for_timeout(200)
        sk = pg.locator('.skill', has_text='The bravery of Jabari')
        txt = sk.first.inner_text() if sk.count() else ''
        ok("3e M'Baku (base): el striker de Tier-4, +40% hasta +120%, marcado propio", '40' in txt and '120' in txt
           and sk.first.locator('.propio').count() == 1, txt[:300])

        # 4. la comparativa por potenciador con Agatha
        pg.click('[data-a="back"]'); pg.click('[data-a="pickMode"]'); pg.wait_for_timeout(200)
        for n in ('Agatha Harkness', 'Wiccan'):
            pg.fill('#q', n); pg.wait_for_timeout(250)
            pg.click(f'.ccard[data-cid="{por_nombre[n]["id"]}"][data-uid=""]'); pg.wait_for_timeout(150)
        pg.click('.mesa [data-a="goCompare"]'); pg.wait_for_timeout(500)
        pg.click('[data-a="cmpVista"][data-v="pot"]'); pg.wait_for_timeout(500)
        fila = pg.locator('.cpb .cpefila[data-e="ignorar_evasion"] .cpecel').first
        ok('4 Agatha en la comparativa: ignorar esquiva de su artefacto y de su definitiva', fila.locator('.slotbadge.art').count() == 1
           and fila.locator('.cpbfu').count() >= 2, fila.inner_text()[:200])
        # 5. las tier lists de thanosvibs cruzan a Agatha, Vulcan, Lilandra y Deathbird (1.0.61): el id numérico es la clave de
        # thanosvibs y, si publica la fila, va el suyo (el propio, 9001 a 9004, los dejaba «sin personaje en el roster»).
        # Lo que se espera sale de las listas bajadas (work/tierlists/ de la carpeta de los datos) y de work/characters.json:
        # cada lista en la que thanosvibs pone a uno (por su id, sin uniforme) lo tiene en esas filas.
        filas_w = {r['portrait']: r for r in json.load(open(os.path.join(W, 'characters.json'), encoding='utf-8'))}
        A = datos_js('MFF_SEED_TIER_ASSIGNMENTS')['MFF_SEED_TIER_ASSIGNMENTS']
        esperado = []   # (lista, personaje, clave, filas)
        for nombre in ('Agatha Harkness', 'Vulcan', 'Lilandra', 'Deathbird'):
            c = por_nombre[nombre]; fila = filas_w[c['p']]
            tv_id = (fila.get('_propio', {}).get('tv') or fila)['id']
            ok(f'5 {nombre}: el id de los datos es el de thanosvibs ({tv_id})', fila['id'] == tv_id, (fila['id'], tv_id))
            for f in sorted(glob.glob(os.path.join(W, 'tierlists', '*.json'))):
                tl = json.load(open(f, encoding='utf-8')); v = tl['version']
                validas = {t['id'] for t in v.get('tiers', []) if not t['id'].startswith('tier-landing')}
                donde = {k.split(':', 1)[1] for k, its in v['cellContents'].items() for it in its
                         if str(it['id']) == str(tv_id) and it['uniformed'] == 'False'} & validas
                if donde:
                    esperado.append((tl['slug'], nombre, c['id'] + '::base', donde))
        ok('5 thanosvibs los pone en alguna lista (si no, esta parte no prueba nada)', {e[1] for e in esperado} ==
           {'Agatha Harkness', 'Vulcan', 'Lilandra', 'Deathbird'}, sorted({e[1] for e in esperado}))
        for lid, nombre, clave, donde in esperado:
            ok(f'5 {nombre} en {lid}, en las filas de thanosvibs', set(A.get(lid, {}).get(clave) or []) == donde,
               (A.get(lid, {}).get(clave), sorted(donde)))
        # y en la pantalla de Tier lists: la lista con los cuatro los muestra en su fila
        lid = max({e[0] for e in esperado}, key=lambda l: sum(e[0] == l for e in esperado))
        pg.click('nav.topnav [data-a="goTier"]'); pg.wait_for_selector('.tlchip')
        pg.click(f'[data-a="pickList"][data-id="{lid}"]'); pg.wait_for_timeout(300)
        for l, nombre, clave, donde in esperado:
            if l == lid:
                filas_ui = pg.evaluate("(k) => [...document.querySelectorAll(`.tierrow .tlchip[data-key='${k}']`)].map(x => x.closest('.tierrow').dataset.row)", clave)
                ok(f'5 Tier lists, {lid}: {nombre} en su fila', set(filas_ui) == donde, (filas_ui, sorted(donde)))

        # 6. lo decidido el 11 de diciembre de 2026 (1.0.62), en los datos. Las activas y la definitiva de Tier-3 de los
        # nativos son las de thanosvibs, con sus golpes (una etapa de daño por golpe) y sus cargas; las que llevan un efecto de
        # la ficha, las etapas de thanosvibs más ese efecto; los strikers, los de Nv. 6 de la nota.
        S = datos_js('MFF_SKILLS')['MFF_SKILLS']
        TB = datos_js('MFF_TABLAS')['MFF_TABLAS']
        def etapas_dano(sk):
            return sum(1 for st in sk['st'] for f in st['fx'] if 'Damage: #% of' in TB['desc'][f['p']]['en'])
        def etapas_dano_tv(sk):
            return sum(1 for st in sk['stages'] for a in st['abils'] if re.search(r'Damage: <b>\d+%</b> of', a['description']))
        nativos = ('agathaharkness', 'vulcan', 'lilandra', 'deathbird')
        for p in nativos + ('wiccan1', 'dormammu2', 'morganlefay2', 'clea1'):
            tv = skills_tv(p); mias = {s['sl']: s for s in S[p]}
            for sl in ['Active 1', 'Active 2', 'Active 3', 'Active 4', 'Active 5'] + (['Active Ult'] if p in nativos else []):
                sk = mias[sl]
                ok(f'6 {p} {sl}: los golpes y la carga de thanosvibs', etapas_dano(sk) == etapas_dano_tv(tv[sl]) > 0
                   and sk.get('ult') == tv[sl].get('ult_charge') and (sl in SK[p]['slots']) == bool(sk.get('pr')),
                   (etapas_dano(sk), etapas_dano_tv(tv[sl]), sk.get('ult'), tv[sl].get('ult_charge'), sk.get('pr')))
        con_efecto = {('vulcan', 'Active 2'): 'Targets enemies with the Ignore Targeting effect',
                      ('dormammu2', 'Active 2'): 'Targets enemies with the Ignore Targeting effect',
                      ('dormammu2', 'Active 4'): 'Decreases all Basic Defenses by #%.',
                      ('lilandra', 'Active 2'): 'Decreases Recovery Rate by #%.',
                      ('lilandra', 'Active 4'): 'Decreases Recovery Rate by #%.'}
        for (p, sl), texto in con_efecto.items():
            sk = next(s for s in S[p] if s['sl'] == sl)
            ok(f'6 {p} {sl}: las etapas de thanosvibs más el efecto de la ficha', any(texto in TB['desc'][f['p']]['en']
               for st in sk['st'] for f in st['fx']) and sl in SK[p].get('esperado', {}))
        for p, s in SK.items():
            if 'Striker Skill' in s['slots'] and p not in ('karnak', 'karnak1', 'karnak2', 'blackbolt5', 'mbaku1', 'mbaku2'):
                ok(f'6 {p}: el striker de la nota (Nv. 6), declarado como decidido', 'Striker Skill' in s.get('esperado', {}))
        # La sección 13 de la auditoría: lo declarado va a «decidido» y nada queda sin decidir.
        I = json.load(open(os.path.join(W, 'propio.json'), encoding='utf-8'))
        declarados = [f'{sl} de {p}' for p, s in SK.items() for sl in s.get('esperado', {})]
        declarados += [f'versión {v["version"]}' for v in json.load(open(os.path.join(PROP, 'personajes.json'),
                       encoding='utf-8'))['versiones'] if 'esperado' in v]
        ok('6 auditoría: nada distinto de thanosvibs sin decidir', I['difiere'] == [], I['difiere'][:2])
        ok(f'6 auditoría: lo {len(declarados)} declarado, en «decidido»', sorted(x.split(' (')[0].split(':')[0]
           for x in I['decidido']) == sorted(declarados), len(I['decidido']))
        # La fecha de las versiones, la de la nota (fuentes/propio/personajes.json).
        for v in json.load(open(os.path.join(PROP, 'personajes.json'), encoding='utf-8'))['versiones']:
            h = next(x for x in H['versiones'] if x[0] == v['version'])
            ok(f'6 versión {v["version"]}: la fecha de la nota', h[2] == datetime.datetime.strptime(v['fecha'], '%B %d, %Y')
               .date().isoformat(), (h[2], v['fecha']))

        ok('sin errores de página', not errores, errores[:3])
        ok('ningún retrato pedido dio error (404)', not fallidas, fallidas[:5])
        b.close()
finally:
    srv.terminate(); srv.wait()
ok.fin()
