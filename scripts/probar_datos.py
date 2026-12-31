#!/usr/bin/env python3
"""Abre la app con los datos recién armados, antes de publicarlos (#61): las apps instaladas los bajan solas.

  python scripts/probar_datos.py

Levanta el servidor de la app (desktop/servidor.py) con el data.js del repo en una carpeta de datos aparte, abre un
navegador sin ventana en la ficha de un personaje con uniforme (resumen y skills) y espera lo que la app misma avisa: que
arrancó y dibujó, o el error que la cortó. Termina en error si no arranca, si no avisa en 90 segundos o si no hay
navegador: Microsoft Edge en Windows; en Linux, chromium, google-chrome o microsoft-edge en el PATH, o el de la variable
MFF_NAVEGADOR.
"""
import json, os, shutil, subprocess, sys, tempfile, threading, time, urllib.parse

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(RAIZ, 'scripts')); sys.path.insert(0, os.path.join(RAIZ, 'desktop'))
import servidor  # noqa: E402
from completitud import cargar_datajs  # noqa: E402

ESPERA = 90


def navegador():
    if os.environ.get('MFF_NAVEGADOR'):
        return os.environ['MFF_NAVEGADOR']
    if sys.platform == 'win32':
        import winreg
        for raiz in (winreg.HKEY_CURRENT_USER, winreg.HKEY_LOCAL_MACHINE):
            try:
                return winreg.QueryValue(raiz, r'SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe')
            except OSError:
                continue
        raise SystemExit('No está Microsoft Edge, que hace falta para probar los datos (microsoft.com/edge).')
    for n in ('chromium', 'google-chrome', 'microsoft-edge'):
        if shutil.which(n):
            return shutil.which(n)
    raise SystemExit('No hay un navegador para probar los datos: definí MFF_NAVEGADOR con la ruta de uno (Chromium o Edge).')


def carpeta_de_datos():
    """El data.js del repo, con su datos.json sin las imágenes, para no bajarlas."""
    d = tempfile.mkdtemp(prefix='mff-probar-')
    shutil.copy(os.path.join(RAIZ, 'data.js'), d)
    with open(os.path.join(RAIZ, 'datos.json'), encoding='utf-8') as f:
        m = json.load(f)
    with open(os.path.join(d, 'datos.json'), 'w', encoding='utf-8') as f:
        json.dump({**m, 'imagenes': []}, f)
    return d


def abrir(programa, url, perfil):
    """None si la app arrancó en esa dirección; si no, por qué."""
    servidor.ARRANQUE.update(ok=False, error=None)
    p = subprocess.Popen([programa, '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
                          f'--user-data-dir={perfil}', *(['--no-sandbox'] if sys.platform != 'win32' else []), url],
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        limite = time.monotonic() + ESPERA
        while time.monotonic() < limite:
            if servidor.ARRANQUE['error']:
                return servidor.ARRANQUE['error']
            if servidor.ARRANQUE['ok']:
                return None
            time.sleep(0.2)
        return f'no avisó que arrancó en {ESPERA} segundos'
    finally:
        p.kill()
        p.wait()


def callar_cortes(srv):
    """abrir() cierra el navegador apenas la app avisa: el corte de sus conexiones no es un error y no se imprime."""
    anotar = srv.handle_error
    def solo_los_demas(pedido, quien):
        if not isinstance(sys.exc_info()[1], ConnectionError):
            anotar(pedido, quien)
    srv.handle_error = solo_los_demas


def main():
    programa = navegador()
    pj = next(c for c in cargar_datajs(os.path.join(RAIZ, 'data.js'))['MFF_SEED_CHARACTERS'] if c['uniforms'])
    d = carpeta_de_datos()
    fallas = []
    # Sin red: los orígenes no contestan, y la app solo lo avisa.
    srv = servidor.crear(d, 0, ESPERA * 4, 'http://127.0.0.1:9/', 'http://127.0.0.1:9/latest.json', ESPERA * 4)
    callar_cortes(srv)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        for i, tab in enumerate(('resumen', 'skills')):
            lugar = f'#/personaje/{urllib.parse.quote(pj["id"])}/{urllib.parse.quote(pj["uniforms"][0]["id"])}/{tab}'
            error = abrir(programa, f'http://127.0.0.1:{srv.server_port}/index.html{lugar}', os.path.join(d, f'perfil-{i}'))
            print(f'La app con los datos nuevos, en {lugar}:', error or 'abre')
            if error:
                fallas.append(lugar)
    finally:
        srv.shutdown()
        srv.server_close()
        shutil.rmtree(d, ignore_errors=True)      # en Windows, el perfil del navegador puede tardar en soltarse
    if fallas:
        raise SystemExit('La app no abre con los datos nuevos.')


if __name__ == '__main__':
    main()
