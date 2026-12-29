# Catálogo de efectos

Generado por `scripts/catalogo.py` el 2026-12-29, sobre los datos del juego 12.5, desde `scripts/contenido/catalogo.json` (contenido curado: se edita ahí, no acá).

thanosvibs publica el mismo efecto de dos lados que no se cruzan: las skills lo traen como una etiqueta (`ALL BASIC ATTACKS INCREASE`) y Leads & Supports como un stat (`All Basic Attacks`). Acá los dos apuntan al mismo efecto, y cada efecto dice qué es, a quién le sirve y cómo se lee en PvE y en PvP. Cuándo se activa y a quién le llega no es del efecto sino de cada skill o soporte (su activación, su objetivo, su restricción): eso lo muestra la ficha.

## Cómo se lee

- **Se aplica:** a su lado (él o los aliados que diga el objetivo de la skill) o al rival.
- **Le sirve:** a quién le aporta algo en sus skills, según con qué pega cada variante (docs/MODELO.md, perfil de combate). Cada stat de liderazgo, soporte o bono de equipo tiene su propia regla, casi siempre la misma: cuando no, se dice al lado del stat.
- **PvE / PvP:** la lectura de cada modo. Si el efecto no trae una propia, vale la de su grupo.
- **Certeza:**
  - [Comprobado] Lo dice una fuente (citada).
  - [Probable] Se deduce del texto del efecto.
  - [Conjetura] Suposición sin fuente.
- **Skills:** las etiquetas que apuntan al efecto, de la más usada a la menos, con cuántos retratos la usan.
- **Leads & Supports y bonos de equipo:** los stats que apuntan al efecto, con cuántos retratos y cuántos bonos los dan, si se acumulan y su tope (ver *Qué se acumula y los topes*, al final).

16 grupos, 132 efectos, 229 etiquetas de skills y 90 stats de Leads & Supports y de bonos de equipo. **Sin clasificar: 2** (docs/AUDITORIA.md, sección 9).

## Golpe

El daño de la skill: lo que todo lo demás potencia.

- **PvE:** Es el daño del personaje. [Probable]
- **PvP:** Es el daño del personaje. [Probable]

### Daño de la skill

`golpe` · Skill hit · Se aplica al rival · Le sirve: a él (es parte de su kit).

- **Skills:**
  - `PHYSICAL ATK DAMAGE` (508 retratos)
  - `ENERGY ATK DAMAGE` (398 retratos)
  - `HP DAMAGE` (6 retratos)

## Ataque

Sube un ataque, el stat del que sale el daño.

- **PvE:** Sube el daño de quien escala con ese ataque. Cada personaje escala con uno solo. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** Sube el daño de quien escala con ese ataque. Cada personaje escala con uno solo. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))

### Ataque físico

`ataque_fisico` · Physical Attack · Se aplica a su lado · Le sirve: a quien escala con el ataque físico.

- **Skills:**
  - `PHYSICAL ATTACK ↑` (117 retratos)
  - `Explosion`, con `Physical Attack increases by #% every # sec (up to #%)` (28 retratos) — varía: crece cada unos segundos
- **Leads & Supports y bonos de equipo:**
  - `Physical Attack` (58 retratos, 253 bonos de equipo) — se acumula

### Ataque de energía

`ataque_energia` · Energy Attack · Se aplica a su lado · Le sirve: a quien escala con el ataque de energía.

- **Skills:**
  - `ENERGY ATTACK ↑` (140 retratos)
  - `Explosion`, con `Energy Attack increases by #% every # sec (up to #%)` (30 retratos) — varía: crece cada unos segundos
  - `STAT ↑ PROPORTIONAL TO TOTAL DMG`, con `#% Increase of Energy Attack each #% of pure damage accumulated` (2 retratos) — varía: crece con el daño puro acumulado
- **Leads & Supports y bonos de equipo:**
  - `Energy Attack` (81 retratos, 181 bonos de equipo) — se acumula

### Todos los ataques básicos

`ataques_todos` · All Basic Attacks · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Le rinde a cualquiera igual que su propio ataque. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** Le rinde a cualquiera igual que su propio ataque. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **Skills:**
  - `FRENZY` (506 retratos)
  - `ALL BASIC ATTACKS INCREASE` (424 retratos)
  - `STAT ↑ PROPORTIONAL TO TOTAL DMG`, con `#% Increase of All Basic Attacks each #% of pure damage accumulated` (335 retratos) — varía: crece con el daño puro acumulado
  - `Increases all Basic Attacks` (274 retratos)
  - `Increases all basic stats` (225 retratos)
  - `Increases all Basic Attacks and Defenses` (212 retratos)
  - `INCREASES ALL BASIC ATTACKS PER HP LOST` (77 retratos) — varía: crece con el daño recibido
  - `ENLARGE`, con `Increases character size by #%, all Basic Attacks by #%^, all Basic Defenses by #%.` (35 retratos)
  - `ATK PER SUPER HIT SHIELD INCREASE` (12 retratos) — varía: según su escudo
  - `Misdirection` (9 retratos) — varía: crece cada vez que recibe un golpe
  - `Camouflage` (8 retratos)
  - `STAT ↑ PROPORTIONAL TO TOTAL DMG`, con `#% Increase of All Basic Attacks, Critical Rate each #% of pure damage accumulated` (8 retratos) — varía: crece con el daño puro acumulado
  - `Absorb` (6 retratos) — varía: el ataque crece con cada absorción
  - `Increases all Attacks, Defense and Speed relative to HP` (6 retratos) — varía: según sus PG
  - `MINIATURIZE`, con `Decreases character size by #%, increases all Basic Attacks by #%^, all Basic Defenses by #%.` (6 retratos) — Nota: Achica al personaje (y le sube ataques y defensas) o al rival (y le baja los suyos): lo distingue el texto. Que el segundo vaya al rival lo dicen el texto y la activación «When attacking an enemy with MINIATURIZE effect applied».
  - `Attack per Recharge Shield (Consumption) Increase` (5 retratos) — varía: crece con el escudo que gasta
  - `ENLARGE`, con `Increases character size by #% and all Speeds, all Basic Attacks by #%.` (4 retratos)
  - `Increases Accumulative ATK` (4 retratos) — varía: se acumula
  - `Increases all Basic Attacks per summoned character` (2 retratos) — varía: por cada invocación viva
  - `Condensed Power` (1 retrato) — varía: se acumula
  - `Demonization (Darkchylde)` (1 retrato)
  - `STAT ↑ PROPORTIONAL TO TOTAL DMG`, con `#% Increase of All Basic Attacks, Critical Damage each #% of pure damage accumulated` (1 retrato) — varía: crece con el daño puro acumulado
  - `STAT ↑ PROPORTIONAL TO TOTAL DMG`, con `#% Increase of All Basic Attacks, Critical Rate, Critical Damage each #% of pure damage accumulated` (1 retrato) — varía: crece con el daño puro acumulado
- **Leads & Supports y bonos de equipo:**
  - `All Basic Attacks` (186 retratos, 556 bonos de equipo) — se acumula
  - `All Basic Attacks (Stackable)` (5 retratos) — se acumula; varía: se acumula

## Daño

Sube el daño que hace, aparte del ataque.

- **PvE:** Sube el daño. Un potenciador de daño multiplica al de elemento en vez de sumarse (el ejemplo de la guía). [Probable] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** Sube el daño. [Probable]

### Daño básico

`dano_basico` · Basic damage · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Sube el daño. Es el efecto del proc de los obeliscos («Increases basic damage by x% for 1 attack(s)»), que según la guía sube mucho el daño. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** Sube el daño. Es el efecto del proc de los obeliscos («Increases basic damage by x% for 1 attack(s)»), que según la guía sube mucho el daño. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **Skills:**
  - `SKILL DAMAGE ↑` (480 retratos) — dura unos ataques
  - `Basic Damage Increase (Influence)` (53 retratos) — varía: baja con el tiempo
  - `Evasion Reload` (26 retratos)
  - `Increases a stack of basic damage` (21 retratos) — varía: se acumula
  - `ENLARGE`, con `Increases character size #%, Basic Damage #%^, all Basic Defenses by #%` (3 retratos)
  - `Increases skill damage relative to HP` (3 retratos) — varía: crece con los PG que gana
  - `Damage Increase with Fewer Enemies` (2 retratos) — con pocos enemigos cerca
  - `Body Enhancement` (1 retrato) — varía: el daño crece con cada golpe que ignora

### Daño de skill

