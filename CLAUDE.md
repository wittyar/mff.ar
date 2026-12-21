# MFF.ar: notas para Claude

Comparador personal de MARVEL Future Fight de Ezequiel, como app de escritorio (README.md). El
modelo del juego, con las reglas y decisiones de Ezequiel y de dónde sale cada dato, está en
`docs/MODELO.md`; lo que no cierra entre fuentes, en `docs/AUDITORIA.md`; lo que le falta a cada
variante, en `docs/COMPLETITUD.md`.

Docs de área: `docs/PROPIO.md` (lo propio contra thanosvibs, adelantos, retratos, textos de las skills, dudas) y
`docs/PUBLICAR.md` (entregas, datos, release, versiones y formatos, workflows).

## Cómo trabajamos

- En español, directo y sin halagos. Lo que no es trivial va marcado [Comprobado], [Probable] o
  [Conjetura]; las respuestas importantes cierran con «Verificá por tu cuenta:». Antes de
  preguntar, se usa lo que hay (el repo, los datos, la web). Las prioridades las decide Ezequiel.
- Código: una sola ruta (sin caminos alternativos ni capas de compatibilidad), nada silencioso
  (nada se degrada ni cambia sin error o aviso), simple antes que defensivo, commits atómicos (una
  intención por commit; el que cambia una firma lleva sus llamadas), la causa y no el síntoma.
- **GitHub Actions: no usar** (Ezequiel, 20 de noviembre de 2026), literal:
  > ## GitHub Actions: no usar
  > - No crees, edites ni actives workflows de GitHub Actions (`.github/workflows/*`): ni jobs nuevos, ni triggers
  >   (`push`, `pull_request`, `schedule`, `workflow_dispatch`), ni matrices.
  > - No dispares workflows: nada de «Run workflow», `gh workflow run`, re-runs ni llamadas de dispatch por API.
  > - No uses el CI de GitHub para validar. Corré tests, lint, typecheck y build dentro de la sesión y reportá el resultado.
  > - No hagas push "para ver si pasa CI". Juntá los cambios en pocos commits y pocos pushes.
  > - Si una tarea parece necesitar Actions (cron, deploy, respaldo, chequeos programados), PARÁ y proponé una alternativa
  >   sin Actions, con trade-offs […]. La decisión es mía.
  > - Si encontrás workflows que se disparan solos, no los borres ni los edites: listalos (archivo, nombre, triggers) y avisame.
  Claude no toca `.github/`. Los dos workflows (`actualizar.yml` y `publicar.yml`) siguen en el repo y están
  **desactivados a mano en GitHub** (`disabled_manually`, comprobado por la API el 11 de diciembre de 2026); borrarlos lo
  decide Ezequiel. Triggers y qué pasaría si se reactivan: `docs/PUBLICAR.md`.
