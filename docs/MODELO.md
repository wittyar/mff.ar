# Modelo del juego

El modelo que arma la app por **variante** (un personaje con un uniforme): qué características tiene, qué hace con sus
skills, de dónde sale cada dato y qué se deduce, con su regla. Junta las fuentes en vez de mostrar cada una por separado,
para poder razonar cómo funciona el juego. La ficha, el roster, la sinergia y las combinaciones leen de él.

| Tema | Dónde |
|---|---|
| Identidad, perfil de combate, catálogo de efectos, análisis, roles, liderazgos y soportes derivados | este documento |
| Equipos por contexto, efectos iguales, topes, tabla de valor, casos de referencia, bonos de equipo, strikers | `docs/EQUIPOS.md` |
| Qué dice el juego: glosario en coreano, pantallas, fichas, NamuWiki, dudas del juego | `docs/JUEGO.md` |
| Lo propio contra thanosvibs, adelantos, retratos, textos de las skills | `docs/PROPIO.md` |
| De dónde se baja cada fuente, marcadores, guía de armado, traducciones | `docs/DATOS.md` |

Cuántas variantes hay en cada caso lo dicen los informes que genera cada build: `docs/AUDITORIA.md`, `docs/CATALOGO.md`
y `docs/COMPLETITUD.md`.

## Decisiones de Ezequiel

- La meta es unificar las fuentes para razonar el juego, no copiar lo que muestra cada una.
- PvE y PvP se evalúan a la par, cada uno con su lectura.
- Sin topes: un efecto cuenta por lo que da, aunque ese stat ya esté al tope.
- Sin números: el modelo dice qué da cada cosa, a quién le llega y si le sirve; no estima el daño.
- Los roles no existen en el juego: dicen qué le aporta cada variante al equipo.