`dano_skill` · Skill damage · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Nota:** La guía llama «Skill Damage» a la parte del golpe que sale del ataque y «Additional Damage» al daño fijo extra. Según una guía de mecánicas de un jugador en el foro oficial (2018), «Bonus Damage» es ese daño fijo y las pasivas de Tier-2 suben las dos partes: es lo probable, pero ninguna fuente oficial lo dice.
- **Skills:**
  - `SKILL AND BONUS DAMAGE ↑` (642 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Skill Damage` (6 retratos) — se acumula

### Daño extra (Bonus)

`dano_extra` · Bonus damage · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Nota:** La guía llama «Skill Damage» a la parte del golpe que sale del ataque y «Additional Damage» al daño fijo extra, el único que sube con el nivel de la skill (NamuWiki dice lo mismo del 추가 피해량, «daño adicional»). Una guía de mecánicas de un jugador en el foro oficial (2018) dice que «Bonus Damage» es ese daño fijo: en «Physical Damage: #% of Physical Attack. Additional # Physical Damage.», la primera parte es el daño de skill y la segunda, el «Bonus Damage», y las pasivas de Tier-2 suben las dos. Es lo probable, pero ninguna fuente oficial lo dice. El juego en coreano usa para las dos la misma palabra, 추가 (adicional): la pasiva de Tier-2 de Mephisto — Master of Hell dice «스킬 피해량 40% 상승, 추가 피해량 40% 상승» (los valores de su «Increases Skill damage by #%, increases Bonus Damage by #%.»), y sus skills escriben el daño fijo «추가 화염 피해 672» (capturas del 4 de octubre de 2026). En inglés, «Bonus damage» nombra también el daño continuo de la maldición y de la pérdida.
- **Skills:**
  - `SKILL AND BONUS DAMAGE ↑` (642 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Bonus Damage` (6 retratos) — se acumula

### Daño físico

`dano_fisico` · Physical damage · Se aplica a su lado · Le sirve: a quien hace daño físico.

- **Nota:** Solo lo escribe la wiki, en los bonos de equipo Best Friends y Cosmic Cube Connection; ni Leads & Supports ni el juego (en las capturas) usan ese stat. A quién le sirve: a quien hace daño físico, como los ataques (Ezequiel, 5 de octubre de 2026).
- **Leads & Supports y bonos de equipo:**
  - `Physical Damage` (2 bonos de equipo) — se acumula

### Daño de energía

`dano_energia` · Energy damage · Se aplica a su lado · Le sirve: a quien hace daño de energía.

- **Nota:** Solo lo escribe la wiki, en el bono de equipo Mind Invader; ni Leads & Supports ni el juego (en las capturas) usan ese stat. A quién le sirve: a quien hace daño de energía, como los ataques (Ezequiel, 5 de octubre de 2026).
- **Leads & Supports y bonos de equipo:**
  - `Energy Damage` (1 bono de equipo) — se acumula

### Daño final

`dano_final` · Final damage · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `Valor` (10 retratos) — según los PG máx. del rival frente a los suyos
  - `Increases Final Damage` (6 retratos)

### Daño contra ciertos rivales

`dano_contra` · Damage against some foes · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Sube el daño solo contra esos rivales. [Probable]
- **PvP:** Sube el daño solo contra esos rivales. Contra una facción, es lo que suele aportar el tercero del equipo en Duelo dimensional, el «buffer»: según NamuWiki, un personaje con aumentos o bajas de daño entre facciones en su pasiva o su uniforme, como Colossus. [Comprobado] ([NamuWiki — MARVEL 퓨처파이트/타임라인 배틀 (en coreano)](https://namu.wiki/w/MARVEL%20%ED%93%A8%EC%B2%98%ED%8C%8C%EC%9D%B4%ED%8A%B8/%ED%83%80%EC%9E%84%EB%9D%BC%EC%9D%B8%20%EB%B0%B0%ED%8B%80))
- **Skills:**
  - `Increases basic damage based on character's faction` (143 retratos) — contra una facción (cada skill dice cuál)
  - `Vigor` (33 retratos) — contra rivales con los PG bajos
  - `Increases basic damage when attacking boss types` (26 retratos) — contra jefes
  - `Bravery` (23 retratos) — según los PG máx. del rival frente a los suyos
  - `Natural Enemy` (19 retratos) — contra rivales con un efecto dado; Nota: La fuente publica el efecto como un código; en Leads & Supports el mismo efecto aparece con nombre («Removes All Debuffs»).
  - `Strength` (18 retratos) — contra rivales con los PG altos
  - `Increases basic damage based on character's type` (10 retratos) — contra un tipo (cada skill dice cuál)
  - `Increases basic damage based on character's race` (9 retratos) — contra una raza (cada skill dice cuál)
  - `INCREASES BASIC DAMAGE WHEN ATTACKING CHARACTERS WITH ABILITIES` (7 retratos) — contra quien tiene una habilidad (cada skill dice cuál)
  - `INCREASES BASIC DAMAGE BASED ON CHARACTER'S GENDER` (6 retratos) — contra un género (cada skill dice cuál)
  - `Increases basic damage when attacking characters without abilities.` (3 retratos) — contra quien no tiene una habilidad (cada skill dice cuál)
  - `Demonize` (2 retratos) — contra una facción (cada skill dice cuál)
  - `All Basic Damage Increased Except Specific Species` (1 retrato) — contra todos menos una raza (cada skill dice cuál)
  - `Luck` (1 retrato) — contra todos menos los jefes
- **Leads & Supports y bonos de equipo:**
  - `Basic Damage Dealt to Villains` (91 retratos) — se acumula; contra una facción: Supervillano
  - `Basic Damage Dealt to Heroes` (46 retratos) — se acumula; contra una facción: Superhéroe
  - `Basic Damage Dealt to Boss Types` (45 retratos) — se acumula; contra jefes
  - `Basic Damage Dealt to Males` (6 retratos) — se acumula; contra un género: Masculino
  - `Basic Damage Dealt to Enemies with 25% HP or Higher` (4 retratos) — se acumula; contra rivales con los PG altos
  - `Basic Damage Dealt to Universals` (3 retratos) — se acumula; contra un tipo: Universal
  - `Basic Damage Dealt to Enemies except Mutant Characters` (1 retrato) — se acumula; contra todos menos una raza: Mutante
  - `Basic Damage Dealt to Enemies with "Debuff Removal (Instinct)" Effect` (1 retrato) — se acumula; contra rivales con un efecto dado
  - `Basic Damage Dealt to Enemies with "Removes All Debuffs" Effect` (1 retrato) — se acumula; contra rivales con un efecto dado
  - `Basic Damage Dealt to Females` (1 retrato) — se acumula; contra un género: Femenino

### Probabilidad de crítico

`critico` · Critical rate · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Más golpes críticos. En pelea se reduce según el nivel del rival: la guía dice contar la mitad. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** Más golpes críticos, con la misma reducción por nivel. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **Skills:**
  - `FRENZY` (506 retratos)
  - `CRITICAL RATE ↑` (305 retratos)
  - `STAT ↑ PROPORTIONAL TO TOTAL DMG`, con `#% Increase of All Basic Attacks, Critical Rate each #% of pure damage accumulated` (8 retratos) — varía: crece con el daño puro acumulado
  - `STAT ↑ PROPORTIONAL TO TOTAL DMG`, con `#% Increase of All Basic Attacks, Critical Rate, Critical Damage each #% of pure damage accumulated` (1 retrato) — varía: crece con el daño puro acumulado
- **Leads & Supports y bonos de equipo:**
  - `Critical Rate` (7 retratos, 355 bonos de equipo) — se acumula; tope: Probab. crítico 75%

### Probabilidad de crítico garantizada

`critico_garantizado` · Guaranteed critical rate · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Suma un valor fijo a la probabilidad de crítico, sin la reducción por nivel. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3), MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **PvP:** Suma un valor fijo a la probabilidad de crítico, sin la reducción por nivel. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3), MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **Nota:** El glosario en inglés dice que hace crítico «at a set rate»; según el coreano, le suma un valor fijo a la probabilidad de crítico.
- **Skills:**
  - `GUARANTEED CRITICAL RATE ↑` (214 retratos)
  - `Precision` (16 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Guaranteed Critical Rate` (10 retratos) — cuenta una vez (la de mayor valor); tope: Probab. crítico 75%; Nota: No se suma: con dos fuentes cuenta la de mayor valor; el tope es el de la probabilidad de crítico (Ezequiel, 5 de octubre de 2026). No sufre la reducción por el nivel del rival.

### Daño crítico

`dano_critico` · Critical damage · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Multiplica el golpe crítico. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** Multiplica el golpe crítico. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **Skills:**
  - `CRITICAL DAMAGE ↑` (340 retratos)
  - `DOUBLE CRITICAL` (47 retratos)
  - `Precision` (16 retratos)
  - `STAT ↑ PROPORTIONAL TO TOTAL DMG`, con `#% Increase of All Basic Attacks, Critical Damage each #% of pure damage accumulated` (1 retrato) — varía: crece con el daño puro acumulado
  - `STAT ↑ PROPORTIONAL TO TOTAL DMG`, con `#% Increase of All Basic Attacks, Critical Rate, Critical Damage each #% of pure damage accumulated` (1 retrato) — varía: crece con el daño puro acumulado
- **Leads & Supports y bonos de equipo:**
  - `Critical Damage` (10 retratos, 347 bonos de equipo) — se acumula; tope: Daño crítico 200% (desde 100%)

### Ignorar defensa

`ignorar_defensa` · Ignore defense · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Sube el daño. La guía no sabe bien cómo funciona, pero recomienda llevarla al tope y la pone primera en las prioridades del equipo 4. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** Sube el daño. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **Skills:**
  - `IGNORE DEFENSE` (141 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Ignore Defense` (2 retratos, 217 bonos de equipo) — se acumula; tope: Ignorar defensa 50%

### Daño por impacto en cadena

`golpes_encadenados` · Chain hit damage · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Nota:** Rinde con las skills de impacto en cadena; la fuente no marca cuáles lo son.
- **Skills:**
  - `CHAIN HIT DMG DEALT ↑` (248 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Chain Hit Damage` (5 retratos) — se acumula

### Ignora la reducción de daño del rival (no jefes)

`ignorar_reduccion` · Ignores the foe's damage reduction (not bosses) · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Contra enemigos comunes, no contra jefes. [Probable]
- **PvP:** Contra rivales que se protegen con reducción de daño. [Probable]
- **Skills:**
  - `Excluding bosses, ignores enemy's basic damage decrease` (27 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Ignore Non-Boss Damage Decrease` (5 retratos) — se acumula; Nota: Se suma, también con lo que dan los C.T.P., y vale en PvE y en PvP (en PvP no hay jefes) (Ezequiel, 5 de octubre de 2026).

### Ignora los aumentos y reducciones entre facciones

`ignorar_faccion` · Ignores damage modifiers between factions · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvP:** Anula los aumentos y las bajas de daño entre su facción y la del rival. En Duelo dimensional, eso es lo que suele aportar el «buffer» del equipo (Colossus, según NamuWiki), así que lo neutraliza. [Probable] ([NamuWiki — MARVEL 퓨처파이트/타임라인 배틀 (en coreano)](https://namu.wiki/w/MARVEL%20%ED%93%A8%EC%B2%98%ED%8C%8C%EC%9D%B4%ED%8A%B8/%ED%83%80%EC%9E%84%EB%9D%BC%EC%9D%B8%20%EB%B0%B0%ED%8B%80))
- **Skills:**
  - `Ignores Damage Increase effect between factions` (1 retrato)
- **Leads & Supports y bonos de equipo:**
  - `Ignores Damage Increase/Decrease Effect Between Self and Opposing Faction` (1 retrato) — cuenta una vez (la de mayor valor); Nota: Cuenta una vez: es el caso único de Molecule Man, y no se apila porque lo da un solo personaje (Ezequiel, 5 de octubre de 2026).

### Acumula daño

`acumula_dano` · Damage accumulation · Se aplica a su lado · Le sirve: a él (es parte de su kit).

- **Nota:** Parte de su propio kit: carga una reserva de daño que otro efecto suyo convierte en ataque o en daño.
- **Skills:**
  - `ACCUMULATE PURE DMG DEALT` (347 retratos)
  - `ACCUMULATE PURE DMG` (78 retratos)
  - `Charge Rate Increase` (36 retratos)
  - `Accumulate All True Element Damage Dealt` (9 retratos)
  - `ACCUMULATE TRUE ENERGY DMG` (4 retratos)
  - `ACCUMULATE ENERGY DMG` (2 retratos)

### Efecto de las mermas

`efecto_debuffs` · Debuff effect · Se aplica a su lado · Le sirve: a quien aplica mermas.

- **Nota:** La regla de los liderazgos, soportes y bonos de equipo es de Ezequiel (4 de octubre de 2026).
- **Skills:**
  - `DEBUFF EFFECT ↑` (34 retratos)
- **Leads & Supports y bonos de equipo:**
  - `All Debuffs Effect` (12 retratos) — le sirve: a cualquiera del equipo; se acumula

### Efecto de los potenciadores

`efecto_buffs` · Buff effect · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `BUFF EFFECT INCREASE` (34 retratos)
  - `BUFF EFFECT ↑` (20 retratos)

### Daño de perforación adicional

`dano_perforacion` · Additional Pierce Damage · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Daño extra que ignora del todo la defensa; sale del daño de la skill. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **PvP:** Daño extra que ignora del todo la defensa; sale del daño de la skill. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **Nota:** No es la Perforación (atravesar invencibilidad, escudos o barreras): el glosario del juego no lo ata a ella, y las colecciones de equipo se lo dan a todos sus integrantes. Por eso le sirve a cualquiera.
- **Skills:**
  - `ADDITIONAL PIERCE DAMAGE INCREASE` (38 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Additional Pierce Damage` (1 retrato) — se acumula

## Elemento

Sube el daño de un elemento.

- **PvE:** Solo le sirve a quien tiene ese elemento en sus skills. Los potenciadores del mismo elemento se suman entre sí, así que rinden menos que un potenciador de daño, que multiplica. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** Igual que en PvE. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))

### Daño de fuego

`dano_fuego` · Fire damage · Se aplica a su lado · Le sirve: a quien hace daño de fuego.

- **Skills:**
  - `FLAME DAMAGE ↑` (43 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Fire Damage` (18 retratos) — se acumula
  - `Fire Damage by % Fire Resist` (2 retratos) — se acumula; varía: según su resistencia a fuego

### Daño de frío

`dano_frio` · Cold damage · Se aplica a su lado · Le sirve: a quien hace daño de frío.

- **Skills:**
  - `COLD DAMAGE ↑` (14 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Cold Damage` (1 retrato) — se acumula

### Daño de rayo

`dano_rayo` · Lightning damage · Se aplica a su lado · Le sirve: a quien hace daño de rayo.

- **Skills:**
  - `LIGHTNING DAMAGE ↑` (44 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Lightning Damage` (11 retratos) — se acumula

### Daño de veneno

`dano_veneno` · Poison damage · Se aplica a su lado · Le sirve: a quien hace daño de veneno.

- **Skills:**
  - `POISON DAMAGE ↑` (8 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Poison Damage` (2 retratos) — se acumula

### Daño mental

`dano_mente` · Mind damage · Se aplica a su lado · Le sirve: a quien hace daño mental.

- **Skills:**
  - `MIND DAMAGE ↑` (31 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Mind Damage` (4 retratos) — se acumula

### Daño de todos los elementos

`dano_elementos` · All element damage · Se aplica a su lado · Le sirve: a quien hace daño de algún elemento.

- **Skills:**
  - `ALL ELEMENT DAMAGE INCREASE` (15 retratos)
  - `ALL ELEMENT DAMAGE ↑` (13 retratos)
- **Leads & Supports y bonos de equipo:**
  - `All Element Damage` (9 retratos) — se acumula

### Daño de su elemento

`dano_elemento_propio` · Damage of its element · Se aplica a su lado · Le sirve: a él (es parte de su kit).

- **Nota:** La fuente publica el elemento como un código; es el de sus propias skills.
- **Skills:**
  - `Element Damage ↑ Proportional to Accumulated Element Damage` (9 retratos) — varía: crece con el daño elemental acumulado
  - `ELEMENT CONVERSION` (7 retratos) — varía: según su resistencia a ese elemento

## Atravesar protecciones

Que el golpe entre o atraviese protecciones.

- **PvE:** Sirve contra rivales que esquivan o se protegen. [Probable]
- **PvP:** Sirve contra rivales que esquivan o se protegen. [Probable]

### Ignorar esquiva

`ignorar_evasion` · Ignore dodge · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Si el rival iba a esquivar, el golpe entra igual con esa probabilidad. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** Si el rival iba a esquivar, el golpe entra igual con esa probabilidad. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **Skills:**
  - `IGNORE DODGE` (637 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Ignore Dodge` (94 retratos) — se acumula

### Perforación

`perforar` · Pierce · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Nota:** Atraviesa, con una probabilidad, la invencibilidad, el efecto inmune a todo el daño, los escudos, las barreras o la superarmadura del rival (cada skill dice cuáles).
- **Skills:**
  - `PIERCE` (676 retratos)

### Apunta a quien no se deja apuntar

`apuntado` · Guaranteed targeting · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Nota:** Le pega a los rivales con el efecto «Ignore Targeting».
- **Skills:**
  - `Guaranteed Targeting` (18 retratos)

### Atraviesa una resistencia elemental

`penetrar_resistencia` · Goes through an elemental resist · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `TYPE PENETRATION` (13 retratos)

### Romper guardia (cancela la skill del rival)

`romper_guardia` · Guard Break (cancels the foe's skill) · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Cancela la skill que está usando el rival y abre un contraataque. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **PvP:** Cancela la skill que está usando el rival y abre un contraataque. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **Skills:**
  - `ACTIVATES GUARD BREAK` (6 retratos) — dura unos ataques

## Daño continuo

Daño que sigue unos segundos después del golpe.

- **PvE:** La guía lo llama inútil como daño. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** La guía lo llama inútil como daño. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))

### Quemadura

`continuo_quemadura` · Burn · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **PvE:** Poco daño, pero corta el ataque especial de los jefes de Batalla de alianza (extremo). [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3), [THANO$VIB$ — Alliance Battle (ABX/ABL)](https://thanosvibs.money/abxl))
- **Skills:**
  - `BURN` (420 retratos)

### Sangrado

`continuo_sangrado` · Bleed · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Nota:** Además le saca la Elasticidad al rival.
- **Skills:**
  - `BLEED` (343 retratos)

### Electrochoque

`continuo_electrochoque` · Shock · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **PvE:** Poco daño, pero corta el ataque especial de los jefes de Batalla de alianza (leyenda). [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3), [THANO$VIB$ — Alliance Battle (ABX/ABL)](https://thanosvibs.money/abxl))
- **Skills:**
  - `SHOCK` (167 retratos)

### Veneno

`continuo_veneno` · Poison · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `POISON` (24 retratos)

### Helada

`continuo_helada` · Chill · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `CHILL` (40 retratos)

### Daño mental del hechizo

`continuo_encanto` · Charm mind damage · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Nota:** Además cura a quien lo aplica con parte de ese daño; la recuperación no sube esa curación (guía, parte 3).
- **Skills:**
  - `CHARM` (24 retratos)

### Maldición

`continuo_maldicion` · Curse · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Nota:** Además cura a quien la aplica con parte de ese daño.
- **Skills:**
  - `CURSE` (3 retratos)

### Daño de la pérdida

`continuo_perdida` · Loss damage · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `Loss` (5 retratos)

### Plasmoide de energía

`continuo_plasmoide` · Energy Plasmoid · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `Energy Plasmoid` (4 retratos)

## Control

Inmoviliza o domina al rival.

- **PvE:** Frena a los enemigos. [Probable]
- **PvP:** Frena al rival. [Probable]

### Aturdir

`aturdir` · Stun · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `STUN` (778 retratos)

### Parálisis

`paralizar` · Paralyze · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **PvE:** Frena a los enemigos y corta el ataque especial de los jefes de Batalla de alianza (extremo). [Comprobado] ([THANO$VIB$ — Alliance Battle (ABX/ABL)](https://thanosvibs.money/abxl))
- **Skills:**
  - `Paralysis (Ignores immunity)` (489 retratos) — Nota: La etiqueta dice que ignora la inmunidad. Según NamuWiki, los jefes de la dificultad legendaria de Jefe mundial ignoran incluso los controles que ignoran la inmunidad.
  - `PARALYZE` (85 retratos)

### Silencio

`silenciar` · Silence · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **PvE:** Frena a los enemigos y corta el ataque especial de los jefes de Batalla de alianza (extremo). [Comprobado] ([THANO$VIB$ — Alliance Battle (ABX/ABL)](https://thanosvibs.money/abxl))
- **Skills:**
  - `SILENCE` (358 retratos)

### Trampa

`atrapar` · Snare · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **PvE:** No puede moverse, atacar ni usar skills por un rato. Corta el ataque especial de los jefes de Batalla de alianza (leyenda). [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026), [THANO$VIB$ — Alliance Battle (ABX/ABL)](https://thanosvibs.money/abxl))
- **PvP:** No puede moverse, atacar ni usar skills por un rato. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **Skills:**
  - `SNARE` (319 retratos)

### Congelar

`congelar` · Freeze · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `FREEZE` (61 retratos)

### Telaraña

`telarana` · Web · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `WEB` (38 retratos)
  - `Web (ignores immunity)` (14 retratos) — Nota: La etiqueta dice que ignora la inmunidad. Según NamuWiki, los jefes de la dificultad legendaria de Jefe mundial ignoran incluso los controles que ignoran la inmunidad.

### Miedo

`miedo` · Fear · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **PvE:** Huye de quien se lo aplicó y no puede atacar ni usar skills. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **PvP:** Huye de quien se lo aplicó y no puede atacar ni usar skills. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **Skills:**
  - `FEAR` (114 retratos)

### Control mental

`control_mental` · Mind control · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **PvE:** Pasa a pelear del lado propio y recibe más daño. Sirve contra jefes mundiales y rivales a los que no se les aplican mermas, pero no contra quien elimina todas las mermas. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **PvP:** Pasa a pelear del lado propio y recibe más daño. Sirve contra jefes mundiales y rivales a los que no se les aplican mermas, pero no contra quien elimina todas las mermas. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **Nota:** El glosario en inglés dice «enemies that don't have debuffs» (rivales sin mermas encima); según el coreano, los rivales a los que no se les aplican mermas: los inmunes.
- **Skills:**
  - `Mind Control` (67 retratos)

### Congelación temporal

`detener_tiempo` · Time freezing · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **PvE:** No puede moverse ni atacar por un rato. Atrapa también a los jefes grandes a los que no se les aplican mermas, pero no a quien tiene un efecto que elimina todas las mermas. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **PvP:** No puede moverse ni atacar por un rato. Atrapa también a los jefes grandes a los que no se les aplican mermas, pero no a quien tiene un efecto que elimina todas las mermas. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **Nota:** El glosario en inglés dice que atrapa a «epic monsters that have no debuffs» (monstruos sin mermas encima); según el coreano, a los jefes grandes a los que no se les aplican mermas: los inmunes.
- **Skills:**
  - `TIME FREEZING` (26 retratos)

### Sepultar

`sepultar` · Entomb · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `ENTOMB` (5 retratos)

### Ámbar

`ambar` · Amberize · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `Amberize` (2 retratos)

### Pánico

`panico` · Panic · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **PvE:** Le aplica miedo y recibe más daño. Se puede aplicar a jefes mundiales y a rivales a los que no se les aplican mermas, pero no a quien elimina todas las mermas. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **PvP:** Le aplica miedo y recibe más daño. Se puede aplicar a jefes mundiales y a rivales a los que no se les aplican mermas, pero no a quien elimina todas las mermas. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **Skills:**
  - `Panic` (31 retratos)

### Persuasión

`seducir` · Entice · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **PvE:** No puede moverse ni usar skills y camina despacio hacia quien lo aplicó. Sirve contra jefes mundiales y rivales a los que no se les aplican mermas, pero no contra quien elimina todas las mermas. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **PvP:** No puede moverse ni usar skills y camina despacio hacia quien lo aplicó. Sirve contra jefes mundiales y rivales a los que no se les aplican mermas, pero no contra quien elimina todas las mermas. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **Nota:** El glosario en inglés dice «enemies that don't have debuffs» (rivales sin mermas encima); según el coreano, los rivales a los que no se les aplican mermas: los inmunes.
- **Skills:**
  - `Entice` (9 retratos)

### Burla

`provocar` · Provoke · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Nota:** Obliga a los rivales a atacarlo a él: protege al resto del equipo.
- **Skills:**
  - `Mockery` (4 retratos) — Nota: Obliga a los rivales a atacarlo a él y «quitar todos los debuffs» no lo saca. Según el glosario del juego, al rival le sube el ataque y puede que no se le apliquen algunos potenciadores: si anula un Invencible, no se le aplica mientras dure.
  - `PROVOKE` (4 retratos)

### Hechizo

`encantar` · Charm · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **PvE:** No se mueve ni usa skills, ni siquiera los ataques que se activan solos. Alcanza también a los jefes grandes a los que no se les aplican mermas, pero no a quien tiene un efecto que elimina todas las mermas. [Probable] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **PvP:** No se mueve ni usa skills, ni siquiera los ataques que se activan solos. [Probable] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **Nota:** El glosario del juego define el hechizo como un control; thanosvibs publica solo su daño mental continuo («Charm: Deals #% Mind Damage…»). Que sean el mismo efecto es probable: tienen el mismo nombre. Sobre los jefes, el inglés dice «epic monsters that have no debuffs» (monstruos sin mermas encima); según el coreano, los jefes grandes a los que no se les aplican mermas: los inmunes.
- **Skills:**
  - `CHARM` (24 retratos)

### Pérdida

`perdida` · Loss · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **PvE:** No se mueve ni usa skills por un rato, pierde sus potenciadores y recibe más daño. No se le aplica a quien tiene un efecto que elimina todas las mermas. [Probable] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **PvP:** No se mueve ni usa skills por un rato, pierde sus potenciadores y recibe más daño. [Probable] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **Nota:** El glosario del juego dice que la pérdida frena al rival; thanosvibs publica su daño continuo y que le quita los potenciadores («Loss: Deals #% Bonus damage every # sec, removes Active Buffs»). Que sean el mismo efecto es probable: tienen el mismo nombre.
- **Skills:**
  - `Loss` (5 retratos)

## Debilitar

Le baja algo al rival o le quita potenciadores.

- **PvE:** Contra ese rival, el equipo pega más o recibe menos. [Probable]
- **PvP:** Contra ese rival, el equipo pega más o recibe menos. [Probable]

### Fractura

`fracturar` · Fracture · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **PvE:** Le baja todos los ataques básicos al rival (se acumula). Cada curación del rival le saca una carga y lo cura menos; «quitar todos los debuffs» no la saca. Además corta el ataque especial de los jefes de Batalla de alianza (leyenda). [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026), [THANO$VIB$ — Alliance Battle (ABX/ABL)](https://thanosvibs.money/abxl))
- **PvP:** Le baja todos los ataques básicos al rival (se acumula). Cada curación del rival le saca una carga y lo cura menos; «quitar todos los debuffs» no la saca. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **Skills:**
  - `Fracture` (226 retratos)

### Baja las defensas del rival

`defensas_rival` · Lowers the foe's defenses · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `Decreases all Basic Defenses (Can stack, ignores immunity)` (557 retratos)
  - `Incapacitation` (314 retratos) — Nota: La skill dice que le quita los potenciadores; el glosario del juego agrega que después le baja todas las defensas (se acumula) y que no sirve contra quien elimina todas las mermas.
  - `ALL BASIC DEFENSES DECREASE` (59 retratos)
  - `DECREASES ALL BASIC DEFENSES (CAN STACK)` (58 retratos)
  - `MINIATURIZE`, con `Decreases character size by #%, all Basic Attacks by #%^, all Basic Defenses by #%.` (18 retratos) — Nota: Achica al personaje (y le sube ataques y defensas) o al rival (y le baja los suyos): lo distingue el texto. Que el segundo vaya al rival lo dicen el texto y la activación «When attacking an enemy with MINIATURIZE effect applied».
  - `PHYSICAL DEFENSE ↓` (17 retratos)
  - `All Basic Defenses Decrease` (13 retratos)
  - `VULNERABILITY` (4 retratos)
  - `ENERGY DEFENSE ↓` (3 retratos)

### Baja los ataques del rival

`ataques_rival` · Lowers the foe's attacks · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **PvE:** Ese rival pega menos. [Probable]
- **PvP:** Ese rival pega menos. [Probable]
- **Skills:**
  - `ALL BASIC ATTACKS DECREASE` (26 retratos)
  - `MINIATURIZE`, con `Decreases character size by #%, all Basic Attacks by #%^, all Basic Defenses by #%.` (18 retratos) — Nota: Achica al personaje (y le sube ataques y defensas) o al rival (y le baja los suyos): lo distingue el texto. Que el segundo vaya al rival lo dicen el texto y la activación «When attacking an enemy with MINIATURIZE effect applied».
  - `DECREASES ALL BASIC ATTACKS (CAN STACK)` (11 retratos)
  - `VULNERABILITY` (4 retratos)

### Baja la velocidad del rival

`velocidad_rival` · Lowers the foe's speed · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `ALL SPEED ↓` (116 retratos)
  - `MOVEMENT SPEED ↓` (19 retratos)
  - `VULNERABILITY` (4 retratos)
  - `ALL SPEED ↓ (can stack)` (2 retratos)

### El rival recibe más daño

`vulnerable_rival` · The foe takes more damage · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **PvE:** Contra ese rival, el equipo pega más. [Probable]
- **PvP:** Contra ese rival, el equipo pega más. [Probable]
- **Skills:**
  - `Mind Control` (67 retratos)
  - `Panic` (31 retratos)

### Baja la resistencia a fuego del rival

`resistencia_rival_fuego` · Lowers the foe's fire resist · Se aplica al rival · Le sirve: a quien hace daño de fuego.

- **Skills:**
  - `Flame Resist Decrease (Can stack, ignores immunity)` (31 retratos)
  - `FLAME RESIST ↓` (9 retratos)

### Baja la resistencia al frío del rival

`resistencia_rival_frio` · Lowers the foe's cold resist · Se aplica al rival · Le sirve: a quien hace daño de frío.

- **Skills:**
  - `Cold Resist Decrease (Can stack, ignores immunity)` (9 retratos)

### Baja la resistencia al rayo del rival

`resistencia_rival_rayo` · Lowers the foe's lightning resist · Se aplica al rival · Le sirve: a quien hace daño de rayo.

- **Skills:**
  - `Lightning Resist Decrease (Can stack, ignores immunity)` (24 retratos)
  - `LIGHTNING RESIST ↓` (16 retratos)

### Baja la resistencia a veneno del rival

`resistencia_rival_veneno` · Lowers the foe's poison resist · Se aplica al rival · Le sirve: a quien hace daño de veneno.

- **Skills:**
  - `Poison Resist Decrease (Can stack, ignores immunity)` (1 retrato)

### Baja la resistencia a mental del rival

`resistencia_rival_mente` · Lowers the foe's mind resist · Se aplica al rival · Le sirve: a quien hace daño mental.

- **Skills:**
  - `Mind Resist Decrease (Can stack, ignores immunity)` (35 retratos)
  - `MIND RESIST ↓` (15 retratos)
  - `MIND BLAST` (9 retratos)

### Baja todas las resistencias del rival

`resistencias_rival` · Lowers all the foe's resists · Se aplica al rival · Le sirve: a quien hace daño de algún elemento.

- **Skills:**
  - `ALL RESISTANCE ↓` (18 retratos)
  - `All Resist Decrease (Can stack, ignores immunity)` (2 retratos)

### Le quita los potenciadores al rival

`quitar_buffs` · Strips the foe's buffs · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `Incapacitation` (314 retratos) — Nota: La skill dice que le quita los potenciadores; el glosario del juego agrega que después le baja todas las defensas (se acumula) y que no sirve contra quien elimina todas las mermas.
  - `CANCEL` (106 retratos)
  - `REMOVE` (21 retratos) — Nota: La fuente publica qué quita como un código; la wiki (Spider-Man, «Hero's Responsibility») dice que le quita los potenciadores activos al rival.
  - `Loss` (5 retratos)
  - `Selective Removal` (1 retrato) — Nota: Le quita al rival un efecto que la fuente publica como código.

### Baja el efecto de los potenciadores del rival

`buffs_rival` · Lowers the effect of the foe's buffs · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `BUFF EFFECT ↓` (9 retratos)

### Baja el efecto de las mermas del rival

`debuffs_rival` · Lowers the effect of the foe's debuffs · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Nota:** La fuente publica el efecto afectado como un código.
- **Skills:**
  - `DEBUFF EFFECT ↓` (6 retratos)

### Quita las zonas del rival

`quitar_zonas` · Removes the foe's zones · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `AREA DISABLED` (16 retratos)

### Alarga la recarga del rival

`recarga_rival` · Lengthens the foe's cooldown · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `SKILL COOLDOWN ↑` (1 retrato)

### Ceguera

`cegar` · Blind · Se aplica al rival · Le sirve: a cualquiera del equipo.

- **Nota:** El rival falla golpes con esa probabilidad.
- **Skills:**
  - `BLIND` (89 retratos)
  - `Darkness` (5 retratos)

## Defensa

Sube las defensas.

- **PvE:** La guía la da por casi inútil. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** Tampoco es lo que pesa en PvP: la guía pone al frente la reducción de daño, los PG y la esquiva. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 4](https://thanosvibs.money/beginners/4))

### Todas las defensas

`defensas_todas` · All defenses · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `FRENZY` (506 retratos)
  - `SUPER ARMOR` (337 retratos)
  - `Increases all basic stats` (225 retratos)
  - `Increases all Basic Attacks and Defenses` (212 retratos)
  - `ALL BASIC DEFENSES INCREASE` (91 retratos)
  - `ENLARGE`, con `Increases character size by #%, all Basic Attacks by #%^, all Basic Defenses by #%.` (35 retratos)
  - `Increases all Attacks, Defense and Speed relative to HP` (6 retratos) — varía: según sus PG
  - `MINIATURIZE`, con `Decreases character size by #%, increases all Basic Attacks by #%^, all Basic Defenses by #%.` (6 retratos) — Nota: Achica al personaje (y le sube ataques y defensas) o al rival (y le baja los suyos): lo distingue el texto. Que el segundo vaya al rival lo dicen el texto y la activación «When attacking an enemy with MINIATURIZE effect applied».
  - `ENLARGE`, con `Increases character size #%, Basic Damage #%^, all Basic Defenses by #%` (3 retratos)
  - `Condensed Power` (1 retrato) — varía: se acumula
- **Leads & Supports y bonos de equipo:**
  - `All Basic Defenses` (50 retratos, 280 bonos de equipo) — se acumula
  - `Super Armor, All Basic Defenses` (9 retratos) — se acumula; Nota: La superarmadura es una habilidad y no se acumula; las defensas se suman, sin límite (Ezequiel, 5 de octubre de 2026). El número es el de las defensas, así que el stat se suma.

### Defensa física

`defensa_fisica` · Physical defense · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `PHYSICAL DEFENSE ↑` (37 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Physical Defense` (106 bonos de equipo) — se acumula

### Defensa de energía

`defensa_energia` · Energy defense · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `ENERGY DEFENSE ↑` (15 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Energy Defense` (5 retratos, 66 bonos de equipo) — se acumula

### «Critical Defense» (como lo escribe la wiki)

`defensa_critico` · "Critical Defense" (as the wiki writes it) · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Nota:** Solo lo escribe la wiki, en el bono de equipo Fight for Wakanda; ni Leads & Supports ni el juego (en las capturas) usan ese stat. No se sabe qué sube exactamente. A quién le sirve: a cualquiera (Ezequiel, 5 de octubre de 2026).
- **Leads & Supports y bonos de equipo:**
  - `Critical Defense` (1 bono de equipo) — se acumula

### Superarmadura

`superarmadura` · Super armor · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Los golpes no lo interrumpen ni le rompen la guardia, pero recibe el daño. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **PvP:** Los golpes no lo interrumpen ni le rompen la guardia, pero recibe el daño. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **Skills:**
  - `SUPER ARMOR` (337 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Super Armor, All Basic Defenses` (9 retratos) — se acumula; Nota: La superarmadura es una habilidad y no se acumula; las defensas se suman, sin límite (Ezequiel, 5 de octubre de 2026). El número es el de las defensas, así que el stat se suma.

## PG

PG, curación, escudos y revivir.

- **PvE:** Lo mantiene vivo. [Probable]
- **PvP:** La guía pone los PG entre lo que pesa en PvP. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 4](https://thanosvibs.money/beginners/4))

### PG

`vida_max` · HP · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Lo mantiene vivo; sube el daño solo de los pocos que escalan con los PG. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** Importante en PvP. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3), [THANO$VIB$ Beginner's Guide, parte 4](https://thanosvibs.money/beginners/4))
- **Skills:**
  - `MAX HP ↑` (172 retratos)
  - `Demonization (Darkchylde)` (1 retrato)
- **Leads & Supports y bonos de equipo:**
  - `HP` (63 retratos, 342 bonos de equipo) — se acumula

### Curación

`curacion` · Healing · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `HP RECOVERY` (569 retratos)
  - `Misdirection` (9 retratos) — varía: crece cada vez que recibe un golpe
  - `Accumulate Damage HP Recovery` (7 retratos)
  - `FORTITUDE` (6 retratos)
  - `Recovers HP per summoned character.` (2 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Heal` (19 retratos) — se acumula; Nota: Se suma: es una curación de una vez, otra cosa que el índice de recuperación, y no tiene tope (Ezequiel, 5 de octubre de 2026).
  - `Immortality + Heal` (1 retrato) — cuenta una vez (la de mayor valor); Nota: La inmortalidad no se acumula (Ezequiel, 5 de octubre de 2026), y la curación viene con ella. Solo lo da el artefacto de Franklin Richards (Villains Are Bad).

### Recuperación

`recuperacion` · Recovery rate · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Multiplica sus curaciones. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** Multiplica sus curaciones. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **Skills:**
  - `RECOVERY RATE ↑` (24 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Recovery Rate` (9 retratos, 106 bonos de equipo) — se acumula; tope: Índice de recuperación 250% (desde 100%)

### Robo de PG

`robo_vida` · HP steal · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `HP Steal` (13 retratos)
  - `HP STEAL` (7 retratos)

### Escudo

`escudo` · Shield · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Frena una cantidad fija de daño (las skills la dan como un porcentaje de los PG máx.), pero no frena el movimiento de los golpes, la rotura de guardia ni las mermas. Hay escudos contra todo daño, solo contra el físico o solo contra el de energía. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026), [THANO$VIB$ — Characters (skills de cada personaje)](https://thanosvibs.money/characters))
- **PvP:** Frena una cantidad fija de daño (las skills la dan como un porcentaje de los PG máx.), pero no frena el movimiento de los golpes, la rotura de guardia ni las mermas. Hay escudos contra todo daño, solo contra el físico o solo contra el de energía. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026), [THANO$VIB$ — Characters (skills de cada personaje)](https://thanosvibs.money/characters))
- **Skills:**
  - `Recharge Shield` (14 retratos) — Nota: Se recarga solo. Un escudo del mismo tipo se absorbe y lo hace más fuerte; uno de otro tipo se suma aparte (glosario del juego).
  - `SHIELD` (14 retratos)
  - `ENERGY SHIELD` (12 retratos)
  - `SUPER HIT SHIELD` (12 retratos) — Nota: Se recarga cada vez que su ataque le pega a un rival; no se puede quitar con «quitar buffs» y la perforación no lo afecta (glosario del juego).
  - `PHYSICAL SHIELD` (4 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Max HP Shield` (2 retratos) — cuenta una vez (la de mayor valor)
  - `Energy Shield` (0 retratos) — cuenta una vez (la de mayor valor)
  - `Physical Shield` (0 retratos) — cuenta una vez (la de mayor valor)

### Barrera

`barrera` · Barrier · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** No recibe daño por un tiempo y una cantidad de golpes (las skills dicen cuántos: «Barrier # time(s)»), pero no frena la rotura de guardia ni las mermas. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026), [THANO$VIB$ — Characters (skills de cada personaje)](https://thanosvibs.money/characters))
- **PvP:** No recibe daño por un tiempo y una cantidad de golpes (las skills dicen cuántos: «Barrier # time(s)»), pero no frena la rotura de guardia ni las mermas. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026), [THANO$VIB$ — Characters (skills de cada personaje)](https://thanosvibs.money/characters))
- **Nota:** El glosario en inglés dice solo «for a set amount of time»; según el coreano, dura un tiempo y una cantidad de golpes, como la cuentan las skills.
- **Skills:**
  - `BARRIER` (256 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Barrier` (2 retratos) — cuenta una vez (la de mayor valor)

### Revivir

`revivir` · Revive · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvP:** Muy importante en PvP (la guía lo dice del de Sersi). [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **Skills:**
  - `REVIVE` (41 retratos)
  - `Appearance` (4 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Revive with % HP` (2 retratos) — cuenta una vez (la de mayor valor)

### No muere por un tiempo

`inmortalidad` · Cannot die for a while · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `FORTITUDE` (6 retratos)
  - `Death Throes` (3 retratos) — Nota: Al terminar, muere. La rotura de guardia lo afecta igual y el efecto no se puede quitar (glosario del juego).
- **Leads & Supports y bonos de equipo:**
  - `Immortality + Death` (1 retrato) — cuenta una vez (la de mayor valor)
  - `Immortality + Heal` (1 retrato) — cuenta una vez (la de mayor valor); Nota: La inmortalidad no se acumula (Ezequiel, 5 de octubre de 2026), y la curación viene con ella. Solo lo da el artefacto de Franklin Richards (Villains Are Bad).

## Reducción de daño

Recibe menos daño o lo evita.

- **PvE:** Lo mantiene vivo. [Probable]
- **PvP:** Clave: la guía pone la reducción de daño y la esquiva al frente del PvP. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 4](https://thanosvibs.money/beginners/4))

### Invencible

`invencible` · Invincible · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Los golpes no lo interrumpen ni lo mueven, y no lo afectan la rotura de guardia, el daño ni las mermas. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **PvP:** Los golpes no lo interrumpen ni lo mueven, y no lo afectan la rotura de guardia, el daño ni las mermas. Valiosa en PvP: la guía la sugiere en vez del proc de daño en el equipo de PvP. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026), [THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **Nota:** El glosario en inglés dice que es inmune a los «basic attacks»; según el coreano, a la reacción al recibir un golpe (피격 모션). No tiene que ver con el stat de ataque básico.
- **Skills:**
  - `INVINCIBLE` (833 retratos)
  - `Body Enhancement` (1 retrato) — varía: el daño crece con cada golpe que ignora

### Inmune a todo daño (probabilidad)

`inmune_todo` · All damage immunity (chance) · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Mientras dura no recibe daño ni mermas, pero los golpes lo mueven igual y la rotura de guardia lo afecta. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **PvP:** Mientras dura no recibe daño ni mermas, pero los golpes lo mueven igual y la rotura de guardia lo afecta. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **Skills:**
  - `ALL DAMAGE IMMUNE` (569 retratos)
  - `Parry` (2 retratos)
- **Leads & Supports y bonos de equipo:**
  - `All Damage Immunity` (0 retratos) — cuenta una vez (la de mayor valor)

### Menos daño recibido

`dano_recibido` · Less damage taken · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `Decreases all basic damage` (392 retratos)
  - `Body Enhancement` (1 retrato) — varía: el daño crece con cada golpe que ignora
- **Leads & Supports y bonos de equipo:**
  - `Basic Damage Received` (15 retratos) — se acumula

### Menos daño recibido de ciertos rivales

`dano_recibido_de` · Less damage taken from some foes · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Solo contra esos rivales. [Probable]
- **PvP:** Solo contra esos rivales. Contra una facción, es lo que suele aportar el tercero del equipo en Duelo dimensional, el «buffer»: según NamuWiki, un personaje con aumentos o bajas de daño entre facciones en su pasiva o su uniforme, como Colossus. [Comprobado] ([NamuWiki — MARVEL 퓨처파이트/타임라인 배틀 (en coreano)](https://namu.wiki/w/MARVEL%20%ED%93%A8%EC%B2%98%ED%8C%8C%EC%9D%B4%ED%8A%B8/%ED%83%80%EC%9E%84%EB%9D%BC%EC%9D%B8%20%EB%B0%B0%ED%8B%80))
- **Skills:**
  - `Decreases basic damage based on character's faction` (59 retratos) — contra una facción (cada skill dice cuál)
  - `Bravery` (23 retratos) — según los PG máx. del rival frente a los suyos
  - `Valor` (10 retratos) — según los PG máx. del rival frente a los suyos
  - `Decreases basic damage based on character's type` (6 retratos) — contra un tipo (cada skill dice cuál)
  - `Decreases basic damage based on character's race` (3 retratos) — contra una raza (cada skill dice cuál)
  - `DECREASES BASIC DAMAGE WHEN ATTACKED BY CHARACTERS WITH ABILITIES` (2 retratos) — contra quien tiene una habilidad (cada skill dice cuál)
  - `Luck` (1 retrato) — contra todos menos los jefes
- **Leads & Supports y bonos de equipo:**
  - `Basic Damage Received from Villains` (36 retratos) — se acumula; contra una facción: Supervillano; Nota: Leads & Supports publica esta reducción a veces con signo positivo; la skill dice siempre que reduce.
  - `Basic Damage Received from Heroes` (8 retratos) — se acumula; contra una facción: Superhéroe
  - `Basic Damage Received from Universals` (3 retratos) — se acumula; contra un tipo: Universal

### Menos daño físico recibido

`dano_fisico_recibido` · Less physical damage taken · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `PHYSICAL DAMAGE ↓` (20 retratos)
  - `Elasticity` (5 retratos) — Nota: Se suma a la reducción de daño físico; no la sacan la cancelación ni la incapacitación, pero sí el sangrado (glosario del juego).

### Menos daño de energía recibido

`dano_energia_recibido` · Less energy damage taken · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `ENERGY DAMAGE ↓` (19 retratos)

### Inmune al daño físico (probabilidad)

`inmune_fisico` · Physical damage immunity (chance) · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Mientras dura no recibe daño físico ni las mermas de ese daño, pero los golpes lo mueven igual y la rotura de guardia lo afecta. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **PvP:** Mientras dura no recibe daño físico ni las mermas de ese daño, pero los golpes lo mueven igual y la rotura de guardia lo afecta. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **Skills:**
  - `PHYSICAL IMMUNITY` (27 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Physical Immunity Chance` (1 retrato) — cuenta una vez (la de mayor valor)

### Inmune al daño de energía (probabilidad)

`inmune_energia` · Energy damage immunity (chance) · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Mientras dura no recibe daño de energía ni las mermas de ese daño, pero los golpes lo mueven igual y la rotura de guardia lo afecta. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **PvP:** Mientras dura no recibe daño de energía ni las mermas de ese daño, pero los golpes lo mueven igual y la rotura de guardia lo afecta. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **Skills:**
  - `Absorb` (6 retratos) — varía: el ataque crece con cada absorción
  - `ENERGY IMMUNITY` (3 retratos)

### Inmune a un elemento (probabilidad)

`inmune_elemento` · Element immunity (chance) · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `FLAME IMMUNITY` (28 retratos)
  - `MIND IMMUNITY` (16 retratos)
  - `COLD IMMUNITY` (9 retratos)
  - `LIGHTNING IMMUNITY` (5 retratos)
  - `POISON IMMUNITY` (4 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Lightning Immunity Chance` (2 retratos) — cuenta una vez (la de mayor valor)
  - `Fire Immunity Chance` (1 retrato) — cuenta una vez (la de mayor valor)
  - `Mind Immunity Chance` (1 retrato) — cuenta una vez (la de mayor valor)
  - `Cold Immunity Chance` (0 retratos) — cuenta una vez (la de mayor valor)

### Ignora el daño que pase de un % de sus PG

`tope_golpe` · Ignores damage above a % of its HP · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Lo protege de los golpes muy grandes. [Probable]
- **PvP:** Lo protege de los golpes muy grandes. [Probable]
- **Skills:**
  - `Stubbornness` (32 retratos)

### Inmune al elemento del mayor daño recibido (probabilidad)

`inmune_mayor_dano` · Immune to the element of the greatest damage taken (chance) · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Nota:** Es el elemento, no el golpe: hasta septiembre de 2020 la pasiva de Sentinel decía «immune to the greatest element damage received», y Netmarble le sacó «element» al texto aclarando que el efecto siguió igual (notas del 15 de septiembre de 2020 en el foro oficial).
- **Skills:**
  - `Adaptation` (3 retratos)

### Menos daño por impacto en cadena

`encadenados_recibidos` · Less chain hit damage taken · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `CHAIN HIT DMG RECEIVED ↓` (25 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Chain Hit Damage Received` (11 retratos) — se acumula

### Menos daño de perforación recibido

`perforacion_recibida` · Less pierce damage taken · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvP:** Bueno en PvP (la guía lo dice de los artefactos con este efecto). [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **Skills:**
  - `Additional Pierce Damage Decrease` (6 retratos)

### Menos daño reflejado recibido

`reflejo_recibido` · Less reflected damage taken · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Nota:** Le sirve a quien le pega a rivales que reflejan.
- **Skills:**
  - `Counter Reflect`, con `Decreases damage received from reflected effects by #%.Effect: Reflect All Attacks` (18 retratos) — Nota: El texto dice de qué reflejo protege; en un caso la fuente lo publica como código.
  - `Counter Reflect`, con `Decreases damage received from reflected effects by #%.Effect: #` (7 retratos) — Nota: El texto dice de qué reflejo protege; en un caso la fuente lo publica como código.
- **Leads & Supports y bonos de equipo:**
  - `All Reflect Damage Received` (5 retratos) — se acumula

### Menos daño reflejado de un golpe físico

`reflejo_fisico_recibido` · Less reflected physical damage taken · Se aplica a su lado · Le sirve: a quien hace daño físico.

- **Skills:**
  - `Counter Reflect`, con `Decreases damage received from reflected effects by #%.Effect: Physical Reflect` (12 retratos) — Nota: El texto dice de qué reflejo protege; en un caso la fuente lo publica como código.
- **Leads & Supports y bonos de equipo:**
  - `Physical Reflect Damage Received` (9 retratos) — se acumula; Nota: Leads & Supports publica esta reducción a veces con signo positivo; la skill dice siempre que reduce.

### Esquiva

`evasion` · Dodge · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Esquiva golpes; se reduce según el nivel del rival. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** Pesa en PvP; se reduce según el nivel del rival. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3), [THANO$VIB$ Beginner's Guide, parte 4](https://thanosvibs.money/beginners/4))
- **Skills:**
  - `DODGE ↑` (155 retratos)
  - `INVISIBILITY` (36 retratos)
  - `Camouflage` (8 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Dodge` (6 retratos, 294 bonos de equipo) — se acumula; tope: Esquiva 75%

### «Max Dodge» (como lo escribe la wiki)

`evasion_maxima_wiki` · "Max Dodge" (as the wiki writes it) · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Nota:** Solo lo escribe la wiki, en el bono de equipo Puppet Show; ni Leads & Supports ni el juego (en las capturas) usan ese stat. No se sabe qué sube exactamente. A quién le sirve: a cualquiera (Ezequiel, 5 de octubre de 2026).
- **Leads & Supports y bonos de equipo:**
  - `Max Dodge` (1 bono de equipo) — se acumula; tope: Esquiva 75%; Nota: Se suma, con el tope de la esquiva (Ezequiel, 5 de octubre de 2026). No se sabe qué sube exactamente (ver el efecto).

### Probabilidad de esquiva garantizada

`evasion_garantizada` · Guaranteed dodge · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Suma un valor fijo a la esquiva, sin la reducción por nivel. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3), MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **PvP:** Suma un valor fijo a la esquiva, sin la reducción por nivel. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3), [THANO$VIB$ Beginner's Guide, parte 4](https://thanosvibs.money/beginners/4), MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **Nota:** El glosario en inglés dice que esquiva «at a set rate»; según el coreano, le suma un valor fijo a la esquiva.
- **Skills:**
  - `GUARANTEED DODGE RATE ↑` (274 retratos)

### Invisibilidad

`invisibilidad` · Invisibility · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `INVISIBILITY` (36 retratos)
  - `Camouflage` (8 retratos)

### Esquiva una cantidad de golpes

`esquivar_golpes` · Dodges a number of hits · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Nota:** Según la skill, incluso los que ignoran la esquiva.
- **Skills:**
  - `Evasion Reload` (26 retratos)
  - `Dodges certain attacks.` (2 retratos)

### Resistencias elementales

`resistencias` · Elemental resists · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Poco importante. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** Poco importante. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **Nota:** La regla de los liderazgos, soportes y bonos de equipo es de Ezequiel. La mejora de daño según la resistencia la dan diez artefactos y la Striker de Ghost Rider y de Hades.
- **Skills:**
  - `MIND RESIST ↑` (32 retratos)
  - `ALL RESISTANCE ↑` (26 retratos)
  - `FLAME RESIST ↑` (18 retratos)
  - `LIGHTNING RESIST ↑` (15 retratos)
  - `COLD RESIST ↑` (3 retratos)
  - `POISON RESIST ↑` (1 retrato)
- **Leads & Supports y bonos de equipo:**
  - `Mind Resist` (5 retratos, 1 bono de equipo) — le sirve: a quien tiene una mejora de daño según su resistencia a mental; se acumula; tope: Resistencia elemental 200%
  - `All Resistances` (5 retratos) — le sirve: a quien tiene una mejora de daño según alguna resistencia (de su artefacto o de su Striker); se acumula; tope: Resistencia elemental 200%
  - `Fire Resist` (2 retratos, 7 bonos de equipo) — le sirve: a quien tiene una mejora de daño según su resistencia a fuego; se acumula; tope: Resistencia elemental 200%
  - `Cold Resist` (1 bono de equipo) — le sirve: a quien tiene una mejora de daño según su resistencia al frío; se acumula; tope: Resistencia elemental 200%
  - `Lightning Resist` (1 bono de equipo) — le sirve: a quien tiene una mejora de daño según su resistencia al rayo; se acumula; tope: Resistencia elemental 200%
  - `Poison Resist` (0 retratos) — le sirve: a quien tiene una mejora de daño según su resistencia a veneno; se acumula; tope: Resistencia elemental 200%

## Contra mermas

Le saca las mermas o lo hace inmune a ellas.

- **PvE:** Sirve donde el rival aplica mermas. [Probable]
- **PvP:** Clave: la guía dice que la inmunidad a mermas es crucial en PvP. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 4](https://thanosvibs.money/beginners/4))

### Le saca todas las mermas

`quita_debuffs` · Removes all debuffs · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvP:** Muy útil en Duelo dimensional (la guía lo dice del soporte de Wasp). Cuando dura un tiempo, protege mientras dura: NamuWiki dice que el liderazgo de Malekith le da a todo el equipo 20 s de inmunidad a los estados alterados, y la guía de thanosvibs llama «Debuff Immunity» a la pasiva de Tier-2 de Wasp, que la API publica como «Removes all Debuffs» por 20 s. En los liderazgos y soportes casi siempre dura 12 s desde que recibe una merma: que esos protejan igual es lo probable, pero ninguna fuente lo dice. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 1](https://thanosvibs.money/beginners/1), [THANO$VIB$ Beginner's Guide, parte 4](https://thanosvibs.money/beginners/4), [NamuWiki — MARVEL 퓨처파이트/타임라인 배틀 (en coreano)](https://namu.wiki/w/MARVEL%20%ED%93%A8%EC%B2%98%ED%8C%8C%EC%9D%B4%ED%8A%B8/%ED%83%80%EC%9E%84%EB%9D%BC%EC%9D%B8%20%EB%B0%B0%ED%8B%80))
- **Nota:** La API de skills a veces publica «Give Power» sin decir qué otorga; Leads & Supports trae que es esto (docs/AUDITORIA.md, sección 7).
- **Skills:**
  - `Removes all Debuffs. ` (8 retratos)
  - `Parry` (2 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Remove All Debuffs` (85 retratos) — cuenta una vez (la de mayor valor)

### Inmunidad a mermas

`inmune_debuffs` · Debuff immunity · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvP:** Crucial en PvP: si el principal no la tiene, se lleva un líder o un soporte que la dé. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 4](https://thanosvibs.money/beginners/4))
- **Nota:** La guía de thanosvibs llama «Debuff Immunity» también a «quitar todos los debuffs» con duración (la Tier-2 de Wasp). No son lo mismo: según el glosario del juego, la congelación temporal, el hechizo, la persuasión, el control mental y el pánico alcanzan a los jefes y rivales a los que no se les aplican mermas, pero no a quien tiene un efecto que elimina todas las mermas.
- **Skills:**
  - `IMMUNE` (13 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Debuff Immunity` (3 retratos) — cuenta una vez (la de mayor valor)

### Inmune a una merma

`inmune_efecto` · Immune to a debuff · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `RESIST` (94 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Burn Immunity` (4 retratos) — cuenta una vez (la de mayor valor)
  - `Incapacitation Immunity` (2 retratos) — cuenta una vez (la de mayor valor)
  - `Fear Immunity` (1 retrato) — cuenta una vez (la de mayor valor)
  - `Stun Immunity` (1 retrato) — cuenta una vez (la de mayor valor)
  - `Bleed Immunity` (0 retratos) — cuenta una vez (la de mayor valor)
  - `Fracture Immunity` (0 retratos) — cuenta una vez (la de mayor valor)

### Inmunidad a Romper guardia

`inmune_romper_guardia` · Guard Break immunity · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** La rotura de guardia no le cancela la skill; la superrotura de guardia, sí. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **PvP:** La rotura de guardia no le cancela la skill; la superrotura de guardia, sí. [Comprobado] (MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026))
- **Skills:**
  - `GUARD BREAK IMMUNE` (38 retratos)
  - `FORTITUDE` (6 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Guard Break Immunity` (1 retrato) — cuenta una vez (la de mayor valor)

### Mermas más cortas

`debuffs_cortos` · Shorter debuffs · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Poco importante. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** Poco importante. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **Skills:**
  - `CROWD CONTROL TIME ↓` (76 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Debuff Duration` (10 retratos) — se acumula
  - `Crowd Control Time` (178 bonos de equipo) — se acumula

## Velocidad y recarga

Velocidades, recarga de skills y cargas.

- **PvE:** Depende del stat. [Probable]
- **PvP:** Depende del stat. [Probable]

### Todas las velocidades

`velocidades` · All speeds · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Incluye la velocidad de ataque, que importa; la de movimiento no. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** Incluye la velocidad de ataque, que importa; la de movimiento no. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **Nota:** La regla de los liderazgos, soportes y bonos de equipo es de Ezequiel. En las skills sigue contando: el frenesí (FRENZY) lo trae, y la guía de thanosvibs lo usa en sus rotaciones.
- **Skills:**
  - `FRENZY` (506 retratos)
  - `Increases all basic stats` (225 retratos)
  - `ALL SPEED ↑` (149 retratos)
  - `Increases all Attacks, Defense and Speed relative to HP` (6 retratos) — varía: según sus PG
  - `ENLARGE`, con `Increases character size by #% and all Speeds, all Basic Attacks by #%.` (4 retratos)
  - `ALL SPEED ↑(Can Stack)` (1 retrato)
- **Leads & Supports y bonos de equipo:**
  - `All Speeds` (27 retratos, 2 bonos de equipo) — le sirve: a nadie; se acumula; tope: Velocidad atq. 130% (desde 100%), Velocidad de movimiento 130% (desde 100%)

### Velocidad de ataque

`velocidad_ataque` · Attack speed · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Importante: acelera las animaciones de las skills. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** Importante: acelera las animaciones de las skills. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **Skills:**
  - `ATTACK SPEED ↑` (12 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Attack Speed` (368 bonos de equipo) — se acumula; tope: Velocidad atq. 130% (desde 100%)

### Velocidad de movimiento

`velocidad_movimiento` · Movement speed · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** No importa. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** No importa. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **Skills:**
  - `MOVEMENT SPEED ↑` (4 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Movement Speed` (236 bonos de equipo) — se acumula; tope: Velocidad de movimiento 130% (desde 100%)

### Recarga de skills

`enfriamiento` · Skill cooldown · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **PvE:** Crucial: los personajes están pensados con el tope de 50%. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **PvP:** Crucial: los personajes están pensados con el tope de 50%. [Comprobado] ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **Skills:**
  - `COOLDOWN DURATION ↓` (62 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Skill Cooldown` (1 retrato, 242 bonos de equipo) — se acumula; tope: Reducir duración de recarga 50%

### Reinicia o fija la recarga de una skill

`reinicia_recarga` · Resets or sets a skill's cooldown · Se aplica a su lado · Le sirve: a él (es parte de su kit).

- **Skills:**
  - `COOLDOWN RESET` (18 retratos)
  - `SET SKILL CD` (13 retratos)

### Carga de la definitiva

`carga_definitiva` · Ultimate gauge · Se aplica a su lado · Le sirve: a quien tiene la definitiva de Tier-3 (la que se carga con la barra).

- **Skills:**
  - `Ultimate Skill Gauge Recharge` (13 retratos)
  - `Ultimate Skill Gauge Recovery` (1 retrato)

### Striker más seguido

`striker` · More frequent striker · Se aplica a su lado · Le sirve: a quien tiene Striker (Tier-4).

- **Skills:**
  - `STRIKER COOLDOWN ↓` (2 retratos)
  - `STRIKER RATE ↑` (2 retratos)

### Efectos más largos

`duracion_efectos` · Longer effects · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Nota:** La fuente publica el efecto que dura más como un código.
- **Skills:**
  - `DURATION INCREASE` (12 retratos)
- **Leads & Supports y bonos de equipo:**
  - `1s Pierce Duration Increase` (1 retrato) — se acumula
  - `1s Snare Duration Increase` (1 retrato) — se acumula

## Reflejo

Le devuelve al que pega parte del daño recibido.

- **PvE:** Castiga al que le pega. [Probable]
- **PvP:** Castiga al que le pega. [Probable]

### Refleja daño

`reflejo` · Reflects damage · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `PHYSICAL REFLECT` (21 retratos)
  - `ENERGY REFLECT` (16 retratos)
  - `Always Reflect All Damage` (6 retratos)
  - `MIND REFLECT` (2 retratos)
  - `REFLECT ALL ATTACKS ` (1 retrato)

## Invocación

Pone unidades a pelear.

- **PvE:** Suma unidades que pegan o distraen. [Conjetura]
- **PvP:** Suma unidades que pegan o distraen. [Conjetura]

### Invoca

`invocar` · Summons · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `SUMMON` (84 retratos)
  - `Target Duplication` (5 retratos)
- **Leads & Supports y bonos de equipo:**
  - `Summon` (1 retrato) — cuenta una vez (la de mayor valor)

### Mejora sus invocaciones

`invocaciones_stats` · Boosts its summons · Se aplica a su lado · Le sirve: a quien invoca.

- **Skills:**
  - `SUMMONED CHARACTER STATS ↑` (41 retratos)

## Otros

Mecánicas propias de un personaje.

- **PvE:** Depende del personaje. [Probable]
- **PvP:** Depende del personaje. [Probable]

### Otorga los efectos que siguen

`otorga` · Grants the following effects · Se aplica a su lado · Le sirve: a él (es parte de su kit).

- **Nota:** Envoltorio: lo que da son los efectos que vienen después. A veces la API de skills no los trae y Leads & Supports sí.
- **Skills:**
  - `Give Power` (230 retratos)

### Marca al rival

`marca` · Marks the foe · Se aplica al rival · Le sirve: a él (es parte de su kit).

- **Nota:** La marca sola no hace nada: lo que vale es lo que la skill que la pone dice contra los rivales marcados (en el striker de Karnak y en el de Winter Soldier — Captain America: Brave New World, más daño contra ellos: «Natural Enemy» con el código 577, que es la marca).
- **Skills:**
  - `Mark` (3 retratos)

### Mecánica propia

`mecanica_propia` · Own mechanic · Se aplica a su lado · Le sirve: a él (es parte de su kit).

- **Skills:**
  - `ADDS EFFECT ON USE` (3 retratos)
  - `ACCUMULATE MOVEMENT RANGE` (1 retrato)
  - `EFFECT CHANGES BASED ON TARGET` (1 retrato)
  - `Reality Manipulation` (1 retrato)
  - `STAT ↑ PROPORTIONAL TO MOVEMENT DISTANCE` (1 retrato)

### Alcance

`alcance` · Range · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `RANGE ↑` (4 retratos)

### «Attack Defense» (como lo escribe la wiki)

`ataque_defensa_wiki` · "Attack Defense" (as the wiki writes it) · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Nota:** Solo lo escribe la wiki, en el bono de equipo A-Force #2; ni Leads & Supports ni el juego (en las capturas) usan ese stat. No se sabe qué sube exactamente. A quién le sirve: a cualquiera (Ezequiel, 5 de octubre de 2026).
- **Leads & Supports y bonos de equipo:**
  - `Attack Defense` (1 bono de equipo) — se acumula; Nota: Se suma, sin límite (Ezequiel, 5 de octubre de 2026). No se sabe qué sube (ver el efecto).

### Tamaño

`tamano` · Size · Se aplica a su lado · Le sirve: a cualquiera del equipo.

- **Skills:**
  - `ENLARGE`, con `Increases character size by #%, all Basic Attacks by #%^, all Basic Defenses by #%.` (35 retratos)
  - `MINIATURIZE`, con `Decreases character size by #%, increases all Basic Attacks by #%^, all Basic Defenses by #%.` (6 retratos) — Nota: Achica al personaje (y le sube ataques y defensas) o al rival (y le baja los suyos): lo distingue el texto. Que el segundo vaya al rival lo dicen el texto y la activación «When attacking an enemy with MINIATURIZE effect applied».
  - `ENLARGE`, con `Increases character size by #% and all Speeds, all Basic Attacks by #%.` (4 retratos)
  - `ENLARGE`, con `Increases character size #%, Basic Damage #%^, all Basic Defenses by #%` (3 retratos)

## Qué se acumula y los topes

Cuando a un integrante del equipo le llega el mismo stat de dos o más fuentes (Ezequiel, 5 de octubre de 2026): las estadísticas se suman; las habilidades (los anti-mermas, las inmunidades, la barrera, los escudos, revivir, invocar, la inmortalidad) cuentan una vez, la de mayor valor y, a igual valor, la primera en este orden: la propia, la del liderazgo del líder y la de los soportes de los demás (docs/MODELO.md, *Efectos iguales*). El tope es el de la guía ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3)): con lo que suman los buffs, la app avisa si pasa lo que queda hasta el tope.

65 stats se acumulan y 25 cuentan una vez; 17 tienen tope.

| Stat | Si llega de dos fuentes | Tope | Nota |
|---|---|---|---|
| `All Damage Immunity` | cuenta una vez (la de mayor valor) | — |  |
| `Barrier` | cuenta una vez (la de mayor valor) | — |  |
| `Bleed Immunity` | cuenta una vez (la de mayor valor) | — |  |
| `Burn Immunity` | cuenta una vez (la de mayor valor) | — |  |
| `Cold Immunity Chance` | cuenta una vez (la de mayor valor) | — |  |
| `Debuff Immunity` | cuenta una vez (la de mayor valor) | — |  |
| `Energy Shield` | cuenta una vez (la de mayor valor) | — |  |
| `Fear Immunity` | cuenta una vez (la de mayor valor) | — |  |
| `Fire Immunity Chance` | cuenta una vez (la de mayor valor) | — |  |
| `Fracture Immunity` | cuenta una vez (la de mayor valor) | — |  |
| `Guaranteed Critical Rate` | cuenta una vez (la de mayor valor) | Probab. crítico 75% | No se suma: con dos fuentes cuenta la de mayor valor; el tope es el de la probabilidad de crítico (Ezequiel, 5 de octubre de 2026). No sufre la reducción por el nivel del rival. |
| `Guard Break Immunity` | cuenta una vez (la de mayor valor) | — |  |
| `Ignores Damage Increase/Decrease Effect Between Self and Opposing Faction` | cuenta una vez (la de mayor valor) | — | Cuenta una vez: es el caso único de Molecule Man, y no se apila porque lo da un solo personaje (Ezequiel, 5 de octubre de 2026). |
| `Immortality + Death` | cuenta una vez (la de mayor valor) | — |  |
| `Immortality + Heal` | cuenta una vez (la de mayor valor) | — | La inmortalidad no se acumula (Ezequiel, 5 de octubre de 2026), y la curación viene con ella. Solo lo da el artefacto de Franklin Richards (Villains Are Bad). |
| `Incapacitation Immunity` | cuenta una vez (la de mayor valor) | — |  |
| `Lightning Immunity Chance` | cuenta una vez (la de mayor valor) | — |  |
| `Max HP Shield` | cuenta una vez (la de mayor valor) | — |  |
| `Mind Immunity Chance` | cuenta una vez (la de mayor valor) | — |  |
| `Physical Immunity Chance` | cuenta una vez (la de mayor valor) | — |  |
| `Physical Shield` | cuenta una vez (la de mayor valor) | — |  |
| `Remove All Debuffs` | cuenta una vez (la de mayor valor) | — |  |
| `Revive with % HP` | cuenta una vez (la de mayor valor) | — |  |
| `Stun Immunity` | cuenta una vez (la de mayor valor) | — |  |
| `Summon` | cuenta una vez (la de mayor valor) | — |  |
| `1s Pierce Duration Increase` | se acumula | — |  |
| `1s Snare Duration Increase` | se acumula | — |  |
| `Additional Pierce Damage` | se acumula | — |  |
| `All Basic Attacks` | se acumula | — |  |
| `All Basic Attacks (Stackable)` | se acumula | — |  |
| `All Basic Defenses` | se acumula | — |  |
| `All Debuffs Effect` | se acumula | — |  |
| `All Element Damage` | se acumula | — |  |
| `All Reflect Damage Received` | se acumula | — |  |
| `All Resistances` | se acumula | Resistencia elemental 200% |  |
| `All Speeds` | se acumula | Velocidad atq. 130% (desde 100%), Velocidad de movimiento 130% (desde 100%) |  |
| `Attack Defense` | se acumula | — | Se suma, sin límite (Ezequiel, 5 de octubre de 2026). No se sabe qué sube (ver el efecto). |
| `Attack Speed` | se acumula | Velocidad atq. 130% (desde 100%) |  |
| `Basic Damage Dealt to Boss Types` | se acumula | — |  |
| `Basic Damage Dealt to Enemies except Mutant Characters` | se acumula | — |  |
| `Basic Damage Dealt to Enemies with "Debuff Removal (Instinct)" Effect` | se acumula | — |  |
| `Basic Damage Dealt to Enemies with "Removes All Debuffs" Effect` | se acumula | — |  |
| `Basic Damage Dealt to Enemies with 25% HP or Higher` | se acumula | — |  |
| `Basic Damage Dealt to Females` | se acumula | — |  |
| `Basic Damage Dealt to Heroes` | se acumula | — |  |
| `Basic Damage Dealt to Males` | se acumula | — |  |
| `Basic Damage Dealt to Universals` | se acumula | — |  |
| `Basic Damage Dealt to Villains` | se acumula | — |  |
| `Basic Damage Received` | se acumula | — |  |
| `Basic Damage Received from Heroes` | se acumula | — |  |
| `Basic Damage Received from Universals` | se acumula | — |  |
| `Basic Damage Received from Villains` | se acumula | — | Leads & Supports publica esta reducción a veces con signo positivo; la skill dice siempre que reduce. |
| `Bonus Damage` | se acumula | — |  |
| `Chain Hit Damage` | se acumula | — |  |
| `Chain Hit Damage Received` | se acumula | — |  |
| `Cold Damage` | se acumula | — |  |
| `Cold Resist` | se acumula | Resistencia elemental 200% |  |
| `Critical Damage` | se acumula | Daño crítico 200% (desde 100%) |  |
| `Critical Defense` | se acumula | — |  |
| `Critical Rate` | se acumula | Probab. crítico 75% |  |
| `Crowd Control Time` | se acumula | — |  |
| `Debuff Duration` | se acumula | — |  |
| `Dodge` | se acumula | Esquiva 75% |  |
| `Energy Attack` | se acumula | — |  |
| `Energy Damage` | se acumula | — |  |
| `Energy Defense` | se acumula | — |  |
| `Fire Damage` | se acumula | — |  |
| `Fire Damage by % Fire Resist` | se acumula | — |  |
| `Fire Resist` | se acumula | Resistencia elemental 200% |  |
| `Heal` | se acumula | — | Se suma: es una curación de una vez, otra cosa que el índice de recuperación, y no tiene tope (Ezequiel, 5 de octubre de 2026). |
| `HP` | se acumula | — |  |
| `Ignore Defense` | se acumula | Ignorar defensa 50% |  |
| `Ignore Dodge` | se acumula | — |  |
| `Ignore Non-Boss Damage Decrease` | se acumula | — | Se suma, también con lo que dan los C.T.P., y vale en PvE y en PvP (en PvP no hay jefes) (Ezequiel, 5 de octubre de 2026). |
| `Lightning Damage` | se acumula | — |  |
| `Lightning Resist` | se acumula | Resistencia elemental 200% |  |
| `Max Dodge` | se acumula | Esquiva 75% | Se suma, con el tope de la esquiva (Ezequiel, 5 de octubre de 2026). No se sabe qué sube exactamente (ver el efecto). |
| `Mind Damage` | se acumula | — |  |
| `Mind Resist` | se acumula | Resistencia elemental 200% |  |
| `Movement Speed` | se acumula | Velocidad de movimiento 130% (desde 100%) |  |
| `Physical Attack` | se acumula | — |  |
| `Physical Damage` | se acumula | — |  |
| `Physical Defense` | se acumula | — |  |
| `Physical Reflect Damage Received` | se acumula | — | Leads & Supports publica esta reducción a veces con signo positivo; la skill dice siempre que reduce. |
| `Poison Damage` | se acumula | — |  |
| `Poison Resist` | se acumula | Resistencia elemental 200% |  |
| `Recovery Rate` | se acumula | Índice de recuperación 250% (desde 100%) |  |
| `Skill Cooldown` | se acumula | Reducir duración de recarga 50% |  |
| `Skill Damage` | se acumula | — |  |
| `Super Armor, All Basic Defenses` | se acumula | — | La superarmadura es una habilidad y no se acumula; las defensas se suman, sin límite (Ezequiel, 5 de octubre de 2026). El número es el de las defensas, así que el stat se suma. |

## Glosario del juego

El glosario de skills del juego (Skill Name Glossary en inglés, 스킬 용어 사전 en coreano), desde `scripts/contenido/glosario.json`: 44 términos, en el orden del juego. El coreano es el original: donde el inglés no dice lo mismo, se aclara. «Lo da» dice qué C.T.P. da el efecto y de qué opción sale: la opción bloqueada (고정 옵션), que tienen el C.T.P. de 6★ y los refinados, o una opción de reforja (재련 옵션), que solo tienen los refinados (poderoso y brillante).

### Errores que se repiten

- **«Basic attacks»: según el coreano, la reacción al golpe (피격 모션)** (Invencible, Superarmadura, Escudo, Inmunidad al daño, Contrataque). 피격 모션 es la reacción al recibir un golpe: el personaje se frena y se le corta lo que estaba haciendo. El inglés lo traduce como «basic attacks» o «basic attack motions», que no tiene nada que ver con el stat de ataque básico. Con la traducción correcta todo cierra: la rotura de guardia corta la skill forzando esa reacción, la superarmadura es inmune a ella y a la rotura de guardia, y el contraataque reemplaza esa reacción, así que no se activa mientras es invencible.
- **«That have no debuffs»: según el coreano, los inmunes a las mermas** (Congelación temporal, Hechizo, Persuasión, Control mental). Según el coreano, estos controles alcanzan también a los jefes y rivales a los que no se les aplican mermas, es decir, a los inmunes. El inglés dice «that have no debuffs» o «that don't have debuffs», que se lee como rivales sin mermas encima; en pánico y en la marca, la misma frase coreana sale bien en inglés («who cannot be debuffed», «not affected by debuffs»). En los cuatro, lo que no los deja entrar es tener un efecto que elimina todas las mermas.
- **«Type»: según el coreano, el elemento (속성)** (Daño puro, Amplificación de clase). 속성 es el elemento (fuego, frío, rayo, veneno, mente). El inglés lo traduce a veces como «Type», que en el juego también es la clase (Combate, Detonación, Velocidad, Universal). El daño puro no pasa por las resistencias elementales (el inglés dice «Type Resistance»), Amplificación de clase sube el ataque de las skills con elemento, y la etiqueta «TYPE PENETRATION» de las skills atraviesa una resistencia elemental. En Recharge Shield, en cambio, el coreano usa 속성 para el tipo de escudo (físico o de energía), y ahí el inglés «Shield type» está bien.

### Términos

- **Romper guardia** (Guard Break) · 가드 브레이크: Corta la skill que está usando el rival y abre un contraataque. La superrotura de guardia atraviesa además la inmunidad a romper guardia.
  - **El inglés y el coreano:** El inglés solo dice que la cancela; según el coreano, la corta forzando la reacción al golpe (피격 모션).
  - **Nota:** En español el juego titula el término «Romper guardia» y en los textos lo llama «rotura de guardia» (y «superrotura de guardia»).
  - **En el catálogo:** Romper guardia (cancela la skill del rival), Inmunidad a Romper guardia.
- **Probabilidad de esquiva garantizada** (Guaranteed Dodge Rate) · 무조건 회피율: La esquiva depende de la diferencia de nivel con el rival. La garantizada no pasa por esa cuenta: le suma un valor fijo a la esquiva.
  - **El inglés y el coreano:** El inglés dice que esquiva «at a set rate»; según el coreano, le suma un valor fijo a la esquiva.
  - **En el catálogo:** Probabilidad de esquiva garantizada.
- **Probabilidad de crítico garantizada** (Guaranteed Critical Rate) · 무조건 치명타율: La probabilidad de crítico depende de la diferencia de nivel con el rival. La garantizada no pasa por esa cuenta: le suma un valor fijo a la probabilidad de crítico.
  - **El inglés y el coreano:** El inglés dice que hace crítico «at a set rate»; según el coreano, le suma un valor fijo a la probabilidad de crítico.
  - **En el catálogo:** Probabilidad de crítico garantizada.
- **Daño puro** (Pure Damage) · 순수 피해량: El daño que recibe un personaje sale del ataque del rival, reducido por su defensa y sus resistencias elementales. El daño puro no pasa por la defensa ni por las resistencias.
  - **El inglés y el coreano:** El inglés dice «Character Type Resistance»; según el coreano, son las resistencias elementales (속성 저항).
  - **En el catálogo:** Acumula daño.
- **Equipo pasivo** (Team Passive) · 팀 패시브: Una pasiva que les llega a todos los del equipo aunque su dueño no sea el líder: las que dicen «Applies to: All Team members». El análisis de la app ya las manda al equipo.
- **Invencible** (Invincible) · 무적: Inmune a todo lo que lo puede afectar: la reacción a los golpes, la rotura de guardia, el daño y las mermas.
  - **El inglés y el coreano:** El inglés dice que es inmune a los «basic attacks»; según el coreano, a la reacción al golpe (피격 모션).
  - **En el catálogo:** Invencible.
- **Superarmadura** (Super Armor) · 슈퍼 아머: Inmune a la reacción a los golpes y a la rotura de guardia: los ataques del rival no le cortan lo que está haciendo, pero recibe el daño.
  - **El inglés y el coreano:** El inglés dice «basic attack motions»; según el coreano, es la reacción al golpe (피격 모션).
  - **En el catálogo:** Superarmadura.
- **Barrera** (Barrier) · 배리어: Frena el daño por un tiempo y una cantidad de golpes. No frena la rotura de guardia ni las mermas.
  - **El inglés y el coreano:** El inglés dice solo «for a set amount of time» y que no frena la rotura de guardia; según el coreano, además, dura una cantidad de golpes (como la cuentan las skills: «Barrier # time(s)») y tampoco frena las mermas.
  - **En el catálogo:** Barrera.
- **Escudo** (Shield) · 쉴드: Frena una cantidad fija de daño por un tiempo. No frena la reacción a los golpes, la rotura de guardia ni las mermas. Hay escudos contra todo daño, solo contra el físico o solo contra el de energía.
  - **El inglés y el coreano:** Según el coreano, la cantidad de daño que frena es fija; el inglés no lo dice («stops damage for a set amount of time») y llama «basic attack motions» a la reacción al golpe (피격 모션).
  - **En el catálogo:** Escudo.
- **Inmunidad al daño** (Damage Immunity) · 피해 면역: Frena el daño y las mermas por un tiempo, pero no la reacción a los golpes ni la rotura de guardia. Puede ser contra todo daño, solo el físico o solo el de energía, con sus mermas.
  - **El inglés y el coreano:** El inglés dice «basic attack motions»; según el coreano, es la reacción al golpe (피격 모션).
  - **En el catálogo:** Inmune a todo daño (probabilidad), Inmune al daño físico (probabilidad), Inmune al daño de energía (probabilidad).
- **Miedo** (Fear) · 공포: El rival huye de quien se lo aplicó y no puede atacar ni usar skills.
  - **En el catálogo:** Miedo.
- **Trampa** (Snare) · 속박: Ata al rival a un lugar: no puede moverse, atacar ni usar skills.
  - **En el catálogo:** Trampa.
- **Congelación temporal** (Time Freezing) · 타임 프리징: Encierra al rival en el tiempo: no se mueve ni ataca. Alcanza también a los jefes grandes a los que no se les aplican mermas, pero no a quien tiene un efecto que elimina todas las mermas.
  - **El inglés y el coreano:** El inglés dice «epic monsters that have no debuffs»; según el coreano, los jefes grandes a los que no se les aplican mermas.
  - **En el catálogo:** Congelación temporal.
- **Hechizo** (Charm) · 매혹: El rival no se mueve ni usa skills, ni siquiera los ataques que se activan solos. Alcanza también a los jefes grandes a los que no se les aplican mermas, pero no a quien tiene un efecto que elimina todas las mermas.
  - **El inglés y el coreano:** El inglés dice «epic monsters that have no debuffs»; según el coreano, los jefes grandes a los que no se les aplican mermas.
  - **En el catálogo:** Hechizo, Daño mental del hechizo.
- **Ignorar blanco** (Ignore Targeting) · 타겟팅 무시: Queda fuera de la mira del rival: las skills que apuntan a un objetivo lo ignoran y no recibe daño aunque lo ataquen. Usado justo cuando el rival ataca, ignora el ataque entero y deja seguir con el propio.
- **Persuasión** (Entice) · 유혹: El rival no se mueve ni usa skills y camina despacio hacia quien lo sedujo. Sirve contra jefes mundiales y rivales a los que no se les aplican mermas, pero no contra quien tiene un efecto que elimina todas las mermas.
  - **El inglés y el coreano:** El inglés dice «enemies that don't have debuffs»; según el coreano, los rivales a los que no se les aplican mermas.
  - **En el catálogo:** Persuasión.
- **Control mental** (Mind Control) · 정신 지배: El rival pasa a pelear del lado propio y recibe más daño. Sirve contra jefes mundiales y rivales a los que no se les aplican mermas, pero no contra quien tiene un efecto que elimina todas las mermas.
  - **El inglés y el coreano:** El inglés dice «enemies that don't have debuffs»; según el coreano, los rivales a los que no se les aplican mermas.
  - **En el catálogo:** Control mental.
- **Recargar escudo** (Recharge Shield) · 리차지 쉴드: Un escudo que se recarga solo. Si recibe otro escudo del mismo tipo, lo absorbe y crece; uno del otro tipo (físico o de energía) no lo agranda: cada uno funciona aparte.
  - **En el catálogo:** Escudo.
- **Fractura** (Fracture) · 골절: Le baja todos los ataques básicos al rival y se acumula. Cada curación del rival le saca una carga y lo cura menos. «Quitar todos los debuffs» no la saca.
  - **En el catálogo:** Fractura.
- **Incapacitación** (Incapacitation) · 무력화: Le saca los potenciadores al rival y le baja todas las defensas (se acumula). No se le aplica a quien tiene un efecto que elimina todas las mermas.
  - **En el catálogo:** Le quita los potenciadores al rival, Baja las defensas del rival.
- **Contrataque** (Counterattack) · 반격기: Al recibir un golpe, en vez de la reacción al golpe hace un contraataque. Como necesita esa reacción, no se activa mientras es invencible.
  - **El inglés y el coreano:** El inglés dice que reemplaza los «basic attack motions» y explica mal por qué no se activa siendo invencible; según el coreano, reemplaza la reacción al golpe (피격 모션), que el invencible no tiene.
  - **Nota:** En español el juego lo escribe «Contrataque» (sic); en el consejo de «Romper guardia», «contraataque».
- **Elasticidad** (Elasticity) · 탄성: Acumula reducción del daño físico recibido. No la sacan la cancelación (Cancel) ni la incapacitación; el sangrado, sí.
  - **El inglés y el coreano:** El inglés dice que la elasticidad «can be stacked with Physical Damage Decrease», que se lee como que se suma a otra reducción del daño físico; según el coreano, es un efecto que da esa reducción en cargas que se acumulan.
  - **En el catálogo:** Menos daño físico recibido.
- **Concentración** (Concentration) · 집중: Un stat que mejora lo que rinden algunas skills y algunos efectos de los C.T.P.: los efectos de barra propia de los reforjados crecen con ella.
- **Daño de perforación adicional** (Additional Pierce Damage) · 추가 관통 피해: Daño extra que ignora del todo la defensa; sale del daño de la skill.
  - **En el catálogo:** Daño de perforación adicional.
- **Penetración** (Penetration) · 간파: Cuando lo atacan, tiene una probabilidad de cortar el ataque del rival: sube si su Concentración es mayor que la del rival y baja si es menor. Barra propia que se carga al recibir golpes; después de usarse, no carga por 5 s.
  - **El inglés y el coreano:** 간파 quiere decir ver venir el ataque (leerlo), no perforar: no tiene que ver con la Perforación (Pierce) ni con la etiqueta «TYPE PENETRATION» de las skills. El inglés dice que corta la skill del rival; según el coreano, su ataque, y además la probabilidad baja si su Concentración es menor que la del rival (낮을수록 감소합니다): el inglés solo dice que sube con más.
  - **Lo da:** Regeneration (opción de reforja), Transcendence (opción de reforja).
  - **Nota:** En Transcendence, la otra opción de reforjado es Paliza; en Regeneration, todos los ataques y defensas básicos +20% (+32% en Brilliant). Un C.T.P. reforjado lleva probablemente una sola de las dos: los que se ven equipados traen una.
- **Paliza** (Beatdown) · 압도: Al usar una skill, sube el daño de perforación adicional (sin el tope máximo) y da inmunidad a romper guardia; la suba crece con la Concentración. Barra propia que se carga al moverse; después de usarse, no carga por 7 s.
  - **Lo da:** Energy (opción de reforja), Transcendence (opción de reforja).
  - **Nota:** En Transcendence, la otra opción de reforjado es Penetración; en Energy, todos los ataques y defensas básicos +20% (+32% en Brilliant). Un C.T.P. reforjado lleva probablemente una sola de las dos: los que se ven equipados traen una.
- **Amplificación de clase** (Type Amplification) · 속성 증폭: Al usar una skill, sube el ataque de las skills con elemento y da inmunidad a romper guardia; la suba crece con la Concentración. Barra propia que se carga al moverse; después de usarse, no carga por 7 s.
  - **El inglés y el coreano:** El menú en inglés dice «Type Amplification» y el texto, «Element Amplification»; según el coreano, es 속성 증폭: amplificación de elemento. El C.T.P. Judgment reforjado dice en inglés «Increases additional type skill damage». Según el coreano, además, se activa al usar una skill (스킬 사용 시); el inglés no dice cuándo.
  - **Lo da:** Judgment (opción de reforja).
  - **Nota:** En español el título dice «Amplificación de clase» y el texto, «Amplificación de elemento» (como el inglés: «Type Amplification» y «Element Amplification»).
- **Acero** (Steel) · 강철: Da inmunidad a la rotura y a la superrotura de guardia y baja el daño recibido; la baja crece con la Concentración. Barra propia que se carga al recibir golpes; se activa sola y después no carga por 6 s.
  - **Lo da:** Authority (opción de reforja).
- **Burla** (Mockery) · 조롱: Una merma que obliga a los rivales a atacarlo a él. A los afectados les sube el ataque, pero con cierta probabilidad no les entra un potenciador determinado: si la burla anula la invencibilidad, por ejemplo, no pueden volverse invencibles mientras dure.
  - **En el catálogo:** Burla.
- **Golpe** (Strike) · 강타: Al usar una skill, ignora la esquiva del rival y sube el daño a los jefes; la suba crece con la Concentración. Barra propia que se carga al moverse; después de usarse, no carga por 7 s.
  - **El inglés y el coreano:** Según el coreano, además, se activa al usar una skill (스킬 사용 시); el inglés no dice cuándo.
  - **Lo da:** Destruction (opción de reforja).
- **Emboscada** (Ambush) · 맹공: Da inmunidad a la rotura y a la superrotura de guardia y al daño reflejado, e ignora una parte de la reducción de daño del rival; esa parte crece con la Concentración. Barra propia que se carga al recibir golpes; se activa sola y después no carga por 6 s.
  - **El inglés y el coreano:** Según el coreano, además, se activa sola (효과는 자동 발동되며); el inglés no lo dice, y en Choque sí.
  - **Lo da:** Greed (opción de reforja).
  - **Nota:** thanosvibs dice que ignora la reducción de defensa del rival; el juego, la reducción de daño (el hallazgo de los C.T.P., en la auditoría).
- **Fortaleza** (Fortitude) · 불굴: Por un tiempo los PG no bajan de 1 y, al terminar, se cura. Se activa sola cuando los PG bajan de cierto valor; mientras dura, da inmunidad a romper guardia y no se puede quitar con efectos que quitan potenciadores.
  - **En el catálogo:** No muere por un tiempo, Inmunidad a Romper guardia, Curación.
- **Cuchilla** (Blade) · 칼날: Al usar una skill, atraviesa los efectos defensivos del rival y sube el daño; la suba crece con la Concentración. Barra propia que se carga al usar skills (no los ataques básicos); se activa sola y después no carga por 7 s.
  - **Lo da:** Veteran (opción de reforja).
- **Defender** (Defend) · 방호: Da inmunidad a la rotura y a la superrotura de guardia y una barrera que ignora la cancelación y la perforación y frena una cantidad de golpes; además cura según la Concentración. Barra propia que se carga al recibir golpes; se activa sola y después no carga por 7 s.
  - **Lo da:** Patience (opción de reforja).
- **Escudo de superimpacto** (Super Hit Shield) · 슈퍼 히트 쉴드: Un escudo que se recarga cada vez que su ataque le pega al rival. Si se activan varios escudos a la vez, ignora los demás y queda solo este. No lo quitan los efectos que quitan potenciadores ni lo atraviesa la perforación.
  - **En el catálogo:** Escudo.
- **Rabioso** (Enraged) · 격노: Al usar una skill, sube el daño crítico aunque pase el tope y da inmunidad a romper guardia; la suba crece con la Concentración. Barra propia que se carga al usar skills (no los ataques básicos); después de usarse, no carga por 7 s.
  - **El inglés y el coreano:** Según el coreano, además, se activa al usar una skill (스킬 사용 시); el inglés no dice cuándo.
  - **Lo da:** Rage (opción de reforja).
- **Vitalidad** (Vitality) · 활력: Da inmunidad a la rotura y a la superrotura de guardia y cura PG cada segundo; la cura crece con la Concentración. Barra propia que se carga al recibir golpes; se activa sola y después no carga por 7 s.
  - **Lo da:** Refinement (opción de reforja).
- **Muro** (Wall) · 방벽: Una barrera propia que baja el daño recibido; cada golpe le resta reducción hasta un mínimo, que dura hasta que se termina. No se usa junto con la Barrera y no se suma a otras reducciones de daño: va aparte.
  - **Lo da:** Conquest (opción bloqueada).
  - **Nota:** En Conquest se activa con los PG al 50% o menos, según la ficha en coreano («HP가 50% 이하일 때»; en inglés, «below 50%»). En español el título dice «Muro» y el texto lo llama «Barrera» (y dice que no se usa con Barrera).
- **Choque** (Clash) · 격돌: Da inmunidad a la rotura y a la superrotura de guardia y al daño reflejado, y sube el daño básico; la suba crece con la Concentración. Barra propia que se carga al recibir golpes; se activa sola y después no carga por 6 s.
  - **Lo da:** Conquest (opción de reforja).
- **Pánico** (Panic) · 공황: Le aplica miedo al rival y lo hace recibir más daño. Se le puede aplicar a jefes mundiales y a rivales a los que no se les aplican mermas, pero no a quien tiene un efecto que elimina todas las mermas.
  - **En el catálogo:** Pánico.
- **Pérdida** (Loss) · 상실: Absorbe las habilidades del rival por un rato: no se mueve ni usa skills, pierde sus potenciadores y recibe más daño. No se le aplica a quien tiene un efecto que elimina todas las mermas.
  - **En el catálogo:** Pérdida, Daño de la pérdida.
- **Agonía letal** (Death Throes) · 최후의 발악: Por un tiempo los PG no bajan de 1 y, al terminar, muere en el acto. Se activa sola cuando los PG bajan de cierto valor; la rotura de guardia lo afecta, pero no se puede quitar con efectos que quitan potenciadores.
  - **El inglés y el coreano:** El inglés dice que no se puede quitar («cannot be removed»); según el coreano, no lo quitan los efectos que quitan potenciadores (버프 제거 효과에 제거되지 않습니다).
  - **En el catálogo:** No muere por un tiempo.
- **Marca** (Mark) · 표식: Le pone una marca al rival: las skills que le aplican efectos al marcado hacen más daño. Alcanza a jefes mundiales, a jefes grandes a los que no se les aplican mermas y a quien elimina todas las mermas, y no la cambian los aumentos ni las bajas del efecto de las mermas.
- **Furia** (Fury) · 맹렬: Al usar una skill, sube todo el daño y da inmunidad a romper guardia; la suba crece con la Concentración. Barra propia que se carga al usar skills (no los ataques básicos); después de usarse, no carga por 7 s.
  - **El inglés y el coreano:** Según el coreano, además, se activa al usar una skill (스킬 사용 시); el inglés no dice cuándo.
  - **Lo da:** Competition (opción de reforja).

## Fuentes

- MARVEL Future Fight — C.T.P. (Custom Gear, dentro del juego, octubre de 2026)
- MARVEL Future Fight — 특수 장비 도감 (los C.T.P. dentro del juego, en coreano, octubre de 2026)
- MARVEL Future Fight — 영웅 정보 (la ficha de personaje dentro del juego, en coreano: skills, uniforme, C.T.P., artefacto y strikers; octubre de 2026)
- MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026)
- MARVEL Future Fight — Glosario de nombre de habilidades (el mismo glosario de skills, en español; dentro del juego, octubre de 2026; transcripto en fuentes/juego-es/glosario.json)
- MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026)
- [NamuWiki — MARVEL 퓨처파이트/타임라인 배틀 (en coreano)](https://namu.wiki/w/MARVEL%20%ED%93%A8%EC%B2%98%ED%8C%8C%EC%9D%B4%ED%8A%B8/%ED%83%80%EC%9E%84%EB%9D%BC%EC%9D%B8%20%EB%B0%B0%ED%8B%80)
- [THANO$VIB$ — Alliance Battle (ABX/ABL)](https://thanosvibs.money/abxl)
- [THANO$VIB$ — C.T.P.s](https://thanosvibs.money/ctps)
- [THANO$VIB$ Beginner's Guide, parte 1](https://thanosvibs.money/beginners/1)
- [THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3)
- [THANO$VIB$ Beginner's Guide, parte 4](https://thanosvibs.money/beginners/4)
- [THANO$VIB$ — Characters (skills de cada personaje)](https://thanosvibs.money/characters)
