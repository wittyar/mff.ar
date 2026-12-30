# Contenido propio y reglas de datos

Reglas que siguen valiendo sobre cómo entran a los datos lo propio, lo que thanosvibs todavía no publica y lo que el
juego dice distinto. Complementa `docs/MODELO.md` (el modelo de cada variante); el detalle de cada script está en su
docstring.

## Lo propio contra thanosvibs

Ezequiel genera su propio contenido de las fuentes del juego (las notas de los foros oficiales en inglés y en coreano,
las capturas) y usa thanosvibs como confirmación.

- **Dónde.** `fuentes/propio/`, en las formas de la API de thanosvibs, cada dato con `fuente` (registrada en
  `scripts/contenido/guia.json`) y `sin_confirmar` con los campos que las fuentes no dicen: `personajes.json` (filas,
  cambios de campos, uniformes y versiones), `skills/<p>.json` (las skills de otro retrato, `desde`, con los slots que el
  juego cambia o agrega, `slots`), `artefactos.json`, `ctps.json`, `cromos.json` y `retratos/`.
- **Lo propio manda.** `scripts/propio.py` corre primero en el build y lo pone sobre `work/`, guardando lo de thanosvibs
  (`_propio.tv`); al volver a correr lo deshace. En la app lleva la marca «propio».
- **Se compara.** Cuando thanosvibs publica lo mismo, lo que coincide queda confirmado y lo que difiere va a
  `work/propio.json` y a `docs/AUDITORIA.md` (sección 13); el build lo resume en una línea de aviso (el total, por tipo y
  lo nuevo desde la corrida anterior). Las skills se comparan slot por slot.
- **Qué manda en cada diferencia lo decide Ezequiel.** Si manda thanosvibs, el dato se saca de `fuentes/propio/` (no hay
  una regla en el código para eso). Si manda lo propio, se declara donde está el dato, en `esperado` (la fila, la versión
  o, en `skills/<p>.json`, el slot): `{"motivo": …, "thanosvibs": lo que publicaba al decidirlo, campo por campo}`. Si
  thanosvibs publica eso mismo, la diferencia va a «decidido» y no cuenta en el aviso; si publica otra cosa, vuelve a
  «difiere» como nueva. Un `esperado` mal formado, o de un slot que el archivo no trae, corta el build.
- **Golpes.** Cuando mandan las activas de thanosvibs, salen también las propias que coincidían en la huella pero iban
  con un golpe y sin cargas: el kit no mezcla activas de un golpe con activas de varios.
- **El id numérico es la clave de thanosvibs**, no contenido del juego: sus tier lists nombran a cada personaje por él.
  Si thanosvibs publica la fila, va su id; el propio (9001 y siguientes) vale solo mientras no la publica. El id de la
  app (el `slug` del nombre) no depende de él, y la capa del usuario guarda por ese id o por retrato.
- **El `uniform_id` sí entra en el id del uniforme de la app** (`{personaje}-{uniform_id}`): un uniforme propio con otro
  `uniform_id` que el de thanosvibs no cruzaría con sus listas, y tomar el de thanosvibs cambiaría ese id en la capa.
- **Versiones.** Un parche de mitad de mes va como pote de su versión mayor (`dentro`), como en thanosvibs. Si
  thanosvibs ya tiene la versión, queda su nombre y la fecha de la nota oficial (decisión de Ezequiel); lo propio la
  agrega si no está. Las notas no dan número: una «Update Details» abre la versión que sigue (12.4, 12.5) y una «Patch
  Details» de mitad de mes va dentro de la última (12.4.5); número y nombre van en `sin_confirmar` hasta que thanosvibs
  los publique.
- **Retratos-clave** de lo que thanosvibs no publica: el número que sigue en el personaje (`thor11`), como los pone
  thanosvibs, y el `uniform_id` que sigue (en `sin_confirmar`).
- **Habilidades de mayor nivel.** thanosvibs publica el pegador (striker) de Nv. 1 y las fichas de las notas el de
  Nv. 6: van las de mayor nivel.