- Entregas (detalle en `docs/PUBLICAR.md`): por defecto, un `git bundle` (`origin/main..main`) en la carpeta del repo,
  `mff-AAAAMMDD-HHMM-<tema>-<versión>.bundle` (UTC), cuyo último commit es el de la versión, con los cuatro archivos de
  la release para `dist\` y el commit sobre el que se armó. Push solo a la rama de trabajo `claude/...` cuando la sesión
  lo permite; a main, nunca sin permiso explícito de Ezequiel. El push, los datos y la release los hace Ezequiel, con
  los pasos «1. Código», «2. Datos» y «3. Release» en PowerShell, siempre los tres. No se reescribe historia entregada;
  en su carpeta, solo git de lectura.
- Datos: `scripts/actualizar_datos.py` en la PC de Ezequiel (la secuencia de `actualizar.yml`: fetch_all, parse_instinto,
  foro, cafe y build; commit «Datos actualizados AAAA-MM-DD» y push). Tarea semanal escrita y sin registrar.
- Release: `python3 desktop/construir.py release vX.Y.Z` en la sesión (Inno Setup bajo Wine), sobre la punta de main con
  origin/main adentro; Ezequiel la sube con `construir.py subir vX.Y.Z <commit>`.
- Versiones: `version.json` (versión, notas, formato de datos). Formato nuevo (`FORMATO` en `scripts/build.py`): dos
  vueltas (código, datos) y la release sobre el commit «Datos actualizados» de ese formato. Sin formato nuevo, sobre el
  de la versión. Una versión por vez.
- Build: `python3 scripts/build.py`, sobre lo bajado en `work/` (sin red). Regenera `data.js`, `datos.json`,
  `docs/AUDITORIA.md`, `docs/CATALOGO.md` y `docs/COMPLETITUD.md`; para con un mensaje si el contenido curado
  (`scripts/contenido/`) no cierra con los datos. Sin `work/`, el contenido curado se valida con `catalogo.validar` (con
  `contenido/guia.json`, por los topes), `catalogo.validar_glosario`, `catalogo.validar_valor`,
  `fuentes.validar_contenido`, `python3 scripts/guia_corta.py` y `python3 pruebas/liderazgos_api/prueba.py`
  (`liderazgos_api.json` con `liderazgos.validar` contra el `MFF_TABLAS` del data.js del repo).
- Pruebas: `pruebas/` (cómo correrlas y cuáles no corren solas, en `pruebas/LEEME.md`: `./pruebas/correr.sh`,
  `MFF_DATOS` para datos armados con el build). Playwright contra la app servida por `desktop/lanzador.py`, con modelos
  escritos aparte de `app.js`; la salida va a `pruebas/salida/`. `verif_consistencia` tarda más de 25 min y llega a
  ~5,5 GB: en un contenedor de 8 GB va sola.

## Capturas del juego

Álbumes de Ezequiel (el número de captura es el orden en el álbum, desde 0). No volver a pedírselas:
- Español (267): https://photos.app.goo.gl/EK155akXC5fjtSV7A — `fuentes/juego-es/`.
- Coreano (386): https://photos.app.goo.gl/iuuBUAvSZc3qHzx96 — `fuentes/juego-ko/`.
- Progresión de Galactus (84): https://photos.app.goo.gl/Q5hQWtXeubx9k85EA — `fuentes/progresion/galactus.csv` (#8).

Índice: `fuentes/capturas/INDICE.md` (e `indice.json`), con las 380 en inglés del 4 de octubre de 2026 (sin imagen);
transcripciones literales en `fuentes/capturas/crudo/`. Leer el índice antes de abrir imágenes. Las imágenes, en el zip
`capturas-mff-*.zip` de la carpeta de Ezequiel (`es/NNN.jpg`, `ko/NNN.jpg`, `galactus/NNN.jpg`). Bajarlas: la página
del álbum trae las primeras 300 (`["AF1Qip…",["https://lh3…",ancho,alto`); el resto, con el token `AH_uQ4…` de la
página, por `photos.google.com/_/PhotosUi/data/batchexecute` (rpc `snAcKc`, `[álbum, token, null, key]`); cada foto en
tamaño original, `<url>=w<ancho>-h<alto>`. Claude también captura el juego en LDPlayer con el control de pantalla
(maneja él; Ezequiel no toca el juego mientras tanto): cómo, en el doc del proyecto de Claude
«claude/mff-captura-ldplayer.md»; las imágenes, en `capturas-ldplayer-AAAAMMDD.zip` de la carpeta de Ezequiel.

## Estado (21 de diciembre de 2026)

- Publicadas hasta la 1.0.61. La 1.0.62 está en main (con «Datos actualizados 2026-12-11», 421de63) sin release. La
  1.0.63 (la limpieza, #49) y la 1.0.64 (la actualización del 21 de diciembre de 2026, Avengers: Doomsday, como contenido
  propio) están sin publicar. Formato de datos 21; juego 12.4.5 según thanosvibs (12.5 con lo propio).
- Los workflows de GitHub Actions, desactivados a mano. La historia de cada versión está en git y en las notas de
  `version.json`.

## Pendiente

Todo en los issues de GitHub (wittyar/mff.ar); antes de empezar, leer los abiertos. Decisiones vigentes de Ezequiel:
- Equipos (#34): se rehacen como consulta sobre tags curados, en pasos y sin puntajes ocultos; reemplaza la sinergia,
  la tabla de valor y las listas actuales.
- Antes de un cambio visual, la propuesta de arquitectura de la información y de navegación (#24, #41); después el
  rediseño visual (#6) y el tooltip de las habilidades (#39).
- Español del juego (#45): los nombres de las skills son propios; importan las características, no los nombres.
- Los cambios a CLAUDE.md van con la firma de Ezequiel antes de main.
