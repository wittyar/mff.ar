# Datos: fuentes, skills y traducciones

De dónde sale cada dato y cómo se transforma hasta `data.js`. Cómo se corre y se publica, en `docs/PUBLICAR.md`; qué se
deduce, en `docs/MODELO.md`; lo propio encima de thanosvibs, en `docs/PROPIO.md`. El detalle de cada script está en su
docstring.

## Dónde vive cada cosa

- `data.js`: la única fuente de personajes, uniformes, skills, imágenes, tier lists importadas y lo demás que viene de las
  fuentes. La app nunca lo copia a la capa.
- `datos.json`: el sha256 y el tamaño de cada archivo que baja la app, y la lista de imágenes con su origen.
- `datos/<formato>/`: los mismos, en la carpeta de su formato; de ahí los baja la app instalada. Las de formatos viejos no se
  borran: las usan las versiones viejas.
- `capa.json` (carpeta de datos del usuario): solo lo del usuario (personajes propios o editados, equipos, favoritos,
  descartados, tier lists propias, atributos marcados, hojas de ruta, topes, preferencias). De un personaje del juego que
  editaste guarda solo lo que cambiaste (`ediciones`), encima de los datos vigentes. Cada ventana guarda con la revisión
  que leyó: si otra guardó en el medio, el servidor no escribe y la ventana pide recargar. Un `capa.json` ilegible frena el
  arranque en vez de pisarlo.
- `scripts/contenido/`: lo curado a mano, cada bloque con su fuente. El build corta si no cierra con los datos.
- `scripts/traducciones/`: las tablas de traducción, editables a mano.
- `fuentes/`: copias versionadas de lo que no se vuelve a bajar igual: `foro/` y `cafe/` (notas en inglés y en coreano),
  `guia-armado/`, `juego-*/` y `capturas/` (transcripciones), `progresion/`, `mffguide/`, `objetos/`, `propio/`.
- `work/`: lo bajado por `fetch_all.py`; git no la sigue.

La versión del juego sale de `/api/updates` de thanosvibs (la última con fecha pasada), no de una tier list.

## Skills

De `/api/characters/<retrato>/skills`. Cada retrato (el base y el de cada uniforme) tiene su propio set completo.
`fetch_all.py` (`texto_limpio`) guarda los textos sin espacios en las puntas ni antes de los dos puntos, porque
thanosvibs los pone y los saca; el catálogo, las traducciones y `fuentes/propio/` van en esa forma. Si un texto de daño
no se puede leer, el build corta (`DMG_PARECE` en `skills_api.py`).

- **Recarga 1** en la Definitiva de Tier-3 y la Striker: se cargan con su barra, y la app lo dice así. Donde Leads & Supports
  le da a un efecto otra recarga que la de la skill, la app dice las dos.
- **Efectos tipados** (`abilityId` + etiqueta de un vocabulario cerrado, duración y tick): el análisis, los roles y los
  filtros salen de ahí, no de una expresión regular sobre texto libre.
- **Objetivos:** `OBJETIVO_GRUPO` en `scripts/dominio.py` dice qué campo define cada grupo de aliados.
- **Lo que la API no trae:** la geometría del golpe (cantidad, melee/ranged, área, empuje) y los atributos de la skill
  (Ignore Targeting, Ignore All Targeting, Guard Break, Super Guard Break). Los atributos se marcan a mano en la ficha y
  viven en la capa, por retrato y tipo de skill (`thanos7::Active 1`), así que sobreviven a las sincronizaciones (#38).
- **Formato:** cada efecto guarda el índice de su patrón y sus números (`{"a":12,"p":3,"v":[152,1067]}`), y el texto se arma en
  el navegador desde `MFF_TABLAS`, en el idioma activo.

**Marcadores sin resolver** (`$HEROSUBTYPE1`, `$HEROCLASS1`: la facción, el tipo, la raza o la habilidad). Los completa
`scripts/marcadores.py`, en este orden: a mano (`scripts/contenido/marcadores.csv`, con su fuente), Leads & Supports y la
wiki, siempre de la misma skill, con el mismo porcentaje y en el mismo sentido. En la ficha, el valor completado va
subrayado y dice de dónde salió; lo demás sigue «sin especificar». Los pendientes y lo que difiere: `docs/AUDITORIA.md`,
sección 8. `python3 scripts/marcadores.py` agrega a la tabla una fila vacía por pendiente.

## La guía de armado de Cynicalex

La planilla se edita a mano y su formato es libre, así que no se lee directo: `fetch_all.py` baja las dos pestañas y
`scripts/guia_armado.py` las acepta solo si las entiende (encabezados, leyenda textual, al menos 200 filas y el 80% de los
nombres y valores). Si las acepta, pasan a ser la **copia en uso** (`fuentes/guia-armado/`), que es la única que lee el
build. Si no, la copia queda como está, `estado.json` anota los motivos y la app los muestra en Ajustes. Un valor suelto que
no se entiende no la rechaza: viaja tal cual, marcado.

Da una fila por personaje, con su mejor uniforme: si está abierto otro, la app lo dice. Las columnas que repiten lo que trae
thanosvibs no se usan.

## Auditoría

`scripts/auditar.py` contrasta en cada build thanosvibs con la wiki y consigo mismo. **No corrige nada**: una diferencia es
algo para revisar en el juego (la wiki suele estar vieja), no un error confirmado. El informe va a `docs/AUDITORIA.md`; cada
ficha muestra lo suyo en «Verificación entre fuentes». Lo que no se detecta solo está en `scripts/contenido/hallazgos.json`.
Lo único que el build corrige de thanosvibs, con aviso, está en `scripts/fuentes.py` y en la sección 5 del informe.

## Tier lists

Se importan todas las listas públicas de thanosvibs con las filas y los rótulos de su autor, sin convertirlas a S–D: muchas
filas no son un ranking (`strikers`, `best support`, una fila por C.T.P.). Una entrada puede estar en varias filas. Son
listas de autor, no rankings oficiales.

## Traducciones

- **Skills** (`scripts/skills_api.py` con las tablas de `scripts/traducir.py`): cada descripción se normaliza reemplazando los
  números por `#`; el patrón se busca en `scripts/traducciones/efectos.json` y la app reinyecta los números en orden. Un
  patrón con otra cantidad de `#` que el original corta el build.
- **Lo demás** (`scripts/fuentes.py`): por texto exacto; las líneas de artefacto, por patrón. Las rotaciones que son solo
  notación no se traducen.
- **Nunca se emite una traducción aproximada**: lo que no tiene traducción viaja en inglés, la app lo marca y el build lo
  lista en `work/sin_traducir_*.json`.
- El español del juego manda sobre las traducciones propias (`docs/PROPIO.md`, *Idiomas y dudas*).
- Los nombres de personaje, uniforme, C.T.P. y artefacto quedan en inglés a propósito: son el identificador con el que la app
  se cruza con el juego, la wiki y thanosvibs. Los modos, los objetos y lo demás que nombra el glosario del juego van como en
  el juego en español; `vocabulario` (`scripts/contenido/terminos_es.json`) hace parar el build si vuelve el término viejo.