La pestaña Análisis y el armado de equipos están en revisión (#33, #34).

## La unidad es la variante

Un uniforme puede cambiar la clase, el bando, las habilidades, el género y la raza, y tiene sus propias skills, liderazgos
y soportes. Ebony Maw es Universal con su base y con Infinity War, y Detonación con Dark Obsidian Armor y con General's
Hand. Todo lo que sigue es por variante.

El **último uniforme** de un personaje (el filtro «Solo el último uniforme» de las combinaciones) es el que salió en la
versión del juego más alta según thanosvibs (`up.update`, de `/api/updates`; número por número y la letra después: 9.1.5a
antes que 9.1.5b) y, a igual versión, el de número de uniforme más alto (el final del id: Deadpool & Wolverine, 10800164,
sobre Nicepool, 10700164). Sin uniformes, es la base; con uniformes, la base no cuenta.

## Identidad

| Característica | Valores | Qué hace en el juego | Fuente |
|---|---|---|---|
| Clase | Combate, Detonación, Velocidad, Universal | Ventaja de tipo: más daño contra la clase a la que le gana y menos daño recibido de ella. Combate > Velocidad > Detonación > Combate. Universal les gana a las otras tres con una ventaja menor y no tiene debilidad (en la sinergia suma igual, y se dice). La fuerza depende de la mejora de tipo (`docs/JUEGO.md`). Restringe liderazgos y soportes. | thanosvibs (`type`); wiki; guía de thanosvibs, parte 3; guía del juego (Type Affinity); la ventaja de Universal, confirmada por Ezequiel |
| Bando | Superhéroe, Supervillano, Neutral | Restringe liderazgos y soportes; hay efectos de daño contra héroes o villanos. | thanosvibs (`side`); guía del juego (Side) |
| Raza | Humano, Mutante, Inhumano, Alienígena, Criatura, Otro | Restringe liderazgos y soportes; hay efectos contra una raza («excepto mutantes»). | thanosvibs (`allies`) |
| Género | Masculino, Femenino, Neutro | Hay efectos de daño contra un género. | thanosvibs (`gender`) |
| Habilidades | Agente, Orden Negra, Simbionte...; de 1 a 3 por variante | Restringen liderazgos, soportes y skills de artefacto («Restricted by Ability: Black Order»). | thanosvibs (`ability`) |
| Habilidad de World Boss | una de sus habilidades | El bono que da como striker de World Boss (`docs/JUEGO.md`). La app no lo usa en los equipos. | thanosvibs (`world_boss_ability`); NamuWiki |
| Instinto | Justicia, Orden, Destrucción, Crueldad | Capa de daño aparte, según los stats de instinto (crecen con el rango y el nivel), que solo se defiende con habilidades de instinto; los buffs y debuffs de stats básicos no la tocan. Sus porcentajes rinden más contra quien tiene menos instinto total. Los escudos de los C.T.P. Regeneration y Veteran también lo bloquean. La guía de thanosvibs la da por irrelevante por ahora. | thanosvibs (`instinct`), con lo visto en el juego encima (Destroyer: Destrucción, no Orden); la wiki, solo en la auditoría; guía del juego (Instinct) |
| Origen | MCU, Cómic, Animación... | Sin efecto conocido en combate. | thanosvibs (`original`) |
| Progresión | Tier (T2, T3, T4); skill 6 (Tier-3 o Trascendido); Striker (T4) | La skill 6 de un Trascendido se recarga aunque no esté en pantalla (guía, parte 4). | thanosvibs (`skill6`, `tier-4`, `striker_skill`) |
| Stats propios | recuperación y resistencias elementales | Los únicos stats que la fuente publica por variante. | thanosvibs (`stats`) |

La auditoría contrasta clase, bando, género, raza y tipo de ataque con el infobox de la wiki (`docs/AUDITORIA.md`,
sección 2). La app usa thanosvibs.

## Perfil de combate (deducido)

Regla única (`scripts/modelo.py`), sobre el daño de las skills activas (las cinco y la skill 6; la Striker no). Se calcula
en el build y viaja en `MFF_PERFIL`, por retrato:

- **Escala con**: de qué ataque sale el % de daño (físico, de energía o la vida), con su parte del total. Según la guía
  (parte 3), cada personaje escala con un solo ataque, que es el que se construye; el tipo de daño de cada skill no lo
  cambia.
- **Tipos de daño**: físico y/o de energía. Importa contra los reflejos y en las etapas que solo reciben uno (la guía cita
  el World Boss Ultimate de Ebony Maw).
- **Elementos**: fuego, frío, rayo, veneno, mente. Son un modificador del daño, no un tipo aparte: un buff de un elemento
  solo sirve si sus skills lo tienen, y los buffs del mismo elemento se suman entre sí.
- **Daño según la resistencia**: los elementos cuya resistencia le sube el daño. Según Ezequiel, un liderazgo o un soporte
  de resistencias solo le sirve a quien tiene esa mejora. Sale del artefacto exclusivo, cuando es para él («Increases Cold
  Damage by [P1]% of Cold Resist»), y de la Element Conversion de la Striker de Ghost Rider y de Hades, que la fuente
  publica con el elemento sin resolver: vale el de su daño, fuego en los dos. El artefacto de Robbie Reyes le da esa mejora
  a los aliados Llama solo si él está en el equipo: no entra en el perfil de nadie.

## El catálogo de efectos

thanosvibs publica el mismo efecto de dos lados: la API de skills, como una etiqueta tipada (`ALL BASIC ATTACKS INCREASE`),
y Leads & Supports, como un stat (`All Basic Attacks`). El catálogo (`scripts/contenido/catalogo.json`, curado) hace que
las dos apunten a los mismos efectos y contesta una sola vez, por efecto:

| Pregunta | Dónde está la respuesta |
|---|---|
| Qué es | El efecto y su grupo (ataque, daño, elemento, control, reducción de daño...). |
| Cuándo aplica | Lo propio del efecto, en su condición (contra ciertos rivales, se acumula, según la vida...). La activación y la duración son de cada skill o soporte. |
| A quién le llega | Si lo recibe su lado o el rival, en la etiqueta. A qué aliados: el objetivo de la skill o la restricción del soporte. |
| A quién le sirve | Una regla por efecto, la de sus skills, contra el perfil de combate y sus skills; y una por stat de Leads & Supports y de bonos (`soporte`), la que usan los equipos. |
| PvE y PvP | Una lectura por modo, del grupo o propia del efecto. |
| Fuente y certeza | Comprobado (lo dice una fuente citada), probable (se deduce del texto) o conjetura. |

A quién le sirve un liderazgo, un soporte o un bono es **una sola regla, la del stat en el catálogo**; la app no tiene
reglas propias (sinergia, combinaciones, índice, casillas, «Por qué», PvP y PvE leen esa). Casi siempre es la del efecto;
difieren, por decisión de Ezequiel:

- Todas las velocidades: a nadie como liderazgo, soporte o bono; en las skills (el frenesí) cuentan.
- Las resistencias: solo a quien tiene una mejora de daño según esa resistencia; en las skills, a cualquiera.
- El efecto de los debuffs (All Debuffs Effect): a cualquiera («es útil»); en las skills, a quien aplica debuffs.

Las etiquetas que la fuente usa para dos cosas se clasifican por el texto: `MINIATURIZE` achica al personaje y le sube los
stats, o achica al rival y se los baja; `Counter Reflect` protege de todo reflejo o solo del físico.

`scripts/catalogo.py` lo valida en cada build. Un error del contenido (un efecto que no existe, una lectura «comprobada»
sin fuente) corta. Una etiqueta, un patrón o un stat nuevo que el catálogo no tiene se avisa, va a la sección 9 de
`docs/AUDITORIA.md` y, si es un stat, cuenta para todos y la app lo dice. El catálogo entero, para leer:
`docs/CATALOGO.md`.

**El número de cada efecto** (`modelo.valores`, `MFF_CATALOGO.valor`): un texto puede subir varias cosas juntas. Sin «#»,
el efecto no tiene número; con un solo «#%», es ese; los demás patrones van a mano en `catalogo.json` (`valores`), y el
build corta si a un efecto le falta su número o si sobra una entrada.

**Lo que más vale en PvP** (`catalogo.json`, `pvp`; Ezequiel): la supervivencia y lo que la atraviesa, por sobre el resto.
Para él: perforación (también ignora los i-frames), inmunidad a todo el daño, anti-mermas, curarse, inmunidad a romper
guardia, superarmadura, reducción del daño recibido e ignorar la del rival. De soporte: reducción del daño recibido y del
daño por impacto en cadena.

## Lo que hace cada variante con sus skills

`scripts/modelo.py` (`analisis`, `MFF_ANALISIS`) recorre cada efecto de cada skill y anota:

- **Qué efecto es**, con el catálogo.
- **A quién le llega.** Lo que se aplica al rival va al rival. Lo demás, al objetivo de la etapa: él, si no tiene o es
  «Self»; el equipo, con qué aliados, si es un grupo; o sus invocaciones. «All Allies for the first effect, Self for the
  second effect» manda el primer efecto al equipo y el resto a él.
- **De qué skills sale y cuándo.** Las apariciones de un mismo efecto se juntan si comparten destino, aliados y condición.
- **Si le sirve**, cuando es para él.
- **Lo que la fuente no dice.** «Give Power» («Acquires the following effect») es un envoltorio: lo que otorga viene
  después, en la misma etapa o en las que siguen. En una etapa con un objetivo por efecto, lo que sigue va a otro objetivo
  y no es lo que otorga. Si no sigue nada, la fuente no lo dice y se muestra así.

El daño de los golpes no va acá: es el perfil de combate.

### Roles

| Rol | Regla |
|---|---|
| Soporte | Le da algo a sus aliados fuera del liderazgo. |
| Tanque | Provoca, o le baja al equipo el daño que recibe. |
| Control | Le aplica al rival 3 o más controles distintos. |
| Daño | Todos. |

Son por variante (no se juntan los uniformes). Pesan en el filtro de rol del roster y en los «roles cubiertos» de la
sinergia.

## Liderazgos y soportes que Leads & Supports no publica

Los deriva el build de las skills de la API (Ezequiel: «tomalos de ahí»). Es la única ruta; el algoritmo, paso por paso,
está en el docstring de `scripts/liderazgos.py`. Llegan en `MFF_SOPORTES` como los demás, con `"src": "api"`, y la app dice
«según la skill del juego». Reglas que fijan el resultado:

- **Lo que publica Leads & Supports manda.** Un liderazgo se deriva solo si no publica el de la variante; un soporte, solo
  si no publica ninguno de esa skill (pasiva, pasiva de Tier-2 o pasiva de uniforme).
- **Todo o nada por slot.** Objetivo con restricción conocida, activación y cada efecto con su correspondencia y sus
  valores. Lo que no cierra no se deriva ni se inventa: queda listado, con el motivo, en la sección 12 de
  `docs/AUDITORIA.md` y en `docs/COMPLETITUD.md`. Lo que falta decidir, en #47.
- **La correspondencia** (qué stat da cada texto de la API) se aprende en cada build de los liderazgos que tienen las dos
  fuentes. Los soportes no enseñan, porque no siguen el orden de las etapas y daban contradicciones; se verifican igual.
- **Lo de a mano** (`scripts/contenido/liderazgos_api.json`), con el texto literal de la API: efectos, activaciones, lo que
  otorga un «Give Power» si lo dice el juego (`otorga`: Mephisto — Master of Hell y Sentry — Thunderbolts*) y el Tier que
  pide un soporte (`requisitos`: la pasiva de Molecule Man es para todo el equipo solo en T3). El build para si Leads &
  Supports dice otra cosa.
- **«Give Power» de una Leader Skill sin fuente**: el slot no se deriva y la app avisa que da un poder que ninguna fuente
  publica. En los pares con Leads & Supports tampoco se deduce de lo que Leads & Supports publica (decisión de Ezequiel).
- Lo derivado no lleva «Notable»: es una marca de thanosvibs que la API no tiene.

## Correcciones a la API de skills

- **Skills que el juego muestra distinto** (Ezequiel: «Corregir con el juego»): `scripts/contenido/skills_juego.json` trae
  la skill en el formato de la API, con su fuente; el build la usa con aviso y la app la marca «según el juego». Si la API
  ya publica lo mismo, avisa que sobra.
- **Objetivos «Target ID»**: `scripts/contenido/objetivos_juego.json` dice qué es cada número, según las fichas de las
  notas; el build parte la etapa en una por objetivo.
- **«Give Power» sin tiempo**: la API lo publica con `$TIME` sin valor, y las fichas de las notas tampoco dan un tiempo:
  muestran cada efecto otorgado con su propia duración, o sin ella. Decisión de Ezequiel: son constantes («Ponelas sin
  tiempo»). El build (`SIN_TIEMPO` en `scripts/skills_api.py`) pone «Obtiene el siguiente efecto.». Otro texto con `$TIME`
  sin duración sigue con el marcador y el build avisa.
