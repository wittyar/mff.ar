# Pruebas de MFF.ar

Scripts de Playwright contra la app servida por `desktop/lanzador.py`: cada `verif_*.py` levanta la app con una carpeta
de datos nueva (`harness.py`), la maneja como un usuario y compara lo que ve contra modelos escritos aparte de `app.js`.
Imprimen `OK`/`FALLA` por chequeo, dicen `FALLAS: ninguna` o la lista y salen con 1 si hubo alguna; `correr.sh`, también, si
alguna falló o se cortó. Las cantidades y los casos que cambian con los datos salen de los datos por un camino distinto del
de la app, no van escritos a mano. En la página se espera con `esperar` (`harness.py`), no con `page.wait_for_function`: la
política de contenido del servidor no la deja.

## Requisitos

- Python 3 con `playwright` (y su Chromium) y `Pillow`; `node` (harness lee data.js con node).
- `images/` en la raíz del repo (no se versiona): `python3 pruebas/bajar_imagenes.py` las baja de lo que publica
  datos.json, o sirve un enlace a una carpeta con ellas.
- `work/` (lo que baja `scripts/fetch_all.py --no-portraits`): lo necesitan las que se listan abajo y armar una carpeta
  de datos con el build.

## Rutas y datos

`rutas.py` da `RAIZ` (el repo), `PRUEBAS` (esta carpeta) y `SALIDA` (`pruebas/salida/`, donde van las capturas de
pantalla y las mediciones; git no la sigue). Los datos salen del repo, salvo que `MFF_DATOS` apunte a otra carpeta con
`data.js`, `datos.json`, `docs/` e `images/`: hace falta cuando el código pide un formato de datos que el repo todavía
no publica (antes de que `scripts/actualizar_datos.py` publique los de ese formato). Se arma copiando el repo con `work/` a
otra carpeta y corriendo ahí `python3 scripts/build.py`.

## Correr

```
./pruebas/correr.sh                          # todas, en pruebas/salida/reg
./pruebas/correr.sh reg2 verif_que_hace verif_cmp_efecto
MFF_DATOS=/ruta/datos python3 pruebas/verif_que_hace.py
```

## Las que no corren solas

- Necesitan `dist/` (el instalador y el parche armados: `python3 desktop/construir.py release vX.Y.Z`): verif_programa
  y verif_wine, que además pide la app instalada en el prefijo de Wine `/tmp/wine64pfx` (el de `construir.py`):
  `xvfb-run -a /usr/lib/wine/wine64 dist/TA-GUIANAEL-MFF-X.Y.Z.exe /VERYSILENT /SUPPRESSMSGBOXES /NORESTART`, sin
  `TMPDIR` (Wine 9.0 se cae con ella). verif_wine corre como root, el dueño del prefijo.
- verif_formato necesita el repo con toda su historia (`git fetch --unshallow` si el clon es parcial): saca de ahí los
  datos de formatos viejos.
- Necesitan `work/`: verif_guia_aceptar, verif_guia_ficha, verif_marcadores (que además corre el build en una copia),
  verif_opciones; verif_propio, el de la carpeta de los datos (`MFF_DATOS`, o el repo: las tier lists, las filas bajadas de
  thanosvibs y `work/propio.json`, que lo deja el build); y verif_imagenes, las imágenes reales.
- verif_formato, verif_lanzador, verif_paginador y verif_servidor_caido usan los datos del repo para sembrar la app: van
  sin `MFF_DATOS` (con datos de otra carpeta del mismo formato, verif_formato falla porque la app no vuelve a bajarlos).
- verif_consistencia compara, para todas las variantes, lo que contesta cada pantalla a la misma pregunta: tarda más de
  25 min y su página llega a unos 5,5 GB; en un contenedor de 8 GB va sola.

## Sin la app

`verif_publicar` corre `fetch_all.py` y `actualizar_datos.py` sin red, con respuestas de ejemplo y un repo de juguete;
`verif_guia_aceptar`, la aceptación de la planilla.

`python3 pruebas/liderazgos_api/prueba.py` valida `scripts/contenido/liderazgos_api.json` con `liderazgos.validar`
contra el `MFF_TABLAS` del data.js del repo y el catálogo, sin `work/`: el contenido del repo y una copia rota a propósito.
