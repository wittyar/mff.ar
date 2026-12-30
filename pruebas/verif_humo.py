"""Recorrida por las vistas principales sin errores de página (regresión general)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import origen_local, carpeta_datos, levantar, Chequeo, menu, ir_a_referencia, ir_a_cuenta, ir_a_equipos, LUGARES
from playwright.sync_api import sync_playwright
ok = Chequeo()
srv, url = levantar(carpeta_datos(), origen_local())
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1300, 'height': 900}); errores = []
        pg.on('pageerror', lambda e: errores.append(str(e)))
        pg.on('console', lambda m: m.type == 'error' and errores.append('consola: ' + m.text))
        pg.goto(url); pg.wait_for_selector('.ccard')
        for accion, ir in ([(a, lambda a=a: pg.click(f'nav.topnav [data-a="{a}"]')) for a in ('goTier', 'goModos', 'goReferencia', 'goCuenta')]
                           + [(a, lambda a=a: ir_a_referencia(pg, a)) for a in ('goObjetos', 'goGuia', 'goGlosario', 'goHistorico')]
                           + [('goSettings', lambda: menu(pg, 'goSettings'))]):
            ir(); pg.wait_for_timeout(500)
            ok(f'vista {accion}', pg.locator('main').inner_text().strip() != '')
        # Mi cuenta, apartado por apartado (Equipos es una vista propia, con la misma sub-barra)
        for tab in [*LUGARES, 'equipos']:
            ir_a_equipos(pg) if tab == 'equipos' else ir_a_cuenta(pg, tab); pg.wait_for_timeout(300)
            ok(f'Mi cuenta, {tab}: {pg.locator(".cutab.on").last.inner_text()}', pg.locator('.cutab.on').count() >= 1 and pg.locator('main h1').count() == 1)
        pg.click('[data-a="back"]') if pg.locator('[data-a="back"]').count() else None
        pg.goto(url); pg.wait_for_selector('.ccard')
        pg.locator('.ccard').nth(3).click(); pg.wait_for_selector('.fcab')
        pg.click('[data-a="fichaTab"][data-v="skills"]'); pg.wait_for_timeout(150)
        ok('ficha abre con skills', pg.locator('.skill').count() > 3, pg.locator('.skill').count())
        pg.click('main [data-a="back"]'); pg.click('[data-a="toggleFilters"]'); pg.click('[data-a="view"][data-v="table"]'); pg.wait_for_selector('table.dt')
        ok('Personajes en tabla', pg.locator('table.dt tbody tr').count() == 60, pg.locator('table.dt tbody tr').count())
        ok('sin errores de página ni de consola', not errores, errores[:3])
        b.close()
finally:
    srv.terminate(); srv.wait()
ok.fin()