- **Lo que la app no tiene dónde mostrar** queda en las notas de lo propio o sin leer: el nivel 90 por personaje, las
  colecciones de uniformes (`fuentes/propio/colecciones_uniformes.json`, que nadie lee) y los atributos de la skill
  (ignorar objetivo, #38).

## Adelantos, retratos e íconos

- **Adelantos.** Una fila de thanosvibs cuyo uniforme o personaje es solo «?» es un adelanto y no entra:
  `fetch_all.py` la deja fuera de `work/characters.json` (y con eso sus skills y su retrato) y la anota en
  `work/adelantos.json`; la auditoría lo dice (sección 4). Cuando le ponen nombre, entra sola. Una fila propia de un
  adelanto entra con lo propio (`_propio.adelanto`), con el retrato de thanosvibs, y se compara cuando tenga nombre.
- **Filas duplicadas.** `personajes.py` corta si un personaje tiene más de una fila sin uniforme, y `build.py` si una tabla
  por retrato trae un retrato que el roster no tiene.
- **Retratos propios** (`fuentes/propio/retratos/`, a `images/propio/`): solo mientras thanosvibs no publica el suyo
  (el de thanosvibs tiene el fondo transparente de los demás). Cuando lo publica, se sacan a mano: mientras el archivo
  esté, manda el propio. Un propio sin retrato va sin imagen.
- **Íconos de C.T.P. y artefactos** son insumo del build, como los de `images/icons/`: `fetch_all.py` los baja (un 404 es
  «no lo publica») y el build pone solo los que están en `images/items/`; los demás van sin ícono, con un aviso que los
  nombra, y entran solos cuando thanosvibs los publica.

## Textos de las skills

- **«Give Power» sin tiempo**: ver la sección de `docs/MODELO.md`. Un «Give Power» que la API publica sin la etapa que
  se activa (Morgan Le Fay — Fallen Soul) va con lo del juego (`scripts/contenido/skills_juego.json`; la skill lleva
  `j` y la app la marca «según el juego»).
- **`$TIME` y `$TICK`** se reemplazan por el número solo (`marcadores` en app.js): los textos ya traen la unidad («for
  $TIME sec.», «durante $TIME s.»).
- **Códigos y objetivos del juego.** Los códigos en lugar de nombres (`scripts/codigos.py`, `contenido/codigos.json`; el
  efecto lleva `cn`) y los «Target ID» (`contenido/objetivos_juego.json`), de las fichas de skills de las notas.
- **Daño elemental.** Se lee como en el juego: el elemento y de qué ataque sale («Daño de fuego: 65% del ataque de
  energía»); el tipo entre paréntesis solo si no es el del ataque.
- **Sin recarga** (la fuente pone 0 s), la skill es constante y no se dice nada de su recarga.
- **Lo que la ficha dice y la API no escribe igual.** «Enables attacking enemies who have activated the Ignore Targeting
  effect» va con la etiqueta de la API para eso (Guaranteed Targeting, id 319), en la etapa de daño. «Move using the V-Pad
  while using a Skill» no tiene etiqueta y queda en las notas del archivo. Donde la API pone un código y la ficha un nombre
  (la skill que reinicia «Resets Cooldown for skill, …»), va el nombre, con su traducción en `traducciones/`.
- **Soportes que Leads & Supports no publica** se derivan de la pasiva, la Tier-2 y la de uniforme con la regla de los
  liderazgos (`liderazgos.partes_soporte`); lo de a mano acepta `signo` -1 y `requisitos` (el Tier que pide un soporte).
  El soporte va en la skill con el nombre que le da Leads & Supports solo si esa skill lo da.

## Idiomas y dudas

- **El español del juego manda** sobre las traducciones propias (`scripts/contenido/terminos_es.json`, validado por
  `scripts/terminos_es.py`). Los nombres de las skills son propios: no se traducen con el juego (decisión de Ezequiel).
- **«≠»**: la información que el coreano, el inglés y el español del juego dicen distinto va marcada en la app
  (`scripts/contenido/dudas.json`, `scripts/dudas.py`, `MFF_DUDAS`). Donde dos fuentes no coinciden, la app muestra las
  dos y no elige en silencio.
- **Universo Marvel**, en el juego, muestra a todos los personajes con rango, nivel, maestría, categoría y potencial
  elegibles, y sus pegadores: es fuente del instinto (thanosvibs lo publica; donde el juego dice otro, va como cambio
  propio, fuente `juego-universo-es`) y de la progresión (`fuentes/progresion/`).
- **mffguide.fyi** («Guía MFF de la comunidad», hecha por un jugador): solo hechos del juego, marcados sin confirmar
  (`fuentes/mffguide/`); su criterio (mazos ideales, equipos, veredictos) no entra.
