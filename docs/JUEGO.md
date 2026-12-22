# Lo que dice el juego

Lo que sale de las capturas de Ezequiel, del glosario en inglés y en coreano, de las notas oficiales y de NamuWiki, y que
no es evidente en los datos. Las capturas están indexadas en `fuentes/capturas/INDICE.md`; los 44 términos, con sus
diferencias y sus efectos, en `scripts/contenido/glosario.json` (la app los muestra en el Glosario); las contradicciones con
nombre, en `docs/AUDITORIA.md` (sección 7). **El coreano es el original**: donde el inglés difiere, la app dice «según el
coreano».

## Efectos: lecturas que no son obvias

- **Fractura** no es un control: baja todos los ataques básicos del rival (se acumula), cada curación le saca una carga y lo
  cura menos, y «quitar todos los debuffs» no la saca.
- **Mockery** es un debuff sobre los rivales: los obliga a atacarlo a él y les sube el ataque a ellos.
- **Encanto** y **Pérdida** frenan al rival (no se mueve ni usa skills); thanosvibs publica solo su daño continuo. Cada uno
  suma un control [Probable: el nombre es el mismo, pero ninguna fuente dice las dos cosas juntas].
- **Daño perforante adicional** es daño extra que ignora la defensa. No depende de la Perforación (atravesar invencibilidad,
  escudos o barreras): le sirve a cualquiera.
- **Incapacitación**, además de quitar los buffs, baja todas las defensas (se acumula).
- **Barrera:** dura un tiempo y una cantidad de golpes; no frena la rotura de guardia ni los debuffs. **Escudo:** frena una
  cantidad fija de daño.
- **Contraataque:** no se activa mientras el personaje es invencible.
- **Elasticidad:** da reducción del daño físico en cargas que se acumulan. La saca el sangrado; la cancelación y la
  incapacitación, no.
- **Muro (Wall):** no se usa junto con la barrera ni se suma a la reducción de daño.
- **Enraged** (reforjado de Rage) ignora el tope de daño crítico. **Vitality** (reforjado de Refinement) da inmunidad a la
  rotura y a la superrotura de guardia, y vida por segundo.
- **Quitar todos los debuffs con duración** protege mientras dura, desde que recibe un debuff (casi siempre 12 s) [Probable
  para los de 12 s]. No es lo mismo que la inmunidad: detención del tiempo, encanto, seducción, control mental y pánico
  alcanzan a los inmunes, pero no a quien tiene un efecto que quita todos los debuffs. La marca, en cambio, sí.
- **«Adaptation»** (Sentinel) es inmunidad al elemento del mayor daño recibido (notas del 15 de septiembre de 2020).
- **«Bonus Damage»** es probablemente el daño fijo extra («Additional Damage»), el único que sube con el nivel de la skill;
  ninguna fuente oficial lo dice en inglés (hallazgo `bonus-damage-adicional`). En inglés nombra también el daño continuo de
  la maldición y de la pérdida.

## Dónde el inglés traduce mal el coreano

- **피격 모션**, la reacción al recibir un golpe, sale como «basic attacks» en invencible, superarmadura, escudo, inmunidad al
  daño y contraataque. La invencibilidad no tiene que ver con el stat de ataque: los golpes no lo interrumpen ni lo mueven.
  La rotura de guardia corta la skill forzando esa reacción.
- **Jefes inmunes.** En detención del tiempo, encanto, seducción y control mental, el inglés dice «that have no debuffs»; son
  los jefes y rivales a los que no se les aplican debuffs.
- **«Type» es elemento (속성).** El daño puro no pasa por la defensa ni por las resistencias elementales; «TYPE PENETRATION»
  atraviesa una resistencia elemental; Type Amplification es amplificación de elemento. La excepción es Recharge Shield, donde
  sí es el tipo de escudo (físico o de energía).
- **Penetration** es 간파, leer el ataque: no es la Perforación. Corta el ataque del rival con una rotura de guardia. Es una de
  las dos opciones de reforjado de Regeneration y de Transcendence.
- **Crítico y evasión garantizados** suman un valor fijo a la probabilidad; el inglés dice «at a set rate».
- **Lo que omite:** Strike, Enraged, Fury y Type Amplification se activan al usar una skill; Ambush se activa sola; en
  Penetration la probabilidad también baja con menos Concentración que el rival; a Agonía no la quitan los efectos que quitan
  buffs.
- **Notas de actualización:** el inglés contra el coreano, por números, en `docs/NOTAS_COREANO.md`; las que traducen mal o
  dejan algo afuera están en `scripts/contenido/dudas.json` (tipo `nota`) y la app las marca con «≠». La nota coreana del 15
  de marzo de 2016 es la fuente oficial de los topes de resistencias (200%) y de recuperación (250%).

Nombres en coreano: Liderazgo 영웅심, instinto 천성, Destrucción 파멸, Crueldad 냉혹, Justicia 정의, Orden 질서. La comunidad
llama 상태이상 면역 a «quitar todos los debuffs» con duración, y 추가 피해량 al daño fijo extra.

