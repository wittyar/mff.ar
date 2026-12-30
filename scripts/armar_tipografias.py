#!/usr/bin/env python3
"""Arma desktop/tipografias.py con lo que hay en tipografias/ (los .woff2 y la licencia de cada familia, OFL-*.txt).

  python3 scripts/armar_tipografias.py

La app no pide tipografías a internet (#64): van con el programa y las sirve el servidor local en /tipografias/. Viajan
adentro de un módulo de Python porque el parche solo puede traer los archivos del programa que la versión instalada
conoce (DEL_PROGRAMA en desktop/actualizador.py), y un .woff2 suelto haría que lo rechace.

Para cambiar una familia: los archivos en tipografias/, correr esto, y en styles.css los @font-face y las variables
--font-*. pruebas/verif_defensas.py falla si el módulo no coincide con la carpeta o si falta una licencia.
"""
import base64, glob, os, textwrap

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CARPETA = os.path.join(RAIZ, 'tipografias')
MODULO = os.path.join(RAIZ, 'desktop', 'tipografias.py')


def modulo():
    """El texto del módulo, según la carpeta."""
    fuentes = sorted(glob.glob(os.path.join(CARPETA, '*.woff2')))
    licencias = sorted(glob.glob(os.path.join(CARPETA, 'OFL-*.txt')))
    familias = [os.path.basename(x)[4:-4] for x in licencias]
    for f in fuentes:
        if not any(os.path.basename(f).startswith(x) for x in familias):
            raise SystemExit(f'{os.path.relpath(f, RAIZ)} no tiene su licencia (tipografias/OFL-<familia>.txt)')
    out = ['"""Las tipografías de la app y sus licencias. Generado por scripts/armar_tipografias.py desde tipografias/: no se edita."""',
           'import base64', '', 'LICENCIAS = {']
    for x, fam in zip(licencias, familias):
        with open(x, encoding='utf-8') as f:
            out.append(f'    {fam!r}: {f.read()!r},')
    out += ['}', '', 'ARCHIVOS = {nombre: base64.b64decode(b) for nombre, b in {']
    for x in fuentes:
        with open(x, 'rb') as f:
            b = base64.b64encode(f.read()).decode('ascii')
        out.append(f'    {os.path.basename(x)!r}: """\n' + '\n'.join(textwrap.wrap(b, 116)) + '""",')
    return '\n'.join(out + ['}.items()}', ''])


if __name__ == '__main__':
    with open(MODULO, 'w', encoding='utf-8', newline='\n') as f:
        f.write(modulo())
    print(f'{os.path.relpath(MODULO, RAIZ)}: {os.path.getsize(MODULO) // 1024} KB')
