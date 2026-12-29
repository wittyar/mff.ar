# Auditoría de datos

Generado por `scripts/auditar.py` el 2026-12-29, sobre los datos del juego 12.5 (thanosvibs) y la wiki de Future Fight bajada en la misma sincronización.

La app muestra thanosvibs, salvo lo que el build corrige con aviso (sección 5). Esto marca dónde otra fuente dice otra cosa, con los dos valores; no corrige nada. La wiki la edita la comunidad y muchas páginas quedaron viejas (uniformes sin sección, valores de antes de un rebalanceo), así que una diferencia es algo para revisar en el juego, no un error confirmado de ninguna de las dos.

En la app, cada ficha muestra lo que le toca en "Verificación entre fuentes".

## Resumen

| Chequeo | Coinciden | Difieren | Sin dato para comparar |
|---|---|---|---|
| Daño de skills (thanosvibs vs wiki) | 0 (+0 donde la wiki lista menos etapas) | 2032 | 0 |
| Recarga de skills | 1778 | 40 | 86 |
| Clase (infobox de la wiki) | 542 | 6 | — |
| Bando (infobox de la wiki) | 530 | 11 | — |
| Género (infobox de la wiki) | 543 | 3 | — |
| Raza (infobox de la wiki) | 537 | 13 | — |
| Tipo de ataque (infobox de la wiki) | 1 | 0 | — |
| Instinto (thanosvibs vs infobox y categoría de la wiki) | 286 | 6 | 2 |
| Bonos de equipo (las páginas de la wiki entre sí) | 1588 | 43 por mayoría, 49 empatados | 25 páginas sin la sección |
| Strikers (pestaña Striker de la wiki) | 7020 filas en 171 páginas | 2 filas que no se pudieron leer; 2 con más de 100% | 123 páginas sin la pestaña |
| Artefactos a 6★ (thanosvibs vs wiki) | 212 (+31 donde la wiki lista otro nivel de estrellas) | 17 | 12 sin fila en la wiki; 5 con niveles incompletos en thanosvibs |

Cobertura de la wiki: de 6013 skills (activas, Definitiva y Striker) de thanosvibs, 2276 (38%) se pudieron comparar; 1229 están en la página pero solo en la sección de otro uniforme, y el resto no aparece (sobre todo uniformes que la wiki no documenta). Infobox: 554 retratos con pestaña en la wiki, 316 sin pestaña de su uniforme y 34 de personajes sin infobox legible.

Catálogo de efectos (docs/CATALOGO.md): 231 etiquetas de skills y 72 stats de Leads & Supports y 26 de bonos de equipo en los datos; 2 sin clasificar (sección 9).

Liderazgos y soportes: el build deriva de las skills de la API el liderazgo de 476 variantes y 12 soportes que Leads & Supports no publica; 19 slots no se pudieron derivar (sección 12).

## 1. Skills: daño y recarga

Método: cada skill de thanosvibs se busca por nombre en la página de la wiki del personaje, en la sección de su uniforme o en la general (la de "All Uniforms"; en las páginas viejas, sin secciones por uniforme, la general solo vale para el uniforme base). Nombres parecidos al 85% cuentan, porque la wiki tiene erratas como "Turque Chain". Se comparan los % de daño distintos de la skill (de ataque físico, de energía o de vida) y la recarga. "Menos etapas" = la wiki lista solo algunos de los % que trae thanosvibs: no es una contradicción. La Definitiva de Tier-3 y la Striker no tienen recarga (se cargan con su barra), así que solo se compara su daño.

### Daño distinto (2032)

| Personaje | Uniforme | Slot | Skill | thanosvibs | wiki |
|---|---|---|---|---|---|
| Abomination | Modern | Active 1 | Monster's Rage |  | 125 |
| Abomination | Modern | Active 2 | Gamma Eruption |  | 120 |
| Abomination | Modern | Active 3 | Charged Leap |  | 150 |
| Abomination | Modern | Active 4 | Brute Force Shockwave |  | 110 |
| Abomination | Modern | Active 5 | Gamma Terror Strike |  | 125 |
| Absorbing Man | Fear Itself | Active 1 | Will Breaker |  | 135 |
| Absorbing Man | Fear Itself | Active 2 | Chain Whip |  | 115 |
| Absorbing Man | Fear Itself | Active 3 | Steel Crash |  | 65 |
| Absorbing Man | Fear Itself | Active 4 | Chain Storm |  | 125 |
| Absorbing Man | Fear Itself | Active 5 | Greithoth's Prison |  | 111 |
| Absorbing Man | Fear Itself | Active Ult | Breaker's Crush |  | 145 |
| Absorbing Man | Modern | Active 1 | Wrecking Ball |  | 88 |
| Absorbing Man | Modern | Active 2 | Giant Impact |  | 75 |
| Absorbing Man | Modern | Active 4 | Iron Smash |  | 106 |
| Absorbing Man | Modern | Active 5 | Steel Cage |  | 117 |
| Absorbing Man | Modern | Active Ult | Breaker's Crush |  | 145 |
| Adam Warlock | Infinity Countdown | Active 1 | Soul Wave |  | 77 |
| Adam Warlock | Infinity Countdown | Active 2 | Sacred Strike |  | 107 |
| Adam Warlock | Infinity Countdown | Active 3 | Quantum Explosion |  | 73 |
| Adam Warlock | Infinity Countdown | Active 5 | Universe Warper |  | 48 |
| Adam Warlock | Infinity Countdown | Active Ult | Fate's End |  | 87 |
| Adam Warlock | Marvel Studios' Guardians of the Galaxy 3 | Active Ult | Fate's End |  | 87 |
| Adam Warlock | Modern | Active 1 | Space Boulders |  | 82 |
| Adam Warlock | Modern | Active 2 | Psychokinesis Orbs |  | 97 |
| Adam Warlock | Modern | Active 3 | Space Piercing |  | 144 |
| Adam Warlock | Modern | Active 4 | Cosmic Master |  | 97 |
| Adam Warlock | Modern | Active 5 | Quantum Storm |  | 73 |
| Adam Warlock | Modern | Active Ult | Fate's End |  | 87 |
| Aero | Modern | Active 1 | Whirlwind |  | 84 |
| Aero | Modern | Active 2 | Aero Smash |  | 45 |
| Aero | Modern | Active 3 | Raging Wind |  | 88 |
| Aero | Modern | Active 4 | Wind bomb |  | 102 |
| Aero | Modern | Active 5 | Death Tornado |  | 138 |
| Aero | Modern | Active Ult | Tornado Orb |  | 95 |
| Agent 13 | Modern | Active 1 | Sliding Kick |  | 32 |
| Agent 13 | Modern | Active 2 | Back Flip Attack |  | 64 |
| Agent 13 | Modern | Active 4 | Backup |  | 50 |
| Agent 13 | Modern | Active 5 | Extreme Diversion |  | 60 |
| Agent Venom | Agent Anti-Venom | Active 1 | Symbiote Restraint |  | 70 |
| Agent Venom | Agent Anti-Venom | Active 2 | Venom Lash |  | 60 |
| Agent Venom | Agent Anti-Venom | Active 3 | Thorn Shield |  | 152 |
| Agent Venom | Agent Anti-Venom | Active 4 | Symbiote Bomb |  | 92 |
| Agent Venom | Agent Anti-Venom | Active 5 | Symbiote Rage |  | 140 |
| Agent Venom | Agent Anti-Venom | Active Ult | Just Bombardment |  | 130 |
| Agent Venom | All-New, All-Different | Active 1 | Symbiote Restraint |  | 70 |
| Agent Venom | All-New, All-Different | Active 2 | Venom Lash |  | 60 |
| Agent Venom | All-New, All-Different | Active 3 | Thorn Shield |  | 152 |
| Agent Venom | All-New, All-Different | Active 4 | Venom Swing |  | 74 |
| Agent Venom | All-New, All-Different | Active 5 | Symbiote Rage |  | 140 |
| Agent Venom | All-New, All-Different | Active Ult | Just Bombardment |  | 130 |
| Agent Venom | Classic | Active 1 | Symbiote Strike |  | 80 |
| Agent Venom | Classic | Active 2 | Anomalous Tactics |  | 65 |
| Agent Venom | Classic | Active 3 | Salvo |  | 50 |
| Agent Venom | Classic | Active 4 | Expert's Touch |  | 80 |
| Agent Venom | Classic | Active 5 | Battlefield Outlaw |  | 50 |
| Agent Venom | Classic | Active Ult | Just Bombardment |  | 130 |
| Agent Venom | Guardians of the Galaxy | Active 1 | Symbiote Uppercut |  | 80 |
| Agent Venom | Guardians of the Galaxy | Active 2 | Symbiote Dropkick |  | 70 |
| Agent Venom | Guardians of the Galaxy | Active 3 | Symbiote Hammering |  | 70 |
| Agent Venom | Guardians of the Galaxy | Active 4 | Expert's Touch |  | 72 |
| Agent Venom | Guardians of the Galaxy | Active 5 | Klyntar Fire |  | 100 |
| Agent Venom | Guardians of the Galaxy | Active Ult | Just Bombardment |  | 130 |
| America Chavez | Ultimates | Active 1 | Stars and Stripes |  | 115 |
| America Chavez | Ultimates | Active 2 | Smash Kick |  | 126 |
| America Chavez | Ultimates | Active 4 | Dimension Drop |  | 88 |
| America Chavez | Ultimates | Active 5 | Star Shower |  | 78 |
| America Chavez | Ultimates | Active Ult | Shooting Star Attack |  | 100 |
| Ancient One | Modern | Active 1 | Mystic Discharge |  | 75 |
| Ancient One | Modern | Active 2 | Mystic Energy |  | 159 |
| Ancient One | Modern | Active 5 | Ancient Enchantment |  | 129 |
| Ancient One | Modern | Active Ult | Waking Truth |  | 105 |
| Angel | All-New X-Men | Active 1 | Wing Rush |  | 85 |
| Angel | All-New X-Men | Active 2 | Feather Assault |  | 110 |
| Angel | All-New X-Men | Active 3 | Holy Blade |  | 100 |
| Angel | All-New X-Men | Active 4 | Steel Wings |  | 125 |
| Angel | All-New X-Men | Active 5 | Luminous Blast |  | 130 |
| Angel | All-New X-Men | Active Ult | Angel's Advent |  | 52 |
| Angel | Fallen One | Active Ult | Angel's Advent |  | 52 |
| Angel | Modern | Active 1 | Flying Feathers |  | 74 |
| Angel | Modern | Active 2 | High Speed Flying |  | 97 |
| Angel | Modern | Active 3 | Wing Shield |  | 122 |
| Angel | Modern | Active 4 | Flapping Feathers |  | 100 |
| Angel | Modern | Active 5 | Angel's Wing |  | 64 |
| Angel | Modern | Active Ult | Angel's Advent |  | 52 |
| Angela | Modern | Active 1 | Angel's War Rage |  | 54 |
| Angela | Modern | Active 2 | Blades of Ichor |  | 137 |
| Angela | Modern | Active 3 | Sword Blow |  | 42 |
| Angela | Modern | Active 4 | Avenging Angel |  | 29 |
| Angela | Modern | Active 5 | Entangle |  | 24 |
| Ant-Man | Marvel Studios' Ant-Man | Active Ult | Maximum Size |  | 172 |
| Ant-Man | Marvel Studios' Ant-Man and the Wasp | Active Ult | Maximum Size |  | 172 |
| Ant-Man | Marvel Studios' Avengers: Endgame | Active Ult | Maximum Size |  | 172 |
| Ant-Man | Marvel Studios' Captain America: Civil War | Active Ult | Maximum Size |  | 172 |
| Ant-Man | Modern | Active Ult | Maximum Size |  | 172 |
| Ant-Man | Team Suit | Active 2 | Speeding Bullet |  | 101 |
| Ant-Man | Team Suit | Active 4 | Flying Rush |  | 72 |
| Ant-Man | Team Suit | Active 5 | Pym Discs |  | 172 |
| Ant-Man | Team Suit | Active Ult | Maximum Size |  | 172 |
| Anti-Man | All-New, All-Different | Active 1 | Anti-Matter Barrier |  | 139 |
| Anti-Man | All-New, All-Different | Active 2 | Anti-Bomb |  | 36 |
| Anti-Man | All-New, All-Different | Active 3 | Explosive Strike |  | 41 |
| Anti-Man | All-New, All-Different | Active 4 | Anti-Blast |  | 50 |
| Anti-Man | All-New, All-Different | Active 5 | Anti-Matter Storm |  | 151 |
| Apocalypse | Age of Apocalypse | Active 1 | Weapon of War |  | 72 |
| Apocalypse | Age of Apocalypse | Active 2 | Emperor’s Hand |  | 146 |
| Apocalypse | Age of Apocalypse | Active 3 | Impending Doom |  | 110 |
| Apocalypse | Age of Apocalypse | Active 4 | Fist of Judgment |  | 178 |
| Apocalypse | Age of Apocalypse | Active 5 | Fear Fragment |  | 151 |
| Apocalypse | Age of Apocalypse | Active Ult | Armageddon |  | 180 |
| Arachknight | Arachknight 2099 | Active 1 | Spider's Revenge |  | 70 |
| Arachknight | Arachknight 2099 | Active 2 | Nimble Raid |  | 150 |
| Arachknight | Arachknight 2099 | Active 3 | Personality Assault |  | 70 |
| Arachknight | Arachknight 2099 | Active 4 | Shuriken Storm |  | 10 |
| Arachknight | Arachknight 2099 | Active Ult | Web-Tsunami |  | 150 |
| Arachknight | Infinity Warps | Active 1 | Web Shuriken |  | 51 |
| Arachknight | Infinity Warps | Active 2 | Shuriken Snare |  | 125 |
| Arachknight | Infinity Warps | Active 3 | Webchaku |  | 92 |
| Arachknight | Infinity Warps | Active 4 | Spider Bombard |  | 58 |
| Arachknight | Infinity Warps | Active 5 | Arachnid Charge |  | 172 |
| Arachknight | Infinity Warps | Active Ult | Web-Tsunami |  | 150 |
| Ares | Modern | Active 1 | Noble Blow |  | 73 |
| Ares | Modern | Active 2 | Armed Suppression |  | 87 |
| Ares | Modern | Active 3 | War Throw |  | 123 |
| Ares | Modern | Active 4 | Axe Shockwave |  | 135 |
| Ares | Modern | Active 5 | Weapon Master's Rage |  | 96 |
| Ares | Modern | Active Ult | Final Avenging Strike |  | 120 |
| Baron Mordo | Classic | Active 1 | Energy Sphere |  | 90 |
| Baron Mordo | Classic | Active 2 | Energy Whip |  | 84 |
| Baron Mordo | Classic | Active 3 | Energy Shock |  | 115 |
| Baron Mordo | Classic | Active 4 | Seeking Spear |  | 134 |
| Baron Mordo | Classic | Active 5 | Flame Pillar |  | 75 |
| Baron Mordo | Classic | Active Ult | Magic Judgment |  | 120 |
| Baron Zemo | Modern | Active 1 | Blade Shot |  | 90 |
| Baron Zemo | Modern | Active 2 | Grenade Spin |  | 65 |
| Baron Zemo | Modern | Active 3 | Villainous Stab |  | 130 |
| Baron Zemo | Modern | Active 4 | Double Pistol Assault |  | 55 |
| Baron Zemo | Modern | Active 5 | Wrathful Slice |  | 138 |
| Beast | Age of Apocalypse | Active 1 | Wild Dash |  | 83 |
| Beast | Age of Apocalypse | Active 3 | Wild Beast |  | 102 |
| Beast | Age of Apocalypse | Active 4 | Brains and Brawn |  | 20 |
| Beast | Age of Apocalypse | Active 5 | Stars and Garters! |  | 162 |
| Beast | Age of Apocalypse | Active Ult | Hunter's Chase |  | 150 |
| Beast | All-New X-Men | Active 1 | Hunting Dash |  | 70 |
| Beast | All-New X-Men | Active 2 | Shock Grenade |  | 50 |
| Beast | All-New X-Men | Active 3 | Power Liberation |  | 120 |
| Beast | All-New X-Men | Active 4 | Perfect Operation |  | 125 |
| Beast | All-New X-Men | Active 5 | Instinctual Attack |  | 95 |
| Beast | All-New X-Men | Active Ult | Hunter's Chase |  | 150 |
| Beast | Classic | Active 1 | Wild Dash |  | 132 |
| Beast | Classic | Active 3 | Wild Beast |  | 102 |
| Beast | Classic | Active 4 | Brains and Brawn |  | 20 |
| Beast | Classic | Active 5 | Stars and Garters! |  | 162 |
| Beast | Classic | Active Ult | Hunter's Chase |  | 150 |
| Beast | Marvel Animation's X-Men '97 | Active Ult | Hunter's Chase |  | 150 |
| Beast | Uncanny X-Men | Active 1 | Wild Dash |  | 83 |
| Beast | Uncanny X-Men | Active 2 | Roaring Flurry |  | 182 |
| Beast | Uncanny X-Men | Active 3 | Wild Beast |  | 102 |
| Beast | Uncanny X-Men | Active 4 | Brains and Brawn |  | 20 |
| Beast | Uncanny X-Men | Active 5 | Stars and Garters! |  | 162 |
| Beast | Uncanny X-Men | Active Ult | Hunter's Chase |  | 150 |
| Beta Ray Bill | Modern | Active 1 | Ground Breaker |  | 30 |
| Beta Ray Bill | Modern | Active 2 | Thunderbolt Swing |  | 31 |
| Beta Ray Bill | Modern | Active 3 | Hammer Storm |  | 79 |
| Beta Ray Bill | Modern | Active 4 | Stormbreaker Strike |  | 72 |
| Beta Ray Bill | Modern | Active 5 | Beta Ray Storm |  | 103 |
| Beta Ray Bill | Modern | Active Ult | Might of Uru |  | 128 |
| Bishop | Disassembled | Active 1 | Future Tactics |  | 85 |
| Bishop | Disassembled | Active 2 | Punishment |  | 93 |
| Bishop | Disassembled | Active 3 | Revenge Shot |  | 220 |
| Bishop | Disassembled | Active 4 | Energy Discharge |  | 171 |
| Bishop | Disassembled | Active 5 | Energy Assault |  | 254 |
| Bishop | Disassembled | Active Ult | Tables Turn |  | 150 |
| Bishop | Marvel Animation's X-Men '97 | Active Ult | Tables Turn |  | 150 |
| Black Bolt | All-New, All-Different | Active 1 | Electron Channeling |  | 197 |
| Black Bolt | All-New, All-Different | Active 2 | Anti-gravitational Dash |  | 34 |
| Black Bolt | All-New, All-Different | Active 3 | Power Word |  | 67 |
| Black Bolt | All-New, All-Different | Active 4 | Brutal Whisper |  | 74 |
| Black Bolt | All-New, All-Different | Active 5 | Quasi-Sonic Scream |  | 170 |
| Black Bolt | All-New, All-Different | Active Ult | Fury of the Midnight King |  | 135 |
| Black Bolt | Fallen Soul | Active 1 | Violent Blow |  | 70 |
| Black Bolt | Fallen Soul | Active 2 | Steel Wing Slice |  | 77 |
| Black Bolt | Fallen Soul | Active 3 | Black Wrath Beam |  | 70 |
| Black Bolt | Fallen Soul | Active 4 | Cry of Destruction |  | 111 |
| Black Bolt | Fallen Soul | Active 5 | End Roar |  | 135 |
| Black Bolt | Fallen Soul | Active Ult | Fallen King's Scream |  | 150 |
| Black Bolt | Inhumans: Attilan Rising | Active 1 | Electron Channeling |  | 197 |
| Black Bolt | Inhumans: Attilan Rising | Active 2 | King's Order |  | 50 |
| Black Bolt | Inhumans: Attilan Rising | Active 3 | Power Word |  | 67 |
| Black Bolt | Inhumans: Attilan Rising | Active 4 | Brutal Whisper |  | 74 |
| Black Bolt | Inhumans: Attilan Rising | Active 5 | Quasi-Sonic Scream |  | 170 |
| Black Bolt | Inhumans: Attilan Rising | Active Ult | Fury of the Midnight King |  | 135 |
| Black Bolt | Marvels X | Active 1 | Inhuman Blow |  | 85 |
| Black Bolt | Marvels X | Active 2 | Steel Wing Slice |  | 42 |
| Black Bolt | Marvels X | Active 3 | Electron Strike |  | 60 |
| Black Bolt | Marvels X | Active 5 | Roar of Doom |  | 150 |
| Black Bolt | Marvels X | Active Ult | Fury of the Midnight King |  | 135 |
| Black Bolt | Modern | Active 1 | Electron Channeling |  | 197 |
| Black Bolt | Modern | Active 2 | Anti-gravitational Dash |  | 34 |
| Black Bolt | Modern | Active 3 | Power Word |  | 67 |
| Black Bolt | Modern | Active 4 | Brutal Whisper |  | 74 |
| Black Bolt | Modern | Active 5 | Quasi-Sonic Scream |  | 170 |
| Black Bolt | Modern | Active Ult | Fury of the Midnight King |  | 135 |
| Black Bolt | War of Kings | Active Ult | Fallen King's Scream |  | 150 |
| Black Cat | Modern | Active 1 | Cat Scratch |  | 68 |
| Black Cat | Modern | Active 2 | Acrobatic Kick |  | 156 |
| Black Cat | Modern | Active 4 | Cat-Hunt |  | 167 |
| Black Cat | Modern | Active 5 | Cat Lash |  | 216 |
| Black Dwarf | Infinity | Active 1 | Axe Lunge |  | 117 |
| Black Dwarf | Infinity | Active 2 | Executioner |  | 158 |
| Black Dwarf | Infinity | Active 3 | Axe Slam |  | 90 |
| Black Dwarf | Infinity | Active 4 | Wind Blade |  | 96 |
| Black Dwarf | Infinity | Active 5 | Eviscerator |  | 344 |
| Black Dwarf | Infinity | Active Ult | Culling Slice |  | 160 |
| Black Panther | Modern | Active 1 | Energy Spear |  | 148 |
| Black Panther | Modern | Active 3 | Energy Dagger |  | 136 |
| Black Panther | Modern | Active 4 | Essence of the Panther |  | 71 |
| Black Widow | Avengers 3099 | Active 1 | Land Mine Toss |  | 20 |
| Black Widow | Avengers 3099 | Active 2 | Rolling Fire |  | 102 |
| Black Widow | Avengers 3099 | Active 3 | Tonfa Beatdown |  | 44 |
| Black Widow | Avengers 3099 | Active 4 | Hologram Explosion |  | 56 |
| Black Widow | Avengers 3099 | Active 5 | Relentless Assault |  | 103 |
| Black Widow | Avengers 3099 | Active Ult | Mission Complete |  | 135 |
| Black Widow | Avengers: Age of Ultron | Active Ult | Mission Complete |  | 135 |
| Black Widow | Golden Gate Vigilante | Active 1 | Overpower Shot |  | 85 |
| Black Widow | Golden Gate Vigilante | Active 2 | Aerial Chain |  | 65 |
| Black Widow | Golden Gate Vigilante | Active 3 | Widow's Shock |  | 145 |
| Black Widow | Golden Gate Vigilante | Active 4 | Red Fog |  | 105 |
| Black Widow | Golden Gate Vigilante | Active 5 | Turbo Boost |  | 100 |
| Black Widow | Golden Gate Vigilante | Active Ult | Mission Complete |  | 135 |
| Black Widow | Marvel Studios' Avengers: Endgame | Active Ult | Mission Complete |  | 135 |
| Black Widow | Marvel Studios' Avengers: Infinity War | Active Ult | Mission Complete |  | 135 |
| Black Widow | Marvel Studios' Black Widow | Active Ult | Mission Complete |  | 135 |
| Black Widow | Marvel Studios' Black Widow (Snow Suit) | Active Ult | Mission Complete |  | 135 |
| Black Widow | Marvel Studios' Captain America: Civil War | Active Ult | Mission Complete |  | 135 |
| Black Widow | Secret Wars: 2099 | Active 1 | Widow's Bite |  | 174 |
| Black Widow | Secret Wars: 2099 | Active 2 | Acrobatic Assault |  | 52 |
| Black Widow | Secret Wars: 2099 | Active 3 | Pistol Strafe |  | 49 |
| Black Widow | Secret Wars: 2099 | Active 4 | Systema |  | 95 |
| Black Widow | Secret Wars: 2099 | Active 5 | Coup de Grâce |  | 86 |
| Black Widow | Secret Wars: 2099 | Active Ult | Mission Complete |  | 135 |
| Black Widow | Team Suit | Active 1 | Widow's Bite |  | 174 |
| Black Widow | Team Suit | Active 2 | Acrobatic Assault |  | 52 |
| Black Widow | Team Suit | Active 3 | Riposte |  | 73 |
| Black Widow | Team Suit | Active 4 | Repression Blow |  | 158 |
| Black Widow | Team Suit | Active 5 | Coup de Grâce |  | 86 |
| Black Widow | Team Suit | Active Ult | Mission Complete |  | 135 |
| Black Widow | The Avengers | Active 1 | Widow's Bite |  | 174 |
| Black Widow | The Avengers | Active 2 | Acrobatic Assault |  | 52 |
| Black Widow | The Avengers | Active 3 | Pistol Strafe |  | 49 |
| Black Widow | The Avengers | Active 4 | Systema |  | 95 |
| Black Widow | The Avengers | Active 5 | Coup de Grâce |  | 86 |
| Black Widow | The Avengers | Active Ult | Mission Complete |  | 135 |
| Black Widow | Venomous | Active Ult | Mission Complete |  | 135 |
| Blade | 70's Classic | Active 1 | Sword Edge |  | 77 |
| Blade | 70's Classic | Active 2 | Sword of Storm |  | 50 |
| Blade | 70's Classic | Active 4 | Blood Haze |  | 174 |
| Blade | 70's Classic | Active 5 | Hemorrhage |  | 42 |
| Blade | Avengers | Active 1 | Dhampir Slice |  | 52 |
| Blade | Avengers | Active 2 | Blood Dance |  | 56 |
| Blade | Avengers | Active 3 | Stake Fire |  | 81 |
| Blade | Avengers | Active 4 | Bullet Rampage |  | 159 |
| Blade | Avengers | Active 5 | Hunter's Revenge |  | 111 |
| Blade | Modern | Active 1 | Sword Edge |  | 77 |
| Blade | Modern | Active 2 | Sword of Storm |  | 50 |
| Blade | Modern | Active 4 | Blood Haze |  | 174 |
| Blade | Modern | Active 5 | Hemorrhage |  | 42 |
| Blade | Vampire Slayer | Active 1 | Dhampir Slice |  | 52 |
| Blade | Vampire Slayer | Active 2 | Close Combat Crash |  | 100 |
| Blade | Vampire Slayer | Active 3 | Stake Fire |  | 81 |
| Blade | Vampire Slayer | Active 4 | Shotgun Tumble |  | 110 |
| Blade | Vampire Slayer | Active 5 | Dhampir Domination |  | 110 |
| Blue Dragon | Modern | Active 1 | Sky Slice |  | 92 |
| Blue Dragon | Modern | Active 2 | Blue Aura Slash |  | 51 |
| Blue Dragon | Modern | Active 3 | Draconic Restraint |  | 88 |
| Blue Dragon | Modern | Active 4 | Spear Whip Strike |  | 103 |
| Blue Dragon | Modern | Active 5 | Fury of the Dragon |  | 106 |
| Blue Dragon | Modern | Active Ult | Celestial Judgment |  | 130 |
| Blue Dragon | Modern | Striker Skill | Dragon's Roar |  | 1000 |
| Blue Dragon | Moon Temple Defenders | Active 1 | Sky Slice |  | 92 |
| Blue Dragon | Moon Temple Defenders | Active 2 | Blue Aura Slash |  | 51 |
| Blue Dragon | Moon Temple Defenders | Active 3 | Spear of Courage |  | 100 |
| Blue Dragon | Moon Temple Defenders | Active 4 | Sky Split |  | 100 |
| Blue Dragon | Moon Temple Defenders | Active 5 | Dragon's Lightning |  | 85 |
| Blue Dragon | Moon Temple Defenders | Active Ult | Celestial Judgment |  | 130 |
| Blue Dragon | Moon Temple Defenders | Striker Skill | Dragon's Roar |  | 1000 |
| Blue Marvel | Ultimates | Active 1 | Marvel Explosion |  | 64 |
| Blue Marvel | Ultimates | Active 2 | Blue Bomber |  | 79 |
| Blue Marvel | Ultimates | Active 3 | Marvel Punch |  | 153 |
| Blue Marvel | Ultimates | Active 4 | Magnificent Beam |  | 95 |
| Blue Marvel | Ultimates | Active 5 | Anti-Matter Burst |  | 105 |
| Blue Marvel | Ultimates | Active Ult | Cosmic Break |  | 100 |
| Bullseye | Modern | Active 1 | Trick of Card |  | 70 |
| Bullseye | Modern | Active 2 | Storm of Sword |  | 100 |
| Bullseye | Modern | Active 4 | Card Storm |  | 28 |
| Bullseye | Modern | Active 5 | Madness Knife |  | 181 |
| Bullseye | Modern | Active Ult | Dark Precision Destruction |  | 80 |
| Cable | Modern | Active 1 | Annihilation |  | 80 |
| Cable | Modern | Active 2 | Calling Providence |  | 65 |
| Cable | Modern | Active 3 | Meditation of Askani |  | 138 |
| Cable | Modern | Active 4 | Free Fire |  | 158 |
| Cable | Modern | Active 5 | Plasma Shower |  | 45 |
| Cable | Modern | Active Ult | Future Salvation |  | 125 |
| Captain America | Avengers 3099 | Active 1 | Shield Slam |  | 152 |
| Captain America | Avengers 3099 | Active 2 | Guardian Strike |  | 143 |
| Captain America | Avengers 3099 | Active 3 | Shield of Judgment |  | 280 |
| Captain America | Avengers 3099 | Active 4 | Ravaging Shield |  | 154 |
| Captain America | Avengers 3099 | Active 5 | Intrepid Sonic Charge |  | 172 |
| Captain America | Avengers 3099 | Active Ult | Heroic Charge |  | 100 |
| Captain America | Avengers: Age of Ultron | Active Ult | Heroic Charge |  | 100 |
| Captain America | Back to Basics | Active 1 | Shield Slam |  | 65 |
| Captain America | Back to Basics | Active 2 | Hero's Fist |  | 65 |
| Captain America | Back to Basics | Active 3 | Shield Counterattack |  | 150 |
| Captain America | Back to Basics | Active 4 | Iron Support |  | 120 |
| Captain America | Back to Basics | Active 5 | Leaping Smash |  | 110 |
| Captain America | Back to Basics | Active Ult | Heroic Charge |  | 100 |
| Captain America | Enter the Phoenix | Active 2 | Rough Advance |  | 75 |
| Captain America | Enter the Phoenix | Active 4 | Ravaging Shield |  | 100 |
| Captain America | Enter the Phoenix | Active 5 | Phoenix Slam |  | 110 |
| Captain America | Enter the Phoenix | Active Ult | Heroic Charge |  | 100 |
| Captain America | Galactic Talon | Active Ult | Heroic Charge |  | 100 |
| Captain America | Hydra Supreme | Active 1 | Corrupted Laser |  | 46 |
| Captain America | Hydra Supreme | Active 2 | Rough Advance |  | 75 |
| Captain America | Hydra Supreme | Active 3 | Shield Slam |  | 146 |
| Captain America | Hydra Supreme | Active 4 | Hydra Blast |  | 100 |
| Captain America | Hydra Supreme | Active 5 | Cosmic Dispersal |  | 131 |
| Captain America | Hydra Supreme | Active Ult | Heroic Charge |  | 100 |
| Captain America | Marvel NOW! | Active 1 | Shield Throw |  | 85 |
| Captain America | Marvel NOW! | Active 2 | Valor |  | 142 |
| Captain America | Marvel NOW! | Active 3 | Shield of Valor |  | 168 |
| Captain America | Marvel NOW! | Active 4 | Shield Strike |  | 211 |
| Captain America | Marvel NOW! | Active 5 | Heroic Fury |  | 85 |
| Captain America | Marvel NOW! | Active Ult | Heroic Charge |  | 100 |
| Captain America | Marvel Studios' Avengers: Endgame | Active 2 | Rough Advance |  | 75 |
| Captain America | Marvel Studios' Avengers: Endgame | Active 3 | Shield Slam |  | 146 |
| Captain America | Marvel Studios' Avengers: Endgame | Active Ult | Heroic Charge |  | 100 |
| Captain America | Marvel Studios' Avengers: Infinity War | Active 2 | Rough Advance |  | 75 |
| Captain America | Marvel Studios' Avengers: Infinity War | Active Ult | Heroic Charge |  | 100 |
| Captain America | Marvel Studios' Captain America: Civil War | Active Ult | Heroic Charge |  | 100 |
| Captain America | Marvel Studios' Captain America: The Winter Soldier | Active Ult | Heroic Charge |  | 100 |
| Captain America | Secret Wars: 2099 | Active 1 | Shield Throw |  | 73 |
| Captain America | Secret Wars: 2099 | Active 2 | Valor |  | 142 |
| Captain America | Secret Wars: 2099 | Active 3 | Ready for Battle |  | 208 |
| Captain America | Secret Wars: 2099 | Active 4 | Shield Strike |  | 197 |
| Captain America | Secret Wars: 2099 | Active 5 | Heroic Fury |  | 85 |
| Captain America | Secret Wars: 2099 | Active Ult | Heroic Charge |  | 100 |
| Captain America | Team Suit | Active 1 | Worthy Uppercut |  | 51 |
| Captain America | Team Suit | Active 2 | Rough Advance |  | 75 |
| Captain America | Team Suit | Active 3 | Shield Slam |  | 146 |
| Captain America | Team Suit | Active 4 | Captain's Hammer |  | 107 |
| Captain America | Team Suit | Active 5 | Mjolnir's Justice |  | 161 |
| Captain America | Team Suit | Active Ult | Heroic Charge |  | 100 |
| Captain America | The Avengers | Active 1 | Shield Throw |  | 73 |
| Captain America | The Avengers | Active 2 | Valor |  | 142 |
| Captain America | The Avengers | Active 3 | Ready for Battle |  | 208 |
| Captain America | The Avengers | Active 4 | Shield Strike |  | 197 |
| Captain America | The Avengers | Active 5 | Heroic Fury |  | 85 |
| Captain America | The Avengers | Active Ult | Heroic Charge |  | 100 |
| Captain America | What If... Zombies?! | Active 1 | Shield Slam |  | 65 |
| Captain America | What If... Zombies?! | Active 2 | Ravenous Rage |  | 180 |
| Captain America | What If... Zombies?! | Active 3 | Unstoppable Hunger |  | 90 |
| Captain America | What If... Zombies?! | Active 4 | Zombie Charge |  | 110 |
| Captain America | What If... Zombies?! | Active 5 | You've Done Enough, Captain |  | 60 |
| Captain America | What If... Zombies?! | Active Ult | Heroic Charge |  | 100 |
| Captain America (Sharon Rogers) | Captain America 75th Anniversary | Active 1 | Riposte Strike |  | 72 |
| Captain America (Sharon Rogers) | Captain America 75th Anniversary | Active 2 | Sky Dragoon |  | 121 |
| Captain America (Sharon Rogers) | Captain America 75th Anniversary | Active 3 | Javelin Blast |  | 231 |
| Captain America (Sharon Rogers) | Captain America 75th Anniversary | Active 4 | Paladin Blast |  | 88 |
| Captain America (Sharon Rogers) | Captain America 75th Anniversary | Active 5 | Freedom Strike |  | 123 |
| Captain America (Sharon Rogers) | Captain America 75th Anniversary | Active Ult | Legendary Defender |  | 87 |
| Captain Marvel | Modern | Active 1 | Mighty Straight |  | 151 |
| Captain Marvel | Modern | Active 2 | Backflip Blast |  | 101 |
| Captain Marvel | Modern | Active 3 | Photon Blast |  | 58 |
| Captain Marvel | Modern | Active 4 | Binary Explosion |  | 240 |
| Captain Marvel | Modern | Active Ult | Binary Break |  | 136 |
| Carnage | Absolute Carnage | Active 1 | Red Execution |  | 50 |
| Carnage | Absolute Carnage | Active 2 | Raging Thorns |  | 55 |
| Carnage | Absolute Carnage | Active 3 | Ruthless Slaughter |  | 125 |
| Carnage | Absolute Carnage | Active 4 | Pool of Madness |  | 88 |
| Carnage | Absolute Carnage | Active 5 | Wings of Domination |  | 133 |
| Carnage | Absolute Carnage | Active Ult | Absolute Madness |  | 160 |
| Carnage | All-New, All-Different | Active 1 | Weapon Manipulation |  | 124 |
| Carnage | All-New, All-Different | Active 2 | Devouring Maniac |  | 90 |
| Carnage | All-New, All-Different | Active 3 | Camouflage Strike |  | 104 |
| Carnage | All-New, All-Different | Active 4 | Carnage Strike |  | 92 |
| Carnage | All-New, All-Different | Active 5 | Insanity Strike |  | 99 |
| Carnage | All-New, All-Different | Active Ult | Absolute Madness |  | 160 |
| Carnage | Fallen Soul | Active 1 | Strike of Domination |  | 70 |
| Carnage | Fallen Soul | Active 2 | Revenge Blow |  | 70 |
| Carnage | Fallen Soul | Active 3 | Blood Tentacles |  | 80 |
| Carnage | Fallen Soul | Active 4 | Pool of Madness |  | 100 |
| Carnage | Fallen Soul | Active 5 | Rampage of Madness |  | 100 |
| Carnage | Fallen Soul | Active Ult | Absolute Madness |  | 160 |
| Carnage | Superior Carnage | Active 1 | Carnage Slash |  | 50 |
| Carnage | Superior Carnage | Active 2 | Symbiote Shuriken |  | 70 |
| Carnage | Superior Carnage | Active 3 | Carnage Charge |  | 100 |
| Carnage | Superior Carnage | Active 4 | Sea ​​Of ​​Slaughter |  | 90 |
| Carnage | Superior Carnage | Active 5 | Carnage Flame |  | 198 |
| Carnage | Superior Carnage | Active Ult | Absolute Madness |  | 160 |
| Clea | Modern | Active 1 | Mystic Radiance |  | 81 |
| Clea | Modern | Active 2 | Mystic Dragon |  | 67 |
| Clea | Modern | Active 4 | Mystic Storm |  | 64 |
| Clea | Modern | Active Ult | Mystic Storm |  | 64 |
| Colossus | Modern | Active 1 | Hammer Blow |  | 165 |
| Colossus | Modern | Active 2 | Steel Fist |  | 140 |
| Colossus | Modern | Active 3 | Massive Blow |  | 150 |
| Colossus | Modern | Active 4 | Rough Advance |  | 92 |
| Colossus | Modern | Active 5 | Metallic Maelstrom |  | 105 |
| Colossus | Modern | Active Ult | Steel Hurricane |  | 120 |
| Corvus Glaive | Infinity | Active 1 | Boogeyman |  | 124 |
| Corvus Glaive | Infinity | Active 2 | Pain Wheel |  | 115 |
| Corvus Glaive | Infinity | Active 3 | Piercing Strike |  | 104 |
| Corvus Glaive | Infinity | Active 5 | Peek-a-Boo |  | 124 |
| Crescent | Modern | Active 1 | Half-Moon Stance |  | 52 |
| Crescent | Modern | Active 2 | Moon Taunt |  | 210 |
| Crescent | Modern | Active 3 | Guardian Strike |  | 37 |
| Crescent | Modern | Active 4 | Moon Rush |  | 61 |
| Crescent | Modern | Active 5 | Temple Guardian |  | 140 |
| Crescent | Modern | Active Ult | Moonlight Shockwave |  | 171 |
| Crossbones | Marvel Studios' Captain America: Civil War | Active 1 | Gauntlet Punch |  | 128 |
| Crossbones | Marvel Studios' Captain America: Civil War | Active 2 | Hitman |  | 115 |
| Crossbones | Marvel Studios' Captain America: Civil War | Active 3 | Air Combo |  | 97 |
| Crossbones | Marvel Studios' Captain America: Civil War | Active 4 | Specialist |  | 58 |
| Crossbones | Marvel Studios' Captain America: Civil War | Active 5 | Air Strike |  | 185 |
| Crystal | All-New, All-Different | Active 1 | Cyclone |  | 37 |
| Crystal | All-New, All-Different | Active 2 | Flame Manipulation |  | 51 |
| Crystal | All-New, All-Different | Active 3 | Waterspout |  | 61 |
| Crystal | All-New, All-Different | Active 4 | Elemental Fusion |  | 106 |
| Crystal | All-New, All-Different | Active 5 | Veil of The Earth |  | 120 |
| Cyclops | Age of Apocalypse | Active 1 | Laser Beam |  | 58 |
| Cyclops | Age of Apocalypse | Active 2 | Laser Cutter |  | 66 |
| Cyclops | Age of Apocalypse | Active 3 | Laser Point Strike |  | 120 |
| Cyclops | Age of Apocalypse | Active 4 | Optic Blast |  | 65 |
| Cyclops | Age of Apocalypse | Active 5 | Optic Barrage |  | 90 |
| Cyclops | Age of Apocalypse | Active Ult | Rays of Ruin |  | 153 |
| Cyclops | Classic | Active 1 | Laser Beam |  | 58 |
| Cyclops | Classic | Active 2 | Laser Cutter |  | 66 |
| Cyclops | Classic | Active 3 | Laser Point Strike |  | 120 |
| Cyclops | Classic | Active 4 | Optic Blast |  | 200 |
| Cyclops | Classic | Active 5 | Optic Barrage |  | 90 |
| Cyclops | Classic | Active Ult | Rays of Ruin |  | 153 |
| Cyclops | Marvel Animation's X-Men '97 | Active Ult | Rays of Ruin |  | 153 |
| Cyclops | Marvel NOW! | Active 1 | Laser Beam |  | 58 |
| Cyclops | Marvel NOW! | Active 2 | Laser Cutter |  | 66 |
| Cyclops | Marvel NOW! | Active 3 | Laser Point Strike |  | 120 |
| Cyclops | Marvel NOW! | Active 4 | Optic Blast |  | 125 |
| Cyclops | Marvel NOW! | Active 5 | Optic Barrage |  | 90 |
| Cyclops | Marvel NOW! | Active Ult | Rays of Ruin |  | 153 |
| Cyclops | Modern | Active 1 | Blazing Kick |  | 55 |
| Cyclops | Modern | Active 3 | Optic Rain |  | 180 |
| Cyclops | Modern | Active 4 | X-Combination |  | 90 |
| Cyclops | Modern | Active 5 | Ties of Fate |  | 100 |
| Cyclops | Modern | Active Ult | Rays of Ruin |  | 153 |
| Cyclops | Phoenix Five | Active 1 | Blazing Kick |  | 55 |
| Cyclops | Phoenix Five | Active 2 | Phoenix Punch |  | 68 |
| Cyclops | Phoenix Five | Active 3 | Laser Wing Strike |  | 156 |
| Cyclops | Phoenix Five | Active 4 | Optic Blast |  | 125 |
| Cyclops | Phoenix Five | Active 5 | Final Phoenix Beam |  | 155 |
| Cyclops | Phoenix Five | Active Ult | Rays of Ruin |  | 153 |
| Daisy Johnson | Marvel Studios' Agents of S.H.I.E.L.D. | Active 1 | Pulse Punch |  | 57 |
| Daisy Johnson | Marvel Studios' Agents of S.H.I.E.L.D. | Active 2 | A Real Stunner |  | 81 |
| Daisy Johnson | Marvel Studios' Agents of S.H.I.E.L.D. | Active 4 | Vibrations |  | 100 |
| Daisy Johnson | Marvel Studios' Agents of S.H.I.E.L.D. | Active 5 | Quake |  | 106 |
| Daken | Modern | Active 1 | Claw Pierce |  | 130 |
| Daken | Modern | Active 2 | Drill Dive |  | 110 |
| Daken | Modern | Active 4 | Mongrel Rush |  | 155 |
| Daken | Modern | Active 5 | Slaughter Slice |  | 140 |
| Daredevil | Modern | Active 1 | Billy Club Shot |  | 81 |
| Daredevil | Modern | Active 2 | Blind Strike |  | 79 |
| Daredevil | Modern | Active 3 | Club Swing |  | 98 |
| Daredevil | Modern | Active 4 | Staff Splash |  | 38 |
| Daredevil | Modern | Active 5 | Blind Sided |  | 57 |
| Daredevil | Modern | Active Ult | Final Punishment |  | 220 |
| Darkhawk | Modern | Active 1 | Raptor Slash |  | 90 |
| Darkhawk | Modern | Active 2 | Shi'Ar Strike |  | 100 |
| Darkhawk | Modern | Active 3 | Amulet Explosion |  | 115 |
| Darkhawk | Modern | Active 4 | Spinning Wing Slice |  | 85 |
| Darkhawk | Modern | Active 5 | Darkhawk Beam |  | 95 |
| Dazzler | Modern | Active 1 | Brilliant Sphere |  | 55 |
| Dazzler | Modern | Active 2 | Flash Explosion |  | 88 |
| Dazzler | Modern | Active 3 | Disco Spin |  | 100 |
| Dazzler | Modern | Active 4 | Rainbow Roller Dash |  | 85 |
| Dazzler | Modern | Active 5 | Showstopper |  | 95 |
| Deadpool | Modern | Active 1 | Chimichangas!!! |  | 64 |
| Deadpool | Modern | Active 2 | Love the Smell of Gunpowder |  | 50 |
| Deadpool | Modern | Active 3 | Cool Finale |  | 44 |
| Deadpool | Modern | Active 4 | Quick Work |  | 188 |
| Deadpool | Modern | Active 5 | Dramatic Scene |  | 74 |
| Deathlok | Marvel Studios' Agents of S.H.I.E.L.D. | Active 1 | Tactical Shoot-out |  | 60 |
| Deathlok | Marvel Studios' Agents of S.H.I.E.L.D. | Active 2 | Cover Fire |  | 20 |
| Deathlok | Marvel Studios' Agents of S.H.I.E.L.D. | Active 3 | S.H.I.E.L.D. Soldier |  | 52 |
| Deathlok | Marvel Studios' Agents of S.H.I.E.L.D. | Active 4 | Upgraded Missile |  | 21 |
| Deathlok | Marvel Studios' Agents of S.H.I.E.L.D. | Active 5 | Perfect Shot |  | 45 |
| Destroyer | Classic | Active 1 | Disintegration Beam |  | 38 |
| Destroyer | Classic | Active 2 | Crush |  | 43 |
| Destroyer | Classic | Active 3 | Electromagnetic Wave |  | 144 |
| Destroyer | Classic | Active 4 | Obliteration Wave |  | 112 |
| Destroyer | Classic | Active Ult | Power of the Destroyer |  | 123 |
| Destroyer | Prometheus | Active 1 | Disintegration Beam |  | 38 |
| Destroyer | Prometheus | Active 2 | Crush |  | 172 |
| Destroyer | Prometheus | Active 3 | Electromagnetic Wave |  | 162 |
| Destroyer | Prometheus | Active 4 | Obliteration Wave |  | 112 |
| Destroyer | Prometheus | Active Ult | Power of the Destroyer |  | 123 |
| Destroyer | The Mighty Thor | Active Ult | Power of the Destroyer |  | 123 |
| Doctor Doom | 3099 | Active 1 | Devil's Grab |  | 183 |
| Doctor Doom | 3099 | Active 3 | Fusion Energy |  | 25 |
| Doctor Doom | 3099 | Active 4 | Absolute Rule |  | 90 |
| Doctor Doom | 3099 | Active 5 | Conqueror's Judgment |  | 100 |
| Doctor Doom | 3099 | Active Ult | Inevitable Doom |  | 130 |
| Doctor Doom | God Emperor | Active 1 | Emperor's Fist |  | 183 |
| Doctor Doom | God Emperor | Active 3 | Emperor's Magic |  | 65 |
| Doctor Doom | God Emperor | Active 4 | Emperor's Swarm |  | 90 |
| Doctor Doom | God Emperor | Active 5 | Tyranny |  | 90 |
| Doctor Doom | God Emperor | Active Ult | Inevitable Doom |  | 130 |
| Doctor Doom | Marvel Studios' Avengers: Doomsday | Active Ult | Inevitable Doom |  | 130 |
| Doctor Doom | Modern | Active 1 | Devil's Grab |  | 183 |
| Doctor Doom | Modern | Active 2 | Face Your Doom |  | 113 |
| Doctor Doom | Modern | Active 3 | Fusion Energy |  | 25 |
| Doctor Doom | Modern | Active 4 | Anti-Matter Pistol |  | 500 |
| Doctor Doom | Modern | Active 5 | Science and Magic |  | 319 |
| Doctor Doom | Modern | Active Ult | Inevitable Doom |  | 130 |
| Doctor Octopus | Classic | Active 1 | Tentacle Sling |  | 50 |
| Doctor Octopus | Classic | Active 2 | Rock Throw |  | 80 |
| Doctor Octopus | Classic | Active 3 | Tentacle Block |  | 119 |
| Doctor Octopus | Classic | Active 4 | Tentacle Punch |  | 90 |
| Doctor Octopus | Classic | Active 5 | Armed and Dangerous |  | 70 |
| Doctor Octopus | Classic | Active Ult | Sinister Plan |  | 143 |
| Doctor Octopus | Ends of the Earth | Active 1 | Menacing Blow |  | 75 |
| Doctor Octopus | Ends of the Earth | Active 2 | Crusher |  | 68 |
| Doctor Octopus | Ends of the Earth | Active 3 | Tentacle Judgement |  | 65 |
| Doctor Octopus | Ends of the Earth | Active 4 | Earthen Destruction |  | 85 |
| Doctor Octopus | Ends of the Earth | Active 5 | Arm Swarm |  | 80 |
| Doctor Octopus | Ends of the Earth | Active Ult | Sinister Plan |  | 143 |
| Doctor Octopus | Spider-Man: No Way Home | Active Ult | Sinister Plan |  | 143 |
| Doctor Octopus | Superior Octopus | Active 1 | Tentacle Strike |  | 98 |
| Doctor Octopus | Superior Octopus | Active 2 | Spinning Elimination |  | 92 |
| Doctor Octopus | Superior Octopus | Active 3 | Tentacle Shockwave |  | 78 |
| Doctor Octopus | Superior Octopus | Active 4 | Spider Shock |  | 120 |
| Doctor Octopus | Superior Octopus | Active 5 | Superior Blow |  | 116 |
| Doctor Octopus | Superior Octopus | Active Ult | Sinister Plan |  | 143 |
| Doctor Octopus | Superior Spider-Man | Active 1 | Web Caught |  | 116 |
| Doctor Octopus | Superior Spider-Man | Active 2 | Final Embrace |  | 125 |
| Doctor Octopus | Superior Spider-Man | Active 3 | Spiderlings |  | 63 |
| Doctor Octopus | Superior Spider-Man | Active 4 | From the Sky |  | 403 |
| Doctor Octopus | Superior Spider-Man | Active 5 | Arachnophobia |  | 106 |
| Doctor Octopus | Superior Spider-Man | Active Ult | Sinister Plan |  | 143 |
| Doctor Strange | All-New, All-Different | Active 1 | Crimson Bands of Cyttorak |  | 74 |
| Doctor Strange | All-New, All-Different | Active 2 | Demons of Denak |  | 62 |
| Doctor Strange | All-New, All-Different | Active 4 | All-Seeing Eye |  | 119 |
| Doctor Strange | All-New, All-Different | Active 5 | Sorcerer Supreme |  | 161 |
| Doctor Strange | All-New, All-Different | Active Ult | Images of Ikonn |  | 81 |
| Doctor Voodoo | Modern | Active 2 | Voodoo Beam |  | 84 |
| Doctor Voodoo | Modern | Active 3 | Skull Explosion |  | 85 |
| Doctor Voodoo | Modern | Active 4 | Soul Magic Eruption |  | 90 |
| Doctor Voodoo | Modern | Active 5 | Spiritual Beckoning |  | 101 |
| Domino | X-Force | Active 1 | Lucky Shot |  | 38 |
| Domino | X-Force | Active 2 | Probability of Detonation |  | 82 |
| Domino | X-Force | Active 3 | Reload |  | 55 |
| Domino | X-Force | Active 4 | Smoke Bomb |  | 268 |
| Domino | X-Force | Active 5 | Free Fire |  | 166 |
| Dormammu | Classic | Active 1 | Lava Extrusion |  | 80 |
| Dormammu | Classic | Active 2 | Dread Flame |  | 200 |
| Dormammu | Classic | Active 3 | Deadly Laser |  | 118 |
| Dormammu | Classic | Active 4 | Flame Shield |  | 167 |
| Dormammu | Classic | Active 5 | Dark Dimension |  | 190 |
| Dormammu | Classic | Active Ult | Reign of Fear |  | 160 |
| Drax | Guardians of the Galaxy | Active 1 | Dagger Fall |  | 67 |
| Drax | Guardians of the Galaxy | Active 2 | Takedown |  | 111 |
| Drax | Guardians of the Galaxy | Active 5 | Blade Retribution |  | 99 |
| Drax | Guardians of the Galaxy | Active Ult | Destructive Hunt |  | 125 |
| Ebony Maw | Infinity | Active 1 | Stone Columns |  | 152 |
| Ebony Maw | Infinity | Active 2 | Stones Storm |  | 115 |
| Ebony Maw | Infinity | Active 4 | Shadow Attack |  | 172 |
| Ebony Maw | Infinity | Active 5 | Dark Meteor |  | 284 |
| Ebony Maw | Infinity | Active Ult | Burning Doom |  | 60 |
| Echo | Enter the Phoenix | Active 1 | Flame Uppercut |  | 100 |
| Echo | Enter the Phoenix | Active 2 | Phoenix Dash |  | 95 |
| Echo | Enter the Phoenix | Active 3 | Blazing Wave |  | 100 |
| Echo | Enter the Phoenix | Active 4 | Power's Embrace |  | 56 |
| Echo | Enter the Phoenix | Active 5 | Phoenix Swarm |  | 75 |
| Echo | Enter the Phoenix | Active Ult | Acrobatic Finish |  | 90 |
| Electro | Modern | Active 1 | Twinge Shock |  | 108 |
| Electro | Modern | Active 2 | Blue Streak |  | 57 |
| Electro | Modern | Active 3 | Thunderbolt |  | 90 |
| Electro | Modern | Active 4 | Static Field |  | 65 |
| Electro | Modern | Active 5 | Lightning Strike |  | 75 |
| Electro | Modern | Active Ult | Electric Storm |  | 120 |
| Elektra | Classic | Active 1 | Blood Rush |  | 95 |
| Elektra | Classic | Active 2 | Harsh Strike |  | 153 |
| Elektra | Classic | Active 3 | Throwing Sais |  | 96 |
| Elektra | Classic | Active 4 | Silent Ambush |  | 151 |
| Elektra | Classic | Active 5 | Red Assassin |  | 91 |
| Elektra | Classic | Active Ult | Instinctive Assassination |  | 100 |
| Elektra | Elektra | Active Ult | Instinctive Assassination |  | 100 |
| Elektra | Marvel Studios' Daredevil | Active 1 | Blood Rush |  | 95 |
| Elektra | Marvel Studios' Daredevil | Active 2 | Harsh Strike |  | 153 |
| Elektra | Marvel Studios' Daredevil | Active 3 | Throwing Sais |  | 96 |
| Elektra | Marvel Studios' Daredevil | Active 4 | Silent Ambush |  | 151 |
| Elektra | Marvel Studios' Daredevil | Active 5 | Red Assassin |  | 91 |
| Elektra | Marvel Studios' Daredevil | Active Ult | Instinctive Assassination |  | 100 |
| Elektra | Woman Without Fear | Active 1 | Acrobatic Attack |  | 100 |
| Elektra | Woman Without Fear | Active 2 | Threat Detection |  | 100 |
| Elektra | Woman Without Fear | Active 3 | Sai Punishment |  | 65 |
| Elektra | Woman Without Fear | Active 4 | Ruthless Sweep |  | 99 |
| Elektra | Woman Without Fear | Active 5 | Devil's Subjugation |  | 66 |
| Elektra | Woman Without Fear | Active Ult | Instinctive Assassination |  | 100 |
| Elsa Bloodstone | Modern | Active 1 | Bloodstone Training |  | 35 |
| Elsa Bloodstone | Modern | Active 2 | Filled with Hate |  | 73 |
| Elsa Bloodstone | Modern | Active 3 | Nowhere to Hide |  | 31 |
| Elsa Bloodstone | Modern | Active 4 | No Mercy |  | 40 |
| Elsa Bloodstone | Modern | Active 5 | No Escape |  | 59 |
| Elsa Bloodstone | Modern | Active Ult | Monster's Demise |  | 97 |
| Emma Frost | Modern | Active 1 | Mind Blast |  | 112 |
| Emma Frost | Modern | Active 2 | Illusion Strike |  | 139 |
| Emma Frost | Modern | Active 4 | Enhanced Mind Blast |  | 69 |
| Emma Frost | Modern | Active 5 | White Queen's Trap |  | 90 |
| Emma Frost | Modern | Active Ult | Diamond Wave |  | 125 |
| Enchantress | Modern | Active 1 | Sorceress Whip |  | 171 |
| Enchantress | Modern | Active 2 | Maiden's Farewell |  | 157 |
| Enchantress | Modern | Active 3 | Sorceress Sphere |  | 89 |
| Enchantress | Modern | Active 4 | Fatal Illusion |  | 178 |
| Enchantress | Modern | Active 5 | Enchanted Entrapment |  | 195 |
| Falcon | Marvel Studios' Captain America: The Winter Soldier | Active 1 | Vertical Descent |  | 158 |
| Falcon | Marvel Studios' Captain America: The Winter Soldier | Active 2 | Swoop |  | 29 |
| Falcon | Marvel Studios' Captain America: The Winter Soldier | Active 3 | Raptor Strafe |  | 138 |
| Falcon | Marvel Studios' Captain America: The Winter Soldier | Active 4 | Sky-High |  | 192 |
| Falcon | Marvel Studios' Captain America: The Winter Soldier | Active 5 | Air Superiority |  | 78 |
| Falcon | Marvel Studios' Captain America: The Winter Soldier | Active Ult | Hero's Rise |  | 245 |
| Fandral | Modern | Active 1 | Dashing Strike |  | 84 |
| Fandral | Modern | Active 2 | Handsome Blade |  | 132 |
| Fandral | Modern | Active 3 | Side-Step Slice |  | 144 |
| Fandral | Modern | Active 4 | Dancing Blade |  | 149 |
| Fandral | Modern | Active 5 | Fandral's Formation |  | 177 |
| Fantomex | X-Force | Active 1 | Bonsoir! |  | 51 |
| Fantomex | X-Force | Active 2 | Acrobatic Fire |  | 120 |
| Fantomex | X-Force | Active 3 | Calling E.V.A. |  | 70 |
| Fantomex | X-Force | Active 4 | Fantomex's Misdirection |  | 188 |
| Fantomex | X-Force | Active 5 | Merci, E.V.A. |  | 85 |
| Gambit | Modern | Active 1 | Swift Attack |  | 146 |
| Gambit | Modern | Active 2 | Scatter Card |  | 45 |
| Gambit | Modern | Active 3 | Spin Rush |  | 110 |
| Gambit | Modern | Active 4 | Wild Card |  | 45 |
| Gambit | Modern | Active 5 | Straight Flush |  | 50 |
| Gambit | Modern | Active Ult | The Full Deck |  | 55 |
| Gamora | Guardians of the Galaxy | Active 1 | Dagger Throw |  | 113 |
| Gamora | Guardians of the Galaxy | Active 2 | Death Dealer |  | 31 |
| Gamora | Guardians of the Galaxy | Active 4 | Spinning Slash |  | 49 |
| Gamora | Guardians of the Galaxy | Active 5 | Slide n' Slice |  | 60 |
| Gamora | Guardians of the Galaxy | Active Ult | Dance of Death |  | 125 |
| Ghost | Modern | Active 1 | Ghost's Touch |  | 35 |
| Ghost | Modern | Active 2 | Shocking Invasion |  | 24 |
| Ghost | Modern | Active 3 | Trace of Ghost |  | 55 |
| Ghost | Modern | Active 5 | Ghost Sabotage |  | 43 |
| Ghost Panther | Infinity Warps | Active 1 | Panther Summon |  | 117 |
| Ghost Panther | Infinity Warps | Active 2 | King's Duty |  | 117 |
| Ghost Panther | Infinity Warps | Active 3 | Ancient Spirit |  | 155 |
| Ghost Panther | Infinity Warps | Active 4 | King's Wrath |  | 48 |
| Ghost Panther | Infinity Warps | Active 5 | Penance Claw |  | 112 |
| Ghost Panther | Infinity Warps | Active Ult | King's Flame |  | 150 |
| Ghost Rider | Classic | Active 1 | Chains Ablaze |  | 125 |
| Ghost Rider | Classic | Active 2 | Highway to Hell |  | 137 |
| Ghost Rider | Classic | Active 3 | Hellfire |  | 33 |
| Ghost Rider | Classic | Active 4 | Damnation Chains |  | 68 |
| Ghost Rider | Classic | Active 5 | Penance Stare |  | 130 |
| Ghost Rider | Classic | Active Ult | Hell Awakens |  | 100 |
| Ghost Rider (Robbie Reyes) | Lord of Vengeance | Active 1 | Vengeful Thrash |  | 70 |
| Ghost Rider (Robbie Reyes) | Lord of Vengeance | Active 2 | Chain Cross-Swing |  | 110 |
| Ghost Rider (Robbie Reyes) | Lord of Vengeance | Active 3 | Hellfire Radiation |  | 80 |
| Ghost Rider (Robbie Reyes) | Lord of Vengeance | Active Ult | Hell's Run |  | 110 |
| Ghost Rider (Robbie Reyes) | Marvel NOW! | Active 1 | Chain Lash |  | 67 |
| Ghost Rider (Robbie Reyes) | Marvel NOW! | Active 2 | Torque Chain |  | 69 |
| Ghost Rider (Robbie Reyes) | Marvel NOW! | Active 3 | Demon Bind |  | 96 |
| Ghost Rider (Robbie Reyes) | Marvel NOW! | Active 4 | Tire Scorcher |  | 60 |
| Ghost Rider (Robbie Reyes) | Marvel NOW! | Active 5 | Hell Racer |  | 90 |
| Ghost Rider (Robbie Reyes) | Marvel NOW! | Active Ult | Hell's Run |  | 110 |
| Giant-Man | Modern | Active 5 | Giant Jackhammer |  | 102 |
| Giant-Man | Modern | Active Ult | Colossal Blow |  | 220 |
| Giant-Man | Ultron Pym | Active 2 | Explosive Beams |  | 92 |
| Giant-Man | Ultron Pym | Active 3 | Giant Ultron |  | 72 |
| Giant-Man | Ultron Pym | Active 4 | Summoning Cry |  | 114 |
| Giant-Man | Ultron Pym | Active 5 | Roaring Pym |  | 102 |
| Giant-Man | Ultron Pym | Active Ult | Colossal Blow |  | 220 |
| Gilgamesh | Modern | Active 1 | Cosmic Punch |  | 73 |
| Gilgamesh | Modern | Active 2 | God's Wrath |  | 93 |
| Gilgamesh | Modern | Active 3 | Unstoppable Force |  | 105 |
| Gilgamesh | Modern | Active 4 | Unchained Destruction |  | 115 |
| Gilgamesh | Modern | Active 5 | Liberated Power |  | 125 |
| Gilgamesh | Modern | Active Ult | Slayer's Fists |  | 115 |
| Gladiator | Modern | Active 1 | Imperial Blow |  | 75 |
| Gladiator | Modern | Active 2 | Shi'Ar Stomp |  | 88 |
| Gladiator | Modern | Active 3 | Frost Breath |  | 40 |
| Gladiator | Modern | Active 4 | Laser Glare |  | 70 |
| Gladiator | Modern | Active 5 | Praetor's Judgment |  | 120 |
| Goliath | Classic | Active 1 | Power of Goliath |  | 105 |
| Goliath | Classic | Active 2 | Gigantic Swing |  | 70 |
| Goliath | Classic | Active 3 | Giant Combo |  | 176 |
| Goliath | Classic | Active 4 | Wild Goliath |  | 171 |
| Goliath | Classic | Active 5 | Giant Crush |  | 161 |
| Gorgon | War of Kings | Active 1 | Storming Party |  | 88 |
| Gorgon | War of Kings | Active 2 | Mace Throw |  | 146 |
| Gorgon | War of Kings | Active 4 | Seismic Shocks |  | 163 |
| Gorgon | War of Kings | Active 5 | War Stomp |  | 132 |
| Gorilla-Man | Modern | Active 1 | Bullet Spree |  | 94 |
| Gorilla-Man | Modern | Active 2 | Grenade Roll |  | 106 |
| Gorilla-Man | Modern | Active 3 | Roar of the Gorilla |  | 118 |
| Gorilla-Man | Modern | Active 4 | Enhanced Laser Beam |  | 147 |
| Gorilla-Man | Modern | Active 5 | Bestial Fury |  | 124 |
| Gorr | Marvel Studios' Thor: Love and Thunder | Active Ult | Shadow of Despair |  | 100 |
| Gorr | The God Butcher | Active Ult | Shadow of Despair |  | 100 |
| Green Goblin | Classic | Active 1 | Pumpkin Bombs |  | 112 |
| Green Goblin | Classic | Active 2 | Bag of Tricks |  | 28 |
| Green Goblin | Classic | Active 3 | Pumpkin Barrage |  | 71 |
| Green Goblin | Classic | Active 4 | Bombing Run |  | 64 |
| Green Goblin | Classic | Active 5 | Aerial Charge |  | 33 |
| Green Goblin | Classic | Active Ult | Goblin Unleashed |  | 90 |
| Green Goblin | Dark Avengers | Active 1 | Dark Repulsor Beam |  | 55 |
| Green Goblin | Dark Avengers | Active 2 | Villain Firepower |  | 68 |
| Green Goblin | Dark Avengers | Active 3 | Guided Missile |  | 112 |
| Green Goblin | Dark Avengers | Active 4 | Armored Assistance |  | 55 |
| Green Goblin | Dark Avengers | Active 5 | Remorseless Landing |  | 63 |
| Green Goblin | Dark Avengers | Active Ult | Goblin Unleashed |  | 90 |
| Green Goblin | Gold Goblin | Active Ult | Goblin Unleashed |  | 90 |
| Green Goblin | Red Goblin | Active 1 | Glider Assault |  | 63 |
| Green Goblin | Red Goblin | Active 2 | Sharp Fury |  | 100 |
| Green Goblin | Red Goblin | Active 3 | Red Thorn |  | 70 |
| Green Goblin | Red Goblin | Active 4 | Unstoppable Rage |  | 50 |
| Green Goblin | Red Goblin | Active 5 | Symbiote Madness |  | 77 |
| Green Goblin | Red Goblin | Active Ult | Goblin Unleashed |  | 90 |
| Green Goblin | Spider-Man: No Way Home | Active Ult | Goblin Unleashed |  | 90 |
| Green Goblin | Ultimate | Active 1 | Goblin's Strike |  | 68 |
| Green Goblin | Ultimate | Active 2 | Fiery Smash |  | 86 |
| Green Goblin | Ultimate | Active 3 | Fiery Bolts |  | 54 |
| Green Goblin | Ultimate | Active 4 | Fiery Quake |  | 45 |
| Green Goblin | Ultimate | Active 5 | Goblin's Rage |  | 65 |
| Green Goblin | Ultimate | Active Ult | Goblin Unleashed |  | 90 |
| Groot | Guardians of the Galaxy | Active 1 | Branch Crunch |  | 48 |
| Groot | Guardians of the Galaxy | Active 2 | Root Swipe |  | 44 |
| Groot | Guardians of the Galaxy | Active 4 | Groot Smash |  | 80 |
| Groot | Guardians of the Galaxy | Active 5 | We are Groot! |  | 49 |
| Gwenpool | All-New, All-Different | Active 1 | Katana Kick |  | 55 |
| Gwenpool | All-New, All-Different | Active 2 | Figure Skate |  | 71 |
| Gwenpool | All-New, All-Different | Active 3 | Bombs ‘N Bullets |  | 118 |
| Gwenpool | All-New, All-Different | Active 4 | Bullet Rain |  | 83 |
| Gwenpool | All-New, All-Different | Active 5 | Gift Special |  | 92 |
| Gwenpool | All-New, All-Different | Active Ult | Splendid Showtime |  | 130 |
| Hawkeye | The Avengers | Active 1 | Arrow Barrage |  | 86 |
| Hawkeye | The Avengers | Active 2 | Sure Shot |  | 113 |
| Hawkeye | The Avengers | Active 3 | Trick Shot |  | 147 |
| Hawkeye | The Avengers | Active 4 | Piercing Arrow |  | 147 |
| Hawkeye | The Avengers | Active 5 | Evasive Shot |  | 163 |
| Hawkeye | The Avengers | Active Ult | Final Shot |  | 120 |
| Hawkeye (Kate Bishop) | Marvel NOW! | Active 1 | Explosion Shot |  | 139 |
| Hawkeye (Kate Bishop) | Marvel NOW! | Active 3 | Swift Archer |  | 153 |
| Hawkeye (Kate Bishop) | Marvel NOW! | Active 4 | Last One-Shot |  | 78 |
| Hawkeye (Kate Bishop) | Marvel NOW! | Active 5 | Fuse Shot |  | 157 |
| Hawkeye (Kate Bishop) | Marvel NOW! | Active Ult | Deadly Arrow |  | 90 |
| Heimdall | Marvel Studios' Thor: Ragnarok | Active 1 | Chain Slash |  | 73 |
| Heimdall | Marvel Studios' Thor: Ragnarok | Active 2 | Invasion Blockade |  | 73 |
| Heimdall | Marvel Studios' Thor: Ragnarok | Active 3 | Eyes of the Watcher |  | 86 |
| Heimdall | Marvel Studios' Thor: Ragnarok | Active 4 | Guardian Sword |  | 140 |
| Heimdall | Marvel Studios' Thor: Ragnarok | Active 5 | Flame of Protection |  | 103 |
| Heimdall | Marvel Studios' Thor: Ragnarok | Active Ult | Guardian Shockwave |  | 120 |
| Hela | Modern | Active 1 | Fires of Hel |  | 48, 96 |
| Hela | Modern | Active 2 | Nightsword Stab |  | 96, 112 |
| Hela | Modern | Active 3 | Merciless Queen |  | 129 |
| Hela | Modern | Active 4 | Nightsword's Glow |  | 30, 90 |
| Hela | Modern | Active 5 | Goddess of Death |  | 140, 163 |
| Hela | Modern | Active Ult | Death's Arsenal |  | 150 |
| Hellcat | All-New, All-Different | Active 1 | Cat's Cradle |  | 101 |
| Hellcat | All-New, All-Different | Active 2 | Leaping Cat |  | 125 |
| Hellcat | All-New, All-Different | Active 3 | Sharp Claw |  | 132 |
| Hellcat | All-New, All-Different | Active 4 | Cat's Grudge |  | 75 |
| Hellcat | All-New, All-Different | Active 5 | Fierce Claw |  | 102 |
| Hellstorm | Modern | Active 1 | Ring of Fire |  | 163 |
| Hellstorm | Modern | Active 2 | Trident Thrust |  | 106 |
| Hellstorm | Modern | Active 3 | Eternal Punishment |  | 97 |
| Hellstorm | Modern | Active 5 | Fire Burst |  | 168 |
| Hogun | Modern | Active 1 | Grim Dagger |  | 81 |
| Hogun | Modern | Active 2 | Iron Mace |  | 111 |
| Hogun | Modern | Active 3 | Mace Enchantment |  | 144 |
| Hogun | Modern | Active 4 | Iron Fury |  | 134 |
| Hogun | Modern | Active 5 | Hogun's Formation |  | 52 |
| Hulk | Fear Itself | Active 1 | Earthquake Hammer |  | 54 |
| Hulk | Fear Itself | Active 2 | Giant Swing |  | 60 |
| Hulk | Fear Itself | Active 3 | World Shatter |  | 66 |
| Hulk | Fear Itself | Active 4 | Merciless Crush |  | 85 |
| Hulk | Fear Itself | Active 5 | Nul's Wrath |  | 55 |
| Hulk | Fear Itself | Active Ult | Worldbreaker Smash |  | 150 |
| Hulk | Immortal Hulk | Active 1 | Immortal Earthquake |  | 27 |
| Hulk | Immortal Hulk | Active 2 | Hulk Bash |  | 96 |
| Hulk | Immortal Hulk | Active 3 | Gamma Ray Burst |  | 36 |
| Hulk | Immortal Hulk | Active 4 | Helicopter Swing |  | 95 |
| Hulk | Immortal Hulk | Active 5 | Savage Destruction |  | 32 |
| Hulk | Immortal Hulk | Active Ult | Worldbreaker Smash |  | 150 |
| Hulk | Marvel Studios' Avengers: Endgame | Active Ult | Worldbreaker Smash |  | 150 |
| Hulk | Marvel Studios' Spider-Man: Brand New Day | Active Ult | Worldbreaker Smash |  | 150 |
| Hulk | Marvel Studios' Thor: Ragnarok | Active Ult | Worldbreaker Smash |  | 150 |
| Hulk | Team Suit | Active 1 | Calculated Hit |  | 235 |
| Hulk | Team Suit | Active 2 | Hulk Bash |  | 242 |
| Hulk | Team Suit | Active 3 | Boxer Shuffle |  | 209 |
| Hulk | Team Suit | Active 4 | Helicopter Swing |  | 240 |
| Hulk | Team Suit | Active 5 | Anger Burst |  | 185 |
| Hulk | Team Suit | Active Ult | Worldbreaker Smash |  | 150 |
| Hulk | The Avengers | Active 1 | Hulk Charge |  | 152 |
| Hulk | The Avengers | Active 2 | Thunder Clap |  | 193 |
| Hulk | The Avengers | Active 3 | Hulk Smash |  | 193 |
| Hulk | The Avengers | Active 4 | Hulk Stomp |  | 120 |
| Hulk | The Avengers | Active 5 | Hulk Slam |  | 109 |
| Hulk | The Avengers | Active Ult | Worldbreaker Smash |  | 150 |
| Hulk | Titan | Active Ult | Worldbreaker Smash |  | 150 |
| Hulk | World War Hulk | Active 1 | Hulk Charge |  | 152 |
| Hulk | World War Hulk | Active 2 | Shield Bash |  | 193 |
| Hulk | World War Hulk | Active 3 | Lunge Strike |  | 110 |
| Hulk | World War Hulk | Active 4 | Raging Charge |  | 108 |
| Hulk | World War Hulk | Active 5 | Hulk Slam |  | 109 |
| Hulk | World War Hulk | Active Ult | Worldbreaker Smash |  | 150 |
| Hulk (Amadeus Cho) | Totally Awesome Hulk | Active 1 | Tornado Punch |  | 124, 160 |
| Hulk (Amadeus Cho) | Totally Awesome Hulk | Active 2 | Counter Slam |  | 206 |
| Hulk (Amadeus Cho) | Totally Awesome Hulk | Active 3 | Meteor Drop |  | 166 |
| Hulk (Amadeus Cho) | Totally Awesome Hulk | Active 4 | Gamma Stomp |  | 395 |
| Hulk (Amadeus Cho) | Totally Awesome Hulk | Active 5 | Tectonic Toss |  | 309 |
| Hulk (Amadeus Cho) | Totally Awesome Hulk | Active Ult | Atlas Tactics |  | 155 |
| Hulkbuster (Iron Man Mark 44) | Avengers: Age of Ultron | Active 1 | Repulsor Smash |  | 105 |
| Hulkbuster (Iron Man Mark 44) | Avengers: Age of Ultron | Active 2 | Hydraulic Boom |  | 124 |
| Hulkbuster (Iron Man Mark 44) | Avengers: Age of Ultron | Active 3 | Jet-Assisted Takedown |  | 83 |
| Hulkbuster (Iron Man Mark 44) | Avengers: Age of Ultron | Active 4 | Arc Reactor Burst |  | 75 |
| Hulkbuster (Iron Man Mark 44) | Avengers: Age of Ultron | Active 5 | Barrage Strike |  | 66 |
| Hulkbuster (Iron Man Mark 44) | Avengers: Age of Ultron | Active Ult | Buster Blast |  | 66 |
| Hulkling | New Avengers | Active 1 | Shape-shift Slam |  | 115 |
| Hulkling | New Avengers | Active 3 | Shape-Shift Scrape |  | 111 |
| Hulkling | New Avengers | Active 4 | Sky-Dive Swoop |  | 264 |
| Hulkling | New Avengers | Active 5 | Ruler of the Sword |  | 181 |
| Human Torch | Modern | Active 1 | Speeding Punch |  | 49 |
| Human Torch | Modern | Active 2 | Hot Delivery |  | 47 |
| Human Torch | Modern | Active 3 | Flame Blast |  | 54 |
| Human Torch | Modern | Active 4 | Firestorm |  | 89 |
| Human Torch | Modern | Active 5 | Supernova |  | 127 |
| Human Torch | Modern | Active Ult | Endless Flame |  | 150 |
| Hydro-Man | Spider-Man: Far From Home | Active 1 | Water Jet |  | 155 |
| Hydro-Man | Spider-Man: Far From Home | Active 2 | Living Puddle |  | 75 |
| Hydro-Man | Spider-Man: Far From Home | Active 4 | Whirlpool |  | 87 |
| Hydro-Man | Spider-Man: Far From Home | Active 5 | Vicious Tide |  | 148 |
| Hyperion | All-New, All-Different | Active 1 | Soaring Uppercut |  | 160 |
| Hyperion | All-New, All-Different | Active 2 | Heat Blast |  | 40 |
| Hyperion | All-New, All-Different | Active 3 | Sun-God |  | 20 |
| Hyperion | All-New, All-Different | Active 4 | Solar Flare |  | 100 |
| Hyperion | All-New, All-Different | Active Ult | Meteor Strike |  | 100 |
| Iceman | Krakoan Summer | Active 1 | Icy Fragmentation |  | 35 |
| Iceman | Krakoan Summer | Active 2 | Ice Meteor |  | 75 |
| Iceman | Krakoan Summer | Active 3 | Frozen Sphere |  | 100 |
| Iceman | Krakoan Summer | Active 4 | Unmelting Ice |  | 120 |
| Iceman | Krakoan Summer | Active 5 | Frigid Giant |  | 85 |
| Iceman | Krakoan Summer | Active Ult | Frozen World |  | 95 |
| Iceman | Modern | Active 1 | Ice Pillar |  | 88 |
| Iceman | Modern | Active 2 | Snowflake |  | 50 |
| Iceman | Modern | Active 3 | Frozen Spike |  | 55 |
| Iceman | Modern | Active 4 | Icicle Rain |  | 95 |
| Iceman | Modern | Active 5 | Frigid Giant |  | 100 |
| Iceman | Modern | Active Ult | Frozen World |  | 95 |
| Iceman | X-Men Blue | Active 1 | Icy Fragmentation |  | 35 |
| Iceman | X-Men Blue | Active 2 | Icicle Field |  | 25 |
| Iceman | X-Men Blue | Active 3 | Frozen Clones |  | 75 |
| Iceman | X-Men Blue | Active 4 | Icicle Rain |  | 95 |
| Iceman | X-Men Blue | Active 5 | Frigid Giant |  | 100 |
| Iceman | X-Men Blue | Active Ult | Frozen World |  | 95 |
| Ikaris | Modern | Active 1 | Warrior's Fist |  | 120 |
| Ikaris | Modern | Active 2 | Hero's Advance |  | 140 |
| Ikaris | Modern | Active 3 | Salvation Blow |  | 125 |
| Ikaris | Modern | Active 5 | Surging Anger |  | 65 |
| Ikaris | Modern | Active Ult | Fated Precision |  | 65 |
| Inferno | All-New, All-Different | Active 1 | Burning Fist |  | 131 |
| Inferno | All-New, All-Different | Active 2 | Incineration |  | 79 |
| Inferno | All-New, All-Different | Active 3 | Blazing Storm |  | 153 |
| Inferno | All-New, All-Different | Active 4 | Ignition |  | 75 |
| Inferno | All-New, All-Different | Active 5 | Volcano Burst |  | 181 |
| Invisible Woman | Modern | Active 1 | Dynamic Force |  | 64 |
| Invisible Woman | Modern | Active 2 | Intangible Spear |  | 63 |
| Invisible Woman | Modern | Active 3 | Invisible Blast |  | 36 |
| Invisible Woman | Modern | Active 4 | Force Field |  | 135 |
| Invisible Woman | Modern | Active 5 | Fantastic Force |  | 200 |
| Invisible Woman | Modern | Active Ult | Force Field Flurry |  | 150 |
| Iron Fist | Classic | Active 1 | Chi of Flying Crane |  | 121 |
| Iron Fist | Classic | Active 4 | The Iron Fist |  | 323 |
| Iron Fist | Classic | Active 5 | Chi Strike |  | 72 |
| Iron Fist | Classic | Active Ult | Immortal Chi Strike |  | 108 |
| Iron Hammer | Infinity Warps | Active 1 | Giant Blow |  | 73 |
| Iron Hammer | Infinity Warps | Active 2 | High Speed Hammer |  | 20 |
| Iron Hammer | Infinity Warps | Active 3 | Lightning Rod |  | 121 |
| Iron Hammer | Infinity Warps | Active 4 | Hammer Beam |  | 87 |
| Iron Hammer | Infinity Warps | Active 5 | Iron Barrage |  | 72 |
| Iron Hammer | Infinity Warps | Active Ult | Thunder Break |  | 150 |
| Iron Man | Classic | Active 1 | Repulsor Blast |  | 102 |
| Iron Man | Classic | Active 2 | Repulsor Ray |  | 92 |
| Iron Man | Classic | Active 3 | Unibeam |  | 49 |
| Iron Man | Classic | Active 4 | Missile Barrage |  | 18 |
| Iron Man | Classic | Active 5 | The One-Off |  | 156 |
| Iron Man | Classic | Active Ult | House Party Protocol |  | 200 |
| Ironheart | Marvel NOW! | Active 1 | Iron Blade |  | 146 |
| Ironheart | Marvel NOW! | Active 2 | Air Raid Mode |  | 106 |
| Ironheart | Marvel NOW! | Active 3 | Ambush Fire |  | 153 |
| Ironheart | Marvel NOW! | Active 4 | Barrage Fire |  | 167 |
| Ironheart | Marvel NOW! | Active 5 | Prime Cannon |  | 129 |
| Ironheart | Marvel NOW! | Active Ult | Roar of Steel |  | 120 |
| Ironheart | Marvel Television's Ironheart | Active Ult | Roar of Steel |  | 120 |
| Jean Grey | Dark Phoenix | Active 1 | Psionic Sphere |  | 45 |
| Jean Grey | Dark Phoenix | Active 3 | Corrupted Flame |  | 90 |
| Jean Grey | Dark Phoenix | Active 4 | Psionic Burn |  | 80 |
| Jean Grey | Dark Phoenix | Active 5 | Dark Descent |  | 83 |
| Jean Grey | Dark Phoenix | Active Ult | Revelation |  | 62 |
| Jean Grey | Marvel Girl | Active 1 | Psionic Sphere |  | 26 |
| Jean Grey | Marvel Girl | Active 2 | Mind Distortion |  | 85 |
| Jean Grey | Marvel Girl | Active 3 | Psionic Tornado |  | 55 |
| Jean Grey | Marvel Girl | Active 4 | Psionic Wave |  | 100 |
| Jean Grey | Marvel Girl | Active 5 | Phoenix Awaken |  | 68 |
| Jean Grey | Marvel Girl | Active Ult | Revelation |  | 62 |
| Jean Grey | Phoenix | Active 1 | Firebird |  | 67 |
| Jean Grey | Phoenix | Active 2 | Phoenix Embrace |  | 88 |
| Jean Grey | Phoenix | Active 3 | Bonds of Destiny |  | 37 |
| Jean Grey | Phoenix | Active 4 | Phoenix Descent |  | 98 |
| Jean Grey | Phoenix | Active 5 | Phoenix Awaken |  | 67 |
| Jean Grey | Phoenix | Active Ult | Revelation |  | 62 |
| Jean Grey | X-Men Red | Active 1 | Psionic Spike |  | 82 |
| Jean Grey | X-Men Red | Active 2 | Mind Distortion |  | 85 |
| Jean Grey | X-Men Red | Active 3 | Bonds of Destiny |  | 55 |
| Jean Grey | X-Men Red | Active 4 | Destruction Ray |  | 75 |
| Jean Grey | X-Men Red | Active 5 | Phoenix Awaken |  | 68 |
| Jean Grey | X-Men Red | Active Ult | Revelation |  | 62 |
| Jessica Jones | Modern | Active 1 | Coming for You |  | 82 |
| Jessica Jones | Modern | Active 2 | Bum-rush |  | 72 |
| Jessica Jones | Modern | Active 3 | Smack Down |  | 94 |
| Jessica Jones | Modern | Active 4 | Powerhouse |  | 108 |
| Jessica Jones | Modern | Active 5 | Collateral Damage |  | 141 |
| Jessica Jones | Modern | Active Ult | Soaring Will |  | 100 |
| Jubilee | Classic | Active 1 | Fast Ball |  | 65 |
| Jubilee | Classic | Active 2 | Glaring Light |  | 114 |
| Jubilee | Classic | Active 3 | Laser Spark |  | 72 |
| Jubilee | Classic | Active 4 | Party Time! |  | 177 |
| Jubilee | Classic | Active 5 | Firecracker |  | 131 |
| Juggernaut | Brotherhood of Mutants | Active 1 | Flying Headbutt |  | 85 |
| Juggernaut | Brotherhood of Mutants | Active 2 | Earthquake Slam |  | 123 |
| Juggernaut | Brotherhood of Mutants | Active 3 | Unstoppable Charge |  | 82 |
| Juggernaut | Brotherhood of Mutants | Active 4 | Shattered Ground |  | 96 |
| Juggernaut | Brotherhood of Mutants | Active 5 | Stampede |  | 195 |
| Juggernaut | Brotherhood of Mutants | Active Ult | Breaker's Charge |  | 145 |
| Juggernaut | Fear Itself | Active 1 | Unstoppable Crack |  | 95 |
| Juggernaut | Fear Itself | Active 2 | Boulder Charge |  | 50 |
| Juggernaut | Fear Itself | Active 4 | Stone Breaker Smash |  | 105 |
| Juggernaut | Fear Itself | Active 5 | Kuurth's Shock Wave |  | 130 |
| Juggernaut | Fear Itself | Active Ult | Breaker's Charge |  | 145 |
| Juggernaut | Savage Avengers | Active Ult | Breaker's Charge |  | 145 |
| Kaecilius | Marvel Studios' Doctor Strange | Active 1 | Summon Stone |  | 130 |
| Kaecilius | Marvel Studios' Doctor Strange | Active 2 | Falling Rock |  | 168 |
| Kaecilius | Marvel Studios' Doctor Strange | Active 3 | Earth Cutter |  | 82 |
| Kaecilius | Marvel Studios' Doctor Strange | Active 4 | Dagger Summon |  | 149 |
| Kaecilius | Marvel Studios' Doctor Strange | Active 5 | Mystical Avalanche |  | 152 |
| Kaecilius | Marvel Studios' Doctor Strange | Active Ult | Bond of Darkness |  | 100 |
| Karnak | War of Kings | Active 1 | Side-Splitter |  | 153 |
| Karnak | War of Kings | Active 2 | Gale |  | 142 |
| Karnak | War of Kings | Active 3 | Composure |  | 176 |
| Karnak | War of Kings | Active 4 | Charging Strike |  | 153 |
| Karnak | War of Kings | Active 5 | Death Chop |  | 163 |
| Katy | Marvel Studios' Shang-Chi | Active 1 | Quick Blow |  | 173 |
| Katy | Marvel Studios' Shang-Chi | Active 2 | Countless Arrows |  | 140 |
| Katy | Marvel Studios' Shang-Chi | Active 3 | Promise of Justice |  | 100 |
| Katy | Marvel Studios' Shang-Chi | Active 5 | Storm Shooting |  | 160 |
| Kid Kaiju | Monsters Unleashed! | Active 1 | Fireclaw Summon |  | 33 |
| Kid Kaiju | Monsters Unleashed! | Active 2 | Slizzik Summon |  | 20 |
| Kid Kaiju | Monsters Unleashed! | Active 4 | Tag-Team Titans |  | 60 |
| Kid Kaiju | Monsters Unleashed! | Active 5 | Monster Mayhem |  | 37 |
| Kid Omega | Modern | Active 1 | Bird Shot |  | 40 |
| Kid Omega | Modern | Active 2 | Cyclone Tackle |  | 45 |
| Kid Omega | Modern | Active 3 | Psychic Slash |  | 100 |
| Kid Omega | Modern | Active 4 | Infinite Scattershot |  | 110 |
| Kid Omega | Modern | Active 5 | The Omega Phoenix |  | 90 |
| Killmonger | Classic | Active 1 | Violent Rush |  | 88 |
| Killmonger | Classic | Active 2 | Trample |  | 104 |
| Killmonger | Classic | Active 3 | Roar of Revolution |  | 148 |
| Killmonger | Classic | Active 4 | Huge Descent |  | 127 |
| Killmonger | Classic | Active 5 | Unstoppable Resistance |  | 117 |
| Kingo | Modern | Active 1 | Conversion Strike |  | 70 |
| Kingo | Modern | Active 2 | Katana Rampage |  | 85 |
| Kingo | Modern | Active 3 | Shockwave Slash |  | 110 |
| Kingo | Modern | Active 4 | Deep Dash |  | 100 |
| Kingo | Modern | Active 5 | Pentagram Slicer |  | 100 |
| Kingo | Modern | Active Ult | Brethren Beatdown |  | 115 |
| Kingpin | Modern | Active 1 | Stick Shot |  | 59 |
| Kingpin | Modern | Active 2 | Jump Strike |  | 186 |
| Kingpin | Modern | Active 3 | Knock-out |  | 91 |
| Kingpin | Modern | Active 4 | Body Slam |  | 52 |
| Kingpin | Modern | Active Ult | Underworld Invasion |  | 130 |
| Kitty Pryde | Modern | Active 1 | Kitty Spin Kick |  | 60 |
| Kitty Pryde | Modern | Active 2 | Quick Cat Attack |  | 130 |
| Kitty Pryde | Modern | Active 3 | Surging Shadow |  | 50 |
| Kitty Pryde | Modern | Active 4 | Heart Breaker |  | 200 |
| Kitty Pryde | Modern | Active 5 | Dance of Destruction |  | 167 |
| Kitty Pryde | Modern | Active Ult | Phantom Strike |  | 100 |
| Kitty Pryde | Red Queen | Active 1 | Marauder Slash |  | 160 |
| Kitty Pryde | Red Queen | Active 2 | Queen's Blade |  | 100 |
| Kitty Pryde | Red Queen | Active 3 | Lockheed Launcher |  | 100 |
| Kitty Pryde | Red Queen | Active 4 | Dragonfire Slice |  | 150 |
| Kitty Pryde | Red Queen | Active Ult | Phantom Strike |  | 100 |
| Knull | Modern | Active 1 | Black Strike |  | 100 |
| Knull | Modern | Active 2 | Symbiote Explosion |  | 150 |
| Knull | Modern | Active 4 | Dragon's Descent |  | 188 |
| Knull | Modern | Active 5 | All-Black Eruption |  | 130 |
| Knull | Modern | Active Ult | King of the Dark |  | 100 |
| Korath | Marvel Studios' Captain Marvel | Active 1 | Cleave |  | 83 |
| Korath | Marvel Studios' Captain Marvel | Active 2 | Weapon Throw |  | 116 |
| Korath | Marvel Studios' Captain Marvel | Active 3 | Cross Out |  | 155 |
| Korath | Marvel Studios' Captain Marvel | Active 4 | Deadly Pursuit |  | 72 |
| Korath | Marvel Studios' Captain Marvel | Active 5 | Chain Blow |  | 170 |
| Kraven The Hunter | Interdimensional Hunter | Active 1 | Quietus Blow |  | 75 |
| Kraven The Hunter | Interdimensional Hunter | Active 2 | Spear Throw |  | 135 |
| Kraven The Hunter | Interdimensional Hunter | Active 3 | Law of the Wild |  | 75 |
| Kraven The Hunter | Interdimensional Hunter | Active 4 | Perfect Hunt |  | 100 |
| Kraven The Hunter | Interdimensional Hunter | Active 5 | Bomb Net |  | 125 |
| Kraven The Hunter | Interdimensional Hunter | Active Ult | Ultimate Hunt |  | 160 |
| Kraven The Hunter | Modern | Active 1 | Hunter's Tactic |  | 104 |
| Kraven The Hunter | Modern | Active 2 | Poaching |  | 66 |
| Kraven The Hunter | Modern | Active 3 | Beast Call |  | 111 |
| Kraven The Hunter | Modern | Active 4 | Trap Snare |  | 55 |
| Kraven The Hunter | Modern | Active 5 | Apex Predator |  | 108 |
| Kraven The Hunter | Modern | Active Ult | Ultimate Hunt |  | 160 |
| Lash | Marvel Studios' Agents of S.H.I.E.L.D. | Active 1 | Found Wanting |  | 39 |
| Lash | Marvel Studios' Agents of S.H.I.E.L.D. | Active 2 | Disintegrate |  | 108 |
| Lash | Marvel Studios' Agents of S.H.I.E.L.D. | Active 3 | Knock-out |  | 44 |
| Lash | Marvel Studios' Agents of S.H.I.E.L.D. | Active 4 | Undeserving |  | 18 |
| Lash | Marvel Studios' Agents of S.H.I.E.L.D. | Active 5 | Cull the Weak |  | 75 |
| Lincoln Campbell | Marvel Studios' Agents of S.H.I.E.L.D. | Active 2 | Electro-Blast |  | 38 |
| Lincoln Campbell | Marvel Studios' Agents of S.H.I.E.L.D. | Active 3 | Protective Dome |  | 12 |
| Lincoln Campbell | Marvel Studios' Agents of S.H.I.E.L.D. | Active 4 | Magnetic Repulsion |  | 32 |
| Lincoln Campbell | Marvel Studios' Agents of S.H.I.E.L.D. | Active 5 | Electrical Field |  | 102 |
| Lizard | Classic | Active 1 | Lizard Chomp |  | 63 |
| Lizard | Classic | Active 2 | Tail Slice |  | 100 |
| Lizard | Classic | Active 3 | Toxic Spit |  | 92 |
| Lizard | Classic | Active 4 | Scale Slalom |  | 111 |
| Lizard | Classic | Active Ult | Reptilian Rage |  | 160 |
| Loki | The Avengers | Active 1 | Scepter Bolt |  | 172 |
| Loki | The Avengers | Active 2 | Arcane Blast |  | 138 |
| Loki | The Avengers | Active 4 | Astral Projection |  | 52 |
| Loki | The Avengers | Active Ult | A Trick of Fate |  | 171 |
| Luke Cage | Modern | Active 1 | Dempsey Roll |  | 39 |
| Luke Cage | Modern | Active 2 | Street Style |  | 80 |
| Luke Cage | Modern | Active 4 | Sweet Christmas |  | 257 |
| Luke Cage | Modern | Active 5 | Tactical Offense |  | 232 |
| Luke Cage | Modern | Active Ult | Unbreakable Justice |  | 97 |
| Luna Snow | Modern | Active 1 | Ardent Performance |  | 80 |
| Luna Snow | Modern | Active 2 | Dark and Light |  | 79 |
| Luna Snow | Modern | Active 3 | Dancing Sensation |  | 80 |
| Luna Snow | Modern | Active 4 | Curtain Call |  | 115 |
| Luna Snow | Modern | Active 5 | Snow Flower |  | 88 |
| Luna Snow | Modern | Active Ult | Tonight |  | 80 |
| M'Baku | Black Panther: Wakanda Forever | Active Ult | Gorilla Chop |  | 175 |
| M'Baku | Marvel Studios' Avengers: Doomsday | Active Ult | Gorilla Chop |  | 175 |
| M.O.D.O.K. | Ant-Man and the Wasp: Quantumania | Active Ult | Killer Instinct |  | 180 |
| M.O.D.O.K. | CAPDOC | Active 1 | Dominance of Spirit |  | 89 |
| M.O.D.O.K. | CAPDOC | Active 2 | Doomsday Chair Shot |  | 151 |
| M.O.D.O.K. | CAPDOC | Active 3 | Impending Doom |  | 44 |
| M.O.D.O.K. | CAPDOC | Active 4 | Telekinetic Force Blast |  | 30 |
| M.O.D.O.K. | CAPDOC | Active 5 | Head-On |  | 70 |
| M.O.D.O.K. | CAPDOC | Active Ult | Killer Instinct |  | 180 |
| M.O.D.O.K. | Classic | Active Ult | Killer Instinct |  | 180 |
| M.O.D.O.K. | SPIDOC | Active 1 | Puppet Master |  | 44 |
| M.O.D.O.K. | SPIDOC | Active 2 | Pulling Strings |  | 151 |
| M.O.D.O.K. | SPIDOC | Active 3 | Designed to Web |  | 88 |
| M.O.D.O.K. | SPIDOC | Active 4 | Telekinetic Force Blast |  | 30 |
| M.O.D.O.K. | SPIDOC | Active 5 | Head-On |  | 70 |
| M.O.D.O.K. | SPIDOC | Active Ult | Killer Instinct |  | 180 |
| Magik | Krakoan Winter | Active 1 | Space Division |  | 85 |
| Magik | Krakoan Winter | Active 2 | Limbo Assault |  | 77 |
| Magik | Krakoan Winter | Active 3 | Dimension Warp |  | 50 |
| Magik | Krakoan Winter | Active 4 | Demonic Explosion |  | 80 |
| Magik | Krakoan Winter | Active 5 | Queen's Grasp |  | 70 |
| Magik | Krakoan Winter | Active Ult | Limbo's Flame |  | 126 |
| Magik | Marvel Rivals | Active Ult | Limbo's Flame |  | 126 |
| Magik | Modern | Active 1 | Magical Blade |  | 124 |
| Magik | Modern | Active 2 | Stepping Discs |  | 92 |
| Magik | Modern | Active 3 | Demons of Limbo |  | 114 |
| Magik | Modern | Active 4 | Pentagram Trap |  | 128 |
| Magik | Modern | Active 5 | Mystical Armor |  | 114 |
| Magik | Modern | Active Ult | Limbo's Flame |  | 126 |
| Magik | Phoenix Five | Active 1 | Phoenix Fire Slash |  | 135 |
| Magik | Phoenix Five | Active 2 | Stepping Discs |  | 92 |
| Magik | Phoenix Five | Active 3 | Demons of Limbo |  | 114 |
| Magik | Phoenix Five | Active 4 | Flames of Doom |  | 128 |
| Magik | Phoenix Five | Active 5 | Mystical Armor |  | 114 |
| Magik | Phoenix Five | Active Ult | Limbo's Flame |  | 126 |
| Magneto | Classic | Active 1 | Gravity Control |  | 85 |
| Magneto | Classic | Active 2 | Magnetic Sphere |  | 48 |
| Magneto | Classic | Active 3 | Magnetokinesis |  | 76 |
| Magneto | Classic | Active 4 | Magnetic Storm |  | 44 |
| Magneto | Classic | Active 5 | Magnetic Maelstrom |  | 70 |
| Magneto | Classic | Active Ult | Magnetic Mayhem |  | 120 |
| Magneto | Classic | Striker Skill | Council's Rule |  | 190 |
| Magneto | House of X | Active 1 | Gravity Control |  | 85 |
| Magneto | House of X | Active 3 | Metal Crusher |  | 72 |
| Magneto | House of X | Active 4 | Missile Deflect |  | 117 |
| Magneto | House of X | Active 5 | Metallic Mayhem |  | 108 |
| Magneto | House of X | Active Ult | Magnetic Mayhem |  | 120 |
| Magneto | House of X | Striker Skill | Council's Rule |  | 190 |
| Magneto | Krakoan Winter | Active 1 | Iron Restraint |  | 105 |
| Magneto | Krakoan Winter | Active 2 | Metallic Tempest |  | 80 |
| Magneto | Krakoan Winter | Active 3 | Winter Judgment |  | 50 |
| Magneto | Krakoan Winter | Active 4 | Missile Deflect |  | 130 |
| Magneto | Krakoan Winter | Active 5 | Magnetic Amplification |  | 48 |
| Magneto | Krakoan Winter | Active Ult | Magnetic Mayhem |  | 120 |
| Magneto | Krakoan Winter | Striker Skill | Council's Rule |  | 190 |
| Magneto | Marvel Animation's X-Men '97 | Active Ult | Magnetic Mayhem |  | 120 |
| Magneto | Marvel Animation's X-Men '97 | Striker Skill | Council's Rule |  | 190 |
| Magneto | Marvel NOW! | Active 1 | Gravity Control |  | 85 |
| Magneto | Marvel NOW! | Active 2 | Magnetic Sphere |  | 48 |
| Magneto | Marvel NOW! | Active 3 | Magnetokinesis |  | 76 |
| Magneto | Marvel NOW! | Active 4 | Magnetic Storm |  | 88 |
| Magneto | Marvel NOW! | Active 5 | Magnetic Maelstrom |  | 70 |
| Magneto | Marvel NOW! | Active Ult | Magnetic Mayhem |  | 120 |
| Magneto | Marvel NOW! | Striker Skill | Council's Rule |  | 190 |
| Makkari | Modern | Active 1 | Psionic Punch |  | 75 |
| Makkari | Modern | Active 2 | Limit Unlock |  | 40 |
| Makkari | Modern | Active 3 | Tectonic Shift |  | 85 |
| Makkari | Modern | Active 4 | Psionic Sprint |  | 60 |
| Makkari | Modern | Active 5 | Cosmic Cyclone |  | 95 |
| Makkari | Modern | Active Ult | Speed Force |  | 123 |
| Malekith | Thor: The Dark World | Active 2 | Shadow Flurry |  | 112 |
| Malekith | Thor: The Dark World | Active 3 | Extinguishing Darkness |  | 142 |
| Malekith | Thor: The Dark World | Active 4 | Storm of the Aether |  | 51 |
| Malekith | Thor: The Dark World | Active 5 | The Accursed |  | 5 |
| Mantis | Guardians of the Galaxy 2 | Active 1 | Bursting Buds |  | 83 |
| Mantis | Guardians of the Galaxy 2 | Active 2 | Back Leap |  | 79 |
| Mantis | Guardians of the Galaxy 2 | Active 4 | Energy Sawtooth |  | 101 |
| Mantis | Guardians of the Galaxy 2 | Active 5 | Psychomancy |  | 59 |
| Maximus | War of Kings | Active 1 | Deadly Invention |  | 20 |
| Maximus | War of Kings | Active 2 | Lunatic Control |  | 219 |
| Maximus | War of Kings | Active 3 | Electric Barrier |  | 76 |
| Medusa | All-New, All-Different | Active 1 | Hair Drill |  | 60 |
| Medusa | All-New, All-Different | Active 2 | Hair Constrictor |  | 146 |
| Medusa | All-New, All-Different | Active 3 | Hair Blossom |  | 76 |
| Medusa | All-New, All-Different | Active 4 | Split Ends |  | 150 |
| Medusa | All-New, All-Different | Active 5 | Queen's Embrace |  | 163 |
| Medusa | All-New, All-Different | Active Ult | Queen's Command |  | 250 |
| Mephisto | Modern | Active 1 | Hellfire Pillar |  | 60 |
| Mephisto | Modern | Active 3 | Dark Awakening |  | 100 |
| Mephisto | Modern | Active 4 | Burning Nightmare |  | 110 |
| Mephisto | Modern | Active 5 | Underworld Explosion |  | 115 |
| Mephisto | Modern | Active Ult | Soul Finality |  | 125 |
| Minn-Erva | Modern | Active 1 | Agile Spy |  | 80 |
| Minn-Erva | Modern | Active 2 | Kree Strength |  | 55 |
| Minn-Erva | Modern | Active 3 | Full Blast |  | 77 |
| Minn-Erva | Modern | Active 4 | Chain Crash |  | 100 |
| Minn-Erva | Modern | Active 5 | Genetic Manipulation |  | 102 |
| Mister Fantastic | Modern | Active 1 | Arm Wrap |  | 90 |
| Mister Fantastic | Modern | Active 2 | Elastic Punch |  | 47 |
| Mister Fantastic | Modern | Active 3 | Elastic Wheel |  | 130 |
| Mister Fantastic | Modern | Active 4 | Giant Palm |  | 169 |
| Mister Fantastic | Modern | Active 5 | Spring Attack |  | 162 |
| Mister Fantastic | Modern | Active Ult | Fantastic Punch |  | 224 |
| Mister Sinister | Modern | Active 1 | Sinister Greeting |  | 155 |
| Mister Sinister | Modern | Active 2 | Helix Beam |  | 291 |
| Mister Sinister | Modern | Active 3 | Genetic Shockwave |  | 83 |
| Mister Sinister | Modern | Active 4 | Gene Therapy |  | 227 |
| Mister Sinister | Modern | Active 5 | Sinister Clone |  | 67 |
| Mister Sinister | Modern | Active Ult | Genetic Blast |  | 120 |
| Misty Knight | All-New, All-Different | Active 1 | Frost Wave |  | 87 |
| Misty Knight | All-New, All-Different | Active 2 | Freeze Strike |  | 51 |
| Misty Knight | All-New, All-Different | Active 3 | Spark Burst |  | 144 |
| Misty Knight | All-New, All-Different | Active 4 | Cold Shoulder |  | 61 |
| Misty Knight | All-New, All-Different | Active 5 | Bionic Bomber |  | 90 |
| Mockingbird | Heroic Age | Active 1 | Twin Stave Attack |  | 48 |
| Mockingbird | Heroic Age | Active 2 | Bo-Staff Kick |  | 121 |
| Mockingbird | Heroic Age | Active 4 | Bo-Staff Strike |  | 186 |
| Mockingbird | Heroic Age | Active 5 | Bo - Staff Take Down |  | 57 |
| Molecule Man | Modern | Active 1 | Molecular Explosion |  | 70 |
| Molecule Man | Modern | Active 2 | Dark Matter |  | 150 |
| Molecule Man | Modern | Active 3 | Big Bang |  | 85 |
| Molecule Man | Modern | Active 4 | Quasar Sphere |  | 111 |
| Molecule Man | Modern | Active 5 | Wormhole Wave |  | 123 |
| Molecule Man | Modern | Active Ult | Universal Manifestation |  | 150 |
| Molten Man | Spider-Man: Far From Home | Active 1 | Magma Bomb |  | 33 |
| Molten Man | Spider-Man: Far From Home | Active 2 | Lava Bind |  | 280 |
| Molten Man | Spider-Man: Far From Home | Active 3 | Lava Flow |  | 101 |
| Molten Man | Spider-Man: Far From Home | Active 4 | Eruption |  | 70 |
| Molten Man | Spider-Man: Far From Home | Active 5 | Molten Core |  | 140 |
| Moon Girl | Marvel NOW! | Active 1 | Air Raid Siren |  | 39 |
| Moon Girl | Marvel NOW! | Active 2 | Taser Punch |  | 42 |
| Moon Girl | Marvel NOW! | Active 3 | Soda Bomb |  | 66 |
| Moon Girl | Marvel NOW! | Active 4 | Moon Beam |  | 50 |
| Moon Girl | Marvel NOW! | Active 5 | Bubble Pop |  | 23 |
| Moon Knight | Armored | Active 2 | Crescent Darts |  | 40 |
| Moon Knight | Armored | Active 3 | Staff Slam |  | 97 |
| Moon Knight | Armored | Active 5 | Lunar Eclipse |  | 91 |
| Moon Knight | Armored | Active Ult | Moonlight Hunt |  | 96 |
| Moon Knight | Blood Moon Knight | Active Ult | Moonlight Hunt |  | 96 |
| Moon Knight | Marvel Studios' Moon Knight | Active 1 | Club Blow |  | 75 |
| Moon Knight | Marvel Studios' Moon Knight | Active 2 | Crescent Throw |  | 70 |
| Moon Knight | Marvel Studios' Moon Knight | Active 3 | Mercenary Bombing |  | 200 |
| Moon Knight | Marvel Studios' Moon Knight | Active 4 | Crescent Attack |  | 85 |
| Moon Knight | Marvel Studios' Moon Knight | Active 5 | Judgment of the Moon |  | 82 |
| Moon Knight | Marvel Studios' Moon Knight | Active Ult | Moonlight Hunt |  | 96 |
| Moon Knight | Modern | Active 1 | Moon Strike |  | 67 |
| Moon Knight | Modern | Active 2 | Crescent Boomerang |  | 115 |
| Moon Knight | Modern | Active 3 | Staff Slam |  | 97 |
| Moon Knight | Modern | Active 5 | Lunar Eclipse |  | 91 |
| Moon Knight | Modern | Active Ult | Moonlight Hunt |  | 96 |
| Moon Knight | Mr. Knight | Active 1 | Baton Beatdown |  | 111 |
| Moon Knight | Mr. Knight | Active 2 | Crescent Throw |  | 80 |
| Moon Knight | Mr. Knight | Active 3 | Gentleman's Finish |  | 200 |
| Moon Knight | Mr. Knight | Active 4 | Shotgun Showdown |  | 150 |
| Moon Knight | Mr. Knight | Active 5 | Lunar Punishment |  | 99 |
| Moon Knight | Mr. Knight | Active Ult | Moonlight Hunt |  | 96 |
| Moonstone | Dark Avengers | Active 1 | Energy Spin Kick |  | 140 |
| Moonstone | Dark Avengers | Active 2 | Intangible Revenge |  | 150 |
| Moonstone | Dark Avengers | Active 3 | Moonlight Stomp |  | 180 |
| Moonstone | Dark Avengers | Active 4 | Mind Control Shockwave |  | 85 |
| Moonstone | Dark Avengers | Active 5 | Disappearing Blast |  | 180 |
| Moonstone | Dark Avengers | Active Ult | Moonstone Eclipse |  | 120 |
| Morbius | Modern | Active 1 | Relentless Claw |  | 95 |
| Morbius | Modern | Active 2 | Fatal Uppercut |  | 100 |
| Morbius | Modern | Active 3 | Vampire's Wrath |  | 200 |
| Morbius | Modern | Active 4 | Blood-Drenched Bite |  | 115 |
| Morbius | Modern | Active 5 | Shadowed Slice |  | 155 |
| Morbius | Modern | Active Ult | Blood Hunt |  | 95 |
| Morgan le Fay | Classic | Active Ult | Mystic Annihilator |  | 180 |
| Morgan le Fay | Fallen Soul | Active 1 | Witch's Bones |  | 100 |
| Morgan le Fay | Fallen Soul | Active 2 | Cursed Skull |  | 130 |
| Morgan le Fay | Fallen Soul | Active 3 | Spiritual Embrace |  | 100 |
| Morgan le Fay | Fallen Soul | Active 4 | Curse of Corruption |  | 90 |
| Morgan le Fay | Fallen Soul | Active 5 | Underworld Assault |  | 80 |
| Morgan le Fay | Fallen Soul | Active Ult | Mystic Annihilator |  | 180 |
| Morgan le Fay | Modern | Active 1 | Time Orb |  | 22 |
| Morgan le Fay | Modern | Active 2 | Sharp Wave |  | 40 |
| Morgan le Fay | Modern | Active 3 | Do My Biddings |  | 63 |
| Morgan le Fay | Modern | Active 4 | Meteor Rain |  | 207 |
| Morgan le Fay | Modern | Active 5 | Magic Strike |  | 75 |
| Morgan le Fay | Modern | Active Ult | Mystic Annihilator |  | 180 |
| Ms. Marvel (Kamala Khan) | All-New, All-Different | Active 1 | Enlarge Hook |  | 124 |
| Ms. Marvel (Kamala Khan) | All-New, All-Different | Active 2 | Shifting Punch |  | 114 |
| Ms. Marvel (Kamala Khan) | All-New, All-Different | Active 3 | Morphing Stomp |  | 187 |
| Ms. Marvel (Kamala Khan) | All-New, All-Different | Active 4 | Party Smash |  | 86 |
| Ms. Marvel (Kamala Khan) | All-New, All-Different | Active 5 | Polymorph |  | 198 |
| Ms. Marvel (Kamala Khan) | All-New, All-Different | Active Ult | Rise of a Hero |  | 170 |
| Mysterio | Classic | Active 1 | Bat Frenzy |  | 15 |
| Mysterio | Classic | Active 2 | Giant Phantom |  | 35 |
| Mysterio | Classic | Active 4 | Sleight of Hand |  | 50 |
| Mysterio | Classic | Active 5 | Grand Finale |  | 33 |
| Mysterio | Classic | Active Ult | Lethal Illusion |  | 120 |
| Namor | Black Panther: Wakanda Forever | Active Ult | King of Atlantis' Command |  | 180 |
| Namor | Classic | Active 1 | Spear Strike |  | 85 |
| Namor | Classic | Active 2 | Trident Blast |  | 95 |
| Namor | Classic | Active 3 | Wave Slam |  | 100 |
| Namor | Classic | Active 4 | Kraken Attack |  | 135 |
| Namor | Classic | Active 5 | Killer Whale Raid |  | 111 |
| Namor | Classic | Active Ult | King of Atlantis' Command |  | 180 |
| Namor | Phoenix Five | Active 1 | Spear Strike |  | 75 |
| Namor | Phoenix Five | Active 2 | Trident Blast |  | 80 |
| Namor | Phoenix Five | Active 3 | Flaming Wave |  | 113 |
| Namor | Phoenix Five | Active 4 | Kraken Attack |  | 135 |
| Namor | Phoenix Five | Active 5 | Burning Trident |  | 68 |
| Namor | Phoenix Five | Active Ult | Sea of Fire |  | 126 |
| Nebula | Guardians of the Galaxy | Active 1 | Elegant Kick |  | 91 |
| Nebula | Guardians of the Galaxy | Active 2 | Sudden Strike |  | 131 |
| Nebula | Guardians of the Galaxy | Active 3 | Vicious Spree |  | 29 |
| Nebula | Guardians of the Galaxy | Active 4 | Dagger Dance |  | 32 |
| Nebula | Guardians of the Galaxy | Active 5 | Shooting Star |  | 115 |
| Negasonic Teenage Warhead | Modern | Active 1 | Negasonic Boom |  | 120 |
| Negasonic Teenage Warhead | Modern | Active 2 | Tri-Fire Rush |  | 65 |
| Negasonic Teenage Warhead | Modern | Active 3 | Repellant Shockwave |  | 105 |
| Negasonic Teenage Warhead | Modern | Active 4 | Teen Gatling Blow |  | 115 |
| Negasonic Teenage Warhead | Modern | Active 5 | Warhead Charge |  | 138 |
| Nick Fury | Modern | Active 1 | Smoke Shot |  | 208 |
| Nick Fury | Modern | Active 2 | Old Partners |  | 60 |
| Nick Fury | Modern | Active 3 | Electric Grenade |  | 155 |
| Nick Fury | Modern | Active 4 | S.H.I.E.L.D. Turret |  | 38 |
| Nick Fury | Modern | Active 5 | S.H.I.E.L.D. Air Strike |  | 149 |
| Nightcrawler | Modern | Active 1 | Blind Side |  | 101 |
| Nightcrawler | Modern | Active 2 | Dimensional Wave |  | 100 |
| Nightcrawler | Modern | Active 3 | Fencing Master |  | 109 |
| Nightcrawler | Modern | Active 4 | Acrobatic Instinct |  | 108 |
| Nightcrawler | Modern | Active 5 | Nightmare Barrage |  | 160 |
| Nightcrawler | Modern | Active Ult | Night Raid |  | 100 |
| Nova (Richard Rider) | Modern | Active 1 | Nova Blast |  | 26 |
| Nova (Richard Rider) | Modern | Active 2 | Light Speed Strike |  | 19 |
| Nova (Richard Rider) | Modern | Active 3 | Chain Explosion Smash |  | 72 |
| Nova (Richard Rider) | Modern | Active 4 | Nova Force Sphere |  | 71 |
| Nova (Richard Rider) | Modern | Active 5 | Supernova Crash |  | 103 |
| Nova (Sam Alexander) | All-New, All-Different | Active 1 | Human Rocket |  | 146 |
| Nova (Sam Alexander) | All-New, All-Different | Active 2 | Rocket Blast |  | 75 |
| Nova (Sam Alexander) | All-New, All-Different | Active 3 | Nova Blast |  | 94 |
| Nova (Sam Alexander) | All-New, All-Different | Active 4 | Energy Orbs |  | 117 |
| Nova (Sam Alexander) | All-New, All-Different | Active 5 | Nova Force |  | 96 |
| Nova (Sam Alexander) | All-New, All-Different | Active Ult | Supernova Collision |  | 110 |
| Odin | All-Father | Active 1 | Odinforce Slash |  | 42 |
| Odin | All-Father | Active 2 | Gungnir Gouge |  | 52 |
| Odin | All-Father | Active 3 | Raven Pulse |  | 115 |
| Odin | All-Father | Active 4 | Sacred Sky Piercer |  | 133 |
| Odin | All-Father | Active Ult | Triumph of Asgard |  | 95 |
| Odin | Avengers 1,000,000 BC | Active 1 | Hammer of Justice |  | 100 |
| Odin | Avengers 1,000,000 BC | Active 2 | Glorious Strike |  | 80 |
| Odin | Avengers 1,000,000 BC | Active 3 | Wrathful Wave |  | 95 |
| Odin | Avengers 1,000,000 BC | Active 4 | Mjolnir Strike |  | 70 |
| Odin | Avengers 1,000,000 BC | Active 5 | Giant Thunderstorm |  | 138 |
| Odin | Avengers 1,000,000 BC | Active Ult | Triumph of Asgard |  | 95 |
| Odin | Lord of Asgard | Active Ult | Triumph of Asgard |  | 95 |
| Odin | Modern | Active 2 | Odin Charge |  | 42 |
| Odin | Modern | Active 3 | Asgardian Barrier |  | 107 |
| Odin | Modern | Active 4 | Odin's Wrath |  | 103 |
| Odin | Modern | Active 5 | All-Father's Judgment |  | 131 |
| Odin | Modern | Active Ult | Triumph of Asgard |  | 95 |
| Phil Coulson | Marvel Studios' Agents of S.H.I.E.L.D. | Active 1 | Coulson's Revenge |  | 38 |
| Phil Coulson | Marvel Studios' Agents of S.H.I.E.L.D. | Active 2 | Harnessing the Destroyer |  | 24 |
| Phil Coulson | Marvel Studios' Agents of S.H.I.E.L.D. | Active 4 | Coulson Special |  | 167 |
| Phyla-Vell | Modern | Active 1 | Slash and Bash |  | 42 |
| Phyla-Vell | Modern | Active 2 | Quantum Whirlwind |  | 75 |
| Phyla-Vell | Modern | Active 3 | Justice Lariat |  | 53 |
| Phyla-Vell | Modern | Active 4 | Energy Eruption |  | 88 |
| Phyla-Vell | Modern | Active 5 | Quantum Blade Blast |  | 101 |
| Polaris | Modern | Active 1 | Metallic Control |  | 80 |
| Polaris | Modern | Active 2 | Magnetic Field Emission |  | 140 |
| Polaris | Modern | Active 3 | Polarity Explosion |  | 95 |
| Polaris | Modern | Active 4 | Rebar Crash |  | 150 |
| Polaris | Modern | Active 5 | Overpowering Polarity |  | 110 |
| Polaris | Modern | Active Ult | Polarity Prison |  | 150 |
| Polaris | Uncanny X-Men | Active 2 | Repulsion Blast |  | 80 |
| Polaris | Uncanny X-Men | Active 3 | Gravitation Bomb |  | 80 |
| Polaris | Uncanny X-Men | Active 4 | Magnetic Resonance Explosion |  | 80 |
| Polaris | Uncanny X-Men | Active 5 | Twisted Magnetic Field |  | 125 |
| Polaris | Uncanny X-Men | Active Ult | Polarity Prison |  | 150 |
| Professor X | Classic | Active 2 | Mental Disruption |  | 35 |
| Professor X | Classic | Active 3 | Energy Wave |  | 80 |
| Professor X | Classic | Active 4 | Phantom Flash |  | 115 |
| Professor X | Classic | Active 5 | Mind Over Matter |  | 100 |
| Professor X | Classic | Active Ult | Cerebro Scan |  | 100 |
| Professor X | Classic | Striker Skill | Xavier's Focus |  | 180 |
| Professor X | Modern | Active 1 | Mental Shock |  | 55 |
| Professor X | Modern | Active 2 | X-Blast |  | 35 |
| Professor X | Modern | Active 3 | Brainwave Warp |  | 65 |
| Professor X | Modern | Active 4 | Phantom Flash |  | 115 |
| Professor X | Modern | Active 5 | Mind Over Matter |  | 100 |
| Professor X | Modern | Active Ult | Cerebro Scan |  | 100 |
| Professor X | Modern | Striker Skill | Xavier's Focus |  | 180 |
| Professor X | Quiet Council | Active 1 | Mind Break |  | 85 |
| Professor X | Quiet Council | Active 2 | Psyche Smasher |  | 70 |
| Professor X | Quiet Council | Active 3 | Cerebro Link |  | 90 |
| Professor X | Quiet Council | Active 4 | Silent Festival |  | 160 |
| Professor X | Quiet Council | Active 5 | Brain Wave Shock |  | 90 |
| Professor X | Quiet Council | Active Ult | Cerebro Scan |  | 100 |
| Professor X | Quiet Council | Striker Skill | Xavier's Focus |  | 180 |
| Proxima Midnight | Infinity | Active 1 | Impact Blow |  | 98 |
| Proxima Midnight | Infinity | Active 2 | Midnight Blow |  | 81 |
| Proxima Midnight | Infinity | Active 3 | Velocity Strike |  | 92 |
| Proxima Midnight | Infinity | Active 4 | Piercing Abyss |  | 157 |
| Proxima Midnight | Infinity | Active 5 | Midnight Sky |  | 129 |
| Proxima Midnight | Infinity | Active Ult | Obsidian Shockwave |  | 120 |
| Psylocke | X-Force | Active 2 | Psychic Slash |  | 64 |
| Psylocke | X-Force | Active 3 | Psychic Shuriken |  | 102 |
| Psylocke | X-Force | Active 4 | Psychic Blade |  | 124 |
| Psylocke | X-Force | Active 5 | Butterfly Phantasm |  | 89 |
| Psylocke | X-Force | Active Ult | Excalibur Attack |  | 120 |
| Punisher | Cosmic Ghost Rider | Active 1 | Cosmic Revenge |  | 81 |
| Punisher | Cosmic Ghost Rider | Active 2 | Furious Lava Lash |  | 86 |
| Punisher | Cosmic Ghost Rider | Active 3 | Hellchain Wave |  | 69 |
| Punisher | Cosmic Ghost Rider | Active 4 | Power Cosmic Pulse |  | 115 |
| Punisher | Cosmic Ghost Rider | Active 5 | Hellcycle Shock Wave |  | 132 |
| Punisher | Cosmic Ghost Rider | Active Ult | Merciless Punishment |  | 180 |
| Punisher | Fist of the Beast | Active 1 | Slash of the Hand |  | 70 |
| Punisher | Fist of the Beast | Active 2 | Killer Stunt |  | 55 |
| Punisher | Fist of the Beast | Active 3 | Road to Death |  | 140 |
| Punisher | Fist of the Beast | Active 4 | Beast's Wrath |  | 85 |
| Punisher | Fist of the Beast | Active 5 | Final Hunt |  | 95 |
| Punisher | Fist of the Beast | Active Ult | Merciless Punishment |  | 180 |
| Punisher | Marvel Legacy | Active 1 | Oppressive Shot |  | 88 |
| Punisher | Marvel Legacy | Active 2 | Suppression Fire |  | 82 |
| Punisher | Marvel Legacy | Active 4 | Target Acquired |  | 67 |
| Punisher | Marvel Legacy | Active 5 | The Punisher |  | 82 |
| Punisher | Marvel Legacy | Active Ult | Merciless Punishment |  | 180 |
| Punisher | Marvel Studios' Daredevil | Active 1 | Grenade Throw |  | 60 |
| Punisher | Marvel Studios' Daredevil | Active 2 | Flare |  | 112 |
| Punisher | Marvel Studios' Daredevil | Active 3 | Wild Shot |  | 70 |
| Punisher | Marvel Studios' Daredevil | Active 4 | Rocket Shower |  | 71 |
| Punisher | Marvel Studios' Daredevil | Active Ult | Merciless Punishment |  | 180 |
| Punisher | Marvel Television's Daredevil: Born Again | Active Ult | Merciless Punishment |  | 180 |
| Punisher | Modern | Active 1 | Grenade Throw |  | 60 |
| Punisher | Modern | Active 2 | Flare |  | 112 |
| Punisher | Modern | Active 4 | Punish the Guilty |  | 100 |
| Punisher | Modern | Active 5 | Incendiary Rocket |  | 42 |
| Punisher | Modern | Active Ult | Merciless Punishment |  | 180 |
| Punisher | Noir | Active 1 | Grenade Throw |  | 60 |
| Punisher | Noir | Active 2 | Flare |  | 112 |
| Punisher | Noir | Active 3 | Killer Instinct |  | 31 |
| Punisher | Noir | Active 4 | Punish the Guilty |  | 100 |
| Punisher | Noir | Active 5 | Incendiary Rocket |  | 42 |
| Punisher | Noir | Active Ult | Merciless Punishment |  | 180 |
| Punisher | War Journal | Active 1 | Grenade Throw |  | 60 |
| Punisher | War Journal | Active 2 | Flare |  | 112 |
| Punisher | War Journal | Active 4 | Rocket Shower |  | 71 |
| Punisher | War Journal | Active 5 | Incendiary Rocket |  | 42 |
| Punisher | War Journal | Active Ult | Merciless Punishment |  | 180 |
| Quasar (Avril Kincaid) | All-New, All-Different | Active 1 | Energy Kick |  | 72 |
| Quasar (Avril Kincaid) | All-New, All-Different | Active 2 | Energy Stream |  | 60 |
| Quasar (Avril Kincaid) | All-New, All-Different | Active 3 | Quantum Portal |  | 69 |
| Quasar (Avril Kincaid) | All-New, All-Different | Active 4 | Big Bang |  | 35 |
| Quasar (Avril Kincaid) | All-New, All-Different | Active 5 | Pouring Light |  | 152 |
| Quasar (Avril Kincaid) | All-New, All-Different | Active Ult | Quantum Impact |  | 100 |
| Quicksilver | Classic | Active 1 | Explosive Acceleration |  | 102 |
| Quicksilver | Classic | Active 2 | Speed Tornado |  | 47 |
| Quicksilver | Classic | Active 3 | Not Yet? |  | 145 |
| Quicksilver | Classic | Active 4 | Light Speeding |  | 50 |
| Quicksilver | Classic | Active 5 | Days of Thunder |  | 30 |
| Quicksilver | Classic | Active Ult | Infinite Sprint |  | 175 |
| Rachel Summers | Modern | Active 1 | Psychokinetic Smash |  | 88 |
| Rachel Summers | Modern | Active 2 | Object Manipulation |  | 45 |
| Rachel Summers | Modern | Active 3 | Black Hole |  | 80 |
| Rachel Summers | Modern | Active 4 | Cosmic Apocalypse |  | 102 |
| Rachel Summers | Modern | Active 5 | Wings of the Phoenix |  | 85 |
| Red Guardian | Modern | Active 1 | Shield Blow |  | 50 |
| Red Guardian | Modern | Active 2 | Shield Edge Strike |  | 65 |
| Red Guardian | Modern | Active 3 | Slam of Fury |  | 79 |
| Red Guardian | Modern | Active 4 | Justice Blow |  | 60 |
| Red Guardian | Modern | Active 5 | Guardian Shatter |  | 103 |
| Red Guardian | Modern | Active Ult | Red Heroes' Entrance |  | 130 |
| Red Hulk | Modern | Active 1 | Burning Fury |  | 95 |
| Red Hulk | Modern | Active 2 | Hulk Blast |  | 104 |
| Red Hulk | Modern | Active 3 | Irradiate |  | 68 |
| Red Hulk | Modern | Active 4 | Blazing Leap |  | 41 |
| Red Hulk | Modern | Active 5 | Avalanche Smash |  | 95 |
| Red She-Hulk | Modern | Active 1 | Vicious Fist |  | 70 |
| Red She-Hulk | Modern | Active 2 | Raging Dropkick |  | 80 |
| Red She-Hulk | Modern | Active 3 | Angered Provoking |  | 150 |
| Red She-Hulk | Modern | Active 4 | Red Slicer |  | 120 |
| Red She-Hulk | Modern | Active 5 | Blade Eruption |  | 125 |
| Red Skull | Captain America: The First Avenger | Active 1 | Rapid Fire |  | 100 |
| Red Skull | Captain America: The First Avenger | Active 2 | Fatal Blow |  | 210 |
| Red Skull | Captain America: The First Avenger | Active 4 | Cosmic Cube Destruction |  | 339 |
| Red Skull | Captain America: The First Avenger | Active 5 | Legion of Hydra |  | 164 |
| Red Skull | Captain America: The First Avenger | Active Ult | Hydra Rallying Cry |  | 160 |
| Rescue | Marvel Studios' Avengers: Endgame | Active 1 | Tracking Missile |  | 79 |
| Rescue | Marvel Studios' Avengers: Endgame | Active 2 | Boost Up |  | 95 |
| Rescue | Marvel Studios' Avengers: Endgame | Active 3 | Electric Force Field |  | 88 |
| Rescue | Marvel Studios' Avengers: Endgame | Active 4 | Repulsor Coil |  | 114 |
| Rescue | Marvel Studios' Avengers: Endgame | Active 5 | Hyper Charge |  | 148 |
| Rescue | Marvel Studios' Avengers: Endgame | Active Ult | Armor Force |  | 49 |
| Rhino | Classic | Active 1 | Rhino Horn |  | 55 |
| Rhino | Classic | Active 2 | Rhino Charge |  | 75 |
| Rhino | Classic | Active 3 | Rhino Roar |  | 117 |
| Rhino | Classic | Active 4 | Ground Collapse |  | 67 |
| Rhino | Classic | Active 5 | Rhino Frenzy |  | 105 |
| Rhino | Classic | Active Ult | Endless Charge |  | 160 |
| Rhino | Uncanny Spider-Man | Active Ult | Endless Charge |  | 160 |
| Rocket Raccoon | Guardians of the Galaxy | Active 1 | Heavy Machine Gun |  | 17 |
| Rocket Raccoon | Guardians of the Galaxy | Active 2 | Covering Fire |  | 53 |
| Rocket Raccoon | Guardians of the Galaxy | Active 3 | Trip Mine |  | 145 |
| Rocket Raccoon | Guardians of the Galaxy | Active 4 | Ion Cannon |  | 326 |
| Rocket Raccoon | Guardians of the Galaxy | Active 5 | I've got a plan |  | 37 |
| Rogue | Classic | Active 1 | Rapid Barrage |  | 127 |
| Rogue | Classic | Active 2 | Power Absorption |  | 88 |
| Rogue | Classic | Active 3 | Drain Punch |  | 189 |
| Rogue | Classic | Active 4 | Piledriver |  | 100 |
| Rogue | Classic | Active 5 | Energy Explosion |  | 163 |
| Rogue | Classic | Active Ult | Ultimate Absorption |  | 190 |
| Ronan | Guardians of the Galaxy | Active 1 | Tip the Scales |  | 146 |
| Ronan | Guardians of the Galaxy | Active 3 | Arbitration |  | 195 |
| Ronan | Guardians of the Galaxy | Active 4 | Law Enforcer |  | 121 |
| Ronan | Guardians of the Galaxy | Active 5 | Judgment Call |  | 108 |
| Sabretooth | Brotherhood of Mutants | Active 1 | Scratching Upper |  | 110 |
| Sabretooth | Brotherhood of Mutants | Active 2 | Lethal Nail |  | 105 |
| Sabretooth | Brotherhood of Mutants | Active 3 | Terrible Roar |  | 105 |
| Sabretooth | Brotherhood of Mutants | Active 4 | Fierce Attack |  | 120 |
| Sabretooth | Brotherhood of Mutants | Active 5 | Brutal Hunt |  | 124 |
| Sandman | Classic | Active 1 | Sand Scrape |  | 146 |
| Sandman | Classic | Active 2 | Sand Stretch |  | 66 |
| Sandman | Classic | Active 4 | Sand Storm |  | 42 |
| Sandman | Classic | Active 5 | Sand Wave |  | 145 |
| Sandman | Classic | Active Ult | Sand Raid |  | 120 |
| Satana | Modern | Active 1 | Dancing Flame |  | 81 |
| Satana | Modern | Active 2 | Flamethrower |  | 42 |
| Satana | Modern | Active 3 | Little Minion |  | 130 |
| Satana | Modern | Active 4 | Fire Barrier |  | 89 |
| Satana | Modern | Active 5 | Succubus Army |  | 81 |
| Scarlet Spider | Gift Deliverer | Active Ult | Identity Breakdown |  | 118 |
| Scarlet Spider | Modern | Active 2 | Webbing Bombardment |  | 75 |
| Scarlet Spider | Modern | Active 3 | Instinctive Blow |  | 145 |
| Scarlet Spider | Modern | Active 4 | Spider-Mine Detonation |  | 97 |
| Scarlet Spider | Modern | Active 5 | Scarlet Explosion |  | 102 |
| Scarlet Spider | Modern | Active Ult | Identity Breakdown |  | 118 |
| Scarlet Witch | Classic | Active 1 | Obsession |  | 73 |
| Scarlet Witch | Classic | Active 2 | Dimension Lift |  | 109 |
| Scarlet Witch | Classic | Active 3 | Hex |  | 92 |
| Scarlet Witch | Classic | Active 4 | Chaos Sphere |  | 142 |
| Scarlet Witch | Classic | Active 5 | Collapsing Reality |  | 45 |
| Scarlet Witch | Classic | Active Ult | Reality Collapse |  | 110 |
| Scorpion | Marvel Studios' Spider-Man: Brand New Day | Active Ult | Scorpion Burst |  | 150 |
| Scorpion | Modern | Active 1 | Scorpion Sting |  | 55 |
| Scorpion | Modern | Active 2 | Spinning Rage |  | 75 |
| Scorpion | Modern | Active 3 | Venomous Laser |  | 90 |
| Scorpion | Modern | Active 4 | Prey Piercer |  | 85 |
| Scorpion | Modern | Active 5 | Scorpion Slam |  | 90 |
| Scorpion | Modern | Active Ult | Scorpion Burst |  | 150 |
| Scream | Modern | Active 1 | Screeching Attack |  | 90 |
| Scream | Modern | Active 2 | Trichokinetic Whip |  | 100 |
| Scream | Modern | Active 3 | Screaming Sphere |  | 85 |
| Scream | Modern | Active 4 | Hair Blade Spin |  | 140 |
| Scream | Modern | Active 5 | Symbiote Pierce |  | 130 |
| Scream | Modern | Active Ult | Writhing Cry |  | 130 |
| Scream | Silence | Active 1 | Screeching Attack |  | 90 |
| Scream | Silence | Active 2 | Silence Slash |  | 100 |
| Scream | Silence | Active 3 | Urchin Strike |  | 95 |
| Scream | Silence | Active 4 | Pain Trident |  | 110 |
| Scream | Silence | Active 5 | Soul Mutilation |  | 130 |
| Scream | Silence | Active Ult | Writhing Cry |  | 130 |
| Sentinel | Modern | Active 1 | Rocket Punch |  | 91 |
| Sentinel | Modern | Active 2 | Mutant Detected |  | 65 |
| Sentinel | Modern | Active 3 | Suppress Fire |  | 183 |
| Sentinel | Modern | Active 4 | Cable Tether |  | 133 |
| Sentinel | Modern | Active 5 | Sentinel Army |  | 103 |
| Sentry | Modern | Active 2 | Hero's Dash |  | 94 |
| Sentry | Modern | Active 3 | Golden Advance |  | 125 |
| Sentry | Modern | Active 4 | Energy Quake |  | 90 |
| Sentry | Modern | Active 5 | Solar Explosion |  | 160 |
| Sentry | Modern | Active Ult | Thousand Sun Crash |  | 200 |
| Sersi | Modern | Active 1 | Magic Whip |  | 65 |
| Sersi | Modern | Active 2 | Delusion Glow |  | 50 |
| Sersi | Modern | Active 3 | Energy Shield |  | 65 |
| Sersi | Modern | Active 4 | Phantom Blast |  | 135 |
| Sersi | Modern | Active 5 | Beads of Destruction |  | 125 |
| Sersi | Modern | Active Ult | Illusion Force |  | 115 |
| Shadow Shell | Modern | Active 1 | Umbrella Shot |  | 65 |
| Shadow Shell | Modern | Active 2 | Shadow Blast |  | 95 |
| Shadow Shell | Modern | Active 3 | Serpent Strike |  | 125 |
| Shadow Shell | Modern | Active 4 | Torrential Poison |  | 85 |
| Shadow Shell | Modern | Active 5 | Venomous Destruction |  | 60 |
| Shadow Shell | Modern | Active Ult | Venomous Roar |  | 130 |
| Shadow Shell | Moon Temple Defenders | Active 1 | Serpent Shot |  | 87 |
| Shadow Shell | Moon Temple Defenders | Active 2 | Toxic Explosion |  | 120 |
| Shadow Shell | Moon Temple Defenders | Active 3 | Poison Zone |  | 87 |
| Shadow Shell | Moon Temple Defenders | Active 4 | Finality Mist |  | 87 |
| Shadow Shell | Moon Temple Defenders | Active 5 | Northern Tornado |  | 87 |
| Shadow Shell | Moon Temple Defenders | Active Ult | Venomous Roar |  | 130 |
| Shang-Chi | Modern | Active 1 | Nunchaku Knockout |  | 60 |
| Shang-Chi | Modern | Active 2 | Mystic Clone |  | 69 |
| Shang-Chi | Modern | Active 4 | Mystic Barrage |  | 47 |
| Shang-Chi | Modern | Active 5 | Mystic Army |  | 52 |
| She-Hulk | All-New | Active 1 | Opening Statement |  | 81 |
| She-Hulk | All-New | Active 2 | Move to Strike |  | 110 |
| She-Hulk | All-New | Active 3 | Cross Examination |  | 40 |
| She-Hulk | All-New | Active 4 | Objection! |  | 50 |
| She-Hulk | All-New | Active 5 | Exhibit A |  | 121 |
| She-Hulk | All-New | Active Ult | Sentence: Smash |  | 150 |
| She-Hulk | Avengers | Active 1 | Opening Statement |  | 86 |
| She-Hulk | Avengers | Active 2 | Punishing Dash |  | 120 |
| She-Hulk | Avengers | Active 3 | Cross Examination |  | 76 |
| She-Hulk | Avengers | Active 4 | Gamma Conviction |  | 130 |
| She-Hulk | Avengers | Active 5 | Gamma Beam |  | 200 |
| She-Hulk | Avengers | Active Ult | Sentence: Smash |  | 150 |
| She-Hulk | Fantastic Four | Active 1 | Opening Statement |  | 86 |
| She-Hulk | Fantastic Four | Active 2 | Move to Strike |  | 95 |
| She-Hulk | Fantastic Four | Active 3 | Cross Examination |  | 76 |
| She-Hulk | Fantastic Four | Active 4 | Objection! |  | 101 |
| She-Hulk | Fantastic Four | Active 5 | Exhibit A |  | 145 |
| She-Hulk | Fantastic Four | Active Ult | Sentence: Smash |  | 150 |
| She-Hulk | Marvel Studios' She-Hulk: Attorney at Law | Active Ult | Sentence: Smash |  | 150 |
| She-Hulk | Secret Wars: A-Force | Active 1 | Opening Statement |  | 81 |
| She-Hulk | Secret Wars: A-Force | Active 2 | Move to Strike |  | 110 |
| She-Hulk | Secret Wars: A-Force | Active 3 | Cross Examination |  | 40 |
| She-Hulk | Secret Wars: A-Force | Active 4 | Objection! |  | 50 |
| She-Hulk | Secret Wars: A-Force | Active 5 | Exhibit A |  | 121 |
| She-Hulk | Secret Wars: A-Force | Active Ult | Sentence: Smash |  | 150 |
| Shuri | Black Panther: Wakanda Forever | Active Ult | Embrace of the Ancestors |  | 100 |
| Shuri | Marvel Legacy | Active Ult | Embrace of the Ancestors |  | 100 |
| Shuri | Marvel Studios' Black Panther | Active Ult | Embrace of the Ancestors |  | 100 |
| Sif | Marvel Studios' Agents of S.H.I.E.L.D. | Active 1 | Sudden Stab |  | 43 |
| Sif | Marvel Studios' Agents of S.H.I.E.L.D. | Active 2 | Combat Strike |  | 53 |
| Sif | Marvel Studios' Agents of S.H.I.E.L.D. | Active 3 | Attack Edge |  | 104 |
| Sif | Marvel Studios' Agents of S.H.I.E.L.D. | Active 4 | For Glory! |  | 31 |
| Sif | Marvel Studios' Agents of S.H.I.E.L.D. | Active 5 | For Honor! |  | 24 |
| Sif | Marvel Studios' Agents of S.H.I.E.L.D. | Active Ult | Glorious Advance |  | 120 |
| Silk | All-New, All-Different | Active 1 | Spider and Fly |  | 76 |
| Silk | All-New, All-Different | Active 2 | Look Behind You |  | 183 |
| Silk | All-New, All-Different | Active 3 | Shield Smash |  | 123 |
| Silk | All-New, All-Different | Active 4 | Web Rebound |  | 93 |
| Silk | All-New, All-Different | Active 5 | The Yo-Yo |  | 16 |
| Silk | All-New, All-Different | Active Ult | Unseen Spider Strike |  | 180 |
| Silver Samurai | Modern | Active 1 | One-handed thrust |  | 85 |
| Silver Samurai | Modern | Active 2 | Flame Slash |  | 65 |
| Silver Samurai | Modern | Active 3 | Tachyon Blade |  | 85 |
| Silver Samurai | Modern | Active 4 | Taiatari Kendo |  | 150 |
| Silver Samurai | Modern | Active 5 | Kaiten-Giri |  | 50 |
| Silver Samurai | Modern | Active Ult | Warrior's Footsteps |  | 130 |
| Silver Surfer | Modern | Active 1 | Board Bash |  | 80 |
| Silver Surfer | Modern | Active 2 | Cosmic Blast |  | 110 |
| Silver Surfer | Modern | Active 3 | Aura of Radiance |  | 202 |
| Silver Surfer | Modern | Active 4 | Blazing Light |  | 102 |
| Silver Surfer | Modern | Active 5 | Birth of a Star |  | 188 |
| Silver Surfer | Modern | Active Ult | Galaxy Burst |  | 135 |
| Sin | All-New, All-Different | Active 1 | Pistol Whip |  | 101 |
| Sin | All-New, All-Different | Active 2 | Strafe Shot |  | 85 |
| Sin | All-New, All-Different | Active 3 | Rapid Handgun |  | 119 |
| Sin | All-New, All-Different | Active 5 | Eternal Sin |  | 273 |
| Singularity | Secret Wars: A-Force | Active 1 | Ablation |  | 96 |
| Singularity | Secret Wars: A-Force | Active 2 | Space Fold |  | 82 |
| Singularity | Secret Wars: A-Force | Active 3 | Supernova |  | 14 |
| Singularity | Secret Wars: A-Force | Active 4 | Meteorite |  | 132 |
| Singularity | Secret Wars: A-Force | Active 5 | Dimensional Tear |  | 118 |
| Sister Grimm | Secret Wars: A-Force | Active 1 | Float On |  | 180 |
| Sister Grimm | Secret Wars: A-Force | Active 2 | Punish |  | 128 |
| Sister Grimm | Secret Wars: A-Force | Active 3 | Angry Like a Wolf |  | 125 |
| Sister Grimm | Secret Wars: A-Force | Active 5 | Rock and Roll |  | 54 |
| Skurge | Marvel Studios' Thor: Ragnarok | Active Ult | Warrior's Determination |  | 123 |
| Slapstick | Modern | Active 1 | Exploding Home Run |  | 112 |
| Slapstick | Modern | Active 2 | Not Your Regular Hammer Throw |  | 41 |
| Slapstick | Modern | Active 3 | Rolling Boulder Bomb |  | 89 |
| Slapstick | Modern | Active 4 | Mallet Twister |  | 61 |
| Slapstick | Modern | Active 5 | Slapstick Tricky Schtick |  | 122 |
| Songbird | New Avengers | Active 1 | Sonic Wall |  | 20 |
| Songbird | New Avengers | Active 4 | Sonic Armory |  | 88 |
| Songbird | New Avengers | Active 5 | Sonic Maelstrom |  | 223 |
| Spider-Gwen | All-New, All-Different | Active 1 | Kick-Tock |  | 105 |
| Spider-Gwen | All-New, All-Different | Active 2 | Spin n' Pin |  | 79 |
| Spider-Gwen | All-New, All-Different | Active 3 | What Goes Up... |  | 61 |
| Spider-Gwen | All-New, All-Different | Active 4 | The Blender |  | 19 |
| Spider-Gwen | All-New, All-Different | Active 5 | One-Two Kick |  | 513 |
| Spider-Gwen | All-New, All-Different | Active Ult | Raging Ghost-Spider |  | 180 |
| Spider-Man | All-New, All-Different | Active 1 | Web Shot |  | 10 |
| Spider-Man | All-New, All-Different | Active 2 | Web Swing Kick |  | 183 |
| Spider-Man | All-New, All-Different | Active 3 | Webslinger |  | 123 |
| Spider-Man | All-New, All-Different | Active 4 | Web Fling |  | 93 |
| Spider-Man | All-New, All-Different | Active 5 | Wrecking Web |  | 346 |
| Spider-Man | All-New, All-Different | Active Ult | Way of the Spider |  | 200 |
| Spider-Man | Back to Basics | Active 1 | Acrobatic Kick |  | 100 |
| Spider-Man | Back to Basics | Active 2 | Perfect Dodge |  | 110 |
| Spider-Man | Back to Basics | Active 3 | Street Cleaning |  | 140 |
| Spider-Man | Back to Basics | Active 4 | Web-Bomb |  | 150 |
| Spider-Man | Back to Basics | Active 5 | Web-Wrapper |  | 50 |
| Spider-Man | Back to Basics | Active Ult | Web-Warrior Wrecker |  | 150 |
| Spider-Man | Classic | Active 1 | Web Shot |  | 44 |
| Spider-Man | Classic | Active 2 | Web Swing Kick |  | 183 |
| Spider-Man | Classic | Active 3 | Webslinger |  | 123 |
| Spider-Man | Classic | Active 4 | Web Fling |  | 93 |
| Spider-Man | Classic | Active 5 | Wrecking Web |  | 345 |
| Spider-Man | Classic | Active Ult | Way of the Spider |  | 200 |
| Spider-Man | Marvel Studios' Avengers: Infinity War | Active Ult | Way of the Spider |  | 200 |
| Spider-Man | Marvel Studios' Captain America: Civil War | Active Ult | Way of the Spider |  | 200 |
| Spider-Man | Marvel Studios' Spider-Man: Brand New Day | Active Ult | Web-Warrior Wrecker |  | 150 |
| Spider-Man | Secret Wars: Renew Your Vows | Active Ult | Way of the Spider |  | 200 |
| Spider-Man | Spider-Man: Far From Home | Active Ult | Way of the Spider |  | 200 |
| Spider-Man | Spider-Man: Far From Home (Stealth Suit) | Active Ult | Way of the Spider |  | 200 |
| Spider-Man | Spider-Man: Homecoming Homemade Suit | Active Ult | Way of the Spider |  | 200 |
| Spider-Man | Spider-Man: No Way Home (Black & Gold Suit) | Active Ult | Web-Warrior Wrecker |  | 150 |
| Spider-Man | Spider-Man: No Way Home (Integrated Suit) | Active Ult | Web-Warrior Wrecker |  | 150 |
| Spider-Man | The Symbiote Suit | Active Ult | Web-Warrior Wrecker |  | 150 |
| Spider-Man (Miles Morales) | Absolute Carnage | Active 1 | Web Raid |  | 55 |
| Spider-Man (Miles Morales) | Absolute Carnage | Active 2 | Enraged Rush |  | 100 |
| Spider-Man (Miles Morales) | Absolute Carnage | Active 3 | Red Web Snare |  | 100 |
| Spider-Man (Miles Morales) | Absolute Carnage | Active 4 | Symbiote Frenzy |  | 135 |
| Spider-Man (Miles Morales) | Absolute Carnage | Active 5 | Doppelganger Frenzy |  | 175 |
| Spider-Man (Miles Morales) | Absolute Carnage | Active Ult | City Collapse |  | 180 |
| Spider-Man (Miles Morales) | All-New, All-Different | Active 1 | Foe Flip |  | 95 |
| Spider-Man (Miles Morales) | All-New, All-Different | Active 2 | Back Bite |  | 183 |
| Spider-Man (Miles Morales) | All-New, All-Different | Active 3 | Wild Web |  | 106 |
| Spider-Man (Miles Morales) | All-New, All-Different | Active 4 | Shock and Awe |  | 93 |
| Spider-Man (Miles Morales) | All-New, All-Different | Active 5 | Blasting Burst |  | 85 |
| Spider-Man (Miles Morales) | All-New, All-Different | Active Ult | City Collapse |  | 180 |
| Spider-Man (Miles Morales) | Ancient Curse | Active Ult | City Collapse |  | 180 |
| Spider-Man (Miles Morales) | Anniversary Special | Active 1 | Web Shot |  | 95 |
| Spider-Man (Miles Morales) | Anniversary Special | Active 2 | Agile Strikes |  | 120 |
| Spider-Man (Miles Morales) | Anniversary Special | Active 3 | Bio-Venom Strike |  | 145 |
| Spider-Man (Miles Morales) | Anniversary Special | Active 4 | Acrobatic Attack |  | 180 |
| Spider-Man (Miles Morales) | Anniversary Special | Active 5 | Spider-Spin |  | 110 |
| Spider-Man (Miles Morales) | Anniversary Special | Active Ult | City Collapse |  | 180 |
| Spider-Man (Miles Morales) | Into the Spider-Verse | Active 3 | Rolling Spider |  | 106 |
| Spider-Man (Miles Morales) | Into the Spider-Verse | Active 4 | Venom Blast |  | 97 |
| Spider-Man (Miles Morales) | Into the Spider-Verse | Active 5 | Web Rope |  | 85 |
| Spider-Man (Miles Morales) | Into the Spider-Verse | Active Ult | City Collapse |  | 180 |
| Spider-Man (Miles Morales) | Spider-Man: Across the Spider-Verse | Active 1 | Swing Attack |  | 85 |
| Spider-Man (Miles Morales) | Spider-Man: Across the Spider-Verse | Active 2 | Agile Strikes |  | 120 |
| Spider-Man (Miles Morales) | Spider-Man: Across the Spider-Verse | Active 3 | Bio-Venom Strike |  | 145 |
| Spider-Man (Miles Morales) | Spider-Man: Across the Spider-Verse | Active 4 | Venom Shock |  | 100 |
| Spider-Man (Miles Morales) | Spider-Man: Across the Spider-Verse | Active 5 | Spider-Invasion |  | 80 |
| Spider-Man (Miles Morales) | Spider-Man: Across the Spider-Verse | Active Ult | City Collapse |  | 180 |
| Spider-Man 2099 | Modern | Active 1 | Deadly Rake |  | 108 |
| Spider-Man 2099 | Modern | Active 2 | Future Trap |  | 111 |
| Spider-Man 2099 | Modern | Active 3 | Sticky Bomb |  | 54 |
| Spider-Man 2099 | Modern | Active 4 | Spider Illusion |  | 125 |
| Spider-Man 2099 | Modern | Active 5 | Spider Mirage |  | 117 |
| Spider-Woman | Modern | Active 1 | Spidey Sense Kick |  | 90 |
| Spider-Woman | Modern | Active 2 | Bio-Electric Roll |  | 100 |
| Spider-Woman | Modern | Active 3 | Pheromone Taunt |  | 200 |
| Spider-Woman | Modern | Active 4 | Radial Spider Blast |  | 160 |
| Spider-Woman | Modern | Active 5 | Arachne Rush |  | 120 |
| Spider-Woman | Modern | Active Ult | Arachne Dive Bomb |  | 180 |
| Spot | Spider-Man: Across the Spider-Verse | Active 1 | Spot Rush |  | 180 |
| Spot | Spider-Man: Across the Spider-Verse | Active 2 | Surprise Punch |  | 40 |
| Spot | Spider-Man: Across the Spider-Verse | Active 3 | Spot World |  | 120 |
| Spot | Spider-Man: Across the Spider-Verse | Active 4 | Punching Bag |  | 89 |
| Spot | Spider-Man: Across the Spider-Verse | Active 5 | Unstoppable Spot |  | 115 |
| Spot | Spider-Man: Across the Spider-Verse | Active Ult | Spotted Dimension |  | 150 |
| Squirrel Girl | Marvel NOW! | Active 1 | Squirrel Bombs |  | 96 |
| Squirrel Girl | Marvel NOW! | Active 2 | Scurry Roll |  | 90 |
| Squirrel Girl | Marvel NOW! | Active 3 | Tail Whip |  | 79 |
| Squirrel Girl | Marvel NOW! | Active 4 | Squirrel Army |  | 116 |
| Squirrel Girl | Marvel NOW! | Active 5 | Squirrel Sidekick |  | 124 |
| Squirrel Girl | Marvel NOW! | Active Ult | Squirrel Swarm |  | 150 |
| Squirrel Girl | New Avengers | Active 1 | Squirrel Bombs |  | 96 |
| Squirrel Girl | New Avengers | Active 2 | Scurry Roll |  | 90 |
| Squirrel Girl | New Avengers | Active 3 | Tail Whip |  | 79 |
| Squirrel Girl | New Avengers | Active 4 | Squirrel Army |  | 68 |
| Squirrel Girl | New Avengers | Active 5 | Squirrel Sidekick |  | 124 |
| Squirrel Girl | New Avengers | Active Ult | Squirrel Swarm |  | 150 |
| Squirrel Girl | Nutty Titan | Active Ult | Squirrel Swarm |  | 150 |
| Star-Lord | Guardians of the Galaxy | Active 1 | Gravity Grenade |  | 44 |
| Star-Lord | Guardians of the Galaxy | Active 2 | Hadron Enforcer |  | 143 |
| Star-Lord | Guardians of the Galaxy | Active 3 | I Have a Plan |  | 39 |
| Star-Lord | Guardians of the Galaxy | Active 4 | Power of Orb |  | 61 |
| Star-Lord | Guardians of the Galaxy | Active 5 | Come and Get it |  | 102 |
| Star-Lord | Guardians of the Galaxy | Active Ult | Guardians United |  | 150 |
| Storm | Inhumans vs X-Men | Active 1 | Lightning Dash |  | 25 |
| Storm | Inhumans vs X-Men | Active 2 | Glacial Spike |  | 32 |
| Storm | Inhumans vs X-Men | Active 3 | Ice Whirlwind |  | 30 |
| Storm | Inhumans vs X-Men | Active 4 | Blizzard Blast |  | 35 |
| Storm | Inhumans vs X-Men | Active 5 | Weather's Wrath |  | 80 |
| Storm | Inhumans vs X-Men | Active Ult | Goddess Judgment |  | 150 |
| Storm | Krakoan Summer | Active 1 | Lightning Dash |  | 25 |
| Storm | Krakoan Summer | Active 2 | Glacial Spike |  | 32 |
| Storm | Krakoan Summer | Active 3 | Sand Sweep |  | 100 |
| Storm | Krakoan Summer | Active 4 | Endless Electrical Storm |  | 70 |
| Storm | Krakoan Summer | Active 5 | Heaven's Wrath |  | 80 |
| Storm | Krakoan Summer | Active Ult | Goddess Judgment |  | 150 |
| Storm | Marvel Animation's X-Men '97 | Active Ult | Goddess Judgment |  | 150 |
| Storm | Modern | Active 1 | Lightning Bolt |  | 43 |
| Storm | Modern | Active 2 | Tornado Twister |  | 52 |
| Storm | Modern | Active 3 | Wind Shear |  | 49 |
| Storm | Modern | Active 4 | Whirlwind Spark |  | 24 |
| Storm | Modern | Active 5 | Elemental Goddess |  | 90 |
| Storm | Modern | Active Ult | Goddess Judgment |  | 150 |
| Storm | X-Men Red | Active 1 | Lightning Rush |  | 30 |
| Storm | X-Men Red | Active 3 | Wind Shear |  | 49 |
| Storm | X-Men Red | Active 4 | Whirlwind Spark |  | 70 |
| Storm | X-Men Red | Active 5 | Elemental Goddess |  | 95 |
| Storm | X-Men Red | Active Ult | Goddess Judgment |  | 150 |
| Stryfe | Modern | Active 1 | Death Leap |  | 96 |
| Stryfe | Modern | Active 2 | Chaotic Gate |  | 63 |
| Stryfe | Modern | Active 3 | Psionic Cannon |  | 145 |
| Stryfe | Modern | Active 4 | Maelstrom of Chaos |  | 38 |
| Stryfe | Modern | Active 5 | Force of Stryfe |  | 127 |
| Sun Bird | Modern | Active 1 | Double Kris Dash |  | 46 |
| Sun Bird | Modern | Active 2 | Burning Blade |  | 72 |
| Sun Bird | Modern | Active 3 | Pirate Rush |  | 102 |
| Sun Bird | Modern | Active 4 | Red Implosion |  | 132 |
| Sun Bird | Modern | Active 5 | Wings of the Sun Bird |  | 127 |
| Sun Bird | Modern | Active Ult | Searing Flame |  | 130 |
| Sun Bird | Moon Temple Defenders | Active 1 | Double Kris Dash |  | 46 |
| Sun Bird | Moon Temple Defenders | Active 2 | Kris Storm |  | 75 |
| Sun Bird | Moon Temple Defenders | Active 3 | Burning Clones |  | 75 |
| Sun Bird | Moon Temple Defenders | Active 4 | Sun Collision |  | 73 |
| Sun Bird | Moon Temple Defenders | Active 5 | Wings of the Sun Bird |  | 127 |
| Sun Bird | Moon Temple Defenders | Active Ult | Searing Flame |  | 130 |
| Supergiant | Infinity | Active 1 | Energy Strike |  | 101 |
| Supergiant | Infinity | Active 2 | Mental Trap |  | 115 |
| Supergiant | Infinity | Active 5 | Giant Illusions |  | 198 |
| Supergiant | Infinity | Active Ult | Psionic Decimation |  | 80 |
| Sword Master | Modern | Active 1 | Chain Slash |  | 50 |
| Sword Master | Modern | Active 2 | Thorough Slice |  | 65 |
| Sword Master | Modern | Active 3 | First Blade Blow |  | 125 |
| Sword Master | Modern | Active 4 | Weaving Sword Dance |  | 82 |
| Sword Master | Modern | Active 5 | Fuxi Earth Split |  | 85 |
| Sword Master | Modern | Active Ult | Sky Slicer |  | 95 |
| Taskmaster | Modern | Active 1 | Dark Shield Strike |  | 50 |
| Taskmaster | Modern | Active 2 | Wire Slice |  | 220 |
| Taskmaster | Modern | Active 3 | Shock Bombardment |  | 80 |
| Taskmaster | Modern | Active 4 | Arrow Rain |  | 240 |
| Taskmaster | Modern | Active 5 | Masterclass Merc |  | 70 |
| Taskmaster | Modern | Active Ult | Perfect Mimicry |  | 100 |
| Thane | Modern | Active 1 | Demise Flames |  | 52 |
| Thane | Modern | Active 2 | Cocoon Blast |  | 59 |
| Thane | Modern | Active 3 | Quietus Beam |  | 82 |
| Thane | Modern | Active 4 | Tartarus Crash |  | 85 |
| Thane | Modern | Active 5 | Amber Undeath |  | 88 |
| Thanos | Infinity | Active 1 | Titan Punch |  | 139 |
| Thanos | Infinity | Active 2 | Titan Beam |  | 119 |
| Thanos | Infinity | Active 3 | Cosmic Shift |  | 73 |
| Thanos | Infinity | Active 4 | Cosmic Rain |  | 158 |
| Thanos | Infinity | Active 5 | Cosmic Drop |  | 86 |
| Thanos | Infinity | Active Ult | Endless Void |  | 232 |
| The Thing | Modern | Active 1 | Ground Smash |  | 122 |
| The Thing | Modern | Active 2 | Rocky Tackle |  | 142 |
| The Thing | Modern | Active 3 | Ground Kick |  | 297 |
| The Thing | Modern | Active 4 | Rockslide |  | 188 |
| The Thing | Modern | Active 5 | Stomp |  | 266 |
| The Thing | Modern | Active Ult | Earthen Collapse |  | 150 |
| Thena | Modern | Active 1 | Justice Rush |  | 75 |
| Thena | Modern | Active 2 | Destructive Dance |  | 91 |
| Thena | Modern | Active 3 | Sword of Conviction |  | 75 |
| Thena | Modern | Active 4 | Sacred Blow |  | 125 |
| Thena | Modern | Active 5 | Cosmic Weapon Raid |  | 115 |
| Thena | Modern | Active Ult | Spear of Heaven |  | 85 |
| Thor | The Avengers | Active 1 | Thunderstrike |  | 176 |
| Thor | The Avengers | Active 2 | Hammer Throw |  | 89 |
| Thor | The Avengers | Active 3 | Call the Lightning |  | 59 |
| Thor | The Avengers | Active 4 | Battle Rage |  | 51 |
| Thor | The Avengers | Active 5 | Thundering Maelstrom |  | 55 |
| Thor | The Avengers | Active Ult | Thunder Blow |  | 72 |
| Thor | The Avengers | Striker Skill | King of the Realms |  | 72 |
| Thor (Jane Foster) | All-New, All-Different | Active 1 | Thunderous Wind |  | 43 |
| Thor (Jane Foster) | All-New, All-Different | Active 2 | Mjolnir's Toss |  | 54 |
| Thor (Jane Foster) | All-New, All-Different | Active 3 | Mjolnir's Rage |  | 11 |
| Thor (Jane Foster) | All-New, All-Different | Active 4 | Thor's Rage |  | 43 |
| Thor (Jane Foster) | All-New, All-Different | Active 5 | Goddess of Thunder |  | 64 |
| Thor (Jane Foster) | All-New, All-Different | Active Ult | Pure Might |  | 130 |
| Thor (Jane Foster) | Marvel Studios' Thor: Love and Thunder | Active Ult | Pure Might |  | 130 |
| Titania | Fear Itself | Active 1 | Full Swing |  | 80 |
| Titania | Fear Itself | Active 2 | Fatal Blow |  | 90 |
| Titania | Fear Itself | Active 4 | Muscle Liberation |  | 90 |
| Titania | Fear Itself | Active 5 | Skirn's Explosion |  | 110 |
| Titania | Fear Itself | Active Ult | Breaker's Finish |  | 145 |
| Titania | Modern | Active 1 | Titania Kick |  | 95 |
| Titania | Modern | Active 2 | Destructive Strike |  | 82 |
| Titania | Modern | Active 3 | Focusing Power |  | 183 |
| Titania | Modern | Active 4 | Land Smash |  | 83 |
| Titania | Modern | Active 5 | Exuberant Strength |  | 60 |
| Titania | Modern | Active Ult | Breaker's Finish |  | 145 |
| Toxin | Modern | Active 1 | Symbiote Hammer |  | 110 |
| Toxin | Modern | Active 2 | Maddening Roar |  | 80 |
| Toxin | Modern | Active 3 | Thorn Discharge |  | 90 |
| Toxin | Modern | Active 4 | Predator Crunch |  | 85 |
| Toxin | Modern | Active 5 | Wings of Resurrection |  | 130 |
| Toxin | Modern | Active Ult | Furious Charge |  | 130 |
| Ulik | Modern | Active 1 | Knuckle Pound |  | 77 |
| Ulik | Modern | Active 2 | Boulder Toss |  | 151 |
| Ulik | Modern | Active 4 | Knuckle Barrage |  | 70 |
| Ulik | Modern | Active 5 | Troll Stomp |  | 181 |
| Ultron | Modern | Active 1 | Chest Beam |  | 58 |
| Ultron | Modern | Active 2 | Robotic Slam |  | 149 |
| Ultron | Modern | Active 3 | Encephalo-Ray |  | 152 |
| Ultron | Modern | Active 4 | Electronic Field |  | 37 |
| Ultron | Modern | Active Ult | Rage of Ultron |  | 110 |
| Ulysses Klaue | Marvel Studios' Black Panther | Active 1 | Sonic Cannon |  | 105 |
| Ulysses Klaue | Marvel Studios' Black Panther | Active 2 | Random Fire |  | 71 |
| Ulysses Klaue | Marvel Studios' Black Panther | Active 4 | Klaue's Mercenaries |  | 95 |
| Ulysses Klaue | Marvel Studios' Black Panther | Active 5 | Explosive Speeding |  | 105 |
| Valkyrie | Asgardians of the Galaxy | Active Ult | Valhalla's Defender |  | 120 |
| Valkyrie | Fearless Defenders | Active 1 | Sharp Chivalry |  | 77 |
| Valkyrie | Fearless Defenders | Active 2 | Sacred Sword |  | 60 |
| Valkyrie | Fearless Defenders | Active 3 | Warrior Rush |  | 75 |
| Valkyrie | Fearless Defenders | Active 4 | Rage of the Valkyrie |  | 105 |
| Valkyrie | Fearless Defenders | Active 5 | Army of Valkyrior |  | 86 |
| Valkyrie | Fearless Defenders | Active Ult | Valhalla's Defender |  | 120 |
| Valkyrie | Marvel Studios' Thor: Love and Thunder | Active Ult | Valhalla's Defender |  | 120 |
| Valkyrie | Marvel Studios' Thor: Ragnarok | Active Ult | Valhalla's Defender |  | 120 |
| Venom | Anti-Venom | Active 1 | Symbiote Scythe |  | 39 |
| Venom | Anti-Venom | Active 2 | Tendril Spike |  | 30 |
| Venom | Anti-Venom | Active 3 | Parasitic Shot |  | 23 |
| Venom | Anti-Venom | Active 4 | Deadly Maw |  | 99 |
| Venom | Anti-Venom | Active 5 | Lethal Symbiosis |  | 49 |
| Venom | Anti-Venom | Active Ult | Vicious Hunt |  | 165 |
| Venom | Classic | Active 1 | Symbiote Surge |  | 65 |
| Venom | Classic | Active 2 | Tendril Spike |  | 41 |
| Venom | Classic | Active 3 | Parasitic Shot |  | 23 |
| Venom | Classic | Active 4 | Deadly Maw |  | 196 |
| Venom | Classic | Active 5 | Lethal Symbiosis |  | 49 |
| Venom | Classic | Active Ult | Vicious Hunt |  | 165 |
| Venom | King in Black | Active 1 | Axe Slice |  | 50 |
| Venom | King in Black | Active 2 | Axe Strike |  | 60 |
| Venom | King in Black | Active 3 | Symbiote Explosion |  | 140 |
| Venom | King in Black | Active 4 | Light of Salvation |  | 140 |
| Venom | King in Black | Active 5 | The King's Call |  | 120 |
| Venom | King in Black | Active Ult | Vicious Hunt |  | 165 |
| Venom | Secret Wars: Marvel Zombies | Active 1 | Symbiote Surge |  | 65 |
| Venom | Secret Wars: Marvel Zombies | Active 2 | Tendril Spike |  | 41 |
| Venom | Secret Wars: Marvel Zombies | Active 3 | Parasitic Shot |  | 23 |
| Venom | Secret Wars: Marvel Zombies | Active 4 | Deadly Maw |  | 196 |
| Venom | Secret Wars: Marvel Zombies | Active 5 | Lethal Symbiosis |  | 49 |
| Venom | Secret Wars: Marvel Zombies | Active Ult | Vicious Hunt |  | 165 |
| Venom | Snow Symbiote | Active Ult | Vicious Hunt |  | 165 |
| Venom | War of the Realms | Active 1 | Axe Slice |  | 48 |
| Venom | War of the Realms | Active 2 | Symbiote Infection |  | 45 |
| Venom | War of the Realms | Active 3 | Norn Axe Slice |  | 52 |
| Venom | War of the Realms | Active 4 | Symbiote Web |  | 58 |
| Venom | War of the Realms | Active Ult | Vicious Hunt |  | 165 |
| Venom | Warstar | Active Ult | Vicious Hunt |  | 165 |
| Victorious | Modern | Active 1 | Spear of Victory |  | 16 |
| Victorious | Modern | Active 2 | Outbreak of War |  | 23 |
| Victorious | Modern | Active 3 | Cosmic Javelin |  | 25 |
| Victorious | Modern | Active 4 | Impending Victory |  | 25 |
| Viper | Modern | Active 1 | Whip Strike |  | 46 |
| Viper | Modern | Active 2 | Toxic Throw |  | 95 |
| Viper | Modern | Active 4 | Viper's Fangs |  | 124 |
| Viper | Modern | Active 5 | Venomous Hell |  | 80 |
| Vision | Modern | Active 1 | Structural Analysis |  | 56 |
| Vision | Modern | Active 2 | Rapidfire Beam |  | 70 |
| Vision | Modern | Active 3 | Electricity Emission |  | 65 |
| Vision | Modern | Active 4 | Dimensional Missiles |  | 91 |
| Vision | Modern | Active 5 | Solar Energy Laser |  | 100 |
| Vision | Modern | Active Ult | Solar Annihilation |  | 120 |
| Volstagg | Modern | Active 1 | Valiant Volley |  | 128 |
| Volstagg | Modern | Active 2 | Valiant Slash |  | 194 |
| Volstagg | Modern | Active 3 | Voluminous Blow |  | 171 |
| Volstagg | Modern | Active 4 | Enormous Earthquake |  | 159 |
| Volstagg | Modern | Active 5 | Volstagg's Formation |  | 180 |
| Vulture | Classic | Active 1 | Stunt Flying |  | 83 |
| Vulture | Classic | Active 2 | Sharp Feather |  | 48 |
| Vulture | Classic | Active 3 | Sky Bombs |  | 80 |
| Vulture | Classic | Active 4 | Rising Wind |  | 79 |
| Vulture | Classic | Active 5 | Vulture's Wrath |  | 115 |
| Vulture | Classic | Active Ult | Evil Feather |  | 120 |
| War Machine | Modern | Active 1 | Suppressing Fire |  | 25 |
| War Machine | Modern | Active 2 | Armored Clash |  | 65 |
| War Machine | Modern | Active 3 | Repulsor Shot |  | 36 |
| War Machine | Modern | Active 4 | Minigun Barrage |  | 37 |
| War Machine | Modern | Active 5 | Missile Strafe |  | 37 |
| War Machine | Modern | Active Ult | End of War |  | 100 |
| War Tiger | Modern | Active 1 | Earthen Spikes |  | 120 |
| War Tiger | Modern | Active 2 | Rolling Pierce |  | 65 |
| War Tiger | Modern | Active 3 | White Earthquake |  | 105 |
| War Tiger | Modern | Active 4 | Merciless Hunt |  | 188 |
| War Tiger | Modern | Active 5 | Roar of the White Tiger |  | 138 |
| War Tiger | Modern | Active Ult | Earth Shatter |  | 130 |
| War Tiger | Moon Temple Defenders | Active 1 | Earthen Spikes |  | 120 |
| War Tiger | Moon Temple Defenders | Active 2 | Rolling Pierce |  | 65 |
| War Tiger | Moon Temple Defenders | Active 3 | Warrior's Wrath |  | 75 |
| War Tiger | Moon Temple Defenders | Active 4 | Earthen Turmoil |  | 145 |
| War Tiger | Moon Temple Defenders | Active 5 | Breath of the White Tiger |  | 150 |
| War Tiger | Moon Temple Defenders | Active Ult | Earth Shatter |  | 130 |
| Warpath | X-Force | Active 1 | Knife Fighting |  | 88 |
| Warpath | X-Force | Active 2 | Chasing Dagger |  | 138 |
| Warpath | X-Force | Active 3 | Gliding Slash |  | 100 |
| Warpath | X-Force | Active 4 | Strike from Above |  | 275 |
| Warpath | X-Force | Active 5 | Shadow Fall |  | 146 |
| Warwolf | The Howling Commandos of S.H.I.E.L.D. | Active 1 | Vicious Strike |  | 83 |
| Warwolf | The Howling Commandos of S.H.I.E.L.D. | Active 2 | Bury Them |  | 106 |
| Warwolf | The Howling Commandos of S.H.I.E.L.D. | Active 3 | Ambush |  | 42 |
| Warwolf | The Howling Commandos of S.H.I.E.L.D. | Active 4 | Blood Frenzy |  | 128 |
| Wasp | All-New, All-Different | Active 1 | Disrupting Shot |  | 41 |
| Wasp | All-New, All-Different | Active 2 | Blinding Flash |  | 92 |
| Wasp | All-New, All-Different | Active 4 | Target Rush |  | 76 |
| Wasp | All-New, All-Different | Active 5 | Swarm Shield |  | 99 |
| Wasp | All-New, All-Different | Active Ult | Wonderful Sting |  | 220 |
| Wasp | Ant-Man and the Wasp: Quantumania | Active Ult | Wonderful Sting |  | 220 |
| Wasp | Marvel Studios' Ant-Man and the Wasp | Active Ult | Wonderful Sting |  | 220 |
| Wasp | Modern | Active Ult | Wonderful Sting |  | 220 |
| Wasp (Nadia Van Dyne) | Modern | Active 1 | Sting Blaze |  | 37 |
| Wasp (Nadia Van Dyne) | Modern | Active 3 | Pym Disc |  | 83 |
| Wasp (Nadia Van Dyne) | Modern | Active 4 | Wasp's Systema |  | 90 |
| Wasp (Nadia Van Dyne) | Modern | Active 5 | Airborne Flurry |  | 99 |
| Wasp (Nadia Van Dyne) | Modern | Active Ult | Red Wings |  | 110 |
| Wave | Modern | Active 1 | Barrel Slice |  | 35 |
| Wave | Modern | Active 2 | Aqua Carve |  | 85 |
| Wave | Modern | Active 3 | Summon Hydroclones |  | 80 |
| Wave | Modern | Active 4 | Aerial Whirlpool |  | 45 |
| Wave | Modern | Active 5 | Smash of the Seven Seas |  | 70 |
| Wave | Modern | Active Ult | Call of the Sea |  | 95 |
| Weapon Hex | Infected Bioweapon | Active Ult | Chaos Slicer |  | 150 |
| Weapon Hex | Infinity Warps | Active 1 | Breaking Point |  | 60 |
| Weapon Hex | Infinity Warps | Active 2 | Space Distortion |  | 70 |
| Weapon Hex | Infinity Warps | Active 3 | Weapon Hex |  | 38 |
| Weapon Hex | Infinity Warps | Active 4 | Hex Claws |  | 33 |
| Weapon Hex | Infinity Warps | Active 5 | Reality Slice |  | 60 |
| Weapon Hex | Infinity Warps | Active Ult | Chaos Slicer |  | 150 |
| Wenwu | Marvel Studios' Shang-Chi | Active 1 | Sinister Strike |  | 100 |
| Wenwu | Marvel Studios' Shang-Chi | Active 2 | Dark Violence |  | 75 |
| Wenwu | Marvel Studios' Shang-Chi | Active 3 | Ten Rings Power |  | 80 |
| Wenwu | Marvel Studios' Shang-Chi | Active 4 | Warlord's Threat |  | 155 |
| Wenwu | Marvel Studios' Shang-Chi | Active 5 | Absolute Control |  | 145 |
| Whiplash | Marvel Studios' Iron Man 2 | Active 1 | Whip Shot |  | 87 |
| Whiplash | Marvel Studios' Iron Man 2 | Active 2 | Cross Slash |  | 106 |
| Whiplash | Marvel Studios' Iron Man 2 | Active 3 | Whip Snare |  | 55 |
| Whiplash | Marvel Studios' Iron Man 2 | Active 5 | Whip Storm |  | 131 |
| White Fox | Modern | Active 1 | Triple Attack |  | 75 |
| White Fox | Modern | Active 2 | Feral Crush |  | 85 |
| White Fox | Modern | Active 3 | Spirit Fox |  | 70 |
| White Fox | Modern | Active 4 | Soul Snatcher |  | 90 |
| White Fox | Modern | Active 5 | Nine-Tailed Fox |  | 110 |
| White Fox | Modern | Active Ult | Kumiho Moon |  | 175 |
| White Tiger | New Avengers | Active 1 | Tiger Pounce |  | 115 |
| White Tiger | New Avengers | Active 2 | Tiger Spirit |  | 61 |
| White Tiger | New Avengers | Active 5 | Tiger Ambush |  | 198 |
| Wiccan | New Avengers | Active 1 | Spell Bomb |  | 115 |
| Wiccan | New Avengers | Active 2 | Spell Concentration |  | 126 |
| Wiccan | New Avengers | Active 4 | Kinetic Chain |  | 88 |
| Wiccan | New Avengers | Active 5 | Spell Wave |  | 78 |
| Winter Soldier | Marvel Studios' Captain America: The Winter Soldier | Active 1 | Suppressing Fire |  | 27 |
| Winter Soldier | Marvel Studios' Captain America: The Winter Soldier | Active 2 | Bionic Combat |  | 108 |
| Winter Soldier | Marvel Studios' Captain America: The Winter Soldier | Active 4 | Sharpshooter |  | 207 |
| Winter Soldier | Marvel Studios' Captain America: The Winter Soldier | Active 5 | Explosive Sabotage |  | 82 |
| Winter Soldier | Marvel Studios' Captain America: The Winter Soldier | Active Ult | Pursuer's Instinct |  | 110 |
| Wolverine | Age of Apocalypse | Active 1 | Wild Claw |  | 86 |
| Wolverine | Age of Apocalypse | Active 2 | Adamantium Blitz |  | 91 |
| Wolverine | Age of Apocalypse | Active 4 | Berserker Slice |  | 103 |
| Wolverine | Age of Apocalypse | Active 5 | Berserker Rage |  | 81 |
| Wolverine | Age of Apocalypse | Active Ult | Adamantium Fury |  | 250 |
| Wolverine | All-New Marvel NOW! | Active 1 | Wild Claw |  | 86 |
| Wolverine | All-New Marvel NOW! | Active 2 | Adamantium Blitz |  | 91 |
| Wolverine | All-New Marvel NOW! | Active 3 | X-Slash |  | 80 |
| Wolverine | All-New Marvel NOW! | Active 4 | Berserker Slice |  | 103 |
| Wolverine | All-New Marvel NOW! | Active 5 | Berserker Rage |  | 81 |
| Wolverine | All-New Marvel NOW! | Active Ult | Adamantium Fury |  | 250 |
| Wolverine | Classic | Active 1 | Wild Claw |  | 86 |
| Wolverine | Classic | Active 2 | Adamantium Blitz |  | 91 |
| Wolverine | Classic | Active 3 | X-Slash |  | 70 |
| Wolverine | Classic | Active 4 | Berserker Slice |  | 103 |
| Wolverine | Classic | Active 5 | Berserker Rage |  | 81 |
| Wolverine | Classic | Active Ult | Adamantium Fury |  | 250 |
| Wolverine | Enter the Phoenix | Active 1 | Dive Slash |  | 50 |
| Wolverine | Enter the Phoenix | Active 3 | Burning Counter |  | 50 |
| Wolverine | Enter the Phoenix | Active 4 | Soaring Strike |  | 60 |
| Wolverine | Enter the Phoenix | Active 5 | Flame Zone |  | 55 |
| Wolverine | Enter the Phoenix | Active Ult | Enter the Wolverine |  | 130 |
| Wolverine | House of X | Active 1 | Dive Slash |  | 72 |
| Wolverine | House of X | Active 2 | Adamantium Blitz |  | 91 |
| Wolverine | House of X | Active 4 | Berserker Slice |  | 103 |
| Wolverine | House of X | Active Ult | Adamantium Fury |  | 250 |
| Wolverine | X-Force | Active 1 | Wild Claw |  | 86 |
| Wolverine | X-Force | Active 2 | Adamantium Blitz |  | 91 |
| Wolverine | X-Force | Active 3 | Counter Slash |  | 120 |
| Wolverine | X-Force | Active 4 | Berserker Slice |  | 125 |
| Wolverine | X-Force | Active 5 | Berserker Rage |  | 81 |
| Wolverine | X-Force | Active Ult | Adamantium Fury |  | 250 |
| Wong | All-New, All-Different | Active 1 | Wandering Staff |  | 101 |
| Wong | All-New, All-Different | Active 2 | Scimitar Spin |  | 121 |
| Wong | All-New, All-Different | Active 4 | Mystic Wave |  | 249 |
| Wong | All-New, All-Different | Active 5 | Scimitar Cyclone |  | 188 |
| Wong | All-New, All-Different | Active Ult | Supreme Library |  | 135 |
| X-23 | Classic | Active 1 | Blade Claw |  | 88 |
| X-23 | Classic | Active 2 | Assault |  | 117 |
| X-23 | Classic | Active 3 | Covert Claw |  | 98 |
| X-23 | Classic | Active 4 | Wild Rush |  | 113 |
| X-23 | Classic | Active 5 | Wild Rage |  | 116 |
| X-23 | Classic | Active Ult | Hunting Party |  | 100 |
| Yellowjacket | Marvel Studios' Ant-Man | Active 1 | Stinger |  | 99 |
| Yellowjacket | Marvel Studios' Ant-Man | Active 2 | Flying Barrage |  | 48 |
| Yellowjacket | Marvel Studios' Ant-Man | Active 3 | Now You See Me |  | 84 |
| Yellowjacket | Marvel Studios' Ant-Man | Active 4 | Swarm Shot |  | 70 |
| Yellowjacket | Marvel Studios' Ant-Man | Active 5 | Laser Burst |  | 119 |
| Yondu | Guardians of the Galaxy | Active 1 | Leap Kick |  | 72 |
| Yondu | Guardians of the Galaxy | Active 2 | Barrage of Arrows |  | 54 |
| Yondu | Guardians of the Galaxy | Active 3 | Arrow Call |  | 55 |
| Yondu | Guardians of the Galaxy | Active 5 | Ravager Strike |  | 98 |

### Recarga distinta (40)

| Personaje | Uniforme | Slot | Skill | thanosvibs (s) | wiki (s) |
|---|---|---|---|---|---|
| Arachknight | Infinity Warps | Active 1 | Web Shuriken | 6 | 16 |
| Captain America | Marvel NOW! | Active 2 | Valor | 7 | 6 |
| Clea | Modern | Active Ult | Mystic Storm | 60 | 9 |
| Doctor Doom | 3099 | Active 1 | Devil's Grab | 8 | 6 |
| Doctor Doom | God Emperor | Active 1 | Emperor's Fist | 7 | 6 |
| Doctor Doom | God Emperor | Active 2 | Power of Destruction | 8 | 7 |
| Doctor Octopus | Superior Octopus | Active 2 | Spinning Elimination | 8 | 6 |
| Doctor Octopus | Superior Spider-Man | Active 2 | Final Embrace | 8 | 6 |
| Doctor Voodoo | Modern | Active 4 | Soul Magic Eruption | 15 | 13 |
| Echo | Enter the Phoenix | Active 5 | Phoenix Swarm | 15 | 25 |
| Elektra | Classic | Active 2 | Harsh Strike | 6 | 8 |
| Elektra | Classic | Active 4 | Silent Ambush | 10 | 11 |
| Elektra | Marvel Studios' Daredevil | Active 2 | Harsh Strike | 6 | 8 |
| Elektra | Marvel Studios' Daredevil | Active 4 | Silent Ambush | 10 | 11 |
| Elektra | Woman Without Fear | Active 1 | Acrobatic Attack | 9 | 7 |
| Elektra | Woman Without Fear | Active 2 | Threat Detection | 9 | 7 |
| Elektra | Woman Without Fear | Active 4 | Ruthless Sweep | 14 | 11 |
| Fantomex | X-Force | Active 2 | Acrobatic Fire | 8 | 7 |
| Gambit | Modern | Active 2 | Scatter Card | 6 | 8 |
| Lizard | Classic | Active 5 | Reptile Instinct | 30 | 14 |
| Magneto | Classic | Active 4 | Magnetic Storm | 14 | 13 |
| Magneto | Marvel NOW! | Active 4 | Magnetic Storm | 14 | 13 |
| Misty Knight | All-New, All-Different | Active 4 | Cold Shoulder | 12 | 13 |
| Phyla-Vell | Modern | Active 4 | Energy Eruption | 12 | 71 |
| Polaris | Uncanny X-Men | Active 4 | Magnetic Resonance Explosion | 15 | 16 |
| Professor X | Classic | Active 2 | Mental Disruption | 7 | 11 |
| Punisher | Noir | Active 3 | Killer Instinct | 10 | 30 |
| Scorpion | Modern | Active 4 | Prey Piercer | 16 | 10 |
| Scorpion | Modern | Active 5 | Scorpion Slam | 15 | 14 |
| Spider-Man | All-New, All-Different | Active 5 | Wrecking Web | 11 | 9 |
| Spider-Man | Back to Basics | Active 2 | Perfect Dodge | 9 | 12 |
| Spider-Man | Classic | Active 5 | Wrecking Web | 11 | 9 |
| Squirrel Girl | Marvel NOW! | Active 4 | Squirrel Army | 12 | 13 |
| Squirrel Girl | New Avengers | Active 4 | Squirrel Army | 12 | 13 |
| Storm | Inhumans vs X-Men | Active 3 | Ice Whirlwind | 14 | 13 |
| Storm | Modern | Active 3 | Wind Shear | 14 | 13 |
| Storm | X-Men Red | Active 3 | Wind Shear | 14 | 13 |
| Thor (Jane Foster) | All-New, All-Different | Active 5 | Goddess of Thunder | 15 | 16 |
| Valkyrie | Fearless Defenders | Active 4 | Rage of the Valkyrie | 14 | 10 |
| Viper | Modern | Active 2 | Toxic Throw | 10 | 7 |

## 2. Infobox: clase, bando, género, raza y tipo de ataque

El tipo de ataque de thanosvibs no es un campo: se deriva de con qué escalan los % de daño de sus skills activas (igual que en la ficha). Cuando la wiki dice otra cosa, sus propias skills suelen darle la razón a thanosvibs (Ghost Rider Robbie Reyes: infobox "Physical", skills "% of Energy Attack").

### Clase (6)

| Personaje | Uniforme | thanosvibs | wiki |
|---|---|---|---|
| Cassie Lang | Ant-Man and the Wasp: Quantumania | Speed | Blast |
| Green Goblin | Dark Avengers | Blast | Speed |
| Green Goblin | Ultimate | Combat | Speed |
| Jean Grey | X-Men Red | Blast | Universal |
| Vulcan | War of Kings | Blast | Combat |
| X-23 | All-New Wolverine | Combat | Speed |

### Bando (11)

| Personaje | Uniforme | thanosvibs | wiki |
|---|---|---|---|
| Agent Venom | Agent Anti-Venom | Super Hero | Super Villain |
| Agent Venom | All-New, All-Different | Super Hero | Super Villain |
| Agent Venom | Classic | Super Hero | Super Villain |
| Agent Venom | Guardians of the Galaxy | Super Hero | Super Villain |
| Captain Marvel | Marvel Studios' The Marvels | Super Hero | Super Villain |
| Kraven The Hunter | Modern | Super Villain | Super Hero |
| Polaris | Uncanny X-Men | Super Villain | Super Hero |
| Ronan | Annihilators | Super Hero | Super Villain |
| Scream | Silence | Super Hero | Super Villain |
| Spider-Gwen | Gwenom | Super Villain | Super Hero |
| Vision | Modern | Super Hero | Super Villain |

### Género (3)

| Personaje | Uniforme | thanosvibs | wiki |
|---|---|---|---|
| Deadpool | Holiday Party | Female | Male |
| Deadpool | Lady Deadpool | Female | Male |
| Shadow Shell | Modern | Female | Male |

### Raza (13)

| Personaje | Uniforme | thanosvibs | wiki |
|---|---|---|---|
| Clea | Modern | Alien | Human |
| Karnak | All-New, All-Different | Inhuman | Human |
| Karnak | War of Kings | Inhuman | Human |
| Quasar (Wendell Vaughn) | Modern | Human | Alien |
| Quicksilver | Classic | Human | Other |
| Quicksilver | Marvel Legacy | Human | Other |
| Quicksilver | Summer Days | Human | Other |
| Quicksilver | Uncanny Avengers | Human | Other |
| Scarlet Witch | All-New, All-Different | Human | Other |
| Scarlet Witch | Classic | Human | Other |
| Scarlet Witch | Marvel Studios' Avengers: Infinity War | Human | Other |
| Scarlet Witch | Marvel Studios' WandaVision | Human | Other |
| Scarlet Witch | Uncanny Avengers | Human | Other |

## 3. Instinto

La app toma el instinto de thanosvibs, con lo visto en el juego encima (fuentes/propio/). Acá, los personajes donde la wiki dice otro, en el infobox o en las categorías de la página.

| Personaje | thanosvibs (lo que usa la app) | Infobox de la wiki | Categoría de la página |
|---|---|---|---|
| Agent Venom | Justice | Cruelty | Justice |
| Deathbird | Destruction | Destruction | Cruelty |
| Kahhori | Justice | Order | Justice |
| Marvel Boy | Order | Order | Justice |
| Quasar (Wendell Vaughn) | Justice | Order | Justice |
| Shadow Shell | Justice | Order | Order |

## 4. thanosvibs contra sí mismo

- Retratos marcados Tier-4 sin Striker Skill en sus skills: 0.
- Retratos con skill 6 (Tier-3 o Trascendido) sin Definitiva en sus skills: 1: Black Swan (Modern, Tier-3)
- Textos de efecto con marcadores de plantilla sin resolver (`$HEROSUBTYPE`, `$HEROCLASS`, `$TIME`...): 18 patrones, usados por 232 retratos. La facción, el tipo o la raza se completan como dice la sección 8; lo que no, la app lo muestra "sin especificar" en vez de inventar el valor.
- Adelantos (filas de un uniforme o un personaje sin nombre, «???»), fuera de los datos hasta que lo tengan (scripts/fetch_all.py), salvo que el contenido propio cargue esa fila (sección 13): 0.

## 5. Lo que el build corrige de thanosvibs

El build corrige estos datos de thanosvibs con aviso, y la app usa el corregido.

### Restricciones de liderazgos y soportes

La fuente las clasifica mal; la ficha muestra la original.

- `thing3` (uniform): la fuente dice Allies "Fantastic Four"; se usa Ability "Los 4 Fantásticos".
- `thing4` (uniform): la fuente dice Allies "Fantastic Four"; se usa Ability "Los 4 Fantásticos".
- `weaponhex1` (uniform2): la fuente dice Type "Zombie"; se usa Ability "Zombi".
- `kang` (leader): la fuente dice Character "Kang"; se usa Character "Kang the Conqueror".
- `kang1` (leader): la fuente dice Character "Kang"; se usa Character "Kang the Conqueror".
- `annihilus` (leader2): la fuente dice Character "annihilus"; se usa Character "Annihilus".

### Nombres de C.T.P.

Va el nombre que escribe la ficha del C.T.P. en el juego. El id sigue siendo el de thanosvibs: es la clave del ícono, de la guía de armado y de lo que guarda la capa.

- `judgement`: thanosvibs dice «Judgement»; se usa «Judgment», como lo escribe el juego (MARVEL Future Fight — C.T.P. (Custom Gear, dentro del juego, octubre de 2026)).

### Texto de los artefactos

Va lo que dice la ficha del artefacto en el juego; la app marca la línea y dice lo que publica thanosvibs.

- `galactus` (Planet Eater): thanosvibs dice «Applies to: Self»; se usa «Applies to: Allies with Power Cosmic Ability», como dice el juego (MARVEL Future Fight — 아티팩트 도감 (los artefactos dentro del juego, en coreano; octubre de 2026)).

## 6. Artefactos

Los números del texto a 6★ de thanosvibs contra la tabla de la página Artifact de la wiki (que los lista a 6★, "Lv.4"). Se listan los números que están en una sola de las dos.

| Personaje | Artefacto | Solo en thanosvibs | Solo en la wiki |
|---|---|---|---|
| Annihilus | Lord of the Negative Zone |  | 300 |
| Captain America (Sharon Rogers) | Spear of Justice | 15, 16 | 50 |
| Captain Marvel | Leader's Flight | 50 |  |
| Daisy Johnson | Skye | 0.2 | 0.5 |
| Daken | Cruel Claws | 50 |  |
| Dazzler | Disco Queen |  | 0.2 |
| Domino | Probability Power | 25 |  |
| Franklin Richards | Pocket Universe | 5, 180 |  |
| Goliath | Giant-Man II |  | 0.1 |
| Morgan le Fay | Dark Knowledge | 0.5, 15 | 0.2, 0.6, 10, 25, 50 |
| Rhino | Charging Horn | 1, 15, 40, 70 | 20 |
| Satana | Painful Temptation | 0.25 | 0.3 |
| Shuri | Blossoming Talent | 25 | 16 |
| Sleeper | Symbiote of Justice | 40 |  |
| Valeria Richards | Inherited Intellect | 0.25 | 0.3, 60 |
| Warpath | Ancestral Rage | 0.5 | 0, 5 |
| Whiplash | Whip of Vengeance |  | 25 |

En 31 la wiki dice listar 6★ pero sus números son exactamente los de otro nivel de estrellas de thanosvibs (no es una contradicción de valores): Ant-Man (Size Shift): 3★; Beta Ray Bill (Champion of Korbin): 3★; Doctor Doom (The Great Destroyer): 3★; Doctor Strange (Multiversal Magic): 3★; Giant-Man (Advances in Science): 3★; Gladiator (Shi'Ar Confidence): 3★; Groot (Strong Roots): 3★; Ikon (Galadorian Gallantry): 3★; Kang the Conqueror (Infinite Identity): 3★; Kraven The Hunter (Hunter's Spear): 3★; Lizard (Reptile Scales): 3★; M.O.D.O.K. (Broken Mind): 3★; Mantis (Power of Emotion): 3★; Mister Sinister (Genetic Mastermind): 3★; Moon Girl (Transcendent Friendship): 3★; Moon Knight (Lunar Fist): 3★; Mysterio (Master Illusionist): 3★; Professor X (Mutant Utopia): 3★; Quasar (Wendell Vaughn) (Quantum Protector): 3★; Quicksilver (Speed Star): 3★; Rocket Raccoon (Bounty Hunter): 3★; Sabretooth (Devil Teeth): 3★; Scorpion (Ever-Changing): 3★; Spider-Man 2099 (Future Warrior): 3★; Spider-Woman (Maternal Love): 3★; Spot (Black and White): 3★; Squirrel Girl (Fated Victory): 3★; Star-Lord (Legendary Hero): 3★; Storm (Regent of Mars): 3★; Victorious (Latverian Loyalist): 3★; Wasp (Rapid Wings): 3★.

Incompletos en thanosvibs (faltan valores en esos niveles de estrellas; la app marca "sin dato"):

- Domino, Probability Power: 3★, 4★, 5★
- Hulkbuster (Iron Man Mark 44), Big Armor: 3★, 4★, 5★, 6★
- Inferno, The Flames of Attilan: 3★, 4★, 5★
- Sunspot, Solar: 3★, 4★, 5★
- Wiccan, Future Demiurge: 3★, 4★, 5★, 6★

## 7. Hallazgos revisados a mano

Lo que no se puede detectar con un chequeo automático (scripts/contenido/hallazgos.json).

- **Rotación de Mr. Knight que nombra a Elsa** — La rotación "Awakened Ready (Hard)" de Moon Knight (uniforme Mr. Knight) dice "cancelá en la rotación normal cuando Elsa hace la voltereta hacia atrás": parece copiada de la de Elsa Bloodstone. Se muestra como viene. ([THANO$VIB$ — Rotations](https://thanosvibs.money/rotations))
- **ISO: "equipables seguros" de la guía** — La guía (parte 3) muestra como piedras que se pueden equipar antes de rolear el set dos Powerful, dos Amplifying, dos Impregnable, dos Absorbing y dos Chaotic. Según la composición de los tres sets de ataque (tabla de la wiki, que coincide con la imagen de la guía), lo que comparten los tres es una de cada una de las cuatro primeras, una Fierce y dos Chaotic: Power of Angry Hulk y Hawk's Eye llevan una sola Powerful y una sola Amplifying, y los tres llevan una Fierce. La app no repite esa lista. ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3), [Future Fight Wiki — ISO-8](https://future-fight.fandom.com/wiki/ISO-8))
- **Opción de uniforme Heroic con evasión (PvP)** — Para PvP la guía sugiere esquiva en la opción Heroic, pero su propia lista del pool de Heroic no tiene esquiva (sí Advanced y Legendary). La app lo muestra con esa advertencia. ([THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **Nivel de skills para Tier-4: la guía de thanosvibs dice 12; el juego, 10** — La guía de thanosvibs pone "skills en Nv. 12" en el paso previo al Tier-4. Las skills llegan hasta el Nv. 10: la guía del juego dice que su nivel máximo sube con el del personaje hasta el 10 y pide todas en Nv. 10 para el Tier-4, como la wiki, y Ezequiel lo confirma. La hoja de ruta dice Nv. 10. ([THANO$VIB$ Beginner's Guide, parte 1](https://thanosvibs.money/beginners/1), [Future Fight Wiki — Tier-4](https://future-fight.fandom.com/wiki/Tier-4), MARVEL Future Fight — guía dentro del juego (contenidos, crecimiento e ítems, octubre de 2026))
- **Tabla de efectos del artefacto en el sitio de thanosvibs** — En la sección Leads & Supports, el sitio muestra el tercer número de cada efecto de artefacto como duración ("0.2s"), con la columna "Instinct" corrida. Por la página Artifact de la wiki (Robbie Reyes, She-Hulk) ese número es el % adicional del instinto total, la duración va al final y, si el efecto acumula, el tope va antes de la duración. La app los muestra con ese significado. ([THANO$VIB$ — Leads & Supports](https://thanosvibs.money/supports), [THANO$VIB$ — Artifacts](https://thanosvibs.money/artifacts))
- **Leads & Supports: reducciones de daño con signo positivo** — En 17 soportes, Leads & Supports publica la reducción de daño recibido con valor positivo: 16 «Basic Damage Received from Villains» y un «Physical Reflect Damage Received» (Black Dwarf, Dwarf Charge). La skill del mismo personaje dice siempre que reduce (Shuri, Panther God's Protection: +40 en Leads & Supports; «Decreases basic damage received from … faction by 40%» en la skill), y en otros soportes el mismo stat viene negativo. El catálogo de efectos los lee siempre como reducción. ([THANO$VIB$ — Leads & Supports](https://thanosvibs.money/supports), [THANO$VIB$ — Characters (skills de cada personaje)](https://thanosvibs.money/characters))
- **API de skills: «Give Power» sin lo que otorga** — En 27 retratos, la skill trae «Give Power» («Acquires the following effect for … sec.») sin el efecto que sigue, y Leads & Supports dice cuál es: casi siempre «Remove All Debuffs» (Deadpool en Marvel's Savior, Odin, Thanos, Sentry, Blue Dragon, Gorr, Kang, entre otros), y también inmunidad a mermas (Invisible Woman, First Steps), curación y reducción de daño (Jessica Jones, Jewel), curación (Groot, Bloom) o ataque físico (Toxin). La ficha muestra la skill como viene y el soporte con su efecto. ([THANO$VIB$ — Characters (skills de cada personaje)](https://thanosvibs.money/characters), [THANO$VIB$ — Leads & Supports](https://thanosvibs.money/supports))
- **API de skills: códigos en lugar de nombres** — Algunas descripciones traen un número donde va el nombre de un efecto, de un elemento o de unas ranuras: «Natural Enemy» («Increases damage dealt to targets with 206 effect by 50%»), «DURATION INCREASE», «ELEMENT CONVERSION», «Accumulate All True Element Damage Dealt», «REMOVE», «Selective Removal», «DEBUFF EFFECT ↓», «Counter Reflect» y «SET SKILL CD». Desde el 10 de octubre de 2026 la app los nombra (scripts/codigos.py). Los de tres cifras son el id de una habilidad de la misma API (abilityId), con su etiqueta: 206 es «Removes all Debuffs», 401 «Mockery», 108 «SHOCK», 205 «WEB», 204 «SNARE» y 120 «PIERCE»; las fichas de las notas de los foros oficiales lo confirman para 108, 204, 205, 206 y 401. Los demás salen de esas fichas (scripts/contenido/codigos.json): 407 es «Debuff Removal (Instinct)» (Thanos — Space Throne y Kahhori; Leads & Supports lo llama igual), 577 «Mark» (Winter Soldier), 1 en «REMOVE» los potenciadores activos, 0 todas las mermas o todos los potenciadores según el texto, 2 en «Counter Reflect» «Reflect All Attacks», 1 el fuego, 23 el rayo y el frío, 12345 los cinco elementos, y en «SET SKILL CD» las ranuras de las activas (2 es la Activa 2 en la ficha de Kingo; 12345, «all basic skills» en la de Doctor Octopus). ([THANO$VIB$ — Characters (skills de cada personaje)](https://thanosvibs.money/characters), [THANO$VIB$ — Leads & Supports](https://thanosvibs.money/supports), [THANO$VIB$ — Artifacts](https://thanosvibs.money/artifacts))
- **C.T.P.: thanosvibs contra el juego** — En el juego (la ficha de cada C.T.P., en inglés y en coreano), los números de los 15 C.T.P. coinciden con los de thanosvibs en 6★ y en los reforjados Mighty y Brilliant, en lo que se ve de cada ficha, salvo donde thanosvibs escribe un número fijo en vez de uno por rango, que en Brilliant cambia: Steel (Authority) dura 6 s, no 5; Beatdown dura 6 s, no 5 (Energy), y se recarga en 9 s, no en 10 (Energy y Transcendence); Penetration se recarga en 7 s, no en 8 (Regeneration y Transcendence). En Transcendence, thanosvibs no da la duración de Beatdown (5 s en Mighty, 6 s en Brilliant). thanosvibs redondea además 51,75% a 51,8% (Authority, Destruction, Energy y Transcendence) y 44,85% a 44,9% (Insight). La ficha en coreano deja ver más de la opción fija de los Brilliant, y coincide: Competition ignora el 65% de la reducción de daño de los jefes, Energy y Veteran suben 50% el daño por impacto en cadena, Patience baja 90% el daño recibido por reflejo, Judgment baja 50% las resistencias, Insight sube 30% el daño básico del equipo a los Supervillanos, y Liberation da +32,2% a los ataques y defensas básicos y se activa con 15% al atacar. El texto difiere: los escudos de Regeneration y Veteran también bloquean el daño de instinto ("Blocks instinct damage"), que thanosvibs no dice; en Judgment, thanosvibs dice en los tres grados que la baja de resistencias ignora la inmunidad, y el juego no lo dice en 6★ ni en Mighty, y en Brilliant sí, donde agrega que se acumula hasta −50% (la línea se lee por su mitad de arriba); donde el juego dice "basic damage" (Energy, Destruction, Veteran, Rage, Greed e Insight), thanosvibs dice "damage"; Ambush (Greed) ignora la reducción de daño del rival ("damage decrease", como dice también el glosario de skills del juego), y thanosvibs dice reducción de defensa; Greed tiene en el juego dos opciones, que cambian qué par de clases recibe primero el aumento de daño, y thanosvibs muestra una; Greed vuelve a activarse 12 s después de que se termina su efecto ("Effect reactivates in 12 sec after removed"), y thanosvibs lo pone como una recarga de 12 s; Liberation sube el daño contra todos los instintos ("All damage dealt to all Instincts"), y thanosvibs lo parte en dos pares de instintos. Dentro del juego, el reforjado de Judgment se llama "Type Amplification" y dice subir el daño de las skills "de tipo", pero el glosario lo describe como "Element Amplification", que sube el ataque de las skills con elemento, y en coreano la ficha y el glosario dicen 속성 증폭 y 속성 스킬 (elemento): es un problema de traducción del inglés (Judgment es un C.T.P. de elemento). La app muestra el texto de thanosvibs. (MARVEL Future Fight — C.T.P. (Custom Gear, dentro del juego, octubre de 2026), MARVEL Future Fight — 특수 장비 도감 (los C.T.P. dentro del juego, en coreano, octubre de 2026), MARVEL Future Fight — Skill Name Glossary (guía dentro del juego, octubre de 2026), MARVEL Future Fight — 스킬 용어 사전 (el mismo glosario de skills, en coreano; dentro del juego, octubre de 2026), [THANO$VIB$ — C.T.P.s](https://thanosvibs.money/ctps))
- **C.T.P. reforjados: una de las dos opciones de reforjado (probable), y valores por debajo de los de la ficha** — La ficha de cada C.T.P. reforjado (Mighty y Brilliant) lista dos opciones de reforjado: un efecto con barra propia (Fury, Steel, Clash…) y, en la mayoría, +20% (Mighty) o +32% (Brilliant) a todos los ataques y defensas básicos; en Transcendence, Penetration y Beatdown, y en Insight y Liberation, dos efectos para todo el equipo. thanosvibs las publica como "special" y "generic". Los tres reforjados que se ven equipados traen una sola, seguida de la opción fija: Mephisto lleva un Conquest Mighty con Clash y un Competition Mighty con Fury, y Gorr, un Conquest Brilliant con Clash; y las notas del 4 de octubre de 2023 hablan de dos C.T.P. of Insight "with different reforge options". Es probable que cada C.T.P. reforjado lleve una de las dos. Las fichas aclaran además que muestran el valor más alto que se puede obtener ("Greatest Option Value Displayed"), y los equipados pueden tener menos, también en la opción fija: el Competition Mighty de Mephisto tiene Fury 40% y 40% (la ficha dice 60% y 60%), crítico y crítico de instinto +20,55% (34%) y daño crítico de instinto 31,63% (45%); el Conquest Brilliant de Gorr, Clash 70% y 60% con recarga de 8 s (90%, 80% y 7 s). La app muestra el texto de thanosvibs, sin números. (MARVEL Future Fight — C.T.P. (Custom Gear, dentro del juego, octubre de 2026), MARVEL Future Fight — 특수 장비 도감 (los C.T.P. dentro del juego, en coreano, octubre de 2026), MARVEL Future Fight — 영웅 정보 (la ficha de personaje dentro del juego, en coreano: skills, uniforme, C.T.P., artefacto y strikers; octubre de 2026), [Foro oficial de MARVEL Future Fight — 10/4 Update Details (notas del 4 de octubre de 2023)](https://forum.netmarble.com/futurefight_en/view/2196/1799063), [THANO$VIB$ — C.T.P.s](https://thanosvibs.money/ctps))
- **C.T.P. por contenido: la guía del juego dice uno por personaje, y la ficha tiene una ranura para PvP y otra para PvE** — La guía del juego dice que cada personaje puede equipar como máximo un C.T.P. ("A max of 1 Custom Gear can be equipped per character"; en coreano, lo mismo). La ficha del personaje tiene ranuras numeradas, y cada una dice en qué contenido se aplica su C.T.P. ("Applied Content", 적용 콘텐츠): Gorr, con una sola ranura y un "+" al lado, lleva su Conquest Brilliant en PVE y en PVP; Mephisto, con dos, lleva un Conquest Mighty en PVP y un Competition Mighty en PVE, y el detalle de sus stats se ve por ranura. Al lado del contenido hay un botón para editarlo: es probable que el contenido de cada ranura lo elija el jugador. Las fichas de los C.T.P. no nombran contenidos, así que no es un dato del C.T.P. Qué modos cuentan como PVP y cuáles como PVE no se ve. La app recomienda un C.T.P. para PvP y otro para PvE y, en cada modo, usa el del tipo del modo (modos.json). (MARVEL Future Fight — guía dentro del juego (contenidos, crecimiento e ítems, octubre de 2026), MARVEL Future Fight — 가이드, 콘텐츠 사전 y 아이템 사전 (la guía dentro del juego, en coreano: contenidos, crecimiento e ítems; octubre de 2026), MARVEL Future Fight — C.T.P. (Custom Gear, dentro del juego, octubre de 2026), MARVEL Future Fight — 영웅 정보 (la ficha de personaje dentro del juego, en coreano: skills, uniforme, C.T.P., artefacto y strikers; octubre de 2026))
- **Instinto: la regla de NamuWiki contra el infobox de la wiki** — Según NamuWiki, el instinto (en coreano 천성) depende de si el personaje es humano y de si es héroe o villano, y no cambia con el uniforme: humano y héroe, Justicia (정의); humano y villano, Crueldad (냉혹); no humano y héroe, Orden (질서); no humano y villano, Destrucción (파멸). Con la raza y el bando de la base que publica thanosvibs, la regla da el instinto del infobox en 268 de los 274 personajes que lo tienen y son héroes o villanos (Destroyer, Neutral, queda afuera). No lo da en Quicksilver, Scarlet Witch, Shadow Shell, Kahhori y Quasar (Wendell Vaughn), que tienen Orden, ni en Agent Venom, que tiene Crueldad. En Quicksilver y Scarlet Witch lo explica Netmarble: en las notas del 4 de noviembre de 2025 pasaron a «Human» y «Their Instinct remains as Order», así que el instinto no sigue a un cambio de raza.De los cuatro personajes cuya página contradice al infobox (sección 3), la regla da la categoría de la página en Agent Venom, Kahhori y Quasar (Justicia) y el infobox en Marvel Boy (Orden; es alienígena). A los 15 sin instinto, la regla les daría Justicia a Aero, Agent 13, Black Knight, Blue Marvel, Captain Marvel, Daredevil, Falcon, Human Torch, Invisible Woman y Wave; Orden a Gorgon; Crueldad a Mysterio y Vulture, y Destrucción a Stryfe y Supergiant. Por las seis excepciones, la regla no alcanzaba para afirmarlo. El juego (la pestaña Información de Universo Marvel, 16 de octubre de 2026) les da a los 15 justo eso, y en las diferencias con la wiki da Justicia a Agent Venom, Kahhori, Quasar (Wendell Vaughn) y Shadow Shell, y Destrucción a Destroyer. thanosvibs publica el instinto de todos desde octubre de 2026 y coincide con el juego en los 21 que se leyeron, salvo en Destroyer (dice Orden): la app lo toma de thanosvibs, con Destroyer corregido por el juego. ([NamuWiki — MARVEL 퓨처파이트/영웅 (en coreano)](https://namu.wiki/w/MARVEL%20%ED%93%A8%EC%B2%98%ED%8C%8C%EC%9D%B4%ED%8A%B8/%EC%98%81%EC%9B%85), [THANO$VIB$ — Characters (skills de cada personaje)](https://thanosvibs.money/characters), [Foro oficial de MARVEL Future Fight — 11/4 Update Details (notas del 4 de noviembre de 2025)](https://forum.netmarble.com/futurefight_en/view/2196/1861240), [Foro oficial de MARVEL Future Fight — 10/15 Update Details (notas del 15 de octubre de 2024)](https://forum.netmarble.com/futurefight_en/view/2196/1825274), MARVEL Future Fight — Universo Marvel (la ficha de cada personaje dentro del juego, en español: características, información y pegadores; capturas de Claude con LDPlayer, 16 de octubre de 2026))
- **Habilidad de World Boss: para qué sirve, y NamuWiki contra thanosvibs** — En Jefe mundial, además de los tres del equipo se eligen cinco strikers, que suben stats del equipo, bajan los del rival y aparecen a pegar cuando se usa la skill cooperativa (NamuWiki). El bono de cada uno depende de su habilidad: Liderazgo (en coreano 영웅심, «heroísmo») sube 10% el daño a los Supervillanos, Agente ignora la esquiva del objetivo con 20% de probabilidad y Fuerza (괴력) sube 8% el ataque físico, entre otras. Los personajes que NamuWiki pone en Liderazgo y en Agente tienen esa habilidad de Jefe mundial en thanosvibs, incluida Daisy Johnson solo con el uniforme Modern (Quake): es la habilidad de Jefe mundial de cada variante. En Fuerza, NamuWiki pone además a Luke Cage, She-Hulk, Hulk, Hulk (Amadeus Cho) y Thanos, que en thanosvibs tienen otra (Defensores, Radiación Gamma o Poder Cósmico); la sección de Radiación Gamma de NamuWiki está vacía. ([NamuWiki — MARVEL 퓨처파이트/월드 보스/스트라이커 (en coreano)](https://namu.wiki/w/MARVEL%20%ED%93%A8%EC%B2%98%ED%8C%8C%EC%9D%B4%ED%8A%B8/%EC%9B%94%EB%93%9C%20%EB%B3%B4%EC%8A%A4/%EC%8A%A4%ED%8A%B8%EB%9D%BC%EC%9D%B4%EC%BB%A4), [THANO$VIB$ — Characters (skills de cada personaje)](https://thanosvibs.money/characters))
- **Adaptation (Sentinel): el texto dejó de decir «element»** — La pasiva «Mutant Suppressor» de Sentinel (etiqueta Adaptation, 3 retratos) dice en thanosvibs «#% chance to become immune to the greatest damage received.», y no se sabía si era el golpe más fuerte o un tipo de daño. Las notas oficiales del 15 de septiembre de 2020 cambiaron ese texto («Previous: become immune to the greatest element damage received by a certain rate of chance») y aclararon «The Skill Info has been changed, and the skill effect is applied as previously». La inmunidad es al elemento del mayor daño recibido, y el catálogo lo dice así. ([Foro oficial de MARVEL Future Fight — 9/15 Update Details (notas del 15 de septiembre de 2020)](https://forum.netmarble.com/futurefight_en/view/2196/1645272), [THANO$VIB$ — Characters (skills de cada personaje)](https://thanosvibs.money/characters))
- **«Bonus Damage» de las pasivas de Tier-2: el daño adicional (probable)** — Las pasivas de Tier-2 con la etiqueta «SKILL AND BONUS DAMAGE ↑» dicen «Increases Skill damage by #%, increases Bonus Damage by #%.», y las skills no usan ese término: dicen, por ejemplo, «Physical Damage: #% of Physical Attack. Additional # Physical Damage.». Una guía de mecánicas de un jugador en el foro oficial (DarkGamer0, diciembre de 2018) los une: «The first part is the Skill Damage, the second part is the Bonus Damage; both of which get boosted by certain T2 passives.». No es oficial ni trae pruebas, pero coincide con la guía de thanosvibs, que llama «Additional Damage» a la segunda parte y dice que es la única que sube con el nivel de la skill. En inglés, «Bonus damage» nombra además el daño continuo de la maldición y de la pérdida. En el juego en coreano, la pasiva de Tier-2 de Mephisto — Master of Hell dice «스킬 피해량 40% 상승, 추가 피해량 40% 상승» (los valores de la API), y sus skills escriben la segunda parte del golpe «추가 화염 피해 672»: el coreano usa la misma palabra, 추가 (adicional), para las dos (capturas 255, 261 y 285 del 4 de octubre de 2026). Sigue siendo lo probable. ([Foro oficial de MARVEL Future Fight — «An explanation to some of the mechanics found in-game» (guía de un jugador, DarkGamer0, diciembre de 2018)](https://forum.netmarble.com/futurefight_en/view/85/1317588), [THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3), [THANO$VIB$ — Characters (skills de cada personaje)](https://thanosvibs.money/characters), MARVEL Future Fight — 영웅 정보 (la ficha de personaje dentro del juego, en coreano: skills, uniforme, C.T.P., artefacto y strikers; octubre de 2026))
- **Efectos repetidos en el equipo: en los C.T.P. vale el mayor; de los soportes no hay nada oficial** — Lo que dice Netmarble es de los C.T.P.: las notas del 7 de abril de 2026 arreglan que «the highest value was not applied when multiple identical C.T.P. effects were active simultaneously», y las del 4 de octubre de 2023, que si dos o más llevan C.T.P. of Insight con distinto reforjado se aplican los dos; el juego dice en Insight y en Liberation que su efecto para todo el equipo no se aplica dos veces. En las colecciones de equipo, de un personaje que está en varios temas vale solo la opción de colección más alta, y las opciones de equipo de todos los temas (enero de 2026). De los soportes no dice nada: una guía de un jugador de 2018 afirma, sin pruebas, que si dos compañeros tienen el mismo potenciador de equipo (crítico garantizado, reducción de daño) cada uno usa el suyo y el tercero el del líder, y que los aumentos del daño contra una facción y las bajas del daño recibido de ella sí se suman. La sinergia de la app cuenta cada soporte por quien lo da. ([Foro oficial de MARVEL Future Fight — 4/7 Update Details (notas del 7 de abril de 2026)](https://forum.netmarble.com/futurefight_en/view/2196/1867762), [Foro oficial de MARVEL Future Fight — 10/4 Update Details (notas del 4 de octubre de 2023)](https://forum.netmarble.com/futurefight_en/view/2196/1799063), MARVEL Future Fight — C.T.P. (Custom Gear, dentro del juego, octubre de 2026), [Foro oficial de MARVEL Future Fight — 1/20 Update Details (notas del 20 de enero de 2026)](https://forum.netmarble.com/futurefight_en/view/2196/1864090), [Foro oficial de MARVEL Future Fight — «An explanation to some of the mechanics found in-game» (guía de un jugador, DarkGamer0, diciembre de 2018)](https://forum.netmarble.com/futurefight_en/view/85/1317588))
- **Alliance Conquest: la guía en coreano y la inglesa dan reglas distintas de las defensas** — En el paso «2. 전투» (batalla) de Conquista de alianza, justo después de decir que los que conquistan una región quedan defendiéndola, la guía en coreano dice «연합원과 전투 중인 방어 병력은 공격할 수 없습니다» (traducción de Claude: no se puede atacar a una defensa que está peleando con alguien de la alianza), y la inglesa, en el mismo renglón, «Characters that are defending a region cannot be used to attack other regions». Son reglas distintas. El juego es de un estudio coreano (Netmarble), así que lo probable es que la inglesa sea una mala traducción; lo que dice, además, ya se sigue de la frase anterior: un personaje usado no vuelve hasta el reinicio. El coreano agrega que la región conquistada queda protegida «일정 시간동안» (por un tiempo; el inglés no lo dice). La app muestra la regla del coreano y aclara que la inglesa dice otra cosa. (MARVEL Future Fight — 가이드, 콘텐츠 사전 y 아이템 사전 (la guía dentro del juego, en coreano: contenidos, crecimiento e ítems; octubre de 2026), MARVEL Future Fight — guía dentro del juego (contenidos, crecimiento e ítems, octubre de 2026))
- **Amplificación de urus: la guía del juego habla de urus; el foro y thanosvibs, de ranuras** — La guía del juego, en inglés y en coreano, describe la amplificación sobre los urus equipados: «Uru Amplification can be used to increase the stats of equipped Uru» y «all equipped Uru will attempt amplification»; en coreano, «장착된 모든 강화 우루의 증폭을 시도» (traducción de Claude: se intenta amplificar todos los urus equipados), y el dibujo rotula el resultado «증폭된 강화 우루» (uru amplificado). Lo que se cargó del foro oficial (las notas de la 4.0, de abril de 2018, y la guía de urus de diciembre de 2021) dice que lo que se amplifica es la ranura y que se puede amplificar sin urus, y la guía de thanosvibs también habla de ranuras. Que repetir pueda quitarle la amplificación a un uru («has a chance of losing its amplification»; «증폭이 해제될 수도 있습니다») no contradice al foro: cada intento vuelve a sortear qué ranuras quedan amplificadas. Se resuelve en el juego, amplificando una pieza en +20 sin urus. La app dice lo del foro y que la guía del juego habla de urus. (MARVEL Future Fight — guía dentro del juego (contenidos, crecimiento e ítems, octubre de 2026), MARVEL Future Fight — 가이드, 콘텐츠 사전 y 아이템 사전 (la guía dentro del juego, en coreano: contenidos, crecimiento e ítems; octubre de 2026), [Foro oficial de MARVEL Future Fight — 4.0 Update Details (notas de abril de 2018)](https://forum.netmarble.com/futurefight_en/view/2196/1118083), [Foro oficial de MARVEL Future Fight — Enchanted Uru Guide (guía oficial, diciembre de 2021)](https://forum.netmarble.com/futurefight_en/view/2524/1735745), [THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **La guía del juego: lo que el coreano dice distinto del inglés** — Además de lo de Conquista de alianza (hallazgo aparte), la guía del juego en coreano y la inglesa difieren en cinco cosas que la app no muestra. Mejora de uniforme: el inglés dice «You must have a Specific Uniform of another character to do this»; el coreano, «다른 영웅의 특정 유니폼을 가지고 있지 않으면 강화해도 추가 옵션을 획득할 수 없습니다» (traducción de Claude: si no tenés el uniforme de otro personaje, mejorarlo no da la opción adicional), que es lo que dice la guía de thanosvibs de las opciones de uniforme. Misión épica: en inglés, el protagonista se recibe al empezarla («When you begin an Epic Quest»); en coreano, al completarla («에픽 퀘스트를 완료하면»). Combinar ISO-8: el inglés pide una piedra en +5 («If a specific ISO-8 has been enhanced to +5, you may combine 2»), el coreano dos («최대 단계(+5)까지 강화한 ISO-8 두 개»), y el dibujo, en los dos idiomas, muestra las dos en +5; lo curado en guia.json (iso.mejora, que la app no muestra) dice «con la primera en +5». Piedras de invocación de Brecha dimensional: el glosario de ítems en inglés dice que salen de Story («Summon Stones can be acquired in Story»); el coreano, de Brecha dimensional (획득처: 차원의 틈), como el diccionario de contenidos en los dos idiomas. Trascender el Potencial: el inglés dice «can Awaken their Potential» donde el coreano dice 잠재력 초월 (trascender). (MARVEL Future Fight — guía dentro del juego (contenidos, crecimiento e ítems, octubre de 2026), MARVEL Future Fight — 가이드, 콘텐츠 사전 y 아이템 사전 (la guía dentro del juego, en coreano: contenidos, crecimiento e ítems; octubre de 2026), [THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **C.T.P. of Judgment: el juego y thanosvibs lo escriben distinto, y la app usa el del juego** — El juego escribe «C.T.P. of Judgment» en la ficha de los tres grados (6★, Mighty y Brilliant); thanosvibs, «Judgement». La app usa el del juego (Ezequiel, 5 de octubre de 2026): el build corrige el nombre de thanosvibs con aviso, y la sección 5 lo lista. El id (judgement) sigue siendo el de thanosvibs, porque es la clave del ícono, de la guía de armado y de lo que guarda la capa. Los textos de las fuentes que lo nombran van como los escriben: las descripciones y las rotaciones de thanosvibs, y la leyenda de la guía de armado de Cynicalex («Elemental characters: Judgement»). En coreano es 심판의 C.T.P. (심판, «juicio»), así que la captura en coreano no decide la ortografía inglesa. (MARVEL Future Fight — C.T.P. (Custom Gear, dentro del juego, octubre de 2026), MARVEL Future Fight — 특수 장비 도감 (los C.T.P. dentro del juego, en coreano, octubre de 2026), [THANO$VIB$ — C.T.P.s](https://thanosvibs.money/ctps), [Cynicalex Mega Guides — Character Building Guide](https://docs.google.com/spreadsheets/d/1H0Hcl9oVZV9gA266xkJAqPv5bD1qwqhC5NeVbLj_-FE/edit?gid=190850363#gid=190850363))
- **Mephisto: Leads & Supports publica para la base el liderazgo de Master of Hell (probable)** — En el juego, el liderazgo de Mephisto con el uniforme Master of Hell (지옥 군주, Lord of Hell) tiene dos partes para los aliados del bando Supervillano: fuego +30%, sin activación, y, al estar mermado, eliminar todas las mermas (12 s), con recarga de 20 s. La segunda es el «Give Power» que la API no publica, y la app la toma del juego. Son, valor por valor, los dos liderazgos que Leads & Supports publica para la base (Soul Contract), cuya Leader Skill en la API es otra: una sola parte, al estar mermado, con eliminar las mermas 11 s y fuego +30% 15 s, y recarga de 20 s (la verificación de la sección 12 la lista como distinta). Además, el efecto de uniforme de Master of Hell dice que cambia el efecto de Soul Contract («영혼의 계약 스킬의 효과 변경»): en el juego, la base no tiene el liderazgo del uniforme. Es probable que Leads & Supports le haya puesto a la base el liderazgo de Master of Hell. Ninguna captura muestra Soul Contract en el juego, que lo confirmaría. La app muestra para la base lo que publica Leads & Supports. (MARVEL Future Fight — 영웅 정보 (la ficha de personaje dentro del juego, en coreano: skills, uniforme, C.T.P., artefacto y strikers; octubre de 2026), [THANO$VIB$ — Characters (skills de cada personaje)](https://thanosvibs.money/characters), [THANO$VIB$ — Leads & Supports](https://thanosvibs.money/supports))
- **Armageddon (Young Apocalypse): en el juego, su quemadura también baja las defensas** — La Definitiva de Apocalypse con el uniforme Marvel Animation's X-Men '97 (Young Apocalypse), Armageddon, aplica en el juego una quemadura que además baja todas las defensas básicas: «화상 : 1초마다 30% 추가 화염 피해, 10%만큼 모든 일반 방어력을 감소(5 초)» (traducción de Claude: quemadura, 30% de daño de fuego adicional por segundo y todas las defensas básicas −10%, por 5 s; captura 295 del 4 de octubre de 2026). La API de skills dice solo «Burn: Deals additional 30% Flame Damage every 1 sec.» (5 s), así que la app no cuenta la baja de defensas. (MARVEL Future Fight — 영웅 정보 (la ficha de personaje dentro del juego, en coreano: skills, uniforme, C.T.P., artefacto y strikers; octubre de 2026), [THANO$VIB$ — Characters (skills de cada personaje)](https://thanosvibs.money/characters))
- **Las habilidades dan un efecto propio, según el juego** — En el detalle de stats del personaje (영웅 상세 정보), cada ícono de habilidad abre un globo con un efecto para él (capturas del 4 de octubre de 2026; las 301 a 303, que se habían tomado por bonos de equipo, son estos globos): Durabilidad (내구력), todas las defensas básicas +5%; Maldad Pura (사악), daño básico a la facción SUPER HERO (영웅 진영) +4%; Movimiento Rápido (고속 이동), velocidad de movimiento +3%, en Apocalypse — Marvel Animation's X-Men '97 (Young Apocalypse); Magia (마법), ataque de energía +4%; Fuego Infernal (지옥불), daño de fuego +10%, y Maldad Pura, en Mephisto — Master of Hell. Las tres de cada uno son sus habilidades en la app. thanosvibs no lo publica y la app no lo tiene: las habilidades solo restringen liderazgos, soportes y artefactos. No se sabe en qué contenidos vale ni qué dan las demás habilidades. (MARVEL Future Fight — 영웅 정보 (la ficha de personaje dentro del juego, en coreano: skills, uniforme, C.T.P., artefacto y strikers; octubre de 2026), [THANO$VIB$ — Characters (skills de cada personaje)](https://thanosvibs.money/characters))
- **Strikers de Mephisto: el juego tiene al menos 91; la app, 90** — La pestaña Striker de la ficha de Mephisto en el juego (capturas 379 a 386 del 4 de octubre de 2026) muestra al menos 91 strikers distintos: son ocho capturas, siete de 12 retratos y una de 11, y la última fila de la séptima se repite como primera de la octava (comparadas por píxeles). La grilla, de a cuatro, termina en una fila de tres; si el desplazamiento salteó filas, hay más. No pueden ser los 90 que la app toma de la pestaña Striker de la wiki (41 cuando él ataca y 49 cuando lo atacan): a la app le falta al menos uno. Las capturas muestran solo retratos, así que no se sabe cuál. La cabecera de la pestaña confirma que el striker tiene que ir en el mismo equipo: «같은 팀으로 편성할 경우 특수 조건에서 발동되며» (traducción de Claude: si se lo arma en el mismo equipo, se activa en condiciones especiales). (MARVEL Future Fight — 영웅 정보 (la ficha de personaje dentro del juego, en coreano: skills, uniforme, C.T.P., artefacto y strikers; octubre de 2026), Future Fight Wiki — pestaña Striker de cada personaje)
- **Opciones de uniforme: en Mítico, el juego muestra ataques y defensas +40%** — Con el uniforme Master of Hell de Mephisto en el grado más alto (신화, Mítico: «최고 등급»), la pantalla de opciones del uniforme muestra, arriba de las cinco opciones, «모든 일반 공격력 상승 +40%» y «모든 일반 방어력 상승 +40%»: todos los ataques y todas las defensas básicas +40% (captura 277 del 4 de octubre de 2026). La nota de la app sobre la mejora del uniforme, de la guía de thanosvibs, dice +2% por mejora (+3% en los de costo doble). La app no lo explica. (MARVEL Future Fight — 영웅 정보 (la ficha de personaje dentro del juego, en coreano: skills, uniforme, C.T.P., artefacto y strikers; octubre de 2026), [THANO$VIB$ Beginner's Guide, parte 3](https://thanosvibs.money/beginners/3))
- **Artefacto de Annihilus: el juego dice que se recarga en 300 s, y la app no lo tiene** — La ficha del artefacto de Annihilus en el códice de artefactos del juego (아티팩트 도감: 네거티브 존의 지배자, Lord of the Negative Zone; captura 211 del 4 de octubre de 2026) termina con «재사용 대기시간 300초»: se recarga en 300 s. Antes dice lo mismo que thanosvibs (al morir, revive con 80% de los PG, más 0,5% del instinto total, hasta 100%). thanosvibs no publica la recarga, así que la app no la muestra. La página Artifact de la wiki trae un 300 que thanosvibs no tiene (sección 6): es probable que sea esta recarga. (MARVEL Future Fight — 아티팩트 도감 (los artefactos dentro del juego, en coreano; octubre de 2026), [THANO$VIB$ — Artifacts](https://thanosvibs.money/artifacts))
- **Red Skull — The Crimson Fall y Sister Grimm — Princess Tsukimi: la versión sale de /api/updates, y la fecha difiere en uno o dos días** — /api/uniforms de thanosvibs no trae la versión de estos dos uniformes (el 5 de octubre de 2026); /api/updates los pone en la 12.2.5 («2026 Welcome Autumn»), y en los otros 596 uniformes coincide con /api/uniforms. El build toma la versión de /api/updates para todos. Las notas oficiales dicen que los dos uniformes llegan con el parche del 21 de septiembre de 2026 (20:00 PDT; el 22 a las 3:00 UTC); thanosvibs le pone a la 12.2.5 el 23 de septiembre. Las notas no dan número de versión. La app no usa fechas: con «Solo el último uniforme», son el último uniforme de su personaje. ([THANO$VIB$ — Updates (la versión del juego en que salió cada personaje y uniforme)](https://thanosvibs.money/updates), [THANO$VIB$ — Uniforms](https://thanosvibs.money/uniforms), [Foro oficial de MARVEL Future Fight — 9/21 Patch Details (notas del 21 de septiembre de 2026)](https://forum.netmarble.com/futurefight_en/view/2196/1896518))

## 8. Facción, tipo o raza que la fuente no publica

thanosvibs publica 258 efectos con un marcador (`$HEROSUBTYPE1`, `$HEROCLASS1`) en vez de la facción, el tipo, la raza o la habilidad a la que se refieren (`Increases basic damage dealt to $HEROSUBTYPE1 faction by 30%`). El build los completa en este orden (Ezequiel, 3 de octubre de 2026): la tabla a mano (scripts/contenido/marcadores.csv); Leads & Supports, en los slots de la misma skill (Leader Skill: `leader` y `leader2`; Passive: `passive` y `passive2`; Tier-2 Passive: `t2` y `t22`; Uniform Passive: `uniform` y `uniform2`), con «Basic Damage Dealt to …» o «Basic Damage Received from …» en el mismo sentido, el mismo porcentaje (el recibido, sin el signo) y un grupo de la clase que pide el texto, y la wiki: la misma skill con el mismo porcentaje, en el mismo sentido (daño infligido o recibido). Si la skill trae el mismo efecto varias veces, la fuente tiene que dar tantos valores distintos como efectos, y se asignan en el orden en que aparecen (qué valor va a cuál de esos efectos no se sabe: dos fuentes que dan los mismos valores en otro orden no difieren). En la ficha, el valor completado va subrayado y dice de dónde salió.

De los 258: 54 a mano, 134 de Leads & Supports, 38 de la wiki y 32 sin resolver (la app los muestra "sin especificar").

Para completar uno: en scripts/contenido/marcadores.csv, la columna `valor` de su id, escrita como la muestra la app (Superhéroe, Supervillano, Neutral, Combate, Mutante...) o en inglés como la nombra el juego. `python3 scripts/marcadores.py` agrega las filas que falten.

| Personaje | Skill | Efecto | id |
|---|---|---|---|
| Agent Venom — Agent Anti-Venom | Agent Anti-Venom | `Increases basic damage dealt to $HEROSUBTYPE1 faction by 15%.` | 1012150011 |
| Angela — Secret Wars: 1602 Witch Hunter Angela | Secret Wars: 1602 Witch Hunter Angela | `Increases basic damage dealt to $HEROCLASS1 types by 20%.` | 1003950011 |
| Captain Marvel — Marvel Studios' Avengers: Endgame | Marvel Studios' Avengers: Endgame | `Increases basic damage dealt to $HEROSUBTYPE1 faction by 15%.` | 1002654012 |
| Captain Marvel — Marvel Studios' Avengers: Endgame | Marvel Studios' Avengers: Endgame | `Decreases basic damage received from $HEROSUBTYPE1 faction by 10%.` | 1002654013 |
| Deathlok / Deathlok — Modern | Centipede Serum | `Increases basic damage dealt to enemies with $HEROSUBTYPE1 ability by 50%.` | 1005804011 |
| Deathlok / Deathlok — Modern | Centipede Serum | `Decreases basic damage received from enemies with $HEROSUBTYPE1 ability by 50%.` | 1005804012 |
| Ghost Rider / Ghost Rider — 70's Classic / Ghost Rider — Inhumans: Attilan Rising | Repentance | `Increases basic damage dealt to $HEROSUBTYPE1 faction by 120%.` | 1000470011 |
| Ghost Rider — King of Hell | Repentance | `Increases basic damage dealt to $HEROSUBTYPE1 faction by 120%.` | 1000471011 |
| Gorgon | War Cry | `Increases basic damage dealt to $HEROSUBTYPE1 faction by 15%.` | 1011203062 |
| Iron Man — Marvel Studios' Avengers: Endgame / Iron Man — Team Suit | Overdrive Beam | `Increases basic damage dealt to $HEROSUBTYPE1 faction by 30%.` | 1000372102 |
| Magneto — Marvel NOW! | Marvel NOW! | `Increases basic damage dealt to enemies with $HEROSUBTYPE1 ability by 45%.` | 1012950011 |
| Malekith / Malekith — All-New, All-Different | Malicious Manipulation | `Increases basic damage dealt to $HEROSUBTYPE1 faction by 120%.` | 1002008011 |
| Malekith / Malekith — All-New, All-Different | Malicious Manipulation | `Decreases basic damage received from $HEROSUBTYPE1 faction by 20%.` | 1002008012 |
| Maximus | Mad Scientist | `Increases basic damage dealt to enemies with $HEROSUBTYPE1 ability by 50%.` | 1011504012 |
| Mephisto | Rage of the Pit | `Increases basic damage dealt to $HEROSUBTYPE1 faction by 30%. Effect cannot be removed.` | 1024470012 |
| Mephisto — Master of Hell | Rage of the Pit | `Increases basic damage dealt to $HEROSUBTYPE1 faction by 30%. Effect cannot be removed.` | 1024493012 |
| Molten Man | Fire Eater | `Increases basic damage dealt to enemies with $HEROSUBTYPE1 ability by 30%.` | 1019504012 |
| Red Skull / Red Skull — Secret Wars: Red Skull | Hero Hunter | `Increases basic damage dealt to $HEROSUBTYPE1 faction by 120%.` | 1001506011 |
| Red Skull / Red Skull — Secret Wars: Red Skull | Hero Hunter | `Decreases basic damage received from $HEROSUBTYPE1 faction by 20%.` | 1001506012 |
| Red Skull — Hydra Armor | Hero Hunter | `Increases basic damage dealt to $HEROSUBTYPE1 faction by 120%.` | 1001571011 |
| Red Skull — Hydra Armor | Hero Hunter | `Decreases basic damage received from $HEROSUBTYPE1 faction by 20%.` | 1001571012 |
| Ronan — Marvel Studios' Captain Marvel | Marvel Studios' Captain Marvel | `Increases basic damage dealt to $HEROSUBTYPE1 faction by 25%.` | 1004851011 |
| Spider-Man (Miles Morales) / Spider-Man (Miles Morales) — Into the Spider-Verse | Ultimate Spider-Man | `Increases basic damage dealt to $HEROSUBTYPE1 faction by 120%.` | 1006570011 |
| Spider-Man (Miles Morales) — Absolute Carnage | Ultimate Spider-Man | `Increases basic damage dealt to $HEROSUBTYPE1 faction by 120%.` | 1006571011 |
| Ulik | Troll's Roar | `Increases basic damage dealt to $HEROSUBTYPE1 faction by 30%.` | 1009803062 |
| Ultron Mark 1 — Avengers: Age of Ultron | Avengers: Age of Ultron | `Decreases basic damage received from $HEROCLASS1 types by 10%.` | 1001351011 |
| Ultron Mark 1 — Avengers: Age of Ultron | Avengers: Age of Ultron | `Increases basic damage dealt to $HEROCLASS1 types by 10%.` | 1001351012 |
| Ultron Mark 3 — Avengers: Age of Ultron | Avengers: Age of Ultron | `Decreases basic damage received from $HEROCLASS1 types by 10%.` | 1001352011 |
| Ultron Mark 3 — Avengers: Age of Ultron | Avengers: Age of Ultron | `Increases basic damage dealt to $HEROCLASS1 types by 10%.` | 1001352012 |
| Ultron Prime — Avengers: Age of Ultron | Avengers: Age of Ultron | `Decreases basic damage received from $HEROCLASS1 types by 10%.` | 1001350011 |
| Ultron Prime — Avengers: Age of Ultron | Avengers: Age of Ultron | `Increases basic damage dealt to $HEROCLASS1 types by 10%.` | 1001350012 |
| Whiplash | Mechanical Engineering | `Increases basic damage dealt to enemies with $HEROSUBTYPE1 ability by 80%.` | 1012204011 |

## 9. Efectos que el catálogo no clasifica

Cada etiqueta de efecto de las skills y cada stat de Leads & Supports y de los bonos de equipo apunta a efectos del catálogo (scripts/contenido/catalogo.json; docs/CATALOGO.md lo muestra entero). Lo que thanosvibs o la wiki agreguen y el catálogo no tenga se lista acá hasta que se clasifique a mano; mientras tanto, la app lo cuenta para todos y lo dice.

| Qué | Texto de la fuente | Ejemplos |
|---|---|---|
| Etiqueta | `REFLECT ALL ATTACKS` | darkhawk, doctorstrange1, doctorstrange2 |
| Etiqueta | `Removes all Debuffs.` | absorbingman, absorbingman1, adamwarlock1 |

## 10. Bonos de equipo: la wiki contra sí misma

thanosvibs no publica los bonos de equipo. La app los toma de la sección Team Bonus de la página de cada personaje en la wiki (269 páginas la tienen) y de lo que se vio en el juego (scripts/contenido/bonos.json), que manda sobre la wiki. Un bono aparece en la página de cada integrante: valen el nombre y los stats que dice la mayoría de sus páginas, y si empatan la app muestra todas las versiones empatadas. La wiki redondea los valores a un decimal (scripts/bonos.py).

1683 bonos: 938 de dos integrantes y 745 de tres; 3 del juego (MARVEL Future Fight — Team Bonus (dentro del juego, octubre de 2026)).

Personajes sin la sección en su página (25): Absorbing Man, Agatha Harkness, Athena, Black Knight, Black Swan, Cassandra Nova, Falcon (Joaquin Torres), Galactus, Havok, Ikon, Kahhori, Leader, Lilandra, Madelyne Pryor, Man-Thing, Marvel Boy, Morph, Okoye, Omega Red, Silver Surfer (Shalla-Bal), Sleeper, Sunspot, Sylvie, The Hood, Valeria Richards. Sus bonos están solo si la página de otro integrante los lista.

### Del juego (3)

| Bono | Integrantes | La wiki decía |
|---|---|---|
| Galactus Abducted | Annihilus, Galactus, Thanos | no lo tiene |
| Battle for the Cosmic Control Rod #2 | Annihilus, Human Torch, The Thing | no lo tiene |
| Invasion of the Devourer #2 | Galactus, Human Torch, The Thing | no lo tiene |

### Versiones empatadas (49)

Ninguna versión tiene más páginas: la app las muestra todas.

| Integrantes | Versiones (páginas que dicen cada una) |
|---|---|
| Ancient One, Baron Mordo | Energy Attack +5.3%, Skill Cooldown −4.9% (Ancient One) — Attack Speed +4.9%, Movement Speed +4.9% (Baron Mordo) |
| Angel, Apocalypse | HP +5.4%, Critical Damage +4.8% (Angel) — All Basic Attacks +5.4%, Critical Damage +4.8% (Apocalypse) |
| Angel, X-23 | Physical Attack +5.1%, Critical Damage +4.8% (Angel) — Critical Damage +5%, Energy Defense +5% (X-23) |
| Angela, Blade | All Basic Attacks +5.4%, Attack Speed +5.1%, Critical Rate +4.3% (Angela) — All Basic Attacks +5.4%, Attack Speed +5.1%, Critical Damage +4.3% (Blade) |
| Arachknight, Moon Knight | Dodge +5%, Critical Rate +4.9% (Arachknight) — Critical Rate +5.1%, Critical Damage +4.8% (Moon Knight) |
| Arachknight, Spider-Man | Critical Rate +5.1%, Critical Damage +4.8% (Arachknight) — Dodge +5%, Critical Rate +4.9% (Spider-Man) |
| Baron Mordo, Kaecilius | HP +5.2%, Critical Rate +5% (Baron Mordo) — HP +5.2%, Critical Damage +4.8% (Kaecilius) |
| Beast, Wolverine | All Basic Attacks +5.1%, All Basic Defenses +5.3% (Beast) — All Basic Attacks +5.3%, All Basic Defenses +5.3% (Wolverine) |
| Black Bolt, Black Panther | All Basic Attacks +5%, HP +5.5% (Black Bolt) — All Basic Attacks +4.8%, HP +5.5% (Black Panther) |
| Black Bolt, Songbird | Movement Speed +5.5%, Recovery Rate +4.8% (Black Bolt) — Movement Speed +4.9%, Recovery Rate +4.8% (Songbird) |
| Black Cat, Gwenpool | All Basic Attacks +4.8%, Attack Speed +4.6% (Black Cat) — Movement Speed +4.9%, Attack Speed +4.8% (Gwenpool) |
| Black Cat, Silk | HP +4.7%, Dodge +4.6% (Black Cat) — All Basic Attacks +5.2%, Ignore Defense +4.8% (Silk) |
| Black Cat, Spider-Man | All Basic Attacks +4.8%, Critical Damage +4.7% (Black Cat) — All Basic Attacks +5.2%, Dodge +4.9% (Spider-Man) |
| Black Dwarf, Shang-Chi | Physical Defense +5.4%, Skill Cooldown −4.8% (Black Dwarf) — Attack Speed +4.9%, Physical Attack +5.1% (Shang-Chi) |
| Black Widow, Captain America | Movement Speed +4.9%, Crowd Control Time −4.8% (Black Widow) — Movement Speed +5.2%, Crowd Control Time −5.1% (Captain America) |
| Black Widow, Winter Soldier | Critical Rate +5%, HP +4.9% (Black Widow) — Critical Rate +4.9%, HP +5% (Winter Soldier) |
| Bullseye, Crossbones | Attack Speed +4.9%, Dodge +4.7% (Bullseye) — Attack Speed +4.9%, Dodge +4.8% (Crossbones) |
| Captain America, Crossbones | All Basic Defenses +5.2%, Critical Damage +4.9% (Captain America) — All Basic Defenses +5.3%, Critical Damage +4.9% (Crossbones) |
| Captain America, X-23 | Critical Rate +5%, Dodge +4.8% (Captain America) — All Basic Defenses +5.4%, Physical Attack +5.1% (X-23) |
| Corvus Glaive, Hyperion | Movement Speed +4.9%, Attack Speed +4.8% (Corvus Glaive) — All Basic Defenses +5%, HP +5% (Hyperion) |
| Crossbones, Falcon | Attack Speed +4.9%, Skill Cooldown −4.8% (Crossbones) — All Basic Attacks +4.8%, Critical Damage +4.7% (Falcon) |
| Crossbones, Sin | Physical Defense +5.2%, Physical Attack +5.1% (Crossbones) — Physical Defense +5.1%, Physical Attack +5.2% (Sin) |
| Crossbones, Ulik | Attack Speed +5%, Movement Speed +4.8% (Crossbones) — Attack Speed +5%, Movement Speed +4.9% (Ulik) |
| Daredevil, Spider-Gwen | All Basic Attacks +5.2%, Critical Rate +4.9% (Daredevil) — All Basic Attacks +4.9%, Critical Rate +4.9% (Spider-Gwen) |
| Deathlok, Rocket Raccoon | All Basic Attacks +4.8%, Critical Damage +4.5% (Deathlok) — All Basic Attacks +4.8%, Critical Rate +4.5% (Rocket Raccoon) |
| Doctor Strange, Spider-Man | Physical Defense +5.4%, Movement Speed +4.8% (Doctor Strange) — Physical Defense +4.9%, Crowd Control Time −4.8% (Spider-Man) |
| Doctor Strange, Wiccan | Energy Attack +5.2%, Movement Speed +4.8% (Doctor Strange) — Energy Attack +4.9%, Movement Speed +5.1% (Wiccan) |
| Doctor Strange, X-23 | Critical Rate +4.8%, Recovery Rate +4.9% (Doctor Strange) — Movement Speed +5%, Attack Speed +4.7% (X-23) |
| Enchantress, Hela | Attack Speed +4.9%, Movement Speed +4.9% (Enchantress) — Ignore Defense +4.9%, Critical Damage +4.9% (Hela) |
| Enchantress, Hulk (Amadeus Cho) | Attack Speed +4.9%, Movement Speed +4.9% (Enchantress) — All Basic Attacks +5.2%, Crowd Control Time −4.8% (Hulk (Amadeus Cho)) |
| Enchantress, Loki | Energy Attack +5.3%, Skill Cooldown −4.9% (Enchantress) — Dodge +4.8%, Energy Defense +5.3% (Loki) |
| Enchantress, Odin | Energy Attack +5.3%, Skill Cooldown −4.9% (Enchantress) — Energy Attack +5.1%, Critical Rate +5% (Odin) |
| Enchantress, Thor | Attack Speed +4.9%, Movement Speed +4.9% (Enchantress) — Movement Speed +4.9%, Dodge +4.8% (Thor) |
| Fantomex, Psylocke | Movement Speed +5%, Critical Damage +4.9% (Fantomex) — Critical Rate +5.1%, Critical Damage +4.8% (Psylocke) |
| Gorr, Thor | Critical Damage +5%, HP +5% (Gorr) — Critical Damage +5%, Critical Rate +4.9% (Thor) |
| Hellstorm, Sin | Critical Rate +4.9%, Critical Damage +4.8% (Hellstorm) — Critical Rate +4.9%, Skill Cooldown −4.8% (Sin) |
| Kingpin, Rhino | All Basic Defenses +5.4%, Crowd Control Time −5.2% (Kingpin) — All Basic Defenses +5.3%, Crowd Control Time −4.8% (Rhino) |
| Loki, Thor | All Basic Attacks +4.4%, Movement Speed +4.2% (Loki) — Attack Speed +4.4%, Movement Speed +4.2% (Thor) |
| Loki, Ulik | Crowd Control Time −4.9%, Critical Rate +4.8% (Loki) — Attack Speed +4.9%, Movement Speed +4.8% (Ulik) |
| Shang-Chi, Spider-Man | Physical Attack +5.1%, Crowd Control Time −4.9% (Shang-Chi) — Physical Attack +4.9%, Crowd Control Time −5.1% (Spider-Man) |
| She-Hulk, Titania | Physical Attack +5.1%, Ignore Defense +4.8% (She-Hulk) — Physical Attack +5.3%, Ignore Defense +4.8% (Titania) |
| Spider-Man, X-23 | Attack Speed +4.9%, Crowd Control Time −4.7% (Spider-Man) — Critical Damage +4.9%, HP +5.2% (X-23) |
| Squirrel Girl, X-23 | Dodge +5%, Skill Cooldown −4.8% (Squirrel Girl) — Energy Defense +5.4%, Skill Cooldown −5% (X-23) |
| Storm, X-23 | Critical Damage +5%, Energy Defense +5.1% (Storm) — HP +5.3%, Crowd Control Time −4.8% (X-23) |
| Thor, Ulik | Physical Defense +5.1%, Critical Damage +5% (Thor) — Physical Attack +5.1%, Critical Damage +5% (Ulik) |
| Wasp, X-23 | HP +5.4%, Skill Cooldown −4.8% (Wasp) — Recovery Rate +5.1%, Physical Defense +5.1% (X-23) |
| Wolverine, X-23 | All Basic Attacks +5.2%, HP +5% (Wolverine) — Skill Cooldown −4.9%, Dodge +4.8% (X-23) |
| Captain America, Punisher, Spider-Gwen | All Basic Defenses +5.5%, HP +5.4%, Skill Cooldown −4.9% (Captain America) — All Basic Attacks +5.2%, HP +5.4%, Skill Cooldown −4.9% (Punisher) — All Basic Attacks +5.5%, HP +5.4%, Skill Cooldown −4.9% (Spider-Gwen) |
| Hawkeye, Iron Fist, Wong | All Basic Attacks +4.8%, Attack Speed +5.1%, Movement Speed +4.5% (Hawkeye) — Attack Speed +4.9%, Dodge +4.8%, Critical Rate +4.7% (Iron Fist) — Attack Speed +4.9%, Dodge +4.8%, Critical Damage +4.7% (Wong) |

### Versiones en minoría (43)

Vale la primera, la de más páginas.

| Integrantes | Versiones (páginas que dicen cada una) |
|---|---|
| Agent Venom, Black Widow, Hawkeye | Physical Attack +5.3%, Energy Defense +5%, Dodge +4.7% (Agent Venom, Black Widow) — All Basic Attacks +5.4%, Critical Rate +5%, Critical Damage +5% (Hawkeye) |
| Agent Venom, Groot, Rocket Raccoon | All Basic Attacks +5.1%, Dodge +5%, Movement Speed +4.7% (Agent Venom, Groot) — All Basic Attacks +5.1%, Dodge +4.3%, Movement Speed +4.7% (Rocket Raccoon) |
| Angel, Black Widow, Ghost Rider | All Basic Attacks +4.7%, Dodge +4.8%, Critical Damage +5.4% (Black Widow, Ghost Rider) — All Basic Attacks +5.4%, Dodge +4.8%, Critical Damage +4.7% (Angel) |
| Ant-Man, Giant-Man, Shang-Chi | Energy Defense +5.2%, Crowd Control Time −4.8%, HP +5.1% (Ant-Man, Shang-Chi) — Energy Attack +5.2%, Crowd Control Time −4.8%, HP +5.1% (Giant-Man) |
| Baron Mordo, Doctor Strange, Spider-Man | All Basic Attacks +5.2%, Critical Rate +5.9%, Movement Speed +4.8% (Baron Mordo, Doctor Strange) — All Basic Attacks +5.2%, Critical Rate +4.9%, Movement Speed +4.8% (Spider-Man) |
| Black Bolt, Captain Marvel, Venom | Skill Cooldown −4.8%, HP +4.5%, Critical Damage +5.1% (Black Bolt, Captain Marvel) — All Basic Attacks +5.4%, All Basic Defenses +4.4%, Movement Speed +5% (Venom) |
| Black Bolt, Iron Man, Karnak | Dodge +5%, HP +5.1%, All Basic Attacks +5% (Black Bolt, Karnak) — All Basic Defenses +5%, HP +5.1%, All Basic Attacks +5% (Iron Man) |
| Black Cat, Black Panther, Silk | All Basic Attacks +5.4%, Attack Speed +5%, Critical Rate +5% (Black Panther, Silk) — All Basic Attacks +5.2%, Attack Speed +5.1%, Critical Rate +4.9% (Black Cat) |
| Black Cat, Elektra, Winter Soldier | Attack Speed +4.4%, Movement Speed +5.1%, Critical Rate +4.4% (Black Cat, Elektra) — All Basic Defenses +4.4%, Movement Speed +5.1%, Critical Rate +4.4% (Winter Soldier) |
| Black Panther, Captain America, Hawkeye | HP +5%, All Basic Defenses +5.4%, Movement Speed +5% (Black Panther, Captain America) — All Basic Attacks +5.4%, All Basic Defenses +4.9%, Movement Speed +4.7% (Hawkeye) |
| Black Panther, Falcon, Misty Knight | Physical Attack +5.1%, Dodge +5%, Ignore Defense +4.8% (Black Panther, Misty Knight) — Physical Defense +5.2%, Energy Defense +5.1%, Attack Speed +4.7% (Falcon) |
| Black Widow, Falcon, Misty Knight | Critical Rate +5%, Attack Speed +4.8%, Skill Cooldown −4.7% (Black Widow, Misty Knight) — All Basic Attacks +5.3%, HP +5.3%, Critical Rate +4.9% (Falcon) |
| Black Widow, Hawkeye, Mockingbird | Critical Damage +4.5%, Movement Speed +4.4%, Skill Cooldown −4.8% (Black Widow, Mockingbird) — All Basic Attacks +4.8%, Attack Speed +5.1%, Movement Speed +4.5% (Hawkeye) |
| Blade, Doctor Strange, Ghost Rider | Skill Cooldown −5.1%, Recovery Rate +4.2%, All Basic Defenses +4.6% (Blade, Doctor Strange) — All Basic Attacks +5.2%, All Basic Defenses +5.3%, HP +4.9% (Ghost Rider) |
| Bullseye, Captain America, Iron Man | All Basic Attacks +5.4%, Critical Rate +5%, Crowd Control Time −4.9% (Captain America, Iron Man) — All Basic Attacks +5.5%, Critical Rate +5%, Crowd Control Time −4.9% (Bullseye) |
| Bullseye, Hawkeye, Punisher | Attack Speed +4.9%, Critical Rate +5%, Critical Damage +4.5% (Bullseye, Punisher) — All Basic Attacks +4.8%, Attack Speed +5.1%, Movement Speed +4.5% (Hawkeye) |
| Captain America, Daisy Johnson, Daredevil | All Basic Defenses +5.1%, HP +5.1%, Ignore Defense +4.6% (Daisy Johnson, Daredevil) — Defense +5.1%, HP +5.1%, Ignore Defense +4.6% (Captain America) |
| Captain America, Deadpool, Phil Coulson | All Basic Attacks +5.4%, Crowd Control Time −4.8%, HP +5.1% (Captain America, Phil Coulson) — All Basic Attacks +5.3%, Critical Rate +4.8%, Ignore Defense +5.1% (Deadpool) |
| Captain America, Deadpool, Wolverine | Physical Attack +5.3%, HP +5%, Recovery Rate +4.9% (Captain America, Wolverine) — Critical Rate +4.7%, Critical Damage +4.7%, Ignore Defense +4.8% (Deadpool) |
| Captain America, Falcon, Wiccan | Skill Cooldown −4.9%, Crowd Control Time −4.8%, All Basic Defenses +5% (Captain America, Wiccan) — All Basic Attacks +5.4%, Critical Rate +5%, Critical Damage +4.9% (Falcon) |
| Carnage, Deadpool, Enchantress | Dodge +4.9%, Critical Rate +4.9%, HP +5.1% (Carnage, Enchantress) — All Basic Attacks +5.2%, Dodge +4.7%, Critical Damage +4.8% (Deadpool) |
| Clea, Doctor Strange, Dormammu | Physical Defense +5.2%, HP +5.1%, Movement Speed +4.7% (Clea, Doctor Strange) — Physical Defense +5.2%, HP +5.2%, Movement Speed +4.7% (Dormammu) |
| Corvus Glaive, Hulk, Proxima Midnight | All Basic Attacks +5.5%, All Basic Defenses +5.5%, Skill Cooldown −5.1% (Corvus Glaive, Hulk) — All Basic Attacks +5.5%, All Basic Defenses +5.5%, Crowd Control Time −5.1% (Proxima Midnight) |
| Crossbones, Red Skull, Sin | Skill Cooldown −4.9%, Dodge +4.8%, Movement Speed +4.7% (Red Skull, Sin) — Skill Cooldown −4.9%, Dodge +4.9%, Movement Speed +4.7% (Crossbones) |
| Daredevil, Deadpool, Spider-Man | Physical Attack +5.4%, All Basic Defenses +5.1%, Crowd Control Time −4.8% (Daredevil, Spider-Man) — Energy Defense +5.2%, Crowd Control Time −4.8%, HP +5.1% (Deadpool) |
| Daredevil, Iron Fist, Shang-Chi | Attack Speed +4.9%, Movement Speed +4.7%, Crowd Control Time −4.8% (Daredevil, Shang-Chi) — Attack Speed +5.2%, Movement Speed +4.7%, Crowd Control Time −4.8% (Iron Fist) |
| Daredevil, Punisher, Spider-Man | All Basic Defenses +4.8%, HP +5.4%, Ignore Defense +4.3% (Punisher, Spider-Man) — All Basic Defenses +4.6%, HP +5.4%, Ignore Defense +4.3% (Daredevil) |
| Deadpool, Fantomex, Wolverine | Physical Attack +5.2%, Attack Speed +4.9%, Recovery Rate +4.8% (Fantomex, Wolverine) — All Basic Attacks +5.2%, Attack Speed +4.7%, Critical Rate +5% (Deadpool) |
| Deadpool, Iron Fist, Luke Cage | All Basic Attacks +5.2%, Critical Damage +4.9%, Recovery Rate +4.8% (Iron Fist, Luke Cage) — Energy Defense +5.2%, Crowd Control Time −4.7%, HP +5.1% (Deadpool) |
| Deadpool, Spider-Man, Wong | Physical Attack +5.4%, Dodge +4.9%, Attack Speed +4.7% (Spider-Man, Wong) — Attack Speed +4.7%, Movement Speed +4.6%, Dodge +4.9% (Deadpool) |
| Doctor Octopus, Iron Man, Ultron | Movement Speed +4.4%, HP +4.7%, Attack Speed +4.8% (Iron Man, Ultron) — Movement Speed +4.4%, Max HP Defense +4.7%, Attack Speed +4.8% (Doctor Octopus) |
| Doctor Octopus, Kraven The Hunter, Sandman | Physical Attack +5.1%, Crowd Control Time −5%, Movement Speed +4.7% (Kraven The Hunter, Sandman) — Physical Attack +5.2%, Crowd Control Time −4.9%, Movement Speed +5% (Doctor Octopus) |
| Doctor Octopus, Silk, Spider-Man | All Basic Defenses +5.2%, Critical Damage +4.8%, Ignore Defense +4.9% (Silk, Spider-Man) — All Basic Defenses +5.2%, HP +5.1%, Dodge +5.3% (Doctor Octopus) |
| Falcon, Hawkeye, Mockingbird | Attack Speed +5.1%, Movement Speed +4.9%, Critical Damage +4.8% (Falcon, Mockingbird) — All Basic Attacks +5.4%, Critical Rate +5%, Critical Damage +5% (Hawkeye) |
| Falcon, Vision, War Machine | All Basic Attacks +5.5%, Attack Speed +4.4%, Dodge +4.7% (Falcon, War Machine) — All Basic Attacks +5.2%, Attack Speed +4.4%, Dodge +4.7% (Vision) |
| Giant-Man, Hawkeye, Quicksilver | Physical Attack +5.1%, Physical Defense +5.4%, Dodge +4.7% (Hawkeye, Quicksilver) — Attack +5.1%, Physical Defense +5.4%, Dodge +4.7% (Giant-Man) |
| Hawkeye, Hawkeye (Kate Bishop), Mockingbird | Physical Defense +5.2%, Energy Defense +5.2%, Movement Speed +4.7% (Hawkeye (Kate Bishop), Mockingbird) — All Basic Attacks +5.4%, All Basic Defenses +4.9%, Movement Speed +4.7% (Hawkeye) |
| Hawkeye, Hellstorm, Mockingbird | Critical Rate +5.1%, Dodge +4.9%, Attack Speed +4.7% (Hellstorm, Mockingbird) — All Basic Attacks +4.8%, Attack Speed +5.1%, Movement Speed +4.5% (Hawkeye) |
| Magneto, Nova (Sam Alexander), Spider-Man | HP +5%, Movement Speed +5%, All Basic Attacks +5.7% (Magneto, Spider-Man) — HP +5.1%, Movement Speed +5%, All Basic Attacks +5.1% (Nova (Sam Alexander)) |
| Misty Knight, Moon Knight, Punisher | Physical Attack +5.3%, Max Dodge +4.8%, Crowd Control Time −4.8% (Moon Knight, Punisher) — Physical Attack +5.3%, Dodge +4.8%, Crowd Control Time −4.8% (Misty Knight) |
| Odin, Thor, Thor (Jane Foster) | Energy Attack +5.2%, All Basic Defenses +5.2%, Critical Rate +4.7% (Odin, Thor (Jane Foster)) — Energy Attack +5.3%, All Basic Defenses +5.2%, Critical Rate +4.7% (Thor) |
| Punisher, Rocket Raccoon, Star-Lord | Attack Speed +4.9%, Critical Damage +4.9%, Ignore Defense +5.1% (Punisher, Star-Lord) — All Basic Attacks +4.9%, Attack Speed +4.9%, HP +5.1% (Rocket Raccoon) |
| Silk, Spider-Gwen, Spider-Man (Miles Morales) | Critical Rate +5%, Dodge +5.1%, Ignore Defense +5% (Spider-Gwen, Spider-Man (Miles Morales)) — All Basic Defenses +5.4%, Skill Cooldown −4.9%, Ignore Defense +5% (Silk) |

### Nombres empatados (29)

La app los muestra juntos, separados por « / ».

- Ancient One, Doctor Strange: Sorcercer's Successor / Sorcerer's Successor
- Arachknight, Moon Knight: Knights On Guard / Spider Knights
- Arachknight, Spider-Man: Knights On Guard / Spider Knights
- Black Bolt, Black Panther: Kings of Illuminati / Kings of the Illuminati
- Black Dwarf, Thanos: You Disappointed Me / You Dissapointed Me
- Black Widow, Whiplash: Straight Out Of Russia / Straight Out of Russia
- Captain America, Captain America (Sharon Rogers): Generation Justice / Generational Justice
- Captain America, Thor: Hammer & Shield / Hammer and Shield
- Captain America, Wasp: Born To Lead / Born to Lead
- Captain America (Sharon Rogers), Vision: Synthezoid Liberty / Synthezoid of Liberty
- Crystal, Quicksilver: Temporary Happiness / Tepmorary Happiness
- Cyclops, Daredevil: Shades  of Red / Shades of Red
- Daredevil, Spider-Man: Misfortune of Fate / Symbiote Shock
- Deathlok, Winter Soldier: Cybernetically Enchanced / Cybernetically Enhanced
- Doctor Strange, Iron Fist: Mediation Time / Meditation Time
- Enchantress, Hulk (Amadeus Cho): Mind Controlled Hulk / Mind-Controlled Hulk
- Hyperion, Thor: Brother in Arms / Brothers in Arms
- Magneto, Rogue: Suprising Relationship / Surprising Relationship
- Moon Girl, Wolverine: Dino Ball Special / Dinosaur Ball Special
- Nebula, Ronan: Galactic Judgement / Galactic Judgment
- Punisher, Rhino: Bad Rhino / Bad Rhino!
- Punisher, Rocket Raccoon: I Love the Smell of Gun Powder... / I love the Smell of Gun Powder...
- Red She-Hulk, She-Hulk: Woman of Power / Women of Power
- Shang-Chi, Wong: Chinese Martial Artists / Chinese Martial Arts
- Slapstick, Spider-Man: Deadpool Pal / Deadpool Pol
- Spider-Man (Miles Morales), Venom: No More / No More!
- Vision, War Machine: Need some help, Stark? / Stark Contrast
- Captain Marvel, Spider-Man, Venom: Journalistic Integirty / Journalistic Integrity / Journalistic Intergrity
- Giant-Man, Hulk (Amadeus Cho), Spider-Man: The Odessey / The Odyessey / The Odyssey

Sin nombre en ninguna de sus páginas: Thor (Jane Foster), Titania.

### Stats que la app no conoce

Van como los escribe la wiki: la sinergia los cuenta para todos y dice que no están clasificados. Si son un stat conocido con otro nombre, se agregan a STATS en scripts/bonos.py.

- `Attack`: Giant-Man
- `Attack Defense`: Captain Marvel, Dazzler, She-Hulk
- `Critical Defense`: Black Panther, Killmonger, Shuri
- `Defense`: Captain America
- `Energy Damage`: Iceman, Supergiant
- `Max Dodge`: Moon Knight, Punisher
- `Max HP Defense`: Doctor Octopus
- `Physical Damage`: Human Torch, Nick Fury, Spider-Man, White Fox

### Bonos que la página de un integrante no lista (32)

- Bishop: con Sabretooth + Silver Samurai
- Black Cat: con Winter Soldier
- Black Panther: con Mister Fantastic; con Black Bolt + Doctor Doom; con Crescent + White Fox; con Doctor Doom + Storm; con Mister Fantastic + Star-Lord; con Storm + Victorious
- Captain America (Sharon Rogers): con Luna Snow + White Fox; con War Machine + Winter Soldier
- Ghost Rider (Robbie Reyes): con Daisy Johnson
- Kang the Conqueror: con Apocalypse; con Cable; con Doctor Doom; con Doctor Strange; con Gladiator; con Iron Man; con Ant-Man + Wasp; con Captain America + Thor; con Iron Man + Mister Fantastic; con Thanos + Ultron
- Sabretooth: con Bishop + Silver Samurai
- Scorpion: con Electro + Vulture
- Sentry: con Daken + Green Goblin
- Viper: con Emma Frost + Rachel Summers; con Kitty Pryde + Sabretooth
- Vulture: con Doctor Octopus
- War Machine: con Captain America (Sharon Rogers) + Falcon
- White Fox: con Captain America (Sharon Rogers) + Luna Snow
- Winter Soldier: con Black Panther; con Captain America (Sharon Rogers) + War Machine
- Wolverine: con Jubilee + X-23

### Lo que no se pudo leer (1)

Esa página no cuenta para ese bono.

- Vulture, Creatures of Air and Sea: stat ilegible: ''Dodge ↑ +4.%''

## 11. Strikers: la pestaña Striker de la wiki

thanosvibs no publica los strikers. La app los toma de la pestaña Striker de la página de cada personaje en la wiki (171 páginas la tienen, 7020 filas): quién puede aparecer a pegar junto a él y con qué probabilidad, cuando él ataca o cuando lo atacan (scripts/strikers.py).

Personajes sin la pestaña en su página (123): Adam Warlock, Agatha Harkness, Agent Venom, Angel, Annihilus, Ant-Man, Apocalypse, Arachknight, Athena, Beast, Bishop, Black Bolt, Black Knight, Black Swan, Black Widow, Captain America, Carnage, Cassandra Nova, Cassie Lang, Colossus, Cyclops, Deathbird, Destroyer, Doctor Doom, Doctor Octopus, Doctor Voodoo, Elektra, Emma Frost, Falcon (Joaquin Torres), Fantomex, Franklin Richards, Galactus, Gambit, Ghost Panther, Ghost Rider (Robbie Reyes), Giant-Man, Gorr, Green Goblin, Gwenpool, Hades (Pluto), Havok, Hercules, Hope Summers, Hulk, Iceman, Ikon, Iron Hammer, Ironheart, Jean Grey, Jeff the Land Shark, Jubilee, Juggernaut, Kahhori, Kang the Conqueror, Kid Omega, Kitty Pryde, Kraven The Hunter, Leader, Lilandra, Lizard, M'Baku, Madelyne Pryor, Magik, Magneto, Man-Thing, Mantis, Marvel Boy, Maximus, Moon Girl, Morgan le Fay, Morph, Ms. Marvel (Kamala Khan), Namor, Nightcrawler, Nova (Sam Alexander), Odin, Okoye, Omega Red, Polaris, Professor X, Psylocke, Punisher, Quicksilver, Rachel Summers, Rhino, Rogue, Sabretooth, Scarlet Spider, Scarlet Witch, Scorpion, Scream, Shadow Shell, She-Hulk, Shuri, Silver Samurai, Silver Surfer (Shalla-Bal), Skurge, Sleeper, Songbird, Spider-Man, Spider-Man (Miles Morales), Spot, Squirrel Girl, Storm, Sun Bird, Sunspot, Sylvie, The Hood, Thor (Jane Foster), Titania, Toxin, Valeria Richards, Valkyrie, Venom, Venus (Aphrodite), Vulcan, War Tiger, Wasp (Nadia Van Dyne), Weapon Hex, White Tiger, Wolverine, X-23, Zeus. En la app no tienen strikers propios; sí pueden ser strikers de otros.

### Lo que no se pudo leer (2)

Esa fila no cuenta.

- Rocket Raccoon: no se lee la probabilidad o cuándo aparece (`| style="text-align:left"|[[Image:LincolnCampbellIcon.png|30px]] Lincoln Campbell ||  chance to appear when attacking.`)
- Vision: no se lee la probabilidad o cuándo aparece (`| style="text-align:left"|[[Image:SpiderGwenIcon.png|30px]] Spider-Gwen || 19% chance to appear when attack.`)

### Probabilidades imposibles (2)

Más de 100%: un error de la wiki. No se corrige ni se topea: la app la muestra tal cual, marcada como dato imposible de la fuente. Hay que verla en el juego.

- Daken: Doctor Octopus, 219% cuando lo atacan
- Molecule Man: Morgan le Fay, 120% cuando él ataca

## 12. Liderazgos y soportes que Leads & Supports no publica

Leads & Supports de thanosvibs no publica el liderazgo de todas las variantes. Los que no publica los deriva el build de la Leader Skill de la API de skills (Ezequiel, 4 de octubre de 2026; scripts/liderazgos.py, explicado en docs/MODELO.md) y van en los datos con `"src": "api"`: la app dice «según la skill del juego». La Leader Skill se parte en los dos slots de liderazgo de Leads & Supports, y cada efecto, cada activación y la condición de cada efecto pasan a lo que publica Leads & Supports según las variantes que tienen las dos cosas (la correspondencia aprendida, abajo) o, lo que Leads & Supports no publica en ningún liderazgo, según scripts/contenido/liderazgos_api.json (la correspondencia a mano: un stat del catálogo para cada efecto, y la activación con el texto de la API). Todo o nada por slot: si algo no cierra, ese slot no se deriva y va abajo con su motivo. Lo derivado no lleva «Notable», que es una marca de thanosvibs que la API no tiene.

Los soportes (pasiva, pasiva de Tier-2 y pasiva de uniforme: lo que le dan a un grupo de aliados) siguen la misma regla desde el 10 de octubre de 2026 (Ezequiel), con la correspondencia que se aprende de los liderazgos y la de a mano. De cada una de esas skills va lo de sus etapas con objetivo de aliados (no las de «Self»), y un «Give Power» otorga lo de la etapa que lo sigue, por su tiempo (si la API no lo publica, es constante), a los aliados de una de las dos. Un slot de soporte se deriva solo si Leads & Supports no publica ninguno de esa skill.

418 variantes tienen liderazgo de Leads & Supports y 486 no. El build deriva el liderazgo de 476 (494 slots) y 12 slots de soporte; 19 slots, de 19 variantes, no se pudieron derivar.

### Correspondencia aprendida

De las variantes con liderazgo de Leads & Supports, efecto por efecto: lo que da cada uno de los 35 efectos de la API (el número del texto, con su signo) y en cuántas variantes se ve.

| Efecto de la API | Leads & Supports | Variantes |
|---|---|---|
| «Increases all Basic Attacks by #%» (ALL BASIC ATTACKS INCREASE) | All Basic Attacks +n1 | 129 |
| «#% increase of Energy Attack.» (ENERGY ATTACK ↑) | Energy Attack +n1 | 71 |
| «#% increase of Physical Attack.» (PHYSICAL ATTACK ↑) | Physical Attack +n1 | 58 |
| «Ignores target's Dodge Rate by #%.» (IGNORE DODGE) | Ignore Dodge +n1 | 40 |
| «Removes all Debuffs.» (Removes all Debuffs.) | Remove All Debuffs | 37 |
| «#% increase of HP.» (MAX HP ↑) | HP +n1 | 36 |
| «Increases all Basic Defenses by #%.» (ALL BASIC DEFENSES INCREASE) | All Basic Defenses +n1 | 27 |
| «Increases all Basic Attacks by #%, all Basic Defenses by #%, and all Speeds by #%.» (Increases all basic stats) | All Basic Attacks +n1, All Basic Defenses +n2, All Speeds +n3 | 17 |
| «Increases Flame Damage by #%.» (FLAME DAMAGE ↑) | Fire Damage +n1 | 14 |
| «Increases All Debuffs effect by #%.» (DEBUFF EFFECT ↑) | All Debuffs Effect +n1 | 10 |
| «Decreases Debuff Duration by #%.» (CROWD CONTROL TIME ↓) | Debuff Duration −n1 | 9 |
| «Critical Rate increases by #%.» (CRITICAL RATE ↑) | Critical Rate +n1 | 7 |
| «Increases All Speeds by #%.» (ALL SPEED ↑) | All Speeds +n1 | 7 |
| «Increases all Basic Attacks by #%.» (Increases all Basic Attacks) | All Basic Attacks +n1 | 7 |
| «Critical Damage increases by #%.» (CRITICAL DAMAGE ↑) | Critical Damage +n1 | 6 |
| «Increases Lightning Damage by #%.» (LIGHTNING DAMAGE ↑) | Lightning Damage +n1 | 6 |
| «#% increase of Energy Defense.» (ENERGY DEFENSE ↑) | Energy Defense +n1 | 5 |
| «Dodge Rate increases by #%.» (DODGE ↑) | Dodge +n1 | 5 |
| «Increases basic damage dealt to $HEROSUBTYPE# types by #%.» (INCREASES BASIC DAMAGE BASED ON CHARACTER'S GENDER), con Masculino | Basic Damage Dealt to Males +n2 | 5 |
| «Immunity to BURN Effect.» (RESIST) | Burn Immunity | 4 |
| «Increases Mind Resist by #%.» (MIND RESIST ↑) | Mind Resist +n1 | 4 |
| «Creates a Shield equal to #% of Max HP» (SHIELD) | Max HP Shield +n1 | 2 |
| «Increases All Resistances by #%.» (ALL RESISTANCE ↑) | All Resistances +n1 | 2 |
| «Increases Mind Damage by #%.» (MIND DAMAGE ↑) | Mind Damage +n1 | 2 |
| «Increases Poison Damage by #%.» (POISON DAMAGE ↑) | Poison Damage +n1 | 2 |
| «Increases basic damage dealt to boss types by #%.» (Increases basic damage when attacking boss types) | Basic Damage Dealt to Boss Types +n1 | 2 |
| «Recovers #% of HP.» (HP RECOVERY) | Heal +n1 | 2 |
| «#% Ignore Defense» (IGNORE DEFENSE) | Ignore Defense +n1 | 1 |
| «#% chance to become immune to Physical Damage.» (PHYSICAL IMMUNITY) | Physical Immunity Chance +n1 | 1 |
| «#% increase of Recovery Rate.» (RECOVERY RATE ↑) | Recovery Rate +n1 | 1 |
| «Decreases Chain Hit damage by #% when attacked.» (CHAIN HIT DMG RECEIVED ↓) | Chain Hit Damage Received −n1 | 1 |
| «Decreases Skill Cooldown by #%.» (COOLDOWN DURATION ↓) | Skill Cooldown −n1 | 1 |
| «Ignores Damage Increase/Decrease effect between self and opposing faction» (Ignores Damage Increase effect between factions) | Ignores Damage Increase/Decrease Effect Between Self and Opposing Faction | 1 |
| «Increases Cold Damage by #%.» (COLD DAMAGE ↑) | Cold Damage +n1 | 1 |
| «Increases basic damage dealt to $HEROSUBTYPE# faction by #%.» (Increases basic damage based on character's faction), con Superhéroe | Basic Damage Dealt to Heroes +n2 | 1 |

`n1`, `n2`...: el primer número del texto, el segundo... La duración es la del efecto, si la publica.

Activaciones: «when HP is below 99%» → «When HP is below 99%» (2 variantes); «when debuffed» → «When Debuffed» (37 variantes).

Condición de cada efecto: «All Allies\nActivates when: Combat Type Ally enters» → when 1 Combat, when 2 Combats, when 3 Combats (2 variantes); «Self\nActivates when: Mutant Ally enters» → when 1 Mutant, when 2 Mutants, when 3 Mutants (1 variante).

### Correspondencia a mano

De scripts/contenido/liderazgos_api.json: lo que Leads & Supports no publica en ningún liderazgo. Cada efecto, con su texto de la API, da un stat del catálogo con el número del texto (en negativo, si lleva signo −1), y cada activación va con el texto de la API. Variantes: las que lo tienen en una skill.

| Efecto de la API | Stat | Variantes |
|---|---|---|
| «#% chance to grant All Damage Immunity» (ALL DAMAGE IMMUNE) | All Damage Immunity +n1 | 2 |
| «Attack Speed increases by #%.» (ATTACK SPEED ↑) | Attack Speed +n1 | 8 |
| «#% chance to become immune to Cold Damage.» (COLD IMMUNITY) | Cold Immunity Chance +n1 | 6 |
| «Decreases damage received from reflected effects by #%.Effect: Physical Reflect» (Counter Reflect) | Physical Reflect Damage Received −n1 | 8 |
| «Decreases damage received from reflected effects by #%.Effect: Reflect All Attacks» (Counter Reflect) | All Reflect Damage Received −n1 | 7 |
| «Creates an energy Shield equal to #% of Max HP» (ENERGY SHIELD) | Energy Shield +n1 | 11 |
| «Increases Flame Resist by #%.» (FLAME RESIST ↑) | Fire Resist +n1 | 16 |
| «Increases Lightning Resist by #%.» (LIGHTNING RESIST ↑) | Lightning Resist +n1 | 14 |
| «#% increase of MAX HP.» (MAX HP ↑) | HP +n1 | 6 |
| «#% increase of Physical Defense.» (PHYSICAL DEFENSE ↑) | Physical Defense +n1 | 24 |
| «Creates a physical Shield equal to #% of Max HP» (PHYSICAL SHIELD) | Physical Shield +n1 | 3 |
| «Increases Poison Resist by #%.» (POISON RESIST ↑) | Poison Resist +n1 | 1 |
| «Immunity to BLEED Effect.» (RESIST) | Bleed Immunity | 1 |
| «Immunity to Fracture Effect.» (RESIST) | Fracture Immunity | 1 |
| «Super Armor, increases all Basic Defenses by #%.» (SUPER ARMOR) | Super Armor, All Basic Defenses +n1 | 12 |

Activaciones: «#% chance when attacking» (12 variantes); «#% rate when dodging» (5 variantes); «#% rate when hit» (34 variantes); «When enemies are below #% HP,» (1 variante); «when dealing Critical Attack» (15 variantes); «when dodging» (4 variantes); «when HP is below #%» (5 variantes); «when tagging» (15 variantes); «When attacking an enemy with MINIATURIZE effect applied» (1 variante); «#% rate when Dancing Sensation skill is used» (1 variante); «by default and reactivates # sec. after removed» (4 variantes).

«Give Power» que dice el juego: la API no publica qué otorga la Leader Skill, y la ficha del juego sí. El slot lleva la restricción del objetivo de la API y, de lo que dice el juego, los efectos, la activación y la recarga; la app cita su fuente.

- Mephisto — Master of Hell (`mephisto1`), Lord of Hell: `leader2` Remove All Debuffs (12 s) — para Side: Supervillano, When Debuffed, recarga 20 s. MARVEL Future Fight — 영웅 정보 (la ficha de personaje dentro del juego, en coreano: skills, uniforme, C.T.P., artefacto y strikers; octubre de 2026): La ficha de Mephisto con el uniforme Master of Hell, 지옥 군주 (리더 스킬 Lv.6), renglón por renglón: «적용 대상: 빌런 진영인 팀원만 / · 화염 피해량 +30% 상승 / 발동 확률: 상태 이상에 걸렸을 때 / 적용 대상: 빌런 진영인 팀원만 / · 모든 상태 이상 제거(12 초) / 재사용 대기시간 20초» (traducción de Claude: para los integrantes del bando Villano, daño de fuego +30%; y, al recibir un debuff, para los mismos, quitar todos los debuffs por 12 s, con recarga de 20 s). Capturas 253, 269 y 286 del 4 de octubre de 2026.
- Sentry — Marvel Studios' Thunderbolts* (`sentry2`), Shining Hero: `leader2` Remove All Debuffs (12 s) — When Debuffed, recarga 20 s. [Foro oficial coreano de MARVEL Future Fight (café de Naver) — 4월 29일(화) 업데이트 상세 공지 (notas del 29 de abril de 2025: Sentry — Marvel Studios' Thunderbolts*)](https://cafe.naver.com/futurefight/3126257): La ficha del uniforme Marvel Studios' Thunderbolts* de Sentry en la nota del foro coreano (V1090_유니폼3_센트리.png), liderazgo «Shining Hero»: «발동 확률: 상태 이상에 걸렸을 때 / 적용 대상: 모든 팀원 / 모든 상태 이상 제거(12초) / 재사용 대기시간 20초» (traducción de Claude: al recibir un debuff, a todos los aliados, quitar todos los debuffs (12 s), recarga de 20 s). La ficha en inglés de Sentry — Merged (nota del foro 1814157) dice lo mismo: «Activation Rate: when debuffed / Applies to: All Allies / · Removes all Debuffs. (12 Sec.) / Cooldown Time 20 second(s)».

Requisitos que dice el juego: la API publica la skill del Tier más alto, y estos soportes derivados piden ese Tier (el slot lo lleva como Leads & Supports, con la fuente).

- Molecule Man (`moleculeman`), Unbound Being: Tier-3. [Foro oficial de MARVEL Future Fight — 12/16 Patch (Completed) (notas del 16 de diciembre de 2020: el Tier-3 de Molecule Man)](https://forum.netmarble.com/futurefight_en/view/2213/1666651): La ficha «Molecule Man T-3 Ultimate Skill» de la nota del 16 de diciembre de 2020, columna Passive «Unbound Being»: «[Tier-2] Applies to: Self / Decreases the effect of Reflect by 50%. / Reflect Effect(s): PHYSICAL REFLECT / [Tier-3] Applies to: All Allies / Decreases the effect of Reflect by 50%. / Reflect Effect(s): PHYSICAL REFLECT, ENERGY REFLECT». La API publica la de Tier-3 (para todos los aliados). Ezequiel, 10 de octubre de 2026: «solo da el bono a todo el equipo si está en T3... Sino solo aplica a sí mismo».

### Verificación contra Leads & Supports

Cada slot de liderazgo o de soporte de Leads & Supports contra el que la misma regla deriva de su skill, en stats, valores, duración, condición, restricción, activación y recarga (no en el nombre ni en «Notable»): de 695 slots, 486 iguales, 29 distintos, 169 que no se pueden derivar, 8 que la skill de la API no da aparte, 3 que Leads & Supports no publica.

Distintos (lo derivado / Leads & Supports):

- Angel — All-New X-Men (`angel2`), `uniform`: efectos: Recovery Rate +50%, Dodge +30% / Dodge +30%, Recovery Rate +50%.
- Black Swan (`blackswan`), `leader`: recarga: 25 s / 20 s.
- Dazzler (`dazzler`), `t2`: efectos: Basic Damage Dealt to Boss Types +65%, Ignore Dodge +70% / Ignore Dodge +70%, Basic Damage Dealt to Boss Types +65%.
- Dazzler — X-Song (`dazzler1`), `t2`: efectos: Basic Damage Dealt to Boss Types +65%, Ignore Dodge +70%, All Basic Attacks +25% / All Basic Attacks +25%, Ignore Dodge +70%, Basic Damage Dealt to Boss Types +65%.
- Drax (`drax3`, `drax2`), `leader`: efectos: HP +45% (when 1 Combat), HP +55% (when 2 Combats), HP +65% (when 3 Combats) / HP +45%, HP +55%, HP +65%.
- Franklin Richards (`franklinrichards`), `passive`: activación: when HP is below 40% / When HP is below 40%.
- Gilgamesh — Marvel Studios' Eternals (`gilgamesh1`), `uniform`: efectos: All Basic Defenses +35%, Physical Reflect Damage Received −80%, Chain Hit Damage Received −15% / All Basic Defenses +35%, Chain Hit Damage Received −15%, Physical Reflect Damage Received −80%.
- Groot (`groot`, `groot2`, `groot3`, `groot1`, `groot4`), `t2`: activación: 25% rate when hit / 25% chance when hit.
- Ironheart — Marvel Television's Ironheart (`ironheart2`), `uniform`: efectos: Basic Damage Dealt to Boss Types +45%, Ignore Dodge +25% / Ignore Dodge +25%, Basic Damage Dealt to Boss Types +45%.
- Katy (`katy`), `passive`: efectos: Ignore Dodge +30%, Critical Damage +30% / Critical Damage +30%, Ignore Dodge +30%.
- Mantis (`mantis`), `t2`: efectos: Ignore Defense +15%, Critical Damage +20% / Critical Damage +20%, Ignore Defense +15%.
- Mephisto (`mephisto`), `leader`: activación: When Debuffed / ninguna; recarga: 20 s / ninguna; efectos: Remove All Debuffs (11 s), Fire Damage +30% (15 s) / Fire Damage +30%.
- Mysterio — Summer Mystery (`mysterio2`), `uniform`: efectos: Basic Damage Dealt to Boss Types +40%, All Basic Attacks +30% / All Basic Attacks +30%, Basic Damage Dealt to Boss Types +40%.
- Rescue — Invincible Iron Man (`rescue2`), `uniform`: efectos: Recovery Rate +25%, HP +25% / HP +25%, Recovery Rate +25%.
- Riri Williams — Black Panther: Wakanda Forever (`ironheart1`), `uniform`: efectos: Basic Damage Dealt to Boss Types +35%, Ignore Dodge +25% / Ignore Dodge +25%, Basic Damage Dealt to Boss Types +35%.
- Ronan — Marvel Studios' Captain Marvel (`ronan2`), `t2`: activación: by default and reactivates 10 sec. after removed / ninguna; recarga: 10 s / ninguna.
- Sandman — Beach Fortress (`sandman1`), `uniform`: efectos: Basic Damage Dealt to Boss Types +40%, Ignore Dodge +20% / Ignore Dodge +20%, Basic Damage Dealt to Boss Types +40%.
- Spider-Woman — Spider-Man: Across the Spider-Verse (`spiderwoman1`), `uniform`: efectos: Ignore Dodge +25%, Chain Hit Damage Received −30%, Basic Damage Dealt to Boss Types +35% / Chain Hit Damage Received −30%, Ignore Dodge +25%, Basic Damage Dealt to Boss Types +35%.
- The Hood (`thehood`), `leader`: restricción: Side: Supervillano / ninguna.
- The Thing (`thing`, `thing1`), `t2`: efectos: Super Armor, All Basic Defenses +5%, All Basic Attacks +40%, Physical Reflect Damage Received −50% / All Basic Attacks +40%, Physical Reflect Damage Received −50%, Super Armor, All Basic Defenses +5%.
- The Thing — Classic (`thing2`), `t2`: efectos: Super Armor, All Basic Defenses +25%, All Basic Attacks +40%, All Reflect Damage Received −50%, Basic Damage Dealt to Boss Types +25% / All Basic Attacks +40%, Physical Reflect Damage Received −50%, Super Armor, All Basic Defenses +25%, Basic Damage Dealt to Boss Types +25%.
- The Thing — The Fall of the Fantastic Four (`thing3`), `t2`: efectos: Super Armor, All Basic Defenses +25%, All Basic Attacks +45%, All Reflect Damage Received −50%, Basic Damage Dealt to Boss Types +35% / All Basic Attacks +45%, All Reflect Damage Received −50%, Super Armor, All Basic Defenses +25%, Basic Damage Dealt to Boss Types +35%.
- Thor (Jane Foster) — Marvel Studios' Thor: Love and Thunder (`janefoster1`), `passive`: efectos: Lightning Damage +40%, Ignore Dodge +30% / Ignore Dodge +30%, Lightning Damage +40%.

No se pueden derivar:

- Abomination (`abomination`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Chain Hit damage by 20% when attacking.» (CHAIN HIT DMG DEALT ↑); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 45%.» (Increases basic damage based on character's faction).
- Abomination — Infected Bioweapon (`abomination1`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 60%.» (Increases basic damage based on character's faction).
- Agatha Harkness (`agathaharkness`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 40%.» (Decreases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 40%.» (Decreases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Excluding bosses, ignores enemy's basic damage decrease by 15%.» (Excluding bosses, ignores enemy's basic damage decrease).
- Agent Venom (`agentvenom2`, `agentvenom3`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Chain Hit damage by 20% when attacking.» (CHAIN HIT DMG DEALT ↑).
- Amadeus Cho — Heroic Age (`amadeuscho3`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 40%.» (Increases basic damage based on character's faction).
- Ancient One (`ancientone`, `ancientone1`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases damage to All element damage by 25%.» (ALL ELEMENT DAMAGE ↑).
- Ancient One — The Monk of Kamar-Taj (`ancientone3`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases damage to All element damage by 45%.» (ALL ELEMENT DAMAGE ↑).
- Ancient One — Unleashed Mystic (`ancientone2`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases damage to All element damage by 40%.» (ALL ELEMENT DAMAGE ↑).
- Angela — Asgard's Assassin (`angela3`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 40%.» (Increases basic damage based on character's faction).
- Arachknight — Arachknight 2099 (`arachknight1`), `leader`: la API no dice a quiénes llega («Infinity Warps Allies\nActivates when: Infinity Warps type Ally enters»).
- Athena (`athena`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 45%.» (Increases basic damage based on character's faction).
- Beast (`beast`, `beast1`, `beast2`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received by 15%.» (Decreases all basic damage); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Guaranteed Critical Rate by 8%» (GUARANTEED CRITICAL RATE ↑).
- Beta Ray Bill — Beta Ray Bill (`betaraybill1`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 35%.» (Increases basic damage based on character's faction).
- Black Dwarf — Dark Obsidian Armor (`blackdwarf2`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Guard Break Immunity» (GUARD BREAK IMMUNE); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Immunity to STUN Effect.» (RESIST).
- Black Panther — Marvel Studios' Black Panther: Wakanda Forever (`shuri3`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 55%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 40%.» (Decreases basic damage based on character's faction).
- Blue Dragon (`bluedragon`, `bluedragon1`), `leader2`: otorga un efecto que la API no dice, por un tiempo que no publica («Give Power», $TIME).
- Cassie Lang (`cassielang`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 15%.» (Increases basic damage based on character's faction).
- Chasm — Dark Web (`scarletspider1`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Skill damage by 35%, increases Bonus Damage by 35%.» (SKILL AND BONUS DAMAGE ↑); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 40%.» (Increases basic damage based on character's faction).
- Colossus (`colossus`, `colossus1`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 50%.» (Decreases basic damage based on character's faction).
- Colossus (`colossus3`, `colossus2`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 50%.» (Decreases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 50%.» (Decreases basic damage based on character's faction).
- Cyclops — Marvel Animation's X-Men '97 (`cyclops5`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 30%.» (Increases basic damage based on character's faction).
- Deadpool — Marvel Studios' Deadpool & Wolverine (`deadpool8`), `leader2`: otorga un efecto que la API no dice, por un tiempo que no publica («Give Power», $TIME).
- Doctor Voodoo — Savage Avengers (`doctorvoodoo2`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 50%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 20%.» (Decreases basic damage based on character's faction).
- Ebony Maw — Dark Obsidian Armor (`ebonymaw2`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROCLASS1 types by 35%.» (Increases basic damage based on character's type); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROCLASS1 types by 35%.» (Decreases basic damage based on character's type).
- Ebony Maw — General's Hand (`ebonymaw3`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROCLASS1 types by 40%.» (Increases basic damage based on character's type); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROCLASS1 types by 35%.» (Decreases basic damage based on character's type).
- Ebony Maw — Marvel Studios' Avengers: Infinity War (`ebonymaw1`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROCLASS1 types by 25%.» (Increases basic damage based on character's type); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROCLASS1 types by 25%.» (Decreases basic damage based on character's type).
- Echo (`echo`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases damage to All element damage by 15%.» (ALL ELEMENT DAMAGE ↑).
- Falcon — What If... Zombies?! (`falcon5`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 50%.» (Increases basic damage based on character's faction).
- Falcon (Joaquin Torres) (`joaquintorres`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 60%.» (Increases basic damage based on character's faction).
- Ghost Panther (`ghostpanther`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 45%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 15%.» (Decreases basic damage based on character's faction).
- Ghost Rider (Robbie Reyes) — Lord of Vengeance (`robbiereyes1`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «80% chance to become immune to Flame Damage.» (FLAME IMMUNITY).
- Gorr (`gorr1`, `gorr2`), `leader2`: otorga un efecto que la API no dice, por un tiempo que no publica («Give Power», $TIME).
- Green Goblin — Dark Avengers (`greengoblin2`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 40%.» (Increases basic damage based on character's faction).
- Green Goblin (`greengoblin5`, `greengoblin4`, `greengoblin3`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 45%.» (Increases basic damage based on character's faction).
- Groot (`groot5`, `groot6`), `t2`: otorga un efecto que la API no dice, por un tiempo que no publica («Give Power», $TIME).
- Groot (`groot5`, `groot6`), `t22`: otorga un efecto que la API no dice, por un tiempo que no publica («Give Power», $TIME).
- Gwenpool — April Pools (`gwenpool3`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Additional Pierce Damage by 4%» (ADDITIONAL PIERCE DAMAGE INCREASE).
- Hela (`hela2`, `hela3`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 30%.» (Decreases basic damage based on character's faction).
- Hela — Marvel Studios' Thor: Ragnarok (`hela1`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 15%.» (Decreases basic damage based on character's faction).
- Invisible Woman — Classic (`invisiblewoman2`), `leader`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Immunity to all Debuffs.» (IMMUNE).
- Invisible Woman (`invisiblewoman4`, `invisiblewoman3`), `passive`: una activación sin correspondencia (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «when hit»; un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Barrier 1 time(s)» (BARRIER).
- Invisible Woman — Marvel Studios' The Fantastic Four: First Steps (`invisiblewoman4`), `uniform`: otorga un efecto que la API no dice, por un tiempo que no publica («Give Power», $TIME).
- Invisible Woman — The Fall of the Fantastic Four (`invisiblewoman3`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Immunity to all Debuffs.» (IMMUNE).
- Jeff the Land Shark (`jeffthelandshark`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Excluding bosses, ignores enemy's basic damage decrease by 10%.» (Excluding bosses, ignores enemy's basic damage decrease); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 45%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 40%.» (Decreases basic damage based on character's faction).
- Jessica Jones — Jewel (`jessicajones1`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «100% chance to become immune to Mind Damage.» (MIND IMMUNITY).
- Jessica Jones — Jewel (`jessicajones1`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received by 95%.» (Decreases all basic damage).
- Jubilee — Marvel Animation's X-Men '97 (`jubilee1`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 35%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 45%.» (Decreases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 45%.» (Decreases basic damage based on character's faction).
- Jubilee — Marvel Animation's X-Men '97 (`jubilee1`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Excluding bosses, ignores enemy's basic damage decrease by 15%.» (Excluding bosses, ignores enemy's basic damage decrease).
- Kahhori (`kahhori`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Skill damage dealt to targets with 206 effect by 50%» (Natural Enemy); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Skill damage dealt to targets with 407 effect by 50%» (Natural Enemy).
- Kang the Conqueror (`kang`, `kang1`), `leader2`: otorga un efecto que la API no dice, por un tiempo que no publica («Give Power», $TIME).
- Kraven The Hunter — Interdimensional Hunter (`kraventhehunter1`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 35%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Skill damage by 30%, increases Bonus Damage by 30%.» (SKILL AND BONUS DAMAGE ↑).
- Leader (`leader`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 25%.» (Increases basic damage based on character's faction).
- Lilandra (`lilandra`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 55%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 40%.» (Decreases basic damage based on character's faction).
- Loki — Young Avengers (`loki8`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 40%.» (Increases basic damage based on character's faction).
- M'Baku (`mbaku1`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 45%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 35%.» (Decreases basic damage based on character's faction).
- Mantis — Marvel Studios' Guardians of the Galaxy 3 (`mantis1`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 30%.» (Decreases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 30%.» (Decreases basic damage based on character's faction).
- Maya Lopez — Marvel Studios' Hawkeye (`echo1`), `leader2`: otorga un efecto que la API no dice, por un tiempo que no publica («Give Power», $TIME).
- Maya Lopez (Echo) — Marvel Studios' Echo (`echo2`), `leader2`: otorga un efecto que la API no dice, por un tiempo que no publica («Give Power», $TIME).
- Medusa — Inhumans vs X-Men (`medusa2`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 45%.» (Increases basic damage based on character's faction).
- Medusa — Ancient Curse (`medusa3`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 45%.» (Increases basic damage based on character's faction).
- Molecule Man (`moleculeman`), `leader2`: otorga un efecto que la API no dice, por un tiempo que no publica («Give Power», $TIME).
- Morgan le Fay (`morganlefay2`, `morganlefay1`), `uniform2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Removes all Debuffs.» (Removes all Debuffs. ).
- Morph (`morph`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 types by 40%.» (INCREASES BASIC DAMAGE BASED ON CHARACTER'S GENDER).
- Mystique (`mystique`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 40%.» (Increases basic damage based on character's faction).
- Mystique — Hellfire Gala (`mystique1`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 45%.» (Increases basic damage based on character's faction).
- Nick Fury (`nickfury1`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 50%.» (Increases basic damage based on character's faction).
- Nick Fury (`nickfury2`, `nickfury3`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 55%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Immunity to Incapacitation Effect.» (RESIST).
- Nick Fury — Secret Avengers (`nickfury4`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 60%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Immunity to Incapacitation Effect.» (RESIST).
- Nova (Richard Rider) (`nova`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 40%.» (Increases basic damage based on character's faction).
- Nova (Richard Rider) — Marvel Cosmic Invasion (`nova1`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 50%.» (Increases basic damage based on character's faction).
- Odin (`odin2`, `odin3`), `leader2`: otorga un efecto que la API no dice, por un tiempo que no publica («Give Power», $TIME).
- Phil Coulson (`philcoulson`, `philcoulson1`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Guaranteed Critical Rate by 20%» (GUARANTEED CRITICAL RATE ↑); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 45%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 15%.» (Decreases basic damage based on character's faction).
- Phil Coulson — Winter Ops (`philcoulson2`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Guaranteed Critical Rate by 20%» (GUARANTEED CRITICAL RATE ↑); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 50%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 20%.» (Decreases basic damage based on character's faction).
- Phil Coulson — Winter Ops (`philcoulson2`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received by 20%.» (Decreases all basic damage).
- Phyla-Vell (`phylavell`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Skill damage by 25%, increases Bonus Damage by 15%.» (SKILL AND BONUS DAMAGE ↑).
- Polaris (`polaris`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 45%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 35%.» (Decreases basic damage based on character's faction).
- Polaris — Uncanny X-Men (`polaris1`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases all basic damage dealt to enemies except $HEROSUBTYPE1 characters by 55%» (All Basic Damage Increased Except Specific Species).
- Proxima Midnight — Dark Obsidian Armor (`proximamidnight2`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 35%.» (Increases basic damage based on character's faction).
- Quasar (Wendell Vaughn) (`wendellvaughn`), `leader2`: otorga un efecto que la API no dice, por un tiempo que no publica («Give Power», $TIME).
- Rachel Summers — X-Men: Days of Future Past (`rachelsummers1`), `leader2`: otorga un efecto que la API no dice, por un tiempo que no publica («Give Power», $TIME).
- Red Hulk — Marvel Studios' Captain America: Brave New World (`redhulk3`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 25%.» (Increases basic damage based on character's faction).
- Red She-Hulk (`redshehulk`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received by 10%.» (Decreases all basic damage).
- Red Skull — The Crimson Fall (`redskull3`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 55%.» (Increases basic damage based on character's faction).
- Rhino — Uncanny Spider-Man (`rhino1`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Excluding bosses, ignores enemy's basic damage decrease by 10%.» (Excluding bosses, ignores enemy's basic damage decrease).
- Ronan — Annihilators (`ronan3`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 40%.» (Increases basic damage based on character's faction).
- Satana — Ascended One (`satana2`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases damage to All element damage by 35%.» (ALL ELEMENT DAMAGE ↑).
- Scarlet Spider (`scarletspider`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Skill damage by 25%, increases Bonus Damage by 20%.» (SKILL AND BONUS DAMAGE ↑); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 40%.» (Increases basic damage based on character's faction).
- Scarlet Spider — Gift Deliverer (`scarletspider2`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 50%.» (Increases basic damage based on character's faction).
- Sentry — Merged (`sentry1`), `leader2`: otorga un efecto que la API no dice, por un tiempo que no publica («Give Power», $TIME).
- Sersi — Marvel Studios' Eternals (`sersi1`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 30%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 30%.» (Decreases basic damage based on character's faction).
- Shadow Shell (`shadowshell`, `shadowshell1`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received by 25%.» (Decreases all basic damage).
- Shuri (`shuri`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 35%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 25%.» (Decreases basic damage based on character's faction).
- Shuri — Black Panther: Wakanda Forever (`shuri2`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 55%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 40%.» (Decreases basic damage based on character's faction).
- Shuri — Marvel Studios' Black Panther (`shuri1`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 45%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 35%.» (Decreases basic damage based on character's faction).
- Silver Samurai (`silversamurai`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 30%.» (Increases basic damage based on character's faction).
- Sleeper (`sleeper`), `passive`: la API no dice a quiénes llega («Symbiote Allies y Symbiote Allies: a quiénes otorga el «Give Power»»).
- Sleeper (`sleeper`), `passive2`: la API no dice a quiénes llega («Symbiote Allies y Symbiote Allies: a quiénes otorga el «Give Power»»).
- Spider-Man (Miles Morales) — Absolute Carnage (`milesmorales2`), `leader`: la API no dice a quiénes llega («Target ID: 72»).
- Spider-Man (Miles Morales) — Absolute Carnage (`milesmorales2`), `leader2`: la API no dice a quiénes llega («Target ID: 72»).
- Spider-Woman — Spider-Man: Across the Spider-Verse (`spiderwoman1`), `leader2`: otorga un efecto que la API no dice, por un tiempo que no publica («Give Power», $TIME).
- Storm (`storm`, `storm1`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «50% chance to become immune to Lightning Damage.» (LIGHTNING IMMUNITY).
- Storm — Inhumans vs X-Men (`storm3`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases damage to All element damage by 35%.» (ALL ELEMENT DAMAGE ↑).
- Storm (`storm4`, `storm5`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases damage to All element damage by 55%.» (ALL ELEMENT DAMAGE ↑).
- Stryfe — The Tyrant of Spring (`stryfe2`), `uniform`: otorga un efecto que la API no dice, por un tiempo que no publica («Give Power», $TIME).
- Sun Bird (`sunbird`), `passive`: una activación sin correspondencia (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «when dead»; un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Revive with 50% of Max HP» (REVIVE).
- Sun Bird — Moon Temple Defenders (`sunbird1`), `passive`: una activación sin correspondencia (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «when dead»; un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Revive with 60% of Max HP» (REVIVE).
- Taskmaster (`taskmaster`, `taskmaster1`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Skill damage by 25%, increases Bonus Damage by 20%.» (SKILL AND BONUS DAMAGE ↑); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Guaranteed Critical Rate by 20%» (GUARANTEED CRITICAL RATE ↑).
- Taskmaster — Marvel Studios' Thunderbolts* (`taskmaster2`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Guaranteed Critical Rate by 20%» (GUARANTEED CRITICAL RATE ↑).
- Taskmaster — Marvel Studios' Black Widow (`taskmaster1`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 40%.» (Increases basic damage based on character's faction).
- Taskmaster — Marvel Studios' Thunderbolts* (`taskmaster2`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 45%.» (Increases basic damage based on character's faction).
- Thanos (`thanos7`, `thanos6`, `thanos5`), `leader2`: otorga un efecto que la API no dice, por un tiempo que no publica («Give Power», $TIME).
- The Thing — Marvel Studios' The Fantastic Four: First Steps (`thing4`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 35%.» (Increases basic damage based on character's faction).
- Valkyrie (`valkyrie`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 45%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 15%.» (Decreases basic damage based on character's faction).
- Valkyrie — Asgardians of the Galaxy (`valkyrie3`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 60%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 25%.» (Decreases basic damage based on character's faction).
- Valkyrie — Fearless Defenders (`valkyrie1`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 50%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 25%.» (Decreases basic damage based on character's faction).
- Valkyrie — Marvel Studios' Thor: Love and Thunder (`valkyrie2`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 55%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 25%.» (Decreases basic damage based on character's faction).
- Venus (Aphrodite) (`venus`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 45%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 35%.» (Decreases basic damage based on character's faction).
- Victorious (`victorious`), `leader`: la API no dice a quiénes llega («Target ID: 183»).
- Victorious (`victorious`), `leader2`: la API no dice a quiénes llega («Target ID: 183»).
- Volstagg (`volstagg`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received by 20%.» (Decreases all basic damage).
- Vulcan (`vulcan`), `leader`: la Leader Skill tiene 2 etapas.
- Vulcan (`vulcan`), `leader2`: la Leader Skill tiene 2 etapas.
- War Machine — Invincible Iron Man (`warmachine8`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 20%.» (Decreases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 40%.» (Increases basic damage based on character's faction).
- Warwolf (`warwolf`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Guaranteed Critical Rate by 20%» (GUARANTEED CRITICAL RATE ↑).
- Wave (`wave`), `leader`: la API no dice a quiénes llega («Target ID: 198»).
- Wave (`wave`), `leader2`: la API no dice a quiénes llega («Target ID: 198»).
- Wave (`wave`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 40%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 15%.» (Decreases basic damage based on character's faction).
- Wave — Classic (`wave1`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 50%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 15%.» (Decreases basic damage based on character's faction).
- Weapon Hex (`weaponhex`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Summon an illusion with 50% of the summoner's stats.» (SUMMON).
- Weapon Hex — Infected Bioweapon (`weaponhex1`), `passive`: una activación sin correspondencia (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «when HP is below {0}%»; un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «HP does not drop below 1 for $TIME secImmediately dies when the effect ends» (Death Throes).
- Weapon Hex — Infected Bioweapon (`weaponhex1`), `uniform`: la API no dice a quiénes llega («Zombie Allies y Zombie Allies: a quiénes otorga el «Give Power»»).
- Weapon Hex — Infected Bioweapon (`weaponhex1`), `uniform2`: la API no dice a quiénes llega («Zombie Allies y Zombie Allies: a quiénes otorga el «Give Power»»).
- White Fox (`whitefox`, `whitefox1`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 60%.» (Increases basic damage based on character's faction).
- White Fox (`whitefox3`, `whitefox2`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 65%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 30%.» (Decreases basic damage based on character's faction).
- White Fox (`whitefox3`, `whitefox2`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Chain Hit damage by 10% when attacking.» (CHAIN HIT DMG DEALT ↑).
- White Fox — Lifestyle Series 1 (`whitefox1`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Immunity to FEAR Effect.» (RESIST).
- Wiccan (`wiccan`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «1s increase to the duration of 120.» (DURATION INCREASE); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «1s increase to the duration of 204.» (DURATION INCREASE).
- Wiccan — Young Avengers (`wiccan1`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Removes all Debuffs.» (Removes all Debuffs. ).
- Wong (`wong2`, `wong3`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 53%.» (Increases basic damage based on character's faction).
- Yondu — Summer Vacation (`yondu3`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 50%.» (Increases basic damage based on character's faction).

Solo en Leads & Supports:

- Destroyer — The Mighty Thor (`destroyer2`), `passive`.
- Ghost — Marvel Studios' Ant-Man and the Wasp (`ghost1`), `uniform`.
- Invisible Woman — Classic (`invisiblewoman2`), `leader2`.
- Jeff the Land Shark (`jeffthelandshark`), `passive2`.
- Mephisto (`mephisto`), `leader2`.
- The Thing (`thing4`, `thing3`), `uniform`.
- Vision — Ultimate Vision (`vision4`), `t2`.

Solo en la skill de la API:

- Electro (`electro`), `passive2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «70% chance to become immune to Lightning Damage.» (LIGHTNING IMMUNITY).
- Electro — Spider-Man: No Way Home (`electro1`), `passive2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 30%.» (Decreases basic damage based on character's faction).
- Weapon Hex (`weaponhex`), `passive2`.

### Sin derivar (19 slots en 19 variantes)

Variantes sin liderazgo (o sin el soporte de una skill) de Leads & Supports con un slot que no se pudo derivar, con todos sus motivos. En docs/COMPLETITUD.md son los faltantes «Liderazgo sin completar» y «Soporte que Leads & Supports no publica».

Por motivo (un slot puede tener más de uno): efecto sin stat, 19; objetivo sin nombre, 3; activación sin correspondencia, 3. Van juntas las variantes de un personaje con los mismos motivos.

Efectos sin stat (no están en el catálogo o falta cargarlos a mano), con los slots que dejan sin derivar: «Bleed: Deals additional 10% Damage every 0.7 sec. (Removes Elasticity)» (BLEED), 5; «Barrier 1 time(s)» (BARRIER), 3; «Recovers HP equal to 8% of damage dealt to a target<br>Cannot recover more than 0.5% HP each time damage is dealt.» (HP STEAL), 3; «Paralyze» (PARALYZE), 2; «Decreases basic damage received from $HEROSUBTYPE1 faction by 35%.» (Decreases basic damage based on character's faction), 1; «Decreases basic damage received from $HEROSUBTYPE1 faction by 40%.» (Decreases basic damage based on character's faction), 1; «Increases Skill damage dealt to targets with 206 effect by 30%» (Natural Enemy), 1; «Increases Skill damage dealt to targets with 401 effect by 30%» (Natural Enemy), 1; «Increases basic damage dealt to $HEROSUBTYPE1 faction by 45%.» (Increases basic damage based on character's faction), 1; «Increases basic damage dealt to $HEROSUBTYPE1 faction by 50%.» (Increases basic damage based on character's faction), 1.

Activaciones sin correspondencia, con los slots que dejan sin derivar: «when hit», 3.

- Blade (`blade`, `blade1`, `blade2`), `leader`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Recovers HP equal to 8% of damage dealt to a target<br>Cannot recover more than 0.5% HP each time damage is dealt.» (HP STEAL).
- Blue Marvel — Classic (`bluemarvel1`), `uniform`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Skill damage dealt to targets with 206 effect by 30%» (Natural Enemy); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases Skill damage dealt to targets with 401 effect by 30%» (Natural Enemy).
- Crescent (`crescent`, `crescent1`), `t2`: la API no dice a quiénes llega («Summoned Character»).
- Invisible Woman (`invisiblewoman`, `invisiblewoman2`, `invisiblewoman1`), `passive`: una activación sin correspondencia (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «when hit»; un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Barrier 1 time(s)» (BARRIER).
- Karnak — Deadly Hands (`karnak2`), `passive`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 45%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 35%.» (Decreases basic damage based on character's faction).
- M'Baku — Marvel Studios' Avengers: Doomsday (`mbaku2`), `t2`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Increases basic damage dealt to $HEROSUBTYPE1 faction by 50%.» (Increases basic damage based on character's faction); un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Decreases basic damage received from $HEROSUBTYPE1 faction by 40%.» (Decreases basic damage based on character's faction).
- Silk (`silk`, `silk2`, `silk1`), `leader`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Bleed: Deals additional 10% Damage every 0.7 sec. (Removes Elasticity)» (BLEED).
- Venom — King in Black (`venom4`), `uniform`: la API no dice a quiénes llega («All Allies y All Allies: a quiénes otorga el «Give Power»»).
- White Tiger (`whitetiger`, `whitetiger1`), `leader`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Bleed: Deals additional 10% Damage every 0.7 sec. (Removes Elasticity)» (BLEED).
- Yellowjacket (`yellowjacket`, `yellowjacket1`), `leader`: un efecto sin stat (no se aprende de Leads & Supports ni está en scripts/contenido/liderazgos_api.json): «Paralyze» (PARALYZE).

### Derivados (479 variantes)

Van juntas las variantes de un personaje con lo mismo derivado.

- Absorbing Man (`absorbingman`, `absorbingman1`): `leader` Physical Defense +45%.
- Adam Warlock (`adamwarlock`, `adamwarlock1`, `adamwarlock2`): `leader` Energy Defense +60%.
- Aero (`aero`, `aero1`): `leader` All Speeds +6%.
- Agatha Harkness (`agathaharkness`): `leader` Energy Defense +50%.
- Agent 13 (`sharoncarter`, `sharoncarter1`): `leader` Skill Cooldown −24%.
- Amadeus Cho — Heroic Age (`amadeuscho3`): `leader` Critical Rate +6%, Critical Damage +6%.
- Angela (`angela`, `angela2`, `angela3`, `angela1`): `leader` Physical Defense +30%.
- Ant-Man (`antman`, `antman6`, `antman1`, `antman3`, `antman4`, `antman2`, `antman5`): `leader` All Speeds +9%.
- Arachknight (`arachknight`): `leader` Dodge +6%, Debuff Duration −24%.
- Athena (`athena`): `leader` All Basic Defenses +24%.
- Baron Mordo (`baronmordo`): `leader` Dodge +6%.
- Black Bolt — War of Kings (`blackbolt5`): `leader` All Basic Attacks +65% — para Allies: Inhumano.
- Black Cat (`blackcat`, `blackcat2`, `blackcat1`): `leader` All Speeds +6%.
- Black Dwarf (`blackdwarf`): `leader` Physical Immunity Chance +100% (8 s) — 30% rate when hit, recarga 15 s.
- Black Dwarf — Dark Obsidian Armor (`blackdwarf2`): `leader` Physical Immunity Chance +100% (10 s) — 50% rate when hit, recarga 15 s.
- Black Knight (`blackknight`): `leader` Debuff Duration −24%.
- Black Panther (`blackpanther`, `blackpanther3`, `blackpanther4`, `blackpanther2`, `blackpanther1`): `leader` Critical Rate +15%.
- Black Widow (`blackwidow`, `blackwidow7`, `blackwidow1`, `blackwidow10`, `blackwidow5`, `blackwidow4`, `blackwidow8`, `blackwidow9`, `blackwidow3`, `blackwidow2`, `blackwidow6`, `blackwidow11`): `leader` All Speeds +9% (10 s) — when tagging.
- Blue Marvel (`bluemarvel`, `bluemarvel1`): `leader` All Basic Defenses +50%.
- Bobbi Morse — Marvel Studios' Agents of S.H.I.E.L.D. (`mockingbird1`): `leader` Dodge +6%.
- Captain America (`captainamerica`, `captainamerica10`, `captainamerica1`, `captainamerica12`, `captainamerica11`, `captainamerica5`, `captainamerica9`, `captainamerica6`, `captainamerica4`, `captainamerica3`, `captainamerica2`, `captainamerica8`): `leader` HP +30%.
- Captain America — Galactic Talon (`captainamerica15`): `leader` HP +45%.
- Captain America (Sam Wilson) (`falcon6`, `falcon4`): `leader` Dodge +15%.
- Captain America (Sharon Rogers) (`sharonrogers`, `sharonrogers2`, `sharonrogers1`, `sharonrogers3`): `leader` Energy Shield +20% (12 s) — 25% rate when hit, recarga 40 s.
- Captain America (Sharon Rogers) (`sharonrogers6`, `sharonrogers4`, `sharonrogers5`): `leader` Energy Shield +50% (12 s) — 25% rate when hit, recarga 40 s.
- Captain Britain — Hellfire Gala (`psylocke3`): `leader` Mind Resist +50%.
- Carnage (`carnage`, `carnage1`): `leader` Critical Rate +6%, Critical Damage +18%.
- Carnage (`carnage2`, `carnage3`): `leader` Remove All Debuffs (12 s), All Basic Defenses +30% (12 s) — para Ability: Simbionte, When Debuffed, recarga 20 s.
- Cassie Lang (`cassielang`): `leader` Critical Rate +18%.
- Chasm — Dark Web (`scarletspider1`): `leader` Dodge +6%.
- Clea (`clea`, `clea1`): `leader` Skill Cooldown −24%.
- Colossus (`colossus`, `colossus3`, `colossus2`, `colossus1`): `leader` Physical Immunity Chance +100% (11 s) — 25% rate when hit, recarga 40 s.
- Corvus Glaive (`corvusglaive`, `corvusglaive2`, `corvusglaive1`): `leader` Skill Cooldown −24%.
- Cull Obsidian — Marvel Studios' Avengers: Infinity War (`blackdwarf1`): `leader` Physical Immunity Chance +100% (8 s) — 30% rate when hit, recarga 15 s.
- Daisy Johnson (`daisyjohnson`, `daisyjohnson2`): `leader` Physical Shield +30% (20 s) — 10% chance when attacking, recarga 30 s.
- Daken (`daken`, `daken1`): `leader` Debuff Duration −30%.
- Daredevil (`daredevil`, `daredevil2`, `daredevil1`, `daredevil3`, `daredevil4`): `leader` Critical Rate +12% (18 s), Critical Damage +12% (18 s) — 30% rate when dodging, recarga 30 s.
- Darkhawk (`darkhawk`): `leader` All Speeds +6%.
- Dazzler (`dazzler`, `dazzler1`): `leader` Critical Rate +6%.
- Deadpool (`deadpool`, `deadpool4`, `deadpool5`, `deadpool1`): `leader` Recovery Rate +6%; `leader2` All Basic Attacks +35%, All Basic Defenses +35%, All Speeds +10% — para Character: Deadpool.
- Deadpool (`deadpool3`, `deadpool2`): `leader` Recovery Rate +6%; `leader2` All Basic Attacks +35%, All Basic Defenses +35%, All Speeds +10% — para Character: Deadpool; `t2` Recovery Rate +1% — by default and reactivates 1 sec. after removed, recarga 1 s.
- Destroyer (`destroyer`, `destroyer1`, `destroyer2`): `leader` Energy Defense +30%.
- Doctor Doom — Marvel Studios' Avengers: Doomsday (`doctordoom3`): `leader` Remove All Debuffs (12 s) — When Debuffed, recarga 20 s.
- Dormammu (`dormammu`): `leader` All Basic Defenses +24%.
- Dormammu — The Living Dark Planet (`dormammu2`): `leader` Basic Damage Dealt to Heroes +60% — para Side: Supervillano.
- Elektra (`elektra`, `elektra3`, `elektra1`, `elektra2`): `leader` All Speeds +6%.
- Emma Frost (`emmafrost`, `emmafrost3`, `emmafrost1`, `emmafrost2`, `emmafrost4`): `leader` Debuff Duration −24%.
- Erik Killmonger (Black Panther) — Marvel Studios' Black Panther (`killmonger1`): `leader` Physical Defense +50%.
- Falcon (`falcon`, `falcon1`, `falcon3`, `falcon2`): `leader` Dodge +6%.
- Falcon — What If... Zombies?! (`falcon5`): `leader` Dodge +15%.
- Falcon (Joaquin Torres) (`joaquintorres`): `leader` All Speeds +6%.
- Fandral (`fandral`): `leader` All Speeds +9%.
- Fantomex (`fantomex`): `leader` All Speeds +6%.
- Franklin Richards (`franklinrichards`): `leader` Debuff Duration −24%.
- Gamora (`gamora`, `gamora1`, `gamora2`): `leader` Attack Speed +13.5% — para Type: Velocidad.
- Ghost — Marvel Studios' Thunderbolts* (`ghost2`): `leader` All Basic Attacks +50% — para Ability: Máquina; `uniform` Remove All Debuffs (12 s) — para Ability: Thunderbolts, When Debuffed, recarga 20 s.
- Ghost Rider (`ghostrider`, `ghostrider1`, `ghostrider2`, `ghostrider3`, `ghostrider4`, `ghostrider5`): `leader` Fire Resist +50%.
- Gilgamesh (`gilgamesh`, `gilgamesh1`): `leader` All Basic Defenses +50%.
- Gorilla-Man (`gorillaman`): `leader` All Speeds +6%.
- Green Goblin (`greengoblin`): `leader` Poison Resist +50%.
- Green Goblin — Ultimate (`greengoblin1`): `leader` Fire Resist +50%.
- Groot (`groot`, `groot3`, `groot5`, `groot6`): `leader` Physical Defense +45% — para Type: Combate.
- Groot (`groot2`, `groot4`): `leader` Physical Defense +45% — para Type: Velocidad.
- Groot — Secret Wars: Thors (`groot1`): `leader` Physical Defense +45% — para Type: Universal.
- Gwenpool (`gwenpool`, `gwenpool3`, `gwenpool4`, `gwenpool1`, `gwenpool2`): `leader` All Speeds +6%.
- Hawkeye (`hawkeye`, `hawkeye1`, `hawkeye3`, `hawkeye2`, `hawkeye5`, `hawkeye6`): `leader` Critical Damage +12%.
- Hawkeye (Kate Bishop) (`katebishop`, `katebishop1`, `katebishop2`): `leader` Critical Rate +15%.
- Heimdall (`heimdall`): `leader` All Basic Defenses +36%.
- Hellcat (`hellcat`): `leader` All Speeds +9%.
- Hellstorm (`hellstorm`, `hellstorm1`): `leader` Fire Resist +50%.
- Hulk (`hulk7`, `hulk6`): `leader` All Basic Defenses +24%.
- Hulk (`hulk9`, `hulk8`): `leader` All Basic Defenses +24%; `leader2` HP +30% — para Character: Hulk.
- Hulk (Amadeus Cho) (`amadeuscho`, `amadeuscho2`, `amadeuscho1`): `leader` Critical Rate +6%, Critical Damage +6%.
- Hulkbuster (Iron Man Mark 44) — 3099 (`hulkbuster3`): `passive` HP +35% — para Ability: Máquina.
- Hulkling (`hulkling`): `leader` Physical Defense +30%.
- Human Torch (`humantorch2`, `humantorch4`, `humantorch3`): `leader` Fire Resist +50%.
- Hydro-Man (`hydroman`): `leader` Bleed Immunity, Fracture Immunity, Physical Defense +20%.
- Iceman (`iceman`, `iceman2`, `iceman1`): `leader` Skill Cooldown −24%.
- Ikon (`ikon`): `leader` Critical Rate +8%.
- Inferno (`inferno`, `inferno1`): `leader` Fire Resist +50%.
- Invisible Woman (`invisiblewoman`, `invisiblewoman1`): `leader` Mind Resist +50%.
- Iron Fist (`ironfist`, `ironfist2`, `ironfist3`, `ironfist1`): `leader` Attack Speed +12% (30 s) — 25% chance when attacking, recarga 40 s.
- Iron Man (`ironman`, `ironman7`, `ironman1`, `ironman9`, `ironman5`, `ironman4`, `ironman3`, `ironman10`, `ironman2`, `ironman8`, `ironman6`): `leader` Skill Cooldown −24%.
- Jeff the Land Shark (`jeffthelandshark`): `leader` Debuff Duration −24%.
- Jessica Jones (`jessicajones`, `jessicajones1`): `leader` Physical Immunity Chance +100% (10 s) — 25% rate when hit, recarga 45 s.
- John Walker — Marvel Studios' Avengers: Doomsday (`usagent1`): `leader` All Basic Attacks +30%, HP +40% — para Ability: Thunderbolts.
- Jubilee (`jubilee`, `jubilee1`): `leader` Mind Resist +50%.
- Juggernaut (`juggernaut`, `juggernaut1`, `juggernaut2`): `leader` All Basic Defenses +50%.
- Kaecilius (`kaecilius`): `leader` Physical Defense +45%.
- Kahhori (`kahhori`): `leader` Energy Defense +45%.
- Karnak (`karnak`, `karnak1`, `karnak2`): `leader` All Speeds +9%.
- Killmonger (`killmonger`): `leader` Physical Defense +50%.
- Kingo (`kingo`, `kingo1`): `leader` Dodge +15%.
- Knull — Ancient History (`knull1`): `leader` All Basic Attacks +60% — para Ability: Simbionte.
- Korath (`korath`): `leader` All Speeds +10%.
- Kraven The Hunter (`kraventhehunter`, `kraventhehunter1`): `leader` Critical Damage +12%.
- Loki (`loki`, `loki4`, `loki3`, `loki1`, `loki7`, `loki6`, `loki5`, `loki2`, `loki8`): `leader` Mind Resist +50%.
- Luke Cage (`lukecage`): `leader` Physical Immunity Chance +100% (11 s) — 25% rate when hit, recarga 50 s.
- Luke Cage (`lukecage1`, `lukecage2`): `leader` Physical Immunity Chance +100% (12 s) — 25% rate when hit, recarga 40 s.
- Luna Snow (`lunasnow`): `leader` All Speeds +6%, Cold Immunity Chance +30%; `passive` All Speeds +1% (3 s), Cold Immunity Chance +5% (3 s) — 30% rate when Dancing Sensation skill is used, recarga 5 s.
- Luna Snow (`lunasnow1`, `lunasnow2`, `lunasnow3`, `lunasnow5`, `lunasnow4`): `leader` All Speeds +6%, Cold Immunity Chance +30%.
- M'Baku — Marvel Studios' Avengers: Doomsday (`mbaku2`): `leader` Physical Attack +30%.
- Magik (`magik`, `magik1`): `leader` Critical Rate +13%.
- Makkari (`makkari`, `makkari1`): `leader` All Speeds +6%.
- Mantis (`mantis`, `mantis1`): `leader` Debuff Duration −24%.
- Maximus (`maximus`): `leader` Debuff Duration −24%.
- Mephisto — Master of Hell (`mephisto1`): `leader` Fire Damage +30% — para Side: Supervillano; `leader2` Remove All Debuffs (12 s) — para Side: Supervillano, When Debuffed, recarga 20 s.
- Minn-Erva (`minn-erva`, `minn-erva1`): `leader` Debuff Duration −24%.
- Mister Sinister (`mistersinister`, `mistersinister1`): `leader` Mind Resist +50%; `leader2` All Basic Attacks +35%, All Basic Defenses +35%, All Speeds +10% — para Character: Mister Sinister.
- Mockingbird (`mockingbird`, `mockingbird2`): `leader` Dodge +6%.
- Molecule Man (`moleculeman`): `passive` All Reflect Damage Received −50%.
- Molten Man (`moltenman`): `leader` All Basic Defenses +45%.
- Moon Girl — Monsters Unleashed! (MFF Variant) (`moongirl1`): `leader` All Basic Attacks +36%.
- Moon Knight (`moonknight`, `moonknight1`, `moonknight4`, `moonknight3`, `moonknight2`): `leader` Debuff Duration −24%.
- Moonstone (`moonstone`): `leader` Dodge +6%.
- Mordo (`baronmordo1`, `baronmordo2`): `leader` Dodge +6%.
- Morgan le Fay (`morganlefay`, `morganlefay2`, `morganlefay1`): `leader` Debuff Duration −24%.
- Morph (`morph`): `leader` Debuff Duration −24%.
- Ms. Marvel (Kamala Khan) (`kamalakhan`, `kamalakhan2`, `kamalakhan1`, `kamalakhan5`, `kamalakhan3`, `kamalakhan4`): `leader` Physical Defense +45%.
- Mysterio (`mysterio`, `mysterio1`, `mysterio2`): `leader` Skill Cooldown −24%.
- Mystique (`mystique`, `mystique1`): `leader` All Speeds +6%; `leader2` All Basic Attacks +45% — para Character: Mystique.
- Namor (`namor`, `namor2`, `namor1`): `leader` Critical Rate +24%.
- Nebula (`nebula`, `nebula1`, `nebula4`, `nebula5`): `leader` Dodge +4.2% (when 1 Combat), Dodge +6% (when 2 Combats), Dodge +7.8% (when 3 Combats).
- Negasonic Teenage Warhead (`negasonicteenagewarhead`): `leader` Debuff Duration −30%.
- Nightcrawler (`nightcrawler`, `nightcrawler2`, `nightcrawler1`): `leader` All Speeds +6%.
- Nova (Sam Alexander) (`samalexander`): `leader` All Speeds +6%.
- Okoye (`okoye`): `leader` All Speeds +9%.
- Omega Red (`omegared`): `leader` All Speeds +6%; `leader2` Physical Attack +30% — para Character: Omega Red.
- Phil Coulson (`philcoulson`, `philcoulson1`, `philcoulson2`): `leader` Skill Cooldown −30% (10 s) — para Side: Superhéroe, when dealing Critical Attack, recarga 15 s.
- Phyla-Vell (`phylavell`, `phylavell1`): `leader` Energy Defense +50%.
- Psylocke (`psylocke`, `psylocke2`, `psylocke4`): `leader` Mind Resist +50%.
- Quake — Modern (`daisyjohnson1`): `leader` Physical Shield +30% (20 s) — 10% chance when attacking, recarga 30 s.
- Quasar (Avril Kincaid) (`quasar`, `quasar1`): `leader` Skill Cooldown −24%.
- Quicksilver (`quicksilver`, `quicksilver1`, `quicksilver4`, `quicksilver3`, `quicksilver2`): `leader` All Speeds +6%, Dodge +6%.
- Rachel Summers (`rachelsummers`): `leader` Mind Resist +40%.
- Red Skull (`redskull`, `redskull2`, `redskull1`, `redskull3`): `leader` All Basic Defenses +24%.
- Rescue (`rescue`): `leader` Max HP Shield +20% (10 s) — when HP is below 30%, recarga 10 s.
- Rhino (`rhino`): `leader` Ignore Defense +20%.
- Rocket Raccoon (`rocketraccoon`, `rocketraccoon1`, `rocketraccoon2`, `rocketraccoon4`, `rocketraccoon3`, `rocketraccoon6`, `rocketraccoon5`): `leader` Skill Cooldown −30% (10 s) — when dealing Critical Attack, recarga 10 s.
- Rogue (`rogue`, `rogue1`, `rogue3`, `rogue2`, `rogue4`): `leader` All Basic Defenses +36%.
- Ronin — Marvel Studios' Avengers: Endgame (`hawkeye4`): `leader` Critical Damage +12%.
- Sabretooth (`sabretooth`, `sabretooth2`, `sabretooth1`): `leader` Debuff Duration −24%.
- Sandman (`sandman`, `sandman1`): `leader` All Basic Defenses +24%.
- Scarlet Spider (`scarletspider`, `scarletspider2`): `leader` Dodge +6%.
- Scorpion (`scorpion`, `scorpion1`): `leader` All Basic Defenses +50%.
- Scream (`scream`, `scream1`): `leader` Critical Rate +12%.
- Sentinel — Stark Sentinels Mk II (`sentinel2`): `leader` Remove All Debuffs (12 s) — When Debuffed, recarga 20 s.
- Sentry — Marvel Studios' Thunderbolts* (`sentry2`): `leader` All Basic Attacks +30%; `leader2` Remove All Debuffs (12 s) — When Debuffed, recarga 20 s.
- Sersi (`sersi`, `sersi1`): `leader` All Speeds +6%.
- Shadow Shell (`shadowshell`, `shadowshell1`): `leader` Debuff Duration −24%.
- Shang-Chi (`shangchi2`, `shangchi3`): `leader` All Basic Attacks +24%.
- Shuri (`shuri`, `shuri2`, `shuri1`): `leader` All Speeds +6%.
- Silver Surfer (Shalla-Bal) (`shallabal`): `leader` Debuff Duration −24%.
- Sister Grimm (`sistergrimm`, `sistergrimm1`): `leader` Energy Shield +30% (20 s) — 10% rate when hit, recarga 30 s.
- Sister Grimm (`sistergrimm3`, `sistergrimm2`): `leader` Energy Shield +60% (20 s) — 30% rate when hit, recarga 30 s.
- Skurge (`skurge`): `leader` Critical Rate +9%, Attack Speed +9%.
- Slapstick (`slapstick`): `leader` Lightning Resist +50%.
- Songbird (`songbird`): `leader` All Speeds +9%.
- Spider-Gwen (`spidergwen`, `spidergwen1`, `spidergwen2`, `spidergwen3`): `leader` Skill Cooldown −30% (10 s) — when dodging, recarga 10 s.
- Spider-Man (`spiderman`, `spiderman2`, `spiderman10`, `spiderman5`, `spiderman3`, `spiderman12`, `spiderman1`, `spiderman6`, `spiderman7`, `spiderman4`, `spiderman9`, `spiderman8`, `spiderman11`): `leader` Dodge +6%.
- Spider-Man (Miles Morales) (`milesmorales`, `milesmorales1`): `leader` Debuff Duration −24%.
- Spot (`spot`): `leader` Dodge +6%, Critical Rate +12%.
- Squirrel Girl (`squirrelgirl`, `squirrelgirl1`, `squirrelgirl2`): `leader` Dodge +6%.
- Steve Rogers — Marvel Studios' Avengers: Doomsday (`captainamerica16`): `leader` HP +45%.
- Storm (`storm`, `storm3`, `storm4`, `storm5`, `storm1`): `leader` All Speeds +6%.
- Sun Bird (`sunbird`, `sunbird1`): `leader` All Speeds +6%.
- Sunspot (`sunspot`): `leader` All Speeds +6%.
- Super Nova Nebula — Marvel Studios' What If...? (`nebula6`): `leader` Dodge +4.2% (when 1 Combat), Dodge +6% (when 2 Combats), Dodge +7.8% (when 3 Combats).
- Sword Master (`swordmaster`): `leader` All Basic Defenses +35% — para Side: Superhéroe.
- Sylvie (`sylvie`): `leader` Mind Resist +50%.
- Taskmaster (`taskmaster`, `taskmaster1`, `taskmaster2`): `leader` Dodge +6%; `leader2` All Basic Attacks +35%, All Basic Defenses +35%, All Speeds +10% — para Character: Taskmaster.
- Thane — Phoenix Force (`thane1`): `leader` Remove All Debuffs (12 s), All Basic Attacks +25% (12 s) — When Debuffed, recarga 20 s.
- The Thing (`thing`, `thing4`, `thing3`): `leader` All Basic Defenses +50%.
- The Thing (`thing2`, `thing1`): `leader` All Basic Defenses +50%; `uniform` HP +15%.
- Thor (`thor`, `thor10`, `thor7`, `thor8`, `thor11`, `thor5`, `thor4`, `thor9`, `thor3`, `thor6`, `thor2`): `leader` Lightning Resist +50%.
- Thor (Jane Foster) (`janefoster`, `janefoster1`): `leader` Lightning Resist +50%, Critical Damage +6%.
- Ulysses Klaue (`ulyssesklaue`): `leader` Critical Rate +13%.
- Valkyrie (`valkyrie`, `valkyrie3`, `valkyrie1`, `valkyrie2`): `leader` Dodge +11%.
- Venom (`venom`, `venom4`, `venom1`, `venom6`, `venom5`): `leader` Debuff Duration −24%.
- Venom — Anti-Venom (`venom2`): `leader` Debuff Duration −24%; `uniform` Heal +15% — 30% rate when hit, recarga 20 s.
- Venom — War of the Realms (`venom3`): `leader` Debuff Duration −24%; `uniform` Heal +20% — 30% rate when hit, recarga 20 s.
- Vision (`vision`, `vision1`, `vision2`): `leader` Super Armor, All Basic Defenses +30% (10 s) — when tagging, recarga 30 s.
- Volstagg (`volstagg`): `leader` All Basic Defenses +24%.
- Vulture (`vulture`, `vulture1`): `leader` Dodge +6%, Critical Rate +9%.
- War Tiger (`wartiger`, `wartiger1`): `leader` Skill Cooldown −24%.
- Warpath (`warpath`): `leader` All Speeds +6%.
- Warwolf (`warwolf`): `leader` Critical Rate +18% (5 s), Critical Damage +18% (5 s) — When enemies are below 30% HP,, recarga 1 s.
- Wasp (Nadia Van Dyne) (`nadiavandyne`): `leader` Dodge +11%; `passive` All Basic Attacks +15% (3 s) — When attacking an enemy with MINIATURIZE effect applied, recarga 1 s.
- Weapon Hex (`weaponhex`, `weaponhex1`): `leader` Dodge +6%, Debuff Duration −24%.
- Wenwu (`wenwu`): `passive` HP +25% — para Side: Supervillano.
- Whiplash (`whiplash`): `leader` Skill Cooldown −24%.
- Winter Soldier — Marvel Studios' Thunderbolts* (`wintersoldier6`): `leader` Physical Attack +45%.
- Wolverine (`wolverine`, `wolverine1`, `wolverine2`, `wolverine5`, `wolverine4`, `wolverine7`, `wolverine6`, `wolverine3`): `leader` Debuff Duration −30%.
- Wong (`wong`, `wong1`): `leader` Physical Immunity Chance +100% (12 s) — 25% rate when hit, recarga 60 s.
- Wong (`wong2`, `wong3`): `leader` All Damage Immunity +100% (12 s) — para Ability: Magia, 25% rate when hit, recarga 60 s.
- X-23 (`x-23`, `x-232`, `x-233`, `x-231`): `leader` Debuff Duration −24%.
- Yelena Belova (`yelenabelova`, `yelenabelova1`, `yelenabelova2`, `yelenabelova3`): `leader` All Speeds +6%.
- Yondu (`yondu`, `yondu1`, `yondu2`, `yondu3`): `leader` Critical Rate +7.8%.

## 13. Contenido propio contra thanosvibs

Lo que fuentes/propio/ carga de las fuentes del juego (las notas de los foros oficiales) sobre lo de thanosvibs: la app usa lo propio (de una versión que thanosvibs ya tiene, la fecha propia y el nombre de thanosvibs). Cuando thanosvibs publica lo mismo, se compara: lo que coincide queda confirmado y lo que difiere se lista acá. Lo que difiere y Ezequiel ya decidió va aparte: donde decidió que mande thanosvibs, el dato se sacó de fuentes/propio/; donde decidió que mande lo propio, la diferencia está declarada en fuentes/propio/ («esperado»: el motivo y lo que publicaba thanosvibs al decidirlo) y va en «Distinto y decidido» mientras thanosvibs publique eso mismo; si publica otra cosa, vuelve a «Distinto de thanosvibs, sin decidir».

### Distinto de thanosvibs, sin decidir (52)

- personaje blackbolt5: new: propio 'True', thanosvibs 'False'; striker_skill: propio 5, thanosvibs 3
- personaje karnak2: new: propio 'True', thanosvibs 'False'; striker_skill: propio 0, thanosvibs 3
- personaje doctordoom3: new: propio 'True', thanosvibs 'False'; striker_skill: propio 4, thanosvibs 3
- personaje thor11: new: propio 'True', thanosvibs 'False'; striker_skill: propio 4, thanosvibs 5
- personaje mbaku2: new: propio 'True', thanosvibs 'False'; striker_skill: propio 4, thanosvibs 3
- personaje shangchi3: new: propio 'True', thanosvibs 'False'; striker_skill: propio 4, thanosvibs 5
- versión 12.5 (la app usa la fecha propia y el nombre de thanosvibs): date: propio 'December 21, 2026', thanosvibs 'December 22, 2026'; name: propio 'Avengers: Doomsday', thanosvibs "Marvel Studios' Avengers: Doomsday (Part 1)"
- Active 1 de blackbolt5: fx: propio [(109, 'Energy Damage: 80% of Energy Attack <br>Additional 1692 Energy Damage.', None), (200, 'Stun', 3)], thanosvibs [(109, 'Energy Damage : 80% of Energy Attack <br>Additional 1692 Energy Damage.', None), (200, 'Stun', 3)]
- Active 2 de blackbolt5: fx: propio [(109, 'Energy Damage: 110% of Energy Attack <br>Additional 564 Energy Damage.', None), (204, 'Snare', 3), (284, 'Increases basic damage by 33% for 1 attack(s).', 5)], thanosvibs [(109, 'Energy Damage : 110% of Energy Attack <br>Additional 564 Energy Damage.', None), (204, 'Snare', 3), (284, 'Increases basic damage by 33% for 1 attack(s).', 5)]
- Active 3 de blackbolt5: fx: propio [(108, 'Shock: Deals additional 30% Lightning Damage every 1 sec.', 4), (109, 'Energy Damage: 75% of Energy Attack <br>Additional 170 Energy Damage.', None), (258, '100% chance to grant All Damage Immunity', 5), (309, 'Accumulates 10% of pure damage when attacking (Max 100%)', 10), (310, '1% Increase of All Basic Attacks each 1% of pure damage accumulated', 10)], thanosvibs [(108, 'Shock: Deals additional 30% Lightning Damage every 1 sec.', 4), (109, 'Energy Damage : 75% of Energy Attack <br>Additional 170 Energy Damage.', None), (258, '100% chance to grant All Damage Immunity', 5), (309, 'Accumulates 10% of pure damage when attacking (Max 100%)', 10), (310, '1% Increase of All Basic Attacks each 1% of pure damage accumulated', 10)]
- Active 4 de blackbolt5: fx: propio [(109, 'Energy Damage: 60% of Energy Attack <br>Additional 282 Energy Damage.', None), (200, 'Stun', 3), (204, 'Snare', 3), (252, 'Increases all Basic Attacks and Defense by 40%, all speed by 1%, and Critical Rate by 40%, removes Incapacitation', 9), (31060, 'Decreases all Basic Defenses by 5%. (Stacks up to 60%, ignores immunity)', 7)], thanosvibs [(109, 'Energy Damage : 130% of Energy Attack <br>Additional 1692 Energy Damage.', None), (109, 'Energy Damage : 60% of Energy Attack <br>Additional 282 Energy Damage.', None), (109, 'Energy Damage : 90% of Energy Attack <br>Additional 339 Energy Damage.', None), (200, 'Stun', 3), (204, 'Snare', 3), (252, 'Increases all Basic Attacks and Defense by 40%, all speed by 1%, and Critical Rate by 40%, removes Incapacitation', 9), (31060, 'Decreases all Basic Defenses by 5%. (Stacks up to 60%, ignores immunity)', 7)]
- Active 5 de blackbolt5: fx: propio [(104, 'Burn: Deals additional 30% Flame Damage every 1 sec.', 3), (109, 'Energy Damage: 75% of Energy Attack <br>Additional 242 Energy Damage.', None), (18, 'Recovers 30% of HP.', 1), (202, 'Invincible', 5), (30264, 'Paralysis (Ignores immunity)', 3), (330, 'Fracture', 3)], thanosvibs [(104, 'Burn: Deals additional 30% Flame Damage every 1 sec.', 3), (109, 'Energy Damage : 56% of Energy Attack <br>Additional 564 Energy Damage.', None), (109, 'Energy Damage : 75% of Energy Attack <br>Additional 242 Energy Damage.', None), (18, 'Recovers 30% of HP.', 1), (202, 'Invincible', 5), (30264, 'Paralysis (Ignores immunity)', 3), (330, 'Fracture', 3)]
- Passive de doctordoom3: cooldown: propio 300, thanosvibs 0; fx: propio [(339, 'After Doombot is destroyed, an avatar appears with 100% of Max HP.', None), (40, 'Decreases Chain Hit damage by 50% when attacked.', None), (433, "Excluding bosses, ignores enemy's basic damage decrease by 30%.", None)], thanosvibs [(325, 'Acquires the following effect for $TIME sec.', None), (339, 'After Doombot is destroyed, an avatar appears with 100% of Max HP.', None), (40, 'Decreases Chain Hit damage by 50% when attacked.', None), (433, "Excluding bosses, ignores enemy's basic damage decrease by 30%.", None)]
- Active 1 de doctordoom3: fx: propio [(104, 'Burn: Deals additional 50% Flame Damage every 1 sec.', 3), (109, 'Energy Damage: 70% of Energy Attack <br>Additional 907 Energy Damage.', None), (200, 'Stun', 3), (209, 'Silence', 3), (330, 'Fracture', 7), (331, 'Incapacitation (Removes Active Buffs from target)', 3)], thanosvibs [(104, 'Burn: Deals additional 50% Flame Damage every 1 sec.', 3), (109, 'Energy Damage : 55% of Energy Attack <br>Additional 182 Energy Damage.', None), (109, 'Energy Damage : 70% of Energy Attack <br>Additional 605 Energy Damage.', None), (109, 'Energy Damage : 70% of Energy Attack <br>Additional 907 Energy Damage.', None), (200, 'Stun', 3), (209, 'Silence', 3), (330, 'Fracture', 7), (331, 'Incapacitation (Removes Active Buffs from target)', 3)]
- Active 2 de doctordoom3: fx: propio [(109, 'Energy Damage: 110% of Energy Attack <br>Additional 363 Energy Damage.', None), (18, 'Recovers 35% of HP.', 1), (202, 'Invincible', 5), (206, 'Removes all Debuffs.', 4), (207, 'Removes Active Buffs from Target.', 2), (30264, 'Paralysis (Ignores immunity)', 4), (319, 'Targets enemies with the Ignore Targeting effect', None), (330, 'Fracture', 7), (531, 'Panic, increases basic damage received by 30%', 3)], thanosvibs [(109, 'Energy Damage : 100% of Energy Attack <br>Additional 182 Energy Damage.', None), (109, 'Energy Damage : 110% of Energy Attack <br>Additional 363 Energy Damage.', None), (18, 'Recovers 35% of HP.', 1), (202, 'Invincible', 5), (206, 'Removes all Debuffs.', 4), (207, 'Removes Active Buffs from Target.', 2), (30264, 'Paralysis (Ignores immunity)', 4), (330, 'Fracture', 7), (531, 'Panic, increases basic damage received by 30%', 3)]
- Active 3 de doctordoom3: fx: propio [(109, 'Energy Damage: 100% of Energy Attack <br>Additional 303 Energy Damage.', None), (200, 'Stun', 3), (215, 'Barrier 15 time(s)', 5), (309, 'Accumulates 10% of pure damage when attacking (Max 100%)', 10), (310, '1.2% Increase of All Basic Attacks each 1% of pure damage accumulated', 10), (31060, 'Decreases all Basic Defenses by 5%. (Stacks up to 65%, ignores immunity)', 5)], thanosvibs [(109, 'Energy Damage : 100% of Energy Attack <br>Additional 303 Energy Damage.', None), (109, 'Energy Damage : 80% of Energy Attack <br>Additional 363 Energy Damage.', None), (200, 'Stun', 3), (215, 'Barrier 15 time(s)', 5), (309, 'Accumulates 10% of pure damage when attacking (Max 100%)', 10), (310, '1.2% Increase of All Basic Attacks each 1% of pure damage accumulated', 10), (31060, 'Decreases all Basic Defenses by 5%. (Stacks up to 65%, ignores immunity)', 5)]
- Active 4 de doctordoom3: fx: propio [(109, 'Energy Damage: 95% of Energy Attack <br>Additional 303 Energy Damage.', None), (209, 'Silence', 3), (356, 'Increases all Basic Attacks by 50%.', 8)], thanosvibs [(109, 'Energy Damage : 70% of Energy Attack <br>Additional 182 Energy Damage.', None), (109, 'Energy Damage : 95% of Energy Attack <br>Additional 303 Energy Damage.', None), (209, 'Silence', 3), (356, 'Increases all Basic Attacks by 50%.', 8)]
- Active 5 de doctordoom3: fx: propio [(109, 'Energy Damage: 110% of Energy Attack <br>Additional 605 Energy Damage.', None), (18, 'Recovers 35% of HP.', 1), (201, 'Fear', 5), (252, 'Increases all Basic Attacks and Defense by 60%, all speed by 1%, and Critical Rate by 30%, removes Incapacitation', 7), (258, '100% chance to grant All Damage Immunity', 5), (30264, 'Paralysis (Ignores immunity)', 3), (31060, 'Decreases all Basic Defenses by 5%. (Stacks up to 65%, ignores immunity)', 5), (331, 'Incapacitation (Removes Active Buffs from target)', 3)], thanosvibs [(109, 'Energy Damage : 105% of Energy Attack <br>Additional 363 Energy Damage.', None), (109, 'Energy Damage : 110% of Energy Attack <br>Additional 605 Energy Damage.', None), (109, 'Energy Damage : 80% of Energy Attack <br>Additional 227 Energy Damage.', None), (18, 'Recovers 35% of HP.', 1), (201, 'Fear', 5), (252, 'Increases all Basic Attacks and Defense by 60%, all speed by 1%, and Critical Rate by 30%, removes Incapacitation', 7), (258, '100% chance to grant All Damage Immunity', 5), (30264, 'Paralysis (Ignores immunity)', 3), (31060, 'Decreases all Basic Defenses by 5%. (Stacks up to 65%, ignores immunity)', 5), (331, 'Incapacitation (Removes Active Buffs from target)', 3)]
- Striker Skill de dormammu (tiene una diferencia declarada en «esperado», pero thanosvibs publica otra cosa que la que se aceptó): fx: propio [(109, 'Energy Fire Damage: 1000% of Energy Attack <br>Additional 267 Energy Fire Damage.', None), (531, 'Panic, increases basic damage received by 50%', 3), (566, 'Increases basic damage dealt to enemies with 50% HP or lower by 50%.', 7), (601, 'Increases character size 30%, Basic Damage 50%, all Basic Defenses by 50%', 7)], thanosvibs [(109, 'Energy Fire Damage : 1000% of Energy Attack <br>Additional 36 Energy Fire Damage.', None), (531, 'Panic, increases basic damage received by 25%', 3), (566, 'Increases basic damage dealt to enemies with 50% HP or lower by 25%.', 7), (601, 'Increases character size 20%, Basic Damage 25%, all Basic Defenses 25%', 7)]
- Striker Skill de dormammu1 (tiene una diferencia declarada en «esperado», pero thanosvibs publica otra cosa que la que se aceptó): fx: propio [(109, 'Energy Fire Damage: 1000% of Energy Attack <br>Additional 267 Energy Fire Damage.', None), (531, 'Panic, increases basic damage received by 50%', 3), (566, 'Increases basic damage dealt to enemies with 50% HP or lower by 50%.', 7), (601, 'Increases character size 30%, Basic Damage 50%, all Basic Defenses by 50%', 7)], thanosvibs [(109, 'Energy Fire Damage : 1000% of Energy Attack <br>Additional 36 Energy Fire Damage.', None), (531, 'Panic, increases basic damage received by 25%', 3), (566, 'Increases basic damage dealt to enemies with 50% HP or lower by 25%.', 7), (601, 'Increases character size 20%, Basic Damage 25%, all Basic Defenses 25%', 7)]
- Active 2 de dormammu2 (tiene una diferencia declarada en «esperado», pero thanosvibs publica otra cosa que la que se aceptó): fx: propio [(109, 'Energy Fire Damage: 90% of Energy Attack <br>Additional 2014 Energy Fire Damage.', None), (109, 'Energy Fire Damage: 90% of Energy Attack <br>Additional 672 Energy Fire Damage.', None), (120, '70% chance to penetrate with Invincible, All Damage Immune, Shield, Barrier, Super Armor effect.', 5), (202, 'Invincible', 4), (259, 'Reflect 70% of all damage received (Up to 70% of Max Attack).', 5), (30264, 'Paralysis (Ignores immunity)', 3), (319, 'Targets enemies with the Ignore Targeting effect', None), (331, 'Incapacitation (Removes Active Buffs from target)', 3), (531, 'Panic, increases basic damage received by 30%', 3)], thanosvibs [(109, 'Energy Fire Damage : 90% of Energy Attack <br>Additional 2014 Energy Fire Damage.', None), (109, 'Energy Fire Damage : 90% of Energy Attack <br>Additional 672 Energy Fire Damage.', None), (120, '70% chance to penetrate with Invincible, All Damage Immune, Shield, Barrier, Super Armor effect.', 5), (202, 'Invincible', 4), (259, 'Reflect 70% of all damage received (Up to 70% of Max Attack).', 5), (30264, 'Paralysis (Ignores immunity)', 3), (331, 'Incapacitation (Removes Active Buffs from target)', 3), (531, 'Panic, increases basic damage received by 30%', 3)]
- Active 4 de dormammu2 (tiene una diferencia declarada en «esperado», pero thanosvibs publica otra cosa que la que se aceptó): fx: propio [(104, 'Burn: Deals additional 30% Flame Damage every 1 sec.', 3), (109, 'Energy Fire Damage: 85% of Energy Attack <br>Additional 135 Energy Fire Damage.', None), (109, 'Energy Fire Damage: 90% of Energy Attack <br>Additional 403 Energy Fire Damage.', None), (201, 'Fear', 3), (209, 'Silence', 3), (309, 'Accumulates 10% of pure damage when attacking (Max 100%)', 7), (310, '0.8% Increase of All Basic Attacks each 1% of pure damage accumulated', 7), (60, 'Decreases all Basic Defenses by 10%.', 3)], thanosvibs [(104, 'Burn: Deals additional 30% Flame Damage every 1 sec.', 3), (109, 'Energy Fire Damage : 85% of Energy Attack <br>Additional 135 Energy Fire Damage.', None), (109, 'Energy Fire Damage : 90% of Energy Attack <br>Additional 403 Energy Fire Damage.', None), (201, 'Fear', 3), (209, 'Silence', 3), (309, 'Accumulates 10% of pure damage when attacking (Max 100%)', 7), (310, '0.8% Increase of All Basic Attacks each 1% of pure damage accumulated', 7)]
- Striker Skill de dormammu2 (tiene una diferencia declarada en «esperado», pero thanosvibs publica otra cosa que la que se aceptó): fx: propio [(109, 'Energy Fire Damage: 1000% of Energy Attack <br>Additional 267 Energy Fire Damage.', None), (531, 'Panic, increases basic damage received by 50%', 3), (566, 'Increases basic damage dealt to enemies with 50% HP or lower by 50%.', 7), (601, 'Increases character size 30%, Basic Damage 50%, all Basic Defenses by 50%', 7)], thanosvibs [(109, 'Energy Fire Damage : 1000% of Energy Attack <br>Additional 36 Energy Fire Damage.', None), (531, 'Panic, increases basic damage received by 25%', 3), (566, 'Increases basic damage dealt to enemies with 50% HP or lower by 25%.', 7), (601, 'Increases character size 20%, Basic Damage 25%, all Basic Defenses 25%', 7)]
- Striker Skill de karnak: fx: propio [(576, 'Increases damage dealt to targets with 577 effect by 120%', 7), (577, 'Mark', 3), (578, 'Acquires the following effect for $TIME sec.', 7)], thanosvibs [(576, 'Increases Skill damage dealt to targets with 577 effect by 70%', 7), (578, 'Acquires the following effect for $TIME sec.', 7)]
- Striker Skill de karnak1: fx: propio [(576, 'Increases damage dealt to targets with 577 effect by 120%', 7), (577, 'Mark', 3), (578, 'Acquires the following effect for $TIME sec.', 7)], thanosvibs [(576, 'Increases Skill damage dealt to targets with 577 effect by 70%', 7), (578, 'Acquires the following effect for $TIME sec.', 7)]
- Active 1 de karnak2: fx: propio [(100, 'Physical Damage: 90% of Physical Attack.<br>Additional 162 Physical Damage.', None), (107, 'Bleed: Deals additional 30% Damage every 1 sec. (Removes Elasticity)', 3), (209, 'Silence', 3)], thanosvibs [(100, 'Physical Damage : 90% of Physical Attack.<br>Additional 162 Physical Damage.', None), (107, 'Bleed: Deals additional 30% Damage every 1 sec. (Removes Elasticity)', 3), (209, 'Silence', 3)]
- Active 2 de karnak2: fx: propio [(100, 'Physical Damage: 80% of Physical Attack.<br>Additional 124 Physical Damage.', None), (200, 'Stun', 3)], thanosvibs [(100, 'Physical Damage : 80% of Physical Attack.<br>Additional 124 Physical Damage.', None), (200, 'Stun', 3)]
- Active 3 de karnak2: fx: propio [(100, 'Physical Damage: 70% of Physical Attack.<br>Additional 116 Physical Damage.', None), (200, 'Stun', 3), (206, 'Removes all Debuffs.', 4), (252, 'Increases all Basic Attacks and Defense by 50%, all speed by 1%, and Critical Rate by 25%, removes Incapacitation', 6), (318, "Has a 100% chance to remove the enemy's special effects zone(Removable Effects: 0) (Excludes Tier-4 Striker Skill)", 3), (8, 'Dodge Rate increases by 20%.', 5)], thanosvibs [(100, 'Physical Damage : 70% of Physical Attack.<br>Additional 116 Physical Damage.', None), (200, 'Stun', 3), (206, 'Removes all Debuffs.', 4), (252, 'Increases all Basic Attacks and Defense by 50%, all speed by 1%, and Critical Rate by 25%, removes Incapacitation', 6), (318, "Has a 100% chance to remove the enemy's special effects zone(Removable Effects: 0) (Excludes Tier-4 Striker Skill)", 3), (8, 'Dodge Rate increases by 20%.', 5)]
- Active 4 de karnak2: fx: propio [(100, 'Physical Damage: 100% of Physical Attack.<br>Additional 231 Physical Damage.', None), (200, 'Stun', 3), (258, '100% chance to grant All Damage Immunity', 5), (309, 'Accumulates 10% of pure damage when attacking (Max 100%)', 6), (310, '1% Increase of All Basic Attacks each 1% of pure damage accumulated', 6), (318, "Has a 100% chance to remove the enemy's special effects zone(Removable Effects: 0) (Excludes Tier-4 Striker Skill)", 3)], thanosvibs [(100, 'Physical Damage : 100% of Physical Attack.<br>Additional 231 Physical Damage.', None), (100, 'Physical Damage : 105% of Physical Attack.<br>Additional 124 Physical Damage.', None), (200, 'Stun', 3), (258, '100% chance to grant All Damage Immunity', 5), (309, 'Accumulates 10% of pure damage when attacking (Max 100%)', 6), (310, '1% Increase of All Basic Attacks each 1% of pure damage accumulated', 6), (318, "Has a 100% chance to remove the enemy's special effects zone(Removable Effects: 0) (Excludes Tier-4 Striker Skill)", 3)]
- Active 5 de karnak2: fx: propio [(100, 'Physical Damage: 95% of Physical Attack.<br>Additional 179 Physical Damage.', None), (103, '20% Ignore Defense', 10), (200, 'Stun', 3), (202, 'Invincible', 5), (209, 'Silence', 3), (284, 'Increases basic damage by 100% for 1 attack(s).', 7), (318, "Has a 100% chance to remove the enemy's special effects zone(Removable Effects: 0) (Excludes Tier-4 Striker Skill)", 3)], thanosvibs [(100, 'Physical Damage : 100% of Physical Attack.<br>Additional 124 Physical Damage.', None), (100, 'Physical Damage : 95% of Physical Attack.<br>Additional 179 Physical Damage.', None), (103, '20% Ignore Defense', 10), (200, 'Stun', 3), (202, 'Invincible', 5), (209, 'Silence', 3), (284, 'Increases basic damage by 100% for 1 attack(s).', 7), (318, "Has a 100% chance to remove the enemy's special effects zone(Removable Effects: 0) (Excludes Tier-4 Striker Skill)", 3)]
- Striker Skill de karnak2: fx: propio [(576, 'Increases damage dealt to targets with 577 effect by 120%', 7), (577, 'Mark', 3), (578, 'Acquires the following effect for $TIME sec.', 7)], thanosvibs [(576, 'Increases Skill damage dealt to targets with 577 effect by 70%', 7), (578, 'Acquires the following effect for $TIME sec.', 7)]
- Active 2 de lilandra (tiene una diferencia declarada en «esperado», pero thanosvibs publica otra cosa que la que se aceptó): fx: propio [(100, 'Physical Damage: 100% of Physical Attack.<br>Additional 202 Physical Damage.', None), (107, 'Bleed: Deals additional 25% Damage every 1 sec. Decreases Recovery Rate by 50%. (Removes Elasticity)', 3)], thanosvibs [(100, 'Physical Damage : 100% of Physical Attack.<br>Additional 202 Physical Damage.', None), (107, 'Bleed: Deals additional 25% Damage every 1 sec. (Removes Elasticity)', 3)]
- Active 4 de lilandra (tiene una diferencia declarada en «esperado», pero thanosvibs publica otra cosa que la que se aceptó): fx: propio [(100, 'Physical Damage: 55% of Physical Attack.<br>Additional 806 Physical Damage.', None), (100, 'Physical Damage: 70% of Physical Attack.<br>Additional 231 Physical Damage.', None), (107, 'Bleed: Deals additional 25% Damage every 1 sec. Decreases Recovery Rate by 50%. (Removes Elasticity)', 3), (200, 'Stun', 3), (309, 'Accumulates 10% of pure damage when attacking (Max 100%)', 8), (310, '1% Increase of All Basic Attacks each 1% of pure damage accumulated', 8)], thanosvibs [(100, 'Physical Damage : 55% of Physical Attack.<br>Additional 806 Physical Damage.', None), (100, 'Physical Damage : 70% of Physical Attack.<br>Additional 231 Physical Damage.', None), (107, 'Bleed: Deals additional 25% Damage every 1 sec. (Removes Elasticity)', 3), (200, 'Stun', 3), (309, 'Accumulates 10% of pure damage when attacking (Max 100%)', 8), (310, '1% Increase of All Basic Attacks each 1% of pure damage accumulated', 8)]
- Striker Skill de mbaku1: fx: propio [(542, 'Physical Attack increases by 40% every 1 sec (up to 120%)', 10)], thanosvibs [(542, 'Physical Attack increases by 15% every 1 sec (up to 45%)', 10)]
- Tier-2 Passive de mbaku2: fx: propio [(299, 'Increases basic damage dealt to $HEROSUBTYPE1 faction by 50%.', None), (300, 'Decreases basic damage received from $HEROSUBTYPE1 faction by 40%.', None), (337, '30% increase of MAX HP.', None)], thanosvibs [(11, '30% increase of HP.', None), (299, 'Increases basic damage dealt to $HEROSUBTYPE1 faction by 50%.', None), (300, 'Decreases basic damage received from $HEROSUBTYPE1 faction by 40%.', None)]
- Active 2 de mbaku2: fx: propio [(100, 'Physical Damage: 100% of Physical Attack.<br>Additional 537 Physical Damage.', None), (200, 'Stun', 3), (331, 'Incapacitation (Removes Active Buffs from target)', 3)], thanosvibs [(100, 'Physical Damage : 100% of Physical Attack.<br>Additional 537 Physical Damage.', None), (200, 'Stun', 3), (331, 'Incapacitation (Removes Active Buffs from target)', 3)]
- Active 3 de mbaku2: fx: propio [(100, 'Physical Damage: 60% of Physical Attack.<br>Additional 231 Physical Damage.', None), (200, 'Stun', 3), (215, 'Barrier 15 time(s)', 7), (330, 'Fracture', 3), (356, 'Increases all Basic Attacks by 50%.', 6), (531, 'Panic, increases basic damage received by 30%', 3)], thanosvibs [(100, 'Physical Damage : 60% of Physical Attack.<br>Additional 231 Physical Damage.', None), (100, 'Physical Damage : 95% of Physical Attack.<br>Additional 537 Physical Damage.', None), (200, 'Stun', 3), (215, 'Barrier 15 time(s)', 7), (330, 'Fracture', 3), (356, 'Increases all Basic Attacks by 50%.', 6), (531, 'Panic, increases basic damage received by 30%', 3)]
- Active 4 de mbaku2: fx: propio [(100, 'Physical Damage: 125% of Physical Attack.<br>Additional 1611 Physical Damage.', None), (200, 'Stun', 4), (258, '100% chance to grant All Damage Immunity', 5), (284, 'Increases basic damage by 100% for 1 attack(s).', 6), (30264, 'Paralysis (Ignores immunity)', 3), (31060, 'Decreases all Basic Defenses by 10%. (Stacks up to 50%, ignores immunity)', 5)], thanosvibs [(100, 'Physical Damage : 115% of Physical Attack.<br>Additional 162 Physical Damage.', None), (100, 'Physical Damage : 125% of Physical Attack.<br>Additional 1611 Physical Damage.', None), (100, 'Physical Damage : 80% of Physical Attack.<br>Additional 537 Physical Damage.', None), (200, 'Stun', 4), (258, '100% chance to grant All Damage Immunity', 5), (284, 'Increases basic damage by 100% for 1 attack(s).', 6), (30264, 'Paralysis (Ignores immunity)', 3), (31060, 'Decreases all Basic Defenses by 10%. (Stacks up to 50%, ignores immunity)', 5)]
- Active 5 de mbaku2: fx: propio [(100, 'Physical Damage: 95% of Physical Attack.<br>Additional 1611 Physical Damage.', None), (18, 'Recovers 25% of HP.', 1), (200, 'Stun', 3), (202, 'Invincible', 5), (30264, 'Paralysis (Ignores immunity)', 3), (309, 'Accumulates 10% of pure damage when attacking (Max 100%)', 10), (310, '1% Increase of All Basic Attacks each 1% of pure damage accumulated', 10), (330, 'Fracture', 3), (331, 'Incapacitation (Removes Active Buffs from target)', 3)], thanosvibs [(100, 'Physical Damage : 110% of Physical Attack.<br>Additional 1611 Physical Damage.', None), (100, 'Physical Damage : 95% of Physical Attack.<br>Additional 1611 Physical Damage.', None), (18, 'Recovers 25% of HP.', 1), (200, 'Stun', 3), (202, 'Invincible', 5), (30264, 'Paralysis (Ignores immunity)', 3), (309, 'Accumulates 10% of pure damage when attacking (Max 100%)', 10), (310, '1% Increase of All Basic Attacks each 1% of pure damage accumulated', 10), (330, 'Fracture', 3), (331, 'Incapacitation (Removes Active Buffs from target)', 3)]
- Striker Skill de mbaku2: fx: propio [(542, 'Physical Attack increases by 40% every 1 sec (up to 120%)', 10)], thanosvibs [(542, 'Physical Attack increases by 15% every 1 sec (up to 45%)', 10)]
- Passive de shangchi3: fx: propio [(254, 'Resets Cooldown for skill, Ten Rings Dance.', None)], thanosvibs [(254, 'Resets Cooldown for skill, 100899200.', None)]
- Active 1 de shangchi3: fx: propio [(100, 'Physical Damage: 70% of Physical Attack.<br>Additional 323 Physical Damage.', None), (200, 'Stun', 3)], thanosvibs [(100, 'Physical Damage : 70% of Physical Attack.<br>Additional 323 Physical Damage.', None), (200, 'Stun', 3)]
- Active 2 de shangchi3: fx: propio [(100, 'Physical Damage: 60% of Physical Attack.<br>Additional 269 Physical Damage.', None), (200, 'Stun', 3), (331, 'Incapacitation (Removes Active Buffs from target)', 3)], thanosvibs [(100, 'Physical Damage : 60% of Physical Attack.<br>Additional 147 Physical Damage.', None), (100, 'Physical Damage : 60% of Physical Attack.<br>Additional 269 Physical Damage.', None), (200, 'Stun', 3), (331, 'Incapacitation (Removes Active Buffs from target)', 3)]
- Active 3 de shangchi3: fx: propio [(100, 'Physical Damage: 60% of Physical Attack.<br>Additional 537 Physical Damage.', None), (18, 'Recovers 20% of HP.', 1), (252, 'Increases all Basic Attacks and Defense by 50%, all speed by 1%, and Critical Rate by 35%, removes Incapacitation', 6), (258, '100% chance to grant All Damage Immunity', 5), (30264, 'Paralysis (Ignores immunity)', 3), (31060, 'Decreases all Basic Defenses by 10%. (Stacks up to 50%, ignores immunity)', 5), (331, 'Incapacitation (Removes Active Buffs from target)', 3)], thanosvibs [(100, 'Physical Damage : 60% of Physical Attack.<br>Additional 179 Physical Damage.', None), (100, 'Physical Damage : 60% of Physical Attack.<br>Additional 537 Physical Damage.', None), (100, 'Physical Damage : 80% of Physical Attack.<br>Additional 71 Physical Damage.', None), (18, 'Recovers 20% of HP.', 1), (252, 'Increases all Basic Attacks and Defense by 50%, all speed by 1%, and Critical Rate by 35%, removes Incapacitation', 6), (258, '100% chance to grant All Damage Immunity', 5), (30264, 'Paralysis (Ignores immunity)', 3), (31060, 'Decreases all Basic Defenses by 10%. (Stacks up to 50%, ignores immunity)', 5), (331, 'Incapacitation (Removes Active Buffs from target)', 3)]
- Active 4 de shangchi3: fx: propio [(100, 'Physical Damage: 80% of Physical Attack.<br>Additional 60 Physical Damage.', None), (112, "Ignores target's Dodge Rate by 100%.", 6), (31060, 'Decreases all Basic Defenses by 10%. (Stacks up to 50%, ignores immunity)', 5)], thanosvibs [(100, 'Physical Damage : 80% of Physical Attack.<br>Additional 60 Physical Damage.', None), (112, "Ignores target's Dodge Rate by 100%.", 6), (31060, 'Decreases all Basic Defenses by 10%. (Stacks up to 50%, ignores immunity)', 5)]
- Active 5 de shangchi3: fx: propio [(100, 'Physical Damage: 140% of Physical Attack.<br>Additional 62 Physical Damage.', None), (18, 'Recovers 20% of HP.', 2), (202, 'Invincible', 5), (206, 'Removes all Debuffs.', 5), (207, 'Removes Active Buffs from Target.', 3), (263, 'Increases all Basic Attacks by 50%, all Basic Defenses by 50%, and all Speeds by 1%.', 8), (30264, 'Paralysis (Ignores immunity)', 3), (317, "Reflects 80% of damage received, regardless of the attacker's evasion. (80% of Max Attack)", 8), (319, 'Targets enemies with the Ignore Targeting effect', None), (331, 'Incapacitation (Removes Active Buffs from target)', 3)], thanosvibs [(100, 'Physical Damage : 140% of Physical Attack.<br>Additional 179 Physical Damage.', None), (100, 'Physical Damage : 140% of Physical Attack.<br>Additional 62 Physical Damage.', None), (18, 'Recovers 20% of HP.', 2), (202, 'Invincible', 5), (206, 'Removes all Debuffs.', 5), (207, 'Removes Active Buffs from Target.', 3), (263, 'Increases all Basic Attacks by 50%, all Basic Defenses by 50%, and all Speeds by 1%.', 8), (30264, 'Paralysis (Ignores immunity)', 3), (317, "Reflects 80% of damage received, regardless of the attacker's evasion. (80% of Max Attack)", 8), (331, 'Incapacitation (Removes Active Buffs from target)', 3)]
- Active 1 de thor11: fx: propio [(109, 'Energy Lightning Damage: 65% of Energy Attack <br>Additional 423 Energy Lightning Damage.', None), (200, 'Stun', 3)], thanosvibs [(109, 'Energy Lightning Damage : 65% of Energy Attack <br>Additional 423 Energy Lightning Damage.', None), (200, 'Stun', 3)]
- Active 2 de thor11: fx: propio [(108, 'Shock: Deals additional 30% Lightning Damage every 1 sec.', 5), (109, 'Energy Lightning Damage: 90% of Energy Attack <br>Additional 339 Energy Lightning Damage.', None), (30264, 'Paralysis (Ignores immunity)', 3)], thanosvibs [(108, 'Shock: Deals additional 30% Lightning Damage every 1 sec.', 5), (109, 'Energy Lightning Damage : 90% of Energy Attack <br>Additional 339 Energy Lightning Damage.', None), (30264, 'Paralysis (Ignores immunity)', 3)]
- Active 3 de thor11: fx: propio [(108, 'Shock: Deals additional 30% Lightning Damage every 1 sec.', 5), (109, 'Energy Lightning Damage: 60% of Energy Attack <br>Additional 94 Energy Lightning Damage.', None), (200, 'Stun', 3), (258, '100% chance to grant All Damage Immunity', 5), (30084, 'Decreases Lightning Resist by 5% (Stacks up to 50%, ignores immunity)', 5)], thanosvibs [(108, 'Shock: Deals additional 30% Lightning Damage every 1 sec.', 5), (109, 'Energy Lightning Damage : 110% of Energy Attack <br>Additional 564 Energy Lightning Damage.', None), (109, 'Energy Lightning Damage : 60% of Energy Attack <br>Additional 94 Energy Lightning Damage.', None), (109, 'Energy Lightning Damage : 75% of Energy Attack <br>Additional 212 Energy Lightning Damage.', None), (200, 'Stun', 3), (258, '100% chance to grant All Damage Immunity', 5), (30084, 'Decreases Lightning Resist by 5% (Stacks up to 50%, ignores immunity)', 5)]
- Active 4 de thor11: fx: propio [(107, 'Bleed: Deals additional 50% Damage every 1 sec. (Removes Elasticity)', 5), (108, 'Shock: Deals additional 50% Lightning Damage every 1 sec.', 5), (109, 'Energy Lightning Damage: 80% of Energy Attack <br>Additional 141 Energy Lightning Damage.', None), (18, 'Recovers 30% of HP.', 1), (252, 'Increases all Basic Attacks and Defense by 65%, all speed by 1%, and Critical Rate by 35%, removes Incapacitation', 7), (30264, 'Paralysis (Ignores immunity)', 1)], thanosvibs [(107, 'Bleed: Deals additional 50% Damage every 1 sec. (Removes Elasticity)', 5), (108, 'Shock: Deals additional 50% Lightning Damage every 1 sec.', 5), (109, 'Energy Lightning Damage : 70% of Energy Attack <br>Additional 50 Energy Lightning Damage.', None), (109, 'Energy Lightning Damage : 80% of Energy Attack <br>Additional 141 Energy Lightning Damage.', None), (18, 'Recovers 30% of HP.', 1), (252, 'Increases all Basic Attacks and Defense by 65%, all speed by 1%, and Critical Rate by 35%, removes Incapacitation', 7), (30264, 'Paralysis (Ignores immunity)', 1)]
- Active 5 de thor11: fx: propio [(108, 'Shock: Deals additional 60% Lightning Damage every 1 sec.', 5), (109, 'Energy Lightning Damage: 80% of Energy Attack <br>Additional 100 Energy Lightning Damage.', None), (202, 'Invincible', 5), (209, 'Silence', 3), (30084, 'Decreases Lightning Resist by 5% (Stacks up to 50%, ignores immunity)', 5), (309, 'Accumulates 10% of pure damage when attacking (Max 100%)', 10), (310, '0.8% Increase of All Basic Attacks each 1% of pure damage accumulated', 10)], thanosvibs [(108, 'Shock: Deals additional 60% Lightning Damage every 1 sec.', 5), (109, 'Energy Lightning Damage : 80% of Energy Attack <br>Additional 100 Energy Lightning Damage.', None), (109, 'Energy Lightning Damage : 85% of Energy Attack <br>Additional 53 Energy Lightning Damage.', None), (202, 'Invincible', 5), (209, 'Silence', 3), (30084, 'Decreases Lightning Resist by 5% (Stacks up to 50%, ignores immunity)', 5), (309, 'Accumulates 10% of pure damage when attacking (Max 100%)', 10), (310, '0.8% Increase of All Basic Attacks each 1% of pure damage accumulated', 10)]
- Active 2 de vulcan (tiene una diferencia declarada en «esperado», pero thanosvibs publica otra cosa que la que se aceptó): fx: propio [(109, 'Energy Damage: 55% of Energy Attack <br>Additional 135 Energy Damage.', None), (109, 'Energy Damage: 60% of Energy Attack <br>Additional 135 Energy Damage.', None), (109, 'Energy Damage: 70% of Energy Attack <br>Additional 288 Energy Damage.', None), (120, '80% chance to penetrate with Invincible, All Damage Immune, Shield, Barrier, Super Armor effect.', 6), (18, 'Recovers 20% of HP.', 1), (202, 'Invincible', 4), (206, 'Removes all Debuffs.', 3), (30264, 'Paralysis (Ignores immunity)', 3), (319, 'Targets enemies with the Ignore Targeting effect', None), (331, 'Incapacitation (Removes Active Buffs from target)', 3), (531, 'Panic, increases basic damage received by 30%', 3)], thanosvibs [(109, 'Energy Damage : 55% of Energy Attack <br>Additional 135 Energy Damage.', None), (109, 'Energy Damage : 60% of Energy Attack <br>Additional 135 Energy Damage.', None), (109, 'Energy Damage : 70% of Energy Attack <br>Additional 288 Energy Damage.', None), (120, '80% chance to penetrate with Invincible, All Damage Immune, Shield, Barrier, Super Armor effect.', 6), (18, 'Recovers 20% of HP.', 1), (202, 'Invincible', 4), (206, 'Removes all Debuffs.', 3), (30264, 'Paralysis (Ignores immunity)', 3), (331, 'Incapacitation (Removes Active Buffs from target)', 3), (531, 'Panic, increases basic damage received by 30%', 3)]

### Distinto y decidido (18)

- versión 12.3.5 (la app usa la fecha propia y el nombre de thanosvibs): date: propio 'October 27, 2026', thanosvibs 'October 28, 2026'. Manda lo propio: en la fecha de una versión manda la de la nota oficial del parche; thanosvibs la fecha unos días antes o después (Ezequiel, 11 de diciembre de 2026).
- versión 12.4 (la app usa la fecha propia y el nombre de thanosvibs): date: propio 'November 17, 2026', thanosvibs 'November 19, 2026'. Manda lo propio: en la fecha de una versión manda la de la nota oficial del parche; thanosvibs la fecha unos días antes o después (Ezequiel, 11 de diciembre de 2026).
- versión 12.4.5 (la app usa la fecha propia y el nombre de thanosvibs): date: propio 'December 8, 2026', thanosvibs 'December 3, 2026'. Manda lo propio: en la fecha de una versión manda la de la nota oficial del parche; thanosvibs la fecha unos días antes o después (Ezequiel, 11 de diciembre de 2026).
- Striker Skill de agathaharkness: fx: propio [(462, 'Increases all Basic Attacks by 100%.', 7), (488, 'Recovers HP equal to 10% of Damage dealt.<br>Up to 10% of Max HP at once', 7)], thanosvibs [(462, 'Increases all Basic Attacks by 50%.', 7), (488, 'Recovers HP equal to 5% of Damage dealt.<br>Up to 5% of Max HP at once', 7)]. Manda lo propio: El striker de Tier-4 va con los valores de Nv. 6 de la nota; thanosvibs publica los de Nv. 1 (Ezequiel, 11 de diciembre de 2026).
- Striker Skill de clea: fx: propio [(462, 'Increases all Basic Attacks by 70%.', 10), (565, 'Increases basic damage dealt to enemies with 50% HP or higher by 50%.', 10)], thanosvibs [(462, 'Increases all Basic Attacks by 45%.', 10), (565, 'Increases basic damage dealt to enemies with 50% HP or higher by 30%.', 10)]. Manda lo propio: El striker de Tier-4 va con los valores de Nv. 6 de la nota; thanosvibs publica los de Nv. 1 (Ezequiel, 11 de diciembre de 2026).
- Striker Skill de clea1: fx: propio [(462, 'Increases all Basic Attacks by 70%.', 10), (565, 'Increases basic damage dealt to enemies with 50% HP or higher by 50%.', 10)], thanosvibs [(462, 'Increases all Basic Attacks by 45%.', 10), (565, 'Increases basic damage dealt to enemies with 50% HP or higher by 30%.', 10)]. Manda lo propio: El striker de Tier-4 va con los valores de Nv. 6 de la nota; thanosvibs publica los de Nv. 1 (Ezequiel, 11 de diciembre de 2026).
- Striker Skill de deathbird: fx: propio [(569, 'Applies Critical Hit to all attacks and increases Critical Damage by 120%', 10)], thanosvibs [(569, 'Applies Critical Hit to all attacks and increases Critical Damage by 70%', 10)]. Manda lo propio: El striker de Tier-4 va con los valores de Nv. 6 de la nota; thanosvibs publica los de Nv. 1 (Ezequiel, 11 de diciembre de 2026).
- Tier-2 Passive de dormammu2: cooldown: propio 7, thanosvibs 0; fx: propio [(18, 'Recovers 20% of HP.', 1), (206, 'Removes all Debuffs.', 5), (433, "Excluding bosses, ignores enemy's basic damage decrease by 25%.", None)], thanosvibs [(3251, 'Acquires the following effect for $TIME sec.', None), (433, "Excluding bosses, ignores enemy's basic damage decrease by 25%.", None)]. Manda lo propio: thanosvibs publica el «Give Power» con $TIME, sin su duración ni su recarga; la ficha da lo que otorga, por cuánto y su recarga (Ezequiel, 11 de diciembre de 2026).
- Passive de dormammu2: cooldown: propio 300, thanosvibs 0; fx: propio [(208, 'Super Armor, increases all Basic Defenses by 40%.', None), (253, 'Revive with 100% of Max HP', None)], thanosvibs [(208, 'Super Armor, increases all Basic Defenses by 40%.', None), (253, 'Revive with 100% of Max HP', None), (325, 'Acquires the following effect for $TIME sec.', None)]. Manda lo propio: thanosvibs publica el «Give Power» con $TIME, sin su duración ni su recarga; la ficha da lo que otorga, por cuánto y su recarga (Ezequiel, 11 de diciembre de 2026).
- Striker Skill de lilandra: fx: propio [(528, 'Increases Basic Damage by 100%, decreases by 10% every 1 Sec', 10)], thanosvibs [(528, 'Increases Basic Damage by 50%, decreases by 5% every 1 Sec', 10)]. Manda lo propio: El striker de Tier-4 va con los valores de Nv. 6 de la nota; thanosvibs publica los de Nv. 1 (Ezequiel, 11 de diciembre de 2026).
- Striker Skill de morganlefay: fx: propio [(462, 'Increases all Basic Attacks by 40%.', 10), (487, 'Increases all Basic Attacks by 20% (Max 60%)', 10), (509, 'Acquires the following effect for 10 sec.', None)], thanosvibs [(462, 'Increases all Basic Attacks by 15%.', 10), (509, 'Acquires the following effect for 10 sec.', None)]. Manda lo propio: El striker de Tier-4 va con los valores de Nv. 6 de la nota; thanosvibs publica los de Nv. 1 (Ezequiel, 11 de diciembre de 2026).
- Striker Skill de morganlefay1: fx: propio [(462, 'Increases all Basic Attacks by 40%.', 10), (487, 'Increases all Basic Attacks by 20% (Max 60%)', 10), (509, 'Acquires the following effect for 10 sec.', None)], thanosvibs [(462, 'Increases all Basic Attacks by 15%.', 10), (509, 'Acquires the following effect for 10 sec.', None)]. Manda lo propio: El striker de Tier-4 va con los valores de Nv. 6 de la nota; thanosvibs publica los de Nv. 1 (Ezequiel, 11 de diciembre de 2026).
- Uniform Passive de morganlefay2: cooldown: propio 18, thanosvibs 0; fx: propio [(206, 'Removes all Debuffs.', 10), (377, 'Increases basic damage dealt to boss types by 50%.', None), (9, 'Increases all Basic Attacks by 40%', None)], thanosvibs [(3251, 'Acquires the following effect for $TIME sec.', None), (377, 'Increases basic damage dealt to boss types by 50%.', None), (9, 'Increases all Basic Attacks by 40%', None)]. Manda lo propio: thanosvibs publica el «Give Power» con $TIME, sin su duración ni su recarga; la ficha da lo que otorga, por cuánto y su recarga (Ezequiel, 11 de diciembre de 2026).
- Striker Skill de morganlefay2: fx: propio [(462, 'Increases all Basic Attacks by 40%.', 10), (487, 'Increases all Basic Attacks by 20% (Max 60%)', 10), (509, 'Acquires the following effect for 10 sec.', None)], thanosvibs [(462, 'Increases all Basic Attacks by 15%.', 10), (509, 'Acquires the following effect for 10 sec.', None)]. Manda lo propio: El striker de Tier-4 va con los valores de Nv. 6 de la nota; thanosvibs publica los de Nv. 1 (Ezequiel, 11 de diciembre de 2026).
- Leader Skill de vulcan: cooldown: propio 20, thanosvibs 0; fx: propio [(206, 'Removes all Debuffs.', 12), (263, 'Increases all Basic Attacks by 30%, all Basic Defenses by 20%, and all Speeds by 1%.', None)], thanosvibs [(263, 'Increases all Basic Attacks by 30%, all Basic Defenses by 20%, and all Speeds by 1%.', None), (3253, 'Acquires the following effect for $TIME sec.', None)]. Manda lo propio: thanosvibs publica el «Give Power» con $TIME, sin su duración ni su recarga; la ficha da lo que otorga, por cuánto y su recarga (Ezequiel, 11 de diciembre de 2026).
- Striker Skill de vulcan: fx: propio [(462, 'Increases all Basic Attacks by 80%.', 7), (515, '50% increase of MAX HP.', 7)], thanosvibs [(462, 'Increases all Basic Attacks by 30%.', 7), (515, '25% increase of MAX HP.', 7)]. Manda lo propio: El striker de Tier-4 va con los valores de Nv. 6 de la nota; thanosvibs publica los de Nv. 1 (Ezequiel, 11 de diciembre de 2026).
- Striker Skill de wiccan: fx: propio [(462, 'Increases all Basic Attacks by 80%.', 7), (566, 'Increases basic damage dealt to enemies with 60% HP or lower by 50%.', 7)], thanosvibs [(462, 'Increases all Basic Attacks by 30%.', 7), (566, 'Increases basic damage dealt to enemies with 35% HP or lower by 25%.', 7)]. Manda lo propio: El striker de Tier-4 va con los valores de Nv. 6 de la nota; thanosvibs publica los de Nv. 1 (Ezequiel, 11 de diciembre de 2026).
- Striker Skill de wiccan1: fx: propio [(462, 'Increases all Basic Attacks by 80%.', 7), (566, 'Increases basic damage dealt to enemies with 60% HP or lower by 50%.', 7)], thanosvibs [(462, 'Increases all Basic Attacks by 30%.', 7), (566, 'Increases basic damage dealt to enemies with 35% HP or lower by 25%.', 7)]. Manda lo propio: El striker de Tier-4 va con los valores de Nv. 6 de la nota; thanosvibs publica los de Nv. 1 (Ezequiel, 11 de diciembre de 2026).

### Sin thanosvibs todavía (9)

- cambio en destroyer: instinct 'Order' → 'Destruction'
- cambio en destroyer1: instinct 'Order' → 'Destruction'
- cambio en destroyer2: instinct 'Order' → 'Destruction'
- C.T.P. Ascent (thanosvibs no lo publica)
- cromo WAR OF KINGS (2009) #1 (thanosvibs no lo publica)
- cromo WAR OF KINGS (2009) #3 (thanosvibs no lo publica)
- cromo WAR OF KINGS (2009) #4 (thanosvibs no lo publica)
- cromo WAR OF KINGS (2009) #5 (thanosvibs no lo publica)
- cromo WAR OF KINGS (2009) #6 (thanosvibs no lo publica)

### Confirmado por thanosvibs (34)

- cambio en mbaku1: thanosvibs ya publica {'tier-4': 'True'}
- versión 12.3
- Leader Skill de agathaharkness
- Tier-2 Passive de agathaharkness
- Passive de agathaharkness
- Uniform Passive de blackbolt5
- Uniform Passive de clea1
- Tier-2 Passive de clea1
- Passive de clea1
- Leader Skill de deathbird
- Tier-2 Passive de deathbird
- Passive de deathbird
- Uniform Passive de doctordoom3
- Tier-2 Passive de doctordoom3
- Leader Skill de dormammu2
- Uniform Passive de dormammu2
- Uniform Passive de karnak2
- Tier-2 Passive de karnak2
- Passive de karnak2
- Leader Skill de lilandra
- Tier-2 Passive de lilandra
- Passive de lilandra
- Uniform Passive de mbaku2
- Passive de mbaku2
- Tier-2 Passive de morganlefay2
- Passive de morganlefay2
- Uniform Passive de shangchi3
- Active Ult de shangchi3
- Uniform Passive de thor11
- Tier-2 Passive de vulcan
- Passive de vulcan
- Uniform Passive de wiccan1
- Tier-2 Passive de wiccan1
- Passive de wiccan1

### Lo que las fuentes no dicen (140)

- personaje blackbolt5: portrait
- personaje blackbolt5: uniform_id
- personaje blackbolt5: stats
- personaje blackbolt5: original
- personaje blackbolt5: striker_skill
- personaje blackbolt5: world_boss_ability
- personaje blackbolt5: native
- personaje karnak2: portrait
- personaje karnak2: uniform_id
- personaje karnak2: stats
- personaje karnak2: original
- personaje karnak2: striker_skill
- personaje karnak2: world_boss_ability
- personaje karnak2: native
- personaje doctordoom3: portrait
- personaje doctordoom3: uniform_id
- personaje doctordoom3: stats
- personaje doctordoom3: original
- personaje doctordoom3: striker_skill
- personaje doctordoom3: world_boss_ability
- personaje doctordoom3: native
- personaje thor11: portrait
- personaje thor11: uniform_id
- personaje thor11: stats
- personaje thor11: original
- personaje thor11: striker_skill
- personaje thor11: world_boss_ability
- personaje thor11: native
- personaje thor11: tuc
- personaje mbaku2: portrait
- personaje mbaku2: uniform_id
- personaje mbaku2: stats
- personaje mbaku2: original
- personaje mbaku2: striker_skill
- personaje mbaku2: world_boss_ability
- personaje mbaku2: native
- personaje shangchi3: portrait
- personaje shangchi3: uniform_id
- personaje shangchi3: stats
- personaje shangchi3: original
- personaje shangchi3: striker_skill
- personaje shangchi3: world_boss_ability
- personaje shangchi3: native
- versión 12.3: version
- versión 12.3.5: subtitle
- versión 12.4: version
- versión 12.4.5: version
- versión 12.4.5: subtitle
- versión 12.5: version
- versión 12.5: subtitle
- skills de agathaharkness: Las activas y la definitiva (Tier-3) son las de thanosvibs (Ezequiel, 11 de diciembre de 2026): lista más etapas de daño que la ficha (los golpes de cada skill) y trae la recarga de la definitiva y las cargas de definitiva y de striker, que la ficha no dice; lo demás coincidía con la ficha. El striker va con un golpe (la ficha no dice cuántos).
- skills de agathaharkness: Striker de Tier-4: la ficha dice además «Can be activated again after 0.3 sec (7 Sec.)» (la recuperación por daño vuelve a activarse a los 0,3 s); el patrón de la API para el robo de PG no lo tiene y no va.
- skills de agathaharkness: Rune Magic: el juego, desde esta actualización, dice «ignores enemy's basic damage decrease» (la nota cambia ese texto en todas las skills); la API lo dice igual desde el 27 de octubre de 2026.
- skills de blackbolt5: Definitiva (Fallen King's Scream), pasiva (Cosmic Awareness), Tier-2 (Silent King), liderazgo (Kingly Might) y striker (Celestial Sound): los de Black Bolt — Fallen Soul (blackbolt4) en thanosvibs, que la ficha repite cifra por cifra (definitiva: parálisis que ignora inmunidad 5 s; 80% de perforar superarmadura, barrera, escudo, inmunidad a todo el daño e invencibilidad, invencible y +33% de daño básico en 1 ataque, todo por 7 s; 150% del ataque de energía y 75 adicionales. Pasiva: al estar mermado, le saca las mermas por 12 s y apunta a quien ignora el objetivo por 5 s, recarga 20 s. Tier-2: +30% de daño por golpes encadenados, +50% de daño de skill y +45% de daño adicional. Liderazgo: los aliados Inhumanos, +65% a todos los ataques básicos). La ficha nombra la definitiva «Fallen King's Scream» con la skill original «Fury of the Midnight King».
- skills de blackbolt5: La ficha no dice si el ignorar objetivo que el parche le agrega a la definitiva de Tier-3 de Black Bolt (foro-1898569, «Other Improvements») vale también para esta: la app no tiene dónde mostrarlo (es un atributo de la skill que la API no publica; se marca a mano).
- skills de blackbolt5: Active 2: la ficha dice «Move using the V-Pad while using a Skill.» (se mueve con el pad mientras la usa); la API no tiene una etiqueta para eso y no va.
- skills de blackbolt5: La ficha no dice la carga de definitiva ni de striker, ni cuántos golpes da cada activa: cada activa va con un golpe y sin carga.
- skills de clea: La Tier-4 es del personaje: el striker va en todos sus retratos (la nota da los valores de Lv.6).
- skills de clea: La ficha no dice la carga de definitiva ni de striker, ni cuántos golpes da cada skill: cada skill va con un golpe y sin carga.
- skills de clea1: Liderazgo y definitiva: los de thanosvibs para el uniforme, iguales a los de Clea (la ficha muestra Mystic Aura igual que la base: los aliados, −24% de recarga).
- skills de clea1: La Tier-2 (Mystic Discharge) reemplaza a Mystic Spirit y la pasiva (Faltine Energy) a Mystic Bond; la ficha no les da recarga.
- skills de clea1: La Tier-4 es del personaje: el striker va en todos sus retratos (la nota da los valores de Lv.6).
- skills de clea1: Las activas son las de thanosvibs (Ezequiel, 11 de diciembre de 2026): lista más etapas de daño que la ficha (los golpes de cada skill) y trae las cargas, que la ficha no dice; lo demás coincidía con la ficha. El striker va con un golpe (la ficha no dice cuántos).
- skills de deathbird: Las activas y la definitiva (Tier-3) son las de thanosvibs (Ezequiel, 11 de diciembre de 2026): lista más etapas de daño que la ficha (los golpes de cada skill) y trae la recarga de la definitiva y las cargas de definitiva y de striker, que la ficha no dice; lo demás coincidía con la ficha. El striker va con un golpe (la ficha no dice cuántos).
- skills de deathbird: Tier-4: la nota da los valores de Lv.6 del striker (Violent Rage).
- skills de doctordoom3: Definitiva (Inevitable Doom), striker (High-Tech Science) y liderazgo (Waste of Time): los de Doctor Doom — God Emperor (doctordoom2) en thanosvibs; la definitiva, la ficha la repite cifra por cifra (quemadura 50% por 3 s, enredo y silencio 5 s, −5% a las defensas básicas hasta −70% por 8 s; ignora 70% de la esquiva, invencible, +70% de daño básico en 1 ataque y +100% de carga de ACCUMULATE PURE DMG DEALT, todo por 10 s; 130% del ataque de energía y 32 adicionales).
- skills de doctordoom3: Pasiva: «Death cannot Threaten Doom» reemplaza a Doombot Decoy (la ficha: «Original Skill: Doombot Decoy»). Lo constante (−50% de daño por golpes encadenados recibido; sin contar jefes, ignora 30% de la reducción de daño básico del rival) va en una etapa sin activación; el avatar al morir, en otra «when dead», y la recarga de 300 s es la de la skill, como en Doombot Decoy.
- skills de doctordoom3: Tier-2 (Born Ruler): la ficha dice «70% chance to penetrate with SUPER ARMOR, BARRIER, SHIELD, ALL DAMAGE IMMUNE, INVINCIBLE effect»; va en el orden de la API (Invincible, All Damage Immune, Shield, Barrier, Super Armor).
- skills de doctordoom3: Efecto de uniforme: la ficha dice también «Enhances basic stats» (mejora los stats básicos) sin decir cuánto: no va.
- skills de doctordoom3: Active 2: la ficha dice «Enables attacking enemies who have activated the "Ignore Targeting" effect.»: va con la etiqueta de la API para eso (Guaranteed Targeting, id 319), en la etapa de daño, como en Dormammu <The Living Dark Planet>.
- skills de doctordoom3: Ability: la ficha dice «Evil, Magic»; la fila va con las habilidades de thanosvibs para Doctor Doom («Pure Evil», «Magic»).
- skills de doctordoom3: La ficha no dice la carga de definitiva ni de striker, ni cuántos golpes da cada activa: cada activa va con un golpe y sin carga.
- skills de dormammu: La Tier-4 es del personaje: el striker va en todos sus retratos (la nota da los valores de Lv.6).
- skills de dormammu: La ficha escribe «Flame Damage: …% of Energy Attack»; va como «Energy Fire Damage», como escribe la API las skills de fuego de energía de Dormammu (Damnation).
- skills de dormammu: La ficha no dice la carga de definitiva ni de striker, ni cuántos golpes da cada skill: cada skill va con un golpe y sin carga.
- skills de dormammu1: La Tier-4 es del personaje: el striker va en todos sus retratos (la nota da los valores de Lv.6).
- skills de dormammu1: La ficha escribe «Flame Damage: …% of Energy Attack»; va como «Energy Fire Damage», como escribe la API las skills de fuego de energía de Dormammu (Damnation).
- skills de dormammu1: La ficha no dice la carga de definitiva ni de striker, ni cuántos golpes da cada skill: cada skill va con un golpe y sin carga.
- skills de dormammu2: Definitiva: la de thanosvibs para el uniforme, igual a la de Dormammu. El liderazgo es el de la ficha (los aliados Supervillanos, +60% de daño básico a los Superhéroes), igual al de Damnation; el de la base da +24% de defensas a todos los aliados.
- skills de dormammu2: La Tier-2 (Dark Planet) reemplaza a Impending Demise y la pasiva (Dark Vitality) a Lingering Fear; las recargas son las de la ficha (7 s y 300 s).
- skills de dormammu2: Active 2: las etapas de thanosvibs; la ficha dice además «Enables attacking enemies who have activated the Ignore Targeting effect»: va con la etiqueta de la API para eso (Guaranteed Targeting), en el primer golpe.
- skills de dormammu2: Active 4: las etapas de thanosvibs; en la ficha la quemadura también baja 10% las defensas básicas («Burn: … and decreases all Basic Defenses by 10%»): va como dos efectos, la quemadura y la baja de defensas, por 3 s, en cada golpe que quema.
- skills de dormammu2: Striker (también en Dormammu y Damnation): la ficha dice «Basic Damage +50%» en el agrandamiento; va con el id 601 de la API (ENLARGE con «Basic Damage»), el que thanosvibs usa en el striker de Dormammu, con su texto; el 511 es el de «all Basic Attacks» (Groot, Ant-Man y otros).
- skills de dormammu2: La ficha escribe «Flame Damage: …% of Energy Attack»; va como «Energy Fire Damage», como escribe la API las skills de fuego de energía de Dormammu (Damnation).
- skills de dormammu2: La Tier-4 es del personaje: el striker va en todos sus retratos (la nota da los valores de Lv.6).
- skills de dormammu2: Las activas son las de thanosvibs (Ezequiel, 11 de diciembre de 2026): lista más etapas de daño que la ficha (los golpes de cada skill) y trae las cargas, que la ficha no dice; lo demás coincidía con la ficha. El striker va con un golpe (la ficha no dice cuántos).
- skills de karnak: La Tier-4 es del personaje: el striker va en todos sus retratos (la nota da los valores de Lv.6).
- skills de karnak: Striker: la ficha dice «Increases Skill damage dealt to targets with Mark effect by 120% (7 Sec.)»; va con la forma de la API para el mismo efecto del striker de Winter Soldier — Captain America: Brave New World («Natural Enemy», «targets with 577 effect»: 577 es la marca, contenido/codigos.json), que dice «damage» y no «Skill damage». Lo que sigue («Acquires the following effect for 7 sec.»: al asestar un crítico, marca al rival por 3 s) va como el «Give Power» de la API y una etapa con la marca (etiqueta «Mark», id 577, como el código).
- skills de karnak1: La Tier-4 es del personaje: el striker va en todos sus retratos (la nota da los valores de Lv.6).
- skills de karnak1: Striker: la ficha dice «Increases Skill damage dealt to targets with Mark effect by 120% (7 Sec.)»; va con la forma de la API para el mismo efecto del striker de Winter Soldier — Captain America: Brave New World («Natural Enemy», «targets with 577 effect»: 577 es la marca, contenido/codigos.json), que dice «damage» y no «Skill damage». Lo que sigue («Acquires the following effect for 7 sec.»: al asestar un crítico, marca al rival por 3 s) va como el «Give Power» de la API y una etapa con la marca (etiqueta «Mark», id 577, como el código).
- skills de karnak2: Definitiva (One Blow) y liderazgo (Tower of Wisdom): los de la base; la ficha no los cambia.
- skills de karnak2: La Tier-2 (Deadly Strike) reemplaza a Pressure Point Detection y la pasiva (Inhuman Strategist) a Deadly Blow. La ficha no dice duración ni recarga de las dos: van constantes, sin recarga.
- skills de karnak2: Pasiva: la ficha dice «SUPER VILLAIN faction»; va con el marcador de facción de la API ($HEROSUBTYPE1, contenido/marcadores.csv, ids propios 991110201 y 991110202).
- skills de karnak2: Tier-2: la ficha dice «70% chance to penetrate with SUPER ARMOR, BARRIER, SHIELD effect»; va en el orden de la API (Shield, Barrier, Super Armor).
- skills de karnak2: Activas 3, 4 y 5: la ficha nombra los efectos que saca de la zona (HP RECOVERY, TIME FREEZING, SHIELD, BARRIER, ALL DAMAGE IMMUNE, REFLECT ALL ATTACKS); la API los escribe con un código («Removable Effects: 0», como en Captain Marvel y en el adelanto karnak2 de thanosvibs): va 0, sin confirmar que sea esa lista.
- skills de karnak2: Striker: la ficha dice «Increases Skill damage dealt to targets with Mark effect by 120% (7 Sec.)»; va con la forma de la API para el mismo efecto del striker de Winter Soldier — Captain America: Brave New World («Natural Enemy», «targets with 577 effect»: 577 es la marca, contenido/codigos.json), que dice «damage» y no «Skill damage». Lo que sigue («Acquires the following effect for 7 sec.»: al asestar un crítico, marca al rival por 3 s) va como el «Give Power» de la API y una etapa con la marca (etiqueta «Mark», id 577, como el código).
- skills de karnak2: La ficha no dice la carga de definitiva ni de striker, ni cuántos golpes da cada activa: cada activa va con un golpe y sin carga.
- skills de lilandra: Las activas y la definitiva (Tier-3) son las de thanosvibs (Ezequiel, 11 de diciembre de 2026): lista más etapas de daño que la ficha (los golpes de cada skill) y trae la recarga de la definitiva y las cargas de definitiva y de striker, que la ficha no dice; lo demás coincidía con la ficha. El striker va con un golpe (la ficha no dice cuántos).
- skills de lilandra: Activas 2 y 4: las etapas de thanosvibs, con el sangrado de la ficha, que pone «Decreases Recovery Rate by -50%»; la API no tiene esa variante del sangrado ni una etiqueta para bajarle la recuperación al rival: va como un solo efecto, el sangrado, con el texto de la ficha, en cada golpe que sangra.
- skills de lilandra: Pasiva (Empress's Resolve): el bando de los dos efectos (Super Villain) va en scripts/contenido/marcadores.csv.
- skills de lilandra: Tier-4: la nota da los valores de Lv.6 del striker (Majestrix's Strategy).
- skills de mbaku1: La Tier-4 es del personaje: el striker va en todos sus retratos (la nota da los valores de Lv.6).
- skills de mbaku1: Striker (Tier-4, «The bravery of Jabari»): los valores de Lv.6 de la ficha («The Tier-4 Striker Skill effects are based on Lv.6 stats.»), con la forma de la API del mismo efecto en otros strikers («Explosion», id 542: «Physical Attack increases by X% every 1 sec (up to Y%)», como el de Falcon y el de Kingpin); la ficha no dice recarga: 1, como los demás strikers.
- skills de mbaku2: Definitiva (Gorilla Chop), Activa 1 (Club Whirlwind) y liderazgo (Lord of the Mountains): los de M'Baku (mbaku1) en thanosvibs; la ficha no los trae.
- skills de mbaku2: Tier-2: «Hanuman's blessing» reemplaza a Wild Warrior (la ficha: «Original Skill: Wild Warrior»). La ficha dice «Applies to: All Team Members»; va con el objetivo de la API de Wild Warrior («All Allies»). «Increases Max HP by +30%» va con la forma de la API para lo mismo («30% increase of MAX HP», id 337). «SUPER VILLAIN faction» va con el marcador de facción de la API ($HEROSUBTYPE1, contenido/marcadores.csv, ids propios 992550101 y 992550102).
- skills de mbaku2: Pasiva (Strength of Hanuman): la de la base con el daño de skill y el adicional de la ficha (35% y 35%, antes 30% y 25%).
- skills de mbaku2: Active 4: la ficha dice «Move using the V-Pad while using a Skill.» (se mueve con el pad mientras la usa); la API no tiene una etiqueta para eso y no va.
- skills de mbaku2: Striker (Tier-4, «The bravery of Jabari»): los valores de Lv.6 de la ficha («The Tier-4 Striker Skill effects are based on Lv.6 stats.»), con la forma de la API del mismo efecto en otros strikers («Explosion», id 542: «Physical Attack increases by X% every 1 sec (up to Y%)», como el de Falcon y el de Kingpin); la ficha no dice recarga: 1, como los demás strikers.
- skills de mbaku2: La ficha no dice la carga de definitiva ni de striker, ni cuántos golpes da cada activa: cada activa va con un golpe y sin carga.
- skills de morganlefay: La Tier-4 es del personaje: el striker va en todos sus retratos.
- skills de morganlefay1: La Tier-4 es del personaje: el striker va en todos sus retratos.
- skills de morganlefay2: Liderazgo y definitiva: los de thanosvibs para el uniforme, iguales a los de Morgan Le Fay (la ficha del uniforme no los cambia).
- skills de morganlefay2: Las activas son las de thanosvibs (Ezequiel, 11 de diciembre de 2026): lista más etapas de daño que la ficha (los golpes de cada skill) y trae las cargas, que la ficha no dice; lo demás coincidía con la ficha. El striker va con un golpe (la ficha no dice cuántos).
- skills de shangchi3: Tier-2 (Rising Spirit), striker (The Chi-Master) y liderazgo (Master of Kung-Fu): los de Shang-Chi — Marvel Animation's Marvel Zombies (shangchi2) en thanosvibs; la Tier-2, la ficha la repite cifra por cifra (50% al atacar: acumula 10% del daño puro, hasta 100%, y +0,9% a todos los ataques básicos y a la tasa de crítico por cada 1% acumulado, 10 s; recarga 20 s).
- skills de shangchi3: Definitiva (Tranquil Focus): la de la base más el reflejo que la ficha agrega («Reflects 80% of damage received, regardless of the attacker's evasion. (100% of Max Attack)(10 Sec.)»); el resto, como la base (thanosvibs reparte esos efectos en etapas repetidas; acá van en una).
- skills de shangchi3: Pasiva: «Flowing Strikes» reemplaza a Chi Reflect (la ficha: «Original Skill: Chi Reflect»). La API escribe la skill que se reinicia con un código («Resets Cooldown for skill, 100895600.»); la ficha da el nombre (Ten Rings Dance) y va el nombre.
- skills de shangchi3: Active 5: la ficha dice «Enables attacking enemies who have activated the "Ignore Targeting" effect.»: va con la etiqueta de la API para eso (Guaranteed Targeting, id 319), en la etapa de daño, como en Dormammu <The Living Dark Planet>.
- skills de shangchi3: Active 5: la ficha dice «Recovers 20% of HP.(2 Sec.)»: va con 2 s de duración y un tic por segundo, como las demás recuperaciones de la API.
- skills de shangchi3: La ficha no dice la carga de definitiva ni de striker, ni cuántos golpes da cada activa: cada activa va con un golpe y sin carga.
- skills de thor11: Definitiva (Thunder Blow), pasiva (The Power of Asgard), Tier-2 (Protector of Asgard), striker (King of the Realms) y liderazgo (God of Thunder): los de Thor — All-Father Reborn (thor10) en thanosvibs, que la ficha repite cifra por cifra (definitiva: electrocución 35% por 5 s, aturdimiento y parálisis 2 s, −10% a las defensas básicas hasta −70% por 10 s; 80% de perforar superarmadura, barrera, escudo, inmunidad a todo el daño e invencibilidad e invencible por 8 s, +35% de daño básico en 1 ataque por 5 s; 220% del ataque de energía y 149 adicionales. Pasiva: ignora 35% de la esquiva, +25% de daño eléctrico. Tier-2: 70% de perforar barrera e inmunidad a todo el daño, +65% de daño eléctrico, se reactiva 8 s después de quitada).
- skills de thor11: Efecto de uniforme: «Effect reactivates in 1 sec after removed» va como en la API (activación «by default and reactivates 1 sec. after removed», recarga 1), como el de All-Father Reborn.
- skills de thor11: Active 3: la ficha dice «Move using the V-Pad while using a Skill.» (se mueve con el pad mientras la usa); la API no tiene una etiqueta para eso y no va.
- skills de thor11: Active 4: la ficha dice «Move using the V-Pad while using a Skill.» (se mueve con el pad mientras la usa); la API no tiene una etiqueta para eso y no va.
- skills de thor11: La ficha no dice la carga de definitiva ni de striker, ni cuántos golpes da cada activa: cada activa va con un golpe y sin carga.
- skills de vulcan: Las activas y la definitiva (Tier-3) son las de thanosvibs (Ezequiel, 11 de diciembre de 2026): lista más etapas de daño que la ficha (los golpes de cada skill) y trae la recarga de la definitiva y las cargas de definitiva y de striker, que la ficha no dice; lo demás coincidía con la ficha. El striker va con un golpe (la ficha no dice cuántos).
- skills de vulcan: Liderazgo: la ficha da dos partes, «Applies to: All Allies» con «Activation Rate: when debuffed», elimina todas las mermas (12 s, recarga 20 s), y «Applies to: Self», +30% a todos los ataques básicos, +20% a todas las defensas básicas y +1% a todas las velocidades: van como dos etapas, la segunda para él.
- skills de vulcan: Tier-4: la nota da los valores de Lv.6 del striker (Twisted Rage).
- skills de wiccan: La Tier-4 es del personaje: el striker va en todos sus retratos.
- skills de wiccan1: Liderazgo y definitiva: los de thanosvibs para el uniforme, iguales a los de Wiccan (la ficha del uniforme no los cambia).
- skills de wiccan1: Las activas son las de thanosvibs (Ezequiel, 11 de diciembre de 2026): lista más etapas de daño que la ficha (los golpes de cada skill) y trae las cargas, que la ficha no dice; lo demás coincidía con la ficha. El striker va con un golpe (la ficha no dice cuántos).
- C.T.P. Ascent: es
- cromo WAR OF KINGS (2009) #1: id
- cromo WAR OF KINGS (2009) #3: id
- cromo WAR OF KINGS (2009) #3: type
- cromo WAR OF KINGS (2009) #4: id
- cromo WAR OF KINGS (2009) #4: type
- cromo WAR OF KINGS (2009) #5: id
- cromo WAR OF KINGS (2009) #5: type
- cromo WAR OF KINGS (2009) #6: id
- cromo WAR OF KINGS (2009) #6: type

## 14. Cromos de cómic: thanosvibs contra mffguide.fyi

Las tablas del juego según la guía de mffguide.fyi (fuentes/mffguide/cromos.json; la guía dice sacarlas de los archivos del juego) contra los cromos de thanosvibs y los propios. La app usa thanosvibs donde lo publica; la guía da los valores, las colecciones, de dónde sale cada uno y su nombre en español, y los cromos que thanosvibs no tiene. Lo propio (War of Kings) tiene que decir lo mismo que la guía o el build corta. Lo que difiere es para revisarlo en el juego.

- Emparejados: 117 (113 coinciden en fijas, opciones de cada casilla y activación; 4 difieren). El orden de las opciones de una casilla no se compara.
- En la guía y no en thanosvibs (entran con lo de la guía): 7: DEATH OF DOCTOR STRANGE: WHITE FOX (2021) #1; FANTASTIC FOUR (1961) #49; FANTASTIC FOUR (1961) #5; FANTASTIC FOUR (1961) #46; FANTASTIC FOUR (1961) #4; FANTASTIC FOUR (1961) #52; MARVEL RIVALS INFINITY COMIC (2024) #19
- En thanosvibs y no en la guía (sin valores, colección ni obtención): 0.

### Distinto en la guía (4)

| Cromo | Campo | thanosvibs (lo que usa la app) | mffguide |
|---|---|---|---|
| AMAZING SPIDER-MAN (1999) #653 | Casilla 5 | DODGE ↑, COLD RESIST ↑, ALL BASIC DEFENSES INCREASE, IGNORE DEFENSE, LIGHTNING RESIST ↑ | IGNORE DEFENSE, ENERGY DEFENSE ↑, CRITICAL RATE ↑, COLD RESIST ↑, LIGHTNING RESIST ↑ |
| ARMOR WARS #1 | Activación (stat y cuándo) | IGNORE DEFENSE (when dealing a critical hit) | MOVEMENT SPEED ↑ (when dealing a critical hit) |
| SECRET WARS: BATTLEWORLD (2015) #3 | Casilla 6 | COLD RESIST ↑, MIND RESIST ↑, ENERGY ATTACK ↑, ALL BASIC ATTACKS INCREASE, CRITICAL DAMAGE ↑ | ALL BASIC ATTACKS INCREASE, CRITICAL DAMAGE ↑, ENERGY DEFENSE ↑, COLD RESIST ↑, MIND RESIST ↑ |
| WAR OF THE REALMS: NEW AGENTS OF ATLAS | Casilla 6 | POISON RESIST ↑, LIGHTNING RESIST ↑, FLAME RESIST ↑, MIND RESIST ↑, ALL BASIC DEFENSES INCREASE | COLD RESIST ↑, ALL BASIC DEFENSES INCREASE, MIND RESIST ↑, POISON RESIST ↑, LIGHTNING RESIST ↑ |

## 15. Jefe mundial: mffguide.fyi contra lo nuestro

Las tablas de Jefe mundial según la guía de mffguide.fyi (fuentes/mffguide/jefe_mundial.json; la guía dice sacarlas de los archivos del juego v12.4.0): las usa el planificador de Mi cuenta. Nada de esto se resuelve solo: lo que choca queda acá para decidirlo o verlo en el juego.

### Sin otra fuente

- Las restricciones por fase: ninguna fuente nuestra las trae (ni la guía del juego en sus tres idiomas, ni las notas de los foros, ni thanosvibs).
- Lo que piden a los aliados Leyenda+ (Categoría 2, 6★, maestría 6, nivel 60) y Mítico (Categoría 3 o potencial trascendido, 6★, maestría 6, nivel 70), el nivel 70 de los principales de Leyenda y el 6★ de Normal y Definitivo: solo la guía (la guía del juego dice que Definitivo «es ideal» para personajes de categoría 2 o más: una recomendación, no un requisito). La categoría de los principales de Leyenda, Leyenda+ y Mítico coincide con la guía del juego (captura 100); lo de los aliados de Leyenda, con NamuWiki (modos.json).
- Los consejos del juego: la guía los toma de los archivos; hasta su v1.1 los de Corvus Glaive y Quicksilver estaban cruzados (lo dice su historial). En la v1.2, contra Quicksilver (tipo Velocidad en la guía, la wiki y thanosvibs) rinde el tipo Combate, el que le gana a Velocidad (MFF_SEED.VENTAJA_TIPO): coincide. El de Corvus Glaive (Universal; rinde Velocidad) no se puede contrastar así.

### Choca con lo nuestro

- Definitivo: scripts/contenido/modos.json (World Boss) dice «Ultimate (Tier-2 o más)», de la guía del juego, que dice que Definitivo «es ideal para los jugadores que hayan desarrollado a sus personajes a la categoría 2 o superior» (captura 100): es una recomendación. La guía de mffguide.fyi pide 6★ a los principales y a los aliados. El planificador usa el 6★ y muestra las dos cosas.
- Nombres de las habilidades únicas: 3 de 13 los escribe el juego en español distinto que la app (#45; la app no los cambia): Magia (el juego: Mágico); Maldad Pura (el juego: Malvado); Fuerza (el juego: Fuerte).

### Contrastado

- Batalla de alianza: la rotación de 28 días de la guía coincide fila por fila con la de thanosvibs (76 filas de día y modo; comparado sobre la página bajada el 23 de noviembre de 2026). La guía dice sacarla de thanosvibs: no es una confirmación independiente, y ninguna de las dos dice qué día del ciclo es hoy.
- La categoría que piden a los principales Leyenda, Leyenda+ y Mítico: como la guía del juego (captura 100); lo que piden a los aliados de Leyenda, como NamuWiki (modos.json).
- Consejos de Corvus Glaive y Quicksilver (la guía los tuvo cruzados hasta su v1.1): contra Quicksilver, de tipo Velocidad, rinde Combate, el tipo que le gana a Velocidad: coincide con la v1.2. El de Corvus Glaive no se puede contrastar así.