## Personaje

- **Mejora de tipo.** En el máximo (6), una clase hace 60% más de daño a la que le gana y recibe 45% menos de ella. Universal
  solo sube el daño, igual contra las otras tres (17,5% en el nivel 5). La base sería 30%/30%, y 5% en Universal; el
  paréntesis de la pantalla, lo que suma la mejora [Probable: cierra con NamuWiki]. En PvE casi no pesa.
- **Maestría.** Con las estrellas rojas se habilita el liderazgo, y cada una suma lo mismo a los stats. El requisito cambia
  por variante (Mephisto — Master of Hell pide maestría 6).
- **Habilidades.** Cada una le da un efecto propio al personaje (Magia, ataque de energía +4%), que thanosvibs no publica y la
  app no tiene (hallazgo `habilidades-efecto-propio`, #16).
- **C.T.P.** Uno por personaje desde el Nv. 30 según la guía del juego, pero la ficha tiene ranuras, y cada una dice en qué
  contenido vale (PVP, PVE o los dos). Un reforjado (Mighty o Brilliant) conserva la opción fija y suma una de las dos de
  reforjado [Probable]. La ficha muestra el máximo de cada opción; los equipados pueden tener menos.
- **Artefactos.** Cada uno trae dos opciones (+250 a un instinto; otra al azar) y se compra en la tienda. Planet Eater, el de
  Galactus, es para los integrantes con Poder Cósmico, no solo para él: el build corrige a thanosvibs.
- **Opciones de uniforme en Mítico:** el juego muestra ataques y defensas +40%; falta saber por qué (#14).
- **Rol recomendado.** La ficha trae uno para jefes y otro para PvP, con íconos sin texto. Los roles de la app son propios.
- **Elite Gear.** Progresión de los Tier-4 con Nv. 80 y gear +30, con puntos para elegir stats. La app no la tiene.

## Equipo y cuenta

- **Pasivas de equipo.** Les llegan a todos aunque su dueño no sea el líder.
- **Todos los efectos del equipo.** El panel «All Effects» suma los efectos iguales de distintas fuentes y muestra aparte los
  que son contra ciertos rivales. Que el combate los sume igual es probable.
- **Bonos de equipo.** Hay de personajes y también por llevar tres de 6★ (ataques, defensas y vida +3,12%), que la app no
  tiene.
- **Lo que suma la cuenta.** El nivel de agente, los cromos (5, en mazos por contenido), las espadas y el S.H.I.E.L.D. Archive
  valen para todos; los emblemas, en ciertos contenidos; las colecciones de equipo, para un tema o una raza. No cambian la
  comparación entre variantes, salvo las colecciones.

## Modos

- **World Boss.** Además del equipo de tres se eligen cinco strikers: cada uno da el bono de su habilidad de World Boss
  (Liderazgo: +10% de daño a los Supervillanos; Agente: ignora la evasión con 20% de probabilidad; Fuerza: ataque físico
  +8%...) y todos aparecen con la skill cooperativa. En Fuerza, NamuWiki pone además a cinco que thanosvibs ubica en otra
  (hallazgo `world-boss-habilidad`).
- **World Boss Legend.** Los strikers tienen que ser de Tier-2, 6★, maestría 6 y Nv. 60, y el que se usó en una victoria no se
  repite ese día. Los jefes ignoran incluso los controles que ignoran la inmunidad; el daño perforante adicional de los
  cromos sí les entra.
- **Timeline.** Un equipo suele llevar un líder con anti-mermas, un DPS y un tercero con aumentos o bajas de daño entre
  facciones.
- **Villains en las etapas.** «SUPER VILLAIN» es el bando Supervillano (Leads & Supports lo llama «Villains»). Dentro de una
  etapa, los Super Villains son jefes, y los Villains, sus secuaces. Los World Bosses cuentan como Supervillanos. Falta saber
  si un efecto contra el bando les pega a los Villains comunes.

## Dudas abiertas

- **Mephisto base.** Leads & Supports le publica, probablemente, el liderazgo de Master of Hell (hallazgo
  `mephisto-base-leads-supports`, #18). Los datos de la base no se tocan.
- **Armageddon** (Young Apocalypse): en el juego, la quemadura también baja las defensas 10%; la API publica solo su daño.
- Lo que solo se confirma mirando el juego: #17 y #18.

## Fuentes

Las que cita el contenido, con su enlace, están en `scripts/contenido/guia.json`. No se pudieron leer las fichas de personaje
de NamuWiki, Reddit ni DC Inside. Páginas generales de uso frecuente: guía de thanosvibs
([1](https://thanosvibs.money/beginners/1), [3](https://thanosvibs.money/beginners/3),
[4](https://thanosvibs.money/beginners/4)), [Leads & Supports](https://thanosvibs.money/supports),
[Alliance Battle](https://thanosvibs.money/abxl), [foro oficial](https://forum.netmarble.com/futurefight_en) y la
[wiki](https://future-fight.fandom.com).
