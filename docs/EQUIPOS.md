# Equipos

Cómo cuenta la app un equipo hoy: reglas de Ezequiel, tabla de valor, efectos iguales, bonos y strikers. El armado se
rehace como consulta sobre tags (#34), y eso reemplaza la sinergia, la tabla de valor y las listas: **las reglas y los
casos de este documento son lo que el diseño nuevo tiene que respetar; el puntaje, no**. A quién le sirve cada stat lo dice
el catálogo (`docs/MODELO.md`).

## Reglas de Ezequiel

- **PvP:** los tres tienen que tener anti-mermas (quitar todos los debuffs), del liderazgo del líder, del soporte de alguno
  o propio; sin eso es un mal equipo. Si viene de un soporte, el lugar de líder queda para otro liderazgo. En PvE no hace
  falta.
- **Prioridad en PvP:** anti-mermas, vida, todos los ataques, todas las defensas, ignorar esquiva y el efecto de los debuffs
  («es útil, está por debajo de todas las defensas»).
- **Liderazgos en PvE:** pesan los de daño (ataque, daño elemental, daño a jefes), cada uno a quien pega con eso. Uno de
  todas las velocidades es inútil; uno de resistencias solo le sirve a quien tiene una mejora de daño según su resistencia.
- **DPS:** sin quien pegue, un equipo no es relevante. Agent 13 no le aporta nada a ningún equipo; Black Cat sirve de soporte
  o de líder, no de DPS; Apocalypse es las tres cosas.
- **Sinergia y strikers:** relevantes, no definitorios. Los strikers solo desempatan («MUY poco... un sistema de desempate»).
- **Líder:** un trío tiene un solo líder, el mismo en las listas de los tres. Un liderazgo que se activa con una condición
  pesa la mitad, sin mirar los porcentajes. Donde se ve un equipo, el líder va primero, a la izquierda como en el juego, con
  una marca en el retrato.
- **Sin función, no hay lista:** un personaje que no está en las tier lists del contexto, o solo como «Not for wbl», no arma
  combinaciones en ese contexto.
- **Ataque contra daño a una facción:** para hacer daño hay que superar la defensa o la esquiva del rival. No está claro
  cuál aporta más, siempre que haya anti-mermas. La excepción rara es el liderazgo de Molecule Man.

## Efectos iguales

El juego no deja solapar habilidades iguales. Cuando a un integrante le llega el mismo stat de dos o más fuentes, **las
estadísticas se suman y las habilidades cuentan una vez**, la de mayor valor (Ezequiel). A igual valor, o sin valor, la
primera en este orden: la propia (de sus skills o de su soporte), la del liderazgo del líder y la del primer soporte en el
orden del trío (el líder primero, los otros dos por su clave: un orden fijo, para que el trío sea el mismo desde la lista de
cualquiera). Las demás no le suman nada.

Qué es cada stat lo dice `acumula` en `soporte` de `scripts/contenido/catalogo.json`; la tabla entera, en *Qué se acumula y
los topes* de `docs/CATALOGO.md`. En el código, `seAcumula` y `fuenteQueSeAplica`. No son obvios:

- Cuentan una vez: Remove All Debuffs y Debuff Immunity, las inmunidades, barrera, escudo, revivir, inmortalidad, lo de
  Molecule Man entre facciones y Guaranteed Critical Rate (con el tope de la prob. de crítico).
- Se suman: Heal (una curación de una vez, no la tasa de recuperación), Ignore Non-Boss Damage Decrease, «Super Armor, All
  Basic Defenses» (el número es el de las defensas), Max Dodge y Attack Defense.

Un soporte que solo le da al otro lo que ya tiene no los vincula. De los C.T.P. hay reglas oficiales (vale el mayor);
de los soportes, no hay nada oficial (hallazgo `efectos-repetidos` en `docs/AUDITORIA.md`).

## Topes

El tope de cada stat lo dice la guía de thanosvibs, parte 3 (`topes` en `scripts/contenido/guia.json`), y qué stat lo tiene,
el catálogo (`tope`). La ventana del «Por qué» lo muestra y avisa si lo que suman los buffs pasa lo que queda desde la base
(la velocidad de ataque, con tope de 130% desde 100%, deja 30%). Cuenta solo lo que le llega del equipo, sin lo que el
personaje ya tiene ni los bonos, y no cambia los puntos.

## Tabla de valor

`scripts/contenido/valor_equipos.json` (`MFF_VALOR`), una fila por contexto; cada modo de juego usa la de su tipo (`tipo` en
`modos.json`). La app no tiene ningún peso escrito. El build para si un stat no está en el catálogo, si un modo no tiene
fila o si falta un dato. Pesos confirmados por Ezequiel:

| Fila | PvP | PvE |
|---|---|---|
| Requisito | Anti-mermas para los tres | Ninguno |
| Liderazgo, por integrante al que le llega y le sirve | Vida 2,5; todos los ataques 2 (también la acumulable); todas las defensas 1,5; ignorar evasión 1; efecto de los debuffs 0,5 | Cada uno de daño 2: todos los ataques, ataque físico y de energía, daño de cada elemento y de todos, daño a jefes |
| Liderazgo condicional | La mitad | La mitad |
| Cada nivel de fila de cada DPS (3 la más alta) | 2 | 2 |
| Cada soporte con el que a otro le llega algo que se le aplica y le sirve | 1 | 1 |
| Cada bono de equipo activo | 1 | 1 |
| Strikers | Desempatan | Desempatan |

### Cómo se aplica en las combinaciones de 3

- **Quién es DPS, soporte o líder** sale de las filas de las tier lists: Arena de Equipos para PvP; Batalla de Alianza y
  World Boss Legend para PvE (`scripts/contenido/roles_listas.json`; el build para si una fila cambia).
- **Entra** un trío si alguno es DPS del contexto y cumple el requisito con algún líder. Cada compañero tiene que tener
  vínculo con el de la ficha (le da o recibe un soporte o el liderazgo del líder del contexto, y le sirve; o comparten un
  bono) o ser DPS del contexto.
- **Anti-mermas:** Remove All Debuffs y Debuff Immunity, los mismos en el filtro, el detalle, la casilla y el índice. Lo
  propio cuenta para su dueño (la Tier-2 de Knull). Uno que se activa con una probabilidad (Captain America, 50% al recibir
  un debuff; Hulkling, 25% al recibir un golpe) no cubre, y se dice; sobre el de Captain America, Ezequiel: «dejalo así».
- **Líder:** el que más suma de los que cumplen. A igual puntaje, el mejor ubicado en las tier lists del contexto; después,
  la clave. No depende del orden del trío. Cada stat del liderazgo cuenta una vez, aunque venga en varias líneas.
- **Sin contexto** (puntos para él, tus equipos, favoritos, comparativa, «cómo entraría»): lidera el que más suma en la
  sinergia (3 por cada slot Notable con el que a otro le llega algo que le sirve, 2 si no); a igual puntaje, el mejor
  ubicado en la General. En una tarjeta de PvP o PvE, los puntos se cuentan con el líder del contexto.
- Los efectos de artefacto cuentan como si lo llevara, marcados con «*».

### Casos de referencia

Pares reales que comparó Ezequiel. `pruebas/verif_contexto.py` los comprueba; el diseño nuevo de equipos se mide contra
estos.

| Contexto y foco | Mejor, según Ezequiel | Contra | Puntos |
|---|---|---|---|
| PvP, Galactus | Thanos — Annihilation (líder) + Kang — Rama-Tut: tres DPS | Black Cat — Queen in Black + Wasp — Quantumania (líder): un DPS | 24,5 a 18,5 |
| PvE, Thor | Phil Coulson — Winter Ops + Invisible Woman — The Fall of the Fantastic Four (líder): un DPS | Crystal — Spring Lady (líder) + Mephisto — Master of Hell: dos DPS | 19 a 18 |
| PvP, Thor | Wasp — Quantumania (líder) + Sentry — Thunderbolts*: un DPS | Silver Surfer — Void Knight (líder) + Gorr: dos DPS | 19,5 a 17,25 |
| PvP, Jean Grey — Summer Flare Phoenix | Black Cat — Queen in Black (líder) + Invisible Woman — First Steps: un DPS | Knull + Gorr: tres DPS GOd | 20 a 19 |

- **Galactus.** «Thanos es el mejor líder por el agregado de las mermas y mejoras de daños y defensa, y los 3 son DPS»;
  Black Cat + Wasp «es una opción depositando todo el peso en que Galactus haga el trabajo».
- **Thor.** No tiene función en PvP ni en PvE: los pares valen por los otros dos. Los ataques y las defensas de Silver
  Surfer — Void Knight se activan al recibir un debuff: valen la mitad.
- **Jean Grey.** Knull y Gorr no pueden liderar: solo el liderazgo de Jean Grey les da anti-mermas a los tres. El de Black
  Cat no los trae: solo sirve si un soporte se los da a los tres (acá, el de Invisible Woman; con Galactus, el de Wasp).
- **Silver Surfer — Void Knight, Knull — Ancient History y Gorr — The God Butcher (PvP).** Lidera Gorr: «es notoriamente
  mejor liderazgo para villanos». Da PG +35% permanente; Silver Surfer, ataques y defensas solo al recibir un debuff.
- **Doctor Voodoo — Savage Avengers con Adam Warlock (PvP)**, con Wasp — Quantumania de líder: bien armado. Entra por su
  Tier-2, «Voodoo Shield», que ignora 30% de evasión para todos los aliados.

### Lo que falta decidir

- Cómo cuenta Molecule Man: ignora los aumentos y las bajas de daño entre facciones y en PvP hoy solo le suman los
  anti-mermas.
- El daño contra una facción, que no cuenta en el liderazgo de PvP. NamuWiki dice que un equipo de Timeline suele llevar un
  «buffer» de eso, como Colossus.
- Los compañeros sin función en el contexto: entran si tienen vínculo.
- El artefacto de Robbie Reyes (fuego según la resistencia, para los aliados Llama): «le sirve» no ve el equipo.

## Índice para armar equipos

Las categorías en que se agrupa lo que da cada liderazgo y soporte, en la ficha, en los filtros del roster («Su liderazgo
da», «Su soporte da», «Que le llegue y le sirva a») y en las casillas de cobertura. No cambia los puntos.

| Categoría | Stats de thanosvibs |
|---|---|
| Ataque físico; ataque de energía | Physical Attack; Energy Attack |
| Todos los ataques | All Basic Attacks (también la acumulable) |
| Daño de fuego, hielo, eléctrico, veneno, mental | Fire Damage (y Fire Damage by % Fire Resist), Cold, Lightning, Poison, Mind Damage |
| Daño de todos los elementos | All Element Damage |
| Ignorar evasión | Ignore Dodge |
| Todas las defensas | All Basic Defenses, Super Armor + All Basic Defenses |
| Vida | HP |
| Anti-mermas | los de la tabla de valor |

## Bonos de equipo

`scripts/bonos.py` lee la sección Team Bonus de cada personaje en la wiki y la junta con lo visto en el juego
(`scripts/contenido/bonos.json`), que manda. Un bono es un conjunto de integrantes (los nombres tienen erratas entre
páginas). Vale lo que dice la mayoría de sus páginas; si empatan, la app muestra todas las versiones. Los stats se escriben
como los de Leads & Supports, y la recarga y la duración de control siempre bajan, aunque la página ponga la flecha al
revés. Lo que no cierra: `docs/AUDITORIA.md`, sección 10; lo que falta confirmar en el juego, #19.

Cada bono con todos sus integrantes en el equipo suma 1 si le sirve a alguien, y los vincula entre sí. Dudas:

- **«X 2 Bonuses»**: la wiki anota qué parejas de un trío tienen su propio bono; sugiere que se activan todos a la vez
  (probable), y la app suma cada uno.
- **Attack Defense, Critical Defense y Max Dodge**: no se sabe qué suben. Van como los escribe la wiki.

## Strikers

`scripts/strikers.py` lee la pestaña Striker de cada personaje en la wiki: quién aparece a pegar junto a él, con qué
probabilidad y cuándo. El striker tiene que estar en el mismo equipo (lo dice el juego en esa pestaña). Que la lista no
dependa del uniforme es probable. A más de cien personajes, casi todos recientes, la wiki no se la tiene (#28); cargar los
vistos en el juego falta decidirlo (#15). Lo que no se pudo leer: `docs/AUDITORIA.md`, sección 11.

En World Boss, los jefes resisten lo que aplican los strikers: el mismo efecto más de dos veces dura menos, lo acumulable se
acumula una vez y no vuelve a entrar por 5 s (notas oficiales del 21 de abril de 2020).

**Set Striker** es otro sistema, que la app no tiene (#28): un striker elegido para cada personaje (6★ o más), que aparece
con su Striker Skill. Su nivel es el de mejora del personaje equipado, con 2 más si su instinto es el del Tier-4 (notas
oficiales del 1 de junio de 2022).
