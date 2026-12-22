# MFF.ar: notas para Claude

Comparador personal de MARVEL Future Fight de Ezequiel, como app de escritorio. Índice: leer solo el documento del área que
la tarea toca.

- `README.md`: qué es la app, instalación, estructura del repo.
- `docs/MODELO.md`: variante, perfil de combate, catálogo de efectos, roles, liderazgos y soportes derivados.
- `docs/EQUIPOS.md`: reglas de Ezequiel para armar equipos, tabla de valor, casos de referencia, bonos y strikers.
- `docs/JUEGO.md`: lo que dice el juego y no es evidente (coreano contra inglés, pantallas), y las dudas.
- `docs/DATOS.md`: de dónde sale cada dato, skills, marcadores, guía de armado, traducciones.
- `docs/PROPIO.md`: lo propio contra thanosvibs, adelantos, retratos, textos de las skills, dudas entre idiomas.
- `docs/PUBLICAR.md`: entregas, datos, release, versiones y formatos, workflows.
- Generados por el build, no se editan: `docs/AUDITORIA.md` (lo que no cierra entre fuentes), `docs/COMPLETITUD.md` (lo que le
  falta a cada variante), `docs/CATALOGO.md`, `docs/HISTORICO.md` y `docs/NOTAS_COREANO.md`. Son largos: buscar, no leer enteros.

## Cómo trabajamos

- En español, directo y sin halagos. Lo que no es trivial va marcado [Comprobado], [Probable] o
  [Conjetura]; las respuestas importantes cierran con «Verificá por tu cuenta:». Antes de
  preguntar, se usa lo que hay (el repo, los datos, la web). Las prioridades las decide Ezequiel.
- Código: una sola ruta (sin caminos alternativos ni capas de compatibilidad), nada silencioso
  (nada se degrada ni cambia sin error o aviso), simple antes que defensivo, commits atómicos (una
  intención por commit; el que cambia una firma lleva sus llamadas), la causa y no el síntoma.
- Auditor: Cuando una tarea crea algo que podría servir en otro proyecto (un skill, un agente, un script o herramienta,
  una función o componente genérico, una guarda o chequeo, una regla de proceso), antes de cerrarla se abre un issue en
  este repo con la etiqueta `auditor`: qué es, dónde vive (ruta y commit) y qué problema resuelve. A qué repo le sirve
  no lo decide esta sesión: lo evalúa el auditor (proyecto «Auditor de todo»), que abre el pedido en el repo que lo
  necesite con la etiqueta `del-auditor`. No se avisa lo propio del dominio de este repo ni lo hecho a partir de un
  `del-auditor`.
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
- Entregas, datos, release y versiones: `docs/PUBLICAR.md`, antes de entregar. Lo que no se negocia: push solo a la rama de
  trabajo `claude/...`; a main, nunca sin permiso explícito de Ezequiel. El push a main, los datos y la release los hace él,
  con los pasos «1. Código», «2. Datos» y «3. Release» en PowerShell, siempre los tres. No se reescribe historia entregada; en
  su carpeta, solo git de lectura. Una versión por vez.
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

## Estado (22 de diciembre de 2026)

- Publicada la 1.0.65. Formato de datos 21; juego 12.4.5 según thanosvibs (12.5 con lo propio).
- La historia de cada versión está en git y en las notas de `version.json`.

## Pendiente

Todo en los issues de GitHub (wittyar/mff.ar); antes de empezar, leer los abiertos. Decisiones vigentes de Ezequiel:
- Equipos (#34): se rehacen como consulta sobre tags curados, en pasos y sin puntajes ocultos; reemplaza la sinergia,
  la tabla de valor y las listas actuales.
- Antes de un cambio visual, la propuesta de arquitectura de la información y de navegación (#24, #41); después el
  rediseño visual (#6) y el tooltip de las habilidades (#39).
- Español del juego (#45): los nombres de las skills son propios; importan las características, no los nombres.
- Los cambios a CLAUDE.md van con la firma de Ezequiel antes de main.
