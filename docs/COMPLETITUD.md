# Completitud de los datos

Generado por `scripts/completitud.py` sobre `data.js` (juego 12.5, datos del 2026-12-29, formato 22) y `datos.json`.

Qué le falta a cada variante (un personaje con un uniforme) para tener la información que la app muestra y usa, y de dónde podría salir. Lo que dos fuentes dicen distinto está en `docs/AUDITORIA.md`; esto es lo que no está. Lo que no existe en el juego no es un faltante (un personaje sin artefacto, si ninguna fuente dice que tenga uno), y lo que una fuente dice a propósito va aparte.

## Qué es «completo»

Una variante está completa si no le falta nada de esto. Lo del personaje (instinto, stats, artefacto, strikers, bonos, Ideal CTP List, guía de armado, tier list General) vale para todas sus variantes.

| Pieza | Qué se pide | Por qué es esperable que esté |
|---|---|---|
| Identidad | Clase, bando, género, raza, habilidades, habilidad de World Boss, instinto y tipo de ataque. | thanosvibs los publica para todos [Comprobado]; el instinto, con lo visto en el juego encima. El tipo de ataque se deduce del daño de las activas. |
| Stats | Recuperación y las cinco resistencias elementales. | Son los stats que thanosvibs publica [Comprobado]; la ficha muestra los del personaje en todas sus variantes. |
| Skills | Liderazgo, pasiva, pasiva de Tier-2 y las cinco activas; la Definitiva con Tier-3 o Trascendido; la Striker con Tier-4; la pasiva de uniforme en cada uniforme. Cada skill con efectos tipados, sin marcadores sin resolver ($HEROSUBTYPE1, $TIME sin duración), sin códigos en lugar de nombres, sin objetivos sin nombre, sin «Give Power» vacíos y, las activas, con su recarga. | Son las skills de toda variante en el juego [Comprobado]: los 598 uniformes de los datos traen su pasiva de uniforme. El análisis, los roles y la sinergia leen sus efectos. |
| Liderazgo y soportes | Su liderazgo, el de Leads & Supports o, si no lo publica, el que el build deriva de su Leader Skill; los soportes que sus pasivas le dan al equipo, en Leads & Supports, con el nombre de la skill de la que salen. | La sinergia y los órdenes PvP y PvE solo ven lo que publica Leads & Supports y los liderazgos que el build deriva de la Leader Skill de la API [Comprobado] (Ezequiel, 4 de octubre de 2026; docs/AUDITORIA.md, sección 12). |
| Artefacto | Si existe, su texto con los valores de 3★ a 6★ y su ícono. | La ficha lo muestra por estrellas [Comprobado]. Un personaje sin artefacto no es un faltante si ninguna fuente dice que tenga uno (ni Leads & Supports ni la guía de armado). |
| Strikers | Quiénes pueden aparecer a pegar con él (pestaña Striker de la wiki). | En el juego cada personaje tiene sus strikers [Probable]: la lista de Kingpin coincide con la del juego. Suman en la sinergia y en los órdenes PvP y PvE. |
| Bonos de equipo | Sus bonos de equipo, con nombre. | El juego da bonos a los personajes que van juntos [Comprobado]; que todos tengan alguno es [Probable]. Suman en la sinergia. |
| C.T.P. | Su fila en la Ideal CTP List; C.T.P. en la guía de armado y, si tiene función en PvP o en PvE, el meta de ese contexto. | Todos llevan un C.T.P. desde el Nv. 30 [Comprobado]. La ficha muestra los dos; las tarjetas de equipo, los de la guía de armado según el contexto. |
| Guía de armado | Su fila hecha, con C.T.P., ISO-8 y obelisco, salvo que la guía diga que no vale la pena armarlo (ISO-8 «dont waste gold») o la Ideal CTP List lo ponga en «Not worth». | La guía de armado tiene una fila por personaje y la completa para la mayoría [Comprobado]; la pestaña Armado la muestra. |
| Tier lists | Su lugar en la tier list General de thanosvibs; la función en PvP y en PvE va como dato. | La General ubica a todo el roster [Comprobado]. Estar o no en Arena (PvP) o en Alianza y World Boss Legend (PvE) es la función en el contexto, que dice la lista: no estar no es un faltante. |
| Retrato e íconos | Su retrato y los íconos de su clase, bando, raza, género, habilidades y habilidad de World Boss, publicados en datos.json. | La app baja lo que publica datos.json [Comprobado]. |
| Rotación | Una rotación de thanosvibs para la variante, o la de la guía de armado si la guía es de ese uniforme. | Toda variante usa sus activas en algún orden, y las skills cambian con cada uniforme [Probable]. thanosvibs publica las rotaciones por uniforme. |
| Perfil y roles | Con qué pega (ataque, tipos de daño, elementos) y sus roles. | Los calcula el build de sus skills [Comprobado]; la sinergia los usa. |
| Datos del uniforme | Costo, materiales y las cinco opciones de uniforme (retratos del roster). | thanosvibs los publica para cada uniforme [Comprobado]. |

## Resumen

0 de 904 variantes completas (0%); 0 de 294 personajes con todas sus variantes completas.

Lo que falta, de lo que deja incompletas más variantes a lo que deja menos (lo que falta en el personaje cuenta en todas sus variantes):

