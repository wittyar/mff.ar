# TA GUIANAEL MFF

App de escritorio para Windows (HTML/JS sin dependencias, servida por un proceso Python local) para consultar y comparar
personajes de MARVEL Future Fight, ver para qué se usa cada uno y cómo armarlo, armar equipos y trabajar sobre tier lists.
**Material de consulta de uso interno/personal, sin fin comercial.**

Todo lo que viene de una fuente la cita; lo derivado se dice derivado; lo que falta en la fuente se marca como faltante en
vez de inventarse.

## Fuentes

- [THANO$VIB$](https://thanosvibs.money): personajes, uniformes, skills, costos de mejora, tier lists públicas, C.T.P.,
  artefactos, liderazgos y soportes, rotaciones, Alliance Battle, cromos, la Beginner's Guide, retratos e íconos.
- [Future Fight Wiki](https://future-fight.fandom.com): bonos de equipo, strikers, reglas de ISO, urus y gear, y el contraste
  de la auditoría.
- [Cynicalex Mega Guides](https://docs.google.com/spreadsheets/d/1H0Hcl9oVZV9gA266xkJAqPv5bD1qwqhC5NeVbLj_-FE): la guía de
  armado por personaje y la leyenda de su tier list.
- El juego, en capturas de Ezequiel (glosario, guías, fichas y C.T.P., en inglés, coreano y español).
- El [foro oficial](https://forum.netmarble.com/futurefight_en) y su par coreano, el café de Naver: notas de actualización.
- [NamuWiki](https://namu.wiki), páginas generales del juego en coreano.
- [mffguide.fyi](https://mffguide.fyi): valores, colecciones y obtención de los cromos; jefes de Jefe mundial.

## Qué hay en la app

La barra tiene cinco secciones y una búsqueda que abre la ficha de cualquiera; en el celular, las secciones van abajo.

- **Personajes**: todas las variantes, con filtros (clase, rol, tier, bando, instinto, raza, habilidad, efecto, objetivo, lo
  que da su liderazgo o su soporte) y orden por la tier list que elijas.
- **Ficha** de cada personaje y uniforme, sobre el color de su clase: arriba, en qué puestos está, qué le da al equipo, qué
  necesita y sus uniformes; abajo, *Resumen* (lo que lo distingue, cuánto pega cada skill, quién es), *Skills* (el kit de un
  vistazo, cada skill con su «Cómo funciona» y las rotaciones), *Armado* (C.T.P., artefacto, ISO-8, obelisco, opciones de
  uniforme), *Equipos* (bonos, strikers y todas las combinaciones de 3 con él, sin contexto, en PvP o en PvE), *Fuentes* y
  *Mi cuenta* (tus equipos, tu progreso, tus cambios).
- **Comparar** hasta 4 variantes, con seis métodos y uno sugerido según lo elegido.
- **Tier lists**: las públicas de thanosvibs con sus filas originales, y listas propias.
- **Modos**: qué pide cada uno y a quién ponen las listas; en Batalla de alianza, día por día.
- **Referencia**: **Objetos**, **Guía**, **Glosario** (el del juego en tres idiomas y los efectos de la app) e **Histórico**
  (qué llegó en cada versión, con las notas oficiales).
- **Mi cuenta**, en cuatro lugares: tus personajes (a quién tenés, progreso, propios, atributos marcados), tus equipos, qué
  jugar hoy, y mazos y copia de seguridad (exportar, importar, borrar). La **mesa** es el equipo que se está armando: el
  primero es el líder, como en el juego.

Ajustes, ayuda, recorrido e idioma (**ES / EN**, la interfaz y el contenido) están en el botón de la derecha de la barra.

## Instalar y usar

1. Bajar `TA-GUIANAEL-MFF-X.Y.Z.exe` de la [última release](https://github.com/wittyar/mff.ar/releases/latest).
2. Abrirlo. El instalador no está firmado, así que Windows muestra *«Windows protegió su PC»*: **Más información → Ejecutar
   de todas formas**. No pide permisos de administrador.
3. Queda un acceso directo en el menú Inicio.

La app abre en su propia ventana (Microsoft Edge en modo app, con un perfil aparte) y se cierra sola unos minutos después de
cerrar la ventana. La primera vez abre con los datos que trae el instalador y baja los retratos e íconos en segundo plano.
Sin conexión anda igual con lo que tiene, y lo dice.

- **Programa**: `%LOCALAPPDATA%\Programs\TA GUIANAEL MFF`.
- **Datos**: `%LOCALAPPDATA%\TA GUIANAEL MFF`: `capa.json` (lo tuyo), `respaldos/` (una copia de la capa por día y otra antes de importar, borrar o restaurar; quedan 7 de cada una),
  los datos del juego, `images/` y `registro.txt` (qué pasó en cada arranque). Desinstalar borra el programa, no los datos.

### Actualizaciones

Al abrir, la app consulta GitHub:

- **Datos del juego**: si hay nuevos de su formato (`datos/<formato>/`), se bajan solos, se verifican contra su sha256 y un
  botón recarga la ventana. Una versión vieja sigue andando con los datos de su formato y avisa que hay una nueva.
- **Versión de la app**: muestra las novedades y, confirmado, baja el parche, lo verifica, guarda el programa anterior en
  `programa-anterior/` y se reinicia sola. Si cambia Python, ofrece el instalador completo.
- **Si la app no arranca**, se abre la **pantalla de rescate** (`desktop/rescate.py`, sin `app.js` ni `data.js`): dice por qué
  y ofrece actualizar, bajar el instalador, volver al programa anterior o bajar los datos otra vez. A mano:
  `http://127.0.0.1:<puerto>/rescate`.

### Desde el repo

`MFF.bat` (Windows, con Python) o `MFF.sh` (Linux/macOS) corren el mismo lanzador sobre la copia del repo, con **la misma
carpeta de datos** que la app instalada; no pueden estar abiertas a la vez. Desde el repo no se aplican parches: se actualiza
con `git pull`.

## Documentación

| Documento | Qué contesta |
|---|---|
| `CLAUDE.md` | Cómo se trabaja en el repo: reglas, entregas, estado |
| `docs/MODELO.md` | Qué es cada variante, qué hace cada efecto y a quién le sirve |
| `docs/EQUIPOS.md` | Cómo cuenta un equipo: reglas de Ezequiel, tabla de valor, casos, bonos y strikers |
| `docs/JUEGO.md` | Lo que dice el juego y no es evidente: coreano contra inglés, pantallas, dudas |
| `docs/DATOS.md` | De dónde sale cada dato, skills, marcadores, guía de armado, traducciones |
| `docs/PROPIO.md` | El contenido propio contra thanosvibs |
| `docs/PUBLICAR.md` | Entregas, actualización de datos, release, versiones y formatos |
| `pruebas/LEEME.md` | Cómo correr las pruebas |

Los genera cada build, no se editan: `docs/AUDITORIA.md` (diferencias entre fuentes), `docs/CATALOGO.md` (el catálogo de
efectos), `docs/COMPLETITUD.md` (qué le falta a cada variante), `docs/HISTORICO.md` (thanosvibs contra las notas del foro) y
`docs/NOTAS_COREANO.md` (las notas en inglés contra las coreanas).

## Estructura

- `index.html`, `app.js`, `styles.css`: la app. `version.json`: versión, notas, Python y formato de datos.
- `data.js`, `datos.json`, `datos/<formato>/`: los datos generados.
- `scripts/`: el pipeline (`fetch_all` → `parse_instinto` → `foro` → `cafe` → `build`; lo corre `actualizar_datos.py`), con lo
  curado en `contenido/` y las traducciones en `traducciones/`.
- `tipografias/`: las tipografías de la app y sus licencias; `scripts/armar_tipografias.py` las pasa a
  `desktop/tipografias.py`, que es lo que viaja en el programa.
- `fuentes/`: copias versionadas de las fuentes y transcripciones de las capturas.
- `desktop/`: `lanzador.py` (entrada), `servidor.py` (la app y la API local), `rescate.py`, `actualizador.py` (datos, imágenes
  y parches) y `construir.py` + `instalador.iss` (la release).
- `pruebas/`: Playwright contra la app servida por el lanzador.
- `.github/workflows/`: desactivados; ver `docs/PUBLICAR.md`.
- `mff-thanosvibs-import.json`: export de los datos en otro formato, que arma el build; la app no lo importa.

## Limitaciones conocidas

- Probado en Linux y bajo Wine. **No probado en un Windows real**: la ventana de Edge en modo app, el cuadro de error y el
  aviso de SmartScreen.
- Los números reflejan lo que publica thanosvibs, que puede atrasarse respecto de un rebalanceo.
- La API de skills no publica cantidad de hits, melee/ranged, área ni empuje.
- Los personajes que agregues a mano no llevan skills.
- La sinergia, los roles y los puntajes son lecturas propias, no cálculos del juego (`docs/EQUIPOS.md`).
- Los bonos de equipo de la wiki están redondeados a un decimal, y faltan los de los personajes más nuevos.
- Que el juego le aplique el liderazgo al líder mismo no está comprobado; la cobertura de las combinaciones lo cuenta.
- La guía curada está escrita sobre la versión 12.1.5 de la Beginner's Guide: si thanosvibs publica otra, el build avisa.
