# MFF.ar: notas para Claude

Comparador personal de MARVEL Future Fight de Ezequiel, como app de escritorio (README.md). El
modelo del juego, con las reglas y decisiones de Ezequiel y de dónde sale cada dato, está en
`docs/MODELO.md`; lo que no cierra entre fuentes, en `docs/AUDITORIA.md`; lo que le falta a cada
variante, en `docs/COMPLETITUD.md`.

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

  Claude no toca `.github/`. Los dos workflows de antes están **desactivados a mano en GitHub** (estado
  `disabled_manually`, comprobado por la API el 11 de diciembre de 2026), y sus archivos siguen en el repo:
  `.github/workflows/actualizar.yml` («Actualizar datos MFF»: `schedule` lunes 06:00 UTC y `workflow_dispatch`; commitea
  datos como mff-bot en main) y `.github/workflows/publicar.yml` («Publicar versión»: `push` de etiquetas `v*`).
  Desactivados, no corren solos ni con la etiqueta que crea la release. Si alguien los vuelve a activar, `actualizar.yml`
  vuelve a correr cada lunes y crear la release dispara `publicar.yml` [Probable]. Borrar los archivos lo decide Ezequiel.
- Entregas: en la sesión del 11 de diciembre de 2026 el repo está entre los autorizados y el push a la rama de trabajo
  (`claude/...`) funciona; a main no se probó, y a main no se empuja sin permiso explícito de Ezequiel. En sesiones
  anteriores el push estaba bloqueado (el proxy no daba credencial), y eso no se esquiva. No hay credencial para crear
  releases. La forma por defecto sigue siendo el bundle: se commitea en un clon y se entrega un `git bundle` (`origin/main..main`, después de `git fetch`) en la carpeta del repo, con un nombre
  nuevo cada vez: `mff-AAAAMMDD-HHMM-<tema>-<versión>.bundle` (fecha y hora UTC). Cada entrega lleva versión, para no
  perder el rastro (Ezequiel, 16 de octubre de 2026): el último commit del bundle es el de la versión. Con el bundle van
  los cuatro archivos de la release que Claude arma en la sesión (`python3 desktop/construir.py release vX.Y.Z`, ver
  «Release»), para `dist\` de la carpeta del repo (git no la sigue): `TA-GUIANAEL-MFF-X.Y.Z.exe`, `mff-parche-X.Y.Z.zip`,
  `latest.json` y `notas.md`, y el commit sobre el que se armó. Los archivos de `dist/` no se commitean. El push, los datos
  y la release los hace Ezequiel. No se reescribe historia ya entregada. En su carpeta, solo git de lectura. Los pasos de
  cada entrega van con esta sintaxis (Ezequiel, 10 de octubre de 2026), en PowerShell:
  «1. Código» (`cd C:\Users\ezequ\dev\MFF.ar`, `git pull --ff-only`, `git pull --ff-only .\<bundle> main`, `git push`);
  «2. Datos» (`python scripts\actualizar_datos.py`, o doble clic en `ActualizarDatos.bat`; termina con «Listo: «Datos
  actualizados AAAA-MM-DD» empujado a origin/main.» o «Sin cambios»); «3. Release» (los cuatro archivos en `dist\`,
  `python desktop\construir.py subir vX.Y.Z <commit>`, con el commit que dio Claude: verifica y crea la release con `gh`,
  con la etiqueta sobre ese commit; ya no hay `git tag`). Los tres pasos van siempre. Sin formato nuevo, van en ese orden
  en una sola entrega: la release se arma sobre el commit de la versión y no espera al de datos. Con formato nuevo, ver
  «Versiones».
- Datos: los arma y los publica `scripts/actualizar_datos.py` en la PC de Ezequiel (Windows), con la secuencia del
  workflow `actualizar.yml`: `fetch_all.py --no-portraits`, `parse_instinto.py`, `foro.py`, `cafe.py` y `build.py`, el
  `git add` de las mismas rutas y, si hay cambios, commit «Datos actualizados AAAA-MM-DD» (fecha UTC) con su identidad
  git y `git push`. Antes exige la rama main sin cambios en archivos seguidos ni archivos sin seguir en esas rutas (irían
  al commit), que siga a origin/main y que quede igual después de `git pull --ff-only`; los archivos sin seguir de otras
  partes (el bundle de la entrega en la raíz, por ejemplo) no lo frenan: los lista en un aviso y no los toca. Corta con
  el motivo ante el primer error, sin commitear, y también si el build toca algo fuera de esas rutas; para volver atrás
  dice el comando (`git reset --hard HEAD` y `git clean -fd` solo sobre esas rutas). Lo que muestra queda también en `work\actualizar_datos.log`. Necesita Python 3.12 o más (de
  python.org, con el lanzador `py`; los scripts usan solo la biblioteca estándar), Git para Windows con la credencial
  para empujar a GitHub y red; los scripts corren en modo UTF-8 (`PYTHONUTF8=1`, que pone el script: sin él se caen en
  cp1252). **Deuda**: los pasos y las rutas están copiados de `actualizar.yml`, que no se toca; si cambia uno, se cambia
  el otro, hasta que Ezequiel decida qué hacer con el workflow. El build no es determinista entre corridas (el orden de
  algunas listas depende de `PYTHONHASHSEED`): cada corrida cambia `data.js` aunque las fuentes no cambien, y hay commit.
  Semanal (no registrada; la crea Ezequiel si quiere), en PowerShell, los lunes a las 3:00 de Buenos Aires (las 6:00 UTC
  del workflow):
  ```
  $accion = New-ScheduledTaskAction -Execute (Get-Command py).Source -Argument '-3 scripts\actualizar_datos.py' -WorkingDirectory 'C:\Users\ezequ\dev\MFF.ar'
  $cuando = New-ScheduledTaskTrigger -Weekly -DaysOfWeek Monday -At 3:00
  Register-ScheduledTask -TaskName 'MFF actualizar datos' -Action $accion -Trigger $cuando -Settings (New-ScheduledTaskSettingsSet -StartWhenAvailable)
  ```
  No probado en Windows. Trade-offs: corre solo con la PC prendida y la sesión de Ezequiel iniciada (así se registra; con
  `StartWhenAvailable`, si a esa hora estaba apagada, corre apenas se pueda); abre una ventana de consola mientras dura;
  el push usa la credencial guardada de Git para Windows (Git Credential Manager), que anda en su sesión: «correr aunque
  el usuario no haya iniciado sesión» pide su contraseña de Windows y puede dejar a git sin credencial; si sus commits van
  firmados con una clave con frase, la tarea se queda esperándola. Si la carpeta tiene cambios sin commitear, corta y no
  toca nada. Una falla se ve en la ventana, en `work\actualizar_datos.log` y en el Programador de tareas (último
  resultado 0x1). Si la tarea commitea entre que Claude arma un bundle y Ezequiel lo aplica, `git pull --ff-only
  .\<bundle> main` no puede avanzar (main y el bundle se separaron) y hace falta otro bundle sobre el main nuevo.
  Quitarla: `Unregister-ScheduledTask -TaskName 'MFF actualizar datos'`.
- Release: `python3 desktop/construir.py release vX.Y.Z` en la sesión de Claude (Linux) hace lo que hacía
  `publicar.yml`: la etiqueta coincide con `version.json`; los datos del commit (`datos.json`) y los de
  `datos/<formato>/` son del formato que pide; el programa y el parche (con el Python embebido de python.org, verificado);
  Inno Setup 6.7.3 de su release oficial, verificado por sha256 antes de ejecutarlo, en el prefijo de Wine
  `/tmp/wine64pfx`, y el instalador compilado con ISCC bajo Wine; `latest.json` y `notas.md`. Se arma sobre la punta de
  main, sin cambios y con origin/main adentro (después de `git fetch`): es lo que Ezequiel empuja antes de subirla, así
  que los datos publicados de su formato van a ser los de ese commit. Al final imprime el sha256 y el tamaño de cada
  archivo y el comando de «3. Release». En el contenedor hace falta Wine con soporte de 32 bits (el instalador de Inno
  Setup lo es) y una pantalla virtual: `dpkg --add-architecture i386`, `apt-get update`, `apt-get install wine64
  wine32:i386 xvfb` (Wine 9.0 de Ubuntu 24.04). Wine se corre sin `TMPDIR` (Wine 9.0 se cae al arrancar con ella). Frente a
  lo que armaba Actions en Windows (comparado con la v1.0.57 publicada el 20 de noviembre de 2026): los mismos 51
  archivos instalados y el mismo `latest.json` salvo sha256 y tamaños; los archivos de texto del programa van con LF
  (Actions, con el git de Windows, los ponía con CRLF; mismo contenido), y el `.exe` (y su desinstalador) guarda además
  los íconos por defecto de Inno Setup (el `UpdateResource` de Wine no los borra; unos 86 KB más): el que se ve es el
  mismo, el nuestro. `latest.json` no depende del commit: depende del instalador, del parche y de `version.json`; la
  etiqueta la pone `subir` sobre el commit que se le da, que tiene que estar en origin/main.
- Versiones: `version.json` (versión, notas para el usuario, formato de datos). El formato sube
  cuando la app nueva necesita algo que los datos viejos no traen (`FORMATO` en `scripts/build.py`,
  con la historia de cada uno). Los datos publicados salen de main. Con un formato nuevo, la release tiene que armarse
  sobre un commit «Datos actualizados» de ese formato que ya esté en main, así que la entrega va en dos vueltas:
  «1. Código» (el push de main, con el commit de la versión) y «2. Datos» (`actualizar_datos.py` commitea y empuja los
  datos del formato nuevo, en `datos/<formato>/`); recién entonces Claude, con `git fetch`, arma la release sobre ese
  commit de datos y Ezequiel corre «3. Release» con lo que le deja: así la release ya sale con los datos que pide (con la
  1.0.17, la etiqueta salió antes y la app quedó esperando). `construir.py release` corta si los datos del commit o los
  de `datos/<formato>/` no son del formato de `version.json`. Sin formato nuevo, la release va sobre el commit de la
  versión. Una versión por vez: con un formato nuevo, los datos y la release de esa versión van antes de entregar o
  empujar la siguiente (con la 1.0.22, dos bundles empujados juntos dejaron la etiqueta sobre datos de otro formato).
  Desde la 1.0.30 (#1) la app baja los datos de `datos/<formato>/` (los copia ahí
  `scripts/carpeta_formato.py`, que corre el build); la raíz se sigue publicando para las versiones hasta la 1.0.29.
- Build: `python3 scripts/build.py`, sobre lo bajado en `work/` (sin red). Regenera `data.js`,
  `datos.json`, `docs/AUDITORIA.md`, `docs/CATALOGO.md` y `docs/COMPLETITUD.md`; para con un mensaje
  si el contenido curado (`scripts/contenido/`) no cierra con los datos. El contenido curado llega a
  los datos recién cuando corre el build: sin `work/`, se valida con `catalogo.validar` (con
  `contenido/guia.json`, por los topes), `catalogo.validar_glosario`, `catalogo.validar_valor` (la
  tabla de valor de los equipos), `fuentes.validar_contenido` y `python3 scripts/guia_corta.py` (la Guía);
  `scripts/contenido/liderazgos_api.json` lo valida `liderazgos.validar` contra las tablas de la API
  (sin `work/`, con el `MFF_TABLAS` de data.js: `liderazgos_api/prueba.py`).
- Pruebas: en `pruebas/` desde el 9 de octubre de 2026 (#31); cómo correrlas y cuáles no corren solas, en
  `pruebas/LEEME.md` (`./pruebas/correr.sh`, `MFF_DATOS` para datos armados con el build). Son scripts de Playwright
  contra la app servida por `desktop/lanzador.py`, con modelos de la sinergia y del puntaje escritos aparte de `app.js`.
  Lo que escriben va a `pruebas/salida/`, que git no sigue. `verif_consistencia.py` compara, para las 888 variantes, lo
  que contesta cada pantalla a la misma pregunta; tarda más de 25 min y su página llega a unos 5,5 GB: en un contenedor
  de 8 GB va sola. Las pruebas viejas que armaban datos de prueba a mano (`armar_datos_*.py`) quedaron de antes de que
  el build corriera en el contenedor: hoy se arma una carpeta con el build sobre `work/`.

## Capturas del juego

Ezequiel sacó capturas de todo el juego en dos idiomas (álbumes de Google Fotos; el número de captura es el orden en el
álbum, desde 0). No volver a pedírselas:
- Español (267): https://photos.app.goo.gl/EK155akXC5fjtSV7A — transcriptas en `fuentes/juego-es/`.
- Coreano (386): https://photos.app.goo.gl/iuuBUAvSZc3qHzx96 — transcriptas en `fuentes/juego-ko/`.
- Progresión de Galactus (84, del nivel 1 con 1★ al 80 con T4): https://photos.app.goo.gl/Q5hQWtXeubx9k85EA —
  transcriptas en `fuentes/progresion/galactus.csv` (#8). La de Mephisto, en `fuentes/progresion/mephisto.csv`.
Desde el 14 de octubre de 2026 Claude también captura el juego en LDPlayer con el control de pantalla (desde el 16, los
clics llegan: maneja él y Ezequiel no toca el juego mientras tanto). «Universo Marvel» del juego muestra a todos los
personajes con rango, nivel, maestría, categoría y potencial elegibles, y sus pegadores. Cómo se hace, lo capturado y lo
pendiente, en el doc del proyecto de Claude «claude/mff-captura-ldplayer.md»; las imágenes de cada tanda, en
`capturas-ldplayer-AAAAMMDD.zip` de la carpeta de Ezequiel.
**Índice:** `fuentes/capturas/INDICE.md` (e `indice.json`) dice qué muestra cada captura de los tres álbumes y de las
380 en inglés del 4 de octubre (que no quedaron guardadas como imagen), y dónde está su transcripción; las transcripciones
literales captura por captura del álbum coreano y de las de inglés, en `fuentes/capturas/crudo/`. Leer el índice antes de
abrir imágenes. Las imágenes (737) están en el zip `capturas-mff-*.zip` de la carpeta de Ezequiel (no en el repo):
`es/NNN.jpg`, `ko/NNN.jpg`, `galactus/NNN.jpg`, con el número desde 0.
Para bajarlas: la página del álbum trae las primeras 300 (`["AF1Qip…",["https://lh3…",ancho,alto`); el resto, con el
token `AH_uQ4…` de la página, por `photos.google.com/_/PhotosUi/data/batchexecute` (rpc `snAcKc`, `[álbum, token, null,
key]`). Cada foto en tamaño original: `<url>=w<ancho>-h<alto>`.

## Estado (11 de diciembre de 2026)

- Publicadas: de la 1.0.14 a la 1.0.40 (la 1.0.13 no se publicó; las notas de la 1.0.14 anuncian su Glosario; tampoco la
  1.0.56: las notas de la 1.0.57 anuncian sus Objetos). La 1.0.59 (formato 21), publicada (con los datos de
  «Datos actualizados 2026-11-24», e1071d1). La 1.0.60, publicada el 11 de diciembre (la release sobre 50e466c; sus
  datos, «Datos actualizados 2026-12-11», 4234376). La 1.0.61, publicada el 11 de diciembre (la release sobre
  4699630; sus datos, «Datos actualizados 2026-12-11», 0876807). La 1.0.62, sin publicar (ver su entrada). La
  1.0.26 (a65f7c4): la lista de la izquierda con la búsqueda y los filtros del roster, también en Equipos. La 1.0.27
  (3aa6beb), primera parte de #24 (la ficha): el Resumen con dónde rinde, qué le da al equipo y qué necesita arriba;
  cinco pestañas (Análisis fuera hasta #33, Progreso dentro de Armado, Más → Fuentes); las explicaciones a un «?»
  (`ayudaHtml`); strikers en una tabla con los dos sentidos.
  La 1.0.28 (4a0510f, pedido de Ezequiel sobre la 1.0.27): en Skills, cada etapa junta con su daño y sus efectos; en
  Armado, los bloques en dos columnas que se reparten la altura.
  La 1.0.29 (1f5b904, #24, Glosario e Histórico): el Glosario en dos pestañas (`ui.glTab`: los términos del juego y
  los efectos de la app), cada entrada plegada en una línea (`details.glitem`); los enlaces internos cambian de pestaña
  y abren los `details` hasta el destino. El Histórico con cada versión plegada (la primera abierta), sus notas una vez
  y una fila por personaje (`.hifila`). Sigue de #24: Modos, Tier lists, la barra de 5 secciones, avisos como estado y
  direcciones estables.
  La 1.0.30 (7281b39, #1): la app baja los datos de `datos/<formato>/`, que el build llena con
  `scripts/carpeta_formato.py`. #1 se puede cerrar.
  La 1.0.31 (15b25ec, #2): la pantalla de rescate (`/rescate`, `desktop/rescate.py`, sin app.js ni
  data.js). La página avisa el arranque (`POST /api/arranque`); el lanzador abre `/rescate` con un error o sin aviso en
  `--espera-arranque` s; desde ahí, parche, instalador, volver al programa anterior (`actualizador.volver_al_anterior`)
  y volver a bajar los datos. Prueba: `verif_rescate.py`. #1 y #2 se pueden cerrar.
- La 1.0.32 (cf45353, #32, primera tanda): las capturas del juego en español en `fuentes/juego-es/`, la tabla
  `scripts/contenido/terminos_es.json` y su validación en el build (`scripts/terminos_es.py`); el glosario, los stats de
  la guía, etiquetas de skills y efectos del catálogo con los términos del juego. #3 (notas del foro coreano) fue sin
  versión. Issues cerrados el 6 de octubre: #1, #2, #3, #24 y #32 (lo que quedó, en #41 a #45).
- La 1.0.33 (etiqueta en e7811c4, «Datos actualizados 2026-10-07»; formato 11, #32 segunda tanda, #43, #44, parte de #45): las capturas en coreano
  (`fuentes/juego-ko/`) y el resto de las de español; el vocabulario del juego en todos los textos en español (sección
  vocabulario de `terminos_es.json`, que `terminos_es.py` valida contra traducciones, contenido curado y app.js: PG,
  merma, potenciador, esquiva…; los nombres de las skills siguen siendo propios, por decisión de Ezequiel); los C.T.P. y
  los modos con su nombre del juego en español (`MFF_CTPS[].es`, `nombre_es` en modos.json); la información dudosa
  entre coreano, inglés y español en un «≠» (`scripts/contenido/dudas.json`, `scripts/dudas.py`, `MFF_DUDAS`, prueba
  `verif_dudas.py`). La primera etiqueta fue sobre el commit de la versión y publicar.yml cortó (bien): se borró y se
  puso sobre el de datos.
- La 1.0.34 (etiqueta en 816d288; formato 12, #4): el histórico con los modos de juego. `scripts/historico.py` saca de
  cada sección de las notas cuyo título nombra un modo de `modos.json` (tabla `MODOS`, expresiones sobre el título en
  inglés) un hecho «modo» con clave `modo:<id>`; las secciones de otros modos (Danger Room, Villain Siege, Legendary
  Battle…) van a `docs/HISTORICO.md`. En la app: el filtro «Personaje o modo», el tipo «Modo de juego», el nombre del
  modo lleva a Modos, y cada modo de Modos tiene su «Historial» (las 5 versiones más recientes y el botón al Histórico).
  Prueba: `verif_historico.py` (sección 7).
- La 1.0.35 (etiqueta en 4ebcc49, formato 13, #6, cerrado): la comparativa por efecto, a prueba (Ezequiel, 7 de octubre: «probemos a ver
  como queda»), según la maqueta del canvas «Rediseño MFF.ar» (artboards «Comparativa · por efecto», escritorio y celular). El número de cada efecto en los textos de
  las skills: `modelo.valores` (sin «#», ninguno; un solo «#%», ese) y los patrones sin una sola respuesta a mano en
  `catalogo.json` (`valores`); viaja en `MFF_CATALOGO.valor`. En la app, `cmpPorEfecto` (`ui.cmpVista`, por defecto
  'efecto'; la tabla de antes es «Ficha»). Prueba: `verif_cmp_efecto.py`; verif_mesa, verif_aliados y verif_consistencia
  usan la vista «Ficha» donde miran la tabla.
- La 1.0.36 (etiqueta en 02c808e, formato 14, #33 con #7): «Qué hace con sus skills». Ezequiel, 8 y 9 de octubre:
  #7 va dentro de #33; con números; medir todo (tiempo activo, daño de cada skill, PvE/PvP, rareza); en el Resumen y en
  cada skill; cortes raro ≤ 15% del roster y alto ≥ percentil 90 (con 20 o más para comparar). Lo que más vale en PvP
  (supervivencia y lo que la atraviesa) en `catalogo.json` (`pvp`), `MFF_CATALOGO.pvp`. En la app, `filasAn`,
  `analisisResumenHtml` (el bloque del Resumen) y `lecturaSkillHtml` (la línea de cada skill). «Solo en PvE/PvP»: el
  efecto tiene lectura de un modo y no del otro. Prueba: `verif_que_hace.py`. Maqueta: canvas «Rediseño MFF.ar»,
  artboards «Análisis (#33)». Sin mapear de lo que dijo Ezequiel: «penetración» y «daño que aumenta según el daño
  recibido» (no hay un efecto del catálogo que sea solo eso).
- La 1.0.37 (sin formato nuevo, 14; etiqueta en f878de4), 10 de octubre: los soportes que Leads &
  Supports no publica se derivan de la pasiva, la Tier-2 y la de uniforme de la API con la regla de los liderazgos
  (`liderazgos.partes_soporte`; Ezequiel: el caso fue la reducción del daño reflejado de Molecule Man): 13 derivados, 8
  sin derivar con su motivo; la correspondencia se aprende solo de los liderazgos, y lo de a mano acepta `signo` -1 y
  `requisitos` (el Tier que pide un soporte: Molecule Man, Tier-3, por la ficha del foro y Ezequiel). Los
  155 «Give Power» sin tiempo publicado van sin tiempo (`skills_api.SIN_TIEMPO`; Ezequiel: «son constantes... ponelas
  sin tiempo»): las fichas de las notas del foro nunca dicen ese tiempo (110 casos leídos). Mismo día, sin versión:
  #26 (marcadores: el mismo par en otro orden no difiere, la Tier-2 de Joaquin Torres a t2, la plantilla saca las filas
  vacías resueltas, los avisos de soportes una vez) y el build con los cambios de Leads & Supports del 10 de octubre
  (restricción "None", Annihilus por su retrato). #11 queda para el issue de los equipos de la cuenta (Ezequiel).
  Mismo día, con las fichas de skills de las notas de los dos foros (inglés y café coreano; Ezequiel: «Lo que puedas
  completar con esa información, completalo»): 41 marcadores a `marcadores.csv` (ahora con `fuente`), los códigos en
  lugar de nombres (`scripts/codigos.py`, `contenido/codigos.json`, el efecto lleva `cn`), los «Target ID»
  (`contenido/objetivos_juego.json`), el «Give Power» de Sentry — Thunderbolts* (`otorga`) y la pasiva de uniforme de
  Jewel (`contenido/skills_juego.json`, la skill lleva `j`, la app la marca «según el juego»). Lo que quedó, con lo que
  dicen las fichas, en la planilla `mff-faltantes-20261010.xlsx` de la carpeta de Ezequiel (fuera del repo).
- La 1.0.38 (formato 15; etiqueta en 85ec867, «Datos actualizados 2026-10-10»), 10 de octubre: la pasiva del artefacto exclusivo
  también en Skills (`skillArtefacto`; Ezequiel: «Ponelo en Skills, y no lo quites de armado») y el filtro del roster «Su
  artefacto da» (`filters.art`, `artefactoDa`) con las categorías del índice sobre los stats de cada artefacto
  (desde la 1.0.39, `MFF_ARTEFACTOS[].fx`: `contenido/artefactos_stats.json`, una regla por forma de línea;
  `fuentes.efectos_artefacto` para el build si una línea no tiene regla). Las categorías no cubren varios stats de artefactos (daño a villanos,
  héroes y jefes, crítico, esquiva, curación…): no se pueden filtrar todavía. Prueba: `verif_artefacto.py`.
- La 1.0.39 (formato 16; etiqueta en 5993ce2, «Datos actualizados 2026-10-13»), 11 de octubre: la vista «Por potenciador» de Comparar
  (`cmpPorPotenciador`, `ui.cmpVista` 'pot'; Ezequiel: emparejar el tipo de potenciador, de dónde sale en un tooltip, la
  suma si más de una fuente da lo mismo y al pie a quiénes les llega; decidió: tercera vista, las cuatro fuentes, la suma
  con la regla del catálogo y el pie con los personajes del roster). Las fuentes: el análisis de las skills (lo que va
  al equipo desde la Leader Skill es el liderazgo y desde una pasiva el soporte; no se suman además los de Leads &
  Supports, que son lo mismo) y el artefacto (`MFF_ARTEFACTOS[].fx` con el marcador de su número y `.a`, a quién se
  aplica). `acumula` en cada efecto del catálogo a favor: de los stats donde ya estaba y 29 nuevos con la regla de
  Ezequiel (estadísticas se suman, habilidades una vez), sin confirmar uno por uno. La ventana de aliados acepta un grupo
  sin objetivo de las skills (`ui.aliados` = { r, tg }, `verGrupo`). Prueba: `verif_cmp_pot.py`.
- La 1.0.40 (formato 17; etiqueta en 6ff97db, «Datos actualizados 2026-10-13»), 13 de octubre: **contenido propio** (Ezequiel: «me
  gustaría poder empezar a generar mi propio contenido y luego apoyarme en thanosvibs como confirmación»).
  `fuentes/propio/` (personajes, cambios, uniformes, versiones, instintos, skills por retrato con `desde` y `slots`,
  artefactos, C.T.P.s y retratos, en las formas de la API de thanosvibs, con `fuente` y `sin_confirmar`) y
  `scripts/propio.py`, que el build corre primero: lo pone sobre `work/` (lo propio manda; `_propio.tv` guarda lo de
  thanosvibs y se deshace al volver a correr) y compara con thanosvibs cuando lo publica (`work/propio.json`,
  `docs/AUDITORIA.md` sección 13). Los retratos propios, de `fuentes/propio/retratos/` (`images/propio/`). En la app, la
  marca «propio» (`pr`, `propioTag`). Primera carga: la actualización del 14 de octubre de 2026 de las notas de los dos
  foros (Agatha Harkness, Wiccan — Young Avengers, Morgan Le Fay — Classic, las Tier-4 de Wiccan y Morgan, el artefacto
  de Morgan cambiado, el C.T.P. de Ascenso sin nombre en español, Onslaught en modos.json). Prueba: `verif_propio.py`.
  Pendiente: los nombres en español de las skills nuevas y del C.T.P. (con el juego en español), los stats base y la
  progresión, el nivel 90 de Spider-Man y Ghost Rider (la app no tiene dónde mostrarlo) y la regla de Onslaught en los
  equipos (hoy solo está escrita en Modos). `verif_historico` falla en celular por la barra de arriba (no por esto).
- La 1.0.41 (formato 18; etiquetada en e8fccfc, el commit de datos), 13 de octubre, #25: el soporte va en la skill con el
  nombre que le da Leads & Supports solo si esa skill lo da (`skillDeSoporte`, `daSoporte`: Polaris — Uncanny X-Men;
  prueba `verif_soporte_skill.py`), y Alliance Battle tiene su contexto de C.T.P. (`ctp` «abx» en modos.json,
  `guia_armado.CTP_ABX` → `MFF_GUIA_ARMADO.leyenda.abx`, `ctpsAbxHtml`: Rage, y Judgement reforjado en su lugar; prueba
  `verif_ctp_abx.py`). Las combinaciones de la ficha siguen con sus C.T.P. en la ventana «Por qué y C.T.P.» (decisión del
  4 de octubre). El tercer punto de #25 (las casillas de las combinaciones) queda para #34 (Ezequiel). Fallan desde antes
  de esto, por los datos: `verif_mesa` (la cuenta de la lista), `verif_porque` 4a (el líder del caso) y `verif_contexto`.
- La 1.0.42 (sin cambio de formato; etiqueta en b1d069f), 14 de octubre: el anti-mermas del efecto
  de uniforme de Morgan le Fay. Fallen Soul: la API publica «Give Power» sin la etapa que se activa; va lo del juego
  (`skills_juego.json`, fuente `foro-1770940`). Classic: la recarga es solo de la parte que se activa
  (`liderazgos.partes_soporte`). «Qué hace» (`cuandoAn`): lo que se activa dice cuándo y su recarga, no «Siempre activo».
  Prueba: `verif_anti_mermas_morgan.py`. Pendiente: otras skills de la API que terminan en «Give Power» (unas 115 en
  `work/skills_api`, la mayoría con el efecto en la misma etapa) pueden tener el mismo hueco; sin revisar contra el juego.
- La 1.0.43 (sin cambio de formato, 18; etiqueta en 8b4a45e), 16 de octubre, #8: la progresión de
  Agatha Harkness (`fuentes/progresion/agatha.csv`: nivel 1 de 1★ a 6★ en categoría 1 y el máximo de las categorías 2
  a 4), de «Universo Marvel» con LDPlayer. El build no la lee: sin cambio visible en la app. Las habilidades de pegador:
  thanosvibs publica el Nv. 1 y las fichas del foro el Nv. 6 (Wiccan Nv. 6 en el juego da lo de la ficha; Agatha y Morgan
  sin pegador, lo de thanosvibs) [Probable]; Ezequiel: se usan las habilidades de mayor nivel, como lo propio. Stats de
  nivel 1 que faltan (wiki y capturas): 109 personajes, en `poder-faltan-stats-base-20261016.csv` de su carpeta.
- La 1.0.44 (sin cambio de formato, 18; etiqueta en a8c5b9f, el commit de versión de un bundle anterior que quedó
  fuera de main: mismo código que 6f0f7bb, solo cambian dos líneas de fecha de los datos), 16 de octubre: Agatha Harkness,
  Wiccan — Young Avengers y Morgan le Fay — Classic con el retrato de thanosvibs, que ya los publica con el fondo
  transparente de los demás (los de la ficha de la nota eran blancos; Ezequiel). Un retrato propio
  (`fuentes/propio/retratos/`) va solo mientras thanosvibs no publica el suyo; hoy no queda ninguno.
- La 1.0.45 (sin cambio de formato, 18; etiqueta en 4a9dc92), 16 de octubre, #17 (el instinto): la
  app toma el instinto de thanosvibs (`instinct`), que desde octubre de 2026 lo publica para los 291; la wiki queda en la
  auditoría (sección 3). En el juego (Universo Marvel) coincide en los 21 leídos salvo Destroyer (Destrucción, no Orden),
  que va como cambio propio (`fuentes/propio/personajes.json`, fuente `juego-universo-es`). Los 15 sin dato ya lo tienen.
  Visto de paso: el juego pone a Falcon (Sam Wilson) en el bando Superhéroe y thanosvibs en Supervillano; sin tocar.
- La 1.0.46 (sin cambio de formato, 18; la etiqueta va sobre el commit de versión), 27 de octubre: el parche del 27 de
  octubre de 2026 como contenido propio (notas foro-1897450 y cafe-3188979): los uniformes Dormammu <The Living Dark Planet>
  (`dormammu2`) y Clea <Death of Doctor Strange> (`clea1`), la Tier-4 de los dos (striker de Lv.6 en todos sus retratos), el
  artefacto de Dormammu (Lord of Chaos) y la 12.3.5 dentro de la 12.3 (`propio.py` acepta `dentro`: un parche de mitad de mes
  va como pote de su versión mayor, como en thanosvibs). Retratos propios de los dos uniformes, de las fichas sin el fondo
  blanco, hasta que thanosvibs publique los suyos. Pendiente: el nivel 90 de Dormammu (como el de Spider-Man y Ghost
  Rider, la app no tiene dónde mostrarlo) y los valores mínimo y medio del C.T.P. de Ascenso brillante (la app muestra los
  máximos, que no cambian).
- La 1.0.47 (sin cambio de formato, 18; la etiqueta va sobre el commit de versión), 27 de octubre: el daño se lee como en
  el juego, el elemento y de qué ataque sale (Ezequiel: «flame damage of energy attack» es daño de fuego que sale del
  ataque de energía; es un dato de todo el daño elemental). `traducciones/efectos.json`: «Daño de fuego: 65% del ataque de
  energía»; el tipo (físico o de energía) entre paréntesis solo si no es el del ataque. `traducciones/elementos.json`:
  «Fuego (energía)». Y el liderazgo de Dormammu — The Living Dark Planet es el de la ficha (Supervillanos, +60% a los
  Superhéroes, como Damnation), no el de la base (+24% de defensas a todos), con su marcador (id propio 991160201). La
  12.3.5 queda confirmada por los nombres de archivo de la nota coreana («V1235_…»).
- La 1.0.48 (sin cambio de formato, 18; la etiqueta va sobre el commit de versión), 27 de octubre: la ayuda (Ezequiel). Un
  botón «Ayuda» arriba, global y activado por defecto (`U.prefs.ayuda`): desactivada, se ocultan los «?» y el tooltip.
  Activada y con mouse, pasar por el nombre de una skill dice qué hace (sus efectos, a quién, la lectura) y por la
  etiqueta de un efecto, qué es (el término del glosario o su grupo) (`ayudaFlotanteHtml`, `#flotay`). El clic abre el
  «Cómo funciona», que ahora es una ventana modal centrada con fondo (en el celular, la hoja de abajo), también desde la
  comparativa en «Ficha» (nombre de la skill y cada efecto; `ui.tip` lleva la clave de la variante). El «?» se ubica con
  `ubicarFlotante`: antes se abría siempre hacia abajo y cerca del borde de abajo quedaba fuera de la pantalla (lo que
  vio Ezequiel en la comparativa). Y el roster se ordena por defecto por «Lanzamiento», lo más nuevo primero (la fecha
  del hecho «personaje» o «uniforme» del histórico; lo creado a mano va primero); una capa que ya guardó otro orden lo
  conserva. Las pruebas que buscan la base de un personaje con muchos uniformes eligen «Nombre». Pruebas:
  `verif_ayuda.py`, `verif_tooltip_skill.py` (la ventana modal) y `verif_tooltip_todas.py` (también los tooltips; una
  página por tanda: en una sola el renderer se queda sin memoria con 8 GB, también con la app de antes). Visto al
  correr todas con los datos de la 12.3.5 y sin relación con esto (fallan igual con la 1.0.47): `verif_analisis` (un
  texto sin clasificar en 24 variantes; resuelto en la 1.0.49), y fallas de entorno o de datos en cierre, contexto,
  ctp_equipos, dudas, filtros_cobertura, glosario, guia_*, historico, otorga, porque, programa y ultimo_uniforme.
- La 1.0.49 (sin cambio de formato, 18; la etiqueta va sobre el commit de versión), 28 de octubre: sin recarga (la fuente
  pone 0 s), la skill es constante y no se dice nada (Ezequiel: «Recarga: no tiene (la fuente pone 0 s)» sobra;
  `recargaTxt` da null). thanosvibs cambió la etiqueta de la descripción 433 a «Excluding bosses, ignores enemy's basic
  damage decrease» (como el juego desde el 27 de octubre): el catálogo la toma (`verif_analisis` vuelve a pasar) y la
  pasiva de Agatha va con ese texto. `historico.armar` corta el build si una variante no tiene su llegada con fecha (el
  orden por lanzamiento la necesita). Y lo que se escapó en la 1.0.48: el botón de la skill se busca al cerrar el «Cómo
  funciona» (`disparadorTip`, `tipAbierto`), el tooltip se va al salir de la ventana y al desplazar solo si el mouse ya
  no está encima, los «?» se reubican al cambiar el tamaño, y la letra del nombre de la skill en la comparativa.
- La 1.0.50 (sin cambio de formato, 18; la etiqueta va sobre el commit de versión), 28 de octubre: comparar desde la
  ficha pone primero las versiones de ese personaje (Ezequiel: «cuando estoy en Dormammu, para comparar prefiero no
  tener que buscarlo»): `ui.pickDe`, `pickPrimero` en `rosterData`, con aviso arriba de la lista; no filtra, y sin otras
  versiones la lista queda igual. Prueba: `verif_comparar_ficha.py`.
- La 1.0.51 (sin cambio de formato, 18; la etiqueta va sobre el commit de versión), 2 de noviembre: revisión del código.
  Fuera lo que no se usaba (tres funciones y tres textos de app.js, imports de scripts que pyflakes marca), Dormammu
  <The Living Dark Planet> y Clea <Death of Doctor Strange> con el retrato de thanosvibs (ya los publica; salen de
  `fuentes/propio/retratos/`), y pruebas al día: `verif_consistencia` (una skill constante no dice recarga en ningún
  lado) y las de la guía de armado (leen la versión y la fecha de la copia en uso). Corridas todas con los datos del 2
  de noviembre: fallan lo mismo que con la 1.0.47 (datos o entorno: cierre, contexto, ctp_equipos, dudas,
  filtros_cobertura, glosario, guia_ficha y guia_ajustes (el bloque de Cynicalex ya no está en el Resumen), historico
  en celular, marcadores (la tabla vacía de A0), mesa, otorga, porque, programa, ultimo_uniforme, y guia_aceptar 15: la
  guía tiene 290 de 291 personajes), más formato e imagenes, por la carpeta de datos armada a mano. La investigación de
  cómo calcula el juego el daño (lo que se sabe, lo que no y cómo medirlo en LDPlayer), en el doc del proyecto de
  Claude «claude/mff-modelo-combate.md».
- La 1.0.52 (sin cambio de formato, 18; la etiqueta va sobre el commit de versión), 12 de noviembre, **a prueba**: pedido
  de Ezequiel («decime cómo podemos mejorar la interfaz... una mejor visual de las habilidades... formas de comparar en
  un mismo personaje entre uniformes... que me proponga metodologías de comparación... Valida la lógica de navegación
  de toda la aplicación, es necesario que tenga sentido cada botón y su funcionalidad... Separa el armado de mi propia
  cuenta de lo demás del juego»). Es parte de #41 (la barra con «Mi cuenta»); de #41 quedan agrupar Tier lists,
  Glosario e Histórico en «Referencia» (no se hizo: suma un clic), los avisos como estado y las direcciones estables.
  - **Mi cuenta aparte.** La barra en dos grupos (`renderNav`: `VISTAS_ROSTER`, `VISTAS_CUENTA`): el juego y, con su
    color (`--cuenta`), «Mi cuenta» y «Mesa». La mesa se ve solo abierta (`U.prefs.mesa`, `mesaVisible()`) o en Mi
    cuenta › Equipos; cerrada no hay «Poner en la mesa» ni «+» en la lista (`.trabajo.sin-mesa`). La bandeja de comparar
    va aparte (`bandejaVisible()`, `bandejaHtml()`), en el roster y en la ficha; elegir para comparar (`ui.pickMode`) se
    apaga al pasar a otra sección (en `render`), y lo elegido queda. Vista `cuenta` (`ui.cuentaTab`, `CUENTA_TABS`; Equipos y el editor
    son vistas propias con la misma sub-barra, `cuentaCabHtml`): resumen, progreso, personajes propios, atributos
    marcados y Mi capa (exportar, importar y borrar salieron de Ajustes). «Mi cuenta» de la barra abre siempre el
    resumen. La ficha tiene la pestaña `cuenta` (`fichaCuenta`): tus equipos y «cómo entraría» (`equiposTuyosHtml`,
    antes en Equipos), tu progreso (antes en Armado), atributos marcados y tus cambios, con «Marcar atributos» y
    «Editar» (que salieron de la cabecera de la ficha). El «Por qué» de «cómo entraría» (`t|…`) es vigente en esa pestaña.
  - **Skills: el kit de un vistazo** (`kitDe`, `difSkill`, `kitVistazoHtml`): una fila por skill con su daño, su parte
    del total, cada cuánto y sus efectos por destino, con «Comparar con» otra versión (`ui.kitCon`: suma, cambia, pierde).
    La etiqueta de cada efecto del detalle lleva el color de su destino.
  - **Comparativa: «Cómo compararlos»** (`metodosCmp`, `cmpMetodosHtml`): `ui.cmpVista` es el método (kit, efecto, pot,
    pvp, listas, ficha; null = el sugerido, que se fija al pintar); `goCompare` lo vuelve a null. Nuevos: skill por skill
    (`cmpPorKit`, con referencia `ui.cmpRef` y «Solo lo que cambia» entre versiones de un mismo personaje), en las listas
    (`cmpEnListas`, con el rol de `rolEn`) y para PvP (`pesaEnPvp`). «Comparar sus versiones» en la ficha
    (`cmpVersiones`) y el desplegable de versión en cada columna (`cmpCabHtml`, `cmpVersion`).
  - **Tier lists de lectura** hasta «Editar listas» (`ui.tlEditar`): sin editar, una entrada abre su ficha.
  - **Arreglos** encontrados al revisar: la ficha de un personaje creado a mano no abría desde #33 (`analisisDe`: sin
    retrato, análisis vacío); «MAYOR» de la comparativa trataba lo de una pasiva sin condición como «sin duración»;
    «Ult 0%» sin dato de carga (`cargas` da null); la tabla de topes se salía en el celular (`.stagewrap` sin regla); y la
    traducción del efecto del striker de Dormammu.
  - Pruebas nuevas: `verif_cuenta.py`, `verif_kit.py`, `verif_cmp_metodos.py`, `verif_tl_editar.py`. En el arnés,
    `ir_a_equipos(pg)` y `abrir_mesa(pg)`. `verif_filas.py` y `verif_export_viejo.py` corren una app vieja y quedan como
    estaban. Corridas todas (85) con los datos del 2 de noviembre: 54 sin fallas; las demás fallan lo mismo que con la
    1.0.51 (datos o entorno: cierre, contexto, ctp_equipos, dudas, filtros_cobertura, formato, glosario, guia_aceptar,
    guia_ajustes, guia_ficha, historico en celular, marcadores, otorga, porque, programa, ultimo_uniforme, y las que
    piden otro armado: actualizacion_real, export_viejo, filas, parche_1xx, wine). `verif_mesa` vuelve a pasar (tenía
    escrito «de 888»). `verif_tooltip_todas` recorre también los efectos del kit: 77.138 tooltips por idioma, sin errores.
  - Visto y sin tocar (a decidir): entre el roster y la comparativa, «Comparando» sigue encendido después de abrir la
    comparación (de vuelta en el roster, tocar una tarjeta la elige en vez de abrirla hasta apagarlo); la activación «al
    tener menos de un {0}% de PG» sale así de la fuente; «Refleja daño» de Dormammu (Activa 4) figura como «para el
    equipo» en el análisis; y el tiempo activo de «Qué hace» sigue dividiendo por la recarga base (ver el doc del modelo).
  - El relevamiento de tier lists y opiniones de otras comunidades (inglés, coreano, chino, japonés y más: qué hay, con
    qué criterios comparan y qué dicen de cómo funciona el juego, con lo que choca con nuestro modelo), en el doc del
    proyecto de Claude «claude/mff-tier-lists.md». Lo más útil: la planilla coreana «정보 공유», que se puede leer por
    programa (prioridad de C.T.P. y de artefacto por personaje, corredores de Alliance Battle).
- La 1.0.53 (formato 19; la etiqueta va sobre el commit de datos), 17 de noviembre de 2026:
  - **La actualización War of Kings (12.4) como contenido propio** (notas foro-1897819 y cafe-3190031, que se suman a
    `fuentes/foro` y `fuentes/cafe`): Vulcan <War of Kings> (nativo de Tier-3), Lilandra <Majestrix Lilandra> (nativa de
    Tier-2) y Deathbird <Uncanny X-Men>, personajes nuevos con sus fichas, la definitiva de Tier-3, el striker de Tier-4 (Lv.6)
    y sus artefactos (Lv.4). La ficha de Deathbird no llegó con las imágenes pegadas, pero está en la nota del foro: va
    completa (sin confirmar, como los otros dos, retrato, id, origen, habilidad de jefe mundial, striker y resistencias; y su
    categoría nativa, Tier-1). La 12.4 («War of Kings»; el número, sin confirmar) entra como versión. Sin retrato: un propio
    que thanosvibs no publica va sin imagen («SIN RETRATO»; antes pedía una de thanosvibs que daba 404). En notas de lo
    propio: el requisito de Vulcan («False Emperor»), el nivel 90 de Hulk y Vulcan y los stats básicos máximos de Lilandra
    (2848/1893/1802/6951; ni la app ni la fila de la API tienen dónde). El sangrado de Lilandra que también baja el índice de
    recuperación va como un solo efecto (la API no tiene uno para bajarle la recuperación al rival). Vulcan: su liderazgo
    tiene dos partes (aliados al estar mermados; él) y no se deriva (docs/AUDITORIA.md lo lista).
  - **Cromos de cómic** (#35; Ezequiel: «Arma un modulo sobre cromos donde pongas todos los cromos con sus caractaristicas y
    en lo que respecta la cuenta personal poder anotar los cromos que tengo en sus dos sets»). `fetch_all.py` baja
    `/api/cards` (112) y sus imágenes; `scripts/cromos.py` arma `MFF_CROMOS` (fijas, cinco opciones por grado, activaciones,
    tipos, colecciones) con `scripts/contenido/cromos.json` (cómo se lee cada texto; lo que no está corta el build). «Rare?»
    va como Raro marcado dudoso. Los cinco de War of Kings, propios (`fuentes/propio/cromos.json`, por nombre), con los
    valores de la nota a la máxima calidad y grado (solo ellos tienen valores), la colección (los 5 en Mítico, +3% de índice
    de recuperación) y que el #1 no acumula su activación de ataque de energía. La sección «Cromos» (en el grupo del juego):
    «Da este stat» (fijo, posible o cualquiera), tipo, activación y búsqueda; cada cromo dice en qué mazo tuyo está. Mi
    cuenta › Cromos: los dos mazos («Mazo de cromos» en el juego) de 5 lugares (`U.cromos.mazos`, {id, op}; la capa los
    valida al cargar e importar), la opción de cada grado y qué cubre cada mazo, sin sumar porcentajes. Un cromo va una vez
    por mazo: la guía del juego en inglés (captura 57: «Only one of a card type can be equipped at a time») y en coreano.
    Arreglo de paso: importar otra vez el mismo archivo después de que no entró.
  - Pendiente: el cromo Premium Fantastic Four (1961) #49 (la nota lo nombra sin opciones); el tipo de los War of Kings #3 a
    #6; «CROWD CONTROL TIME» de los cromos nuevos y «DEBUFF DURATION» de los de thanosvibs son probablemente el mismo stat
    (van aparte); los valores de los demás cromos; cómo pesan los cromos en los equipos (#34). Los cinco cromos y los tres
    personajes, hasta que thanosvibs los publique (la auditoría compara).
  - Pruebas nuevas: `verif_cromos.py`, `verif_cuenta_cromos.py`; `verif_propio` con los tres personajes; `verif_cuenta` con
    la pestaña y la barra nuevas; `verif_historico` espera el desplazamiento suave (con la 12.4, el modo más reciente es Epic
    Quests). Corridas con los datos armados el 17 de noviembre (formato 19): sin fallas propio, cuenta, cuenta_cromos,
    cromos, analisis, atras, capa, datos, ficha, kit, artefacto, cmp_pot, que_hace, modos_juego, mesa, ayuda, humo y
    tooltip_todas (77.416 tooltips, sin errores). Fallan igual que sin estos cambios (la 1.0.52 con sus datos del mismo
    `work/`): historico en celular, tooltip_skill (Angela — Asgard's Assassin, «abrir no mueve la página») y dudas; glosario
    falla a veces por un 409 de la bajada de imágenes (los íconos de artefacto que thanosvibs no publica). formato e imagenes
    piden los datos del repo, que siguen en el formato 18 hasta correr el workflow.
- La 1.0.54 (sin cambio de formato, 19; la etiqueta va sobre el commit de versión), 17 de noviembre de 2026: **el recorrido
  guiado** (Ezequiel: «Ok, ahora empiezo a necesitar una opcion para poder enseñar a utilizar la aplicacion... Es decir, la
  primera vez que lo abris y, si presionas el boton, te aparece un tutorial de cada area de la aplicacion explicando que
  cosas ver y como verlas.»). Hasta ahora la usaba solo él: es para mostrársela a alguien que no la conoce.
  - **El botón.** «Recorrido», en la barra junto a «Ayuda», arranca el tramo del área en la que se está, con lo que se tiene
    abierto (el personaje de la ficha, los comparados); «Otras áreas» ofrece cada una y el recorrido completo, que navega
    solo de un área a otra (fuera de su área, la ficha de Thor y la comparación de Hulk y Wolverine: `RECORRIDO_EJEMPLO`).
    Ajustes cuenta como la barra; Equipos y el editor, como Mi cuenta.
  - **Los pasos.** Una sola tabla, `RECORRIDO`: once tramos y 49 pasos (barra 6, Roster 5, Ficha 9, Comparativa 3, Tier
    lists 3, Modos 3, Cromos 3, Glosario 3, Histórico 3, Mi cuenta 8, Mesa 3), cada uno con el selector de lo que señala
    (`data-rec` donde no había una clase estable), la clave de sus textos (`rc_<área>_<paso>_t` y `_x`, es y en) y la
    pantalla que pide (`ui`). Cada paso resalta su elemento (`#rc-luz`) con la tarjeta al lado (`ubicarFlotante`; en el
    celular, la hoja de abajo, y la página deja lugar abajo para subir lo que está al final): título, qué mirar y cómo
    llegar, «Paso n de m», Anterior, Siguiente, ← y →, Esc y tocar afuera para salir (como el «Cómo funciona»); el foco
    queda en la tarjeta (`atraparFoco` recibe la ventana) y vuelve a «Recorrido» al salir. Si el elemento de un paso no está
    en la pantalla (el roster sin resultados), la tarjeta lo dice, al centro y sin resaltar, y se sigue.
  - **No toca nada tuyo.** Lo que abre es estado de pantalla (`ui`): cada paso parte de cómo estaba la pantalla al empezar
    (`restaurarUi`) y al salir vuelve a eso, a la misma altura; no guarda la capa, ni la mesa, ni la bandeja de comparar.
    Mientras está abierto no se anota el historial (`anotarLugar`, `sincronizarLugar`): «Atrás» del navegador lo cierra y va
    al lugar anterior, como siempre. El fondo tapa la página: el tooltip de la ayuda no se abre debajo, y con el «Cómo
    funciona» abierto no se llega al botón (tocar afuera solo lo cierra). Cambiar de idioma no es parte del recorrido.
  - **La primera vez.** Sin capa guardada (`/api/capa` sin archivo) sale una bienvenida: «Empezar el recorrido» (el
    completo) o «Ahora no» (también Esc o tocar afuera); las dos guardan la capa, y con capa no vuelve a salir. Una capa ya
    guardada (la de Ezequiel) no la ve al actualizar, sin marca nueva ni compatibilidad. No sale en la pantalla de datos ni
    en la de error (ahí no se pinta la app). Las pruebas arrancan con una capa vacía guardada (`carpeta_datos()`;
    `primer_uso=True` es sin capa) y las que arman su carpeta también (verif_datos, verif_imagenes, verif_paginador,
    verif_servidor_caido).
  - **Arreglos de paso**, que encontró el recorrido en el celular: tres cosas desbordaban el ancho de la página (las
    casillas de cobertura de las combinaciones, la activación larga de una skill y el selector del Histórico) y, con eso, el
    navegador agrandaba la página y la hoja de abajo (del recorrido y del «Cómo funciona») quedaba fuera de la vista.
  - Pruebas: `verif_recorrido.py` (primer uso, capa existente, el botón en cada área, el completo en escritorio y celular
    con cada paso a la vista, volver como estaba, teclas, un paso sin su elemento, «Atrás», convivencia, inglés). Corridas
    con los datos armados el 17 de noviembre: sin fallas recorrido, humo, ayuda, atras, capa, cuenta, cromos, cuenta_cromos,
    ficha, mesa, datos, historico (vuelve a pasar en celular), modal, cmp_metodos y servidor_caido. Fallan igual que sin
    estos cambios: tooltip_skill (Angela, «abrir no mueve la página») y kit (Cyclops, Definitiva: «63%» contra 62 del
    modelo, con estos datos). paginador falló 1 de 3 veces por un 409 de la bajada de imágenes ya en curso (el de glosario:
    la segunda página la pide mientras sigue la de la primera); sin estos cambios pasó las 5 veces que se corrió.
  - Pendiente / a decidir: los textos de los pasos los corrige Ezequiel (están en `T`, `rc_*`). En el celular, un elemento
    más alto que el lugar sobre la hoja (el primer bloque del Resumen) queda con su comienzo a la vista y el resto debajo
    de la hoja. Otra cosa que desborde el ancho en el celular vuelve a sacar la hoja de la vista (se encontraron tres; no se
    revisaron todas las variantes). Los personajes de ejemplo se nombran en `RECORRIDO_EJEMPLO`: si faltan en los datos, el
    recorrido de otra área corta con un error.
- La 1.0.55 (sin cambio de formato, 19; la etiqueta va sobre el commit de versión), 18 de noviembre de 2026: **retratos
  temporales** de Vulcan, Lilandra y Deathbird (Ezequiel: «Podes poner lso retratos temporales? Mientras esperamos lso de
  Thanso Vibs?»; thanosvibs sigue sin publicarlos). `fuentes/propio/retratos/{vulcan,lilandra,deathbird}.png`: la celda
  «Hero Image» de la ficha de cada uno en la nota foro-1897819 (155 px, la más grande de la nota; la ruta sin «thumbnail»
  da 403), agrandada a 256x256 y con el fondo blanco transparente (relleno desde los bordes, los huecos encerrados
  elegidos a mano, alfa del borde por mezcla con el blanco y color descontaminado). Más blandos que los de thanosvibs
  por el agrandamiento. Sin código nuevo: el mecanismo de la 1.0.40 (`_core.retrato`, `propio.py`, `imagenes.origen`).
  Son temporales: cuando thanosvibs publique los suyos, se sacan de `fuentes/propio/retratos/` (a mano, como en la 1.0.44
  y la 1.0.51: mientras el archivo esté, manda el propio). Llegan a la app con el workflow de datos. Pruebas:
  `verif_propio` (los tres con su retrato, que carga sin 404) y `verif_imagenes` (los retratos propios desde el origen
  falso, no desde GitHub). Corridas con los datos armados el 18 de noviembre: sin fallas propio, imagenes, humo, ficha,
  recorrido y ayuda. Pendiente: los íconos de los tres artefactos (la nota los trae, pero lo propio no tiene dónde
  ponerlos: haría falta código, como `images/propio/` para los retratos).
- La 1.0.56 (formato 20; **no se publicó**: su workflow de datos falló el 19 de noviembre y no tiene etiqueta; sale con la
  1.0.57, que la lleva en sus notas), 18 de noviembre de 2026: **Objetos** (Ezequiel: «Por otro
  lado, ademas de la parte de cormos... Arma un modulo para * CTPs, donde este el detalle. * Bendiciones de Odin * Javis *
  Emblemas * Sets de Iso e ISOs»). Como Cromos: una sección de consulta por sistema, con todo el detalle que dan las fuentes.
  - **La entrada.** «Objetos» reemplaza a «Cromos» en el grupo del juego (decisión de quien coordinó: cinco entradas más no
    entran). El nombre es el del glosario de objetos del juego en español (capturas 116 a 162), el único que nombra a todos
    (ISO-8, cromos, equipo personalizado, uru encantado, datos de emblema y de JARVIS); «Crecimiento de equipo», la sección de
    la guía, no tiene los emblemas y «equipo» ya es otra cosa en la app. Sub-pestañas, con la sub-barra de Mi cuenta
    (`subBarraHtml`, ahora de las dos; la de Objetos con el color del juego): C.T.P., ISO-8, Bendiciones de Odín, Emblemas,
    J.A.R.V.I.S. y Cromos (la vista de la 1.0.53, adentro tal cual; Mi cuenta › Cromos no cambia). `ui.objTab` va en el
    historial (`fotoLugar`/`popstate`); cada elemento es un `details.glitem.objitem` (las entradas del Glosario) y lo abierto
    sigue abierto al repintar.
  - **Las fuentes.** C.T.P.: `/api/ctps`, lo que ya se bajaba y el build tiraba (`MFF_CTPS[].op`: opción bloqueada y las dos de
    reforja con los valores de normal, poderoso y brillante; `.obt`: de dónde se consigue cada grado), traducido por patrón
    con el vocabulario de las fichas del juego (`traducciones/ctp_opciones.json`; los patrones que ya tenían los artefactos
    valen los de ellos: un texto, una traducción, y si no el build corta). Bendiciones de Odín: `/api/odins-blessings` (17,
    con valor, bono de amplificación y total por stat, como su página; color, forma, de dónde caen). Emblemas: `/api/emblems`
    (63), `/api/emblems/static` (el modo de cada colección, cómo se consiguen: así los lee su página) y `/api/emblems/levels`
    (estrellas y costo de cada nivel); los íconos, de `/_game-assets/ui_item/` (`images/emblemas/`). Sets de ISO-8: la tabla
    «ISO SET BONUS» de la página ISO-8 de la wiki (`work/wiki_iso.json`; thanosvibs no tiene API de ISO-8), 26 sets; las
    piedras, las de `guia.json`; los sets de la guía y de la leyenda de la guía de armado tienen que estar en la wiki y cerrar.
    J.A.R.V.I.S. (#37: el alcance de esta versión es de consulta): `fuentes/objetos/jarvis.json`, de la nota del 2 de
    septiembre de 2026 que lo introdujo (foro-1895951; la lista de los 27 chips es una imagen de la nota, transcripta tal
    cual), la del 14 de octubre (foro-1896956) y la guía del juego. `scripts/objetos.py` arma `MFF_OBJETOS` con
    `scripts/contenido/objetos.json` (cómo se lee cada texto; lo que no está corta el build) y las notas de cada sistema con su
    fuente. El nombre en español de seis piedras y de Fuerza del Hulk cabreado, de las capturas 246 y 247.
  - **Lo dudoso.** «Advanced» de thanosvibs va como «De lujo» marcado dudoso (la guía del juego dice «Luxury», y en español
    «de lujo», en ese lugar de la lista). Healing Factor: la wiki escribe «Crowd Control Time ↑», y «↓» en los demás. Los
    valores de los sets son los de la wiki, que no dice a qué rango ni despertar corresponden (la página lo dice). El C.T.P. de
    Ascenso sigue propio, ahora marcado y sin ícono (thanosvibs no lo publica: pedía uno que daba 404).
  - **Enlaces.** El nombre de un C.T.P. (`ctpDetalle`, `ctpCorto`, `ctpFilaIdeal`: la ficha, Modos, Alliance Battle, las
    tarjetas de equipo) y el de un set de ISO-8 (la ficha › Armado, Modos › Armado) llevan a su detalle (`verObj`), con
    «Atrás». Los de los emblemas y J.A.R.V.I.S. a sus modos (`modoLink`, también el del histórico). Todos son `button.objlink`.
  - **Recorrido.** El tramo «Objetos» reemplaza al de Cromos: un paso por pestaña y los tres de Cromos (55 pasos en 11 tramos).
  - Pendiente: los valores de los chips de J.A.R.V.I.S. (ninguna fuente los da: harían falta capturas del juego, chip por
    chip) y sus nombres en español; los nombres en español de las bendiciones, de los sets de ISO-8 (salvo uno) y de las
    piedras Vital y Nimble; qué piedra es de qué color en el juego (los colores son los de la guía); a qué rango o despertar
    corresponden los valores de la wiki; las recompensas de las colecciones de emblemas (`/api/emblems/collections`, sin
    bajar); los nombres por grado de los C.T.P. en inglés. Fuera de alcance, por pedido: anotar en Mi cuenta lo que uno tiene
    de cada sistema, cómo pesan en los equipos (#34) y las espadas (#36).
  - Pruebas: `verif_objetos.py` (nueva: las seis pestañas, todos los de cada fuente, filtros, detalle, valores, lo dudoso y
    lo propio, los enlaces con «Atrás», el historial, inglés y celular); `verif_cromos` y `verif_cuenta_cromos` entran por
    Objetos; `verif_cuenta` y `verif_recorrido`, con la barra y el tramo nuevos; `verif_imagenes`, los íconos de los emblemas.
    Corridas con los datos armados el 18 de noviembre (formato 20): sin fallas objetos, cromos, cuenta_cromos, cuenta,
    recorrido, atras, humo, ayuda, propio, ctp_abx, ficha, modos_juego, historico, glosario, capa, datos y artefacto; imagenes y
    formato, con esos datos puestos en el repo. Fallan igual que la 1.0.55 con datos de su formato del mismo `work/`:
    ctp_equipos (404 de consola), guia_aceptar 15, guia_ajustes y guia_ficha (el bloque de Cynicalex).
- La 1.0.57 (sin cambio de formato, 20, pero el 20 nunca se publicó: la etiqueta va sobre el commit de datos), 19 de
  noviembre de 2026: **el build de datos de la 1.0.56 falló y se arregla**; quien actualiza pasa de la 1.0.55 a esta, y
  las notas cuentan Objetos.
  - **La falla.** El workflow cortó en `completitud.py` («data.js no trae los liderazgos que scripts/liderazgos.py deriva
    de sus datos»). thanosvibs publicó dos filas de la 12.4.5 («War of Kings (Part 2)», 3 de diciembre) con el uniforme
    «???»: `blackbolt5` (`uniformed` False, sin `uniform_id` ni fila en `/api/uniforms`, y la fila y las skills iguales a
    las de la base) y `karnak2` (uniforme con `uniform_id`, skills nuevas y una pasiva de uniforme «???»). blackbolt5
    entraba a medias: `_core.py` tomaba la primera fila sin uniforme de cada personaje y salteaba la otra sin decir nada,
    pero sus skills, su perfil, su análisis y el liderazgo que `liderazgos.py` deriva (fuentes.py le pasa todos los
    retratos de `work/characters.json`) iban a data.js.
  - **El criterio** (quien coordinó prefería dejarlos fuera hasta que tengan nombre; los datos lo confirman: blackbolt5
    es una copia de la base y entrarlo daba dos Black Bolt iguales): una fila cuyo uniforme o personaje es solo «?» es un
    **adelanto** y no entra a los datos. `fetch_all.py` la deja fuera de `work/characters.json` (y con eso de sus skills,
    su retrato y todo lo que sale de ahí) y la anota en `work/adelantos.json`; borra las skills de los retratos que ya no
    están, como las tier lists. El build pide `work/adelantos.json` y `auditar.py` da un AVISO por cada adelanto y su
    línea en `docs/AUDITORIA.md` (sección 4). karnak2 también queda fuera (el mismo criterio; tampoco estaba en los datos
    publicados). Sus llegadas de `/api/updates` quedan en `docs/HISTORICO.md` como llegadas sin retrato. Cuando thanosvibs
    les ponga nombre, entran solos.
  - **Lo que lo habría detectado** (`completitud.py` lo notó solo porque derivaba un liderazgo): `_core.py` corta si un
    personaje tiene más de una fila sin uniforme, y `build.py`, si una tabla por retrato (MFF_SKILLS, MFF_BUFFS,
    MFF_PERFIL, MFF_ANALISIS, MFF_CANCELS, MFF_SOPORTES, MFF_ROTACIONES, MFF_GUIA_PJ, la guía de armado, MFF_VERIFICACION)
    trae un retrato que el roster no tiene. Probados los dos con el `work/` de la falla.
  - **Retratos.** thanosvibs ya publica los de Vulcan, Lilandra y Deathbird (256x256, fondo transparente): los temporales
    de la 1.0.55 salen de `fuentes/propio/retratos/` (hoy no queda ninguno); `verif_propio` espera los de thanosvibs.
  - **War of Kings en thanosvibs.** Publica a Vulcan (id 297), Lilandra (295) y Deathbird (296), con sus skills y la 12.4
    («War of Kings», con fecha 19 de noviembre; la nota es del 17). Lo propio sigue mandando y no se tocó: las
    diferencias (id, habilidad de jefe mundial, stats, striker, valores de skills, golpes, cargas y recargas), en
    `docs/AUDITORIA.md` sección 13, para que Ezequiel decida qué manda en cada campo. Todavía no publica sus artefactos,
    los cromos de War of Kings ni el C.T.P. de Ascenso (siguen propios, sin ícono).
  - Pendiente / a decidir: las diferencias de lo propio contra thanosvibs de los tres (y las de Agatha, Wiccan, Morgan,
    Dormammu y Clea, que siguen desde octubre). El id propio (9001 de Agatha contra el 294 de thanosvibs) hace que las
    tier lists de thanosvibs no la crucen (AVISO «entradas sin personaje: Agatha Harkness / Modern» en seis listas); con
    los ids propios 9002 a 9004 pasará lo mismo con Vulcan, Lilandra y Deathbird cuando entren a una lista.
    Visto y sin tocar: thanosvibs ya marca a Karnak (base y All-New, All-Different) como Tier-4, la de la 12.4.5, sin su
    Striker Skill (docs/AUDITORIA.md, sección 4): la app lo muestra T4 desde hoy.
  - Corridas: la secuencia del workflow, de punta a punta, termina con 0 con Python 3.13 (en el clon) y con 3.12 (en un clon
    nuevo, sin `work/`, como Actions); `git add` del paso «Commitear» y `construir.py formato` sobre `datos/20/` pasan.
    Con los datos armados el 19 de noviembre (`MFF_DATOS`): sin fallas propio, humo, ficha, objetos, cromos, recorrido,
    historico y analisis; imagenes y formato, con esos datos puestos en el repo.
- La 1.0.58 (sin cambio de formato, 20; la release va sobre el commit de versión), 20 de noviembre de 2026: **sin GitHub
  Actions** (Ezequiel: «GitHub Actions: no usar», la regla literal en «Cómo trabajamos»). Sin cambios a la vista en la
  app: cambia cómo se publican los datos y las versiones.
  - **Datos, desde la PC de Ezequiel**: `scripts/actualizar_datos.py` (con doble clic, `ActualizarDatos.bat`) hace lo de
    `actualizar.yml` y empuja; la tarea semanal queda escrita, sin registrar (ver «Datos»). Para Windows: los scripts
    corren en modo UTF-8, y los archivos que se commitean y se escribían en modo texto sin `newline`
    (`mff-thanosvibs-import.json`, las notas de `fuentes/foro` y `fuentes/cafe`) van con LF.
  - **Release, en la sesión**: `construir.py release vX.Y.Z` (con Inno Setup bajo Wine) y `construir.py subir vX.Y.Z
    <commit>` para Ezequiel (ver «Release»).
  - Corridas: `actualizar_datos.py` de punta a punta con Python 3.12 en un clon nuevo sin `work/` (3 min 35 s; el commit y
    el push, a un repo local), y otra vez con un bundle sin seguir en la raíz (aviso, no va al commit), y sus cortes:
    un cambio o un borrado en un archivo seguido, un archivo sin seguir en `fuentes/foro`, otra rama, sin upstream, main
    adelantado, main y origin/main separados, sin red en el primer paso, el build roto después de traer origin/main, un
    archivo nuevo fuera de las rutas después del build, y «Sin cambios». `build.py` con el Python 3.14.7 de Windows bajo Wine: con la misma `PYTHONHASHSEED`, `data.js` igual
    byte a byte al de Linux; sin `PYTHONUTF8`, se cae en `skills_api.py` (cp1252). Con Wine 9.0 (Ubuntu
    9.0~repack-4build3, con wine32:i386) e Inno Setup 6.7.3, la v1.0.57 armada así frente a la publicada: lo de
    «Release» (mismos 51 archivos; LF en lugar de CRLF; los íconos de más). Con la 1.0.58: `verif_wine` y
    `verif_programa` sin fallas (las dos al día: la mesa, `datos/<formato>/`, la capa guardada, el respaldo del día y
    `TMPDIR`); la 1.0.57 publicada (el programa que instaló el instalador de Actions) se actualiza con el parche 1.0.58
    y queda con los archivos del commit (prueba suelta fuera del repo, con el Python de Linux: el parche usa
    `shutil.copy2`, que Wine 9 no tiene); el instalador 1.0.58 se instala encima de la 1.0.57 publicada y desinstala
    dejando la carpeta de datos (bajo Wine). `verif_actualizacion_real` y `verif_parche_1xx` son de la 1.0.1 a la 1.0.19
    y no corren con la versión de hoy. **No probado en un Windows real**: el script de datos (git, la bajada de las
    fuentes, el Programador de tareas), `subir` y el instalador.
  - Pendiente / a decidir (Ezequiel): qué hacer con `actualizar.yml` y `publicar.yml`, que siguen activos; registrar o no
    la tarea semanal; la lista de pasos y rutas duplicada con `actualizar.yml`. Ajustes sigue diciendo que los datos «se
    arman cada lunes»: vale si se registra la tarea. El build no es determinista entre corridas (`PYTHONHASHSEED`).
- Entregado sin versión (solo datos), 9 de octubre: la progresión de stats de Mephisto y Galactus
  (`fuentes/progresion/`, #8, en pausa hasta que Ezequiel pueda sacar capturas: lo que falta está en el issue) y 25 de
  los 35 slots de liderazgo derivados que no tenían stat (#10): stats nuevos en el catálogo (escudos de energía y físico,
  inmunidades a frío, a todo el daño, a sangrado y a fractura, resistencia a veneno) con su correspondencia en
  `liderazgos_api.json`, que ahora acepta textos sin número (stat sin valor); quedan el sangrado y la parálisis (van al
  rival) y el robo de PG (dos números).
- Entregado sin versión (solo datos, #5): `scripts/foro.py` baja también del tablero de avisos (2213: los parches de mitad
  de mes de 2020 y 2021 y algunas notas viejas); `historico.version_de_nota` asigna cada nota por la versión de su título
  o por las llegadas que nombra (thanosvibs tiene mal algunas fechas: 4.0, 5.5); los nombres se buscan sin tildes, sin
  apóstrofos curvos y, los de varias palabras, sin mirar mayúsculas. Llegadas sin su nota: de 207 a 121 (36 de la 1.0).
  Llega a la app con el workflow de datos.
- La 1.0.25 (etiqueta en 676f50a), solo programa (datos de formato 10, sin cambio), la *mesa de trabajo* a prueba
  (Ezequiel, 6 de octubre: «me gusta... no estoy 100% convencido... lo podemos probar a ver si realmente mejora»): el
  aspecto de la maqueta B (grafito, ámbar, Chakra Petch / Instrument Sans / JetBrains Mono; el rojo, solo para errores) y
  tres paneles: la lista del roster a la izquierda en la ficha, la mesa a la derecha en todas las secciones (`U.mesa` en la
  capa). La mesa reemplaza al armador de Equipos. Maquetas: «Arquitectura MFF.ar» (#24) y «MFF.ar · dos direcciones».
  Cada equipo guardado lleva su líder declarado (`lider`, Ezequiel: «necesita estar declarado como tal para el cálculo de
  estadísticas»); los de antes reciben el de la sinergia al cargar la capa, con aviso en Equipos.
  Ezequiel (6 de octubre), sobre la 1.0.25: la mesa puede quedar, pero #24 no está hecho: la meta es mejorar cómo se
  ve y se prioriza la información, y la 1.0.25 solo agregó la mesa encima de lo que había (las pantallas siguen igual).
- La 1.0.24 (etiqueta en ae17e4e, «Versión 1.0.24», solo programa, datos de formato 10 sin cambio): la pantalla de
  datos ofrece la versión de la app que lee los datos publicados si son de un formato más nuevo, y publicar.yml no
  publica una versión con datos de otro formato. Release con sus tres archivos (instalador, parche y `latest.json`).
  Después, main recibió «Datos actualizados 2026-10-05» (e26fee1).
- La 1.0.23 (etiqueta en 39852b8, datos de formato 10) trajo el histórico de los personajes y lo de la 1.0.22.
- La 1.0.22 salió mal: la etiqueta fue sobre 4a14974 (el commit de la versión, con datos de formato 8) mientras el
  workflow publicaba los de formato 10; los de formato 9 nunca se publicaron y la 1.0.22 instalada quedó trabada en
  la pantalla de datos hasta reinstalar. De ahí la 1.0.24 y la regla de una versión por vez.
- La 1.0.59 (formato 21; **sin publicar**: la release va sobre el commit «Datos actualizados» de formato 21), 23 de
  noviembre de 2026. Pedido de Ezequiel, sobre https://mffguide.fyi/: «Revisa los cambios que hibieron en el juego. Y suma
  a la revision todo lo que muestra esta web. Evalua que cosas hace mal eaa guia y propone una mejor opcion»; y, sobre las
  tres propuestas de quien coordinó, «Dale con todo.». El relevamiento de la guía (qué trae, qué hace mal, qué se propuso),
  en el doc del proyecto de Claude «claude/mff-revision-mffguide.md». Primera parte,
  **los cromos con mffguide.fyi** (Ezequiel aprobó, «Dale con todo», completarlos con la «Guía MFF de la comunidad»,
  https://mffguide.fyi/, v1.2 del 23 de noviembre de 2026, hecha por un jugador, que dice sacar sus números de los
  archivos del juego v12.4.0, citándola):
  - **La fuente**: `fuentes/mffguide/cromos.json`, solo hechos del juego (nombres del juego en español e inglés de cromos,
    stats y colecciones; valores; casillas; efecto propio con su texto del juego; obtención; colecciones), sacados de su
    objeto `CROMOS` y de la tabla «Cromos de cómic» de su catálogo, con cabecera (URL, versiones, fechas, qué no está
    confirmado). Fuera, su criterio (mazo ideal, puestos, reemplazos, mazos puente y JcJ), sus nombres propios de los
    stats y su prosa; ni su HTML ni sus scripts van al repo. La fuente «mffguide» en `guia.json` (con `corto`: las
    fuentes pueden llevar un nombre corto, que `fuentesHtml` muestra con el completo al pasar el mouse).
  - **El cruce** (`cromos.cruce`, también la sección 14 de `docs/AUDITORIA.md`): los 117 (112 de thanosvibs y 5 propios)
    emparejan con la guía (62 por `contenido/cromos.json` › `mffguide.nombres`: la guía escribe sin el año o con «&»);
    113 coinciden en fijas, opciones de cada casilla y activación; 4 difieren (manda thanosvibs, con «≠» en la app):
    AMAZING SPIDER-MAN (1999) #653 casilla 5, SECRET WARS: BATTLEWORLD (2015) #3 casilla 6, WAR OF THE REALMS: NEW AGENTS
    OF ATLAS casilla 6 y ARMOR WARS #1 la activación (thanosvibs, ignorar defensa al asestar un crítico; la guía,
    velocidad de movimiento). 7 solo en la guía, entran con lo de ella (`mg`, ids `mg<id del juego>`, sin imagen):
    DEATH OF DOCTOR STRANGE: WHITE FOX (2021) #1, FANTASTIC FOUR (1961) #4, #5, #46, #49 y #52, MARVEL RIVALS INFINITY
    COMIC (2024) #19. Los cinco de War of Kings coinciden al 100 % con la nota oficial (opciones, valores a la máxima
    calidad, activación y colección); el build corta si dejan de coincidir.
  - **CROWD CONTROL TIME = DEBUFF DURATION**: en las tablas de la guía es un solo stat (el 20, «CROWD CONTROL TIME ↓»,
    «TIEMPO DE CONTROL DE MASAS ↓»), justo donde thanosvibs escribe DEBUFF DURATION y donde la nota escribe CROWD CONTROL
    TIME; misma clave (`debuff`), sin marca de dudoso. Cómo escribe el juego cada stat en el cromo va en
    `terminos_es.json` › `cromos` (lo valida `terminos_es.py` contra la guía y, en 8 de 24, contra la captura); puede no
    ser como en la ficha del héroe («RESISTENCIA AL FUEGO ↑» / «RESISTENCIA A FUEGO»): los nombres de la app no cambian.
  - **Datos (formato 21)**: `MFF_CROMOS` con una sola tabla de valores (`valores`: fijas de un 6★ por calidad, cada
    casilla, efecto propio con recarga de 45 s) y, por cromo, `fijas[].cal`/`.v`, `act` (texto del juego), `vf` (fuentes
    de los valores: la guía y, en los de War of Kings, la nota), `es`, `p`, `col`, `obt`, `dif`, `mg`; las 35
    colecciones de la guía (la de War of Kings, también de la nota); `stats[].j`. Los valores de la nota en
    `fuentes/propio/cromos.json` quedan como confirmación. `version.json` › `formato_datos` ya está en 21 (lo pide la app).
  - **App**: Objetos › Cromos con valores (selector «Calidad de las fijas»), efecto propio, colección, de dónde sale y
    fuentes en cada cromo; filtros de premium y de colección; la vista «Colecciones» (`ui.crVista`). Los sin tipo
    publicado dicen premium o no premium según la guía (no se inventa Raro ni De apoyo). Mi cuenta › Cromos: la calidad
    por lugar (`cal`, opcional en la capa: una capa de la 1.0.58 carga igual) y la suma de porcentajes por stat (a 6★),
    con lo que no entra dicho. Las colecciones no se infieren de los mazos. Arreglo: el botón «Cromos de cómic» de Mi
    cuenta › Cromos no hacía nada desde la 1.0.56 (`goCromos`). Recorrido: 56 pasos (Objetos, 10).
  - Pendiente / a decidir: las 4 diferencias con thanosvibs (verlas en el juego); las etapas de creación de un Premium y
    los bonos de color de sus estrellas (la guía los da; no entran a la suma); el grado de cada cromo (hoy se suma a 6★);
    a qué grado corresponden los seis valores de perforación de la guía; los textos de obtención los copia la guía del
    juego tal cual (el del 11.º aniversario dice «décimo» en español).
  Segunda parte, **tu roster y el planificador de Jefe mundial y Batalla de alianza** (Ezequiel aprobó, «Dale con todo»,
  la propuesta literal: «Planificador de Jefe mundial y Batalla de alianza con tu roster: qué equipo armar con lo que tenés
  para la restricción del día. Las restricciones por fase habría que tomarlas de la guía o del juego.»; la crítica a la
  guía: sus equipos son un cálculo y no un equipo publicado, con una tier list vieja, y recomiendan lo tengas o no):
  - **La fuente**: `fuentes/mffguide/jefe_mundial.json` (fuente «mffguide-jm» en `guia.json`), solo hechos del juego de sus
    objetos `WB_INFO` y `WB_R` y de su sección «Jefe mundial a fondo»: los 21 jefes (nombre del juego en inglés y español,
    dificultad, consejos del juego), las restricciones por rango de fases de Leyenda, Leyenda+ y Mítico (11 jefes, 1 a 9
    sin restricción y de a 5 fases después), lo que pide cada dificultad (Normal, Definitivo, Leyenda, Leyenda+, Mítico)
    a los 3 que juegan y a los aliados, con el paso de la hoja de ruta que lo cumple, quién se repite y cómo escribe el
    juego en español cada habilidad única. Fuera su criterio (`WB_PLAN`, quién juega, los aliados elegidos, sus
    veredictos, su lectura de los consejos) y su prosa. `scripts/jefe_mundial.py` arma `MFF_JEFE_MUNDIAL` (formato 21,
    no publicado: se amplió su línea); las palabras de las restricciones se leen con `dominio.RESTRICCION`, una tabla para
    Alliance Battle y Jefe mundial (salió de `fuentes.py`); lo que no cierra corta el build.
  - **Contrastado / choca** (`docs/AUDITORIA.md` sección 15): la rotación de 28 días de Alliance Battle de la guía es
    igual fila por fila a la de thanosvibs (76; la guía la saca de ahí: no confirma nada) y nadie dice qué día es hoy (se
    elige). La categoría de los principales de Leyenda a Mítico, como la guía del juego (captura 100); los aliados de
    Leyenda, como NamuWiki. Corvus Glaive / Quicksilver (cruzados hasta la v1.1 de la guía): contra Quicksilver (tipo
    Velocidad) rinde Combate, el que le gana a Velocidad: coincide; el de Corvus no se puede contrastar así. Sin otra
    fuente: las restricciones por fase, los aliados de Leyenda+ y Mítico, el nivel 70 de Leyenda y el 6★ de Normal y
    Definitivo. Choca: `modos.json` dice «Ultimate (Tier-2 o más)», que en la guía del juego es una recomendación («es
    ideal»), y la guía pide 6★ (el planificador usa el 6★ y muestra la nota); y el juego en español escribe Malvado,
    Mágico y Fuerte donde la app dice Maldad Pura, Magia y Fuerza (#45; sin tocar).
  - **Tu roster** (Mi cuenta › Tu roster): la hoja de ruta de cada personaje (`U.ruta`, la misma de su ficha: una sola
    fuente) dice si lo tenés (un paso marcado) y su categoría (`NIVEL_PASO`: 1 a 4; 3 es Tier-3 o potencial trascendido).
    Se marca en lote, un toque por personaje (No, T1, 6★, T2, T3 o TP, T4, hasta donde llega: `pasosRuta`), con la
    búsqueda y los filtros del roster (`rosterData`); un paso intermedio (Nv. 70, Nv. 80) marcado en la ficha no se pisa
    con el toque de su categoría. El uniforme con que lo usás: `U.uniforme` ({personaje: uniforme}; `validarUniformes` al
    cargar e importar; uno que ya no está, con aviso; una capa de antes entra sin él; exportar lo lleva).
  - **El planificador** (Mi cuenta › Planificador; «Planificar con tu roster» en Modos › Jefe mundial y Batalla de
    alianza, `irPlan`), en pasos a la vista y sin puntajes ocultos (#34): 1. qué pide (`casoPlan`: dificultad, jefe y fases,
    o día y modo de `MFF_ABX`, con la restricción de cada modo en la lista de días; lo que piden a los 3 que juegan y a los
    aliados, con su fuente); 2. de tu roster (`evaluarPlan`, con el uniforme anotado): pueden jugar, solo como aliados, les
    falta categoría (cuánto, o que no llegan por su máximo), la cumplirían con otro uniforme, ya usados, y cuántos del
    juego la cumplen y no tenés; 3. el orden, a la vista y a elección (`ORDENES_PLAN`: rol en la lista del modo, fila de
    la lista o nombre), con la lista de thanosvibs del modo (tv-wbl, tv-alianza), autor, versión y fecha, el aviso de
    lista vieja, «salió después de la lista» y si otro uniforme sí está; 4. para el que pega, los liderazgos y soportes de
    los que pueden jugar que le llegan y le sirven (`lesDanAlQuePega`: `aplicaA` y `leSirve`, con `soporteHtml`, por
    nombre). «Ya lo usé» y «Devolver» (en `ui.plan`, por modo; no se guarda). «Poner en la mesa» (`planEnMesa`): el que
    pega y hasta dos sumados, con el modo y el día, en lugar de lo que había (lo dice). Texto fijo: «Es una consulta
    sobre tu roster y las listas de la comunidad, no un equipo probado». `cumpleRestriccion` mira también las habilidades;
    `filasConRol` sale de `rolEn` y `leerVersion` de `versionUniforme`.
  - **Clics**: el `switch` de los clics corta con un error ante una acción sin caso (antes la ignoraba sin aviso); no
    cuentan los campos ni `CLIC_SIN_ACCION` (soltar en tier lists, el cuerpo de las ventanas modales).
  - **Recorrido**: 58 pasos (Mi cuenta, 10: Tu roster y el planificador).
  - Pruebas nuevas: `verif_roster.py` y `verif_planificador.py` (modelo aparte de app.js); `verif_cuenta` y
    `verif_recorrido` con las pestañas y los pasos nuevos. Corridas con los datos armados el 23 de noviembre (formato 21,
    la secuencia de cinco scripts terminó con 0): sin fallas roster, planificador, humo, recorrido, capa, cuenta,
    cuenta_cromos, cromos, objetos, modos_juego, mesa, atras y ctp_abx.
  - Pendiente / a decidir: las restricciones por fase y los requisitos sin otra fuente (verlos en el juego); el requisito
    de Definitivo en `modos.json`; los nombres de las habilidades en español (#45); Valor, Resistencia y perforación por
    fase (la guía los da; no entraron). La lista de Jefe mundial (12.1.5) es de Leyenda y Leyenda+ y está vieja; muchas
    bases no están en las listas (están sus uniformes): el planificador lo dice, no lo resuelve. Las tablas por personaje
    de la guía (`wb`, `ab`, `abm`) no se usaron: son su criterio.
  Tercera parte, **la Guía** (Ezequiel aprobó, «Dale con todo», la propuesta literal: «Guía corta de progreso y rutina
  dentro de la app, enlazada a las secciones que ya existen, en vez de un texto de un millón de caracteres.»; es para quien
  abre la app sin conocer el juego a fondo o vuelve después de un tiempo, como el recorrido de la 1.0.54):
  - **Dónde**: «Guía», al final del grupo del juego de la barra: en 1400 y en 1280 entra sin desbordar (en el celular la
    barra ya se desplaza). Dentro de otra entrada (Glosario, Modos) sumaba un clic y quedaba escondida para quien empieza.
  - **El contenido** (`scripts/contenido/guia_corta.json`, `MFF_GUIA_CORTA`, formato 21: se amplió su línea; lo valida
    `scripts/guia_corta.py` en el build y solo, sin `work/`): tres temas en pestañas (la sub-barra de Objetos): cómo
    progresa un personaje (nivel, rango, maestría, equipo, skills, Tier-2, potencial, Tier-3 o potencial trascendido,
    Tier-4, nivel 90, lo que cuesta; cómo armarlo: el orden de thanosvibs, C.T.P., ISO-8, uru y Odín, artefacto, lo de la
    cuenta y los topes), qué jugar cada día y cada semana (un punto por modo, con su enlace a Modos y al planificador) y
    cómo decidir con la app (remite al recorrido). Unas 1.300 palabras de texto (2.135 en pantalla, con marcas, fuentes y
    enlaces). Cada parte de un punto lleva su marca: Dato (con fuentes), Criterio de thanosvibs, mffguide · sin confirmar,
    ≠ no coinciden (con las dos) o En la app (sin fuente); el orden de armado y los topes salen de `guia.json` (los de la
    ficha). En la Guía las fuentes van con nombre corto (`fuentes_cortas`; el completo al pasar el mouse). El validador
    pide fuentes registradas y con nombre corto, y enlaces que existan (modos, pestañas de Objetos, Mi cuenta y la ficha
    leídas de app.js, términos del glosario y efectos del catálogo, tramos del recorrido, el personaje de ejemplo).
  - **Fuentes nuevas** (`guia.json`): `juego-guia-es`, las capturas 64 a 162 del álbum en español (ya transcriptas en
    `fuentes/juego-es/objetos.json`, sin clave hasta ahora), y `mffguide-guia` (sus secciones «Cómo progresar», «Lo que
    cuesta subir» y «Modos y rutina»). De mffguide solo hechos, marcados sin confirmar: los costos de un personaje
    estándar, quién no se repite desde Leyenda (`mffguide-jm`) y qué topes marca ella como dato de la comunidad. Lo demás:
    la guía del juego (crecimiento de personaje, capturas 50 a 65 de `crudo/en`; contenidos y objetos en español), las
    guías 1, 3 y 4 de thanosvibs, su Alliance Battle y sus tier lists, la wiki y las notas oficiales del nivel 90
    (foro-1896956, foro-1897450 y foro-1897819, y desde la 1.0.60 foro-1898569: 3.er potencial en Leyenda+ o más, Cosmic Seed de Galactus o más, hasta 300
    por día).
  - **No elige en silencio** (≠): Definitivo (la guía del juego, «es ideal» para Tier-2 o más; mffguide, 6★), la bendición
    de Odín (una por pieza según el foro; una, sin decir por pieza, según la guía del juego; una del mismo tipo por pieza
    según thanosvibs) y Tierra de sombras (semanal en thanosvibs; por temporadas, sin duración en los datos, en mffguide).
  - **App**: la vista `guia` (`ui.guiaTab`, en el historial; el primero lo pone `iniciarDatos`), `renderGuia`, `guiaIr` e
    `irDesdeGuia`: cada enlace abre un lugar nuevo del historial y «Atrás» vuelve a la Guía a la misma altura (el modo
    queda debajo de la barra, no tapado; sin la animación de `scroll-behavior`, que «Atrás» arrastraba); el salto a una
    entrada del Glosario sale a `irAGlosario` (también para `irGlos`). Recorrido: el tramo de la Guía (3 pasos; 61 en 12
    tramos), y la bienvenida y el paso de la barra la nombran.
  - Pendiente / a decidir: los textos los corrige Ezequiel (en `guia_corta.json`); los nombres en español de Cosmic Seed y
    Alliance Tokens (no están en las capturas); la Guía no tiene fecha de revisión propia: cuando cambie el juego, se
    revisa a mano; el tema de progreso tiene unas 760 palabras (más de dos pantallas).
  - Corridas (todo el código de la versión): la secuencia de cinco scripts del proceso de datos terminó con 0 (datos en
    `/home/claude/mff-datos`, formato 21, 23 de noviembre). Con esos datos (`MFF_DATOS`) y el código
    final, sin fallas: guia (nueva: `verif_guia.py`), cromos, cuenta_cromos, objetos, roster, planificador, recorrido, humo,
    capa, cuenta, atras, propio, modos_juego, mesa, ctp_abx, ayuda, ficha, historico, glosario, analisis y datos; formato e
    imagenes, con esos datos puestos en el repo (después, sacados). verif_capa encontró que la app se caía al cargar con
    datos sin `MFF_GUIA_CORTA` (antes de la pantalla que lo explica): arreglado. No se corrieron programa ni wine (la
    release se arma después, sobre el commit de datos) ni las que fallaban desde antes por datos o entorno.
  - Entrega (formato nuevo, dos vueltas): «1. Código» (el bundle con el commit de esta versión, y `git push`), «2. Datos»
    (`actualizar_datos.py`: «Datos actualizados» de formato 21 en `datos/21/`); recién entonces Claude, con `git fetch`, arma
    la release sobre ese commit de datos, y Ezequiel corre «3. Release» con el commit que le dé.

- La 1.0.60 (sin cambio de formato, 21; la release va sobre el commit de versión), 9 de diciembre de 2026. Pedido de
  Ezequiel, literal: «Revisa todos los foros y actualiza la aplicacion con lo nuevo.»
  - **Relevado**: el foro oficial (una sola nota nueva desde el 17 de noviembre: «12/8 Patch Details (Completed)»,
    foro-1898569, aplicada el 9 de diciembre a las 02:56 UTC), su par del café coreano (cafe-3192248, el mismo texto; sin
    las tablas, que en las dos son imágenes) y thanosvibs (`/api/updates` sigue con la 12.4.5 «War of Kings (Part 2)» del
    3 de diciembre; `/api/characters` trae blackbolt5 y karnak2 como adelantos «???», blackbolt5 ya con `uniform_id`
    10500038; publica los retratos de los dos; `/api/artifacts` ya trae los artefactos de Vulcan, Lilandra y Deathbird, sin
    sus íconos; no los cromos de War of Kings ni el C.T.P. de Ascenso).
  - **El parche como contenido propio** (como la 1.0.46; las fichas son imágenes de la nota, transcriptas): los uniformes
    Black Bolt <War of Kings> (`blackbolt5`, desde blackbolt4: definitiva, pasiva, Tier-2, liderazgo y striker son los de
    Fallen Soul, que la ficha repite cifra por cifra; efecto de uniforme y las cinco activas, de la ficha) y Karnak <Deadly
    Hands> (`karnak2`, desde la base: efecto de uniforme, Tier-2 Deadly Strike, pasiva Inhuman Strategist con marcadores
    propios 991110201/2, las cinco activas), los dos a 1750 cristales (875 en el Black Friday), +15%/+15%; la Tier-4 de Karnak
    (striker Flaw Detection de Lv.6 en karnak, karnak1 y karnak2: daño contra los marcados +120% con la forma de la API del
    striker de Winter Soldier, «Natural Enemy» y el código 577, y la marca al asestar un crítico); la 12.4.5 dentro de la 12.4.
    Mismos retratos-clave que thanosvibs. Retratos: los de thanosvibs (256x256, fondo transparente; vistos sobre fondo claro y
    oscuro): no hay propios. En el catálogo, el efecto «Marca al rival» (`marca`, etiqueta «Mark»); traducciones de «Mark» y
    de la perforación de escudo, barrera y superarmadura.
  - **Los adelantos** (la causa): una fila propia de un adelanto entraba como algo que thanosvibs no publica, sin retrato.
    `propio.py` la marca `_propio.adelanto` (de `work/adelantos.json`) y `_core.retrato` usa el de thanosvibs; el informe y la
    auditoría (sección 4) dicen que entra con lo propio y se compara cuando tenga nombre: entonces entra a `work/` y la
    comparación es la de siempre. Sin duplicados (una fila por retrato, las skills de thanosvibs del adelanto se borran).
  - **La fecha** (no se eligió en silencio): la nota no da número ni nombre; 12.4.5 y «War of Kings (Part 2)» son los de
    thanosvibs. Como con la 12.4 (nota del 17 de noviembre, thanosvibs 19) y la 12.3.5 (27 y 28 de octubre), si thanosvibs ya
    tiene la versión queda su fecha (3 de diciembre); lo propio dice la de la nota (8 de diciembre, PST). Antes esa
    diferencia no se decía: `propio.py` compara ahora fecha y nombre de cada versión propia con la de thanosvibs y la
    diferencia va a `docs/AUDITORIA.md` sección 13 (12.3.5, 12.4 y 12.4.5; 12.3 coincide). Cuál manda lo decide Ezequiel.
  - **Lo que no entra**: el ignorar objetivo que la nota le suma a la definitiva de Tier-3 de Black Bolt («Ignore All
    Targeting» en el tooltip) es un atributo de la skill que la API no publica y que la app marca a mano (`ATRIBUTOS`): va
    al histórico con la nota, no a las skills; la ficha de War of Kings no dice si vale para su definitiva. «Move using the
    V-Pad while using a Skill» de la Activa 2 de Black Bolt (sin etiqueta en la API). La colección de uniformes War of Kings
    (los dos en Mítico; premio 180 Soul of the Faltine): la app no tiene colecciones de uniformes; transcripta en
    `fuentes/propio/colecciones_uniformes.json`, que nadie lee. El nivel 90 de Black Bolt (la nota, 80 → 90): la app no
    tiene dónde por personaje; la Guía (punto «Nivel 90») lo suma, con la nota. Lista del nivel 90 hasta hoy: Spider-Man,
    Ghost Rider, Dormammu, Hulk, Vulcan y Black Bolt.
  - **thanosvibs cambió solo**: publica los artefactos de Vulcan, Lilandra y Deathbird (ids 274 y siguientes, valores de 3★
    a 6★): lo propio sigue mandando y la auditoría (sección 13) lista las diferencias (valores solo de 6★ en lo propio; de
    Lilandra, el nombre «Shi'Ar» y el texto); los íconos no los publica (404): con la fila de thanosvibs, la app los pide.
    Ya no queda Karnak como Tier-4 sin striker (sección 4). Sin cambio: cromos de War of Kings y C.T.P. de Ascenso (siguen
    propios).
  - Pruebas: `verif_propio` con los dos uniformes, la Tier-4 de Karnak con su striker y el cambio de Black Bolt en el
    histórico. La secuencia de datos (`fetch_all.py --no-portraits`, `parse_instinto.py`, `foro.py`, `cafe.py`, `build.py`)
    terminó con 0; datos armados en `/home/claude/mff-datos` (formato 21). Con esos datos (`MFF_DATOS`), sin fallas: propio,
    ficha, analisis, historico, kit, recorrido, guia, roster, planificador, cromos, objetos, capa y datos; imagenes y formato,
    con los datos puestos en el repo (después, sacados). Falla humo (1): la ficha del cuarto del roster es ahora Lilandra y
    pide `images/items/artifact_lilandra.png`, que da 404: thanosvibs publica la fila de su artefacto y no el ícono (lo de
    Galactus, Dormammu y Agatha; no es del código de esta versión). No se corrieron las que fallaban desde antes.
  - Pendiente / a decidir: las diferencias de lo propio contra thanosvibs (las de antes y las de las versiones y los tres
    artefactos); qué fecha manda en las versiones; cómo mostrar el nivel 90, las colecciones de uniformes y el ignorar
    objetivo; los nombres en español de las skills nuevas; el código de los efectos que quita de la zona Karnak (va 0, como
    Captain Marvel). Visto y sin tocar: un «Give Power» con `$TIME` se lee «durante 7 s s.» en la app (el de Winter Soldier
    también).

- La 1.0.61 (sin cambio de formato, 21; la release va sobre el commit de versión), 11 de diciembre de 2026. Ezequiel corrió el
  proceso de la 1.0.60 (todo terminó bien) y vio la salida del build llena de avisos («Hay algunos errores por lo que veo»);
  aprobó («si») una versión corta con dos puntos, literal: «1. Tomar de thanosvibs el id de Agatha, Vulcan, Lilandra y
  Deathbird, para que vuelvan a las tier lists. No toca sus skills. 2. Bajar el ruido: que el build agrupe las diferencias con
  thanosvibs en una línea con el total (el detalle ya está en la auditoría), y que los finales de línea no generen avisos.»
  Las diferencias de contenido (daño de las definitivas, strikers, fechas de versión) quedan afuera: las decide Ezequiel.
  - **El id (la causa)**: las tier lists de thanosvibs nombran a cada personaje por su id numérico (`_core.py`: `uindex` por
    `(id, uniform_id)`), y `propio.py` ponía la fila propia entera, con su id (9001 Agatha, 9002 Vulcan, 9003 Lilandra, 9004
    Deathbird), sobre la de thanosvibs, que ya los publica (294, 297, 295, 296): «4 entradas sin personaje en el roster» en
    dos listas y Agatha en otras cuatro. **La regla** (`propio.py`): el id numérico es la clave de thanosvibs, no contenido
    del juego; si thanosvibs publica la fila, va su id; el propio vale solo mientras no la publica (y entonces ninguna de
    sus listas lo puede nombrar). Ya no es una diferencia. Del id cuelgan solo el cruce de las tier lists y el orden del
    roster en data.js; soportes, rotaciones, Alliance Battle, la guía de armado y el import van por retrato, y el id de la
    app (`slug` del nombre: `agatha-harkness`) no depende de él (solo si dos personajes tienen el mismo nombre, y no hay).
    **La capa del usuario no se toca**: guarda por ese id de la app o por retrato (`blankUser` en app.js: `ruta`,
    `uniforme`, `topes` y `charEdits` por personaje; `teams`, `mesa`, `assign` con claves `personaje::uniforme`; `marcas`
    por `retrato::tipo`; los mazos por id de cromo). El `uniform_id` sí entra en el id del uniforme de la app
    (`{personaje}-{uniform_id}`): por eso la regla no lo toca (hoy ningún uniforme propio lo tiene distinto de thanosvibs).
    Con los datos rearmados: los cuatro en las 6 listas de la comunidad donde thanosvibs los pone (la Ideal CTP List y
    otra los tiene a los cuatro), y `docs/COMPLETITUD.md` ya no dice «Sin fila en la Ideal CTP List». No están en las de
    Jefe mundial ni Alianza (tv-wbl, tv-alianza, de la 12.1.5): el planificador no tiene dónde verlos.
  - **El ruido** (de 64 líneas de AVISO en el build a 18, con los mismos datos): las diferencias de lo propio con
    thanosvibs, en una línea con el total, por tipo, dónde está el detalle (docs/AUDITORIA.md sección 13 y work/propio.json)
    y cuáles son nuevas o cambiaron desde la corrida anterior (las compara con el work/propio.json que dejó esa corrida;
    sin él, lo dice). Contados en una línea con sus nombres, porque ya están en la auditoría: los soportes con la
    restricción corregida (sección 5), los artefactos sin todos los valores (sección 6) y los cromos en los que mffguide
    dice otra cosa (sección 14). Las tier lists «sin personaje» ya no salen; si vuelve una, es algo nuevo y sale con su
    lista. Quedan con nombre propio (no están en la auditoría o piden mirar algo): los soportes de artefacto sin el % del
    instinto (4), el slot corregido de Joaquin Torres, las skills que van con lo del juego, los C.T.P. (Judgment, el de
    Ascenso sin grupo), Planet Eater, la guía de armado y los adelantos. No cambia qué se valida ni qué corta el build.
  - **Los finales de línea**: el git de Windows con `core.autocrlf=true` avisaba «LF will be replaced by CRLF» en cada
    `git add` del proceso de datos para los archivos de texto que los scripts escriben con LF (1.0.58) y que
    `.gitattributes` no declaraba. Ahora `.gitattributes` los declara `text eol=lf`: docs/CATALOGO.md, COMPLETITUD.md,
    HISTORICO.md y NOTAS_COREANO.md, mff-thanosvibs-import.json y las notas e índices de `fuentes/foro/` y `fuentes/cafe/`
    (los nuevos también). Probado en un clon con autocrlf (el árbol en CRLF): el aviso sale antes, igual que en la corrida de
    Ezequiel; después de traer el commit, `git status` limpio (también con los archivos tocados y vueltos a agregar, con el
    árbol en CRLF o en LF), sin avisos al agregar, y `actualizar_datos.py` de punta a punta sin cortar. En su carpeta: el
    pull trae `.gitattributes` como un archivo más, sin archivos modificados ni renormalizados; los que tiene en CRLF siguen
    así hasta que git o el build los reescriban (git los compara convertidos a LF).
  - **Los íconos** (pendiente de la 1.0.60; `verif_humo` fallaba por el 404 de `artifact_lilandra.png`): thanosvibs no
    publica el ícono de 23 artefactos (Lilandra, Vulcan, Deathbird, Agatha, Dormammu, Galactus y otros 17 de antes) y el
    build los ponía igual en `MFF_SEED_IMAGES`. Los íconos de C.T.P.s y artefactos pasan a ser insumo del build, como los de
    `images/icons/`: `fetch_all.py` los baja con `--datos` (`bajar_imagen`; un 404 es «no lo publica») y el build pone solo
    los que están en `images/items/`; los demás van sin ícono, con un aviso que los nombra (24, con el C.T.P. de Ascenso, que
    sale de la misma regla en lugar del caso aparte de lo propio). Cuando thanosvibs publique uno, se baja y entra solo. La
    primera corrida en la carpeta de Ezequiel baja unos 266 íconos a `images/items/` (git no la sigue). Sin cambios en la
    app. `docs/COMPLETITUD.md` los cuenta como «Retrato o ícono» que falta.
  - Pruebas: `verif_propio` (5: el id de los cuatro es el de thanosvibs y están en cada lista de `work/tierlists/` donde
    thanosvibs los pone, en sus filas, también en la pantalla de Tier lists; con los datos de antes, falla) y `verif_imagenes`
    (el caso de una imagen que la fuente no publica lo arma la prueba: datos.json ya no lista ninguna). La secuencia de datos
    (`fetch_all.py --no-portraits`, `parse_instinto.py`, `foro.py`, `cafe.py`, `build.py`) terminó con 0 (datos en
    `/home/claude/mff-datos61`); `actualizar_datos.py` de punta a punta en dos clones con autocrlf y remoto local, con
    Python 3.13 y 3.12. Con esos datos (`MFF_DATOS`), sin fallas: humo (con los datos de antes falla por el 404), propio,
    ficha, planificador, roster, tl_editar, cmp_metodos, artefacto, objetos, analisis, historico, capa, cuenta y
    recorrido; formato e imagenes, con los datos puestos en el repo (después, sacados).
  - Pendiente / a decidir: las diferencias de contenido de lo propio con thanosvibs (31; sección 13); los soportes de
    artefacto sin el % del instinto y el slot de Joaquin Torres, que siguen con un aviso cada uno (si se documentan en la
    auditoría, se cuentan); un uniforme propio con un `uniform_id` distinto del de thanosvibs no cruzaría con sus listas, y
    tomar el de thanosvibs cambiaría el id del uniforme en la capa (haría falta una migración).

- La 1.0.62 (sin cambio de formato, 21; la release va sobre el commit de versión), 11 de diciembre de 2026. Ezequiel decidió,
  grupo por grupo, qué manda en las 31 diferencias de lo propio con thanosvibs (sección 13 de docs/AUDITORIA.md); y el
  arreglo de «durante 7 s s.». Las diferencias que mandan a thanosvibs se resuelven sacando el dato de fuentes/propio/;
  las que mandan a lo propio quedan declaradas en los datos.
  - **Lo decidido, en los datos** (`propio.py`): «esperado» en la fila, la versión o, en `skills/<p>.json`, por slot:
    {"motivo", "thanosvibs": lo que publicaba thanosvibs al decidirlo, campo por campo de la huella que se compara}. Si
    thanosvibs publica eso mismo, la diferencia va a «decidido» (sección 13, «Distinto y decidido», con quién manda y por
    qué) y no cuenta en la línea de aviso del build; si publica otra cosa, vuelve a «difiere» con la marca de que cambió y
    sale como nueva (probado cambiando a mano el striker de Wiccan en `work/`). Un «esperado» mal formado, o de un slot que
    el archivo no trae, corta el build; uno que ya no difiere lo dice en «confirmado». Las skills se comparan siempre slot
    por slot.
  - **Manda thanosvibs**: (1, 2) las activas y la definitiva de Tier-3 de Agatha, Vulcan, Lilandra y Deathbird (sus
    archivos pasan a `desde` el propio retrato) y las activas de Wiccan <Young Avengers>, Dormammu <The Living Dark
    Planet>, Morgan Le Fay <Classic> y Clea <Death of Doctor Strange> (`desde` pasa al retrato del uniforme; su liderazgo y
    su definitiva en thanosvibs son iguales a los de la base). **Desvío** [Comprobado]: salen también las activas cuya
    huella coincidía (la huella no mira golpes repetidos) pero que en lo propio iban con un golpe y sin cargas: 16 más
    (Agatha 1, 2, 4, 5; Lilandra 1, 3; Deathbird 1, 2, 4; Dormammu 1; Morgan 1, 4; Clea 1 a 4); si no, el kit mezclaba
    activas de un golpe con activas de varios. (5) Los artefactos de los seis: `fuentes/propio/artefactos.json` queda
    vacío. (6) Las filas de personaje de los ocho y los cambios que les ponían la marca de nuevo a Wiccan, Morgan,
    Dormammu, Clea y Karnak: `personajes.json` queda con las filas de los dos adelantos y el instinto de Destroyer; las
    notas útiles de Vulcan y Lilandra pasan a la 12.4. El «Applies to» del artefacto de Agatha en thanosvibs («Allies with
    Magic Ability») tiene su traducción.
  - **Manda lo propio, declarado**: (3) los «Give Power» con `$TIME` (Dormammu LDP Tier-2 y pasiva, Morgan Classic efecto
    de uniforme, liderazgo de Vulcan); (4) los strikers de Nv. 6 (14 slots: los 8 personajes, en cada retrato); (7) la
    fecha de la 12.3.5, la 12.4 y la 12.4.5, la de la nota (`propio.py` la pone en el pote de thanosvibs, con `_propio.tv`;
    el nombre queda el de thanosvibs); (8) las cinco activas con un efecto de la ficha, sobre las etapas de thanosvibs: el
    319 en la Activa 2 de Vulcan y de Dormammu LDP (en el primer golpe), la baja de 10% de defensas en cada golpe que quema
    de la Activa 4 de Dormammu LDP y el sangrado con la baja de recuperación en cada golpe que sangra de las Activas 2 y 4
    de Lilandra; la definitiva de Lilandra es la de thanosvibs (id 356). El agrandamiento del striker de Dormammu va con el
    id 601 y el texto de la API («Increases character size #%, Basic Damage #%^, ...», con valores de Nv. 6) [Comprobado:
    en thanosvibs el 511 es siempre «all Basic Attacks» (23 strikers) y el 601 solo lo usa Dormammu, con «Basic Damage»];
    el patrón del catálogo y su traducción pasan a ese texto.
  - **$TIME y $TICK** (`marcadores` en app.js): se reemplazan por el número solo; los textos ya traen la unidad («for
    $TIME sec.», «durante $TIME s.»). El modelo de `verif_tooltip_skill` tenía el mismo error.
  - Sección 13, con los mismos datos: antes 31 distintas, 23 sin thanosvibs, 1 confirmada, 147 sin confirmar; ahora 0 sin
    decidir, 26 decididas, 15 sin thanosvibs, 22 confirmadas, 83 sin confirmar. AVISO del build: de 18 líneas a 17 (con 0
    sin decidir no sale la línea; la de «contenido propio:» da los dos números).
  - A la vista [Comprobado, con node sobre data.js de antes y de ahora]: el daño de las activas de los ocho cuenta todos
    los golpes (Vulcan, Activa 4: de 125% en un golpe a 505% en cinco; definitiva de Vulcan: de 155% a 950% en seis) y
    trae la carga de definitiva y de striker; la marca «nuevo» pasa de 24 variantes a 8 (las que marca thanosvibs: Hulk,
    Green Goblin, Rhino, Scorpion, Ulysses Klaue, Whiplash y los adelantos de Black Bolt y Karnak); en el histórico cambian
    solo las tres fechas (el orden de las versiones, y con él el de «Lanzamiento», no cambia); los artefactos de los seis
    traen los valores de 3★ a 6★, sin la marca «propio».
  - Pruebas: `verif_propio` (sección 6 nueva: golpes y carga de thanosvibs en las activas, los cinco efectos de la ficha,
    los strikers declarados, nada sin decidir en `work/propio.json` y lo declarado en «decidido», las fechas de versión;
    Agatha y los tres de War of Kings sin «propio» en la cabecera ni en el artefacto). Con el `work/` bajado el 11 de
    diciembre y los datos armados con este código (`MFF_DATOS`), sin fallas: humo, ficha, kit, analisis, artefacto,
    historico, objetos, roster, planificador, recorrido, capa, tooltip_skill, anti_mermas_morgan, cmp_pot y propio; formato
    e imagenes, con los datos puestos en el repo (después, sacados).
  - Pendiente / a decidir: los strikers propios siguen con un golpe (el de Dormammu da dos en thanosvibs); `propio.py`
    descarta los «cancels» del retrato base (`skills.pop('cancels')`, también cuando `desde` es el mismo retrato): Dormammu,
    Karnak, Clea, Morgan, Wiccan y los ocho de esta versión van sin los controles que cortan los ataques del jefe en
    Alliance Battle, sin aviso [Comprobado en el código; sin tocar]; las pasivas y liderazgos propios que thanosvibs
    confirma siguen siendo los propios (sin ícono ni id de la API; la app no los usa); los cambios propios de uniformes
    (`opciones_normal`, `flags` de Dormammu LDP) no se comparan.

## Pendiente

Todo lo pendiente está en los issues de GitHub (wittyar/mff.ar), ordenado por tema; antes de empezar, leer los
abiertos. Decisiones de Ezequiel del 6 de octubre de 2026:
- Equipos (#34): la construcción se rehace completa como consulta sobre tags curados por personaje, armada en
  pasos y sin puntajes calculados que no se ven. Reemplaza la sinergia, la tabla de valor y las listas actuales (el
  liderazgo de Hulk — Amadeus Cho sale primero en varias listas). Los issues de las reglas actuales (#9, #12, #21,
  #22, #27, #29, #30) se cerraron el 9 de octubre (lo que puede servir está en un comentario de #34).
- Análisis (#33): la primera parte va en la 1.0.36; falta completar las lecturas de PvE y PvP del catálogo (46 y 47 de 131 efectos).
- Antes de cualquier cambio visual, la propuesta de arquitectura de la información y de navegación (#24, con los
  casos de strikers y Glosario en sus comentarios); después el rediseño visual (#6) y el tooltip de las habilidades
  (#39).
- Español del juego (#45, lo que queda): los nombres de objetos donde la app los nombra, «striker» → «pegador»,
  «Tier-N» → «categoría N» y «skill» → «habilidad» (Ezequiel no lo decidió: los nombres de las skills no importan, las
  características sí), los textos de los modos (Tier, WBL…). Las capturas: sección «Capturas del juego».
- Apartados nuevos: Cromos de cómic (#35: la sección y los mazos, en la 1.0.53; falta cómo pesan en los equipos, con #34),
  Espadas (#36), Jarvis (#37: la consulta, en Objetos de la 1.0.56; faltan los valores de los chips); atributos de las skills
  (#38). Objetos (1.0.56): lo pendiente de cada sistema, en su entrada de «Estado»; anotar lo que uno tiene, con #34.
- Histórico: el texto coreano de las notas en la app (#42; las notas en `fuentes/cafe/`, el cotejo en
  `docs/NOTAS_COREANO.md`, la revisión en `docs/REVISION_COREANO.md`; desde la 1.0.33 los casos dudosos llevan «≠»),
  las llegadas que siguen sin su nota (lista en `docs/HISTORICO.md`: de 2015, notas con imágenes y parches); los modos
  que las notas nombran y `modos.json` no tiene (#46). Rediseño de la información, segunda parte (#41; la 1.0.52 hizo «Mi
  cuenta» aparte: falta «Referencia», los avisos como estado y las direcciones estables). Preguntas abiertas: #11 a #20 y #23. Bugs: ninguno abierto (#25 y #26 cerrados).