| Faltante | Variantes | Personajes | Casos | De dónde podría salir |
|---|---|---|---|---|
| [Perfil de combate o roles](#perfil-de-combate-o-roles) | 895 | 292 | 895 | thanosvibs (API de skills) |
| [Efecto que el catálogo no clasifica](#efecto-que-el-catálogo-no-clasifica) | 412 | 180 | 570 | a mano (scripts/contenido/catalogo.json) |
| [Strikers](#strikers) | 366 | 126 | 126 | la wiki (pestaña Striker), el juego o foros |
| [Rotación](#rotación) | 199 | 116 | 199 | thanosvibs (rotaciones), la guía de armado o foros |
| [Fila vacía en la guía de armado](#fila-vacía-en-la-guía-de-armado) | 78 | 36 | 36 | la guía de armado o foros |
| [«Give Power» sin lo que otorga](#give-power-sin-lo-que-otorga) | 68 | 27 | 78 | thanosvibs (Leads & Supports), la wiki o foros |
| [Skill sin efectos](#skill-sin-efectos) | 48 | 31 | 48 | la wiki (en la pasiva de uniforme, el «Bonus» del uniforme) o foros |
| [Bonos de equipo que faltan](#bonos-de-equipo-que-faltan) | 38 | 36 | 36 | la wiki (sección Team Bonus), capturas del juego o foros |
| [Facción, tipo, raza o habilidad sin resolver ($HEROSUBTYPE1)](#facción-tipo-raza-o-habilidad-sin-resolver-herosubtype1) | 31 | 18 | 42 | el juego o foros, y a mano en scripts/contenido/marcadores.csv |
| [Sin el C.T.P. de su contexto en la guía de armado](#sin-el-ctp-de-su-contexto-en-la-guía-de-armado) | 29 | 27 | 31 | la guía de armado o foros |
| [Retrato o ícono](#retrato-o-ícono) | 26 | 24 | 27 | thanosvibs (imágenes) |
| [ISO-8 u obelisco sin dato en la guía de armado](#iso-8-u-obelisco-sin-dato-en-la-guía-de-armado) | 23 | 6 | 6 | la guía de armado o foros |
| [Nombre en Leads & Supports distinto del de la skill](#nombre-en-leads--supports-distinto-del-de-la-skill) | 15 | 14 | 16 | el juego o foros |
| [Valores del artefacto incompletos](#valores-del-artefacto-incompletos) | 13 | 5 | 5 | la wiki (página Artifact) o el juego |
| [Liderazgo sin completar](#liderazgo-sin-completar) | 10 | 4 | 10 | thanosvibs (Leads & Supports), el juego o a mano con su fuente (scripts/contenido/liderazgos_api.json) |
| [Soporte que Leads & Supports no publica](#soporte-que-leads--supports-no-publica) | 7 | 5 | 7 | thanosvibs (Leads & Supports) o a mano con su fuente (scripts/contenido/liderazgos_api.json) |
| [Activa sin recarga](#activa-sin-recarga) | 4 | 2 | 4 | la wiki o el juego |
| [Sin lugar en la tier list General](#sin-lugar-en-la-tier-list-general) | 4 | 4 | 4 | thanosvibs (tier list General) |
| [Bono de equipo sin nombre](#bono-de-equipo-sin-nombre) | 4 | 2 | 2 | capturas del juego o foros |
| [Objetivo sin nombre (Target ID)](#objetivo-sin-nombre-target-id) | 3 | 3 | 3 | thanosvibs (Leads & Supports) o foros |
| [Sin C.T.P. en la guía de armado](#sin-ctp-en-la-guía-de-armado) | 3 | 2 | 2 | la guía de armado o foros |
| [Skill que falta](#skill-que-falta) | 1 | 1 | 5 | thanosvibs (API de skills), la wiki o foros |
| [Código en lugar de un nombre](#código-en-lugar-de-un-nombre) | 1 | 1 | 1 | thanosvibs (ids de la API de skills), la wiki o foros |

Sin casos: Dato de identidad vacío; Stats; Duración sin publicar ($TIME); Artefacto que falta; Sin fila en la Ideal CTP List; Datos del uniforme.

### Lo que ya se sabía que no cierra

- **Marcadores sin resolver:** 42 efectos en 31 variantes. docs/AUDITORIA.md (sección 8) los cuenta por id de la API, que se repite en los uniformes que comparten la skill.
- **Liderazgos:** Leads & Supports publica el de 418 variantes, y el build deriva el de 476 más de su Leader Skill (494 slots, con "src": "api"; docs/AUDITORIA.md, sección 12) y 12 soportes de las pasivas. 10 slots de 10 variantes no se pudieron derivar (efecto sin stat, 10; un slot puede tener más de un motivo).
- **Strikers:** 123 personajes sin la pestaña Striker en la wiki y 3 con la pestaña sin filas que se puedan leer.
- **Bonos de equipo por confirmar:** los que se vieron en capturas del juego y esperan confirmación no están en data.js, así que este informe no los ve. Sí ve 34 personajes sin ningún bono y 2 solo con los del juego (Annihilus y Galactus). Los 49 bonos con versiones empatadas entre páginas de la wiki son diferencias entre fuentes (docs/AUDITORIA.md, sección 10): van en «Lo que no cuenta».
- **Nombres de Leads & Supports que no son los de la API de skills:** 16 en 15 variantes; 5 con el nombre de otra skill de la variante, entre ellos Jeff the Land Shark y Polaris — Uncanny X-Men.

### Lo que no cuenta como faltante

- **Sin artefacto:** 20 personajes, y ninguna fuente dice que tengan uno: Black Dwarf, Blue Marvel, Corvus Glaive, Darkhawk, Deathlok, Elsa Bloodstone, Iron Fist, Jessica Jones, Luke Cage, Molecule Man, Moonstone, Morbius, Nightcrawler, Proxima Midnight, Quasar (Avril Kincaid), Silk, Singularity, Songbird, Supergiant, Viper.
- **Guía de armado sin C.T.P., ISO-8 u obelisco para quien no vale la pena armar:** 63 personajes: la guía dice «dont waste gold» como ISO-8 o la Ideal CTP List los pone en «Not worth».
- **Bonos con versiones empatadas entre páginas de la wiki:** 49 (docs/AUDITORIA.md, sección 10). La app muestra todas las versiones.
- **Función en el contexto:** 60 variantes tienen función en PvP y 119 en PvE (están en las tier lists de ese contexto). Las demás no la tienen: la lista lo dice al no ponerlas.
- **Lo que este chequeo no mira:** las diferencias entre fuentes (docs/AUDITORIA.md), las traducciones, cómo se consigue cada artefacto, los stats de cada uniforme (data.js trae solo los del personaje) y el Set Striker, que la app no tiene.

## Por tipo de faltante

Las variantes y los personajes con el mismo faltante van en una fila.

### Skill que falta

5 casos en 1 personaje y 1 variante. La API de skills no trae una skill que la variante tiene en el juego por su tier o por ser uniforme (docs/AUDITORIA.md, sección 4, lista las de Tier-4 sin Striker y las de skill 6 sin Definitiva).

| Variante | Qué falta | De dónde podría salir |
|---|---|---|
| Black Swan | Pasiva: la API de skills no la trae; Pasiva T2: la API de skills no la trae; Activa 4: la API de skills no la trae; Activa 5: la API de skills no la trae; Definitiva: la API de skills no la trae (es Tier-3 o Trascendido) | thanosvibs (API de skills), la wiki o foros |

### Skill sin efectos

48 casos en 31 personajes y 48 variantes. La skill está en la API, sin ningún efecto. Que el juego le dé uno es [Probable]: de la pasiva de uniforme, la wiki publica el «Bonus» de cada uniforme.

| Variante | Qué falta | De dónde podría salir |
|---|---|---|
| Beast — Age of Apocalypse; Cyclops — Age of Apocalypse; Rogue — Age of Apocalypse | Pasiva de uniforme «Age of Apocalypse»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Beast — Uncanny X-Men | Pasiva de uniforme «Uncanny X-Men»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Black Panther — Marvel Studios' Captain America: Civil War; Iron Man — Marvel Studios' Captain America: Civil War; War Machine — Marvel Studios' Captain America: Civil War; Winter Soldier — Marvel Studios' Captain America: Civil War | Pasiva de uniforme «Marvel Studios' Captain America: Civil War»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Blade — 70's Classic | Pasiva de uniforme «70's Classic»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Captain Marvel — Secret Wars: Captain Marvel & The Carol Corps | Pasiva de uniforme «Secret Wars: Captain Marvel & The Carol Corps»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Captain Marvel — Ms. Marvel | Pasiva de uniforme «Ms. Marvel»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Captain Marvel — Marvel Studios' Captain Marvel; Nick Fury — Marvel Studios' Captain Marvel | Pasiva de uniforme «Marvel Studios' Captain Marvel»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Crystal — Royal Suit | Pasiva de uniforme «Royal Suit»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Crystal — Fantastic Four | Pasiva de uniforme «Fantastic Four»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Cyclops — Marvel NOW! | Pasiva de uniforme «Marvel NOW!»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Daisy Johnson — Marvel Studios' Agents of S.H.I.E.L.D. (Quake) | Pasiva de uniforme «Marvel Studios' Agents of S.H.I.E.L.D. (Quake)»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Gamora — All-New, All-Different; Luke Cage — All-New, All-Different; Rocket Raccoon — All-New, All-Different; Sister Grimm — All-New, All-Different; Spider-Man — All-New, All-Different | Pasiva de uniforme «All-New, All-Different»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Ghost — Marvel Studios' Ant-Man and the Wasp | Pasiva de uniforme «Marvel Studios' Ant-Man and the Wasp»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Ghost Rider — King of Hell | Pasiva de uniforme «King of Hell»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Gwenpool — Gwen Poole | Pasiva de uniforme «Gwen Poole»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Hulk — Marvel Studios' Thor: Ragnarok; Loki — Marvel Studios' Thor: Ragnarok | Pasiva de uniforme «Marvel Studios' Thor: Ragnarok»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Hulk — Marvel Studios' Avengers: Endgame | Pasiva de uniforme «Marvel Studios' Avengers: Endgame»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Hulk — Team Suit | Pasiva de uniforme «Team Suit»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Iron Man — Secret Wars: 2099 | Pasiva de uniforme «Secret Wars: 2099»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Loki — Lady Loki | Pasiva de uniforme «Lady Loki»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Loki — Classic; Nebula — Classic | Pasiva de uniforme «Classic»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Luke Cage — Marvel Studios' Luke Cage | Pasiva de uniforme «Marvel Studios' Luke Cage»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| M.O.D.O.K. — SPIDOC | Pasiva de uniforme «SPIDOC»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Magik — Phoenix Five | Pasiva de uniforme «Phoenix Five»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Medusa — Monsters Unleashed! (MFF Variant) | Pasiva de uniforme «Monsters Unleashed! (MFF Variant)»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Medusa — Inhumans vs X-Men | Pasiva de uniforme «Inhumans vs X-Men»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Moon Knight — Armored | Pasiva de uniforme «Armored»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Proxima Midnight — Marvel Studios' Avengers: Infinity War; Winter Soldier — Marvel Studios' Avengers: Infinity War | Pasiva de uniforme «Marvel Studios' Avengers: Infinity War»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Rogue — Uncanny Avengers | Pasiva de uniforme «Uncanny Avengers»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Ronan — Annihilation | Pasiva de uniforme «Annihilation»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Satana — Marvel Legacy | Pasiva de uniforme «Marvel Legacy»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Spider-Man — Secret Wars: Renew Your Vows | Pasiva de uniforme «Secret Wars: Renew Your Vows»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| Storm — X-Men Red | Pasiva de uniforme «X-Men Red»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| War Machine — Iron Patriot | Pasiva de uniforme «Iron Patriot»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |
| War Machine — Avengers: The Initiative | Pasiva de uniforme «Avengers: The Initiative»: la API la publica sin ningún efecto | la wiki (el «Bonus» del uniforme) o foros |

### Efecto que el catálogo no clasifica

570 casos en 180 personajes y 412 variantes. Una etiqueta de efecto que el catálogo no clasifica (docs/AUDITORIA.md, sección 9).

| Variante | Qué falta | De dónde podría salir |
|---|---|---|
| Absorbing Man (sus 2 variantes); Aero (sus 2 variantes); Agent 13 (sus 2 variantes); Arachknight (sus 2 variantes); Athena; Baron Mordo (base, Marvel Studios' Doctor Strange (Mordo)); Baron Zemo (sus 2 variantes); Black Dwarf (sus 3 variantes); Black Widow (base, Avengers: Age of Ultron, Secret Wars: 2099, Marvel Studios' Captain America: Civil War, Marvel Studios' Avengers: Infinity War, Marvel Studios' Avengers: Endgame, Team Suit, Avengers 3099, Marvel Studios' Black Widow, Marvel Studios' Black Widow (Snow Suit)); Colossus (sus 4 variantes); Corvus Glaive (sus 3 variantes); Crossbones (sus 3 variantes); Daisy Johnson (sus 3 variantes); Domino (Marvel NOW!, Krakoa X-Force); Electro (sus 2 variantes); Elsa Bloodstone (sus 3 variantes); Fandral; Fantomex; Franklin Richards; Ghost Panther; Ghost Rider (Robbie Reyes) (sus 2 variantes); Giant-Man (sus 3 variantes); Gilgamesh; Goliath; Gorgon; Heimdall; Hellcat; Hogun; Hope Summers; Hulk (Amadeus Cho) (sus 4 variantes); Hydro-Man; Ikon; Inferno (sus 2 variantes); Iron Fist (sus 5 variantes); Iron Hammer; Jessica Jones (sus 2 variantes); Kaecilius; Kahhori; Katy; Kid Kaiju (sus 2 variantes); Killmonger (sus 2 variantes); Kingo (sus 2 variantes); Korath; Kraven The Hunter (sus 2 variantes); Lash (sus 2 variantes); Lincoln Campbell; Lizard; Luke Cage (base, All-New, All-Different, Marvel Studios' Luke Cage); Magik (sus 4 variantes); Man-Thing; Mantis; Maximus; Minn-Erva (sus 2 variantes); Mister Fantastic (sus 5 variantes); Misty Knight; Mockingbird (sus 3 variantes); Molten Man; Moon Girl (sus 2 variantes); Moonstone; Morbius; Mysterio (sus 3 variantes); Nebula (sus 5 variantes); Nightcrawler (sus 3 variantes); Nova (Sam Alexander); Quasar (Avril Kincaid); Quasar (Wendell Vaughn); Quicksilver (base, Marvel Legacy, Uncanny Avengers, Summer Days); Rachel Summers (sus 2 variantes); Red Hulk (sus 4 variantes); Red She-Hulk; Rescue; Satana (sus 3 variantes); Scarlet Witch (sus 8 variantes); Scream (sus 2 variantes); Sif (sus 3 variantes); Silk (sus 3 variantes); Skurge; Slapstick; Spectrum (sus 2 variantes); Spider-Woman — Spider-Man: Across the Spider-Verse; Spot; Star-Lord (sus 7 variantes); Sun Bird (sus 2 variantes); Sword Master (sus 2 variantes); Taskmaster (sus 3 variantes); Titania (sus 2 variantes); Toxin; Ulik; Ulysses Klaue; Valeria Richards; Volstagg; Vulture (sus 2 variantes); War Tiger (sus 2 variantes); Warpath; Warwolf; Wave (sus 2 variantes); Whiplash; White Tiger (sus 2 variantes); Wong (base, Marvel Studios' Doctor Strange); Yellowjacket (sus 2 variantes) | Definitiva: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Adam Warlock (Infinity Countdown, Marvel Studios' Guardians of the Galaxy 3); Elektra (Woman Without Fear, Elektra); Gorr — The God Butcher; Hulk (Fear Itself, Titan, Marvel Studios' Spider-Man: Brand New Day); Hulkbuster (Iron Man Mark 44) — Celestial Hulkbuster (Hulkbuster); Kang the Conqueror — Rama-Tut; Sabretooth — Ultimate; Sentry (Merged, Marvel Studios' Thunderbolts*) | Activa 2: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| America Chavez — Marvel Studios' Doctor Strange 2; Echo; Sylvie | Activa 4: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| America Chavez — Young Avengers; Ancient One (base, Marvel Studios' Doctor Strange); Bishop — Marvel Animation's X-Men '97; Black Cat (Winter Criminal, Queen in Black); Drax — Classic; Hyperion (sus 3 variantes); Silver Samurai | Activa 3: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Ancient One (Unleashed Mystic, The Monk of Kamar-Taj); Ebony Maw — General's Hand; Hulk — Immortal Hulk; Jeff the Land Shark | Activa 5: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Angel (base, X-Force (Archangel), All-New X-Men); Black Swan; Carnage (Fallen Soul, Superior Carnage); Cassandra Nova; Doctor Doom (base, 3099, Marvel Studios' Avengers: Doomsday); Invisible Woman — Classic; Madelyne Pryor; Mephisto; Odin (base, All-Father); Sentinel (Nimrod The Lesser, Stark Sentinels Mk II); Sentry; Stryfe; Thane (sus 2 variantes); Wenwu (sus 2 variantes) | Liderazgo: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Angel — Fallen One; Ghost — Marvel Studios' Thunderbolts*; Invisible Woman — The Fall of the Fantastic Four; Stryfe — Classic; Weapon Hex — Infected Bioweapon | Pasiva de uniforme: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Angela (sus 4 variantes); Captain America (base, Avengers: Age of Ultron, Secret Wars: 2099, Marvel Studios' Captain America: The Winter Soldier, Marvel Studios' Captain America: Civil War, Marvel NOW!, Marvel Studios' Avengers: Infinity War, Marvel Studios' Avengers: Endgame, Team Suit, Avengers 3099, Hydra Supreme, Enter the Phoenix); Exodus; Mister Sinister (sus 2 variantes); Quasar (Avril Kincaid) — Classic; Sersi (sus 2 variantes) | Pasiva: «Removes all Debuffs.»; Definitiva: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Apocalypse (Heralds of Apocalypse, Marvel Animation's X-Men '97 (Young Apocalypse)); Black Bolt (sus 6 variantes); Blade (Avengers, Vampire Slayer); Captain America (Back to Basics, What If... Zombies?!, Galactic Talon, Marvel Studios' Avengers: Doomsday (Steve Rogers)); Marvel Boy; Ms. Marvel (Kamala Khan) — Inhumans: Attilan Rising; Nick Fury (sus 4 variantes); Sin; Sister Grimm (Runaways, Princess Tsukimi); Sleeper | Pasiva: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Baron Mordo — Marvel Studios' Doctor Strange 2 (Mordo); Black Widow (Golden Gate Vigilante, Venomous); Heimdall — Asgard Invasion | Pasiva de uniforme: «Removes all Debuffs.»; Definitiva: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Cassie Lang; Rescue (3099, Invincible Iron Man) | Activa 3: «Removes all Debuffs.» (2 veces); Definitiva: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Daredevil — Marvel Television's Daredevil: Born Again; Hawkeye (Kate Bishop) — Young Avengers; Valkyrie — Asgardians of the Galaxy | Activa 3: «Removes all Debuffs.» (2 veces) | a mano (scripts/contenido/catalogo.json) |
| Darkhawk | Activa 3: «REFLECT ALL ATTACKS» (2 veces) | a mano (scripts/contenido/catalogo.json) |
| Doctor Doom — God Emperor; Galactus; Madelyne Pryor — Winter Queen | Liderazgo: «Removes all Debuffs.»; Activa 2: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Doctor Strange (Marvel Studios' Doctor Strange, Marvel Studios' Avengers: Infinity War) | Pasiva de uniforme: «REFLECT ALL ATTACKS» | a mano (scripts/contenido/catalogo.json) |
| Doctor Strange (Space Suit, Marvel Studios' Doctor Strange 2, Death of Doctor Strange, What If... Zombies?!) | Activa 2: «REFLECT ALL ATTACKS» | a mano (scripts/contenido/catalogo.json) |
| Domino | Activa 3: «REFLECT ALL ATTACKS»; Definitiva: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Dormammu (base, Damnation) | Pasiva T2: «Removes all Debuffs.»; Activa 4: «REFLECT ALL ATTACKS» | a mano (scripts/contenido/catalogo.json) |
| Drax — Annihilation | Activa 5: «Removes all Debuffs.» (3 veces) | a mano (scripts/contenido/catalogo.json) |
| Emma Frost (sus 5 variantes); Gwenpool (sus 5 variantes); Hela (sus 4 variantes); Namor (sus 3 variantes); Thanos (base, Secret Wars: Infinity, Marvel Studios' Avengers: Infinity War, Marvel Studios' Avengers: Endgame, Wise Harvester) | Definitiva: «Removes all Debuffs.» (3 veces) | a mano (scripts/contenido/catalogo.json) |
| Falcon (Marvel Studios' The Falcon and the Winter Soldier (Captain America (Sam Wilson)), What If... Zombies?!); Juggernaut (Fear Itself, Savage Avengers); Kid Omega; Knull | Pasiva T2: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Gilgamesh — Marvel Studios' Eternals; Spider-Man — Marvel Studios' Spider-Man: Brand New Day | Activa 3: «Removes all Debuffs.»; Definitiva: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Gorilla-Man; Negasonic Teenage Warhead | Activa 5: «Removes all Debuffs.»; Definitiva: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Hulkling; Wasp (sus 4 variantes) | Pasiva T2: «Removes all Debuffs.»; Definitiva: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Jean Grey (base, X-Men Red, Marvel Girl, Dark Phoenix) | Liderazgo: «Removes all Debuffs.»; Striker: «REFLECT ALL ATTACKS» | a mano (scripts/contenido/catalogo.json) |
| Jean Grey — Summer Flare Phoenix | Liderazgo: «Removes all Debuffs.»; Activa 2: «Removes all Debuffs.»; Striker: «REFLECT ALL ATTACKS» | a mano (scripts/contenido/catalogo.json) |
| Karnak — All-New, All-Different | Pasiva de uniforme: «Removes all Debuffs.»; Activa 3: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Knull — Ancient History | Pasiva T2: «Removes all Debuffs.»; Activa 2: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Luke Cage — Uptown Suit; Malekith (sus 3 variantes); Spider-Woman; Supergiant (sus 2 variantes); Venus (Aphrodite) | Liderazgo: «Removes all Debuffs.»; Definitiva: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Makkari (sus 2 variantes); Wong — What If... Zombies?! | Activa 2: «Removes all Debuffs.»; Definitiva: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Mantis — Marvel Studios' Guardians of the Galaxy 3 | Activa 3: «Removes all Debuffs.» (3 veces); Definitiva: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Proxima Midnight (sus 3 variantes) | Definitiva: «Removes all Debuffs.» (2 veces) | a mano (scripts/contenido/catalogo.json) |
| Quicksilver — Mighty Avengers | Activa 4: «Removes all Debuffs.»; Definitiva: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Sentinel | Liderazgo: «Removes all Debuffs.»; Activa 3: «Removes all Debuffs.» (3 veces) | a mano (scripts/contenido/catalogo.json) |
| Silver Surfer (base, Black) | Liderazgo: «Removes all Debuffs.»; Pasiva T2: «REFLECT ALL ATTACKS» | a mano (scripts/contenido/catalogo.json) |
| Silver Surfer — Void Knight | Liderazgo: «Removes all Debuffs.»; Pasiva T2: «REFLECT ALL ATTACKS»; Activa 3: «Removes all Debuffs.» (3 veces) | a mano (scripts/contenido/catalogo.json) |
| Silver Surfer (Shalla-Bal) | Pasiva: «Removes all Debuffs.»; Pasiva T2: «REFLECT ALL ATTACKS» | a mano (scripts/contenido/catalogo.json) |
| Spider-Man (Spider-Man: No Way Home (Integrated Suit), Spider-Man: No Way Home (Black & Gold Suit), Back to Basics, The Symbiote Suit) | Activa 4: «Removes all Debuffs.» (2 veces); Definitiva: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Thanos — Obsidian King | Liderazgo: «Removes all Debuffs.»; Definitiva: «Removes all Debuffs.» (3 veces) | a mano (scripts/contenido/catalogo.json) |
| Thanos (Thanos Wins, Annihilation) | Activa 1: «Removes all Debuffs.»; Definitiva: «Removes all Debuffs.» (3 veces) | a mano (scripts/contenido/catalogo.json) |
| Valkyrie — Marvel Studios' Thor: Love and Thunder | Activa 3: «Removes all Debuffs.» (3 veces) | a mano (scripts/contenido/catalogo.json) |
| Wasp (Nadia Van Dyne) | Activa 5: «Removes all Debuffs.» (3 veces); Definitiva: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |
| Wong — Marvel Studios' Doctor Strange 2 | Activa 2: «Removes all Debuffs.» (3 veces); Definitiva: «Removes all Debuffs.» | a mano (scripts/contenido/catalogo.json) |

### Facción, tipo, raza o habilidad sin resolver ($HEROSUBTYPE1)

42 casos en 18 personajes y 31 variantes. El efecto nombra una facción, un tipo, una raza o una habilidad con un marcador que ni la tabla a mano, ni Leads & Supports, ni la wiki resolvieron: la app lo muestra «sin especificar». Son los de docs/AUDITORIA.md, sección 8, que los cuenta por id de la API (un id se repite en los uniformes que comparten la skill); acá va cada variante.

| Variante | Qué falta | De dónde podría salir |
|---|---|---|
| Agent Venom — Agent Anti-Venom | Pasiva de uniforme «Agent Anti-Venom»: «Increases basic damage dealt to $HEROSUBTYPE1 faction by 15%.» | el juego o foros, y a mano en scripts/contenido/marcadores.csv |
| Angela — Secret Wars: 1602 Witch Hunter Angela | Pasiva de uniforme «Secret Wars: 1602 Witch Hunter Angela»: «Increases basic damage dealt to $HEROCLASS1 types by 20%.» | el juego o foros, y a mano en scripts/contenido/marcadores.csv |
| Captain Marvel — Marvel Studios' Avengers: Endgame | Pasiva de uniforme «Marvel Studios' Avengers: Endgame»: «Increases basic damage dealt to $HEROSUBTYPE1 faction by 15%.»; Pasiva de uniforme «Marvel Studios' Avengers: Endgame»: «Decreases basic damage received from $HEROSUBTYPE1 faction by 10%.» | el juego o foros, y a mano en scripts/contenido/marcadores.csv |
| Deathlok (sus 2 variantes) | Pasiva «Centipede Serum»: «Increases basic damage dealt to enemies with $HEROSUBTYPE1 ability by 50%.»; Pasiva «Centipede Serum»: «Decreases basic damage received from enemies with $HEROSUBTYPE1 ability by 50%.» | el juego o foros, y a mano en scripts/contenido/marcadores.csv |
| Ghost Rider (base, 70's Classic, Inhumans: Attilan Rising, King of Hell) | Pasiva T2 «Repentance»: «Increases basic damage dealt to $HEROSUBTYPE1 faction by 120%.» | el juego o foros, y a mano en scripts/contenido/marcadores.csv |
| Gorgon | Activa 3 «War Cry»: «Increases basic damage dealt to $HEROSUBTYPE1 faction by 15%.» | el juego o foros, y a mano en scripts/contenido/marcadores.csv |
| Iron Man (Marvel Studios' Avengers: Endgame, Team Suit) | Activa 3 «Overdrive Beam»: «Increases basic damage dealt to $HEROSUBTYPE1 faction by 30%.» | el juego o foros, y a mano en scripts/contenido/marcadores.csv |
| Magneto — Marvel NOW! | Pasiva de uniforme «Marvel NOW!»: «Increases basic damage dealt to enemies with $HEROSUBTYPE1 ability by 45%.» | el juego o foros, y a mano en scripts/contenido/marcadores.csv |
| Malekith (base, All-New, All-Different) | Pasiva T2 «Malicious Manipulation»: «Increases basic damage dealt to $HEROSUBTYPE1 faction by 120%.»; Pasiva T2 «Malicious Manipulation»: «Decreases basic damage received from $HEROSUBTYPE1 faction by 20%.» | el juego o foros, y a mano en scripts/contenido/marcadores.csv |
| Maximus | Pasiva «Mad Scientist»: «Increases basic damage dealt to enemies with $HEROSUBTYPE1 ability by 50%.» | el juego o foros, y a mano en scripts/contenido/marcadores.csv |
| Mephisto (sus 2 variantes) | Pasiva T2 «Rage of the Pit»: «Increases basic damage dealt to $HEROSUBTYPE1 faction by 30%. Effect cannot be removed.» | el juego o foros, y a mano en scripts/contenido/marcadores.csv |
| Molten Man | Pasiva «Fire Eater»: «Increases basic damage dealt to enemies with $HEROSUBTYPE1 ability by 30%.» | el juego o foros, y a mano en scripts/contenido/marcadores.csv |
| Red Skull (base, Secret Wars: Red Skull, Hydra Armor) | Pasiva T2 «Hero Hunter»: «Increases basic damage dealt to $HEROSUBTYPE1 faction by 120%.»; Pasiva T2 «Hero Hunter»: «Decreases basic damage received from $HEROSUBTYPE1 faction by 20%.» | el juego o foros, y a mano en scripts/contenido/marcadores.csv |
| Ronan — Marvel Studios' Captain Marvel | Pasiva de uniforme «Marvel Studios' Captain Marvel»: «Increases basic damage dealt to $HEROSUBTYPE1 faction by 25%.» | el juego o foros, y a mano en scripts/contenido/marcadores.csv |
| Spider-Man (Miles Morales) (base, Into the Spider-Verse, Absolute Carnage) | Pasiva T2 «Ultimate Spider-Man»: «Increases basic damage dealt to $HEROSUBTYPE1 faction by 120%.» | el juego o foros, y a mano en scripts/contenido/marcadores.csv |
| Ulik | Activa 3 «Troll's Roar»: «Increases basic damage dealt to $HEROSUBTYPE1 faction by 30%.» | el juego o foros, y a mano en scripts/contenido/marcadores.csv |
| Ultron (Avengers: Age of Ultron (Ultron Prime), Avengers: Age of Ultron (Ultron Mark 1), Avengers: Age of Ultron (Ultron Mark 3)) | Pasiva de uniforme «Avengers: Age of Ultron»: «Decreases basic damage received from $HEROCLASS1 types by 10%.»; Pasiva de uniforme «Avengers: Age of Ultron»: «Increases basic damage dealt to $HEROCLASS1 types by 10%.» | el juego o foros, y a mano en scripts/contenido/marcadores.csv |
| Whiplash | Pasiva «Mechanical Engineering»: «Increases basic damage dealt to enemies with $HEROSUBTYPE1 ability by 80%.» | el juego o foros, y a mano en scripts/contenido/marcadores.csv |

### Código en lugar de un nombre

1 caso en 1 personaje y 1 variante. El texto trae un número donde va el nombre de un efecto, de un elemento o de unas ranuras, y el build no lo pudo nombrar (scripts/codigos.py: ni es un id de habilidad de la API ni está en scripts/contenido/codigos.json): la app lo muestra como viene.

| Variante | Qué falta | De dónde podría salir |
|---|---|---|
| Ghost — Marvel Studios' Thunderbolts* | Activa 4 «Quantum Wave», Selective Removal: «Removes the effect 206 from 0.» | la wiki o foros |

### Objetivo sin nombre (Target ID)

3 casos en 3 personajes y 3 variantes. La etapa se aplica a un grupo de aliados que la API no nombra («Target ID: 72»): la app no puede decir a quiénes les llega. Si Leads & Supports restringe el mismo slot, se dice a quiénes.

| Variante | Qué falta | De dónde podría salir |
|---|---|---|
| Spider-Man (Miles Morales) — Absolute Carnage | Liderazgo «Quick Recovery»: se aplica a «Target ID: 72» | thanosvibs (Leads & Supports restringe el mismo slot al personaje Carnage) |
| Victorious | Liderazgo «For Victory!»: se aplica a «Target ID: 183» | thanosvibs (Leads & Supports restringe el mismo slot al personaje Doctor Doom) |
| Wave | Liderazgo «Ride the Current»: se aplica a «Target ID: 198» | thanosvibs (Leads & Supports restringe el mismo slot al personaje Namor) |

### «Give Power» sin lo que otorga

78 casos en 27 personajes y 68 variantes. «Give Power» («Acquires the following effect…») sin el efecto que sigue: el análisis dice «Otorga un efecto que la fuente no dice». Si Leads & Supports publica el mismo slot, se dice qué trae. El de una Leader Skill que resuelve el juego (scripts/contenido/liderazgos_api.json) no falta.

| Variante | Qué falta | De dónde podría salir |
|---|---|---|
| Ancient One (sus 4 variantes) | Striker «Enlightenment»: otorga un efecto que la API no dice | la wiki o foros |
| Blue Dragon | Liderazgo «Sky Serpent»: otorga un efecto que la API no dice | thanosvibs (Leads & Supports publica el mismo slot: All Basic Attacks, Remove All Debuffs (5 s)) |
| Blue Dragon — Moon Temple Defenders | Liderazgo «Sky Serpent»: otorga un efecto que la API no dice | thanosvibs (Leads & Supports publica el mismo slot: All Basic Attacks, Remove All Debuffs (10 s)) |
| Cable (sus 6 variantes) | Striker «Focus Enforced»: otorga un efecto que la API no dice | la wiki o foros |
| Captain America (Sharon Rogers) (sus 7 variantes) | Striker «Tireless Super Soldier»: otorga un efecto que la API no dice | la wiki o foros |
| Crystal (sus 4 variantes) | Striker «Elemental Amplification»: otorga un efecto que la API no dice | la wiki o foros |
| Deadpool — Marvel Studios' Deadpool & Wolverine | Liderazgo «Marvel's Savior»: otorga un efecto que la API no dice | thanosvibs (Leads & Supports publica el mismo slot: All Basic Attacks, All Basic Defenses, All Speeds, Remove All Debuffs (10 s)) |
| Doctor Doom — 3099 | Pasiva de uniforme «3099»: otorga un efecto que la API no dice | la wiki o foros |
| Echo | Striker «Ancestor’s Spirit»: otorga un efecto que la API no dice | la wiki o foros |
| Echo (Marvel Studios' Hawkeye (Maya Lopez), Marvel Studios' Echo (Maya Lopez (Echo))) | Striker «Ancestor’s Spirit»: otorga un efecto que la API no dice; Liderazgo «Back Alley Queen»: otorga un efecto que la API no dice | la wiki o foros; thanosvibs (Leads & Supports publica el mismo slot: All Basic Attacks, All Basic Defenses, Remove All Debuffs (12 s)) |
| Gorr (sus 2 variantes) | Pasiva «Indigarr Anger»: otorga un efecto que la API no dice; Pasiva T2 «Godless Prayer»: otorga un efecto que la API no dice; Liderazgo «Whispers of Darkness»: otorga un efecto que la API no dice | la wiki o foros; thanosvibs (Leads & Supports publica el mismo slot: HP, Remove All Debuffs (12 s)) |
| Groot (Marvel Studios' Guardians of the Galaxy 3, Planet X Palm) | Pasiva T2 «Bloom»: otorga un efecto que la API no dice | thanosvibs (Leads & Supports publica el mismo slot: Basic Damage Dealt to Boss Types, Heal (1 s)) |
| Human Torch (sus 5 variantes) | Striker «Flame Resonance»: otorga un efecto que la API no dice | la wiki o foros |
| Invisible Woman — Marvel Studios' The Fantastic Four: First Steps | Pasiva de uniforme «Marvel Studios' The Fantastic Four: First Steps»: otorga un efecto que la API no dice | thanosvibs (Leads & Supports publica el mismo slot: Remove All Debuffs (12 s), Debuff Immunity (12 s)) |
| Kang the Conqueror (sus 2 variantes) | Liderazgo «Kang's Readiness»: otorga un efecto que la API no dice | thanosvibs (Leads & Supports publica el mismo slot: All Basic Attacks, Remove All Debuffs (12 s)) |
| Molecule Man | Liderazgo «Material Transformation»: otorga un efecto que la API no dice | thanosvibs (Leads & Supports publica el mismo slot: Ignores Damage Increase/Decrease Effect Between Self and Opposing Faction, Chain Hit Damage Received, Remove All Debuffs (6 s)) |
| Mysterio — Summer Mystery | Pasiva T2 «Cunning Battle»: otorga un efecto que la API no dice | la wiki o foros |
| Odin (Avengers 1,000,000 BC, Lord of Asgard) | Liderazgo «Asgardian Wisdom»: otorga un efecto que la API no dice | thanosvibs (Leads & Supports publica el mismo slot: Lightning Damage, Remove All Debuffs (12 s)) |
| Quasar (Wendell Vaughn) | Liderazgo «Annihilators Assemble»: otorga un efecto que la API no dice | thanosvibs (Leads & Supports publica el mismo slot: HP, Remove All Debuffs (12 s)) |
| Rachel Summers — X-Men: Days of Future Past | Liderazgo «Phoenix's Majesty»: otorga un efecto que la API no dice | thanosvibs (Leads & Supports publica el mismo slot: Mind Resist, Remove All Debuffs (12 s)) |
| Scorpion (sus 2 variantes) | Striker «Scorpion's Hunt»: otorga un efecto que la API no dice | la wiki o foros |
| Sentry (base, Marvel Studios' Thunderbolts*) | Striker «Light and Darkness»: otorga un efecto que la API no dice | la wiki o foros |
| Sentry — Merged | Striker «Light and Darkness»: otorga un efecto que la API no dice; Liderazgo «Shining Hero»: otorga un efecto que la API no dice | la wiki o foros; thanosvibs (Leads & Supports publica el mismo slot: All Basic Attacks, Remove All Debuffs (12 s)) |
| Sleeper | Pasiva T2 «Invisible Symbiote»: otorga un efecto que la API no dice | la wiki o foros |
| Spider-Woman — Spider-Man: Across the Spider-Verse | Liderazgo «Mother of Spider»: otorga un efecto que la API no dice | thanosvibs (Leads & Supports publica el mismo slot: All Basic Attacks, Remove All Debuffs (12 s)) |
| Stryfe — The Tyrant of Spring | Pasiva de uniforme «The Tyrant of Spring»: otorga un efecto que la API no dice | thanosvibs (Leads & Supports publica el mismo slot: Remove All Debuffs (12 s)) |
| Taskmaster (sus 3 variantes) | Striker «Photographic Memory»: otorga un efecto que la API no dice | la wiki o foros |
| Thanos — Obsidian King | Pasiva de uniforme «Obsidian King»: otorga un efecto que la API no dice | la wiki o foros |
| Thanos — Wise Harvester | Pasiva de uniforme «Wise Harvester»: otorga un efecto que la API no dice; Liderazgo «Enlightened Advice»: otorga un efecto que la API no dice | la wiki o foros; thanosvibs (Leads & Supports publica el mismo slot: All Basic Attacks, All Basic Defenses, Remove All Debuffs (12 s)) |
| Thanos — Thanos Wins | Pasiva de uniforme «Thanos Wins»: otorga un efecto que la API no dice; Liderazgo «Enlightened Advice»: otorga un efecto que la API no dice | la wiki o foros; thanosvibs (Leads & Supports publica el mismo slot: All Basic Attacks, All Basic Defenses, Remove All Debuffs (12 s)) |
| Thanos — Annihilation | Pasiva de uniforme «Annihilation»: otorga un efecto que la API no dice; Liderazgo «Enlightened Advice»: otorga un efecto que la API no dice | la wiki o foros; thanosvibs (Leads & Supports publica el mismo slot: All Basic Attacks, All Basic Defenses, Remove All Debuffs (12 s)) |
| Ultron (sus 6 variantes) | Striker «Organic Hatred»: otorga un efecto que la API no dice | la wiki o foros |
| Weapon Hex — Infected Bioweapon | Pasiva T2 «Undead Magic»: otorga un efecto que la API no dice | la wiki o foros |

### Activa sin recarga

4 casos en 2 personajes y 4 variantes. Las activas 1 a 5 se recargan por tiempo y la API publica 0 [Probable].

| Variante | Qué falta | De dónde podría salir |
|---|---|---|
| Black Swan | Activa 3 «Brutal Incursion»: la API publica recarga 0 | la wiki o el juego |
| Destroyer (base, Prometheus) | Activa 5 «Asgardian Armament»: la API publica recarga 0 | la wiki o el juego |
| Destroyer — The Mighty Thor | Activa 5 «God of Thunder Armor»: la API publica recarga 0 | la wiki o el juego |

### Liderazgo sin completar

10 casos en 4 personajes y 10 variantes. Leads & Supports no publica el liderazgo de la variante y el build no pudo derivar ese slot de su Leader Skill (docs/AUDITORIA.md, sección 12, con el mismo motivo): un efecto sin stat o una activación sin correspondencia (ni de Leads & Supports ni a mano), un valor que la API no publica, un «Give Power» o una contradicción de Leads & Supports. La sinergia y los órdenes PvP y PvE no ven ese slot.

| Variante | Qué falta | De dónde podría salir |
|---|---|---|
| Blade (base, 70's Classic, Avengers) | Liderazgo: no se pudo derivar de la Leader Skill: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Recovers HP equal to 8% of damage dealt to a target<br>Cannot recover more than 0.5% HP each time damage is dealt.» (HP STEAL) | thanosvibs (Leads & Supports), el juego o a mano con su fuente (scripts/contenido/liderazgos_api.json) |
| Silk (sus 3 variantes); White Tiger (sus 2 variantes) | Liderazgo: no se pudo derivar de la Leader Skill: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Bleed: Deals additional 10% Damage every 0.7 sec. (Removes Elasticity)» (BLEED) | thanosvibs (Leads & Supports), el juego o a mano con su fuente (scripts/contenido/liderazgos_api.json) |
| Yellowjacket (sus 2 variantes) | Liderazgo: no se pudo derivar de la Leader Skill: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Paralyze» (PARALYZE) | thanosvibs (Leads & Supports), el juego o a mano con su fuente (scripts/contenido/liderazgos_api.json) |

### Soporte que Leads & Supports no publica

7 casos en 5 personajes y 7 variantes. Según el análisis, la pasiva le da algo al equipo, Leads & Supports no publica ese soporte (ni en su slot ni con el nombre de la skill) y el build no lo pudo derivar de la skill de la API (docs/AUDITORIA.md, sección 12, con el mismo motivo): la sinergia no lo cuenta.

| Variante | Qué falta | De dónde podría salir |
|---|---|---|
| Blue Marvel — Classic | Pasiva de uniforme «Classic» le da al equipo «Daño contra ciertos rivales», «Resistencias elementales», Leads & Supports no lo publica y no se pudo derivar de la skill: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Skill damage dealt to targets with 206 effect by 30%» (Natural Enemy); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Skill damage dealt to targets with 401 effect by 30%» (Natural Enemy) | thanosvibs (Leads & Supports) o a mano con su fuente (scripts/contenido/liderazgos_api.json) |
| Invisible Woman (base, Future Foundation, Classic) | Pasiva «Invisibility Shift» le da al equipo «Barrera», Leads & Supports no lo publica y no se pudo derivar de la skill: una activación sin correspondencia (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «when hit»; un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Barrier 1 time(s)» (BARRIER) | thanosvibs (Leads & Supports) o a mano con su fuente (scripts/contenido/liderazgos_api.json) |
| Karnak — Deadly Hands | Pasiva «Inhuman Strategist» le da al equipo «Daño contra ciertos rivales», «Menos daño recibido de ciertos rivales», Leads & Supports no lo publica y no se pudo derivar de la skill: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 45%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 35%.» (Decreases basic damage based on character's faction) | thanosvibs (Leads & Supports) o a mano con su fuente (scripts/contenido/liderazgos_api.json) |
| M'Baku — Marvel Studios' Avengers: Doomsday | Pasiva T2 «Hanuman's blessing» le da al equipo «Daño contra ciertos rivales», «Menos daño recibido de ciertos rivales», «PG», Leads & Supports no lo publica y no se pudo derivar de la skill: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 50%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 40%.» (Decreases basic damage based on character's faction) | thanosvibs (Leads & Supports) o a mano con su fuente (scripts/contenido/liderazgos_api.json) |
| Venom — King in Black | Pasiva de uniforme «King in Black» le da al equipo «Curación», «Daño crítico», Leads & Supports no lo publica y no se pudo derivar de la skill: la API no dice a quiénes llega («All Allies y All Allies: a quiénes otorga el «Give Power»») | thanosvibs (Leads & Supports) o a mano con su fuente (scripts/contenido/liderazgos_api.json) |

### Nombre en Leads & Supports distinto del de la skill

16 casos en 14 personajes y 15 variantes. Leads & Supports nombra el soporte o el liderazgo con el nombre de otra skill de la variante o con uno que la variante no tiene. El enlace del «Por qué» busca la skill por ese nombre: con el de otra skill, cae en ella (la «Pasiva 4★ (secundaria)» de Jeff the Land Shark lleva a su Activa 5; la Tier-2 de Polaris — Uncanny X-Men, a su Activa 1).

| Variante | Qué falta | De dónde podría salir |
|---|---|---|
| Apocalypse — Marvel Animation's X-Men '97 (Young Apocalypse) | Liderazgo: Leads & Supports la llama «Unavoidable Apocalypse», que es su Pasiva T2; su Liderazgo se llama «End of Days» | el juego o foros |
| Arachknight — Arachknight 2099 | Liderazgo: Leads & Supports la llama «Unstoppable», que no es ninguna de sus skills; su Liderazgo se llama «Guardian of Dimensions» | el juego o foros |
| Bullseye — Wastelanders | Liderazgo: Leads & Supports la llama «Correct Arrow», que no es ninguna de sus skills; su Liderazgo se llama «Assassin's Eye» | el juego o foros |
| Destroyer — The Mighty Thor | Pasiva 4★: Leads & Supports la llama «God of Thunder Armor», que es su Activa 5; su Pasiva se llama «Mech Thor» | el juego o foros |
| Electro — Spider-Man: No Way Home | Pasiva 4★: Leads & Supports la llama «Unstable Current», que no es ninguna de sus skills; su Pasiva se llama «Electric Battlefield» | el juego o foros |
| Jeff the Land Shark | Pasiva 4★ (secundaria): Leads & Supports la llama «Jeff's Cuddle Buddy», que es su Activa 5; su Pasiva se llama «Guardian of the Deep» | el juego o foros |
| Lash (sus 2 variantes) | Liderazgo: Leads & Supports la llama «Judgement of the Lord», que no es ninguna de sus skills; su Liderazgo se llama «Judgment of the Lord» | el juego o foros |
| Marvel Boy | Pasiva 4★: Leads & Supports la llama «Nanotech Core», que no es ninguna de sus skills; su Pasiva se llama «Nanotech Care» | el juego o foros |
| Polaris — Uncanny X-Men | Pasiva de Tier-2: Leads & Supports la llama «Magnetic Pulse», que es su Activa 1; su Pasiva T2 se llama «Antipolarity Effect» | el juego o foros |
| Spider-Man (Miles Morales) — Anniversary Special | Liderazgo: Leads & Supports la llama «Quick Recovery», que no es ninguna de sus skills; su Liderazgo se llama «Spider Party» | el juego o foros |
| Spider-Woman — Spider-Man: Across the Spider-Verse | Liderazgo: Leads & Supports la llama «Spider-Leader», que no es ninguna de sus skills; su Liderazgo se llama «Mother of Spider» | el juego o foros |
| Taskmaster — Marvel Studios' Thunderbolts* | Pasiva de Tier-2: Leads & Supports la llama «Flawless Strategy», que no es ninguna de sus skills; su Pasiva T2 se llama «Training Thunderbolts*» | el juego o foros |
| Toxin | Liderazgo: Leads & Supports la llama «Anger Manifest», que es su Pasiva T2; su Liderazgo se llama «Red Threat» | el juego o foros |
| Victorious — Emperor Guarder | Liderazgo: Leads & Supports la llama «For Victory!», que no es ninguna de sus skills; su Liderazgo se llama «Latverian Vanguard»; Pasiva 4★: Leads & Supports la llama «Latverian Champion», que no es ninguna de sus skills; su Pasiva se llama «Spear of Latveria» | el juego o foros |

### Valores del artefacto incompletos

5 casos en 5 personajes. El texto del artefacto usa valores que thanosvibs no publica en esos niveles de estrellas: la app los marca «sin dato» (docs/AUDITORIA.md, sección 6).

| Personaje | Qué falta | De dónde podría salir |
|---|---|---|
| Domino (sus 3 variantes) | Probability Power: thanosvibs no publica todos sus valores en 3★, 4★ y 5★ | la wiki (página Artifact) o el juego |
| Hulkbuster (Iron Man Mark 44) (sus 5 variantes) | Big Armor: thanosvibs no publica todos sus valores en 3★, 4★, 5★ y 6★ | la wiki (página Artifact) o el juego |
| Inferno (sus 2 variantes) | The Flames of Attilan: thanosvibs no publica todos sus valores en 3★, 4★ y 5★ | la wiki (página Artifact) o el juego |
| Sunspot | Solar: thanosvibs no publica todos sus valores en 3★, 4★ y 5★ | la wiki (página Artifact) o el juego |
| Wiccan (sus 2 variantes) | Future Demiurge: thanosvibs no publica todos sus valores en 3★, 4★, 5★ y 6★ | la wiki (página Artifact) o el juego |

### Strikers

126 casos en 126 personajes. La app toma los strikers de la pestaña Striker de la página de la wiki: sin ella no tiene los suyos (docs/AUDITORIA.md, sección 11). Que existan en el juego para todos es [Probable].

| Personaje | Qué falta | De dónde podría salir |
|---|---|---|
| Adam Warlock (sus 3 variantes); Agatha Harkness; Agent Venom (sus 4 variantes); Angel (sus 4 variantes); Annihilus; Ant-Man (sus 7 variantes); Apocalypse (sus 4 variantes); Arachknight (sus 2 variantes); Athena; Beast (sus 5 variantes); Bishop (sus 2 variantes); Black Bolt (sus 6 variantes); Black Knight; Black Swan; Black Widow (sus 12 variantes); Captain America (sus 16 variantes); Carnage (sus 4 variantes); Cassandra Nova; Cassie Lang; Colossus (sus 4 variantes); Cyclops (sus 6 variantes); Deathbird; Destroyer (sus 3 variantes); Doctor Doom (sus 4 variantes); Doctor Octopus (sus 5 variantes); Doctor Voodoo (sus 3 variantes); Elektra (sus 4 variantes); Emma Frost (sus 5 variantes); Falcon (Joaquin Torres); Fantomex; Franklin Richards; Galactus; Gambit (sus 3 variantes); Ghost Panther; Ghost Rider (Robbie Reyes) (sus 2 variantes); Giant-Man (sus 3 variantes); Gorr (sus 2 variantes); Green Goblin (sus 6 variantes); Gwenpool (sus 5 variantes); Hades (Pluto); Havok; Hercules; Hope Summers; Hulk (sus 10 variantes); Iceman (sus 3 variantes); Ikon; Iron Hammer; Ironheart (sus 3 variantes); Jean Grey (sus 5 variantes); Jeff the Land Shark; Jubilee (sus 2 variantes); Juggernaut (sus 3 variantes); Kahhori; Kang the Conqueror (sus 2 variantes); Kid Omega (sus 2 variantes); Kitty Pryde (sus 2 variantes); Kraven The Hunter (sus 2 variantes); Leader; Lilandra; Lizard; M'Baku (sus 2 variantes); Madelyne Pryor (sus 2 variantes); Magik (sus 4 variantes); Magneto (sus 5 variantes); Man-Thing; Mantis (sus 2 variantes); Marvel Boy; Maximus; Moon Girl (sus 2 variantes); Morgan le Fay (sus 3 variantes); Morph; Ms. Marvel (Kamala Khan) (sus 6 variantes); Namor (sus 3 variantes); Nightcrawler (sus 3 variantes); Nova (Sam Alexander); Odin (sus 4 variantes); Okoye; Omega Red; Polaris (sus 2 variantes); Professor X (sus 3 variantes); Psylocke (sus 4 variantes); Punisher (sus 8 variantes); Quicksilver (sus 5 variantes); Rachel Summers (sus 2 variantes); Rhino (sus 2 variantes); Rogue (sus 5 variantes); Sabretooth (sus 3 variantes); Scarlet Spider (sus 3 variantes); Scarlet Witch (sus 8 variantes); Scorpion (sus 2 variantes); Scream (sus 2 variantes); Shadow Shell (sus 2 variantes); She-Hulk (sus 5 variantes); Shuri (sus 4 variantes); Silver Samurai; Silver Surfer (Shalla-Bal); Skurge; Sleeper; Songbird; Spider-Man (sus 13 variantes); Spider-Man (Miles Morales) (sus 6 variantes); Spot; Squirrel Girl (sus 3 variantes); Storm (sus 5 variantes); Sun Bird (sus 2 variantes); Sunspot; Sylvie; The Hood; Thor (Jane Foster) (sus 2 variantes); Titania (sus 2 variantes); Toxin; Valeria Richards; Valkyrie (sus 4 variantes); Venom (sus 7 variantes); Venus (Aphrodite); Vulcan; War Tiger (sus 2 variantes); Wasp (Nadia Van Dyne); Weapon Hex (sus 2 variantes); White Tiger (sus 2 variantes); Wolverine (sus 8 variantes); X-23 (sus 4 variantes); Zeus | la wiki no tiene la pestaña Striker de su página | la wiki (pestaña Striker), el juego o foros |
| Exodus; Quasar (Wendell Vaughn); U.S. Agent (sus 2 variantes) | la pestaña Striker de la wiki no trae ninguna fila que se pueda leer | la wiki (pestaña Striker), el juego o foros |

### Bonos de equipo que faltan

36 casos en 36 personajes. La app toma los bonos de la sección Team Bonus de la wiki y de lo que se vio en el juego. Sin ninguno, o solo con los del juego, faltan los demás [Probable].

| Personaje | Qué falta | De dónde podría salir |
|---|---|---|
| Agatha Harkness; Athena; Black Knight; Black Swan; Cassandra Nova; Deathbird; Exodus; Falcon (Joaquin Torres); Franklin Richards; Hades (Pluto); Havok; Hercules; Hope Summers; Ikon; Jeff the Land Shark; Kahhori; Leader; Lilandra; Madelyne Pryor (sus 2 variantes); Man-Thing; Marvel Boy; Morph; Okoye; Quasar (Wendell Vaughn); Silver Surfer (Shalla-Bal); Sleeper; Sunspot; Sylvie; The Hood; U.S. Agent (sus 2 variantes); Valeria Richards; Venus (Aphrodite); Vulcan; Zeus | no tiene ningún bono de equipo: la wiki no lista ninguno con él | la wiki (sección Team Bonus), capturas del juego o foros |
| Annihilus; Galactus | solo tiene los 2 que se vieron en el juego: la wiki no lista ninguno con él | la wiki (sección Team Bonus), capturas del juego o foros |

### Bono de equipo sin nombre

2 casos en 2 personajes. Ninguna página de la wiki de sus integrantes le da nombre (docs/AUDITORIA.md, sección 10).

| Personaje | Qué falta | De dónde podría salir |
|---|---|---|
| Thor (Jane Foster) (sus 2 variantes) | el bono con Titania no tiene nombre en ninguna página de la wiki | capturas del juego o foros |
| Titania (sus 2 variantes) | el bono con Thor (Jane Foster) no tiene nombre en ninguna página de la wiki | capturas del juego o foros |

### Sin C.T.P. en la guía de armado

2 casos en 2 personajes. La fila del personaje en la guía de armado está hecha pero no trae ningún C.T.P., y ni la guía ni la Ideal CTP List dicen que no vale la pena: las tarjetas de equipo dicen «sin dato en la guía». La ficha muestra el de la Ideal CTP List.

| Personaje | Qué falta | De dónde podría salir |
|---|---|---|
| Jubilee (sus 2 variantes) | su fila en la guía de armado no trae ningún C.T.P.; la Ideal CTP List (CrisisCardio) lo pone en «Liberation» | la guía de armado o foros |
| Leader | su fila en la guía de armado no trae ningún C.T.P.; la Ideal CTP List (CrisisCardio) lo pone en «Insight / Ascent» | la guía de armado o foros |

### Sin el C.T.P. de su contexto en la guía de armado

31 casos en 27 personajes y 29 variantes. La variante tiene función en el contexto (está en sus tier lists) y la fila del personaje en la guía de armado no tiene el C.T.P. meta de ese contexto: su tarjeta de equipo dice «sin dato en la guía».

| Variante | Qué falta | De dónde podría salir |
|---|---|---|
| Abomination; Ancient One (Unleashed Mystic, The Monk of Kamar-Taj); Ares — Punisher; Bullseye — Wastelanders; Dazzler — X-Song; Deadpool — Marvel Studios' Deadpool & Wolverine (Nicepool); Gambit — X-Men Year-End Party; Hawkeye — Wastelanders; Invisible Woman — The Fall of the Fantastic Four; Kid Omega — Uncanny X-Men; Proxima Midnight — Dark Obsidian Armor; Psylocke — Summer Vacation; Sin — Rage Returned; Valeria Richards; Wolverine — Marvel Studios' Deadpool & Wolverine; Wong — What If... Zombies?!; Yelena Belova — Marvel Studios' Thunderbolts* | tiene función en PvE y la guía de armado no le da el C.T.P. meta de PvE | la guía de armado o foros |
| Beast — Marvel Animation's X-Men '97; Black Cat — Queen in Black; M'Baku; Malekith — All-New, All-Different; Mephisto — Master of Hell; Nick Fury — Secret Avengers; Ronan — Annihilators; Shuri — Marvel Studios' Black Panther: Wakanda Forever (Black Panther); Victorious — Emperor Guarder | tiene función en PvP y la guía de armado no le da el C.T.P. meta de PvP | la guía de armado o foros |
| Invisible Woman — Marvel Studios' The Fantastic Four: First Steps; Nova (Richard Rider) — Marvel Cosmic Invasion | tiene función en PvP y la guía de armado no le da el C.T.P. meta de PvP; tiene función en PvE y la guía de armado no le da el C.T.P. meta de PvE | la guía de armado o foros |

### Fila vacía en la guía de armado

36 casos en 36 personajes. La guía de armado tiene una fila por personaje y esta no tiene nada de lo que la guía completa (C.T.P., ISO-8, obelisco, lugar en su tier list, cómo se consigue): no está hecha. La ficha y las tarjetas de equipo dicen «sin dato».

| Personaje | Qué falta | De dónde podría salir |
|---|---|---|
| Agatha Harkness | la guía de armado no tiene su fila | la guía de armado o foros; la Ideal CTP List (CrisisCardio) lo pone en «Liberation» |
| Annihilus; Hades (Pluto); Zeus | su fila en la guía de armado está vacía: sin C.T.P., ISO-8, obelisco, lugar en su tier list ni cómo se consigue | la guía de armado o foros; la Ideal CTP List (CrisisCardio) lo pone en «Competition» |
| Apocalypse (sus 4 variantes); Galactus; Hercules; Madelyne Pryor (sus 2 variantes); Silver Surfer (Shalla-Bal) | su fila en la guía de armado está vacía: sin C.T.P., ISO-8, obelisco, lugar en su tier list ni cómo se consigue | la guía de armado o foros; la Ideal CTP List (CrisisCardio) lo pone en «Conquest» |
| Athena; Hulk (Amadeus Cho) (sus 4 variantes); Ironheart (sus 3 variantes); Morph; Scarlet Spider (sus 3 variantes); The Thing (sus 5 variantes); Venus (Aphrodite) | su fila en la guía de armado está vacía: sin C.T.P., ISO-8, obelisco, lugar en su tier list ni cómo se consigue | la guía de armado o foros; la Ideal CTP List (CrisisCardio) lo pone en «Insight / Ascent» |
| Baron Mordo (sus 3 variantes); Gorilla-Man; Killmonger (sus 2 variantes); Man-Thing; Marvel Boy; Nebula (sus 5 variantes); Spectrum (sus 2 variantes); Sun Bird (sus 2 variantes); The Hood; U.S. Agent (sus 2 variantes) | su fila en la guía de armado está vacía: sin C.T.P., ISO-8, obelisco, lugar en su tier list ni cómo se consigue | la guía de armado o foros; la Ideal CTP List (CrisisCardio) lo pone en «Not worth» |
| Black Knight; Echo (sus 3 variantes); Jeff the Land Shark; Silver Samurai | su fila en la guía de armado está vacía: sin C.T.P., ISO-8, obelisco, lugar en su tier list ni cómo se consigue | la guía de armado o foros; la Ideal CTP List (CrisisCardio) lo pone en «Liberation» |
| Deathbird | la guía de armado no tiene su fila | la guía de armado o foros; la Ideal CTP List (CrisisCardio) lo pone en «Rage» |
| Falcon (sus 7 variantes) | su fila en la guía de armado está vacía: sin C.T.P., ISO-8, obelisco, lugar en su tier list ni cómo se consigue | la guía de armado o foros; la Ideal CTP List (CrisisCardio) lo pone en «Energy» |
| Hulkbuster (Iron Man Mark 44) (sus 5 variantes) | su fila en la guía de armado está vacía: sin C.T.P., ISO-8, obelisco, lugar en su tier list ni cómo se consigue | la guía de armado o foros; la Ideal CTP List (CrisisCardio) lo pone en «Regeneration» |
| Lilandra | la guía de armado no tiene su fila | la guía de armado o foros; la Ideal CTP List (CrisisCardio) lo pone en «Insight / Ascent» |
| Ultron (sus 6 variantes) | su fila en la guía de armado está vacía: sin C.T.P., ISO-8, obelisco, lugar en su tier list ni cómo se consigue | la guía de armado o foros; la Ideal CTP List (CrisisCardio) lo pone en «Destruction» |
| Vulcan | la guía de armado no tiene su fila | la guía de armado o foros; la Ideal CTP List (CrisisCardio) lo pone en «Conquest» |

### ISO-8 u obelisco sin dato en la guía de armado

6 casos en 6 personajes. La fila del personaje en la guía de armado está hecha pero no trae el ISO-8 o el obelisco, y la guía no dice que no valga la pena armarlo: la pestaña Armado dice «—».

| Personaje | Qué falta | De dónde podría salir |
|---|---|---|
| Dazzler (sus 2 variantes); Deadpool (sus 9 variantes); Jubilee (sus 2 variantes); Wolverine (sus 8 variantes) | su fila en la guía de armado no trae ISO-8 ni obelisco | la guía de armado o foros |
| Exodus; Franklin Richards | su fila en la guía de armado no trae obelisco | la guía de armado o foros |

### Sin lugar en la tier list General

4 casos en 4 personajes. La tier list General de thanosvibs ubica a todo el roster.

| Personaje | Qué falta | De dónde podría salir |
|---|---|---|
| Agatha Harkness; Deathbird; Lilandra; Vulcan | no está en la tier list General | thanosvibs (tier list General) |

### Retrato o ícono

27 casos en 24 personajes y 26 variantes. La app baja lo que publica datos.json; sin el archivo, no muestra el retrato o el ícono. El ícono del bando Neutral no lo baja el build: que thanosvibs tenga uno es [Conjetura].

| Variante | Qué falta | De dónde podría salir |
|---|---|---|
| Agatha Harkness | el ícono de «Neutral» no está en datos.json; el ícono de su artefacto no está en datos.json | thanosvibs (imágenes) |
| Agent 13; Annihilus; Deathbird; Dormammu; Falcon (Joaquin Torres); Galactus; Ghost Rider (Robbie Reyes); Gorr; Hawkeye (Kate Bishop); Hulk (Amadeus Cho); Lilandra; M'Baku; Minn-Erva; Nick Fury; Nova (Sam Alexander); Quasar (Wendell Vaughn); Red Skull; Thor (Jane Foster); Venus (Aphrodite); Vulcan; Wasp (Nadia Van Dyne); X-23 | el ícono de su artefacto no está en datos.json | thanosvibs (imágenes) |
| Destroyer (sus 3 variantes) | el ícono de «Neutral» no está en datos.json | thanosvibs (imágenes) |

### Rotación

199 casos en 116 personajes y 199 variantes. thanosvibs publica rotaciones por uniforme, y la guía de armado, la del mejor uniforme de cada personaje. Se dice si otro uniforme del personaje tiene la suya.

| Variante | Qué falta | De dónde podría salir |
|---|---|---|
| Agatha Harkness; Agent 13 (sus 2 variantes); Annihilus; Drax (sus 4 variantes); Fandral; Galactus; Gorgon; Hercules; Hogun; Jeff the Land Shark; Karnak (sus 3 variantes); Kid Kaiju (sus 2 variantes); Lash (sus 2 variantes); Lizard; Mockingbird (sus 3 variantes); Silver Samurai; Silver Surfer (Shalla-Bal); Volstagg; Vulcan; Warwolf | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros |
| Captain America — Marvel Studios' Avengers: Doomsday (Steve Rogers) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base, Avengers: Age of Ultron, Secret Wars: 2099, Marvel Studios' Captain America: The Winter Soldier, Marvel Studios' Captain America: Civil War, Marvel NOW!, Marvel Studios' Avengers: Infinity War, Marvel Studios' Avengers: Endgame, Team Suit, Avengers 3099, Hydra Supreme, Enter the Phoenix, Back to Basics, What If... Zombies?! y Galactic Talon |
| Captain America (Sharon Rogers) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Star Light Armor, Dark Star Armor, Star Night Armor, Light Sirius Armor, Poseidon Armor y Arctic Warrior; la guía de armado tiene la de Arctic Warrior |
| Dazzler — X-Song; Hellstorm — TVA; Kang the Conqueror — Rama-Tut; Kid Omega — Uncanny X-Men; Madelyne Pryor — Winter Queen; Nightcrawler (X-Force, Classic); Polaris — Uncanny X-Men; Sun Bird — Moon Temple Defenders; Wiccan — Young Avengers | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base |
| Dormammu — The Living Dark Planet | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base y Damnation; la guía de armado tiene la de Damnation |
| Ebony Maw | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Avengers: Infinity War, Dark Obsidian Armor y General's Hand |
| Echo — Marvel Studios' Hawkeye (Maya Lopez) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base y Marvel Studios' Echo (Maya Lopez (Echo)); la guía de armado tiene la de Marvel Studios' Echo (Maya Lopez (Echo)) |
| Electro | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Spider-Man: No Way Home; la guía de armado tiene la de Spider-Man: No Way Home |
| Elsa Bloodstone (base, Secret Wars: Marvel Zombies) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Monsters Unleashed! (MFF Variant); la guía de armado tiene la de Monsters Unleashed! (MFF Variant) |
| Emma Frost — Summer Queen | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base, Marvel NOW!, Phoenix Five y Hellfire Gala |
| Enchantress | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Summer Days y War of the Realms; la guía de armado tiene la de War of the Realms |
| Falcon (base, All-New Captain America, Marvel Studios' Captain America: Civil War) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Legacy, Marvel Studios' The Falcon and the Winter Soldier (Captain America (Sam Wilson)), What If... Zombies?! y Marvel Studios' Captain America: Brave New World (Captain America (Sam Wilson)); la guía de armado tiene la de Marvel Studios' Captain America: Brave New World (Captain America (Sam Wilson)) |
| Gamora (base, All-New, All-Different) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Guardians of the Galaxy 2, Requiem, Marvel Studios' Guardians of the Galaxy 3 y Wastelanders; la guía de armado tiene la de Wastelanders |
| Ghost (base, Marvel Studios' Ant-Man and the Wasp) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Thunderbolts*; la guía de armado tiene la de Marvel Studios' Thunderbolts* |
| Ghost Rider (base, 70's Classic) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Inhumans: Attilan Rising, King of Hell, Rage Returned y Savage Avengers; la guía de armado tiene la de Savage Avengers |
| Ghost Rider (Robbie Reyes) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Lord of Vengeance; la guía de armado tiene la de Lord of Vengeance |
| Giant-Man (base, Modern (Goliath)) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Ultron Pym |
| Gilgamesh; Makkari | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Eternals; la guía de armado tiene la de Marvel Studios' Eternals |
| Green Goblin — Ultimate | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base, Dark Avengers, Spider-Man: No Way Home, Red Goblin y Gold Goblin |
| Groot (base, Secret Wars: Thors, Marvel Studios' Avengers: Infinity War, Planet X Palm) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Guardians of the Galaxy 2, Snowflake Festival y Marvel Studios' Guardians of the Galaxy 3 |
| Hawkeye (base, Avengers: Age of Ultron, Marvel Studios' Captain America: Civil War, Classic) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Avengers: Endgame (Ronin), Marvel Studios' Hawkeye (Hero Suit) y Wastelanders; la guía de armado tiene la de Wastelanders |
| Hawkeye (Kate Bishop) — Young Avengers | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base y Marvel Studios' Hawkeye |
| Hela (base, Asgard Invasion) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Thor: Ragnarok y Marvel Studios' What If...?; la guía de armado tiene la de Marvel Studios' What If...? |
| Hulk (base, Secret Wars: Future Imperfect (Maestro), World War Hulk, Marvel Studios' Thor: Ragnarok) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Avengers: Endgame, Team Suit, Immortal Hulk, Fear Itself, Titan y Marvel Studios' Spider-Man: Brand New Day; la guía de armado tiene la de Marvel Studios' Spider-Man: Brand New Day |
| Hulkbuster (Iron Man Mark 44) (base, Heavy Duty Armor (Hulkbuster (Iron Man Mark 43))) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Avengers: Infinity War (Hulkbuster 2.0), 3099 y Celestial Hulkbuster (Hulkbuster); la guía de armado tiene la de Celestial Hulkbuster (Hulkbuster) |
| Human Torch — Marvel Studios' The Fantastic Four: First Steps; Invisible Woman — Marvel Studios' The Fantastic Four: First Steps | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base, Future Foundation, Classic y The Fall of the Fantastic Four |
| Hyperion | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Classic y Enter the Phoenix; la guía de armado tiene la de Enter the Phoenix |
| Iron Fist (base, New Avengers, All-New, All-Different) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Iron Fist y The Living Weapon; la guía de armado tiene la de The Living Weapon |
| Iron Man (base, Avengers: Age of Ultron, Secret Wars: 2099, Marvel Studios' Captain America: Civil War, Marvel Studios' Avengers: Endgame, Team Suit) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Avengers: Infinity War, Avengers 3099, Superior Iron Man, Back to Basics y Model Nil; la guía de armado tiene la de Model Nil |
| Ironheart — Marvel Television's Ironheart | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base y Black Panther: Wakanda Forever (Riri Williams) |
| Juggernaut — Savage Avengers | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base y Fear Itself |
| Killmonger | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Black Panther (Erik Killmonger (Black Panther)); la guía de armado tiene la de Marvel Studios' Black Panther (Erik Killmonger (Black Panther)) |
| Kingpin (base, Secret Wars: Armor Wars, Marvel Television's Daredevil: Born Again) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Winter Criminal |
| Luke Cage (base, All-New, All-Different) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Luke Cage y Uptown Suit; la guía de armado tiene la de Uptown Suit |
| M'Baku — Marvel Studios' Avengers: Doomsday; U.S. Agent — Marvel Studios' Avengers: Doomsday (John Walker) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base; la guía de armado tiene la de la base |
| M.O.D.O.K. (base, CAPDOC) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de SPIDOC y Ant-Man and the Wasp: Quantumania; la guía de armado tiene la de Ant-Man and the Wasp: Quantumania |
| Magik — Marvel Rivals | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base, Phoenix Five y Krakoan Winter |
| Magneto (base, Marvel NOW!) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de House of X, Krakoan Winter y Marvel Animation's X-Men '97 |
| Malekith (base, All-New, All-Different) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de War of the Realms; la guía de armado tiene la de War of the Realms |
| Mantis | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Guardians of the Galaxy 3; la guía de armado tiene la de Marvel Studios' Guardians of the Galaxy 3 |
| Minn-Erva | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Captain Marvel; la guía de armado tiene la de Marvel Studios' Captain Marvel |
| Mister Fantastic — Marvel Studios' The Fantastic Four: First Steps | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base, Future Foundation, The Maker y The Fall of the Fantastic Four |
| Morgan le Fay — Classic | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base y Fallen Soul; la guía de armado tiene la de Fallen Soul |
| Ms. Marvel (Kamala Khan) (base, Karachi Costume) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Inhumans: Attilan Rising, Marvel Studios' Ms. Marvel, Marvel Studios' The Marvels y Marvel Animation's Marvel Zombies; la guía de armado tiene la de Marvel Animation's Marvel Zombies |
| Nebula (base, Classic) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Avengers: Endgame, Team Suit y Marvel Studios' What If...? (Super Nova Nebula); la guía de armado tiene la de Marvel Studios' What If...? (Super Nova Nebula) |
| Nick Fury — Secret Avengers | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base, Marvel Studios' Captain Marvel y Marvel Studios' The Marvels |
| Odin | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de All-Father, Avengers 1,000,000 BC y Lord of Asgard; la guía de armado tiene la de Lord of Asgard |
| Phil Coulson (base, A.O.S. Season 3) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Winter Ops; la guía de armado tiene la de Winter Ops |
| Punisher (base, Noir, War Journal) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Daredevil, Marvel Legacy, Cosmic Ghost Rider, Fist of the Beast y Marvel Television's Daredevil: Born Again; la guía de armado tiene la de Marvel Television's Daredevil: Born Again |
| Quicksilver (base, Marvel Legacy) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Uncanny Avengers, Summer Days y Mighty Avengers; la guía de armado tiene la de Mighty Avengers |
| Red Hulk | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel NOW!, Symbiote of Vengeance y Marvel Studios' Captain America: Brave New World; la guía de armado tiene la de Marvel Studios' Captain America: Brave New World |
| Red Skull (base, Secret Wars: Red Skull, The Crimson Fall) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Hydra Armor; la guía de armado tiene la de Hydra Armor |
| Rocket Raccoon (base, All-New, All-Different, Guardians of the Galaxy 2, Marvel Studios' Avengers: Infinity War) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Avengers: Endgame, Team Suit y Marvel Studios' Guardians of the Galaxy 3; la guía de armado tiene la de Marvel Studios' Guardians of the Galaxy 3 |
| Rogue — Age of Apocalypse | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base, Uncanny Avengers, Excalibur y Winter Ops; la guía de armado tiene la de Winter Ops |
| Ronan | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Annihilation, Marvel Studios' Captain Marvel y Annihilators; la guía de armado tiene la de Annihilators |
| Sabretooth | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Uncanny Avengers y Ultimate; la guía de armado tiene la de Ultimate |
| Satana | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Legacy y Ascended One; la guía de armado tiene la de Ascended One |
| Scarlet Spider — Gift Deliverer | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base y Dark Web (Chasm) |
| Scarlet Witch (base, Marvel Studios' Avengers: Infinity War) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Uncanny Avengers, All-New, All-Different, Marvel Studios' WandaVision, Marvel Studios' Doctor Strange 2, Scarlet Witch y Marvel Animation's Marvel Zombies; la guía de armado tiene la de Marvel Animation's Marvel Zombies |
| Sentinel (base, Stark Sentinels Mk II) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Nimrod The Lesser |
| Sentry — Marvel Studios' Thunderbolts* | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base y Merged |
| Shang-Chi (base, Marvel Animation's Marvel Zombies, Marvel Studios' Avengers: Doomsday) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Shang-Chi |
| She-Hulk (base, All-New) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Fantastic Four, Avengers y Marvel Studios' She-Hulk: Attorney at Law; la guía de armado tiene la de Marvel Studios' She-Hulk: Attorney at Law |
| Shuri | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Black Panther, Black Panther: Wakanda Forever y Marvel Studios' Black Panther: Wakanda Forever (Black Panther); la guía de armado tiene la de Marvel Studios' Black Panther: Wakanda Forever (Black Panther) |
| Sif | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Modern y Asgard Invasion; la guía de armado tiene la de Asgard Invasion |
| Silver Surfer | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Black y Void Knight |
| Spider-Gwen | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Gwendolyne Stacy, Gwenom y Spider-Man: Across the Spider-Verse; la guía de armado tiene la de Spider-Man: Across the Spider-Verse |
| Spider-Man (base, Secret Wars: Renew Your Vows, All-New, All-Different, Marvel Studios' Captain America: Civil War, Spider-Man: Homecoming Homemade Suit, Spider-Man: Far From Home) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Avengers: Infinity War, Spider-Man: Far From Home (Stealth Suit), Spider-Man: No Way Home (Integrated Suit), Spider-Man: No Way Home (Black & Gold Suit), Back to Basics, The Symbiote Suit y Marvel Studios' Spider-Man: Brand New Day; la guía de armado tiene la de Marvel Studios' Spider-Man: Brand New Day |
| Spider-Man (Miles Morales) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Into the Spider-Verse, Absolute Carnage, Anniversary Special, Spider-Man: Across the Spider-Verse y Ancient Curse; la guía de armado tiene la de Ancient Curse |
| Star-Lord (base, Space Armor) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Guardians of the Galaxy 2, Marvel Studios' Avengers: Infinity War, Grounded, Marvel Studios' Guardians of the Galaxy 3 y Wastelanders; la guía de armado tiene la de Wastelanders |
| Storm — X-Men Red | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base, Inhumans vs X-Men, Krakoan Summer y Marvel Animation's X-Men '97 |
| Stryfe — The Tyrant of Spring | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base y Classic |
| Taskmaster — Marvel Studios' Thunderbolts* | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base y Marvel Studios' Black Widow |
| Thanos (Secret Wars: Infinity, Annihilation) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base, Marvel Studios' Avengers: Infinity War, Marvel Studios' Avengers: Endgame, Obsidian King, Wise Harvester y Thanos Wins |
| The Thing (base, Future Foundation, Marvel Studios' The Fantastic Four: First Steps) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Classic y The Fall of the Fantastic Four |
| Thor (base, Avengers: Age of Ultron, Unworthy, Marvel Studios' Avengers: Doomsday) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Thor: Ragnarok, Marvel Studios' Avengers: Infinity War, Marvel Studios' Avengers: Endgame, Team Suit, Herald of Thunder, Marvel Studios' Thor: Love and Thunder y All-Father Reborn; la guía de armado tiene la de All-Father Reborn |
| Ultron (base, Avengers: Age of Ultron (Ultron Prime), Avengers: Age of Ultron (Ultron Mark 1), Avengers: Age of Ultron (Ultron Mark 3)) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' What If...? (Infinity Ultron) y All-Father Ultron; la guía de armado tiene la de All-Father Ultron |
| Venom (base, Secret Wars: Marvel Zombies, Anti-Venom) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de War of the Realms, King in Black, Warstar y Snow Symbiote; la guía de armado tiene la de Snow Symbiote |
| Vision — Ultimate Vision | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base, Avengers: Age of Ultron, Uncanny Avengers y Marvel Studios' WandaVision |
| War Machine (base, Iron Patriot, Avengers: The Initiative, Marvel Studios' Captain America: Civil War, Marvel Studios' Avengers: Infinity War) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Avengers: Endgame, Team Suit, 3099 y Invincible Iron Man; la guía de armado tiene la de Invincible Iron Man |
| White Tiger | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Television's Daredevil: Born Again; la guía de armado tiene la de Marvel Television's Daredevil: Born Again |
| Winter Soldier (base, Marvel Studios' Captain America: Civil War, Captain America) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Avengers: Infinity War, Marvel Studios' The Falcon and the Winter Soldier, Revolution y Marvel Studios' Thunderbolts*; la guía de armado tiene la de Marvel Studios' Thunderbolts* |
| Wolverine (Age of Apocalypse, All-New Marvel NOW!) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base, X-Force, House of X, Enter the Phoenix, X Deaths of Wolverine y Marvel Studios' Deadpool & Wolverine; la guía de armado tiene la de Marvel Studios' Deadpool & Wolverine |
| Wong (base, Marvel Studios' Doctor Strange) | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de Marvel Studios' Doctor Strange 2 y What If... Zombies?!; la guía de armado tiene la de What If... Zombies?! |
| Yelena Belova — Marvel Studios' Thunderbolts* | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base, Marvel Studios' Black Widow y Marvel Studios' Black Widow (Snow Suit) |
| Yondu — All-New, All-Different | ni thanosvibs ni la guía de armado le dan rotación | thanosvibs (rotaciones), la guía de armado o foros; thanosvibs publica la de la base, Guardians of the Galaxy 2 y Summer Vacation; la guía de armado tiene la de Summer Vacation |

### Perfil de combate o roles

895 casos en 292 personajes y 895 variantes. El build calcula el perfil de las skills activas.

| Variante | Qué falta | De dónde podría salir |
|---|---|---|
| Abomination (sus 2 variantes); Absorbing Man (sus 2 variantes); Adam Warlock (sus 3 variantes); Aero (sus 2 variantes); Agatha Harkness; Agent 13 (sus 2 variantes); Agent Venom (sus 4 variantes); America Chavez (sus 4 variantes); Ancient One (sus 4 variantes); Angel (sus 4 variantes); Angela (sus 4 variantes); Annihilus; Ant-Man (sus 7 variantes); Anti-Man (sus 2 variantes); Apocalypse (sus 4 variantes); Arachknight (sus 2 variantes); Ares (sus 2 variantes); Athena; Baron Mordo (sus 3 variantes); Baron Zemo (sus 2 variantes); Beast (sus 5 variantes); Beta Ray Bill (sus 2 variantes); Bishop (sus 2 variantes); Black Bolt (base, All-New, All-Different, Inhumans: Attilan Rising, Marvels X, Fallen Soul); Black Cat (sus 5 variantes); Black Dwarf (sus 3 variantes); Black Knight; Black Panther (sus 5 variantes); Black Swan; Black Widow (sus 12 variantes); Blade (sus 4 variantes); Blue Dragon (sus 2 variantes); Blue Marvel (sus 2 variantes); Bullseye (sus 4 variantes); Cable (sus 6 variantes); Captain America (sus 16 variantes); Captain America (Sharon Rogers) (sus 7 variantes); Captain Marvel (sus 8 variantes); Carnage (sus 4 variantes); Cassandra Nova; Cassie Lang; Clea (sus 2 variantes); Colossus (sus 4 variantes); Corvus Glaive (sus 3 variantes); Crescent (sus 4 variantes); Crossbones (sus 3 variantes); Crystal (sus 4 variantes); Cyclops (sus 6 variantes); Daisy Johnson (sus 3 variantes); Daken (sus 2 variantes); Daredevil (sus 5 variantes); Darkhawk; Dazzler (sus 2 variantes); Deadpool (sus 9 variantes); Deathbird; Deathlok (sus 2 variantes); Destroyer (sus 3 variantes); Doctor Doom (base, 3099, God Emperor); Doctor Octopus (sus 5 variantes); Doctor Strange (sus 7 variantes); Doctor Voodoo (sus 3 variantes); Domino (sus 3 variantes); Dormammu (base, Damnation); Drax (sus 4 variantes); Ebony Maw (sus 4 variantes); Echo (sus 3 variantes); Electro (sus 2 variantes); Elektra (sus 4 variantes); Elsa Bloodstone (sus 3 variantes); Emma Frost (sus 5 variantes); Enchantress (sus 3 variantes); Exodus; Falcon (sus 7 variantes); Falcon (Joaquin Torres); Fandral; Fantomex; Franklin Richards; Galactus; Gambit (sus 3 variantes); Gamora (sus 6 variantes); Ghost (sus 3 variantes); Ghost Panther; Ghost Rider (sus 6 variantes); Ghost Rider (Robbie Reyes) (sus 2 variantes); Giant-Man (sus 3 variantes); Gilgamesh (sus 2 variantes); Gladiator (sus 2 variantes); Goliath; Gorgon; Gorilla-Man; Gorr (sus 2 variantes); Green Goblin (sus 6 variantes); Groot (sus 7 variantes); Gwenpool (sus 5 variantes); Hades (Pluto); Havok; Hawkeye (sus 7 variantes); Hawkeye (Kate Bishop) (sus 3 variantes); Heimdall (sus 2 variantes); Hela (sus 4 variantes); Hellcat; Hellstorm (sus 2 variantes); Hercules; Hogun; Hope Summers; Hulk (sus 10 variantes); Hulk (Amadeus Cho) (sus 4 variantes); Hulkbuster (Iron Man Mark 44) (sus 5 variantes); Hulkling; Human Torch (sus 5 variantes); Hydro-Man; Hyperion (sus 3 variantes); Iceman (sus 3 variantes); Ikaris (sus 2 variantes); Ikon; Inferno (sus 2 variantes); Invisible Woman (sus 5 variantes); Iron Fist (sus 5 variantes); Iron Hammer; Iron Man (sus 11 variantes); Ironheart (sus 3 variantes); Jean Grey (sus 5 variantes); Jeff the Land Shark; Jessica Jones (sus 2 variantes); Jubilee (sus 2 variantes); Juggernaut (sus 3 variantes); Kaecilius; Kahhori; Kang the Conqueror (sus 2 variantes); Karnak (base, All-New, All-Different); Katy; Kid Kaiju (sus 2 variantes); Kid Omega (sus 2 variantes); Killmonger (sus 2 variantes); Kingo (sus 2 variantes); Kingpin (sus 4 variantes); Kitty Pryde (sus 2 variantes); Knull (sus 2 variantes); Korath; Kraven The Hunter (sus 2 variantes); Lash (sus 2 variantes); Leader; Lincoln Campbell; Lizard; Loki (sus 9 variantes); Luke Cage (sus 4 variantes); Luna Snow (sus 6 variantes); M'Baku; M.O.D.O.K. (sus 4 variantes); Madelyne Pryor (sus 2 variantes); Magik (sus 4 variantes); Magneto (sus 5 variantes); Makkari (sus 2 variantes); Malekith (sus 3 variantes); Man-Thing; Mantis (sus 2 variantes); Marvel Boy; Maximus; Medusa (sus 4 variantes); Mephisto (sus 2 variantes); Minn-Erva (sus 2 variantes); Mister Fantastic (sus 5 variantes); Mister Sinister (sus 2 variantes); Misty Knight; Mockingbird (sus 3 variantes); Molecule Man; Molten Man; Moon Girl (sus 2 variantes); Moon Knight (sus 5 variantes); Moonstone; Morbius; Morgan le Fay (sus 3 variantes); Morph; Ms. Marvel (Kamala Khan) (sus 6 variantes); Mysterio (sus 3 variantes); Mystique (sus 2 variantes); Namor (sus 3 variantes); Nebula (sus 5 variantes); Negasonic Teenage Warhead; Nick Fury (sus 4 variantes); Nightcrawler (sus 3 variantes); Nova (Richard Rider) (sus 2 variantes); Nova (Sam Alexander); Odin (sus 4 variantes); Okoye; Omega Red; Phil Coulson (sus 3 variantes); Phyla-Vell (sus 2 variantes); Polaris (sus 2 variantes); Professor X (sus 3 variantes); Proxima Midnight (sus 3 variantes); Psylocke (sus 4 variantes); Punisher (sus 8 variantes); Quasar (Avril Kincaid) (sus 2 variantes); Quasar (Wendell Vaughn); Quicksilver (sus 5 variantes); Rachel Summers (sus 2 variantes); Red Guardian (sus 3 variantes); Red Hulk (sus 4 variantes); Red She-Hulk; Red Skull (sus 4 variantes); Rescue (sus 3 variantes); Rhino (sus 2 variantes); Rocket Raccoon (sus 7 variantes); Rogue (sus 5 variantes); Ronan (sus 4 variantes); Sabretooth (sus 3 variantes); Sandman (sus 2 variantes); Satana (sus 3 variantes); Scarlet Spider (sus 3 variantes); Scarlet Witch (sus 8 variantes); Scorpion (sus 2 variantes); Scream (sus 2 variantes); Sentinel (sus 3 variantes); Sentry (sus 3 variantes); Sersi (sus 2 variantes); Shadow Shell (sus 2 variantes); Shang-Chi (base, Marvel Studios' Shang-Chi, Marvel Animation's Marvel Zombies); She-Hulk (sus 5 variantes); Shuri (sus 4 variantes); Sif (sus 3 variantes); Silk (sus 3 variantes); Silver Samurai; Silver Surfer (sus 3 variantes); Silver Surfer (Shalla-Bal); Sin (sus 2 variantes); Singularity; Sister Grimm (sus 4 variantes); Skurge; Slapstick; Sleeper; Songbird; Spectrum (sus 2 variantes); Spider-Gwen (sus 4 variantes); Spider-Man (sus 13 variantes); Spider-Man (Miles Morales) (sus 6 variantes); Spider-Man 2099 (sus 3 variantes); Spider-Woman (sus 2 variantes); Spot; Squirrel Girl (sus 3 variantes); Star-Lord (sus 7 variantes); Storm (sus 5 variantes); Stryfe (sus 3 variantes); Sun Bird (sus 2 variantes); Sunspot; Supergiant (sus 2 variantes); Sword Master (sus 2 variantes); Sylvie; Taskmaster (sus 3 variantes); Thane (sus 2 variantes); Thanos (sus 8 variantes); The Hood; The Thing (sus 5 variantes); Thena (sus 2 variantes); Thor (base, Avengers: Age of Ultron, Unworthy, Marvel Studios' Thor: Ragnarok, Marvel Studios' Avengers: Infinity War, Marvel Studios' Avengers: Endgame, Team Suit, Herald of Thunder, Marvel Studios' Thor: Love and Thunder, All-Father Reborn); Thor (Jane Foster) (sus 2 variantes); Titania (sus 2 variantes); Toxin; U.S. Agent (sus 2 variantes); Ulik; Ultron (sus 6 variantes); Ulysses Klaue; Valeria Richards; Valkyrie (sus 4 variantes); Venom (sus 7 variantes); Venus (Aphrodite); Victorious (sus 2 variantes); Viper; Vision (sus 5 variantes); Volstagg; Vulture (sus 2 variantes); War Machine (sus 9 variantes); War Tiger (sus 2 variantes); Warpath; Warwolf; Wasp (sus 4 variantes); Wasp (Nadia Van Dyne); Wave (sus 2 variantes); Weapon Hex (sus 2 variantes); Wenwu (sus 2 variantes); Whiplash; White Fox (sus 4 variantes); White Tiger (sus 2 variantes); Wiccan (sus 2 variantes); Winter Soldier (sus 7 variantes); Wolverine (sus 8 variantes); Wong (sus 4 variantes); X-23 (sus 4 variantes); Yelena Belova (sus 4 variantes); Yellowjacket (sus 2 variantes); Yondu (sus 4 variantes); Zeus | sin perfil de combate: no se sabe con qué pega | thanosvibs (API de skills) |
