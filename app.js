/* TA GUIANAEL MFF — app en JS vanilla, sin build. La sirve desktop/servidor.py (la app de
 * escritorio): sin ese servidor no arranca, porque la capa del usuario se guarda a través de él.
 *
 * Reglas de datos (importante):
 *   - data.js es la ÚNICA fuente de personajes, uniformes, skills, imágenes y tier lists importadas.
 *     Nunca se copia a la capa: regenerar data.js se ve al recargar, sin borrar nada.
 *   - La capa del usuario vive en capa.json, en la carpeta de datos (GET/PUT /api/capa): ediciones
 *     y personajes propios, equipos, tier lists propias, cambios sobre las importadas, imágenes
 *     subidas, atributos marcados, hojas de ruta, topes cargados y preferencias.
 */
(function () {
'use strict';

// ============================================================================
// DATOS DE data.js (solo lectura)
// Al cargar app.js solo se toman las variables de data.js; nada las interpreta hasta que
// arrancar() confirma que son del formato de esta versión (si no, pantallaDatos() baja las
// publicadas). Lo que se deriva de ellas se arma en iniciarDatos(), después de esa
// confirmación: con datos de otro formato, o sin data.js, un campo puede no estar.
// ============================================================================
const SEED           = window.MFF_SEED;
const CHARS_SEED     = window.MFF_SEED_CHARACTERS || [];
const IMAGES_SEED    = window.MFF_SEED_IMAGES || {};
const TIERLISTS_SEED = window.MFF_SEED_TIERLISTS || [];
const ASSIGN_SEED    = window.MFF_SEED_TIER_ASSIGNMENTS || {};
const SKILLS         = window.MFF_SKILLS || {};   // skills por retrato
const PERFIL         = window.MFF_PERFIL;         // con qué pega cada retrato (scripts/modelo.py)
const ANALISIS       = window.MFF_ANALISIS;       // lo que hace cada retrato con sus skills (scripts/modelo.py)
const CATALOGO       = window.MFF_CATALOGO;       // catálogo de efectos (scripts/contenido/catalogo.json)
const BONOS          = window.MFF_BONOS;          // bonos de equipo (scripts/bonos.py)
const STRIKERS       = window.MFF_STRIKERS;       // strikers de cada personaje (scripts/strikers.py)
const ROLES_LISTAS   = window.MFF_ROLES_LISTAS;   // rol que da cada fila de las listas de PvP y PvE (scripts/contenido/roles_listas.json)
const VALOR          = window.MFF_VALOR;          // cuánto vale un equipo en PvP y en PvE (scripts/contenido/valor_equipos.json)
const GLOSARIO       = window.MFF_GLOSARIO;       // glosario de skills del juego, inglés y coreano (scripts/contenido/glosario.json)
const TB             = window.MFF_TABLAS || {};   // patrones y etiquetas, en los dos idiomas
const BUFFS          = window.MFF_BUFFS || {};    // buffs clave por retrato
const CTPS           = window.MFF_CTPS || [];     // C.T.P.s (scripts/fuentes.py)
const DUDAS          = window.MFF_DUDAS;          // lo que un idioma del juego dice distinto de otro (scripts/contenido/dudas.json)
const ARTES          = window.MFF_ARTEFACTOS || []; // artefactos exclusivos, por retrato base
const CROMOS         = window.MFF_CROMOS;         // cromos de cómic (scripts/cromos.py, #35)
const JEFE_MUNDIAL   = window.MFF_JEFE_MUNDIAL;   // jefes, restricciones por fase y requisitos de Jefe mundial (scripts/jefe_mundial.py)
const GUIA_CORTA     = window.MFF_GUIA_CORTA;     // la Guía: progreso, rutina y cómo decidir (scripts/guia_corta.py)
// El juego tiene dos mazos de cromos de 5 lugares, y un mismo cromo va una sola vez en cada uno (la guía del juego, «Equipar
// cromo de cómic»: «Only one of a card type can be equipped at a time»; en coreano, «같은 종류의 카드는 1개만»).
const MAZOS = 2, LUGARES_MAZO = 5, GRADOS_CROMO = ['3', '4', '5', '6'];
// La calidad de un cromo va de 1 a 7 (mffguide: las fijas de un 6★ valen de 7,5 a 11%); la capa la anota por lugar (cal).
const CALIDADES_CROMO = 7;
const DEFAULT_ROWS   = window.MFF_DEFAULT_TIER_ROWS || [{id:'S',label:'S'},{id:'A',label:'A'},{id:'B',label:'B'},{id:'C',label:'C'},{id:'D',label:'D'}];
const SLOT_ORDER     = ['Leader Skill','Passive','Tier-2 Passive','Uniform Passive',
                        'Active 1','Active 2','Active 3','Active 4','Active 5','Active Ult','Striker Skill'];
const SLOT_ES = { 'Leader Skill':'Liderazgo', 'Passive':'Pasiva', 'Tier-2 Passive':'Pasiva T2',
  'Uniform Passive':'Pasiva de uniforme', 'Striker Skill':'Striker', 'Active Ult':'Definitiva',
  'Active 1':'Activa 1','Active 2':'Activa 2','Active 3':'Activa 3','Active 4':'Activa 4','Active 5':'Activa 5' };
const REMOVED        = null; // marca explícita: entrada de una lista importada que el usuario quitó

// ============================================================================
// CAPA DE USUARIO
// ============================================================================
function blankUser () {
  return {
    ediciones: {},                    // id de data.js -> lo que cambiaste de ese personaje (edicionDe), encima de los datos vigentes
    charNew: [],                      // personajes creados a mano
    teams: [],                        // equipos de tu cuenta: {id, name, members (claves, en orden canónico), lider (la clave del líder declarado), reason, modeId}
    favoritos: [],                    // equipos de 3 marcados con ★ en las combinaciones: {id, members, ctx: 'pvp', 'pve' o null}
    descartados: [],                  // equipos de 3 ocultos de las combinaciones: sus tres personajes (ids, en orden), con cualquier uniforme
    lists: [],                        // tier lists propias: {id,name,rows}
    assign: {},                       // listId -> {clave: [filaId, ...] | null}
    images: {},                       // 'portrait-x' / 'fullbody-x' / 'brand-logo' subidos
    marcas: {},                       // '<retrato>::<tipo de skill>' -> {it:1, gb:1, ...}
    modes: [],                        // modos propios: {id, name, teamSize}; los del juego salen de MFF_MODOS
    ruta: {},                         // personaje -> id del último paso de la hoja de ruta que ya hizo: tu roster (lo tenés y su categoría, NIVEL_PASO)
    uniforme: {},                     // personaje -> id del uniforme con que lo usás (sin él, la base): lo mira el planificador
    topes: {},                        // personaje -> {stat: {v: pantalla, b: buffs}} de la calculadora de topes
    mesa: { members: [], modeId: '', abxDia: 1, abxDif: '', name: '' },  // la mesa de trabajo (MESA): claves, el líder primero
    cromos: { mazos: [[], []] },      // tus dos mazos de cromos (MAZOS): en cada uno, hasta 5 {id del cromo, op: {grado: opción}, cal?: calidad 1 a 7}
    prefs: { lang:'es', view:'grid', sort:'lanz', dir:1, filtersOpen:false, ayuda:true, mesa:false, refList: (TIERLISTS_SEED[0]||{}).id || '',
             kind:'todo', objetivo:'', atributo:'', para:'', restr:'',
             filters:{ c:[], r:[], t:[], f:[], ins:[], race:[], origin:[], ab:[], lid:[], sop:[], art:[] },
             flags:{ t4:false, trans:false, nuevo:false } }
  };
}
let U = blankUser();                   // la real llega del servidor en arrancar()
/** Capa guardada (o importada) -> capa completa: completa lo que falte con los valores por
 *  defecto y convierte formatos viejos. Es el único camino de entrada de una capa. */
function normalizarCapa (saved) {
  const base = blankUser();
  const sp = saved.prefs || {};
  // Los valores por defecto de las preferencias se toman antes de mezclar:
  // Object.assign(base, saved) reemplaza base.prefs entera por la guardada, y una capa
  // de una versión anterior (sin filters o sin flags) dejaba la app en blanco.
  const prefs = base.prefs, filters = prefs.filters, flags = prefs.flags;
  const u = Object.assign(base, saved);
  u.prefs = Object.assign(prefs, sp);
  u.prefs.filters = Object.assign(filters, sp.filters || {});
  u.prefs.flags = Object.assign(flags, sp.flags || {});
  // Una entrada guardaba una sola fila (texto); desde que puede estar en varias filas
  // de la misma lista guarda una lista de filas. Las capas viejas se convierten acá.
  for (const l in u.assign) for (const k in u.assign[l]) {
    if (typeof u.assign[l][k] === 'string') u.assign[l][k] = [u.assign[l][k]];
  }
  // Los modos de juego salen ahora de la sección Modos, con su tamaño de equipo según la
  // fuente. Las capas viejas traían copiados cuatro modos de ejemplo sin fuente (uno,
  // "Incursión", ni siquiera es un modo del juego): se quitan si siguen sin tocar.
  const EJEMPLO = { pvp:'PvP|3', alianza:'Alianza|3', incursion:'Incursión|5', sombras:'Mundo de Sombras|3' };
  u.modes = (u.modes || []).filter(m => EJEMPLO[m.id] !== m.name + '|' + m.teamSize);
  // Los favoritos guardan el contexto del orden en que se marcaron; los de antes no lo traen y quedan sin
  // contexto, que es como se mostraban.
  for (const f of u.favoritos) if (!('ctx' in f)) f.ctx = null;
  // Los equipos se guardan en orden canónico (mesaGuardar); los de antes, en el orden en que se armaron.
  for (const tt of u.teams) tt.members = tt.members.slice().sort();
  validarMazos(u.cromos);
  validarUniformes(u.uniforme);
  return u;
}
/** El uniforme con que usás a cada personaje (Mi cuenta › A quién tenés) es {personaje: id de uniforme}: si no, la capa no se
 *  carga. Uno que ya no está en los datos sí se carga: Tu roster y el planificador lo muestran con aviso. */
function validarUniformes (x) {
  if (!x || typeof x !== 'object' || Array.isArray(x)) throw new Error('uniformes: tiene que ser {personaje: uniforme}');
  for (const [cid, uid] of Object.entries(x)) if (typeof uid !== 'string' || !uid) throw new Error(`uniformes: el de ${cid} no es un id de uniforme`);
}
/** La capa de un archivo importado, normalizada. Error si el archivo no es una capa entera y sana: lo que importa no se
 *  creó en esta app necesariamente, así que se mira la forma de cada parte, que los ids no traigan más que letras, números
 *  y «:._-» (van en atributos y en claves) y que las imágenes sean imágenes incluidas en el archivo. */
const ID_CAPA = /^[\w:.-]+$/, IMAGEN_CAPA = /^data:image\/[\w.+-]+;base64,[A-Za-z0-9+/]+=*$/;
function capaImportada (texto) {
  const mal = (x) => { throw new Error(x); };
  const objeto = (x, de) => { if (!x || typeof x !== 'object' || Array.isArray(x)) mal(`${de}: tiene que ser un objeto`); return x; };
  const lista = (x, de) => { if (!Array.isArray(x)) mal(`${de}: tiene que ser una lista`); return x; };
  const cadena = (x, de) => { if (typeof x !== 'string') mal(`${de}: tiene que ser texto`); return x; };
  const id = (x, de) => { if (typeof x !== 'string' || !ID_CAPA.test(x)) mal(`${de}: «${x}» no es un id válido`); return x; };
  const claves = (x, de) => { lista(x, de).forEach(k => id(k, de)); return x; };
  const porId = (x, de) => { Object.keys(objeto(x, de)).forEach(k => id(k, de)); return x; };
  const entero = (x, min, max, de) => { if (!Number.isInteger(x) || x < min || x > max) mal(`${de}: tiene que ser un número de ${min} a ${max}`); };
  const cruda = objeto(JSON.parse(texto), 'el archivo'), conocidas = Object.keys(blankUser()).concat('charEdits');
  if (!Object.keys(cruda).some(k => conocidas.includes(k))) mal('no trae ninguna parte de una cuenta');
  for (const k of ['teams', 'favoritos', 'modes', 'lists', 'charNew', 'descartados']) if (k in cruda) lista(cruda[k], k).forEach(x => k === 'descartados' ? lista(x, k) : objeto(x, k));
  for (const k of ['prefs', 'assign', 'mesa', 'images', 'marcas', 'ruta', 'topes', 'ediciones', 'charEdits']) if (k in cruda) objeto(cruda[k], k);
  (cruda.teams || []).concat(cruda.favoritos || []).forEach(x => lista(x.members, 'un equipo sin su lista de integrantes'));
  const u = normalizarCapa(cruda);
  const personaje = (c, de) => {
    id(c.id, de); cadena(c.name, de);
    for (const k of ['c', 'f', 't', 'ins', 'race', 'gender', 'origin']) if (c[k] != null) cadena(c[k], `${de} ${c.id}, ${k}`);
    for (const k of ['r', 'abilities']) lista(c[k], `${de} ${c.id}, ${k}`).forEach(x => cadena(x, `${de} ${c.id}, ${k}`));
    lista(c.uniforms, `${de} ${c.id}, uniformes`).forEach(x => { id(objeto(x, de).id, `${de} ${c.id}, uniformes`); cadena(x.name, `${de} ${c.id}, uniformes`); });
  };
  u.charNew.forEach(c => personaje(c, 'personaje creado'));
  Object.values(objeto(u.charEdits || {}, 'charEdits')).forEach(c => personaje(objeto(c, 'charEdits'), 'personaje editado'));
  for (const [cid, e] of Object.entries(porId(u.ediciones, 'ediciones'))) {
    const de = `edición de ${cid}`, campos = (x, ks) => { for (const k of Object.keys(objeto(x, de))) if (!ks.includes(k)) mal(`${de}: el campo ${k} no se edita`); };
    campos(objeto(e, de).campos, CAMPOS_ED);
    const x = objeto(e.uniformes, de);
    for (const d of Object.values(porId(x.editados, de))) campos(d, CAMPOS_ED_UNI);
    lista(x.nuevos, de).forEach(n => { id(objeto(n, de).id, de); cadena(n.name, de); });
    claves(x.quitados, de);
  }
  for (const tt of u.teams) {
    id(tt.id, 'equipo'); cadena(tt.name, 'nombre de equipo');
    if (!claves(tt.members, `equipo «${tt.name}»`).length) mal(`el equipo «${tt.name}» no tiene integrantes`);
    if (tt.lider && !tt.members.includes(tt.lider)) mal(`el líder del equipo «${tt.name}» no es de sus integrantes`);
    if (tt.modeId) id(tt.modeId, `modo del equipo «${tt.name}»`);
  }
  for (const f of u.favoritos) {
    if (!claves(f.members, 'favorito').length) mal('un favorito no tiene integrantes');
    if (![null, 'pvp', 'pve'].includes(f.ctx)) mal(`favorito: contexto «${f.ctx}»`);
  }
  u.descartados.forEach(d => claves(d, 'descartado'));
  u.modes.forEach(m => { id(m.id, 'modo'); cadena(m.name, 'nombre de modo'); entero(m.teamSize, 1, 8, `modo «${m.name}», tamaño`); });
  u.lists.forEach(l => { id(l.id, 'lista'); cadena(l.name, 'nombre de lista');
    lista(l.rows, `lista «${l.name}», filas`).forEach(x => { id(objeto(x, 'fila').id, `lista «${l.name}», fila`); cadena(x.label, `lista «${l.name}», fila`); }); });
  for (const [l, m] of Object.entries(porId(u.assign, 'ubicaciones'))) for (const [k, fs] of Object.entries(porId(m, `ubicaciones de ${l}`))) if (fs !== null) claves(fs, `ubicación de ${k} en ${l}`);
  claves(objeto(u.mesa, 'mesa').members, 'mesa'); if (u.mesa.modeId) id(u.mesa.modeId, 'modo de la mesa');
  for (const m of u.cromos.mazos) for (const x of m) id(x.id, 'cromo');
  for (const x of Object.values(porId(u.ruta, 'hoja de ruta'))) id(x, 'paso de la hoja de ruta');
  for (const x of Object.values(porId(u.uniforme, 'uniformes'))) id(x, 'uniforme');
  for (const x of Object.values(porId(u.topes, 'topes'))) porId(x, 'topes');
  Object.values(objeto(u.marcas, 'marcas')).forEach(x => objeto(x, 'marcas'));
  for (const [k, x] of Object.entries(objeto(u.images, 'imágenes'))) if (/[<>"'&]/.test(k) || typeof x !== 'string' || !IMAGEN_CAPA.test(x)) mal(`la imagen ${k} no es una imagen incluida en el archivo`);
  if (!['es', 'en'].includes(u.prefs.lang)) mal(`idioma «${u.prefs.lang}»`);
  for (const [k, x] of Object.entries(u.prefs.filters)) lista(x, `filtro ${k}`);
  return u;
}
/** Lo que trae una capa, en una línea, para confirmar antes de reemplazarla. */
function resumenCapa (u) {
  const n = { e: u.teams.length, f: u.favoritos.length, l: u.lists.length, r: Object.keys(u.ruta).length, i: Object.keys(u.images).length, c: u.cromos.mazos.flat().length,
              p: u.charNew.length + Object.keys(u.ediciones).length + Object.keys(u.charEdits || {}).length };
  return Object.entries(n).reduce((x, [k, v]) => x.replace(`{${k}}`, v), t('st_resumen'));
}
/** Reemplaza la capa entera (importar, borrar todo). Primero arma todas las vistas de tu cuenta con la nueva: si alguna
 *  falla, vuelve la que estaba y no se guarda nada. Al guardar, el servidor copia aparte la que había. */
function reemplazarCapa (nueva) {
  const antes = U;
  try {
    U = nueva; rebuild();
    renderTeams(); mesaHtml(); cuentaPropios(); renderSettings(); LISTS.forEach(itemsDeLista);
  } catch (e) { U = antes; rebuild(); throw e; }
  LANG = U.prefs.lang;
  Object.assign(ui, { view: 'cuenta', cuentaTab: 'capa', charId: null, uniformId: 'base', picks: [], edId: null, edDraft: null, tlPick: null,
                      tierList: (TIERLISTS_SEED[0] || {}).id || '' });
  GUARDADO.copia = true;
  saveUser(); render();
}
/** Los mazos de cromos de una capa tienen la forma que guarda la app: si no, la capa no se carga (un import roto no pisa
 *  la tuya). Un cromo o una opción que ya no están en los datos sí se cargan: Mi cuenta › Cromos los muestra con aviso. */
function validarMazos (cr) {
  const mal = (x) => { throw new Error('cromos: ' + x); };
  if (!cr || typeof cr !== 'object' || !Array.isArray(cr.mazos) || cr.mazos.length !== MAZOS) mal(`tienen que ser ${MAZOS} mazos`);
  cr.mazos.forEach((m, i) => {
    if (!Array.isArray(m) || m.length > LUGARES_MAZO) mal(`el mazo ${i + 1} no es una lista de hasta ${LUGARES_MAZO} cromos`);
    for (const x of m) {
      if (!x || typeof x.id !== 'string' || !x.op || typeof x.op !== 'object' || Array.isArray(x.op)) mal(`un lugar del mazo ${i + 1} no es {id, op}`);
      for (const [g, o] of Object.entries(x.op)) if (!GRADOS_CROMO.includes(g) || typeof o !== 'string') mal(`la opción anotada ${g}: ${o} del cromo ${x.id}`);
      if ('cal' in x && !(Number.isInteger(x.cal) && x.cal >= 1 && x.cal <= CALIDADES_CROMO)) mal(`la calidad anotada ${x.cal} del cromo ${x.id}`);
    }
    if (new Set(m.map(x => x.id)).size !== m.length) mal(`un cromo está dos veces en el mazo ${i + 1}`);
  });
}
/** Lee capa.json. Sin archivo (primer uso) es una capa vacía y abre la bienvenida (RECORRIDO); un archivo ilegible es
 *  un error que corta el arranque: seguir con una capa vacía y guardar la pisaría. */
async function cargarCapa () {
  const { capa, rev } = await apiLocal('/api/capa');
  GUARDADO.rev = rev;
  ui.bienvenida = !capa;
  return capa ? normalizarCapa(capa) : blankUser();
}
/** Guarda la capa. Un PUT a la vez y siempre con el último estado: si llegan cambios
 *  mientras uno viaja, sale uno más al terminar. Un error queda a la vista con un botón
 *  para reintentar, y cerrar la ventana con algo sin guardar pide confirmación.
 *  rev: la revisión de la capa que tiene esta ventana. Si otra guardó en el medio, el servidor no escribe y responde 409
 *  (conflicto): esta ventana no guarda más y pide recargar (#56). copia: el próximo guardado reemplaza la capa entera
 *  (importar, borrar todo) y el servidor copia antes la que había. */
const GUARDADO = { enCurso: false, pendiente: false, error: null, rev: null, conflicto: false, copia: false };
function saveUser () {
  if (GUARDADO.conflicto) return;
  if (GUARDADO.enCurso) { GUARDADO.pendiente = true; return; }
  GUARDADO.enCurso = true; GUARDADO.pendiente = false;
  const headers = { 'X-MFF': '1', 'Content-Type': 'application/json', 'X-MFF-Rev': GUARDADO.rev };
  if (GUARDADO.copia) headers['X-MFF-Copia'] = '1';
  fetch('/api/capa', { method: 'PUT', headers, body: JSON.stringify(U) })
    .then(async r => {
      const c = await r.json();
      if (c.conflicto) { GUARDADO.conflicto = true; GUARDADO.pendiente = false; GUARDADO.error = null; return; }
      if (!r.ok) throw new Error(c.error || ('HTTP ' + r.status));
      GUARDADO.error = null; GUARDADO.rev = c.rev;
      if (headers['X-MFF-Copia']) GUARDADO.copia = false;
    })
    .catch(e => { GUARDADO.error = e.message; verificarServidor(); })
    .finally(() => { GUARDADO.enCurso = false; pintarAvisos(); if (GUARDADO.pendiente) saveUser(); });
}
window.addEventListener('beforeunload', (e) => {
  if (!GUARDADO.conflicto && (GUARDADO.enCurso || GUARDADO.pendiente || GUARDADO.error)) { e.preventDefault(); e.returnValue = ''; }
});

// ---- vistas derivadas (data.js + capa de usuario) ----
let CHARS = [], CHAR_BY_ID = {}, LISTS = [];
let CONSULTA = null;                   // última consulta de combinaciones de 3 (pestaña Equipos); se vacía en rebuild()
/** Arma las vistas con la capa. Devuelve si le hizo a la capa una conversión de una sola vez, que hay que guardar. */
function rebuild () {
  CONSULTA = null;
  _ROL.clear();
  _PUESTO_SC.clear();
  _ULTIMO.clear();
  const convertidas = convertirEdiciones();
  CHARS = CHARS_SEED.map(c => U.ediciones[c.id] ? conEdicion(c, U.ediciones[c.id]) : c).concat(U.charNew);
  CHAR_BY_ID = {}; CHARS.forEach(c => { CHAR_BY_ID[c.id] = c; });
  LISTS = TIERLISTS_SEED.concat(U.lists);
  return declararLideres() || convertidas;
}
// EDICIONES (#59). De un personaje del juego se guarda solo lo que cambiaste, y se aplica sobre los datos vigentes: un
// uniforme nuevo o un cambio de balance se ven igual. Una edición es { campos: {campo: valor}, uniformes: { editados:
// {id: {campo: valor}}, nuevos: [uniforme], quitados: [id] } }. Los campos son los que muestra el editor.
const CAMPOS_ED = ['name', 'c', 'f', 't', 'ins', 'race', 'gender', 'r', 'abilities', 'striker'], CAMPOS_ED_UNI = ['name', 'tier', 'cost'];
/** ¿El mismo valor? Los campos de texto del editor devuelven texto (el striker es un número) y las listas no tienen orden. */
function mismoValor (a, b) {
  const s = (x) => Array.isArray(x) ? x.slice().sort().join('|') : String(x == null ? '' : x);
  return s(a) === s(b);
}
function difCampos (campos, antes, ahora) {
  return Object.fromEntries(campos.filter(k => !mismoValor(antes[k], ahora[k])).map(k => [k, ahora[k]]));
}
/** Lo que `ch` cambia del personaje de los datos, o null si no cambia nada. */
function edicionDe (seed, ch) {
  const editados = {};
  for (const u of seed.uniforms) {
    const x = ch.uniforms.find(y => y.id === u.id), d = x ? difCampos(CAMPOS_ED_UNI, u, x) : {};
    if (Object.keys(d).length) editados[u.id] = d;
  }
  const campos = difCampos(CAMPOS_ED, seed, ch);
  const nuevos = ch.uniforms.filter(x => !seed.uniforms.some(u => u.id === x.id));
  const quitados = seed.uniforms.filter(u => !ch.uniforms.some(x => x.id === u.id)).map(u => u.id);
  return Object.keys(campos).length || Object.keys(editados).length || nuevos.length || quitados.length
    ? { campos, uniformes: { editados, nuevos, quitados } } : null;
}
function conEdicion (seed, e) {
  const { editados, nuevos, quitados } = e.uniformes;
  return Object.assign({}, seed, e.campos, { uniforms: seed.uniforms.filter(u => !quitados.includes(u.id))
    .map(u => editados[u.id] ? Object.assign({}, u, editados[u.id]) : u).concat(nuevos) });
}
/** Hasta la 1.0.66 la capa guardaba (charEdits) el personaje editado entero, congelado: se convierte una vez a lo que
 *  cambia de los datos de hoy, y Tus personajes dice cuáles fueron. No se puede saber si un uniforme que falta lo quitaste
 *  vos o salió después: queda a la vista. La de un personaje que no está en los datos espera a que esté. */
function convertirEdiciones () {
  const viejas = CHARS_SEED.filter(c => U.charEdits && U.charEdits[c.id]);
  for (const c of viejas) {
    const e = edicionDe(c, U.charEdits[c.id]);
    if (e) { e.uniformes.quitados = []; U.ediciones[c.id] = e; }
    delete U.charEdits[c.id];
  }
  if (U.charEdits && !Object.keys(U.charEdits).length) delete U.charEdits;
  if (viejas.length) ui.avisoEdiciones = viejas.map(c => c.name);
  return viejas.length > 0;
}
// LÍDER DECLARADO: una de las posiciones es la del líder, declarado como tal para el cálculo de estadísticas. Cada
// equipo guardado lleva su líder (lider: la clave de un integrante), y todo lo que se calcula del equipo (la sinergia,
// lo que le llega a cada uno, los C.T.P., cómo entraría otro) usa ese.
// Los equipos guardados antes de la 1.0.25 no lo traen: se les declara el que mostraba su tarjeta (el de la sinergia de
// la app; sin ningún liderazgo que sume, el primero en orden canónico) y Equipos dice cuáles fueron. Devuelve si hubo
// alguno, para guardarlo.
function declararLideres () {
  const sin = [];
  for (const tt of U.teams) {
    if (tt.lider) continue;
    const { vs } = integrantes(tt.members), l = liderDe(vs, null) || vs[0];
    if (!l) continue;                  // ninguno está en los datos: su tarjeta lo dice
    tt.lider = l.key; sin.push(tt.name);
  }
  if (sin.length) ui.avisoLideres = sin;
  return sin.length > 0;
}
/** Los integrantes de un equipo guardado, un favorito o la mesa (claves): { vs: los que están en los datos, faltan: las
 *  claves de los que no (el personaje o ese uniforme ya no está) }. Es el único lugar que los resuelve (#58). */
function integrantes (claves) {
  const vs = [], faltan = [];
  for (const k of claves) {
    const [cid, uid] = k.split('::'), ch = CHAR_BY_ID[cid];
    if (ch && (uid === 'base' || findUniform(ch, uid))) vs.push(variant(cid, uid)); else faltan.push(k);
  }
  return { vs, faltan };
}
/** Cómo se nombra a un integrante que ya no está: el personaje, si sigue, o su clave. */
function nombreAusente (k) {
  const ch = CHAR_BY_ID[k.split('::')[0]];
  return ch ? t('tm_falta_uni').replace('{x}', ch.name) : k;
}
function faltanHtml (faltan) {
  return faltan.length ? `<div class="avisoeq">⚠ ${h(t('tm_falta').replace('{x}', faltan.map(nombreAusente).join(' · ')))}</div>` : '';
}
/** El líder declarado de un equipo guardado, entre sus integrantes (vs). Si ya no está en los datos, el que lideraría
 *  de los que quedan (la tarjeta dice quién falta); null si no queda ninguno. */
function liderEquipo (tt, vs) { return vs.find(x => x.key === tt.lider) || liderDe(vs, null) || vs[0] || null; }
/** Guarda y redibuja. Primero arma las vistas: una capa con la que no se pueden armar no se guarda. */
function commit () { rebuild(); saveUser(); render(); }
/** La dirección de una imagen: la tuya, si subiste una (solo una imagen incluida en la capa), o la de los datos. */
function imgUrl (id) { const mia = U.images[id]; return (mia && IMAGEN_CAPA.test(mia) ? mia : IMAGES_SEED[id]) || ''; }
function listById (id) { return LISTS.find(l => l.id === id) || null; }
/** Nombre de la lista en el idioma activo. Las listas propias solo tienen uno. */
function listName (l) { return l ? ((LANG === 'en' && l.nameEn) || l.name) : ''; }
function rowsOf (list) { return (list && list.rows && list.rows.length) ? list.rows : DEFAULT_ROWS; }
/** Las listas se muestran agrupadas: las cinco principales de thanosvibs (general,
 *  soportes y las de modo), el resto de las que publica la comunidad, y las propias. */
const GRUPOS_LISTA = [['principal', 'tl_g_main'], ['comunidad', 'tl_g_community'], ['propia', 'tl_g_own']];
function listasAgrupadas () {
  return GRUPOS_LISTA.map(([g, k]) => ({ g, k, ls: LISTS.filter(l => (l.group || 'propia') === g) }))
                     .filter(x => x.ls.length);
}
/** Plantillas de filas para las listas propias. Los rótulos quedan en el idioma en que
 *  se creó la lista: después son del usuario y se editan como cualquier fila. */
const PLANTILLAS = [
  { id:'rango',    k:'tp_rank',      filas: () => ['S', 'A', 'B', 'C', 'D'] },
  { id:'rangomas', k:'tp_rank_plus', filas: () => ['SS', 'S', 'A', 'B', 'C', 'D'] },
  { id:'uso',      k:'tp_role',      filas: () => [t('tp_r_lead'), t('tp_r_main'), t('tp_r_support'), t('tp_r_striker')] },
  { id:'ctp',      k:'tp_ctp',       filas: () => CTPS.map(ctpNomCorto) },
  { id:'vacia',    k:'tp_empty',     filas: () => [t('tp_new_row')] },
];
function filasDePlantilla (id) {
  const p = PLANTILLAS.find(x => x.id === id) || PLANTILLAS[0];
  const base = Date.now();
  return p.filas().map((label, i) => ({ id: 'f-' + base + '-' + i, label }));
}
function esPropia (list) { return !!list && U.lists.some(l => l.id === list.id); }
/** Qué se ubica en una lista. Las importadas son siempre de personajes; las propias
 *  pueden ser de C.T.P.s, de artefactos o de tus equipos. */
const TIPOS_LISTA = [['personajes', 'tk_chars'], ['ctp', 'tk_ctp'], ['artefacto', 'tk_art'], ['equipo', 'tk_team']];
function tipoLista (list) { return (list && list.kind) || 'personajes'; }
/** Personaje del roster cuyo retrato base es p (los artefactos vienen por retrato). */
function charDeRetrato (p) { return CHARS.find(c => c.p === p) || null; }
/** Entradas ubicables en una lista: {key, nom, sub, img} y, si es un personaje, su variante. */
function itemsDeLista (list) {
  switch (tipoLista(list)) {
    case 'ctp': return CTPS.map(c => ({ key: 'ctp:' + c.id, nom: ctpNombre(c), sub: '', img: imgUrl('ctp-' + c.id) }));
    case 'artefacto': return ARTES.map(a => { const ch = charDeRetrato(a.p);
      return { key: 'art:' + a.p, nom: a.name, sub: ch ? ch.name : a.p, cid: ch && ch.id,
               img: imgUrl('art-' + a.p) || (ch ? imgUrl('portrait-' + ch.id) : '') }; });
    case 'equipo': return U.teams.map(eq => { const { vs, faltan } = integrantes(eq.members);
      return { key: 'eq:' + eq.id, nom: eq.name, sub: vs.map(fullLabel).concat(faltan.map(nombreAusente)).join(' + '),
               img: vs[0] ? imgUrl('portrait-' + vs[0].id) : '' }; });
    default: return allVariants().map(v => ({ key: v.key, nom: v.name, sub: v.uid ? v.sub : '', v,
                                              img: imgUrl('portrait-' + v.id) }));
  }
}
/** Asignaciones efectivas de una lista: las de data.js con los cambios del usuario encima. */
function assignOf (listId) {
  const out = Object.assign({}, ASSIGN_SEED[listId] || {});
  const mine = U.assign[listId] || {};
  for (const k in mine) { if (mine[k] === REMOVED) delete out[k]; else out[k] = mine[k]; }
  return out;
}
/** Filas en las que está una entrada (vacío si no está ubicada). Una entrada puede
 *  estar en varias filas de la misma lista: muchas listas son por categoría. Lee la
 *  entrada sola (lo mismo que assignOf(listId)[key], sin copiar la lista entera). */
function filasDe (listId, key) {
  const mia = (U.assign[listId] || {})[key];
  if (mia === REMOVED) return [];
  return mia || (ASSIGN_SEED[listId] || {})[key] || [];
}
/** Deja una entrada en exactamente estas filas, en el orden de la lista. Sin filas queda
 *  sin ubicar: en una importada eso es una marca explícita (REMOVED) sobre la fuente. */
function setFilas (listId, key, filas) {
  const orden = rowsOf(listById(listId)).map(r => r.id);
  const limpias = [...new Set(filas)].filter(r => orden.includes(r)).sort((a, b) => orden.indexOf(a) - orden.indexOf(b));
  U.assign[listId] = U.assign[listId] || {};
  if (limpias.length) U.assign[listId][key] = limpias;
  else if ((ASSIGN_SEED[listId] || {})[key]) U.assign[listId][key] = REMOVED;
  else delete U.assign[listId][key];
  commit();
}

// ============================================================================
// IDIOMA
// ============================================================================
// Una sola tabla con los dos idiomas por clave: así es imposible que una cadena
// exista en uno y falte en el otro. El vocabulario del dominio (clases, roles,
// slots, etiquetas) viaja en data.js, generado por el mismo pipeline que lo tradujo.
const VOCAB_EN = window.MFF_VOCAB_EN || {};
const T = {
  nav_roster:        { es:'Personajes', en:'Characters' },
  nav_tierlists:     { es:'Tier lists',          en:'Tier lists' },
  nav_teams:         { es:'Equipos',             en:'Teams' },
  nav_modes:         { es:'Modos',               en:'Modes' },
  nav_referencia:    { es:'Referencia', en:'Reference' },
  nav_secciones:     { es:'Secciones', en:'Sections' },
  nav_menu_t:        { es:'Ajustes, ayuda, recorrido e idioma', en:'Settings, help, tour and language' },
  ref_objetos:       { es:'C.T.P., ISO-8, bendiciones de Odín, emblemas, J.A.R.V.I.S. y cromos: qué hace cada uno y cómo se consigue.',
                       en:'C.T.P., ISO-8, Odin\'s Blessings, emblems, J.A.R.V.I.S. and cards: what each one does and how to get it.' },
  ref_guia:          { es:'Qué hacer primero, cómo se sube un personaje y en qué gastar.', en:'What to do first, how to grow a character and what to spend on.' },
  ref_glosario:      { es:'Qué quiere decir cada efecto, con el término del juego en español y las dudas entre idiomas.',
                       en:'What each effect means, with the game\'s own term and the doubts between languages.' },
  ref_historico:     { es:'Qué cambió en cada versión del juego y a quién le tocó.', en:'What changed in each game version and who it affected.' },
  f_versiones:       { es:'Versiones', en:'Versions' },
  f_vista:           { es:'Cómo se ven', en:'How they look' },
  md_todo:           { es:'Todo lo que dicen las guías', en:'Everything the guides say' },
  md_cortan:         { es:'Al jefe lo cortan: {x}', en:'What interrupts the boss: {x}' },
  tl_cuantos:        { es:'{n} en la fila', en:'{n} in the row' },
  tl_cuantos_1:      { es:'1 en la fila', en:'1 in the row' },
  md_title:          { es:'Modos de juego',      en:'Game modes' },
  md_note:           { es:'Qué da cada modo, cómo armar el equipo y con quién. Todo sale de fuentes citadas: donde no hay fuente, no se afirma.',
                       en:'What each mode gives, how to build the team and with whom. Everything comes from cited sources: where there is none, nothing is claimed.' },
  md_guide:          { es:'Guía de thanosvibs', en:'thanosvibs guide' },
  md_guide_old:      { es:'hay versión nueva:',  en:'new version out:' },
  md_guide_old_t:    { es:'El contenido curado se escribió sobre una versión anterior de la guía: puede haber recomendaciones desactualizadas.',
                       en:'The curated content was written on an earlier guide version: some recommendations may be outdated.' },
  md_f_diario:       { es:'Diario',              en:'Daily' },
  md_f_semanal:      { es:'Semanal',             en:'Weekly' },
  md_f_siempre:      { es:'Siempre abierto',     en:'Always open' },
  md_f_evento:       { es:'Por evento',          en:'Event only' },
  md_team:           { es:'Equipo',              en:'Team' },
  md_source:         { es:'Fuente',              en:'Source' },
  md_recs:           { es:'Personajes recomendados', en:'Recommended characters' },
  md_no_list:        { es:'Ninguna lista publicada cubre este modo.', en:'No published list covers this mode.' },
  md_see_list:       { es:'Ver lista',           en:'Open list' },
  md_guide_mentions: { es:'Mencionados en la guía', en:'Mentioned in the guide' },
  md_guide_mentions_note:{ es:'(derivado: la guía nombra el modo al hablar de ellos)', en:'(derived: the guide names the mode when talking about them)' },
  md_cancel_read:    { es:'En cada integrante, "Parálisis: 1/4" quiere decir que sus skills 1 y 4 aplican parálisis (6 = la definitiva).',
                       en:'On each member, "Paralyze: 1/4" means their skills 1 and 4 apply Paralyze (6 = the ultimate).' },
  md_day:            { es:'Día del ciclo', en:'Day of the cycle' },
  md_day_note:       { es:'Ciclo de {n} días. La fuente no dice qué día es hoy: elegilo mirando el juego.',
                       en:'{n}-day cycle. The source does not say which day is today: pick it from the game.' },
  md_no_restr:       { es:'sin restricción',     en:'no restriction' },
  md_no_teams:       { es:'La fuente no recomienda equipos para este día.', en:'The source recommends no teams for this day.' },
  md_added:          { es:'agregado en',         en:'added in' },
  md_r_lead:         { es:'Líder',               en:'Lead' },
  md_r_dps:          { es:'DPS',                 en:'DPS' },
  md_r_leaddps:      { es:'Líder y DPS',         en:'Lead and DPS' },
  md_r_support:      { es:'Soporte',             en:'Support' },
  md_ctps:           { es:'C.T.P. recomendados', en:'Recommended C.T.P.s' },
  md_reforged:       { es:'Reforjado',           en:'Reforged' },
  md_builds:         { es:'Armado según el tipo de modo', en:'Build by mode type' },
  md_builds_note:    { es:'Reglas generales de la guía, cruzadas con la wiki. La ficha de cada personaje las aplica a su tipo de ataque.',
                       en:"General rules from the guide, cross-checked with the wiki. Each character's sheet applies them to its attack type." },
  md_urus:           { es:'Urus',                en:'Urus' },
  md_uru_pvp:        { es:'PvP: igual dos urus de ataque por pieza y priorizar la recarga; después PG, o esquiva en personajes de esquiva.',
                       en:'PvP: still two attack Urus per gear and prioritise Skill Cooldown; then HP, or Dodge for Dodge-heavy characters.' },
  md_gear4:          { es:'Opción de la 4.ª pieza de equipo', en:'4th gear option' },
  md_obelisk:        { es:'Equipo personalizado (obelisco)', en:'Custom gear (Obelisk)' },
  md_uni_opts:       { es:'Opciones de uniforme', en:'Uniform options' },
  md_own_attack:     { es:'el ataque del personaje', en:"the character's attack" },
  iso_blanca:        { es:'blanca',              en:'white' },
  iso_roja:          { es:'roja',                en:'red' },
  iso_azul:          { es:'azul',                en:'blue' },
  iso_verde:         { es:'verde',               en:'green' },
  iso_naranja:       { es:'naranja',             en:'orange' },
  iso_amarilla:      { es:'amarilla',            en:'yellow' },
  iso_violeta:       { es:'violeta',             en:'purple' },
  iso_caos:          { es:'caos',                en:'chaos' },
  us_in_n_lists:     { es:'está en {n} de {t}',  en:'in {n} of {t}' },
  us_atk_note:       { es:'Derivado de sus skills activas: el stat con el que escala su % de daño. Define qué urus y qué piedras ISO le sirven.',
                       en:'Derived from its active skills: the stat its damage % scales with. It decides which Urus and ISO stones suit it.' },
  us_atk_none:       { es:'Sus skills activas no hacen daño.', en:'Its active skills deal no damage.' },
  at_fisico:         { es:'Ataque físico',       en:'Physical Attack' },
  at_energia:        { es:'Ataque de energía',   en:'Energy Attack' },
  at_vida:           { es:'PG (su daño escala con los PG)', en:'HP (its damage scales with HP)' },
  at_mixto:          { es:'Mixto',               en:'Mixed' },
  us_sup_none:       { es:'thanosvibs no le lista efectos de líder ni de soporte a este retrato.',
                       en:'thanosvibs lists no lead or support effects for this portrait.' },
  us_otorga:         { es:'Su Leader Skill da un poder que ninguna fuente publica («Give Power»: la API no dice qué otorga ni por cuánto tiempo).',
                       en:'Its Leader Skill grants a power no source publishes ("Give Power": the API does not say what it grants or for how long).' },
  sp_leader:         { es:'Liderazgo',           en:'Leadership' },
  sp_leader2:        { es:'Liderazgo (secundario)', en:'Leadership (Secondary)' },
  sp_passive:        { es:'Pasiva 4★',           en:'4★ Passive' },
  sp_passive2:       { es:'Pasiva 4★ (secundaria)', en:'4★ Passive (Secondary)' },
  sp_t2:             { es:'Pasiva de Tier-2',    en:'Tier-2 Passive' },
  sp_t22:            { es:'Pasiva de Tier-2 (secundaria)', en:'Tier-2 Passive (Secondary)' },
  sp_uniform:        { es:'Efecto de uniforme',  en:'Uniform Effect' },
  sp_uniform2:       { es:'Efecto de uniforme (secundario)', en:'Uniform Effect (Secondary)' },
  sp_artifact:       { es:'Skill exclusiva del artefacto', en:'Artifact Exclusive Skill' },
  sp_inst:           { es:'del instinto total',  en:'of total Instinct' },
  sp_cap:            { es:'acumula hasta',       en:'stacks up to' },
  sp_all:            { es:'Sin restricción',     en:'No restriction' },
  sp_applies:        { es:'Aplica a',            en:'Applies to' },
  sp_corrected:      { es:'Corregido: la fuente dice', en:'Corrected: the source says' },
  sp_r_Ability:      { es:'habilidad',           en:'ability' },
  sp_r_Type:         { es:'clase',               en:'class' },
  sp_r_Allies:       { es:'raza',                en:'race' },
  sp_r_Side:         { es:'bando',               en:'side' },
  sp_r_Character:    { es:'personaje',           en:'character' },
  sp_cd:             { es:'recarga',             en:'cooldown' },
  sp_req:            { es:'Requiere',            en:'Requires' },
  sp_notable:        { es:'Notable',             en:'Notable' },
  sp_notable_t:      { es:'thanosvibs lo marca como notable', en:'thanosvibs marks it as notable' },
  sp_est:            { es:'a {n}★',              en:'at {n}★' },
  sp_src_api:        { es:'según la skill del juego', en:'per the game skill' },
  sk_juego:          { es:'según el juego',      en:'per the game' },
  sk_juego_t:        { es:'La API de thanosvibs publica otra cosa para esta skill: va lo que muestra el juego. Fuente: {f}.',
                       en:'The thanosvibs API publishes something else for this skill: this is what the game shows. Source: {f}.' },
  sp_src_api_t:      { es:'Leads & Supports no publica este liderazgo o soporte: sale de la skill de la API de skills de thanosvibs.',
                       en:'Leads & Supports does not publish this leadership or support: it comes from the skill in the thanosvibs skills API.' },
  sp_src_otorga_t:   { es:'Leads & Supports no publica este liderazgo: sale de la Leader Skill de la API de skills de thanosvibs, que no dice qué otorga su «Give Power»; eso lo dice la ficha del juego.',
                       en:'Leads & Supports does not publish this leadership: it comes from the Leader Skill in the thanosvibs skills API, which does not say what its "Give Power" grants; the in-game profile does.' },
  sp_np:             { es:'Buena elección para empezar (thanosvibs)', en:'New player pick (thanosvibs)' },
  us_guide:          { es:'En la guía de principiantes', en:"In the Beginner's Guide" },
  us_guide_none:     { es:'La guía no lo nombra en sus secciones de personajes.', en:'The guide does not name it in its character sections.' },
  us_obelisk:        { es:'Obelisco',            en:'Obelisk' },
  us_cancels:        { es:'Controles que aplica (cortan a los jefes):', en:'Controls it applies (they cancel the bosses):' },
  us_cancels_none:   { es:'No aplica ninguno de los controles que cortan a los jefes de {m}.',
                       en:'It applies none of the controls that cancel {m} bosses.' },
  us_cancels_ni:     { es:' ni de ',             en:' or ' },
  us_equipos:        { es:'Cómo se arma un equipo, según la guía', en:'How a team is built, per the guide' },
  us_equipos_tema:   { es:'Equipos temáticos',   en:'Themed teams' },
  us_abx_teams:      { es:'Equipos recomendados que lo incluyen:', en:'Recommended teams that include it:' },
  us_abx_none:       { es:'No está en los equipos recomendados.', en:'Not in the recommended teams.' },
  us_day:            { es:'Día',                 en:'Day' },
  ar_title:          { es:'Cómo armarlo',        en:'How to build it' },
  ar_note:           { es:'El C.T.P. que le asignan las fuentes, su artefacto, el ISO-8 y el obelisco de la guía de armado, las opciones del uniforme y las reglas generales de la guía de principiantes aplicadas a su tipo de ataque.',
                       en:'The C.T.P. the sources assign it, its artifact, the building guide’s ISO-8 and Obelisk, the uniform’s options and the Beginner’s Guide general rules applied to its attack type.' },
  ar_more:           { es:'Reglas completas en Modos ↓', en:'Full rules in Modes ↓' },
  ar_rules:          { es:'Reglas generales de la guía para su tipo de ataque: ISO-8 y urus',
                       en:'General guide rules for its attack type: ISO-8 and urus' },
  ar_ctp_nolist:     { es:'No está en esa lista.', en:'Not in that list.' },
  ar_ctp_noimport:   { es:'Esa lista no está entre las importadas: sincronizá las tier lists.', en:'That list is not among the imported ones: sync the tier lists.' },
  ar_ctp_guide:      { es:'Sugeridos por la guía de principiantes:', en:"Suggested by the Beginner's Guide:" },
  ar_iso_pve:        { es:'PvE: uno de los {n} sets de ataque.', en:'PvE: one of the {n} Attack sets.' },
  ar_uru_fisico:     { es:'Urus de ataque físico.', en:'Physical Attack Urus.' },
  ar_uru_energia:    { es:'Urus de ataque de energía.', en:'Energy Attack Urus.' },
  ar_uru_vida:       { es:'Su daño escala con los PG: la guía no da una regla de urus para este caso (sí dice que para estos personajes los PG importan).',
                       en:'Its damage scales with HP: the guide gives no Uru rule for this case (it does say HP matters for these characters).' },
  ar_uru_mixto:      { es:'Pega con ataque físico y de energía: la guía no da una regla de urus para este caso.',
                       en:'It hits with both Physical and Energy Attack: the guide gives no Uru rule for this case.' },
  ar_uru_ninguno:    { es:'Sus skills activas no hacen daño: la regla de urus de ataque no aplica.',
                       en:'Its active skills deal no damage: the attack Uru rule does not apply.' },
  ar_art:            { es:'Artefacto',           en:'Artifact' },
  sk_artefacto:      { es:'Pasiva de artefacto', en:'Artifact passive' },
  ar_art_none:       { es:'thanosvibs no le lista artefacto exclusivo.', en:'thanosvibs lists no exclusive artifact for it.' },
  ar_score_t:        { es:'Puntaje de thanosvibs, de 0 a 3', en:'thanosvibs score, 0 to 3' },
  ar_sin_puntaje:    { es:'sin puntaje todavía',  en:'no score yet' },
  pr_tag:            { es:'propio',              en:'own' },
  pr_t:              { es:'Contenido propio: cargado de las notas del juego antes de que thanosvibs lo publique, o distinto de lo que publica (manda lo propio; docs/AUDITORIA.md, sección 13). Fuente: {f}.',
                       en:'Own content: loaded from the game notes before thanosvibs publishes it, or different from what it publishes (own content wins; docs/AUDITORIA.md, section 13). Source: {f}.' },
  ar_since:          { es:'desde la',            en:'since' },
  ar_nodata:         { es:'sin dato',            en:'no data' },
  ar_nodata_t:       { es:'La fuente no trae este valor para este nivel de estrellas.', en:'The source has no value for this star level.' },
  ar_obtain:         { es:'Cómo se consigue',    en:'How to get it' },
  ar_corregida:      { es:'Corregida con el juego: thanosvibs dice «{tv}».', en:'Corrected with the game: thanosvibs says "{tv}".' },
  ga_title:          { es:'Guía de armado de Cynicalex', en:"Cynicalex's Character Building Guide" },
  ga_none:           { es:'La guía de armado no lo incluye.', en:'The building guide does not include it.' },
  ga_best_uni:       { es:'Mejor uniforme:',     en:'Best uniform:' },
  ga_this_uni:       { es:'el que estás viendo', en:'the one you are viewing' },
  ga_tier:           { es:'Su tier list:',       en:'Its tier list:' },
  ga_acq:            { es:'Cómo se consigue:',   en:'How to get it:' },
  ga_unknown:        { es:'La app no interpreta este valor de la guía: va tal cual.', en:'The app does not interpret this guide value: shown as is.' },
  ga_rot:            { es:'Rotación de proc',    en:'Proc rotation' },
  ga_rotc:           { es:'Rotación con su mejor C.T.P.', en:'Best C.T.P. rotation' },
  ga_proc:           { es:'Skill de proc / frenesí', en:'Proc / Frenzy skill' },
  ga_rot_none:       { es:'La guía de armado no le da rotación.', en:'The building guide gives it no rotation.' },
  ga_rot_legend:     { es:'Notación de la guía de armado', en:"Building guide's notation" },
  ga_ctp_title:      { es:'Según la guía de armado de Cynicalex:', en:"Per Cynicalex's building guide:" },
  ga_ctp_none:       { es:'La guía de armado no le asigna C.T.P.', en:'The building guide assigns it no C.T.P.' },
  ga_ctp_mejor:      { es:'Mejor',               en:'Best' },
  ga_ctp_segundo:    { es:'2.º mejor',           en:'2nd best' },
  ga_ctp_pve:        { es:'Meta PvE',            en:'PvE meta' },
  ga_ctp_pve_alt:    { es:'Fuera del meta PvE',  en:'PvE off-meta' },
  ga_ctp_pvp:        { es:'Meta PvP',            en:'PvP meta' },
  ga_ctp_pvp_alt:    { es:'Fuera del meta PvP',  en:'PvP off-meta' },
  ga_ctp_notes:      { es:'Notas de la guía sobre C.T.P.', en:"The guide's C.T.P. notes" },
  ctp_eq_title_abx:  { es:'C.T.P. en Batalla de alianza, según la guía de armado', en:'C.T.P. in Alliance Battle, per the build guide' },
  ctp_abx_alt:       { es:'o, en su lugar,',    en:'or, instead,' },
  md_abx_ctp:        { es:'C.T.P. de estos equipos:', en:'C.T.P. for these teams:' },
  ctp_eq_title:      { es:'C.T.P. recomendados: {a} · {b} · Ideal CTP List', en:'Recommended C.T.P.: {a} · {b} · Ideal CTP List' },
  ctp_rec_title:     { es:'Recomendado, en cada contexto (lo mismo que dicen sus tarjetas de equipo): lo que dice la guía de armado de Cynicalex y lo que dice la Ideal CTP List (de la comunidad, en thanosvibs), cada uno con su fuente. Pueden no coincidir.',
                       en:'Recommended, in each context (what its team cards say): what Cynicalex\'s building guide says and what the Ideal CTP List (community, on thanosvibs) says, each with its source. They may disagree.' },
  ctp_ideal_col:     { es:'Ideal CTP List',      en:'Ideal CTP List' },
  ctp_sin_ideal:     { es:'La Ideal CTP List no lo tiene (ni a otro uniforme del personaje).', en:'The Ideal CTP List does not have it (nor another uniform of the character).' },
  ctp_sin_armado:    { es:'La guía de armado no le da uno en este contexto.', en:'The building guide gives none in this context.' },
  ctp_ctx_sin:       { es:'Sin contexto',        en:'No context' },
  ctp_ctx_pvp:       { es:'PvP',                 en:'PvP' },
  ctp_ctx_pve:       { es:'PvE',                 en:'PvE' },
  ctp_sin_col:       { es:'La guía de armado no le da uno en esta columna.', en:'The building guide gives none in this column.' },
  ctp_not_worth:     { es:'Ninguno: no vale la pena («Not worth»)', en:'None: not worth it («Not worth»)' },
  ga_eq_other:       { es:'Con un uniforme al lado del nombre, la recomendación es para ese (el que tiene la fuente), no para el que lleva en este equipo.',
                       en:'A uniform next to the name means the recommendation is for that one (the one the source has), not the one used in this team.' },
  ga_art:            { es:'¿Necesita artefacto? Según la guía de armado:', en:'Needs an artifact? Per the building guide:' },
  ga_iso_title:      { es:'ISO-8 y obelisco',    en:'ISO-8 and Obelisk' },
  ga_iso:            { es:'Set de ISO-8:',       en:'ISO-8 set:' },
  ga_obelisk:        { es:'Obelisco (SL/AC):',   en:'Obelisk (SL/AC):' },
  op_note:           { es:'Cada opción se habilita teniendo el uniforme de su fila; debajo, el stat que conviene elegir según la guía de principiantes.',
                       en:'Each option unlocks by owning the uniform in its row; below it, the stat worth picking per the Beginner’s Guide.' },
  op_base:           { es:'El uniforme base no tiene opciones: elegí un uniforme arriba.', en:'The base uniform has no options: pick a uniform above.' },
  op_none:           { es:'thanosvibs no le lista opciones a este uniforme.', en:'thanosvibs lists no options for this uniform.' },
  ru_title:          { es:'Hoja de ruta',        en:'Roadmap' },
  ru_note:           { es:'Los pasos de la guía para esta variante, según su tier máximo y si sube a Tier-3 o trasciende. Marcá hasta dónde llegaste con el personaje: queda guardado en tu capa.',
                       en:'The guide’s steps for this variant, by its max tier and whether it goes Tier-3 or Transcends. Mark how far you got with the character: it is saved in your layer.' },
  ru_done:           { es:'Hecho hasta acá',     en:'Done up to here' },
  ru_undo:           { es:'Desmarcar',           en:'Unmark' },
  ru_this_t3:        { es:'Esta variante sube a Tier-3.', en:'This variant goes to Tier-3.' },
  ru_this_tp:        { es:'Esta variante trasciende su Potencial (no tiene Tier-3).', en:'This variant Transcends its Potential (it has no Tier-3).' },
  ru_no_t3:          { es:'Esta variante no tiene Tier-3 ni Trascendencia: su techo es Tier-2.', en:'This variant has neither Tier-3 nor Transcendence: Tier-2 is its ceiling.' },
  ru_no_t4:          { es:'Esta variante no tiene Tier-4.', en:'This variant has no Tier-4.' },
  ru_notes:          { es:'Notas de la guía',    en:'Guide notes' },
  cap_title:         { es:'Topes de stats',      en:'Stat caps' },
  cap_note:          { es:'Poné lo que muestra la pantalla de stats del juego y, si querés, lo que suman los potenciadores con duración de sus skills (esa pantalla no los muestra). Se guarda por personaje en tu capa.',
                       en:'Enter what the in-game stats page shows and, optionally, what the timed buffs from its skills add (that page does not show them). Saved per character in your layer.' },
  cap_stat:          { es:'Stat',                en:'Stat' },
  cap_cap:           { es:'Tope',                en:'Cap' },
  cap_val:           { es:'Pantalla %',          en:'Stats page %' },
  cap_buff:          { es:'+ potenciadores %',           en:'+ buffs %' },
  cap_state:         { es:'Estado',              en:'Status' },
  cap_short:         { es:'faltan {n}%',         en:'{n}% short' },
  cap_ok:            { es:'en el tope',          en:'capped' },
  cap_over:          { es:'pasado por {n}%: sobra', en:'over by {n}%: wasted' },
  cap_base:          { es:'arranca en {n}%',     en:'starts at {n}%' },
  cap_none:          { es:'Sin tope:',           en:'No cap:' },
  vf_title:          { es:'Verificación entre fuentes', en:'Cross-source check' },
  vf_tag:            { es:'{n} diferencias entre fuentes', en:'{n} source differences' },
  vf_tag_1:          { es:'1 diferencia entre fuentes', en:'1 source difference' },
  vf_resumen:        { es:'Skills de este uniforme contra la wiki — coinciden: {ok} · difieren: {d} · no están en la wiki: {nd}.',
                       en:'Skills of this uniform against the wiki — match: {ok} · differ: {d} · not on the wiki: {nd}.' },
  vf_sin_dif:        { es:'Nada distinto entre lo que se pudo contrastar.', en:'Nothing differs in what could be checked.' },
  vf_nota:           { es:'La app muestra thanosvibs; una diferencia es para revisar en el juego (la wiki suele estar vieja), no un error confirmado. Informe completo:',
                       en:'The app shows thanosvibs; a difference is something to check in-game (the wiki is often outdated), not a confirmed error. Full report:' },
  vf_dano:           { es:'daño {a}% en thanosvibs, {w}% en la wiki', en:'damage {a}% on thanosvibs, {w}% on the wiki' },
  vf_cd:             { es:'recarga {a} s en thanosvibs, {w} s en la wiki', en:'cooldown {a} s on thanosvibs, {w} s on the wiki' },
  vf_atk:            { es:'Tipo de ataque: {a} según sus skills; el infobox de la wiki dice {w}', en:'Attack type: {a} per its skills; the wiki infobox says {w}' },
  vf_inst:           { es:'Instinto: {a} en thanosvibs (el que usa la app); la wiki dice {w}', en:'Instinct: {a} in thanosvibs (the one the app uses); the wiki says {w}' },
  vf_t4:             { es:'thanosvibs lo marca Tier-4 pero no trae su Striker Skill.', en:'thanosvibs marks it Tier-4 but has no Striker Skill for it.' },
  vf_s6:             { es:'thanosvibs le marca skill 6 ({v}) pero no trae la Definitiva.', en:'thanosvibs marks a 6th skill ({v}) but has no Ultimate for it.' },
  vf_art:            { es:'Artefacto a 6★: números solo en thanosvibs {a}; solo en la wiki {w}', en:'Artifact at 6★: numbers only on thanosvibs {a}; only on the wiki {w}' },
  vf_art_inc:        { es:'Artefacto: la fuente no trae todos los valores de {v}.', en:'Artifact: the source lacks some values at {v}.' },
  vf_type:           { es:'Clase: {a} en thanosvibs, {w} en la wiki', en:'Class: {a} on thanosvibs, {w} on the wiki' },
  vf_side:           { es:'Bando: {a} en thanosvibs, {w} en la wiki', en:'Side: {a} on thanosvibs, {w} on the wiki' },
  vf_gender:         { es:'Género: {a} en thanosvibs, {w} en la wiki', en:'Gender: {a} on thanosvibs, {w} on the wiki' },
  vf_allies:         { es:'Raza: {a} en thanosvibs, {w} en la wiki', en:'Race: {a} on thanosvibs, {w} on the wiki' },
  rot_title:         { es:'Rotaciones de skills', en:'Skill rotations' },
  rot_none:          { es:'thanosvibs no publica rotaciones para este uniforme.', en:'thanosvibs publishes no rotations for this uniform.' },
  rot_legend:        { es:'Cómo se leen',        en:'How to read them' },
  rot_other:         { es:'Hay rotaciones para:', en:'There are rotations for:' },
  nav_new_char:      { es:'+ Personaje',         en:'+ Character' },
  nav_settings:      { es:'Ajustes',             en:'Settings' },
  nav_glossary:      { es:'Glosario',            en:'Glossary' },
  nav_objetos:       { es:'Objetos',             en:'Items' },
  nav_guia:          { es:'Guía',                en:'Guide' },
  // La Guía (GUÍA, MFF_GUIA_CORTA): qué es cada parte de un punto y los enlaces.
  gu_marcas:         { es:'Para leer entera en pocos minutos. Cada punto dice de dónde sale: «Dato», del juego, con su fuente; «Criterio», una recomendación, y de quién; «mffguide · sin confirmar», un hecho que da solo esa guía de un jugador; «≠», dos fuentes que no coinciden, y van las dos. Los botones llevan a donde la app lo tiene; «Atrás» vuelve acá.',
                       en:'Meant to be read in full in a few minutes. Each point says where it comes from: «Fact», from the game, with its source; «View», a recommendation, and whose; «mffguide · unconfirmed», a fact only that player-made guide gives; «≠», two sources that disagree, and both are given. The buttons take you to where the app has it; «Back» returns here.' },
  gu_k_dato:         { es:'Dato',                en:'Fact' },
  gu_k_dato_t:       { es:'Un dato del juego, con su fuente', en:'A fact about the game, with its source' },
  gu_k_criterio:     { es:'Criterio de {x}',     en:'{x}\'s view' },
  gu_k_criterio_t:   { es:'Una recomendación, no un dato del juego', en:'A recommendation, not a fact about the game' },
  gu_de_thanosvibs:  { es:'thanosvibs',          en:'thanosvibs' },
  gu_de_app:         { es:'la app',              en:'the app' },
  gu_k_mg:           { es:'mffguide · sin confirmar', en:'mffguide · unconfirmed' },
  gu_k_mg_t:         { es:'Lo da solo mffguide.fyi, una guía hecha por un jugador que dice sacarlo de los archivos del juego: ninguna otra fuente lo confirma', en:'Only mffguide.fyi gives it, a player-made guide that says it comes from the game files: no other source confirms it' },
  gu_k_dif:          { es:'≠ no coinciden',      en:'≠ sources differ' },
  gu_k_dif_t:        { es:'Dos fuentes dicen cosas distintas: van las dos', en:'Two sources say different things: both are given' },
  gu_k_app:          { es:'En la app',           en:'In the app' },
  gu_cap:            { es:'captura {c}',         en:'screenshot {c}' },
  ob_tab_ctp:        { es:'C.T.P.',              en:'C.T.P.' },
  ob_tab_iso:        { es:'ISO-8',               en:'ISO-8' },
  ob_tab_odin:       { es:'Bendiciones de Odín', en:"Odin's Blessings" },
  ob_tab_emblemas:   { es:'Emblemas',            en:'Emblems' },
  ob_tab_jarvis:     { es:'J.A.R.V.I.S.',        en:'J.A.R.V.I.S.' },
  ob_tab_cromos:     { es:'Cromos',              en:'Cards' },
  ob_busca:          { es:'Buscar por nombre o por lo que da', en:'Search by name or by what it gives' },
  ob_n:              { es:'{n} de {total}',      en:'{n} of {total}' },
  ob_nada:           { es:'Nada cumple con lo elegido.', en:'Nothing matches what you chose.' },
  ob_como:           { es:'Cómo funciona',       en:'How it works' },
  ob_da:             { es:'Da',                  en:'Gives' },
  ob_stat:           { es:'Stat',                en:'Stat' },
  ob_ver:            { es:'Ver el detalle en Objetos', en:'See the details in Items' },
  ob_grado:          { es:'Grado',               en:'Grade' },
  ob_grado_normal:   { es:'Normal',              en:'Normal' },
  ob_grado_poderoso: { es:'Poderoso',            en:'Mighty' },
  ob_grado_brillante:{ es:'Brillante',           en:'Brilliant' },
  ob_ctp_title:      { es:'C.T.P.',              en:'C.T.P.' },
  ob_ctp_note:       { es:'Los C.T.P. que publica thanosvibs (y el de Ascenso, propio, de la nota del 14 de octubre de 2026), con sus opciones y los valores de cada grado: normal, poderoso y brillante (los dos reforjados). Elegí el grado arriba: los valores de todas las fichas pasan a ser los de ese grado. El grupo es el del ranking de la guía de principiantes de thanosvibs; para qué sirve, su descripción. Abajo de cada uno, a qué personajes se lo pone la guía de armado.',
                       en:'The C.T.P.s thanosvibs publishes (and the own Ascent one, from the October 14, 2026 notes), with their options and the values of each grade: normal, mighty and brilliant (the two reforged ones). Choose the grade above: every card shows that grade\'s values. The group is the ranking of thanosvibs\' beginner\'s guide; what it is for, its description. Under each one, which characters the build guide gives it to.' },
  ob_ctp_grupo:      { es:'Grupo',               en:'Group' },
  ob_ctp_g_pve:      { es:'PvE',                 en:'PvE' },
  ob_ctp_g_pvp:      { es:'PvP',                 en:'PvP' },
  ob_ctp_g_otros:    { es:'Otros',               en:'Other' },
  ob_ctp_g_inutil:   { es:'Inútil',              en:'Useless' },
  ob_ctp_g_sin:      { es:'Sin grupo en la guía', en:'Not in the guide' },
  ob_ctp_juego:      { es:'En el juego',         en:'In the game' },
  ob_ctp_fija:       { es:'Opción bloqueada',    en:'Locked option' },
  ob_ctp_reforja:    { es:'Opción de reforja',   en:'Reforge option' },
  ob_ctp_sin_reforja:{ es:'solo en poderoso y brillante: elegí uno de los dos arriba', en:'only on mighty and brilliant: choose one of them above' },
  ob_ctp_armado:     { es:'La guía de armado se lo pone a {n} personajes', en:'The build guide gives it to {n} characters' },
  ob_ctp_armado_n:   { es:'Guía de armado: {n}', en:'Build guide: {n}' },
  ob_ctp_armado_t:   { es:'A cuántos personajes se lo pone la guía de armado de Cynicalex, en alguna de sus columnas', en:'How many characters Cynicalex\'s build guide gives it to, in any of its columns' },
  ob_ctp_armado_nadie: { es:'La guía de armado no se lo pone a nadie.', en:'The build guide gives it to no one.' },
  ob_ctp_ver:        { es:'Ver sus opciones y valores en Objetos ›', en:'See its options and values in Items ›' },
  ob_ctp_sistema:    { es:'Los C.T.P. son equipo personalizado. Se reforjan con el mismo C.T.P. y un núcleo de reforja de C.T.P.: con éxito sale el poderoso y con superéxito el brillante, con estadísticas más altas; se pueden usar C.T.P. adicionales para aumentar el índice de superéxito. Solo se pueden reforjar C.T.P. determinados.',
                       en:'C.T.P.s are custom gear. They are reforged with the same C.T.P. and a C.T.P. Reforging Core: a success gives the Mighty one and a super success the Brilliant one, with higher stats; extra C.T.P.s raise the super success rate. Only certain C.T.P.s can be reforged.' },
  ob_iso_title:      { es:'ISO-8',               en:'ISO-8' },
  ob_iso_note:       { es:'Las piedras de ISO-8 (de la guía: color, nombre y qué stat conviene) y los sets de la tabla de la wiki, con sus piezas, lo que dan y su activación. thanosvibs no publica ISO-8. Los valores de la wiki no dicen a qué rango ni despertar corresponden.',
                       en:'The ISO-8 stones (from the guide: colour, name and which stat to roll) and the sets of the wiki\'s table, with their pieces, what they give and their activation. thanosvibs does not publish ISO-8. The wiki\'s values do not say which rank or awakening they belong to.' },
  ob_iso_npiezas:    { es:'Piezas',              en:'Pieces' },
  ob_iso_piezas:     { es:'{n} piezas',          en:'{n} pieces' },
  ob_iso_piedras:    { es:'Las piedras',         en:'The stones' },
  ob_iso_sets:       { es:'Los sets',            en:'The sets' },
  ob_iso_da:         { es:'Da',                  en:'Gives' },
  ob_iso_valores:    { es:'(los valores de la wiki, sin rango ni despertar)', en:'(the wiki\'s values, no rank or awakening given)' },
  ob_iso_act:        { es:'Activación',          en:'Activation' },
  ob_iso_guia:       { es:'La guía de principiantes lo propone para {m}.', en:'The beginner\'s guide suggests it for {m}.' },
  ob_iso_armado:     { es:'La guía de armado lo pone en «{c}»: {n} personajes.', en:'The build guide lists it under "{c}": {n} characters.' },
  ob_odin_title:     { es:'Bendiciones de Odín', en:"Odin's Blessings" },
  ob_odin_note:      { es:'Las bendiciones de Odín que publica thanosvibs: urus con dos stats, cada uno con su valor, el bono de amplificación y el total; su color, su forma y de dónde caen.',
                       en:"The Odin's Blessings thanosvibs publishes: Urus with two stats, each with its value, the amplification bonus and the total; their colour, shape and where they drop." },
  ob_odin_nom:       { es:'Bendición de Odín: {n}', en:"Odin's Blessing: {n}" },
  ob_odin_color:     { es:'Color',               en:'Colour' },
  ob_odin_forma:     { es:'Forma',               en:'Shape' },
  ob_odin_valor:     { es:'Valor',               en:'Value' },
  ob_odin_amp:       { es:'Bono de amplificación', en:'Amp bonus' },
  ob_odin_total:     { es:'Total',               en:'Total' },
  ob_odin_drop:      { es:'Cae en',              en:'Drops in' },
  ob_odin_sin_drop:  { es:'thanosvibs no dice de dónde cae.', en:'thanosvibs does not say where it drops.' },
  ob_em_title:       { es:'Emblemas',            en:'Emblems' },
  ob_em_note:        { es:'Los emblemas que publica thanosvibs: rareza, colección y el modo en que rige, qué da y cuánto en cada uno de sus 60 niveles. Solo dan su efecto en el contenido de su colección, salvo los que rigen en todo.',
                       en:'The emblems thanosvibs publishes: rarity, collection and the mode it applies in, what it gives and how much at each of its 60 levels. They only apply in their collection\'s content, except the unrestricted ones.' },
  ob_em_col:         { es:'Colección',           en:'Collection' },
  ob_em_sin_col:     { es:'Sin colección',       en:'No collection' },
  ob_em_rareza:      { es:'Rareza',              en:'Rarity' },
  ob_em_tipo:        { es:'Tipo',                en:'Type' },
  ob_em_libre:       { es:'Rige en todo',        en:'Unrestricted' },
  ob_em_rige:        { es:'Rige en',             en:'Applies in' },
  ob_em_sin_modo:    { es:'thanosvibs no dice en qué modo rige', en:'thanosvibs does not say which mode it applies in' },
  ob_em_nv1:         { es:'en el nivel 1',       en:'at level 1' },
  ob_em_nv60:        { es:'en el nivel 60',      en:'at level 60' },
  ob_em_por_nivel:   { es:'Valor en cada nivel (marcados, los niveles en que sube de estrellas)', en:'Value at each level (marked, the levels where it gains a star)' },
  ob_em_nivel:       { es:'Nivel {n}',           en:'Level {n}' },
  ob_em_costos:      { es:'Lo que cuesta cada nivel', en:'What each level costs' },
  ob_em_nv:          { es:'Nivel',               en:'Level' },
  ob_em_datos:       { es:'Datos',               en:'Data' },
  ob_em_kits:        { es:'Kits',                en:'Kits' },
  ob_em_oro:         { es:'Oro',                 en:'Gold' },
  ob_jv_title:       { es:'J.A.R.V.I.S.',        en:'J.A.R.V.I.S.' },
  ob_jv_note:        { es:'El sistema de potenciadores de equipo J.A.R.V.I.S. (desde septiembre de 2026): qué es, sus chips y en qué modos rige, según las notas oficiales y la guía del juego. thanosvibs no lo publica, y ninguna fuente da los valores de los chips.',
                       en:'The J.A.R.V.I.S. team buff system (since September 2026): what it is, its chips and the modes it applies in, from the official notes and the in-game guide. thanosvibs does not publish it, and no source gives the chips\' values.' },
  ob_jv_cat:         { es:'Chip',                en:'Chip' },
  ob_jv_modos:       { es:'Rige en',             en:'Applies in' },
  ob_jv_ex:          { es:'Opciones adicionales posibles de un chip EX', en:'Possible additional options of an EX chip' },
  ob_jv_sin_valores: { es:'Sin valores: la lista de chips de la nota pone «N» en cada opción, y las capturas de ejemplo muestran chips sueltos sin decir su nivel. Para tenerlos harían falta capturas del juego, chip por chip.',
                       en:'No values: the notes\' chip list writes "N" in every option, and the example screenshots show single chips without their level. Getting them would need in-game screenshots, chip by chip.' },
  ob_jv_nota_en:     { es:'En la nota, en inglés', en:'In the notes' },
  ob_jv_valor:       { es:'Valor por grado y nivel: sin dato en las fuentes.', en:'Value per grade and level: not in the sources.' },
  ob_jv_imagen:      { es:'La lista de chips de la nota (imagen)', en:'The notes\' chip list (image)' },
  cr_title:          { es:'Cromos de cómic',     en:'Comic cards' },
  cr_note:           { es:'Los cromos de cómic con sus fijas y las cinco opciones posibles de cada grado (de 3★ a 6★; los Premium, de 4★ a 6★ y con una tercera fija), de thanosvibs. Lo que vale cada uno, sus colecciones, de dónde sale y su nombre en español salen de las tablas del juego según mffguide.fyi, una guía hecha por un jugador que dice sacarlas de los archivos del juego (v12.4.0); los cinco de War of Kings coinciden con la nota oficial. Los valores son los de un cromo 6★: las fijas dependen de la calidad (1 a 7) y las casillas de cada grado valen lo mismo en todos los cromos. Al equiparlos, sus estadísticas se suman a todos los personajes (la guía del juego). Se equipan en dos mazos de 5 lugares, y un mismo cromo va una sola vez en cada mazo.',
                       en:'The comic cards with their fixed stats and the five possible options for each grade (3★ to 6★; Premium cards, 4★ to 6★ with a third fixed one), from thanosvibs. What each one is worth, their collections, where they come from and their Spanish names come from the game tables according to mffguide.fyi, a guide made by a player who says they come from the game files (v12.4.0); the five War of Kings cards match the official notes. Values are those of a 6★ card: fixed stats depend on quality (1 to 7) and each grade\'s slot is worth the same on every card. When equipped, their stats are added to every character (the in-game guide). They go in two decks of 5 slots, and a card goes only once in each deck.' },
  cr_busca:          { es:'Buscar un cromo por nombre', en:'Search a card by name' },
  cr_stat:           { es:'Da este stat',        en:'Gives this stat' },
  cr_stat_todos:     { es:'Cualquier stat',      en:'Any stat' },
  cr_modo_cualquiera:{ es:'Fijo o posible',      en:'Fixed or possible' },
  cr_modo_fija:      { es:'Fijo',                en:'Fixed' },
  cr_modo_posible:   { es:'Posible en un grado', en:'Possible in a grade' },
  cr_tipo:           { es:'Tipo',                en:'Type' },
  cr_tipo_todos:     { es:'Todos',               en:'All' },
  cr_sin_tipo:       { es:'Sin tipo publicado',  en:'No published type' },
  cr_act:            { es:'Activación',          en:'Activation' },
  cr_act_todas:      { es:'Con o sin',           en:'With or without' },
  cr_act_con:        { es:'Con activación',      en:'With activation' },
  cr_n:              { es:'{n} de {total} cromos', en:'{n} of {total} cards' },
  cr_resumen_stat:   { es:'{s}: {f} lo dan fijo y {p} lo pueden dar en un grado.', en:'{s}: {f} give it fixed and {p} can give it in a grade.' },
  cr_nada:           { es:'Ningún cromo cumple con lo elegido.', en:'No card matches what you chose.' },
  cr_fijas:          { es:'Fijas',               en:'Fixed' },
  cr_grado:          { es:'{g}★',                en:'{g}★' },
  cr_dudoso:         { es:'¿?',                  en:'?' },
  cr_dudoso_t:       { es:'thanosvibs lo publica como «Rare?»: el tipo no está confirmado', en:'thanosvibs publishes it as "Rare?": the type is not confirmed' },
  cr_sin_img:        { es:'SIN IMAGEN',          en:'NO IMAGE' },
  cr_coleccion:      { es:'Colección {n} ({k} cromos): {s} +{v}%', en:'{n} collection ({k} cards): {s} +{v}%' },
  cr_col_ver:        { es:'Ver la colección',    en:'See the collection' },
  cr_prem:           { es:'Premium',             en:'Premium' },
  cr_prem_si:        { es:'Premium',             en:'Premium' },
  cr_prem_no:        { es:'No premium',          en:'Not premium' },
  cr_prem_fuente:    { es:'La fuente no publica su tipo: si es premium o no, según mffguide', en:'The source does not publish its type: whether it is premium, according to mffguide' },
  cr_col:            { es:'Colección',           en:'Collection' },
  cr_col_todas:      { es:'Todas las colecciones', en:'All collections' },
  cr_col_sin:        { es:'Sin colección',       en:'No collection' },
  cr_cal:            { es:'Calidad de las fijas', en:'Quality of the fixed stats' },
  cr_cal_n:          { es:'calidad {n}',         en:'quality {n}' },
  cr_cal_t:          { es:'Las fijas de un cromo 6★ valen según su calidad, de 1 (7,5%) a 7 (11%): elegí con cuál verlas. Las casillas de cada grado no dependen de la calidad: 5,1% la de 3★, 5,4% la de 4★, 5,7% la de 5★ y 6% la de 6★. La tercera fija de un Premium vale 5,1% (la de su casilla) y la perforación adicional fija de los de Doctor Strange, 1,5%, con cualquier calidad (mffguide).',
                       en:'A 6★ card\'s fixed stats are worth according to its quality, from 1 (7.5%) to 7 (11%): choose which one to see them with. Each grade\'s slot does not depend on quality: 5.1% at 3★, 5.4% at 4★, 5.7% at 5★ and 6% at 6★. A Premium card\'s third fixed stat is worth 5.1% (its slot\'s) and the fixed Additional Pierce Damage of the Doctor Strange cards, 1.5%, at any quality (mffguide).' },
  cr_fija_cte:       { es:'No cambia con la calidad', en:'Does not change with quality' },
  cr_act_rec:        { es:'vuelve a activarse a los {r} s', en:'can trigger again after {r} s' },
  cr_dif:            { es:'mffguide dice otra cosa en {c}: {m}. Se ve lo de thanosvibs.', en:'mffguide says otherwise in {c}: {m}. thanosvibs\' is shown.' },
  cr_dif_act:        { es:'la activación',       en:'the activation' },
  cr_dif_fijas:      { es:'las fijas',           en:'the fixed stats' },
  cr_dif_premium:    { es:'si es premium',       en:'whether it is premium' },
  cr_mg_tag:         { es:'mffguide',            en:'mffguide' },
  cr_mg_t:           { es:'thanosvibs no lo publica: todo sale de las tablas del juego según mffguide.fyi', en:'thanosvibs does not publish it: everything comes from the game tables according to mffguide.fyi' },
  cr_fuente:         { es:'Valores, colección, de dónde sale y nombre en español:', en:'Values, collection, where it comes from and Spanish name:' },
  cr_fuente_mg:      { es:'Todo:',               en:'Everything:' },
  cr_sin_valores:    { es:'mffguide no lo tiene: sin valores, colección ni de dónde sale.', en:'mffguide does not have it: no values, collection or where it comes from.' },
  cr_obt:            { es:'De dónde sale',       en:'Where it comes from' },
  cr_obt_te:         { es:'Tienda de envío: desde {n} cristales por cromo de 6★.', en:'Dispatch Store: from {n} crystals per 6★ card.' },
  cr_obt_sp:         { es:'Está en el Selector: cromo de cómic premium.', en:'It is in the Selector: Premium Comic Card.' },
  cr_obt_mc:         { es:'Se puede elegir en la misión de creación de cromo.', en:'It can be chosen in the card crafting mission.' },
  cr_obt_limitado:   { es:'Limitado: sale del cupón del libro de arte.', en:'Limited: it comes from the art book coupon.' },
  cr_obt_exclusivo:  { es:'Exclusivo de evento: en las tablas del juego no sale de ningún cofre, tienda ni etapa.', en:'Event exclusive: in the game tables it does not drop from any chest, store or stage.' },
  cr_clase_limitado: { es:'Limitado',            en:'Limited' },
  cr_clase_exclusivo:{ es:'Exclusivo de evento', en:'Event exclusive' },
  cr_vista_cromos:   { es:'Cromos',              en:'Cards' },
  cr_vista_col:      { es:'Colecciones',         en:'Collections' },
  cr_col_nota:       { es:'Las {n} colecciones de cromos ({t}). Completar una da su bono a todos los personajes de la cuenta. Un cromo cuenta para su colección cuando lo tenés en mítico (se registra solo); no hace falta equiparlo.',
                       en:'The {n} card collections ({t}). Completing one gives its bonus to every character on the account. A card counts for its collection once you have it at mythic (it registers by itself); it does not need to be equipped.' },
  cr_col_tam:        { es:'{n} de {k}',          en:'{n} of {k}' },
  cr_col_k:          { es:'{k} cromos',          en:'{k} cards' },
  cr_col_1:          { es:'1 cromo',             en:'1 card' },
  cr_col_da:         { es:'Completarla da {s} +{v}% a toda la cuenta.', en:'Completing it gives {s} +{v}% to the whole account.' },
  cr_mazo:           { es:'Mazo {n}',            en:'Deck {n}' },
  cr_mazo_poner:     { es:'Ponerlo en el mazo {n}', en:'Put it in deck {n}' },
  cr_mazo_sacar:     { es:'Sacarlo del mazo {n}', en:'Remove it from deck {n}' },
  cr_mazo_lleno:     { es:'El mazo {n} ya tiene {k} cromos: sacá uno para poner {c}.', en:'Deck {n} already has {k} cards: remove one to put {c}.' },
  nav_history:       { es:'Histórico',           en:'History' },
  nav_cuenta:        { es:'Mi cuenta',           en:'My account' },
  nav_mesa_t:        { es:'Mostrar u ocultar la mesa de armado de equipos al lado de lo que estés viendo', en:'Show or hide the team-building desk next to whatever you are viewing' },
  nav_mesa_fija:     { es:'En Mi cuenta › Tus equipos la mesa está siempre a la vista', en:'In My account › Your teams the desk is always visible' },
  cu_note:           { es:'Lo tuyo: lo que armás y anotás. Se guarda en tu capa, aparte de los datos del juego, y ninguna actualización lo pisa.',
                       en:'Your own things: what you build and note down. Saved in your layer, apart from the game data; no update overwrites it.' },
  cu_tab_resumen:    { es:'Resumen',             en:'Overview' },
  cu_tab_equipos:    { es:'Equipos',             en:'Teams' },
  cu_tab_progreso:   { es:'Progreso',            en:'Progress' },
  cu_tab_propios:    { es:'Personajes propios',  en:'Own characters' },
  cu_tab_marcas:     { es:'Atributos marcados',  en:'Marked attributes' },
  cu_tab_capa:       { es:'Copia de seguridad', en:'Backup' },
  cu_ir:             { es:'Abrir',               en:'Open' },
  cu_eq_t:           { es:'Equipos guardados',   en:'Saved teams' },
  cu_eq_d:           { es:'{f} favoritos · {d} descartados · {m} en la mesa', en:'{f} favourites · {d} discarded · {m} on the desk' },
  cu_prog_t:         { es:'Personajes con progreso', en:'Characters with progress' },
  cu_prog_d:         { es:'{r} con hoja de ruta · {c} con topes', en:'{r} with a roadmap · {c} with caps' },
  cu_prop_d:         { es:'{n} creados · {e} editados', en:'{n} created · {e} edited' },
  cu_marcas_t:       { es:'Skills con atributos marcados', en:'Skills with marked attributes' },
  cu_listas_t:       { es:'Tier lists propias',  en:'Own tier lists' },
  cu_listas_d:       { es:'{c} cambios sobre listas importadas. Están en Tier lists, junto a las demás: esto las abre para editar.', en:'{c} changes on imported lists. They live in Tier lists, next to the others: this opens them for editing.' },
  cu_marcas_d:       { es:'Lo que los datos todavía no traen y marcaste a mano.', en:'What the data does not carry yet and you marked by hand.' },
  cu_capa_d:         { es:'Exportar, importar o borrar todo lo tuyo', en:'Export, import or delete everything of yours' },
  cu_tab_cromos:     { es:'Cromos',              en:'Cards' },
  // Mi cuenta › A quién tenés y Planificador
  cu_tab_roster:     { es:'A quién tenés', en:'Who you own' },
  cu_tab_plan:       { es:'Qué jugar hoy', en:'What to play today' },
  cu_l_personajes:   { es:'Tus personajes', en:'Your characters' },
  cu_l_personajes_d: { es:'A quién tenés y hasta dónde llegaste con cada uno.', en:'Who you own and how far you got with each one.' },
  cu_l_equipos:      { es:'Tus equipos', en:'Your teams' },
  cu_l_equipos_d:    { es:'Los que guardaste, la mesa para armar otro y tus tier lists.', en:'The ones you saved, the desk to build another and your tier lists.' },
  cu_l_hoy:          { es:'Qué jugar hoy', en:'What to play today' },
  cu_l_hoy_d:        { es:'Quiénes de los tuyos cumplen lo que pide la fase o el día, en Jefe mundial y Batalla de alianza.',
                       en:'Which of yours meet what the stage or the day asks for, in World Boss and Alliance Battle.' },
  cu_l_mazos:        { es:'Mazos y copia de seguridad', en:'Decks and backup' },
  cu_l_mazos_d:      { es:'Tus cromos por mazo, y exportar, importar o borrar todo lo tuyo.',
                       en:'Your cards by deck, and exporting, importing or deleting everything of yours.' },
  cu_plan_wb:        { es:'Jefe mundial', en:'World Boss' },
  cu_plan_ab:        { es:'Batalla de alianza', en:'Alliance Battle' },
  cu_ros_t:          { es:'Personajes que tenés', en:'Characters you own' },
  cu_ros_d:          { es:'de {n}: a quién tenés y en qué categoría, un toque por personaje', en:'of {n}: who you own and at what tier, one tap per character' },
  cu_plan_d:         { es:'Jefe mundial y Batalla de alianza: quiénes de tu roster cumplen lo que pide la fase o el día', en:'World Boss and Alliance Battle: who in your roster meets what the stage or the day asks for' },
  ro_note:           { es:'Marcá a quién tenés y en qué categoría: un toque por personaje. Es su hoja de ruta, la misma de su ficha (pestaña «Mi cuenta»): marcar acá la cambia allá. Si lo usás con un uniforme, elegilo: la clase, el bando, la raza y las habilidades pueden cambiar con el uniforme, y el planificador mira ese.',
                       en:'Mark who you own and at what tier: one tap per character. It is their roadmap, the same one as on their page («My account» tab): marking it here changes it there. If you use them with a uniform, pick it: class, side, race and abilities can change with the uniform, and the planner looks at that one.' },
  ro_ten_todos:      { es:'Todos',               en:'All' },
  ro_ten_si:         { es:'Los que tenés',       en:'Owned' },
  ro_ten_no:         { es:'Los que no',          en:'Not owned' },
  ro_cuenta:         { es:'Tenés {n} de {t} · {l} en la lista', en:'You own {n} of {t} · {l} listed' },
  ro_no:             { es:'No',                  en:'No' },
  ro_no_t:           { es:'No lo tengo',         en:'I do not own it' },
  ro_p_desbloqueo:   { es:'T1',                  en:'T1' },
  ro_p_t1:           { es:'6★',                  en:'6★' },
  ro_p_t2:           { es:'T2',                  en:'T2' },
  ro_p_t3:           { es:'T3',                  en:'T3' },
  ro_p_t4:           { es:'T4',                  en:'T4' },
  ro_max_t:          { es:'Hasta dónde llega en el juego (TP: trasciende su potencial)', en:'How far it goes in the game (TP: transcends its potential)' },
  ro_cat_de:         { es:'Categoría de {x}',    en:'Tier of {x}' },
  ro_uni_de:         { es:'Uniforme con que usás a {x}', en:'Uniform you use {x} with' },
  ro_uni_base:       { es:'Base',                en:'Base' },
  ro_uni_perdido:    { es:'{u} (ya no está en los datos)', en:'{u} (no longer in the data)' },
  ro_uni_perdido_x:  { es:'El uniforme anotado ya no está en los datos: se usa la base.', en:'The noted uniform is no longer in the data: the base is used.' },
  ro_perdido:        { es:'paso «{p}» que la hoja de ruta ya no tiene', en:'step «{p}» the roadmap no longer has' },
  pl_note:           { es:'Elegí el modo y lo que pide (la fase del jefe o el día de la alianza): en pasos, quiénes de tu roster lo cumplen, en qué orden los pone la lista de la comunidad para ese modo y quiénes le dan algo al que elijas para pegar.',
                       en:'Pick the mode and what it asks for (the boss stage or the alliance day): step by step, who in your roster meets it, how the community list for that mode orders them and who gives something to the one you pick to deal damage.' },
  pl_consulta:       { es:'Es una consulta sobre tu roster y las listas de la comunidad, no un equipo probado.', en:'It is a query over your roster and the community lists, not a tested team.' },
  pl_wb:             { es:'Jefe mundial',        en:'World Boss' },
  pl_ab:             { es:'Batalla de alianza',  en:'Alliance Battle' },
  pl_p1:             { es:'Qué pide',            en:'What it asks for' },
  pl_p2:             { es:'Quiénes de tu roster', en:'Who in your roster' },
  pl_p3:             { es:'En qué orden',        en:'In what order' },
  pl_p4:             { es:'Quién le da algo al que pega', en:'Who gives something to the damage dealer' },
  pl_dif:            { es:'Dificultad',          en:'Difficulty' },
  pl_jefe:           { es:'Jefe',                en:'Boss' },
  pl_fase:           { es:'Fases',               en:'Stages' },
  pl_fases:          { es:'{a} a {b}',           en:'{a} to {b}' },
  pl_dia:            { es:'Día del ciclo',       en:'Day of the cycle' },
  pl_modo:           { es:'Modo',                en:'Mode' },
  pl_restr:          { es:'Restricción',         en:'Restriction' },
  pl_sin_fases:      { es:'(esta dificultad no tiene restricciones por fase)', en:'(this difficulty has no stage restrictions)' },
  pl_principales:    { es:'Los 3 que juegan',    en:'The 3 who play' },
  pl_aliados:        { es:'Aliados (los strikers de Jefe mundial)', en:'Allies (the World Boss strikers)' },
  pl_no_repiten:     { es:'· no se repiten', en:'· they do not repeat' },
  pl_def_nota:       { es:'La guía del juego dice además que Definitivo es ideal para personajes de Tier-2 o más: es una recomendación, no lo que pide para entrar.', en:'The in-game guide also says Ultimate is ideal for Tier-2 or higher characters: it is a recommendation, not what it requires to enter.' },
  pl_consejos:       { es:'Lo que dice el juego de {j}', en:'What the game says about {j}' },
  pl_categoria:      { es:'Categoría',           en:'Tier' },
  pl_ab_sin_cat:     { es:'No pide (la guía del juego no dice ninguna): alcanza con tenerlo.', en:'None (the in-game guide states none): owning it is enough.' },
  pl_ab_dia:         { es:'El juego no dice qué día del ciclo de 28 es hoy: elegilo vos, mirando la restricción que te muestra el juego.', en:'The game does not say which day of the 28-day cycle today is: pick it yourself, looking at the restriction the game shows you.' },
  pl_ab_repite:      { es:'Según la guía del juego, el que hizo la mayor puntuación en un modo no puede jugar los otros modos.', en:'According to the in-game guide, whoever set the highest score in a mode cannot play the other modes.' },
  pl_cuenta_wb:      { es:'{s} pueden jugar · {a} solo como aliados · {f} la cumplen y les falta categoría · {o} la cumplirían con otro uniforme · {u} ya usados', en:'{s} can play · {a} only as allies · {f} meet it and lack tier · {o} would meet it with another uniform · {u} already used' },
  pl_cuenta_ab:      { es:'{s} pueden jugar · {o} la cumplirían con otro uniforme · {u} ya usados', en:'{s} can play · {o} would meet it with another uniform · {u} already used' },
  pl_sin_roster:     { es:'Todavía no marcaste tu roster: en Mi cuenta › A quién tenés marcás a quién tenés y en qué categoría, un toque por personaje. Mientras tanto, acá arriba ves qué pide.', en:'You have not marked your roster yet: in My account › Who you own you mark who you own and at what tier, one tap per character. Meanwhile, above you see what it asks for.' },
  pl_sin_roster_corto: { es:'Sin roster marcado, no hay a quién ordenar.', en:'With no roster marked, there is nobody to order.' },
  pl_ir_roster:      { es:'Marcar tu roster',    en:'Mark your roster' },
  pl_no_tenes:       { es:'Del juego, {n} personajes que no están en tu roster la cumplen con alguna versión.', en:'In the game, {n} characters not in your roster meet it with some version.' },
  pl_dia_op:         { es:'{d} — {r}',           en:'{d} — {r}' },
  pl_g_si_wb:        { es:'Pueden jugar (cumplen y llegan a lo que piden los 3 que juegan)', en:'Can play (meet it and reach what the 3 who play need)' },
  pl_g_si_ab:        { es:'Pueden jugar (cumplen la restricción)', en:'Can play (meet the restriction)' },
  pl_g_aliados:      { es:'Solo como aliados',   en:'Only as allies' },
  pl_g_aliados_x:    { es:'Cumplen y llegan a lo que piden los aliados, no a lo de los 3 que juegan.', en:'They meet it and reach what allies need, not what the 3 who play need.' },
  pl_g_falta:        { es:'La cumplen y les falta categoría', en:'Meet it and lack tier' },
  pl_g_falta_x:      { es:'Con su paso de la hoja de ruta no llegan. Cuánto falta, en cada uno.', en:'With their roadmap step they do not get there. How much is missing, on each one.' },
  pl_falta_aliado:   { es:'de aliado pide {p}', en:'as an ally it needs {p}' },
  pl_falta_principal: { es:'para jugar pide {p}', en:'to play it needs {p}' },
  pl_no_llega:       { es:'pide {p} y no llega: su máximo es {m}', en:'needs {p} and cannot reach it: its maximum is {m}' },
  pl_g_otro:         { es:'La cumplirían con otro uniforme', en:'Would meet it with another uniform' },
  pl_g_otro_x:       { es:'Con el uniforme que anotaste no la cumplen; con estos sí (si los tenés, anotalo en Mi cuenta › A quién tenés).', en:'With the uniform you noted they do not meet it; with these they do (if you own them, note it in My account › Who you own).' },
  pl_con_otro:       { es:'la cumple con: {u}', en:'meets it with: {u}' },
  pl_g_usados:       { es:'Ya usados',           en:'Already used' },
  pl_usados_wb:      { es:'Los 3 que juegan no vuelven a entrar hasta el reinicio; en Leyenda, Leyenda+ y Mítico, tampoco los aliados. Se olvida al cerrar la app.', en:'The 3 who play cannot enter again until the reset; in Legend, Legend+ and Mythic, neither can the allies. It is forgotten when the app closes.' },
  pl_usados_ab:      { es:'El que hizo la mayor puntuación en un modo no juega los otros. Se olvida al cerrar la app.', en:'Whoever set the highest score in a mode does not play the others. It is forgotten when the app closes.' },
  pl_usado:          { es:'Ya lo usé',           en:'Already used' },
  pl_devolver:       { es:'Devolver',            en:'Put back' },
  pl_tu_cat:         { es:'Tu categoría, de su hoja de ruta', en:'Your tier, from their roadmap' },
  pl_orden:          { es:'Ordenar por',         en:'Sort by' },
  pl_orden_rol:      { es:'Rol en la lista',     en:'Role in the list' },
  pl_orden_fila:     { es:'Fila de la lista',    en:'List row' },
  pl_orden_nombre:   { es:'Nombre',              en:'Name' },
  pl_orden_x_rol:    { es:'Primero los que la lista pone para pegar (de su mejor fila a la peor), después líderes, apoyos y strikers, después los que la lista deja fuera y al final los que no están en ella. A igual lugar, por nombre.',
                       en:'First those the list ranks to deal damage (from its best row to its worst), then leaders, supports and strikers, then those the list leaves out and last those not in it. On a tie, by name.' },
  pl_orden_x_fila:   { es:'En el orden de las filas de la lista, de arriba abajo, como la publicó su autor (mezcla roles); los que no están, al final. A igual fila, por nombre.',
                       en:'In the order of the list rows, top to bottom, as its author published it (it mixes roles); those not in it, last. On a tie, by name.' },
  pl_orden_x_nombre: { es:'Por nombre, sin mirar la lista.', en:'By name, without looking at the list.' },
  pl_rol_dps:        { es:'pega',                en:'deals damage' },
  pl_rol_soporte:    { es:'apoyo',               en:'support' },
  pl_rol_lider:      { es:'líder',               en:'leader' },
  pl_rol_striker:    { es:'striker',             en:'striker' },
  pl_rol_fuera:      { es:'la lista lo deja fuera', en:'the list leaves it out' },
  pl_no_lista:       { es:'no está en la lista', en:'not in the list' },
  pl_no_lista_nuevo: { es:'no está en la lista: salió después ({f})', en:'not in the list: released after it ({f})' },
  pl_otro_en_lista:  { es:'· con otro uniforme sí: {u}', en:'· with another uniform it is: {u}' },
  pl_lista_vieja:    { es:'La lista es de la versión {v} del juego y el juego va por la {j}: lo que salió o cambió después no está.', en:'The list is from game version {v} and the game is at {j}: whatever came out or changed later is not in it.' },
  pl_lista_otra_dif: { es:'La lista es de Jefe mundial Leyenda y Leyenda+: para esta dificultad es la más cercana que hay.', en:'The list is for World Boss Legend and Legend+: for this difficulty it is the closest there is.' },
  pl_nadie:          { es:'Nadie de tu roster cumple esto todavía.', en:'Nobody in your roster meets this yet.' },
  pl_pega:           { es:'El que pega',         en:'Damage dealer' },
  pl_pega_si:        { es:'El que pega ✓',       en:'Damage dealer ✓' },
  pl_elegi_pega:     { es:'Elegí en el paso 3 quién pega («El que pega»): acá aparecen los de tu roster que pueden jugar y le dan algo.', en:'Pick in step 3 who deals damage («Damage dealer»): here show up those in your roster who can play and give them something.' },
  pl_le_dan:         { es:'Le dan algo a {x} (le llega y le sirve):', en:'They give {x} something (it reaches them and it helps them):' },
  pl_le_dan_x:       { es:'De Leads & Supports y de los liderazgos derivados de las skills: a quiénes llega cada uno y qué da, con su texto. No se suma ni se ordena por cuánto da: por nombre. Lo que no se suma con otra fuente lo dice la mesa.',
                       en:'From Leads & Supports and the leaderships derived from the skills: who each one reaches and what it gives, with its text. It is not added up or sorted by how much it gives: by name. What does not stack with another source, the desk tells you.' },
  pl_si_lider:       { es:'Si lo llevás de líder:', en:'If you bring them as leader:' },
  pl_de_apoyo:       { es:'De apoyo:',           en:'As support:' },
  pl_nadie_da:       { es:'Nadie más de tu roster que pueda jugar le da algo que le llegue y le sirva.', en:'Nobody else in your roster who can play gives them something that reaches them and helps them.' },
  pl_con:            { es:'Sumar',               en:'Add' },
  pl_con_si:         { es:'Sumado ✓',            en:'Added ✓' },
  pl_mesa:           { es:'Poner en la mesa ({n})', en:'Put on the desk ({n})' },
  pl_mesa_x:         { es:'El que pega y hasta dos que sumes, con este modo. Reemplaza lo que haya en la mesa.', en:'The damage dealer and up to two you add, with this mode. It replaces whatever is on the desk.' },
  pl_mesa_puesto:    { es:'Puesto en la mesa desde el planificador.', en:'Put on the desk from the planner.' },
  pl_mesa_reemplaza: { es:'Puesto en la mesa desde el planificador, en lugar de los {n} que había.', en:'Put on the desk from the planner, replacing the {n} that were there.' },
  md_plan_x:         { es:'Quiénes de tu roster cumplen lo que pide la fase o el día, en pasos (Mi cuenta › Qué jugar hoy).', en:'Who in your roster meets what the stage or the day asks for, step by step (My account › What to play today).' },
  md_plan_ir:        { es:'Planificar con tu roster', en:'Plan with your roster' },
  cu_cr_t:           { es:'Cromos en tus mazos', en:'Cards in your decks' },
  cu_cr_d:           { es:'Mazo 1: {a} de 5 · mazo 2: {b} de 5', en:'Deck 1: {a} of 5 · deck 2: {b} of 5' },
  cu_cr_note:        { es:'Tus dos mazos de cromos, de 5 lugares cada uno: qué cromo pusiste y, si querés, su calidad (1 a 7) y qué opción le salió en cada grado. Con eso, abajo de cada mazo se suma cuánto da de cada stat. Lo que no anotes queda sin anotar. Los cromos también se ponen y se sacan desde Objetos › Cromos.',
                       en:'Your two card decks, 5 slots each: which card you put in and, if you want, its quality (1 to 7) and which option it rolled in each grade. With that, below each deck it adds up how much it gives of each stat. What you do not note stays unnoted. Cards can also be put in and removed from Objects › Cards.' },
  cu_cr_lugar:       { es:'Lugar',               en:'Slot' },
  cu_cr_cromo:       { es:'Cromo',               en:'Card' },
  cu_cr_opciones:    { es:'Opción de cada grado', en:'Option of each grade' },
  cu_cr_libre:       { es:'Libre',               en:'Empty' },
  cu_cr_poner:       { es:'Poner un cromo…',     en:'Put a card…' },
  cu_cr_sin_anotar:  { es:'sin anotar',          en:'not noted' },
  cu_cr_sacar:       { es:'Sacar',               en:'Remove' },
  cu_cr_no_esta:     { es:'El cromo {id} ya no está en los datos.', en:'Card {id} is no longer in the data.' },
  cu_cr_op_no_esta:  { es:'La opción anotada en {g}★ ({o}) ya no está entre las del cromo.', en:'The option noted at {g}★ ({o}) is no longer among the card’s options.' },
  cu_cr_resumen:     { es:'Qué cubre el mazo {n}', en:'What deck {n} covers' },
  cu_cr_resumen_nota:{ es:'Lo que suma el mazo en cada stat, con los valores de un cromo 6★ según mffguide: las fijas según la calidad que anotaste y cada grado con la opción que anotaste (lo que vale esa casilla). Un cromo sin calidad anotada no se suma. No entran las activaciones (se activan a veces, con 5% de probabilidad), las etapas de creación de un Premium ni las colecciones.',
                       en:'What the deck adds up in each stat, with the values of a 6★ card according to mffguide: the fixed stats according to the quality you noted and each grade with the option you noted (what that slot is worth). A card without a noted quality is not added. Activations (they trigger sometimes, with a 5% chance), a Premium card\'s crafting stages and collections are not included.' },
  cu_cr_calidad:     { es:'Calidad',             en:'Quality' },
  cu_cr_n_casillas:  { es:'Grados',              en:'Grades' },
  cu_cr_total:       { es:'Total',               en:'Total' },
  cu_cr_completo:    { es:'Todo anotado: la suma es exacta para cromos 6★.', en:'Everything noted: the sum is exact for 6★ cards.' },
  cu_cr_sin_cal:     { es:'Sin calidad anotada, no se suman: {c}.', en:'No quality noted, not added: {c}.' },
  cu_cr_falta_op:    { es:'Falta anotar la opción de: {c}. La suma es exacta solo para lo anotado.', en:'Option still to note for: {c}. The sum is exact only for what is noted.' },
  cu_cr_sin_valores: { es:'Sin valores en las fuentes, no se suman: {c}.', en:'No values in the sources, not added: {c}.' },
  cu_cr_stat:        { es:'Stat',                en:'Stat' },
  cu_cr_n_fija:      { es:'Fijo',                en:'Fixed' },
  cu_cr_acts:        { es:'Activaciones anotadas', en:'Noted activations' },
  cu_cr_vacio:       { es:'Este mazo está vacío.', en:'This deck is empty.' },
  st_cromos:         { es:'Cromos en los mazos', en:'Cards in the decks' },
  cu_prog_note:      { es:'Hasta dónde llegaste con cada personaje. Se marca en su ficha, en la pestaña «Mi cuenta».', en:'How far you got with each character. Marked in its sheet, under the “My account” tab.' },
  cu_prog_vacio:     { es:'Todavía no marcaste ningún paso de la hoja de ruta ni cargaste topes. Se hace en la ficha de cada personaje, en la pestaña «Mi cuenta».',
                       en:'No roadmap steps marked and no caps entered yet. Do it in each character’s sheet, under the “My account” tab.' },
  cu_prog_pj:        { es:'Personaje',           en:'Character' },
  cu_prog_ruta:      { es:'Hoja de ruta',        en:'Roadmap' },
  cu_prog_paso:      { es:'Paso {i} de {n}',     en:'Step {i} of {n}' },
  cu_prog_topes:     { es:'Topes cargados',      en:'Caps entered' },
  cu_prop_note:      { es:'Personajes que creaste a mano y los del juego a los que les cambiaste algún dato. Viven en tu capa.', en:'Characters you created by hand and game characters whose data you changed. They live in your layer.' },
  cu_prop_conv:      { es:'Estas ediciones tenían congelados todos los datos del personaje. Ahora guardan solo lo que cambiaste y lo demás sigue al juego. Revisá que cada una diga lo que querías: {x}.',
                       en:'These edits froze all the data of the character. Now they keep only what you changed and the rest follows the game. Check that each one says what you wanted: {x}.' },
  cu_prop_vacio:     { es:'No creaste ni editaste ningún personaje.', en:'You have not created or edited any character.' },
  cu_prop_creado:    { es:'creado',              en:'created' },
  cu_prop_editado:   { es:'editado',             en:'edited' },
  cu_marcas_note:    { es:'Atributos que marcaste a mano en las skills (los datos todavía no los traen). Se marcan en la pestaña Skills de cada ficha.', en:'Attributes you marked by hand on skills (the data does not carry them yet). Marked in the Skills tab of each sheet.' },
  cu_marcas_vacio:   { es:'No marcaste atributos en ninguna skill.', en:'You have not marked attributes on any skill.' },
  hi_title:          { es:'Histórico', en:'History' },
  hi_note:           { es:'Qué llegó en cada versión del juego (personajes, uniformes, Tier-3, Potencial Trascendido y Tier-4, según thanosvibs) y lo que dicen de cada personaje y de cada modo de juego las notas de actualización del foro oficial, con el link a cada nota. El texto de las notas va como lo publica el foro, en inglés.',
                       en:'What came in each game version (characters, uniforms, Tier-3, Potential Transcendence and Tier-4, per thanosvibs) and what the official forum update notes say about each character and each game mode, with the link to each note.' },
  hi_pj:             { es:'Personaje o modo',    en:'Character or mode' },
  hi_pj_pjs:         { es:'Personajes',          en:'Characters' },
  hi_pj_modos:       { es:'Modos de juego',      en:'Game modes' },
  hi_pj_todos:       { es:'Todos',               en:'All' },
  hi_t_todos:        { es:'Todo',                en:'All' },
  hi_t_personaje:    { es:'Personaje nuevo',     en:'New character' },
  hi_t_uniforme:     { es:'Uniforme',            en:'Uniform' },
  hi_t_t3:           { es:'Tier-3',              en:'Tier-3' },
  hi_t_tp:           { es:'Potencial Trascendido', en:'Potential Transcendence' },
  hi_t_t4:           { es:'Tier-4',              en:'Tier-4' },
  hi_t_balance:      { es:'Skills y balance',    en:'Skills and balance' },
  hi_t_modo:         { es:'Modo de juego',       en:'Game mode' },
  hi_sin_nota:       { es:'La nota de esta versión no lo nombra (o la versión no tiene nota): ver docs/HISTORICO.md.',
                       en:'This version\'s note does not name it (or the version has no note): see docs/HISTORICO.md.' },
  hi_nota_sin_v:     { es:'Nota sin versión de thanosvibs a {d} días o menos', en:'Note with no thanosvibs version within {d} days' },
  hi_nota_err:       { es:'el foro no deja leerla',  en:'the forum does not let it be read' },
  hi_vacio:          { es:'Nada con estos filtros.', en:'Nothing with these filters.' },
  hi_mas:            { es:'Más versiones',       en:'More versions' },
  hi_cuenta:         { es:'{n} versiones con algo', en:'{n} versions with something' },
  hi_ficha:          { es:'Historial',           en:'History' },
  hi_ficha_ver:      { es:'Ver en el Histórico', en:'See in History' },
  hi_modo_ver:       { es:'Ver todo en el Histórico', en:'See all in History' },
  hi_modo_mas:       { es:'Las {n} más recientes de {t}.', en:'The latest {n} of {t}.' },
  gl_title:          { es:'Glosario',            en:'Glossary' },
  gl_note:           { es:'Qué hace cada efecto, en dos pestañas. En la primera, el glosario de skills del juego: el coreano es el original y, donde el inglés no dice lo mismo, se aclara. En la segunda, todos los efectos que la app reconoce en las skills y en Leads & Supports, con cómo se leen en PvE y en PvP.',
                       en:'What each effect does, in two tabs. In the first, the in-game skill glossary: the Korean is the original and, where the English says something else, it is pointed out. In the second, every effect the app recognizes in skills and in Leads & Supports, with how it reads in PvE and PvP.' },
  gl_busca:          { es:'Buscar en español, inglés o coreano', en:'Search in Spanish, English or Korean' },
  gl_una_vez_corto:  { es:'cuenta una vez',      en:'counts once' },
  gl_tope_corto:     { es:'tope',                en:'cap' },
  gl_tab_juego:      { es:'Glosario del juego · {n}', en:'Game glossary · {n}' },
  gl_tab_app:        { es:'Efectos de la app · {n}', en:'App effects · {n}' },
  gl_app_aviso:      { es:'Los grupos y los efectos de esta pestaña son de la app (su catálogo de efectos), no términos del juego. Cada uno dice a qué término del glosario del juego corresponde, si lo hay.',
                       en:"The groups and effects in this tab belong to the app (its effects catalog), not to the game's terms. Each one says which in-game glossary term it matches, if any." },
  gl_errores_sum:    { es:'Lo que el inglés traduce mal: {n} errores que se repiten y {m} diferencias más', en:'What the English gets wrong: {n} repeated mistakes and {m} other differences' },
  gl_en_otra:        { es:'{n} en la otra pestaña', en:'{n} in the other tab' },
  gl_nada:           { es:'Nada coincide con la búsqueda.', en:'Nothing matches the search.' },
  gl_errores:        { es:'Lo que el inglés traduce mal', en:'What the English gets wrong' },
  gl_otras:          { es:'Otras diferencias',   en:'Other differences' },
  gl_terminos:       { es:'Glosario del juego',  en:'Game glossary' },
  gl_terminos_nota:  { es:'Los {n} términos del glosario de skills del juego (Skill Name Glossary · 스킬 용어 사전), en su orden.',
                       en:'The {n} terms of the in-game skill glossary (Skill Name Glossary · 스킬 용어 사전), in its order.' },
  gl_efectos:        { es:'Efectos de las skills', en:'Skill effects' },
  gl_efectos_nota:   { es:'Todos los efectos del catálogo de la app, por grupo: cómo se lee cada uno en PvE y en PvP, a quién le sirve y cómo aparece en las skills. Si un efecto no trae lectura propia, vale la de su grupo.',
                       en:"Every effect in the app's catalog, by group: how each one reads in PvE and PvP, whom it helps and how it shows up in skills. If an effect has no reading of its own, its group's applies." },
  gl_difiere_tag:    { es:'el inglés difiere', en:'English differs' },
  du_label:          { es:'Información dudosa: un idioma del juego dice distinto que otro', en:'Doubtful information: one language of the game says something different from another' },
  du_tag:            { es:'≠ dudoso', en:'≠ doubtful' },
  du_ko:             { es:'Coreano (original):', en:'Korean (original):' },
  du_en:             { es:'Inglés:', en:'English:' },
  du_es:             { es:'Español del juego:', en:'Spanish game:' },
  du_skill:          { es:'Lo que un idioma del juego dice distinto que otro', en:'What one language of the game says differently from another' },
  gl_en_ko:          { es:'Inglés y coreano:',  en:'English and Korean:' },
  gl_lo_da:          { es:'Lo da:',             en:'Granted by:' },
  gl_op_fija:        { es:'opción bloqueada',   en:'locked option' },
  gl_op_fija_t:      { es:'La opción bloqueada del C.T.P. (고정 옵션; «Opción Bloqueada» en el juego): la tienen el de 6★ y los refinados (poderoso y brillante).',
                       en:"The C.T.P.'s locked option (고정 옵션): the 6★ one and the reforged ones (Mighty and Brilliant) have it." },
  gl_op_reforjado:   { es:'opción de reforja',  en:'reforge option' },
  gl_op_reforjado_t: { es:'Una opción de reforja del C.T.P. (재련 옵션; «Opción de reforja» en el juego): solo la tienen los refinados (poderoso y brillante).',
                       en:"One of the C.T.P.'s reforge options (재련 옵션): only the reforged ones (Mighty and Brilliant) have it." },
  gl_en_catalogo:    { es:'En el catálogo:',    en:'In the catalog:' },
  gl_termino:        { es:'Término del glosario del juego', en:'In-game glossary term' },
  gl_en_skills:      { es:'En las skills:',     en:'In skills:' },
  gl_le_sirve:       { es:'Le sirve:',          en:'Helps:' },
  gl_le_sirve_skills: { es:'Le sirve, en las skills:', en:'Helps, in skills:' },
  gl_le_sirve_ls:    { es:'Le sirve, como liderazgo, soporte o bono de equipo:', en:'Helps, as a leadership, support or team bonus:' },
  gl_acumula:        { es:'Si a alguien le llega de dos fuentes (liderazgo, soporte o bono de equipo):', en:'If it reaches someone from two sources (leadership, support or team bonus):' },
  gl_se_suma:        { es:'se suma',             en:'it adds up' },
  gl_una_vez:        { es:'cuenta una vez, la de mayor valor', en:'it counts once, the highest value' },
  gl_tope:           { es:'Tope, en un liderazgo, soporte o bono de equipo:', en:'Cap, in a leadership, support or team bonus:' },
  gl_falta_en:       { es:'sin captura en inglés',  en:'no English capture' },
  gl_falta_ko:       { es:'sin captura en coreano', en:'no Korean capture' },

  search_ph:         { es:'Buscar personaje o uniforme…', en:'Search character or uniform…' },
  filters:           { es:'Filtros',             en:'Filters' },
  clear:             { es:'Limpiar',             en:'Clear' },
  all:               { es:'Todo',                en:'All' },
  bases:             { es:'Bases',               en:'Base' },
  uniforms:          { es:'Uniformes',           en:'Uniforms' },
  cards:             { es:'Tarjetas',            en:'Cards' },
  compact:           { es:'Compacto',            en:'Compact' },
  table:             { es:'Tabla',               en:'Table' },
  sort:              { es:'Ordenar',             en:'Sort' },
  invert:            { es:'Invertir orden',      en:'Reverse order' },
  compare:           { es:'Comparar',            en:'Compare' },
  comparing:         { es:'Comparando',          en:'Comparing' },
  of:                { es:'de',                  en:'of' },

  s_name:            { es:'Nombre',              en:'Name' },
  s_tier:            { es:'Tier',                en:'Tier' },
  s_class:           { es:'Clase',               en:'Class' },
  s_side:            { es:'Bando',               en:'Side' },
  s_rank:            { es:'Posición en la lista',en:'Position in list' },
  s_skills:          { es:'Cantidad de skills',  en:'Skill count' },
  s_lanz:            { es:'Lanzamiento',         en:'Release' },
  ay_toggle:         { es:'Ayuda',               en:'Help' },
  ay_si:             { es:'Sí', en:'On' },
  ay_no:             { es:'No', en:'Off' },
  ay_toggle_t:       { es:'Mostrar u ocultar la ayuda: los «?» y, al pasar el mouse, qué hace cada skill y cada efecto', en:'Show or hide help: the «?» and, on hover, what each skill and effect does' },
  ay_clic_ficha:     { es:'Clic: la skill en su ficha', en:'Click: the skill in its sheet' },
  ay_clic_gl:        { es:'Clic: en el Glosario', en:'Click: in the Glossary' },
  ay_clic:           { es:'Clic: el detalle',    en:'Click: details' },
  // El recorrido guiado (RECORRIDO): los botones de su tarjeta, el selector de áreas y la bienvenida.
  rc_btn:            { es:'Recorrido',           en:'Tour' },
  rc_btn_t:          { es:'Un recorrido guiado: arranca por la parte de la app en la que estás y te muestra qué mirar y cómo llegar', en:'A guided tour: it starts with the part of the app you are on and shows you what to look at and how to get there' },
  rc_salir:          { es:'Salir del recorrido', en:'Leave the tour' },
  rc_ant:            { es:'Anterior',            en:'Back' },
  rc_sig:            { es:'Siguiente',           en:'Next' },
  rc_fin:            { es:'Terminar',            en:'Finish' },
  rc_otras:          { es:'Otras áreas',         en:'Other areas' },
  rc_paso:           { es:'Paso {n} de {m}',     en:'Step {n} of {m}' },
  rc_no_esta:        { es:'Ahora no está en la pantalla: con lo que tenés abierto no hay nada que mostrar acá. Seguí con «Siguiente».',
                       en:'It is not on the screen right now: with what you have open there is nothing to show here. Go on with «Next».' },
  rc_elegir_t:       { es:'¿Qué querés ver?',    en:'What do you want to see?' },
  rc_elegir_x:       { es:'Elegí un área: el recorrido te lleva y te muestra qué mirar ahí. El completo pasa por todas, en orden. Al salir, la app vuelve a donde estabas.',
                       en:'Pick an area: the tour takes you there and shows you what to look at. The full tour goes through all of them, in order. When you leave, the app goes back to where you were.' },
  rc_completo:       { es:'Recorrido completo',  en:'Full tour' },
  rc_bienv_t:        { es:'Esto es MFF.ar',      en:'This is MFF.ar' },
  rc_bienv_x:        { es:'Un comparador de los personajes de MARVEL Future Fight: qué hace cada uno con sus skills, cómo armarlo, con quién rinde, y lo que vos anotás de tu cuenta. El recorrido te muestra cada parte en pocos pasos. Lo podés ver cuando quieras con el botón «Recorrido» de arriba. Si recién empezás con el juego o volvés después de un tiempo, la sección «Guía» cuenta en pocos minutos cómo progresa un personaje y qué jugar cada día.',
                       en:'A comparison tool for MARVEL Future Fight characters: what each one does with its skills, how to build it, who it works with, and what you note down about your account. The tour shows you each part in a few steps. You can see it any time with the «Tour» button at the top. If you are new to the game or coming back after a while, the «Guide» section explains in a few minutes how a character grows and what to play each day.' },
  rc_bienv_si:       { es:'Empezar el recorrido', en:'Start the tour' },
  rc_bienv_no:       { es:'Ahora no',            en:'Not now' },
  rc_area_barra:     { es:'La barra de arriba',  en:'The top bar' },
  rc_area_roster:    { es:'Personajes', en:'Characters' },
  rc_area_ficha:     { es:'Ficha de un personaje', en:'Character page' },
  rc_area_comparativa: { es:'Comparativa',       en:'Comparison' },
  rc_area_tierlist:  { es:'Tier lists',          en:'Tier lists' },
  rc_area_modos:     { es:'Modos',               en:'Modes' },
  rc_area_objetos:   { es:'Objetos',             en:'Items' },
  rc_area_glosario:  { es:'Glosario',            en:'Glossary' },
  rc_area_historico: { es:'Histórico',           en:'History' },
  rc_area_guia:      { es:'Guía',                en:'Guide' },
  rc_area_cuenta:    { es:'Mi cuenta',           en:'My account' },
  rc_area_mesa:      { es:'Mesa',                en:'Desk' },
  // Los pasos (RECORRIDO): el título (_t) y qué mirar ahí y cómo llegar (_x).
  rc_barra_juego_t:  { es:'Las cinco secciones', en:'The five sections' },
  rc_barra_juego_x:  { es:'Personajes (todos, con su ficha y la comparativa), Modos (qué jugar y con quién), Tier lists, Referencia (Objetos, Guía, Glosario e Histórico) y Mi cuenta, que es lo tuyo. La que estás viendo queda marcada.',
                       en:'Characters (all of them, with their page and the comparison), Modes (what to play and with whom), Tier lists, Reference (Items, Guide, Glossary and History) and My account, which is your own things. The one you are on stays highlighted.' },
  rc_barra_buscar_t: { es:'Buscar', en:'Search' },
  rc_barra_buscar_x: { es:'Escribí el nombre de un personaje o de un uniforme desde cualquier pantalla y elegilo: abre su ficha. Enter abre al primero.',
                       en:'Type the name of a character or a uniform from any screen and pick it: its page opens. Enter opens the first one.' },
  rc_barra_menu_t:   { es:'Lo que se toca de vez en cuando', en:'What you only touch now and then' },
  rc_barra_menu_x:   { es:'Ajustes, la ayuda, este recorrido y el idioma. Al lado, «Mesa» abre al costado la mesa donde se arma un equipo; el número dice cuántos tiene y cuántos entran.',
                       en:'Settings, help, this tour and the language. Next to it, «Desk» opens, on the side, the desk where a team is built; the number says how many it has and how many fit.' },
  rc_barra_ayuda_t:  { es:'Ayuda',               en:'Help' },
  rc_barra_ayuda_x:  { es:'Encendida, junto a los títulos aparece un «?»: tocalo y te dice cómo se lee eso. Con mouse, pasar por el nombre de una skill (una habilidad del personaje) o por un efecto dice qué hace. Cuando ya no la necesites, apagala acá.',
                       en:'When it is on, a «?» shows up next to titles: tap it and it tells you how to read that. With a mouse, hovering over the name of a skill (one of the character\'s abilities) or an effect tells you what it does. When you no longer need it, turn it off here.' },
  rc_barra_rec_t:    { es:'Este recorrido',      en:'This tour' },
  rc_barra_rec_x:    { es:'Tocá «Recorrido» en este menú cuando quieras: arranca por la parte en la que estás y desde ahí podés elegir otra o verlo completo.',
                       en:'Tap «Tour» in this menu whenever you want: it starts with the part you are on, and from there you can pick another one or see the whole tour.' },
  rc_barra_idioma_t: { es:'Idioma',              en:'Language' },
  rc_barra_idioma_x: { es:'Cambia la app entre español e inglés.', en:'Switches the app between Spanish and English.' },
  rc_barra_ajustes_t: { es:'Ajustes',            en:'Settings' },
  rc_barra_ajustes_x: { es:'Si hay datos nuevos del juego o una versión nueva de la app, la planilla con todo el roster (CSV) y tus modos de juego propios.',
                       en:'Whether there is new game data or a new version of the app, the spreadsheet with the whole roster (CSV) and your own game modes.' },
  rc_roster_buscar_t: { es:'Buscar',             en:'Search' },
  rc_roster_buscar_x:{ es:'Acá están todos los personajes y sus uniformes. Escribí un nombre (de personaje o de uniforme) y la lista se achica mientras escribís.',
                       en:'Here are all the characters and their uniforms. Type a name (of a character or a uniform) and the list narrows down as you type.' },
  rc_roster_filtros_t: { es:'Filtros',           en:'Filters' },
  rc_roster_filtros_x:{ es:'Las cuatro clases están a la vista. Tocá «Filtros» para elegir también por rol, Tier, bando, habilidades o lo que le da a su equipo, y para cambiar cómo se ven (tarjetas, compacto o tabla). Al lado se ve cuántos filtros tenés puestos; «Limpiar» los saca.',
                       en:'The four classes are in view. Tap «Filters» to also pick by role, Tier, side, abilities or what it gives its team, and to change how they look (cards, compact or table). Next to it you see how many filters are on; «Clear» removes them.' },
  rc_roster_orden_t: { es:'Orden', en:'Order' },
  rc_roster_orden_x: { es:'El desplegable elige el orden (de entrada, lo más nuevo primero) y la flecha de al lado lo invierte.',
                       en:'The dropdown picks the order (by default, the newest first) and the arrow next to it reverses it.' },
  rc_roster_pj_t:    { es:'Un personaje',        en:'A character' },
  rc_roster_pj_x:    { es:'Cada tarjeta es un personaje o uno de sus uniformes: el color y el ícono son los de su clase, y la placa, su puesto en la lista de referencia (la dorada es el primero). Tocala para abrir su ficha.',
                       en:'Each card is a character or one of its uniforms: the color and the icon are those of its class, and the plate is its place in the reference list (the golden one is the first). Tap it to open its page.' },
  rc_roster_cmp_t:   { es:'Elegir para comparar', en:'Pick to compare' },
  rc_roster_cmp_x:   { es:'Tocá «Comparar» y después las tarjetas de hasta 4: se juntan a la derecha y, con dos o más, el botón de ahí te los muestra lado a lado. Volvé a tocar «Comparar» para dejar de elegir.',
                       en:'Tap «Compare» and then the cards of up to 4: they gather on the right and, with two or more, the button there shows them side by side. Tap «Compare» again to stop picking.' },
  rc_ficha_cab_t:    { es:'La ficha',            en:'The character page' },
  rc_ficha_cab_x:    { es:'Quién es, qué uniforme estás viendo y su clase, que le da el color a la pantalla. Las flechas de arriba (o ← y → del teclado) pasan al anterior y al siguiente de Personajes.',
                       en:'Who it is, which uniform you are viewing and its class, which gives the screen its color. The arrows above (or ← and → on the keyboard) go to the previous and next one in Characters.' },
  rc_ficha_tabs_t:   { es:'Las pestañas',        en:'The tabs' },
  rc_ficha_tabs_x:   { es:'La ficha va en pestañas: Resumen, Skills, Armado, Equipos y Fuentes son del juego; «Mi cuenta», a la derecha y con otro color, es lo tuyo con este personaje.',
                       en:'The page is split in tabs: Overview, Skills, Build, Teams and Sources come from the game; «My account», on the right and in another color, is your own things with this character.' },
  rc_ficha_resumen_t:{ es:'Dónde rinde', en:'Where it performs' },
  rc_ficha_resumen_x:{ es:'Su puesto en las listas principales; tocá uno para ver la lista. Si ese puesto es con otro uniforme, dice con cuál. Al lado, qué le da al equipo y qué necesita que le den.',
                       en:'Its place in the main lists; tap one to see the list. If that place is with another uniform, it says which. Next to it, what it gives the team and what it needs from others.' },
  rc_ficha_unis_t:   { es:'Los uniformes', en:'The uniforms' },
  rc_ficha_unis_x:   { es:'Elegí el uniforme por su retrato, con su puesto en la lista de referencia: todo lo demás pasa a ser de ese uniforme.',
                       en:'Pick the uniform by its portrait, with its place in the reference list: everything else switches to that uniform.' },
  rc_ficha_kit_t:    { es:'Skills: el kit de un vistazo', en:'Skills: the kit at a glance' },
  rc_ficha_kit_x:    { es:'El kit son todas sus skills juntas, una fila por skill como esta: cuánto pega, cada cuánto se usa y qué hace, separado por a quién le llega (a él, a sus aliados o al rival). Arriba, «Comparar con» marca lo que cambia contra otro uniforme suyo.',
                       en:'The kit is all its skills together, one row per skill like this one: how hard it hits, how often it is used and what it does, split by who gets it (itself, its allies or the enemy). Above, «Compare with» marks what changes against another of its uniforms.' },
  rc_ficha_skill_t:  { es:'Cada skill, en detalle', en:'Each skill, in detail' },
  rc_ficha_skill_x:  { es:'Más abajo va cada skill completa, etapa por etapa. Tocá su nombre (o uno de sus efectos) para abrir «Cómo funciona»: qué hace, cuándo y qué tan seguro es el dato.',
                       en:'Further down comes each skill in full, stage by stage. Tap its name (or one of its effects) to open «How it works»: what it does, when, and how sure the data is.' },
  rc_ficha_armado_t: { es:'Armado',              en:'Build' },
  rc_ficha_armado_x: { es:'Cómo armarlo según las guías: C.T.P., artefacto, ISO-8 y las opciones de uniforme. Las reglas generales de su tipo de ataque van plegadas al final.',
                       en:'How to build it according to the guides: C.T.P., artifact, ISO-8 and uniform options. The general rules for its attack type are folded at the end.' },
  rc_ficha_equipos_t: { es:'Equipos',            en:'Teams' },
  rc_ficha_equipos_x: { es:'Con quién rinde: los bonos de equipo que activa, los strikers (los que entran a ayudar en combate) y, más abajo, las combinaciones de tres que arma la app, cada una con su porqué.',
                       en:'Who it works with: the team bonuses it activates, the strikers (those who jump in to help in combat) and, further down, the teams of three the app puts together, each with its reason.' },
  rc_ficha_fuentes_t: { es:'Fuentes',            en:'Sources' },
  rc_ficha_fuentes_x: { es:'De dónde sale cada dato y en qué no coinciden las fuentes, lo que dicen de él las notas de cada actualización del juego y, si querés, un retrato tuyo para la app.',
                       en:'Where each piece of data comes from and where the sources disagree, what the notes of each game update say about it and, if you want, your own portrait for the app.' },
  rc_ficha_cuenta_t: { es:'Mi cuenta, en la ficha', en:'My account, on the page' },
  rc_ficha_cuenta_x: { es:'Lo tuyo con este personaje: en qué equipos tuyos está y cómo entraría en los demás, hasta dónde lo subiste, los atributos que les marcaste a sus skills y tus cambios a sus datos. Queda guardado en tu computadora y ninguna actualización lo pisa.',
                       en:'Your things with this character: which of your teams it is in and how it would fit in the others, how far you have upgraded it, the attributes you marked on its skills and your changes to its data. It is saved on your computer and no update overwrites it.' },
  rc_cmp_elegir_t:   { es:'Cómo se llega',       en:'How to get here' },
  rc_cmp_elegir_x:   { es:'A la comparativa se llega desde Personajes («Comparar» y tocá hasta 4) o desde una ficha («Comparar esta versión» o «Comparar sus versiones»). Acá, de ejemplo, dos personajes del roster.',
                       en:'You get to the comparison from Characters («Compare» and tap up to 4) or from a character page («Compare this version» or «Compare its versions»). Here, as an example, two characters from the roster.' },
  rc_cmp_metodos_t:  { es:'Cómo compararlos',    en:'How to compare them' },
  rc_cmp_metodos_x: { es:'Hay varias formas de comparar: skill por skill, efecto por efecto, lo que le dan al equipo, para PvP, en las listas o la ficha completa. La app marca la sugerida para los que elegiste y te dice por qué; tocá otra para cambiar.',
                       en:'There are several ways to compare: skill by skill, effect by effect, what they give the team, for PvP, in the lists or the full sheet. The app marks the suggested one for the ones you picked and tells you why; tap another to switch.' },
  rc_cmp_lado_t:     { es:'Lado a lado',         en:'Side by side' },
  rc_cmp_lado_x:     { es:'Una columna por personaje: el desplegable cambia de uniforme y la ✕ lo saca de la comparación. Debajo, cada dato en una fila, con el que más da marcado.',
                       en:'One column per character: the dropdown switches the uniform and the ✕ removes it from the comparison. Below, each piece of data in a row, with the one that gives the most marked.' },
  rc_tl_listas_t:    { es:'Qué lista ver',       en:'Which list to see' },
  rc_tl_listas_x:   { es:'Una tier list ordena a los personajes de mejor a peor según quien la hizo. Tocá una para verla: las principales y las de la comunidad (las publica thanosvibs, el sitio de donde salen los datos de la app) y las tuyas.',
                       en:'A tier list ranks the characters from best to worst according to whoever made it. Tap one to see it: the main ones and the community ones (published by thanosvibs, the site the app takes its data from) and your own.' },
  rc_tl_fila_t:      { es:'Las filas',           en:'The rows' },
  rc_tl_fila_x:      { es:'Cada fila es un puesto de esa lista, de mejor a peor, con el nombre que le puso su autor. Tocá a alguien, como a este, para abrir su ficha.',
                       en:'Each row is a place in that list, from best to worst, with the name its author gave it. Tap someone, like this one, to open their page.' },
  rc_tl_editar_t:    { es:'Tus listas',          en:'Your lists' },
  rc_tl_editar_x:    { es:'Con «Editar listas» podés crear las tuyas, copiar una de las publicadas y mover a cada uno de fila, arrastrándolo o tocándolo.',
                       en:'With «Edit lists» you can create your own, copy one of the published ones and move each one to another row, by dragging or tapping it.' },
  rc_modos_filtro_t: { es:'Qué modos ver',       en:'Which modes to see' },
  rc_modos_filtro_x: { es:'Todos los modos de juego, por cada cuánto se juegan: todos los días, cada semana, siempre abiertos o por evento. Tocá uno para verlo.',
                       en:'Every game mode, by how often it is played: every day, every week, always open or by event. Tap one to see it.' },
  rc_modos_modo_t:   { es:'Cada modo',           en:'Each mode' },
  rc_modos_modo_x:   { es:'Primero, qué es, qué pide y con quién jugarlo. Más abajo, plegado, todo lo que dicen las guías, con sus fuentes (donde no hay fuente, no se afirma).',
                       en:'First, what it is, what it asks for and who to play it with. Further down, folded, everything the guides say, with its sources (where there is none, nothing is claimed).' },
  rc_modos_armado_t: { es:'Armado general',      en:'General build' },
  rc_modos_armado_x: { es:'Al final de la página, el armado de PvE y de PvP para todos: C.T.P., ISO-8 y artefactos.',
                       en:'At the end of the page, the PvE and PvP build for everyone: C.T.P., ISO-8 and artifacts.' },
  rc_obj_tabs_t:     { es:'Un apartado por sistema', en:'One tab per system' },
  rc_obj_tabs_x:     { es:'Objetos junta el equipamiento del juego: C.T.P., ISO-8, bendiciones de Odín, emblemas, J.A.R.V.I.S. y cromos. Cada pestaña es una lista para consultar, con su búsqueda y sus filtros; el número dice cuántos hay.',
                       en:'Items gathers the game\'s gear: C.T.P., ISO-8, Odin\'s Blessings, emblems, J.A.R.V.I.S. and cards. Each tab is a list to look things up, with its search and filters; the number says how many there are.' },
  rc_obj_ctp_t:      { es:'Un C.T.P.',           en:'A C.T.P.' },
  rc_obj_ctp_x:      { es:'Cada C.T.P. en una línea; tocalo para ver sus opciones con los valores del grado elegido arriba (normal, poderoso o brillante), de dónde se consigue y a qué personajes se lo pone la guía de armado.',
                       en:'Each C.T.P. on one line; tap it to see its options with the values of the grade chosen above (normal, mighty or brilliant), where to get it and which characters the build guide gives it to.' },
  rc_obj_iso_t:      { es:'Piedras y sets de ISO-8', en:'ISO-8 stones and sets' },
  rc_obj_iso_x:      { es:'Arriba, las piedras con su color y qué stat conviene; abajo, cada set con sus piezas (los puntos de color), lo que da y su activación. «Da» filtra los sets que suben un stat.',
                       en:'Above, the stones with their colour and which stat to roll; below, each set with its pieces (the colour dots), what it gives and its activation. "Gives" filters the sets that raise a stat.' },
  rc_obj_odin_t:     { es:'Una bendición de Odín', en:"An Odin's Blessing" },
  rc_obj_odin_x:     { es:'Sus dos stats con el total; al abrirla, el valor, el bono de amplificación y de dónde cae. «Cómo funciona» explica el despertar y cuántas se equipan.',
                       en:'Its two stats with the total; open it for the value, the amplification bonus and where it drops. "How it works" explains awakening and how many can be equipped.' },
  rc_obj_emblemas_t: { es:'Emblemas por colección', en:'Emblems by collection' },
  rc_obj_emblemas_x: { es:'Filtrá por colección (cada una rige en un modo), rareza o tipo, o por lo que dan. Cada emblema muestra su valor en el nivel 60 y, al abrirlo, el de cada nivel.',
                       en:'Filter by collection (each one applies in a mode), rarity or type, or by what they give. Each emblem shows its level 60 value and, opened, the value at every level.' },
  rc_obj_jarvis_t:   { es:'Qué es J.A.R.V.I.S.', en:'What J.A.R.V.I.S. is' },
  rc_obj_jarvis_x:   { es:'Los potenciadores de equipo de J.A.R.V.I.S.: cómo se arman los preajustes, en qué modos rigen y abajo los chips de cada tipo. Las fuentes no dan sus valores: la página lo dice.',
                       en:'The J.A.R.V.I.S. team buffs: how presets are built, which modes they apply in and, below, the chips of each kind. The sources do not give their values: the page says so.' },
  rc_cromos_buscar_t: { es:'Qué cromo da qué',   en:'Which card gives what' },
  rc_cromos_buscar_x: { es:'Los cromos de cómic suman estadísticas a todos tus personajes. Elegí un stat en «Da este stat» para ver cuáles lo dan, fijo o como opción posible; también se busca por nombre.',
                       en:'Comic cards add stats to all your characters. Pick a stat in «Gives this stat» to see which ones give it, fixed or as a possible option; you can also search by name.' },
  rc_cromos_filtros_t: { es:'Filtros y calidad', en:'Filters and quality' },
  rc_cromos_filtros_x: { es:'Filtrá por tipo, si es premium, lo que se activa en combate o la colección. «Calidad de las fijas» elige con qué calidad (1 a 7) se ven los valores de las fijas.',
                       en:'Filter by type, whether it is premium, what triggers in combat or the collection. «Quality of the fixed stats» picks the quality (1 to 7) the fixed values are shown with.' },
  rc_cromos_cromo_t: { es:'Un cromo',            en:'A card' },
  rc_cromos_cromo_x: { es:'Cada cromo con sus fijas y lo que valen, las opciones posibles de cada grado con lo que vale esa casilla (⚡: se activa en combate, con su texto del juego), su colección y de dónde sale, y de qué fuente es cada cosa. «Mazo 1» y «Mazo 2» lo ponen en tus mazos o lo sacan; su calidad y qué opción le salió se anotan en Mi cuenta › Cromos.',
                       en:'Each card with its fixed stats and what they are worth, the possible options for each grade with what that slot is worth (⚡: it triggers in combat, with its game text), its collection and where it comes from, and which source each thing is from. «Deck 1» and «Deck 2» put it in your decks or take it out; its quality and which option you got are noted in My account › Cards.' },
  rc_cromos_col_t:   { es:'Colecciones',         en:'Collections' },
  rc_cromos_col_x:   { es:'Las colecciones: qué da cada una al completarla y qué cromos la forman (tocá uno para ir a él). Un cromo cuenta cuando lo tenés en mítico, aunque no esté en un mazo.',
                       en:'The collections: what each one gives when completed and which cards make it up (tap one to go to it). A card counts once you have it at mythic, even if it is not in a deck.' },
  rc_gl_tabs_t:      { es:'Dos pestañas',        en:'Two tabs' },
  rc_gl_tabs_x:      { es:'La primera, los términos de las skills como los usa el juego. La segunda, cada efecto que la app reconoce y cómo se lee en PvE y en PvP.',
                       en:'The first one, the skill terms as the game uses them. The second one, each effect the app recognizes and how it reads in PvE and in PvP.' },
  rc_gl_buscar_t:    { es:'Buscar un término',   en:'Search a term' },
  rc_gl_buscar_x:    { es:'Escribilo en español, en inglés o en coreano. Si está en la otra pestaña, te lo dice.',
                       en:'Type it in Spanish, English or Korean. If it is in the other tab, it tells you.' },
  rc_gl_entrada_t:   { es:'Una entrada',         en:'An entry' },
  rc_gl_entrada_x:   { es:'Cada entrada va plegada en una línea: tocala para ver qué es. Los enlaces de adentro llevan a otros términos.',
                       en:'Each entry is folded into one line: tap it to see what it is. The links inside take you to other terms.' },
  rc_hi_pj_t:        { es:'Por personaje o modo', en:'By character or mode' },
  rc_hi_pj_x:        { es:'Qué llegó en cada versión del juego. Elegí un personaje o un modo para ver solo lo suyo.',
                       en:'What arrived in each game version. Pick a character or a mode to see only what concerns it.' },
  rc_hi_tipo_t:      { es:'Por tipo',            en:'By type' },
  rc_hi_tipo_x:     { es:'Elegí qué tipo de novedad ver: personajes nuevos, uniformes, Tier-3, Potencial Trascendido, Tier-4, skills y balance o modos de juego.',
                       en:'Pick which kind of news to see: new characters, uniforms, Tier-3, Potential Transcendence, Tier-4, skills and balance or game modes.' },
  rc_hi_version_t:   { es:'Cada versión',        en:'Each version' },
  rc_hi_version_x:   { es:'La más nueva arriba: tocala para abrirla o cerrarla. Adentro, los links a las notas oficiales y una fila por personaje.',
                       en:'The newest on top: tap it to open or close it. Inside, the links to the official notes and one row per character.' },
  rc_guia_temas_t:   { es:'Tres temas cortos',   en:'Three short topics' },
  rc_guia_temas_x:   { es:'Cómo progresa un personaje (los pasos, cómo armarlo y los topes), qué jugar cada día y cada semana, y cómo decidir con la app. Cada pestaña se lee entera en pocos minutos.',
                       en:'How a character grows (the steps, how to build it and the caps), what to play each day and each week, and how to decide with the app. Each tab can be read in full in a few minutes.' },
  rc_guia_marcas_t:  { es:'De dónde sale cada cosa', en:'Where each thing comes from' },
  rc_guia_marcas_x:  { es:'Cada punto dice si es un dato del juego (con su fuente: tocala para verla), el criterio de alguien, algo que solo da una guía de un jugador sin confirmar, o dos fuentes que no coinciden.',
                       en:'Each point says whether it is a fact about the game (with its source: tap it to see it), someone\'s view, something only a player-made guide gives, unconfirmed, or two sources that disagree.' },
  rc_guia_ir_t:      { es:'Y adónde ir',         en:'And where to go' },
  rc_guia_ir_x:      { es:'Los botones de cada punto llevan a donde la app lo tiene: el modo, el objeto, tu roster o el planificador. «Atrás» (Alt+← o el botón de volver del mouse) vuelve a la Guía.',
                       en:'Each point\'s buttons take you to where the app has it: the mode, the item, your roster or the planner. «Back» (Alt+← or the mouse back button) returns to the Guide.' },
  rc_cu_tabs_t:      { es:'Mi cuenta',           en:'My account' },
  rc_cu_tabs_x:      { es:'Todo lo que anotás vos, separado de los datos del juego, en cuatro lugares. Se guarda en tu computadora y ninguna actualización lo pisa.',
                       en:'Everything you note down yourself, apart from the game data, in four places. It is saved on your computer and no update overwrites it.' },
  rc_cu_resumen_t:   { es:'Resumen',             en:'Overview' },
  rc_cu_roster_t:    { es:'A quién tenés',       en:'Who you own' },
  rc_cu_roster_x:    { es:'A quién tenés y en qué categoría, un toque por personaje: «No», T1, 6★, T2, T3 (o TP) y T4. Si lo usás con un uniforme, elegilo al lado. Arriba están la búsqueda y los filtros del roster.',
                       en:'Who you own and at what tier, one tap per character: «No», T1, 6★, T2, T3 (or TP) and T4. If you use them with a uniform, pick it next to it. At the top are the roster search and filters.' },
  rc_cu_plan_t:      { es:'Qué jugar hoy',       en:'What to play today' },
  rc_cu_plan_x:      { es:'Elegí Jefe mundial (dificultad, jefe y fases) o Batalla de alianza (día y modo) y seguí los pasos: qué pide, quiénes de tu roster lo cumplen, en qué orden los pone la lista de la comunidad y quién le da algo al que pega. Lo armado se pone en la mesa.',
                       en:'Pick World Boss (difficulty, boss and stages) or Alliance Battle (day and mode) and follow the steps: what it asks for, who in your roster meets it, how the community list orders them and who gives something to the damage dealer. What you put together goes on the desk.' },
  rc_cu_resumen_x:   { es:'Cada lugar, con sus partes y cuánto tenés en cada una. Tocá una para ir.',
                       en:'Each place, with its parts and how much you have in each. Tap one to go there.' },
  rc_cu_equipos_t:   { es:'Tus equipos',         en:'Your teams' },
  rc_cu_equipos_x:   { es:'Los equipos que guardaste, con su líder y la sinergia que estima la app. Se arman en la mesa, a la derecha (en el celular, en la pestaña de abajo).',
                       en:'The teams you saved, with their leader and the synergy the app estimates. They are built on the desk, on the right (on a phone, in the tab at the bottom).' },
  rc_cu_progreso_t:  { es:'Progreso',            en:'Progress' },
  rc_cu_progreso_x:  { es:'Por personaje, hasta qué paso de la hoja de ruta llegaste y los topes que cargaste. Se anota en la ficha de cada uno, pestaña «Mi cuenta».',
                       en:'For each character, which step of the roadmap you reached and the caps you entered. It is noted on each character\'s page, «My account» tab.' },
  rc_cu_propios_t:   { es:'Personajes propios',  en:'Own characters' },
  rc_cu_propios_x:   { es:'Los personajes que creaste a mano y los que les cambiaste datos.', en:'The characters you created by hand and the ones whose data you changed.' },
  rc_cu_marcas_t:    { es:'Atributos marcados',  en:'Marked attributes' },
  rc_cu_marcas_x:   { es:'Lo que les marcaste a las skills (por ejemplo, rotura de guardia o que ignora objetivo). Se marca en la ficha, pestaña «Mi cuenta», con «Marcar atributos».',
                       en:'What you marked on skills (for example, guard break or ignore targeting). You mark it on the character page, «My account» tab, with «Mark attributes».' },
  rc_cu_cromos_t:    { es:'Tus mazos',           en:'Your decks' },
  rc_cu_cromos_x:    { es:'Tus dos mazos de cinco cromos: poné un cromo en cada lugar, anotá su calidad y qué opción le salió en cada grado, y abajo ves cuánto suma cada mazo en cada stat y qué falta anotar.',
                       en:'Your two decks of five cards: put a card in each slot, note its quality and which option you got for each grade, and below you see how much each deck adds up in each stat and what is still to note.' },
  rc_cu_capa_t:      { es:'Tu copia',            en:'Your copy' },
  rc_cu_capa_x:     { es:'Todo lo tuyo vive en un archivo, tu capa. «Exportar» baja una copia; «Importar» carga una (por ejemplo, en otra computadora) y reemplaza la que tenés; «Borrar todo lo mío» la deja vacía.',
                       en:'All your things live in one file, your layer. «Export» downloads a copy; «Import» loads one (for example, on another computer) and replaces the one you have; «Delete everything of mine» empties it.' },
  rc_mesa_boton_t:   { es:'La mesa',             en:'The desk' },
  rc_mesa_boton_x:   { es:'Donde se arma un equipo. El botón «Mesa» de arriba la abre al costado de cualquier sección; en Mi cuenta › Tus equipos está siempre a la vista.',
                       en:'Where a team is built. The «Desk» button at the top opens it beside any section; in My account › Your teams it is always visible.' },
  rc_mesa_lugares_t: { es:'Los lugares',         en:'The slots' },
  rc_mesa_lugares_x: { es:'Los integrantes en orden: el primero es el líder, como en el juego. Arriba se elige el modo. Para sumar a alguien: «Poner en la mesa» en su ficha o «+» en la lista de la izquierda.',
                       en:'The members in order: the first one is the leader, as in the game. The mode is picked at the top. To add someone: «Put on the desk» on their page or «+» in the list on the left.' },
  rc_mesa_guardar_t: { es:'Guardar el equipo',   en:'Save the team' },
  rc_mesa_guardar_x: { es:'Con dos o más, ponele un nombre y «Guardar en Mis equipos» lo suma a tus equipos.', en:'With two or more, give it a name and «Save to My teams» adds it to your teams.' },

  f_class:           { es:'Clase',               en:'Class' },
  f_role:            { es:'Rol',                 en:'Role' },
  f_tier:            { es:'Tier',                en:'Tier' },
  f_side:            { es:'Bando',               en:'Side' },
  f_instinct:        { es:'Instinto',            en:'Instinct' },
  f_race:            { es:'Raza',                en:'Race' },
  f_origin:          { es:'Origen',              en:'Origin' },
  f_ability:         { es:'Habilidad',           en:'Ability' },
  f_shortcuts:       { es:'Atajos',              en:'Shortcuts' },
  f_only_t4:         { es:'Solo T4',             en:'T4 only' },
  f_transcended:     { es:'Trascendidos',        en:'Transcended' },
  f_new:             { es:'Nuevos',              en:'New' },
  f_reflist:         { es:'Lista de referencia (define la posición que se muestra)',
                       en:'Reference list (sets the position shown)' },
  none_f:            { es:'— ninguna —',         en:'— none —' },

  no_match:          { es:'Ningún personaje o uniforme coincide con estos filtros.',
                       en:'No character or uniform matches these filters.' },
  clear_filters:     { es:'Limpiar filtros',     en:'Clear filters' },

  c_character:       { es:'Personaje',           en:'Character' },
  c_instinct:        { es:'Instinto',            en:'Instinct' },
  c_roles:           { es:'Roles',               en:'Roles' },
  c_striker:         { es:'Striker',             en:'Striker' },
  sk_bar_ult:        { es:'se carga con la barra de ult', en:'charged by the ult bar' },
  sk_bar_stk:        { es:'se carga con la barra de striker', en:'charged by the striker bar' },
  c_worldboss:       { es:'Jefe mundial',          en:'World Boss' },
  c_skills:          { es:'Skills',              en:'Skills' },
  c_list:            { es:'Lista',               en:'List' },
  base:              { es:'Base',                en:'Base' },
  transcended_tag:   { es:'Trascendido', en:'Transcended' },
  new_tag:           { es:'Nuevo', en:'New' },

  back_roster:       { es:'Volver a Personajes', en:'Back to Characters' },
  back_to:           { es:'Volver a {x}',        en:'Back to {x}' },
  compare_this:      { es:'Comparar esta versión', en:'Compare this version' },
  pick_primero:      { es:'Primero, las versiones de {x}', en:'First, the versions of {x}' },
  edit:              { es:'Editar',              en:'Edit' },
  d_uniform:         { es:'Uniforme',            en:'Uniform' },
  ft_resumen:        { es:'Resumen',             en:'Overview' },
  ft_skills:         { es:'Skills',              en:'Skills' },
  an_escala:         { es:'Escala con',          en:'Scales with' },
  an_tipos:          { es:'Daño',                en:'Damage' },
  an_elems:          { es:'Elementos',           en:'Elements' },
  an_sin_elem:       { es:'sin elemento',        en:'no element' },
  an_e:              { es:'Para él',             en:'For itself' },
  an_q:              { es:'Para el equipo',      en:'For the team' },
  an_r:              { es:'Contra el rival',     en:'Against the foe' },
  an_i:              { es:'Para sus invocaciones', en:'For its summons' },
  an_titulo:         { es:'Lo que lo distingue', en:'What sets it apart' },
  an_nota:           { es:'Cada efecto de sus skills con su mayor número, de qué skills sale, cuánto dura y cada cuánto; lo que lo distingue del resto del roster; el daño de cada skill; y lo que el catálogo lee distinto en PvE y en PvP.',
                       en:'Each effect of its skills with its highest number, which skills it comes from, how long it lasts and how often; what sets it apart from the rest of the roster; each skill\'s damage; and what the catalog reads differently in PvE and PvP.' },
  an_alto:           { es:'Tanto o más que el {n}%', en:'At least {n}%' },
  an_alto_t:         { es:'Su número es tanto o más que el de ese % de las variantes que tienen el efecto.', en:'Its number is as high as or higher than that % of the variants with the effect.' },
  an_raro:           { es:'Lo tiene el {n}%', en:'{n}% have it' },
  an_raro_t:         { es:'Ese % de las variantes del roster tiene este efecto.', en:'That % of the roster\'s variants has this effect.' },
  an_tienen:         { es:'lo tiene el {n}%',    en:'{n}% have it' },
  an_nada_distingue: { es:'Nada de lo que hace es raro ni tiene un número alto contra el roster.', en:'Nothing it does is rare or has a high number against the roster.' },
  an_siempre:        { es:'Siempre activo',      en:'Always active' },
  an_recarga:        { es:'recarga {c} s',       en:'cooldown {c} s' },
  an_por_carga:      { es:'Con la definitiva o el striker: van por carga.', en:'With the ultimate or the striker: they charge up.' },
  an_uso:            { es:'{n}% del tiempo ({d} s cada {c} s)', en:'{n}% of the time ({d} s every {c} s)' },
  an_dano_skill:     { es:'Daño por skill',      en:'Damage per skill' },
  an_dano_nota:      { es:'% del ataque, sumando sus golpes, y su parte del total ({n}%).', en:'% of attack, adding up its hits, and its share of the total ({n}%).' },
  an_solo_pve:       { es:'Solo en PvE',         en:'PvE only' },
  an_solo_pvp:       { es:'Solo en PvP',         en:'PvP only' },
  an_pie:            { es:'«Tiempo activo» es una estimación: duración ÷ recarga, sin animaciones ni rotación. «Lo tiene el N%»: de todas las variantes (raro: {r}% o menos). «Tanto o más que el N%»: contra las que tienen el efecto, por su mayor número (alto: {a}% o más). «PvP»: lo que más vale en PvP según Ezequiel. Las lecturas de PvE y PvP son las del catálogo de efectos (Glosario).',
                       en:'«Time active» is an estimate: duration ÷ cooldown, without animations or rotation. «N% have it»: of all variants (rare: {r}% or less). «At least N%»: against those with the effect, by its highest number (high: {a}% or more). «PvP»: what matters most in PvP according to Ezequiel. The PvE and PvP readings are those of the effect catalog (Glossary).' },
  an_k_dano:         { es:'Daño',                en:'Damage' },
  an_del_total:      { es:'{n}% del total',      en:'{n}% of the total' },
  an_k_distingue:    { es:'Lo distingue',        en:'Sets it apart' },
  an_k_activo:       { es:'Tiempo activo',       en:'Time active' },
  an_k_solo_pve:     { es:'Solo en PvE',         en:'PvE only' },
  an_pve_pvp:        { es:'PvE y PvP',           en:'PvE and PvP' },
  an_varia:          { es:'varía:',              en:'varies:' },
  an_dura:           { es:'dura',                en:'lasts' },
  an_no_sirve:       { es:'No le sirve',         en:'Not useful to it' },
  an_no_sirve_t:     { es:'Es para él, pero le sirve solo {x}.', en:'It is for itself, but it only helps {x}.' },
  an_otorga:         { es:'Otorga un efecto que la fuente no dice', en:'Grants an effect the source does not name' },
  an_otorga_t:       { es:'La skill dice «Acquires the following effect» y no trae ese efecto. Si es un liderazgo o un soporte, Leads & Supports suele decir cuál es (pestaña Resumen).',
                       en:'The skill says "Acquires the following effect" and does not include it. If it is a leadership or a support, Leads & Supports usually says which (Overview tab).' },
  an_sc:             { es:'Sin clasificar',      en:'Not classified' },
  an_sc_t:           { es:'Efectos que el catálogo todavía no clasifica (thanosvibs sumó una etiqueta nueva): se ven como los publica la fuente.',
                       en:'Effects the catalog does not classify yet (thanosvibs added a new label): shown as the source publishes them.' },
  an_roles_t:        { es:'No existen en el juego: dicen qué le aporta al equipo. Soporte: le da algo a sus aliados fuera del liderazgo. Tanque: provoca o le baja al equipo el daño que recibe. Control: le aplica al rival 3 o más controles distintos. Daño: todos.',
                       en:'They do not exist in the game: they say what it brings to the team. Support: gives something to its allies outside its leadership. Tank: provokes or lowers the damage the team takes. Control: applies 3 or more different controls to the foe. Damage: everyone.' },
  cert_comprobado:   { es:'comprobado',          en:'verified' },
  cert_probable:     { es:'probable',            en:'likely' },
  cert_conjetura:    { es:'conjetura',           en:'conjecture' },
  // «Cómo funciona» de una skill (se abre al tocarla en la pestaña Skills)
  tt_cerrar:         { es:'Cerrar (Esc)',        en:'Close (Esc)' },
  tt_como:           { es:'Cómo funciona',       en:'How it works' },
  tt_cuando:         { es:'Cuándo, cuánto, a quién', en:'When, how much, to whom' },
  tt_texto:          { es:'Texto del juego',     en:'Game text' },
  tt_certeza:        { es:'Certeza y fuentes',   en:'Certainty and sources' },
  tt_coreano:        { es:'Diferencias entre idiomas (el coreano es el original)', en:'Differences between languages (Korean is the original)' },
  tt_vacia:          { es:'La fuente no publica efectos para esta skill.', en:'The source publishes no effects for this skill.' },
  tt_grupo:          { es:'Grupo',               en:'Group' },
  tt_recarga:        { es:'Recarga',             en:'Cooldown' },
  rc_skill:          { es:'la skill se recarga en {n}', en:'the skill recharges in {n}' },
  rc_efecto:         { es:'según Leads & Supports, el efecto {x} se recarga en {n}', en:'per Leads & Supports, the {x} effect recharges in {n}' },
  rc_efectos:        { es:'según Leads & Supports, los efectos {x} se recargan en {n}', en:'per Leads & Supports, the {x} effects recharge in {n}' },
  tt_sin_dato:       { es:'la fuente no la publica', en:'the source does not publish it' },
  tt_carga:          { es:'Carga que da',        en:'Charge it gives' },
  tt_al_usar:        { es:'al usarla',           en:'when used' },
  tt_sin_cond:       { es:'sin condición: la fuente no publica una activación', en:'no condition: the source publishes no activation' },
  tt_etapa_sin_ac:   { es:'la etapa no publica una propia', en:'the stage publishes none of its own' },
  tt_etapa_vacia:    { es:'La fuente no publica efectos en esta etapa.', en:'The source publishes no effects in this stage.' },
  tt_ls:             { es:'Según Leads & Supports', en:'According to Leads & Supports' },
  tt_ls_api:         { es:'Según la skill del juego', en:'According to the game skill' },
  tt_ls_mixto:       { es:'Según Leads & Supports y la skill del juego', en:'According to Leads & Supports and the game skill' },
  tt_en:             { es:'En inglés, como lo publica thanosvibs', en:'In English, as thanosvibs publishes it' },
  tt_es:             { es:'En español, con la traducción de la app', en:'In Spanish, with the app\'s translation' },
  tt_ko_no:          { es:'En coreano: los datos no traen el texto de las skills en coreano.', en:'In Korean: the data has no Korean text for skills.' },
  tt_ko_terminos:    { es:'Sus términos del glosario del juego, en coreano:', en:'Its game glossary terms, in Korean:' },
  tt_ko_sin:         { es:'Tampoco tiene términos del glosario del juego.', en:'It has no game glossary terms either.' },
  tt_f_texto:        { es:'Texto, números, activación y objetivo: los publica thanosvibs (API de skills).', en:'Text, numbers, activation and target: published by thanosvibs (skills API).' },
  tt_f_trad:         { es:'La traducción al español es la de la app, por patrón.', en:'The Spanish translation is the app\'s own, by pattern.' },
  tt_f_sintrad:      { es:'{n} sin traducir: va el inglés.', en:'{n} untranslated: shown in English.' },
  tt_f_analisis:     { es:'Qué efecto es cada uno y a quién le llega: el catálogo y el análisis de la app (docs/MODELO.md, etapa 2). Los datos no traen una certeza para eso.',
                       en:'Which effect each one is and whom it reaches: the app\'s catalog and analysis (docs/MODELO.md, stage 2). The data carries no certainty for that.' },
  tt_f_lecturas:     { es:'Lecturas de PvE y PvP', en:'PvE and PvP readings' },
  tt_del_grupo:      { es:'(la del grupo {x})',   en:'(the {x} group\'s)' },
  tt_f_glosario:     { es:'Glosario del juego',   en:'Game glossary' },
  tt_dif_nada:       { es:'Sus términos del glosario del juego dicen lo mismo en coreano, en inglés y en español.', en:'Its game glossary terms say the same in Korean, English and Spanish.' },
  tt_dif_sin:        { es:'No tiene términos del glosario del juego: no hay con qué comparar.', en:'It has no game glossary terms: there is nothing to compare.' },
  el_Physical:       { es:'físico',              en:'physical' },
  el_Energy:         { es:'de energía',          en:'energy' },
  el_Fire:           { es:'fuego',               en:'fire' },
  el_Cold:           { es:'frío',                en:'cold' },
  el_Lightning:      { es:'rayo',                en:'lightning' },
  el_Poison:         { es:'veneno',              en:'poison' },
  el_Mind:           { es:'mental',               en:'mind' },
  ft_armado:         { es:'Armado',              en:'Build' },
  ft_progreso:       { es:'Tu progreso',         en:'Your progress' },
  ft_fuentes:        { es:'Fuentes',             en:'Sources' },
  ft_cuenta:         { es:'Mi cuenta',           en:'My account' },
  fc_note:           { es:'Lo tuyo con este personaje. Se guarda en tu capa; lo demás de la ficha son datos del juego.', en:'Your own things for this character. Saved in your layer; the rest of the sheet is game data.' },
  fc_marcas:         { es:'Atributos que marcaste', en:'Attributes you marked' },
  fc_marcas_none:    { es:'No marcaste atributos en las skills de esta versión.', en:'You have not marked attributes on this version’s skills.' },
  fc_datos:          { es:'Tus cambios a sus datos', en:'Your changes to its data' },
  fc_datos_creado:   { es:'Lo creaste vos: no viene de los datos del juego.', en:'You created it: it does not come from the game data.' },
  fc_datos_editado:  { es:'Editaste sus datos: lo que se ve en la ficha es tu versión.', en:'You edited its data: the sheet shows your version.' },
  fc_datos_none:     { es:'Sin cambios: la ficha muestra los datos del juego.', en:'No changes: the sheet shows the game data.' },
  fc_marcando:       { es:'Marcando atributos: tildá en cada skill los que tiene.', en:'Marking attributes: tick on each skill the ones it has.' },
  kit_title:         { es:'El kit de un vistazo', en:'The kit at a glance' },
  kit_note:          { es:'Una fila por skill: cuánto pega (la suma de sus golpes, en % del ataque, y su parte del total), cada cuánto, y lo que hace, separado por a quién le llega. El nombre lleva al detalle de la skill, más abajo; cada efecto abre su «Cómo funciona».',
                       en:'One row per skill: how hard it hits (the sum of its hits, in % of attack, and its share of the total), how often, and what it does, split by who gets it. The name jumps to the skill’s detail below; each effect opens its “How it works”.' },
  kit_skill:         { es:'Skill',               en:'Skill' },
  kit_cuando:        { es:'Cada cuánto',         en:'How often' },
  kit_constante:     { es:'constante',           en:'always on' },
  kit_barra_ult:     { es:'barra de ult',        en:'ult bar' },
  kit_barra_stk:     { es:'barra de striker',    en:'striker bar' },
  kit_total:         { es:'Daño total: {n}%',    en:'Total damage: {n}%' },
  kit_con:           { es:'Comparar con',        en:'Compare with' },
  kit_con_nada:      { es:'otra versión…',       en:'another version…' },
  kit_antes:         { es:'antes {x}',           en:'was {x}' },
  kit_solo_en:       { es:'Solo en {x}',         en:'Only in {x}' },
  kit_nueva:         { es:'skill nueva',         en:'new skill' },
  kit_sc:            { es:'{n} sin clasificar',  en:'{n} unclassified' },
  kit_dif_note:      { es:'Contra {x}: «+» lo que esta versión suma, «≠» lo que cambia (con lo de antes) y, tachado, lo que {x} tiene y esta no.',
                       en:'Against {x}: “+” what this version adds, “≠” what changes (with the previous value) and, struck through, what {x} has and this one lacks.' },
  st_dano:           { es:'Daño',                en:'Damage' },
  ay_label:          { es:'Cómo se lee',         en:'How to read it' },
  rs_da:             { es:'Le da al equipo', en:'Gives the team' },
  rs_necesita:       { es:'Necesita', en:'Needs' },
  fi_sin_puestos:    { es:'No está en ninguna de las listas principales.', en:'It is not in any of the main lists.' },
  fi_con:            { es:'con {u}', en:'with {u}' },
  fi_la_base:        { es:'la base', en:'the base' },
  fi_sin_uni:        { es:'Sin uniforme', en:'No uniform' },
  fi_trans:          { es:'trascendido', en:'transcended' },
  fi_mas_fx:         { es:'y {n} más', en:'and {n} more' },
  fi_mas_sop:        { es:'Y {n} más, con su detalle', en:'And {n} more, in detail' },
  fi_mas_sop_1:      { es:'Y 1 más, con su detalle', en:'And 1 more, in detail' },
  fi_ver_sop:        { es:'Ver el detalle', en:'See the details' },
  fi_pesa_pvp:       { es:'Pesa en PvP', en:'Matters in PvP' },
  an_todo:           { es:'Todo lo que hacen sus skills, por a quién le llega', en:'Everything its skills do, by who gets it' },
  us_listas:         { es:'Todas las listas donde aparece', en:'Every list it appears in' },
  rs_quien:          { es:'Quién es',            en:'Who it is' },
  rs_ver_armado:     { es:'Armado para PvE y PvP', en:'Build for PvE and PvP' },
  rs_det_sop:        { es:'Lo que le da al equipo, completo: activación, recarga, condiciones y categorías',
                       en:'What it gives the team, in full: activation, cooldown, conditions and categories' },
  rs_mas_fuentes:    { es:'Lo demás que dicen las fuentes', en:'What else the sources say' },
  rs_ctp_armado:     { es:'guía de armado',      en:'building guide' },
  rs_ctp_ideal:      { es:'Ideal CTP List',      en:'Ideal CTP List' },
  sk_resumen:        { es:'Strikers: {n} con él ({a} lo ayudan, él ayuda a {b})', en:'Strikers: {n} with it ({a} help it, it helps {b})' },
  sk_con:            { es:'Con',                 en:'With' },
  sk_lo_ayudan:      { es:'Aparece junto a él',  en:'Shows up next to it' },
  sk_el_ayuda:       { es:'Él aparece junto al otro', en:'It shows up next to them' },
  sk_no:             { es:'no',                  en:'no' },
  sk_de_nadie:       { es:'No es striker de nadie en la wiki.', en:'It is nobody\'s striker on the wiki.' },
  sk_sin_dato:       { es:'sin dato',            en:'no data' },
  sk_sin_dato_t:     { es:'La wiki no tiene la pestaña Striker de este personaje.', en:'The wiki has no Striker tab for this character.' },
  ft_equipos:        { es:'Equipos',             en:'Teams' },
  nav_prev:          { es:'Anterior del listado', en:'Previous in the list' },
  nav_next:          { es:'Siguiente del listado', en:'Next in the list' },
  nav_pos:           { es:'{i} de {n}',          en:'{i} of {n}' },
  nav_out:           { es:'fuera del listado',   en:'not in the list' },
  nav_title:         { es:'Posición en el listado del roster, con sus filtros y su orden (también con ← y →)',
                       en:'Position in the roster list, with its filters and order (also with ← and →)' },
  eq_mine:           { es:'En tus equipos',      en:'In your teams' },
  eq_none:           { es:'Todavía no armaste equipos. Cuando armes, acá vas a ver en cuáles está y cómo entraría en los demás.',
                       en:'You have not built any team yet. Once you do, this shows which ones it is in and how it would fit the others.' },
  eq_in_none:        { es:'No está en ninguno de tus equipos.', en:'It is not in any of your teams.' },
  eq_build:          { es:'Llevar a la mesa',    en:'Take to the desk' },
  eq_why:            { es:'Por qué',             en:'Why' },
  pq_abrir:          { es:'Por qué y C.T.P.',    en:'Why and C.T.P.' },
  pq_abrir_t:        { es:'De dónde salen los puntos, quién lidera y por qué, lo que recibe y aporta cada integrante y sus C.T.P. recomendados',
                       en:'Where the points come from, who leads and why, what each member gets and gives, and their recommended C.T.P.' },
  pq_puntos:         { es:'De dónde salen los puntos', en:'Where the points come from' },
  pq_lidera_ctx:     { es:'Lidera {x}: su liderazgo suma {p} en {c}.', en:'{x} leads: its leadership adds {p} in {c}.' },
  pq_lidera_sc:      { es:'Lidera {x}: su liderazgo suma {p} en la sinergia (2 por cada liderazgo que le llega y le sirve a otro integrante; 3 si es Notable).',
                       en:'{x} leads: its leadership adds {p} to the synergy (2 for each leadership that reaches and helps another member; 3 if Notable).' },
  pq_lidera_sin:     { es:'Lidera {x}, aunque no tiene liderazgo: ninguno suma en {c}.', en:'{x} leads, although it has no leadership: none adds in {c}.' },
  pq_demas:          { es:'Los demás: {l}.',     en:'The others: {l}.' },
  pq_cand:           { es:'{x}, {p}',            en:'{x}, {p}' },
  pq_cand_sin:       { es:'{x} no tiene liderazgo', en:'{x} has no leadership' },
  pq_cand_anti:      { es:'{x} no puede liderar: con su liderazgo, no todos tienen anti-mermas', en:'{x} cannot lead: with its leadership, not everyone has debuff removal' },
  pq_empate_puesto:  { es:'Empata con {y}: lidera por estar mejor ubicado en las tier lists ({l}).', en:'Tied with {y}: it leads because it ranks better in the tier lists ({l}).' },
  pq_empate_orden:   { es:'Con {y} empata también en las tier lists ({l}): decide un orden fijo.', en:'With {y} it is also tied in the tier lists ({l}): a fixed order decides.' },
  pq_sin_lider:      { es:'Nadie lidera: ningún liderazgo le llega y le sirve a otro integrante.', en:'Nobody leads: no leadership reaches and helps another member.' },
  pq_p_sop:          { es:'Soportes',            en:'Supports' },
  pq_p_bonos:        { es:'Bonos de equipo',     en:'Team bonuses' },
  pq_p_otras:        { es:'Roles, clases y ventaja de clase', en:'Roles, classes and class advantage' },
  pq_integrantes:    { es:'Integrantes',         en:'Members' },
  pq_recibe:         { es:'Lo que recibe {x}',   en:'What {x} gets' },
  pq_nada:           { es:'Ningún soporte ni liderazgo le llega y le sirve.', en:'No support or leadership reaches it and is useful to it.' },
  pq_col_efecto:     { es:'Efecto',              en:'Effect' },
  pq_col_total:      { es:'Total',               en:'Total' },
  pq_tope:           { es:'Tope de la guía: {t}.', en:'Guide cap: {t}.' },
  pq_tope_base:      { es:'{n}% (desde {b}%)',   en:'{n}% (from {b}%)' },
  pq_tope_t:         { es:'El tope lo dice la guía. Acá se cuenta solo lo de esta tabla: lo que el personaje ya tiene (su equipo, sus C.T.P., los bonos de equipo) lo acerca más.',
                       en:'The guide sets the cap. Only this table is counted here: what the character already has (gear, C.T.P.s, team bonuses) brings it closer.' },
  pq_tope_pasa:      { es:'Pasa el tope: los potenciadores suman {x}% y hasta el tope quedan {r}%; lo de más no suma.',
                       en:'Over the cap: the buffs add up to {x}% and only {r}% is left to the cap; the rest adds nothing.' },
  pq_tope_pasa_cond: { es:'Con lo que le llega siempre, pasa el tope: los potenciadores suman {x}% y hasta el tope quedan {r}%; lo de más no suma.',
                       en:'With what it always gets, it goes over the cap: the buffs add up to {x}% and only {r}% is left to the cap; the rest adds nothing.' },
  pq_col_de:         { es:'De dónde',            en:'From' },
  pq_sin_art:        { es:'sin artefactos: {x}', en:'without artifacts: {x}' },
  pq_aporta:         { es:'Lo que aporta {x}',   en:'What {x} gives' },
  pq_aporta_nada:    { es:'Nada de lo suyo les llega y les sirve a los demás.', en:'Nothing of its own reaches and helps the others.' },
  pq_ver:            { es:'En la ficha de {x}', en:'On {x}\'s sheet' },
  pq_si_art:         { es:'si lleva su artefacto', en:'if it has its artifact' },
  pq_sin_skill:      { es:'La ficha de este personaje no tiene esta skill.', en:'This character\'s sheet does not have this skill.' },
  pq_ademas:         { es:'Además',              en:'Also' },
  pq_gana:           { es:'Se gana, además de lo de {x}', en:'Also gained, besides what {x} brings' },
  pq_pierde:         { es:'Se pierde',           en:'Lost' },
  pq_todos:          { es:'a todos',             en:'everyone' },
  ya_propio:         { es:'propio ({s})',        en:'as its own ({s})' },
  ya_su_lid:         { es:'de su liderazgo',     en:'from its own leadership' },
  ya_lid:            { es:'del liderazgo de {x}', en:'from {x}\'s leadership' },
  ya_sop:            { es:'de {x} ({s})',        en:'from {x} ({s})' },
  rep_no_suma:       { es:'no se suma: ya lo tiene {de}', en:'not added: it already has it {de}' },
  rep_quien:         { es:'{y} ya lo tiene {de}', en:'{y} already has it {de}' },
  rep_nada:          { es:'no suma',             en:'adds nothing' },
  rep_regla:         { es:'Si a alguien le llega lo mismo de dos fuentes, las estadísticas (ataques, defensas, PG, daño, crítico...) se suman, y las habilidades (anti-mermas, inmunidades, barrera, escudos, revivir, invocar...) cuentan una vez: la de mayor valor y, a igual valor, la propia; si no, la del liderazgo del líder; si no, la del primer soporte en el orden del equipo (el líder primero y los demás en un orden fijo). Las otras no le suman, y el «Por qué» las muestra atenuadas. Qué se suma y qué no lo dice el Glosario, en cada efecto.',
                       en:'When someone gets the same thing from two sources, stats (attacks, defenses, HP, damage, critical...) add up, and abilities (debuff removal, immunities, barrier, shields, revive, summon...) count once: the highest value and, on equal value, its own; otherwise, the leader\'s leadership; otherwise, the first support in the team order (the leader first, then the rest in a fixed order). The others do not add for it, and the «Why» shows them dimmed. What adds up and what does not is in the Glossary, under each effect.' },
  eq_could:          { es:'Cómo entraría en tus otros equipos', en:'How it would fit your other teams' },
  eq_could_note:     { es:'Con {v}: el mejor cambio en cada equipo según la sinergia de la app, siempre que quede con vínculo con alguien del equipo (le da un soporte o el liderazgo, recibe uno suyo o forman juntos un bono de equipo).',
                       en:'With {v}: the best change in each team according to the app\'s synergy, as long as it has a link with someone in the team (gives it a support or the leadership, receives one of its own, or they form a team bonus together).' },
  eq_instead:        { es:'en lugar de {x}',     en:'instead of {x}' },
  eq_room:           { es:'hay lugar: sumándolo', en:'there is room: adding it' },
  eq_before:         { es:'antes {n}',           en:'before {n}' },
  eq_name_swap:      { es:'{e} (con {v})',       en:'{e} (with {v})' },
  eq_no_gain:        { es:'No mejoran con él:',  en:'Not improved by it:' },
  eq_no_link:        { es:'Sin vínculo con nadie del equipo:', en:'No link with anyone in the team:' },
  eq_new:            { es:'Combinaciones de 3 con él', en:'Combinations of 3 with it' },
  eq_new_note:       { es:'Todas las parejas de compañeros que tienen vínculo con él (le dan un soporte o el liderazgo, reciben uno suyo o forman con él un bono de equipo), una por trío de personajes, con el mejor uniforme de cada uno para el orden elegido. Un efecto cuenta solo si le sirve a quien lo recibe: a quién le sirve cada uno lo dice el Glosario, en su efecto. Los puntos para él son la sinergia de la app contando solo lo que lo involucra: lo que le dan, lo que da él, los bonos de equipo en los que está o que le sirven, la ventaja de clase con él, y los roles y las clases del equipo. El líder es el mismo en todas las pantallas: el que más suma con su liderazgo al equipo (en los órdenes PvP y PvE, con los pesos del contexto); a igual puntaje, el mejor ubicado en las tier lists del contexto (sin contexto, la General).',
                       en:'Every pair of teammates with a link with it (they give it a support or the leadership, receive one of its own, or form a team bonus with it), one per trio of characters, with each one\'s best uniform for the chosen order. An effect only counts if it is useful to whoever receives it: the Glossary says whom each one helps, under its effect. Points for it are the app\'s synergy counting only what involves it: what it gets, what it gives, the team bonuses it is part of or that are useful to it, class advantage with it, and the team\'s roles and classes. The leader is the same on every screen: the one whose leadership adds the most to the team (in the PvP and PvE orders, with that context\'s weights); on a tie, the one ranked best in the context\'s tier lists (with no context, the General list).' },
  eq_calc:           { es:'Calculando las combinaciones…', en:'Working out the combinations…' },
  eq_sort:           { es:'Ordenar por',         en:'Sort by' },
  eq_sort_foco:      { es:'Puntos para él',      en:'Points for it' },
  eq_con:            { es:'Con',                 en:'With' },
  eq_con_any:        { es:'cualquiera',          en:'anyone' },
  eq_excluir:        { es:'Sin',                 en:'Without' },
  eq_excluir_ph:     { es:'excluir a…',          en:'exclude…' },
  eq_incluir:        { es:'Volver a incluirlo',  en:'Include it again' },
  eq_cob:            { es:'Solo si recibe:',     en:'Only if it gets:' },
  eq_cob_title:      { es:'Solo las combinaciones cuya tarjeta muestra ✓ en todo lo marcado (también con *: si el compañero lleva su artefacto). Cada pareja de compañeros va con su mejor combinación de uniformes que lo cumple.',
                       en:'Only the combinations whose card shows ✓ in everything checked (also with *: if the teammate has its artifact). Each pair of teammates comes with its best uniform combination that meets it.' },
  eq_comp:           { es:'Compañeros:',         en:'Teammates:' },
  eq_ultimo:         { es:'Solo el último uniforme', en:'Latest uniform only' },
  eq_ultimo_t:       { es:'De cada compañero entra solo su uniforme más nuevo; él va con el uniforme elegido.',
                       en:'Each teammate comes only with its newest uniform; it keeps the chosen uniform.' },
  eq_ultimo_nota:    { es:'Solo el último uniforme: de cada compañero entra solo su uniforme más nuevo (si no tiene uniformes, la base; si tiene, la base no entra), y {x} va con el uniforme elegido. El más nuevo es el que salió en la versión del juego más alta, según thanosvibs (la letra va después del número: 9.1.5a antes que 9.1.5b), y, a igual versión, el de número de uniforme más alto en el juego.',
                       en:'Latest uniform only: each teammate comes only with its newest uniform (with no uniforms, the base; with uniforms, the base is left out), and {x} keeps the chosen uniform. The newest is the one released in the highest game version, according to thanosvibs (the letter goes after the number: 9.1.5a before 9.1.5b), and, on the same version, the one with the highest uniform number in the game.' },
  eq_ultimo_de:      { es:'{n} sin «Solo el último uniforme»', en:'{n} without «Latest uniform only»' },
  eq_count:          { es:'{n} combinaciones',   en:'{n} combinations' },
  eq_count_1:        { es:'1 combinación',       en:'1 combination' },
  eq_none_q:         { es:'Ninguna combinación con estos filtros.', en:'No combination with these filters.' },
  eq_leader:         { es:'Líder: {x}',          en:'Leader: {x}' },
  eq_lider_de:       { es:'Líder: {x}',          en:'Leader: {x}' },
  eq_lider_pill:     { es:'Líder',               en:'Leader' },
  eq_no_leader:      { es:'Ningún liderazgo le suma', en:'No leadership adds for it' },
  eq_fav_add:        { es:'Marcar como favorito', en:'Mark as favorite' },
  eq_descartar:      { es:'Descartar',           en:'Discard' },
  eq_descartar_title:{ es:'Ocultarlo en las combinaciones de los tres personajes, con cualquier uniforme',
                       en:'Hide it from the combinations of all three characters, with any uniform' },
  eq_restaurar:      { es:'Restaurar',           en:'Restore' },
  eq_count_desc:     { es:'{n} descartados',     en:'{n} discarded' },
  eq_count_desc_1:   { es:'1 descartado',        en:'1 discarded' },
  eq_ver_desc:       { es:'Ver descartados ({n})', en:'Show discarded ({n})' },
  eq_ver_lista:      { es:'Volver a la lista',   en:'Back to the list' },
  eq_none_desc:      { es:'No hay descartados con él (con estos filtros).', en:'No discarded teams with it (with these filters).' },
  eq_fav_rm:         { es:'Quitar de favoritos', en:'Remove from favorites' },
  eq_pts_for:        { es:'pts para él',         en:'pts for it' },
  eq_pts_team:       { es:'{n} del equipo',      en:'{n} for the team' },
  cx_orden:          { es:'{c} · puntaje de equipo · {l}', en:'{c} · team score · {l}' },
  cx_pts_pvp:        { es:'pts PvP',             en:'PvP pts' },
  cx_pts_pve:        { es:'pts PvE',             en:'PvE pts' },
  cx_para_el:        { es:'{a} para él · {b} del equipo', en:'{a} for it · {b} for the team' },
  cx_nota:           { es:'Equipos para {c}, con las reglas de Ezequiel. Entran si alguno es DPS en {l}{req}. Cada compañero tiene vínculo con él o es DPS. Puntaje, con la tabla de valor: cada stat del liderazgo del líder suma, por cada integrante al que le llega y le sirve, su peso ({stats}), y el {cond}% de eso si el liderazgo se activa con una condición (al estar mermado, por ejemplo); cada nivel de fila de cada DPS (3, 2 o 1{mejor}), {dps}; cada soporte con el que a otro se le aplica algo que le sirve, {sop}, y cada bono de equipo activo, {bono}. Los strikers del trío no suman: a igual puntaje, desempatan. El líder es el que más suma y es el mismo en las listas de los tres: a igual puntaje, el mejor ubicado en las tier lists y después un orden fijo.',
                       en:'Teams for {c}, with Ezequiel\'s rules. They make it if someone is a DPS in {l}{req}. Each teammate has a link with it or is a DPS. Score, with the value table: each stat of the leader\'s leadership adds its weight for each member it reaches and helps ({stats}), and {cond}% of that if the leadership activates on a condition (when debuffed, for example); each row level of each DPS (3, 2 or 1{mejor}), {dps}; each support that gives another member something useful that applies to it, {sop}, and each active team bonus, {bono}. The trio\'s strikers do not add: on equal score, they break the tie. The leader is the one that adds the most and is the same in the lists of all three: on a tie, the best placed on the tier lists, then a fixed order.' },
  cx_req_anti:       { es:' y si los tres tienen anti-mermas ({a}): del liderazgo del líder, del soporte de alguno (también el propio) o de sus propias skills, sin contar los que tienen probabilidad', en:' and all three have debuff removal ({a}): from the leader\'s leadership, someone\'s support (its own too) or their own skills, not counting those with a probability' },
  cx_req_no:         { es:'; los anti-mermas no hacen falta', en:'; debuff removal is not required' },
  cx_o:              { es:' o ',                  en:' or ' },
  cx_mejor_lista:    { es:', el mejor de las listas', en:', the best of the lists' },
  cx_propuesta:      { es:'Los pesos son una propuesta: se ajustan con casos.', en:'The weights are a proposal: they get adjusted with cases.' },
  cx_sin_funcion_pvp: { es:'{x} no figura en la tier list de PvP ({l}){f}: no tiene función en PvP y este orden no arma combinaciones.',
                       en:'{x} is not on the PvP tier list ({l}){f}: it has no role in PvP, so this order builds no combinations.' },
  cx_sin_funcion_pve: { es:'{x} no figura en las tier lists de PvE ({l}){f}: no tiene función en PvE y este orden no arma combinaciones.',
                       en:'{x} is not on the PvE tier lists ({l}){f}: it has no role in PvE, so this order builds no combinations.' },
  cx_o_solo:         { es:', o solo como {f}',   en:', or only as {f}' },
  cx_anti:           { es:'Anti-mermas',         en:'Debuff removal' },
  cx_de_lid:         { es:'{x} (liderazgo)',     en:'{x} (leadership)' },
  cx_de_sop:         { es:'{x} (soporte)',       en:'{x} (support)' },
  cx_de_propio:      { es:'{x} (propio: {s})',   en:'{x} (own: {s})' },
  cx_prob:           { es:'{x}: anti-mermas propio de su {s} ({a}): tiene probabilidad, no cuenta', en:'{x}: own debuff removal from its {s} ({a}): it has a probability, so it does not count' },
  cx_lider:          { es:'Liderazgo de {x}',    en:'{x}\'s leadership' },
  cx_lider_nada:     { es:'Ningún liderazgo de los que valen en este contexto', en:'No leadership that counts in this context' },
  cx_lider_cond:     { es:'cuenta el {p}%',      en:'counts {p}%' },
  cx_dps:            { es:'DPS',                 en:'DPS' },
  cx_sinergia:       { es:'Soportes y bonos de equipo', en:'Supports and team bonuses' },
  cx_desempate:      { es:'desempate: {n} strikers', en:'tiebreak: {n} strikers' },
  cx_desempate_1:    { es:'desempate: 1 striker',  en:'tiebreak: 1 striker' },
  cx_striker_de:     { es:'{b} de {a}',          en:'{b} for {a}' },
  d_race:            { es:'Raza',                en:'Race' },
  d_gender:          { es:'Género',              en:'Gender' },
  d_origin:          { es:'Origen',              en:'Origin' },
  d_cost:            { es:'Costo del uniforme',  en:'Uniform cost' },
  d_abilities:       { es:'Habilidades:',        en:'Abilities:' },
  d_tuc:             { es:'Cromos TUC:',         en:'TUC cards:' },
  d_no_skills:       { es:'thanosvibs no publica skills para este uniforme todavía.',
                       en:'thanosvibs does not publish skills for this uniform yet.' },
  d_portraits:       { es:'Retratos propios',    en:'Custom portraits' },
  d_portraits_note:  { es:'Si subís una imagen, reemplaza la de thanosvibs solo en tu capa.',
                       en:'Uploading an image replaces the thanosvibs one in your layer only.' },
  d_upload:          { es:'Subir retrato',       en:'Upload portrait' },
  d_revert_img:      { es:'Volver al original',  en:'Back to original' },

  cmp_title:         { es:'Comparativa',         en:'Comparison' },
  cmp_note:          { es:'Las celdas resaltadas marcan coincidencias entre las columnas.',
                       en:'Highlighted cells mark matches across columns.' },
  cmp_remove:        { es:'Quitar',              en:'Remove' },
  cmp_unplaced:      { es:'sin ubicar',          en:'unplaced' },
  cmp_missing_slot:  { es:'— no tiene —',        en:'— none —' },
  cmp_mas:           { es:'{n} efectos más',     en:'{n} more effects' },
  cmp_mas_1:         { es:'1 efecto más',        en:'1 more effect' },
  cmp_lleno:         { es:'Ya hay {n} para comparar: quitá una para sumar {x}.', en:'There are already {n} to compare: remove one to add {x}.' },
  cmp_synergy:       { es:'Sinergia estimada',   en:'Estimated synergy' },
  cmp_pts:           { es:'pts',                 en:'pts' },
  cmp_no_synergy:    { es:'Sin señales fuertes de sinergia en esta selección.',
                       en:'No strong synergy signals in this selection.' },
  cmp_heuristic:     { es:'Pesan los efectos de líder y de soporte de thanosvibs que alcanzan a otro integrante y le sirven (a quién le sirve cada uno lo dice el Glosario, en su efecto; el liderazgo, el del líder del equipo: el que más suma con el suyo; a igual puntaje, el mejor ubicado en la lista General). Cada bono de equipo con todos sus integrantes en el equipo suma 1 (de la wiki, o del juego si se cargó). Se suman dos lecturas propias: roles derivados de las skills y ventaja de clase (la guía de thanosvibs y la wiki). No es un cálculo del juego.',
                       en:'What weighs most are the thanosvibs lead and support effects that reach another member and are useful to it (the Glossary says whom each one helps, under its effect; leadership, the team leader\'s: the one whose leadership adds the most; on a tie, the one ranked best in the General list). Each team bonus with all its members in the team adds 1 (from the wiki, or from the game when entered). Two readings of our own are added: roles derived from skills and class advantage (per the thanosvibs guide and the wiki). Not a game calculation.' },
  sy_unclassified:   { es:'efecto sin clasificar: cuenta para todos', en:'unclassified effect: counts for everyone' },
  sy_bonus:          { es:'Bono de equipo',      en:'Team bonus' },
  sy_bonus_noname:   { es:'sin nombre en la wiki', en:'unnamed on the wiki' },
  sy_bonus_ver:      { es:'la wiki no coincide: versión {i} de {n}', en:'the wiki disagrees: version {i} of {n}' },
  bn_title:          { es:'Bonos de equipo',     en:'Team bonuses' },
  bn_note:           { es:'Llevarlo junto a estos personajes les sube estos stats a todos los del equipo. Son del personaje: valen con cualquier uniforme. En la sinergia, cada bono activo suma 1.',
                       en:'Teaming it up with these characters raises these stats for the whole team. They belong to the character: any uniform works. In the synergy, each active bonus adds 1.' },
  bn_none:           { es:'No tiene bonos de equipo conocidos: la wiki no los lista y todavía no se cargaron del juego.',
                       en:'No known team bonuses: the wiki does not list them and they have not been entered from the game yet.' },
  bn_show:           { es:'Ver sus {n} bonos',   en:'Show its {n} bonuses' },
  bn_noname:         { es:'(sin nombre en la wiki)', en:'(unnamed on the wiki)' },
  bn_tie:            { es:'La wiki no coincide: sus páginas dicen otra cosa', en:'The wiki disagrees: its pages say different things' },
  sk_title:          { es:'Strikers',            en:'Strikers' },
  sk_note:           { es:'Pueden aparecer a pegar junto a él, con esa probabilidad, cuando él ataca o cuando lo atacan. Según Ezequiel, el striker tiene que estar en el mismo equipo, y suma muy poco: en los equipos no da puntos, desempata. Son del personaje: valen con cualquier uniforme.',
                       en:'They may show up to strike alongside it, with that chance, when it attacks or when it is attacked. Per Ezequiel, the striker has to be on the same team, and it adds very little: in teams it gives no points, it breaks ties. They belong to the character: any uniform works.' },
  sk_de_nota:        { es:'Aparece junto a ellos cuando ellos atacan o los atacan.', en:'It shows up alongside them when they attack or are attacked.' },
  sk_sin_pestana:    { es:'La wiki no tiene sus strikers.', en:'The wiki does not list its strikers.' },
  sk_ataca:          { es:'{p}% al atacar',     en:'{p}% on attack' },
  sk_atacado:        { es:'{p}% al ser atacado', en:'{p}% when attacked' },
  sk_imposible:      { es:'Dato imposible de la fuente: una probabilidad no puede pasar de 100%. La wiki dice esto y la app lo muestra tal cual, sin corregirlo (docs/AUDITORIA.md, sección 11).',
                       en:'Impossible value from the source: a chance cannot exceed 100%. The wiki says this and the app shows it as is, uncorrected (docs/AUDITORIA.md, section 11).' },
  cmp_abilities:     { es:'Habilidades',         en:'Abilities' },
  cmp_kit_nota:      { es:'Skill por skill: cuánto pega cada una (las barras comparten escala), cada cuánto y lo que hace, con el color de a quién le llega.',
                       en:'Skill by skill: how hard each one hits (the bars share a scale), how often and what it does, coloured by who gets it.' },
  cmp_kit_mismo:     { es:'Versiones de {x}, skill por skill: lo que cada una suma, cambia o pierde contra la referencia.',
                       en:'Versions of {x}, skill by skill: what each one adds, changes or loses against the reference.' },
  cmp_listas_nota:   { es:'Dónde pone a cada uno cada tier list, y el rol que eso les da en PvE y en PvP.',
                       en:'Where each tier list places each of them, and the role that gives them in PvE and in PvP.' },
  cmp_pvp_nota:      { es:'Efecto por efecto, solo lo que más pesa en PvP.', en:'Effect by effect, only what matters most in PvP.' },
  cmp_pvp_vacio:     { es:'Ninguno de los elegidos tiene de lo que más pesa en PvP.', en:'None of the picked ones has what matters most in PvP.' },
  cmp_ref:           { es:'Referencia',          en:'Reference' },
  cmp_ref_usar:      { es:'Usar de referencia',  en:'Use as reference' },
  cmp_ref_t:         { es:'Lo que cambia en las otras columnas se marca contra esta versión.', en:'What changes in the other columns is marked against this version.' },
  cmp_cambios:       { es:'Solo lo que cambia',  en:'Only what changes' },
  cmp_igual_ref:     { es:'igual que {x}',       en:'same as {x}' },
  cmp_sin_cambios:   { es:'Sin cambios en ninguna versión', en:'No changes in any version' },
  cmp_total:         { es:'Daño total',          en:'Total damage' },
  cmp_total_t:       { es:'La suma de los golpes de todas sus skills, en % del ataque. No es su daño real: no cuenta el proc del CTP, los potenciadores ni las recargas.',
                       en:'The sum of the hits of all its skills, in % of attack. Not its real damage: it leaves out the CTP proc, buffs and cooldowns.' },
  cmp_efectos:       { es:'Efectos',             en:'Effects' },
  cmp_version:       { es:'Cambiar la versión de {x}', en:'Change the version of {x}' },
  cmp_versiones:     { es:'Comparar sus versiones', en:'Compare its versions' },
  cmp_versiones_t:   { es:'Compara hasta {n} versiones de este personaje, skill por skill. Reemplaza lo que tenías elegido para comparar.',
                       en:'Compares up to {n} versions of this character, skill by skill. Replaces what you had picked to compare.' },
  cmp_versiones_mas: { es:'{x} tiene {n} versiones: van {m}. Cambiá cualquiera desde el desplegable de su columna.',
                       en:'{x} has {n} versions: {m} are shown. Swap any of them from its column’s dropdown.' },
  cmp_rol:           { es:'Rol según las listas', en:'Role per the lists' },
  cmp_rol_t:         { es:'El rol que le dan las filas de las listas de ese contexto en las que está (con tus cambios); el nivel es el de su mejor fila. Con eso arma los equipos la app.',
                       en:'The role given by the rows of that context’s lists it sits in (with your changes); the level is that of its best row. The app builds teams from it.' },
  cmp_rol_dps:       { es:'pega (nivel {n} de {m})',    en:'dealer (level {n} of {m})' },
  cmp_rol_soporte:   { es:'soporte (nivel {n} de {m})', en:'support (level {n} of {m})' },
  cmp_rol_lider:     { es:'líder',               en:'leader' },
  cmp_rol_striker:   { es:'striker',             en:'striker' },
  cmp_rol_fuera:     { es:'lo dejan fuera',      en:'left out' },
  cmp_rol_nada:      { es:'no figura',           en:'not listed' },
  cm_title:          { es:'Cómo compararlos',    en:'How to compare them' },
  cm_note:           { es:'No hay una sola forma de comparar. Las comunidades que explican sus listas no usan una sola: separan PvE de PvP y a los que pegan de los que dan soporte, y en cada modo miran quién ocupa cada lugar. La sugerida sale de lo que elegiste (si son el mismo personaje, y el rol que les dan las listas); al abrir una comparación se muestra esa.',
                       en:'There is no single way to compare. The communities that explain their lists do not use just one: they split PvE from PvP and dealers from supports, and in each mode they look at who fills each slot. The suggested one comes from what you picked (whether they are the same character, and the role the lists give them); a comparison opens on it.' },
  cm_sugerida:       { es:'Sugerida',            en:'Suggested' },
  cm_kit_t:          { es:'Skill por skill',     en:'Skill by skill' },
  cm_kit_d:          { es:'Cuánto pega cada skill, cada cuánto y lo que hace.', en:'How hard each skill hits, how often and what it does.' },
  cm_cambia_t:       { es:'Qué cambia entre versiones', en:'What changes between versions' },
  cm_cambia_d:       { es:'Lo que cada versión suma, cambia o pierde, skill por skill.', en:'What each version adds, changes or loses, skill by skill.' },
  cm_efecto_t:       { es:'Efecto por efecto',   en:'Effect by effect' },
  cm_efecto_d:       { es:'Quién tiene cada efecto, cuánto da y cuánto dura.', en:'Who has each effect, how much and for how long.' },
  cm_pot_t:          { es:'Lo que le dan al equipo', en:'What they give the team' },
  cm_pot_d:          { es:'Con liderazgo, soporte y artefacto: la suma y a quiénes les llega.', en:'With leadership, support and artifact: the sum and who it reaches.' },
  cm_pvp_t:          { es:'Para PvP',            en:'For PvP' },
  cm_pvp_d:          { es:'Solo lo que más pesa en PvP: perforar, inmunidades, anti-mermas, curarse.', en:'Only what matters most in PvP: pierce, immunities, debuff removal, healing.' },
  cm_listas_t:       { es:'En las listas',       en:'In the lists' },
  cm_listas_d:       { es:'Dónde los pone cada tier list y qué rol les da.', en:'Where each tier list places them and the role it gives.' },
  cm_ficha_t:        { es:'Ficha completa',      en:'Full sheet' },
  cm_ficha_d:        { es:'Todo junto: clase, costos, listas y cada skill con su texto.', en:'Everything: class, costs, lists and each skill with its text.' },
  cm_r_mismo:        { es:'Son versiones de {x}: lo que importa es qué suma, qué cambia y qué pierde cada una.',
                       en:'They are versions of {x}: what matters is what each one adds, changes and loses.' },
  cm_r_soportes:     { es:'Las listas los usan de soporte: lo que vale es lo que le dan al equipo, a quién le llega y si se suma.',
                       en:'The lists use them as supports: what counts is what they give the team, who it reaches and whether it stacks.' },
  cm_r_mixto:        { es:'{a} da soporte y {b} pega: no compiten por el mismo lugar. Mirá si lo que da uno le llega al otro.',
                       en:'{a} supports and {b} deals damage: they don’t compete for the same slot. Check whether what one gives reaches the other.' },
  cm_r_dps:          { es:'Las listas los usan para pegar: efecto por efecto se ve qué tiene cada uno para él y contra el rival. Dónde los ponen en cada modo está en «En las listas».',
                       en:'The lists use them as dealers: effect by effect shows what each has for itself and against the foe. Where each mode places them is under “In the lists”.' },
  cm_r_sin_rol:      { es:'Las listas de rol no ubican a ninguno: quedan sus skills, efecto por efecto.',
                       en:'The role lists place none of them: what is left is their skills, effect by effect.' },
  cmp_pot_nota:      { es:'Potenciador por potenciador: lo que tiene cada uno de sus skills, su liderazgo, su soporte y su artefacto, la suma y a quiénes les llega.',
                       en:'Buff by buff: what each one has from its skills, leadership, support and artifact, the sum and whom it reaches.' },
  pb_propio:         { es:'Él',                  en:'Self' },
  pb_el:             { es:'Él',                  en:'Self' },
  pb_todos:          { es:'Todos los aliados',   en:'All allies' },
  pb_todos_roster:   { es:'Todos los aliados (todo el roster: {n} personajes)', en:'All allies (the whole roster: {n} characters)' },
  pb_t_skill:        { es:'Skill',               en:'Skill' },
  pb_t_lid:          { es:'Liderazgo',           en:'Leadership' },
  pb_t_sop:          { es:'Soporte',             en:'Support' },
  pb_t_art:          { es:'Artefacto',           en:'Artifact' },
  pb_sop_corto:      { es:'SOP',                 en:'SUP' },
  pb_art_corto:      { es:'ART',                 en:'ART' },
  pb_nota_lid:       { es:'Solo si lidera el equipo.', en:'Only when it leads the team.' },
  pb_nota_nosuma:    { es:'Este número no entra en la suma: es de un stat que da más de un efecto.', en:'This number is not added up: it belongs to a stat that gives more than one effect.' },
  pb_nota_sinvalor:  { es:'La fuente no trae el número con estas estrellas.', en:'The source does not give the number at these stars.' },
  pb_nota_sinnum:    { es:'Sin número que se sume: el del renglón es de otra cosa (la resistencia, el instinto o cada golpe).', en:'No number to add up: the line’s number is of something else (resistance, Instinct or each hit).' },
  pb_dura:           { es:'Dura {s} s',          en:'Lasts {s} s' },
  pb_llega:          { es:'Le llega a',          en:'Reaches' },
  pb_pie:            { es:'Les llega a',         en:'Reaches' },
  pb_acumula:        { es:'SE SUMA',             en:'STACKS' },
  pb_acumula_t:      { es:'Si llega de varias fuentes, se suma (catálogo de efectos).', en:'From several sources, it adds up (effect catalog).' },
  pb_noacumula:      { es:'UNA VEZ',             en:'ONCE' },
  pb_noacumula_t:    { es:'Si llega de varias fuentes, cuenta una sola: la mayor (catálogo de efectos).', en:'From several sources, only one counts: the highest (effect catalog).' },
  pb_suma:           { es:'Suma',                en:'Sum' },
  pb_mayor:          { es:'Cuenta la mayor',     en:'Highest counts' },
  pb_ley_tip:        { es:'Pasá el mouse o tocá una fuente para ver de dónde sale.', en:'Hover or tap a source to see where it comes from.' },
  pb_nota_pie:       { es:'La suma supone todo activo a la vez: cada fuente dice cuánto dura y cuándo se activa. El liderazgo cuenta solo si lidera. En los artefactos, lo que se suma según el instinto no entra en el número.',
                       en:'The sum assumes everything active at once: each source says how long it lasts and when it activates. Leadership counts only when leading. In artifacts, what is added by Instinct is not in the number.' },
  cmp_ef_nota:       { es:'Efecto por efecto: quién lo tiene, cuánto da, cuánto dura y de qué skill sale.',
                       en:'Effect by effect: who has it, how much it gives, how long it lasts and which skill it comes from.' },
  cmp_destino:       { es:'Qué efectos se ven',  en:'Which effects to show' },
  cmp_todo:          { es:'Todo',                en:'All' },
  cmp_iguales:       { es:'Lo igual en todos, en una línea', en:'What is the same in all, on one line' },
  cmp_solos:         { es:'Lo que tiene uno solo, aparte', en:'What only one has, apart' },
  cmp_ley_valor:     { es:'valor',               en:'value' },
  cmp_ley_dura:      { es:'cuánto dura',         en:'how long it lasts' },
  cmp_ley_slot:      { es:'de qué skill sale (LÍD, PAS, T2, UNI, A1–A5, DEF, STR)', en:'which skill it comes from (LDR, PAS, T2, UNI, A1–A5, ULT, STR)' },
  cmp_mayor:         { es:'MAYOR',               en:'TOP' },
  cmp_mayor_t:       { es:'el que más da; si dan lo mismo o no tiene número, el que más dura (lo de una pasiva sin condición está siempre)', en:'the one that gives the most; if equal or with no number, the one that lasts longest (a passive with no condition is always on)' },
  cmp_empate:        { es:'EMPATE',              en:'TIE' },
  cmp_empate_t:      { es:'Todos los que lo tienen dan lo mismo y duran lo mismo.', en:'All who have it give the same and last the same.' },
  cmp_igual:         { es:'IGUAL EN TODOS',      en:'SAME IN ALL' },
  cmp_solo:          { es:'Solo uno lo tiene',   en:'Only one has it' },
  cmp_no_lo_tiene:   { es:'No lo tiene',         en:'Does not have it' },
  cmp_ver_tx:        { es:'Ver textos',          en:'Show texts' },
  cmp_ocultar_tx:    { es:'Ocultar textos',      en:'Hide texts' },
  cmp_tx_nota:       { es:'Lo que dice cada skill.', en:'What each skill says.' },
  cmp_ef_pie:        { es:'Cuando el texto de una skill sube varias cosas juntas («Aumenta todos los ataques y defensas básicos en +40%, toda la velocidad…»), cada efecto toma su número; el texto entero se ve con «Ver textos».',
                       en:'When a skill text raises several things at once ("Increases all Basic Attacks and Defense by 40%, all speed…"), each effect takes its own number; «Show texts» shows the whole text.' },
  cmp_cost:          { es:'Costo',               en:'Cost' },

  tl_title:          { es:'Tier lists',          en:'Tier lists' },
  tl_note:           { es:'Las listas importadas son todas las que se publican en thanosvibs, con las filas y los rótulos que les puso su autor: no son rangos S–D.',
                       en:'The imported lists are every list published on thanosvibs, with the rows and labels their author wrote: they are not S–D ranks.' },
  tl_new_ph:         { es:'Nombre de una lista nueva', en:'Name for a new list' },
  tl_create:         { es:'+ Crear lista',       en:'+ Create list' },
  tl_editar:         { es:'Editar listas',       en:'Edit lists' },
  tl_editar_t:       { es:'Para crear una lista tuya, duplicar una importada o mover entradas de fila. Sin editar, tocar una entrada abre su ficha.',
                       en:'To create a list of your own, duplicate an imported one or move entries between rows. When not editing, clicking an entry opens its sheet.' },
  tl_editando:       { es:'Editando: tocá una entrada para elegir sus filas, o arrastrala. Lo que cambies queda en tu capa.',
                       en:'Editing: click an entry to choose its rows, or drag it. Your changes are saved in your layer.' },
  tl_cambios:        { es:'{n} cambios tuyos',   en:'{n} changes of yours' },
  tl_vacia:          { es:'Nadie en esta fila', en:'Nobody in this row' },
  tl_source:         { es:'Fuente:',             en:'Source:' },
  tl_author:         { es:'autor:',              en:'author:' },
  tl_game:           { es:'juego',               en:'game' },
  tl_placed:         { es:'ubicados',            en:'placed' },
  tl_own:            { es:'Lista propia',        en:'Your own list' },
  tl_delete:         { es:'Borrar lista',        en:'Delete list' },
  tl_undo:           { es:'Deshacer mis cambios', en:'Undo my changes' },
  tl_drop_here:      { es:'Arrastrá acá',        en:'Drop here' },
  tl_show_pool:      { es:'Mostrar sin ubicar',  en:'Show unplaced' },
  tl_hide_pool:      { es:'Ocultar sin ubicar',  en:'Hide unplaced' },
  tl_filter:         { es:'Filtrar…',            en:'Filter…' },
  tl_nothing:        { es:'Nada coincide.',      en:'Nothing matches.' },
  tl_more:           { es:'más: filtrá para acotar.', en:'more: filter to narrow it down.' },
  tl_confirm_del:    { es:'¿Borrar esta lista y sus asignaciones?', en:'Delete this list and its placements?' },
  tl_spots:          { es:'ubicaciones',         en:'placements' },
  tl_rename:         { es:'Nombre de la lista',  en:'List name' },
  tl_rows_edit:      { es:'Editar filas',        en:'Edit rows' },
  tl_rows_done:      { es:'Listo',               en:'Done' },
  tl_row_up:         { es:'Subir',               en:'Move up' },
  tl_row_down:       { es:'Bajar',               en:'Move down' },
  tl_row_del:        { es:'Borrar fila',         en:'Delete row' },
  tl_row_add:        { es:'+ Agregar fila',      en:'+ Add row' },
  tl_rows_note2:     { es:'El orden de las filas es el orden de la lista.', en:'Row order is the list order.' },
  tl_row_del_confirm:{ es:'Entradas en esta fila: {n}. Se sacan de ella (las que estén también en otra fila siguen ahí). ¿Borrar la fila?',
                       en:'Entries in this row: {n}. They are removed from it (those also in another row stay there). Delete the row?' },
  tl_dup:            { es:'Duplicar como mía',   en:'Duplicate as mine' },
  tl_dup_title:      { es:'Crea una lista propia con las mismas filas y ubicaciones, para editarla sin tocar la importada.',
                       en:'Creates an own list with the same rows and placements, to edit it without touching the imported one.' },
  tl_copy_suffix:    { es:'(copia)',             en:'(copy)' },
  tp_title:          { es:'Plantilla de filas',  en:'Row template' },
  tp_ctp:            { es:'Por C.T.P. (una fila por C.T.P.)', en:'By C.T.P. (one row per C.T.P.)' },
  tk_title:          { es:'Qué se ubica en la lista', en:'What the list ranks' },
  tk_chars:          { es:'Personajes y uniformes', en:'Characters and uniforms' },
  tk_ctp:            { es:'C.T.P.s',              en:'C.T.P.s' },
  tk_art:            { es:'Artefactos',           en:'Artifacts' },
  tk_team:           { es:'Mis equipos',          en:'My teams' },
  tp_rank:           { es:'Rango S–D',           en:'Rank S–D' },
  tp_rank_plus:      { es:'Rango SS–D',          en:'Rank SS–D' },
  tp_role:           { es:'Uso: líder / principal / soporte / striker', en:'Use: lead / main / support / striker' },
  tp_empty:          { es:'Vacía (una fila)',    en:'Empty (one row)' },
  tp_new_row:        { es:'Fila nueva',          en:'New row' },
  tp_r_lead:         { es:'Líder',               en:'Lead' },
  tp_r_main:         { es:'Principal (DPS)',     en:'Main (DPS)' },
  tp_r_support:      { es:'Soporte',             en:'Support' },
  tp_r_striker:      { es:'Striker',             en:'Striker' },
  tl_g_main:         { es:'Principales',         en:'Main' },
  tl_g_community:    { es:'De la comunidad', en:'From the community' },
  tl_g_own:          { es:'Tuyas', en:'Yours' },
  tl_published:      { es:'publicada',           en:'published' },
  tl_votes:          { es:'votos',               en:'votes' },
  tl_rating_title:   { es:'Puntaje promedio que le dan los usuarios de thanosvibs', en:'Average score given by thanosvibs users' },
  tl_description:    { es:'Descripción del autor', en:'Author\'s description' },
  tl_notes:          { es:'Notas de esta versión', en:'Notes for this version' },
  tl_author_lang:    { es:'Textos del autor, en su idioma original: igual que los rótulos de las filas, no se traducen.',
                       en:'Author\'s texts, in their original language: like the row labels, they are not translated.' },
  tl_multi:          { es:'Está en más de una fila de esta lista', en:'It is in more than one row of this list' },
  tl_remove_row:     { es:'Quitar de esta fila', en:'Remove from this row' },
  tl_done:           { es:'Listo',               en:'Done' },
  tl_rows_note:      { es:'Puede estar en varias filas a la vez: marcá todas las que correspondan.',
                       en:'It can be in several rows at once: tick every row that applies.' },
  tl_open_sheet:     { es:'Ver ficha',           en:'Open sheet' },

  tm_title:          { es:'Equipos',             en:'Teams' },
  tm_note:           { es:'Los que guardaste desde la mesa, con la sinergia estimada por la app. Se arman en la mesa, a la derecha.',
                       en:'The ones you saved from the desk, with the synergy the app estimates. You build them on the desk, on the right.' },
  tm_nomode:         { es:'Sin modo (3)',        en:'No mode (3)' },
  tm_lleno:          { es:'El equipo ya tiene {n} de {n}: quitá uno para sumar a {x}.', en:'The team already has {n} of {n}: remove one to add {x}.' },
  tm_falta:          { es:'Ya no está en los datos: {x}', en:'No longer in the data: {x}' },
  tm_falta_uni:      { es:'{x} (el uniforme que llevaba)', en:'{x} (the uniform it wore)' },
  ms_falta:          { es:'Hay integrantes que ya no están: quitalos para guardar.', en:'Some members are no longer there: remove them to save.' },
  tm_sobran:         { es:'Este modo es de {n} y hay {m}: quitá {k} para guardarlo.', en:'This mode takes {n} and there are {m}: remove {k} to save it.' },
  tm_synergy_pts:    { es:'pts de sinergia',     en:'synergy pts' },
  tm_empty:          { es:'Todavía no armaste ningún equipo.', en:'You have not built any team yet.' },
  tm_mine:           { es:'Equipos de tu cuenta', en:'Your account\'s teams' },
  tm_dup:            { es:'{x} ya está en «{e}», del mismo modo.', en:'{x} is already in «{e}», same mode.' },
  tm_favs:           { es:'Favoritos',           en:'Favorites' },
  tm_fav_ctx:        { es:'marcado en {c}',      en:'marked in {c}' },
  tm_ya_esta:        { es:'Ese equipo ya está guardado con este modo y este líder: «{e}».', en:'That team is already saved with this mode and this leader: «{e}».' },
  tm_favs_note:      { es:'Los que marcaste con ★ en las combinaciones de cada personaje. Desde acá los armás para tu cuenta.',
                       en:'The ones you starred in each character\'s combinations. Build them for your account from here.' },
  tm_no_leader:      { es:'Ningún liderazgo suma', en:'No leadership adds' },
  tm_desc:           { es:'Descartados ({n})',   en:'Discarded ({n})' },
  tm_desc_note:      { es:'Los equipos que ocultaste de las combinaciones de sus tres personajes, con cualquier uniforme. Restaurarlos los vuelve a mostrar.',
                       en:'The teams you hid from their three characters\' combinations, with any uniform. Restoring brings them back.' },

  ed_edit:           { es:'Editar personaje',    en:'Edit character' },
  ed_new:            { es:'Nuevo personaje',     en:'New character' },
  ed_note:           { es:'Se guarda en tu capa, aparte de data.js. Regenerar los datos no lo pisa.',
                       en:'Saved in your layer, separate from data.js. Regenerating the data does not overwrite it.' },
  ed_step_data:      { es:'Datos',               en:'Details' },
  ed_step_unis:      { es:'Uniformes',           en:'Uniforms' },
  ed_step_review:    { es:'Revisar',             en:'Review' },
  ed_name:           { es:'Nombre',              en:'Name' },
  ed_striker:        { es:'Striker (número de skill)', en:'Striker (skill number)' },
  ed_uni_name:       { es:'Nombre del uniforme', en:'Uniform name' },
  ed_cost:           { es:'Costo',               en:'Cost' },
  ed_add_uni:        { es:'+ Agregar uniforme',  en:'+ Add uniform' },
  ed_back:           { es:'← Anterior',          en:'← Previous' },
  ed_next:           { es:'Siguiente',           en:'Next' },
  ed_save:           { es:'Guardar',             en:'Save' },
  ed_discard:        { es:'Descartar mi edición', en:'Discard my edit' },
  ed_need_name:      { es:'Poné un nombre.',     en:'Enter a name.' },
  ed_no_skills:      { es:'Los personajes propios no llevan skills: las skills vienen tipadas de la API de thanosvibs y no se cargan a mano.',
                       en:'Your own characters have no skills: skills come typed from the thanosvibs API and are not entered by hand.' },

  st_title:          { es:'Ajustes',             en:'Settings' },
  st_note:           { es:'La app: actualizaciones, fuentes y apariencia. Lo tuyo (equipos, progreso, tu capa) está en Mi cuenta.',
                       en:'The app: updates, sources and appearance. Your own things (teams, progress, your layer) are in My account.' },
  st_layer:          { es:'Tu capa guardada',    en:'Your saved layer' },
  st_own_chars:      { es:'Personajes propios o editados', en:'Own or edited characters' },
  st_teams:          { es:'Equipos',             en:'Teams' },
  st_own_lists:      { es:'Tier lists propias',  en:'Your own tier lists' },
  st_list_changes:   { es:'Cambios sobre listas importadas', en:'Changes to imported lists' },
  st_images:         { es:'Imágenes subidas',    en:'Uploaded images' },
  st_export:         { es:'Exportar mi capa (JSON)', en:'Export my layer (JSON)' },
  st_import:         { es:'Importar',            en:'Import' },
  st_export_csv:     { es:'Exportar roster (CSV)', en:'Export roster (CSV)' },
  st_reset:          { es:'Borrar todo lo mío',  en:'Delete everything of mine' },
  st_brand:          { es:'Marca',               en:'Branding' },
  st_no_logo:        { es:'Sin logo',            en:'No logo' },
  st_upload_logo:    { es:'Subir logo',          en:'Upload logo' },
  st_remove:         { es:'Quitar',              en:'Remove' },
  st_modes:          { es:'Modos propios (tamaño de equipo)', en:'Your own modes (team size)' },
  st_modes_note:     { es:'Los modos del juego, con su tamaño de equipo según la fuente, están en la sección Modos. Acá podés sumar los tuyos para armar equipos.',
                       en:'Game modes, with their team size per the source, are in the Modes section. Here you can add your own for building teams.' },
  tm_modes_game:     { es:'Modos del juego',     en:'Game modes' },
  tm_modes_own:      { es:'Modos propios',       en:'Your own modes' },
  ms_title:          { es:'Mesa',                en:'Desk' },
  ms_team:           { es:'Equipo',              en:'Team' },
  ms_libre:          { es:'Lugar libre',         en:'Free slot' },
  ms_libre_nota:     { es:'«Poner en la mesa» en una ficha, «+» en la lista o «Llevar a la mesa» en un equipo.',
                       en:'«Put on the desk» on a sheet, «+» on the list or «Take to the desk» on a team.' },
  ms_lider:          { es:'Líder',               en:'Leader' },
  ms_hacer_lider:    { es:'Hacer líder',         en:'Make leader' },
  ms_quitar:         { es:'Quitar',              en:'Remove' },
  ms_modo:           { es:'Modo',                en:'Mode' },
  ms_dia:            { es:'Día',                 en:'Day' },
  ms_dif:            { es:'Dificultad',          en:'Difficulty' },
  ms_restr:          { es:'Restricción del día', en:"Day's restriction" },
  ms_restr_src:      { es:'Batalla de alianza, según thanosvibs', en:'Alliance Battle, per thanosvibs' },
  ms_recibe:         { es:'Lo que le llega a cada uno', en:'What reaches each one' },
  ms_recibe_nota:    { es:'Soportes de los demás y el propio, y el liderazgo del líder (el primero), si le sirven. * solo con el artefacto.',
                       en:"Supports from the others and their own, and the leader's leadership (the first one), if they serve them. * only with the artifact." },
  ms_bonos:          { es:'Bonos de equipo activos', en:'Active team bonuses' },
  ms_sin_bonos:      { es:'Ninguno con estos integrantes.', en:'None with these members.' },
  ms_nombre_ph:      { es:'Nombre (opcional)',   en:'Name (optional)' },
  ms_guardar:        { es:'Guardar en Mis equipos', en:'Save to My teams' },
  ms_vaciar:         { es:'Vaciar',              en:'Clear' },
  ms_guardado:       { es:'Guardado en Mis equipos: «{e}».', en:'Saved to My teams: «{e}».' },
  ms_pocos:          { es:'Para guardarlo hacen falta al menos 2.', en:'It takes at least 2 to save it.' },
  ms_ya:             { es:'{x} ya está en la mesa.', en:'{x} is already on the desk.' },
  ms_cambia:         { es:'{x} ya estaba en la mesa con otro uniforme: queda con este.', en:'{x} was already on the desk with another uniform: it now has this one.' },
  ms_poner:          { es:'Poner en la mesa',    en:'Put on the desk' },
  ms_en_mesa:        { es:'En la mesa',          en:'On the desk' },
  ms_cmp:            { es:'Comparar',            en:'Compare' },
  ms_cmp_vacio:      { es:'Hasta 4: «+ Comparar esta versión» en una ficha o «Comparar» en el roster.',
                       en:'Up to 4: «+ Compare this version» on a sheet or «Compare» on the roster.' },
  ms_cmp_ir:         { es:'Comparar {n} →',      en:'Compare {n} →' },
  ms_lista_n:        { es:'Personajes · {n} de {t}', en:'Characters · {n} of {t}' },
  ms_lista_tab:      { es:'Lista',               en:'List' },
  ms_ver_tab:        { es:'Ver',                 en:'View' },
  tm_lideres:        { es:'Estos equipos no tenían el líder declarado: quedó el que mostraba su tarjeta (el de la sinergia de la app). Revisalo en cada uno: {e}.',
                       en:'These teams had no declared leader: they got the one their card showed (the app synergy\'s). Check each one: {e}.' },
  base_word:         { es:'Base',                en:'Base' },
  st_add_mode:       { es:'+ Agregar modo',      en:'+ Add mode' },
  st_new_mode:       { es:'Modo nuevo',          en:'New mode' },
  st_sources:        { es:'Fuentes',             en:'Sources' },
  st_sources_txt:    { es:'Personajes, uniformes, skills, tier lists, C.T.P., artefactos, soportes, rotaciones, Batalla de alianza, guía de principiantes, retratos e íconos: ',
                       en:"Characters, uniforms, skills, tier lists, C.T.P.s, artifacts, supports, rotations, Alliance Battle, Beginner's Guide, portraits and icons: " },
  st_sources_txt2:   { es:'. Instintos, requisitos de tier, reglas de ISO, urus y equipo, y el contraste de docs/AUDITORIA.md: ',
                       en:'. Instincts, tier requirements, ISO, Uru and gear rules, and the cross-check in docs/AUDITORIA.md: ' },
  st_sources_txt3:   { es:'. Guía de armado por personaje (mejor uniforme, C.T.P., ISO-8, obelisco, rotación, artefacto y su tier list): ',
                       en:'. Per-character building guide (best uniform, C.T.P., ISO-8, Obelisk, rotation, artifact and its tier list): ' },
  st_sources_txt4:   { es:'. Uso personal, sin fin comercial.', en:'. Personal use, non-commercial.' },
  ga_st_note:        { es:'La planilla se revisa cada lunes, con los datos. Si cambió de formato y la app ya no la entiende, se sigue usando la última versión compatible y acá se avisa por qué.',
                       en:'The spreadsheet is checked every Monday along with the data. If its format changed and the app no longer understands it, the last compatible version stays in use and this section says why.' },
  ga_st_version:     { es:'Versión en uso',      en:'Version in use' },
  ga_st_taken:       { es:'tomada el {f}',       en:'taken on {f}' },
  ga_st_checked:     { es:'Última revisión',     en:'Last check' },
  ga_st_ok:          { es:'compatible',          en:'compatible' },
  ga_st_bad:         { es:'no se pudo usar',     en:'could not be used' },
  ga_st_chars:       { es:'Personajes',          en:'Characters' },
  ga_st_rejected:    { es:'El {f} la planilla{n} no se pudo usar: se sigue con la {v}, tomada el {t}. Motivos:',
                       en:'On {f} the spreadsheet{n} could not be used: still on {v}, taken on {t}. Reasons:' },
  ga_st_nopj:        { es:'Filas de la guía sin personaje en la app ({n})', en:'Guide rows with no character in the app ({n})' },
  ga_st_raros:       { es:'Valores que la app no interpreta y muestra tal cual ({n})', en:'Values the app does not interpret and shows as is ({n})' },
  st_confirm_reset:  { es:'Se borran tus equipos, listas, ediciones e imágenes. Los datos del juego no se tocan. ¿Seguimos?',
                       en:'This deletes your teams, lists, edits and images. Game data is untouched. Continue?' },
  st_confirm_import: { es:'Se reemplaza toda tu cuenta por la del archivo.\n\nAhora tenés: {a}.\nEl archivo trae: {b}.\n\nAntes se guarda una copia de la de ahora en la carpeta respaldos. ¿Seguimos?',
                       en:'Your whole account is replaced by the one in the file.\n\nNow you have: {a}.\nThe file has: {b}.\n\nA copy of the current one is saved first in the respaldos folder. Continue?' },
  st_no_imagen:      { es:'Ese archivo no es una imagen.', en:'That file is not an image.' },
  st_resumen:        { es:'{e} equipos, {f} favoritos, {l} listas, {p} personajes creados o editados, {r} en tu roster, {c} cromos, {i} imágenes',
                       en:'{e} teams, {f} favourites, {l} lists, {p} created or edited characters, {r} in your roster, {c} cards, {i} images' },
  st_bad_import:     { es:'Ese archivo no es una capa de usuario válida: ', en:'That file is not a valid user layer: ' },
  st_translation:    { es:'Traducción',          en:'Translation' },
  st_translation_txt:{ es:'Los efectos y los nombres de skill están traducidos por patrón, con el original a la vista. Los nombres de personaje y de uniforme quedan en inglés a propósito: son el identificador con el que se cruza el juego, la wiki y thanosvibs.',
                       en:'Effects and skill names are translated by pattern, with the original in view. Character and uniform names stay in English on purpose: they are the identifier used to cross-reference the game, the wiki and thanosvibs.' },

  st_stage:          { es:'Etapa',               en:'Stage' },
  st_activation:     { es:'Se activa',           en:'Activates' },
  st_target:         { es:'Objetivo',            en:'Target' },
  al_ver:            { es:'Ver qué personajes cumplen este objetivo', en:'See which characters this target covers' },
  al_count:          { es:'{n} personajes',      en:'{n} characters' },
  al_by_uniform:     { es:'Cuenta el uniforme que lleva puesto: la clase, el bando, la raza y las habilidades pueden cambiar con el uniforme.',
                       en:'The uniform worn is what counts: class, side, race and abilities can change with the uniform.' },
  al_only_with:      { es:'Solo con',            en:'Only with' },
  al_except_with:    { es:'Salvo con',           en:'Except with' },
  al_none:           { es:'Ningún personaje lo cumple con los datos actuales.', en:'No character matches it with the current data.' },
  al_close:          { es:'Cerrar',              en:'Close' },
  c_ult:             { es:'Ult',                 en:'Ult' },
  every:             { es:'cada',                en:'every' },
  permanent_fx:      { es:'permanente',          en:'permanent' },
  team_fx:           { es:'al equipo',           en:'team' },
  c_keybuffs:        { es:'Potenciadores clave',         en:'Key buffs' },
  c_uni_cost:        { es:'Costo de mejora',     en:'Upgrade cost' },
  c_dmg_total:       { es:'Daño total de activas', en:'Total active damage' },
  d_kits:            { es:'Kits',                en:'Kits' },
  d_gold:            { es:'Oro',                 en:'Gold' },
  d_xp:              { es:'XP',                  en:'XP' },
  tpl_title:         { es:'La fuente no especifica cuál: publica un marcador de plantilla sin resolver.',
                       en:'The source does not say which: it publishes an unresolved template marker.' },
  tpl_unspec:        { es:'sin especificar',      en:'unspecified' },
  tpl_pending:       { es:'thanosvibs publica este efecto sin decir a quién se refiere, y ni Leads & Supports ni la wiki de Future Fight lo dicen. Se completa a mano en scripts/contenido/marcadores.csv (la lista está en docs/AUDITORIA.md).',
                       en:'thanosvibs publishes this effect without saying whom it refers to, and neither Leads & Supports nor the Future Fight wiki says so. It is filled in by hand in scripts/contenido/marcadores.csv (the list is in docs/AUDITORIA.md).' },
  tpl_wiki:          { es:'Dato de la wiki de Future Fight: thanosvibs publica este efecto sin decir a quién se refiere.',
                       en:'From the Future Fight wiki: thanosvibs publishes this effect without saying whom it refers to.' },
  tpl_manual:        { es:'Dato cargado a mano (scripts/contenido/marcadores.csv): thanosvibs publica este efecto sin decir a quién se refiere.',
                       en:'Entered by hand (scripts/contenido/marcadores.csv): thanosvibs publishes this effect without saying whom it refers to.' },
  tpl_ls:            { es:'Dato de Leads & Supports de thanosvibs: la skill publica este efecto sin decir a quién se refiere.',
                       en:'From thanosvibs Leads & Supports: the skill publishes this effect without saying whom it refers to.' },
  // índice para armar equipos (CATEGORIAS)
  ct_title:          { es:'Lo que da, en las categorías para armar equipos', en:'What it gives, in the team-building categories' },
  ct_fis:            { es:'Ataque físico',        en:'Physical Attack' },
  ct_ene:            { es:'Ataque de energía',    en:'Energy Attack' },
  ct_atk:            { es:'Todos los ataques',    en:'All Attacks' },
  ct_fuego:          { es:'Daño de fuego',        en:'Fire Damage' },
  ct_hielo:          { es:'Daño de frío',        en:'Cold Damage' },
  ct_rayo:           { es:'Daño de rayo',       en:'Lightning Damage' },
  ct_veneno:         { es:'Daño de veneno',       en:'Poison Damage' },
  ct_mente:          { es:'Daño mental',          en:'Mind Damage' },
  ct_elems:          { es:'Daño de todos los elementos', en:'All Element Damage' },
  ct_evasion:        { es:'Ignorar esquiva',      en:'Ignore Dodge' },
  ct_defensas:       { es:'Todas las defensas',   en:'All Defenses' },
  ct_vida:           { es:'PG',                 en:'HP' },
  ct_mermas:         { es:'Anti-mermas',         en:'Debuff removal' },
  f_lid:             { es:'Su liderazgo da',      en:'Its leadership gives' },
  f_sop:             { es:'Su soporte da',        en:'Its support gives' },
  f_art:             { es:'Su artefacto da',      en:'Its artifact gives' },
  f_para:            { es:'Que le llegue y le sirva a', en:'Reaching and useful to' },
  f_para_how:        { es:'Se elige desde la ficha de un personaje: Resumen › «Líderes que se lo dan».',
                       en:'Chosen from a character sheet: Summary › "Leaders that give it".' },
  f_para_rm:         { es:'Quitar',               en:'Remove' },
  f_para_gone:       { es:'un personaje que ya no está en los datos (no filtra)', en:'a character no longer in the data (not filtering)' },
  f_restr:           { es:'Liderazgo o soporte solo para', en:'Leadership or support only for' },
  cd_lid:            { es:'Liderazgo',            en:'Leadership' },
  cd_sop:            { es:'Soporte',              en:'Support' },
  cd_art:            { es:'Artefacto',            en:'Artifact' },
  ls_title:          { es:'Le sirve de un liderazgo o un soporte:', en:'Useful to it from a leadership or support:' },
  ls_note:           { es:'El ataque, según el daño de sus skills activas: con qué ataque escala y qué elementos lleva.',
                       en:'Attack, by the damage of its active skills: which attack it scales with and which elements it carries.' },
  ls_also:           { es:'y, como a cualquiera:', en:'and, like anyone:' },
  ls_leaders:        { es:'Líderes que se lo dan', en:'Leaders that give it' },
  ls_supports:       { es:'Soportes que se lo dan', en:'Supports that give it' },
  cb_note:           { es:'Debajo de cada una, lo que recibe él: los soportes de sus compañeros y los suyos, sus anti-mermas propios (los de sus skills; uno con probabilidad no cuenta) y el liderazgo del líder elegido (también si el líder es él), solo lo que le llega y le sirve. ✓ lo recibe, ✗ no; * solo si el compañero lleva su artefacto. No cambia los puntos: en la sinergia, un soporte cuenta si a otro se le aplica algo que le sirve.',
                       en:'Under each one, what it gets: its teammates\' supports and its own, its own debuff removal (from its skills; one with a probability does not count) and the chosen leader\'s leadership (also when it is the leader), only what reaches it and is useful to it. ✓ it gets it, ✗ it does not; * only if the teammate has its artifact. It does not change the points: in the synergy, a support counts if it gives another member something useful that applies to it.' },
  cb_ataque:         { es:'Ataque',               en:'Attack' },
  cb_art:            { es:'* Solo si el compañero que lo da lleva su artefacto.', en:'* Only if the teammate who gives it has its artifact.' },
  pt_art:            { es:'* Cuenta el soporte del artefacto de un integrante, como si lo llevara: vale solo si lo lleva.',
                       en:'* It counts a member\'s artifact support as if it were equipped: it only applies if it is.' },
  c_targets:         { es:'Beneficia a',          en:'Buffs' },
  c_attrs:           { es:'Atributos marcados',   en:'Marked attributes' },
  f_attrs:           { es:'Atributo marcado por vos', en:'Attribute you marked' },
  at_edit:           { es:'Marcar atributos',     en:'Mark attributes' },
  at_done:           { es:'Listo',                en:'Done' },
  at_mark:           { es:'Marcar:',              en:'Mark:' },
  st_marks:          { es:'Skills con marcas',    en:'Skills with marks' },
  st_routes:         { es:'Hojas de ruta marcadas', en:'Roadmaps marked' },
  st_caps:           { es:'Topes cargados',      en:'Cap sheets' },
  f_targets:         { es:'Beneficia a (potenciadores de equipo)', en:'Buffs (team-wide effects)' },
  f_any_target:      { es:'— cualquiera —',        en:'— any —' },
  ac_title:           { es:'Actualizaciones',     en:'Updates' },
  ac_note:            { es:'La app busca datos nuevos cada vez que se abre y los baja sola. Salen de GitHub, donde se arman cada lunes a partir de thanosvibs, la wiki y la guía de armado de Cynicalex.',
                        en:'The app looks for new data every time it opens and downloads it on its own. It comes from GitHub, where it is built every Monday from thanosvibs, the wiki and Cynicalex’s building guide.' },
  ac_app:             { es:'Versión de la app',   en:'App version' },
  ac_local:           { es:'Datos del juego',     en:'Game data' },
  ac_built:           { es:'armados el',          en:'built on' },
  ac_remote:          { es:'Publicados en GitHub', en:'Published on GitHub' },
  ac_checked:         { es:'consultado a las',    en:'checked at' },
  ac_check:           { es:'Buscar ahora',        en:'Check now' },
  ac_checking:        { es:'Buscando…',           en:'Checking…' },
  ac_uptodate:        { es:'Estás al día.',       en:'You are up to date.' },
  ac_new:             { es:'Hay datos nuevos.',   en:'New data available.' },
  ac_folder:          { es:'Carpeta de datos',    en:'Data folder' },
  ac_folder_note:     { es:'Ahí están capa.json (tus listas, equipos y ajustes) y respaldos/, con una copia por día.',
                        en:'It holds capa.json (your lists, teams and settings) and respaldos/, with one copy per day.' },
  av_dl:              { es:'Bajando datos nuevos del juego', en:'Downloading new game data' },
  av_dl_done:         { es:'Datos del juego actualizados', en:'Game data updated' },
  av_dl_use:          { es:'Usar ahora',          en:'Use now' },
  av_dl_use_t:        { es:'Recarga la ventana',  en:'Reloads the window' },
  av_dl_err:          { es:'No se pudieron bajar los datos nuevos:', en:'The new data could not be downloaded:' },
  av_check_err:       { es:'No se pudo buscar actualizaciones:', en:'Could not check for updates:' },
  av_c_srv:          { es:'Programa cerrado', en:'Program closed' },
  av_c_conflicto:    { es:'Recargá: otra ventana guardó', en:'Reload: another window saved' },
  av_c_guardar:      { es:'Sin guardar', en:'Not saved' },
  av_c_dir:          { es:'Dirección desconocida', en:'Unknown address' },
  av_dir:            { es:'Esa dirección no lleva a nada de la app; quedaste en Personajes:', en:'That address leads nowhere in the app; you are in Characters:' },
  av_c_datos:        { es:'Bajando datos {p}%', en:'Downloading data {p}%' },
  av_c_datos_err:    { es:'No se bajaron los datos', en:'Data not downloaded' },
  av_c_datos_ok:     { es:'Datos listos', en:'Data ready' },
  av_c_img:          { es:'Bajando retratos {p}%', en:'Downloading portraits {p}%' },
  av_c_img_err:      { es:'Faltan retratos', en:'Missing portraits' },
  av_c_reinicio:     { es:'Reiniciando', en:'Restarting' },
  av_c_app_baja:     { es:'Actualizando {p}%', en:'Updating {p}%' },
  av_c_app_err:      { es:'No se actualizó', en:'Not updated' },
  av_c_app:          { es:'Versión {v}', en:'Version {v}' },
  av_c_revisar:      { es:'Sin revisar novedades', en:'Updates not checked' },
  av_cerrar:         { es:'Cerrar', en:'Close' },
  av_btn_t:          { es:'El estado de la app: descargas, versiones nuevas y errores', en:'App status: downloads, new versions and errors' },
  av_hide:            { es:'Ocultar',             en:'Hide' },
  ac_new_app:         { es:'Hay una versión nueva de la app.', en:'There is a new app version.' },
  ap_new:             { es:'Versión {v} disponible.', en:'Version {v} available.' },
  ap_go:              { es:'Actualizar',          en:'Update' },
  ap_notes:           { es:'Novedades',           en:"What's new" },
  ap_confirm:         { es:'¿Actualizar la app a la versión {v}? Se reinicia sola; tus datos no se tocan.',
                        en:'Update the app to version {v}? It restarts on its own; your data is not touched.' },
  ap_updating:        { es:'Actualizando la app a la versión {v}…', en:'Updating the app to version {v}…' },
  ap_restart:         { es:'Versión {v} instalada. Reiniciando…', en:'Version {v} installed. Restarting…' },
  ap_err:             { es:'No se pudo actualizar la app:', en:'The app could not be updated:' },
  ap_installer:       { es:'Cambia la base del programa: hace falta el instalador completo (tus datos no se tocan).',
                        en:'The program base changes: the full installer is needed (your data is not touched).' },
  ap_installer_go:    { es:'Bajar instalador',    en:'Download installer' },
  ap_repo:            { es:'Estás usando la app desde el repo: se actualiza con git pull.',
                        en:'You are running the app from the repo: update it with git pull.' },
  av_img:             { es:'Bajando retratos e íconos:', en:'Downloading portraits and icons:' },
  av_img_n:           { es:'{n} de {total}',      en:'{n} of {total}' },
  av_img_err:         { es:'Faltan imágenes:',    en:'Missing images:' },
  ac_img:             { es:'Retratos e íconos',   en:'Portraits and icons' },
  ac_img_ok:          { es:'los {total}, completos.', en:'all {total}, complete.' },
  ac_img_miss:        { es:'faltan {n} de {total}.', en:'{n} of {total} missing.' },
  ac_img_np:          { es:'{n} no están publicados en thanosvibs (se muestra el nombre sin ícono).',
                        en:'{n} are not published on thanosvibs (the name is shown without an icon).' },
  pd_title:           { es:'Actualizando los datos del juego', en:'Updating game data' },
  pd_note:            { es:'Esta versión de la app usa datos de otro formato: se bajan de GitHub y la ventana se recarga sola.',
                        en:'This app version uses data in another format: it is downloaded from GitHub and the window reloads on its own.' },
  sy_srv_down:        { es:'Se cerró el programa de la app.', en:'The app program closed.' },
  sy_srv_down_note:   { es:'Esta ventana sigue con lo que ya había cargado, pero tus cambios no se guardan, los retratos e íconos que no estaban cargados no aparecen y la sincronización no anda. Cerrala y abrí la app de nuevo; si vuelve a pasar, el motivo queda en registro.txt, en la carpeta de datos.',
                        en:'This window keeps what it had already loaded, but your changes are not saved, portraits and icons that were not loaded yet do not show up and sync does not work. Close it and open the app again; if it happens again, the reason is in registro.txt, in the data folder.' },
  gd_error:           { es:'No se guardó tu último cambio.', en:'Your last change was not saved.' },
  gd_conflicto:       { es:'Otra ventana cambió tu cuenta.', en:'Another window changed your account.' },
  gd_conflicto_note:  { es:'Esta tiene una versión vieja: lo último que hiciste acá no se guardó y no se guarda nada más hasta que recargues.',
                        en:'This one has an old version: the last thing you did here was not saved, and nothing else will be until you reload.' },
  gd_recargar:        { es:'Recargar', en:'Reload' },
  gd_retry:           { es:'Reintentar',            en:'Retry' },
  ar_file_t:          { es:'Esta app se abre desde su acceso directo', en:'This app opens from its shortcut' },
  ar_file:            { es:'Abrir index.html suelto no funciona: tus listas, equipos y ajustes se guardan a través del programa. Abrila desde su acceso directo (o con MFF.bat, desde el repo).',
                        en:'Opening index.html directly does not work: your lists, teams and settings are saved through the program. Open it from its shortcut (or with MFF.bat, from the repo).' },
  ar_err_t:           { es:'La app no pudo arrancar', en:'The app could not start' },
  ar_capa_t:          { es:'No se pudo cargar tu capa', en:'Your layer could not be loaded' },
  ar_capa:            { es:'La app no arranca para no pisar lo que tenés guardado. Si el archivo capa.json se dañó, en la carpeta respaldos/ hay copias de los últimos días.',
                        en:'The app does not start so it does not overwrite what you have saved. If capa.json got damaged, the respaldos/ folder has copies from the last few days.' },
  lang_title:        { es:'Ver la app en inglés', en:'View the app in Spanish' },
  sin_retrato:       { es:'SIN RETRATO',         en:'NO PORTRAIT' },
  tl_ninguna:        { es:'No hay tier lists cargadas.', en:'No tier lists loaded.' },
  ed_sin_nombre:     { es:'Sin nombre',          en:'No name' },
  untranslated:      { es:'sin traducir',        en:'untranslated' },
};
function t (k) {
  const e = T[k];
  if (!e) throw new Error('cadena sin definir en la tabla de idioma: ' + k);
  return e[LANG];
}
/** Valor del dominio (clase, rol, slot, etiqueta) en un idioma. */
function domIdioma (v, lang) {
  if (lang === 'es' || v == null) return v;
  const en = VOCAB_EN[v];
  if (en === undefined) { console.warn('valor de dominio sin inglés en MFF_VOCAB_EN:', v); return v; }
  return en;
}
/** En el idioma activo. Un solo parámetro: se usa como .map(dom). */
function dom (v) { return domIdioma(v, LANG); }
let LANG = U.prefs.lang;

// ---------------------------------------------------------------------------
// APP DE ESCRITORIO
// La app corre servida por desktop/servidor.py: ese proceso guarda la capa del usuario
// y puede llamar a thanosvibs (el navegador no: la API no manda
// Access-Control-Allow-Origin).
// ---------------------------------------------------------------------------
let ESCRITORIO = null;               // respuesta de /api/estado (se pide en arrancar)
async function apiLocal (ruta, metodo) {
  const r = await fetch(ruta, { method: metodo || 'GET', headers: { 'X-MFF': '1' } });
  const cuerpo = await r.json();
  if (!r.ok) throw new Error(cuerpo.error || ('HTTP ' + r.status));
  return cuerpo;
}

// ---- actualizaciones ----
// Al abrir se pregunta a GitHub (vía el servidor) si hay datos nuevos. Si hay y son del
// formato de esta versión, se bajan solos con el avance a la vista; al terminar, un botón
// recarga la ventana para usarlos (no se recarga sola: podrías estar a mitad de algo).
// Un error queda a la vista: nunca se traga.
const NOV = { buscando: false, hora: null, datos: null, app: null, oculto: false };
// Estado de las tareas que arrancó esta página (una tarea terminada antes de recargar no
// vuelve a avisar).
const PROG = { datos: null, imagenes: null, app: null, poll: null };
let REINICIANDO = null;               // versión que se espera después de aplicar un parche
async function buscarNovedades () {
  NOV.buscando = true; pintarActualizaciones();
  try {
    const n = await apiLocal('/api/novedades');
    NOV.datos = n.datos; NOV.app = n.app; NOV.hora = new Date(); NOV.oculto = false;
    if (n.datos.hay) arrancarTarea('datos', '/api/datos/actualizar');
  } catch (e) { NOV.datos = { error: e.message }; verificarServidor(); }
  NOV.buscando = false;
  pintarAvisos(); pintarActualizaciones();
}
async function arrancarTarea (nombre, ruta) {
  try { PROG[nombre] = await apiLocal(ruta, 'POST'); }
  catch (e) { PROG[nombre] = { error: e.message, terminado: true }; pintarAvisos(); pintarActualizaciones(); return; }
  pintarAvisos();
  if (!PROG.poll) PROG.poll = setInterval(seguirTareas, 700);
}
async function seguirTareas () {
  let p;
  try { p = await apiLocal('/api/progreso'); }
  catch (e) {
    clearInterval(PROG.poll); PROG.poll = null;
    // Si se estaba aplicando un parche, lo más probable es que ya esté reiniciando.
    if (PROG.app && PROG.app.corriendo) esperarReinicio(NOV.app.version); else verificarServidor();
    return;
  }
  let siguen = false;
  for (const n of ['datos', 'imagenes', 'app']) {
    if (!PROG[n] || PROG[n].terminado) continue;
    PROG[n] = p[n];
    if (p[n].corriendo) siguen = true;
    if (n === 'app' && p[n].terminado && !p[n].error) esperarReinicio(p[n].resultado.version);
    if (n === 'imagenes') {
      refrescarImagenes();
      if (p[n].terminado) { try { ESCRITORIO = await apiLocal('/api/estado'); } catch (e) {} }
    }
  }
  if (!siguen) { clearInterval(PROG.poll); PROG.poll = null; }
  pintarAvisos(); pintarActualizaciones();
}
/** Aplicado un parche, el programa se relanza en el mismo puerto: se espera a que conteste
 *  con la versión nueva y se recarga la ventana. */
function esperarReinicio (version) {
  REINICIANDO = version; pintarAvisos();
  const limite = Date.now() + 60000;
  const intento = setInterval(async () => {
    let estado = null;
    try { estado = await apiLocal('/api/estado'); } catch (e) { /* todavía se está reiniciando */ }
    if (estado && estado.version === version) { clearInterval(intento); return location.reload(); }
    if (Date.now() > limite) { clearInterval(intento); REINICIANDO = null; SERVIDOR_CAIDO = true; pintarAvisos(); }
  }, 1000);
}
function actualizarApp () {
  const a = NOV.app;
  if (!confirm(t('ap_confirm').replace('{v}', a.version) + (a.notas ? '\n\n' + a.notas : ''))) return;
  arrancarTarea('app', '/api/app/actualizar');
}
/** Mientras bajan las imágenes, las que se veían rotas se vuelven a pedir: van
 *  apareciendo sin redibujar la vista. */
function refrescarImagenes () {
  document.querySelectorAll('img').forEach(img => {
    if (img.complete && img.naturalWidth === 0 && /\/images\//.test(img.src)) img.src = img.src.split('?')[0] + '?r=' + Date.now();
  });
}
function mb (bytes) { return (bytes / 1048576).toFixed(1).replace('.', LANG === 'es' ? ',' : '.') + ' MB'; }
/** Primer arranque de una versión que usa otro formato de datos (o sin data.js): baja los publicados de su formato
 *  (datos/<formato>/, #1) antes de mostrar nada, porque la app no puede leer los que hay. Van por carpeta de formato
 *  porque los de la raíz son siempre los del formato más nuevo: una versión de un formato anterior no tendría qué bajar. */
async function pantallaDatos () {
  const pintar = (extra) => pantallaFatal(t('pd_title'), t('pd_note') + (extra ? ' ' + extra : ''));
  pintar();
  const falla = (e) => fallaArranque(t('pd_title'), t('pd_note') + ' ' + t('av_dl_err') + ' ' + e);
  try { await apiLocal('/api/datos/actualizar', 'POST'); }
  catch (e) { return falla(e.message); }
  const poll = setInterval(async () => {
    let p;
    try { p = (await apiLocal('/api/progreso')).datos; }
    catch (e) { clearInterval(poll); return falla(e.message); }
    if (p.terminado) {
      clearInterval(poll);
      return p.error ? falla(p.error) : location.reload();
    }
    if (p.total) pintar(`${mb(p.hecho)} / ${mb(p.total)}`);
  }, 700);
}
// Si el servidor se cae con la ventana abierta, la página sigue con app.js y data.js ya
// cargados: lo que no esté cargado (retratos, íconos, guardar la capa, la sincronización)
// falla, y un retrato roto no dice por qué. Cuando algo no carga se le pregunta al
// servidor si sigue ahí; si no contesta, se avisa (avisos). Una consulta a la vez:
// una página de retratos rotos dispara decenas de errores juntos.
let SERVIDOR_CAIDO = false, verificandoServidor = false;
function verificarServidor () {
  if (SERVIDOR_CAIDO || verificandoServidor || REINICIANDO) return;
  verificandoServidor = true;
  fetch('/api/estado', { headers: { 'X-MFF': '1' }, cache: 'no-store' })
    .then(() => {}, () => { SERVIDOR_CAIDO = true; pintarAvisos(); })
    .finally(() => { verificandoServidor = false; });
}
/** Los avisos de la app como un estado (#41): cada uno con su tipo ('error', 'curso', 'listo' o 'info'), lo que dice en el
 *  botón de la barra y su detalle, que va en el panel que ese botón abre, debajo de la barra y sin tapar la vista (#67). */
function avisos () {
  const out = [], pct = (p) => p.total ? Math.round(100 * p.hecho / p.total) : 0;
  const sumar = (tipo, corto, html, vars) => out.push({ tipo, html: `<div class="${tipo === 'error' ? 'srvcaido' : 'aviso-app' + (tipo === 'listo' ? ' ok' : '')}">${html}</div>`,
    corto: Object.entries(vars || {}).reduce((x, [k, v]) => x.replace(`{${k}}`, v), t(corto)) });
  const barra = (p) => `<div class="barra"><i style="width:${pct(p)}%"></i></div>`;
  if (SERVIDOR_CAIDO) sumar('error', 'av_c_srv', `<b>${h(t('sy_srv_down'))}</b> ${h(t('sy_srv_down_note'))}`);
  if (GUARDADO.conflicto) sumar('error', 'av_c_conflicto', `<b>${h(t('gd_conflicto'))}</b> ${h(t('gd_conflicto_note'))}
    <button class="btn sm primary" data-a="usarDatos">${h(t('gd_recargar'))}</button>`);
  if (GUARDADO.error) sumar('error', 'av_c_guardar', `<b>${h(t('gd_error'))}</b> ${h(GUARDADO.error)}
    <button class="btn sm" data-a="reintentarGuardado">${h(t('gd_retry'))}</button>`);
  if (ui.avisoDireccion) sumar('error', 'av_c_dir', `<b>${h(t('av_dir'))}</b> ${h(ui.avisoDireccion)}
    <button class="btn sm" data-a="ocultarDireccion">${h(t('av_hide'))}</button>`);
  const p = PROG.datos, r = (NOV.datos && NOV.datos.remoto) || {};
  if (p && p.corriendo) sumar('curso', 'av_c_datos', `<b>${h(t('av_dl'))} ${h(r.juego || '')}</b> ${p.total ? h(mb(p.hecho) + ' / ' + mb(p.total)) : ''}
      ${barra(p)}`, { p: pct(p) });
  else if (p && p.terminado && p.error) sumar('error', 'av_c_datos_err', `<b>${h(t('av_dl_err'))}</b> ${h(p.error)}
      <button class="btn sm" data-a="reintentarDatos">${h(t('gd_retry'))}</button>`);
  else if (p && p.terminado) sumar('listo', 'av_c_datos_ok', `<b>${h(t('av_dl_done'))} ${h(r.juego || '')}.</b>
      <button class="btn sm primary" data-a="usarDatos" title="${h(t('av_dl_use_t'))}">${h(t('av_dl_use'))}</button>`);
  const im = PROG.imagenes;
  if (ESCRITORIO.imagenes.error) sumar('error', 'av_c_img_err', `<b>${h(t('av_img_err'))}</b> ${h(ESCRITORIO.imagenes.error)}`);
  if (im && im.corriendo) sumar('curso', 'av_c_img', `<b>${h(t('av_img'))}</b> ${h(t('av_img_n').replace('{n}', im.hecho).replace('{total}', im.total))}
      ${barra(im)}`, { p: pct(im) });
  else if (im && im.terminado && im.error) sumar('error', 'av_c_img_err', `<b>${h(t('av_img_err'))}</b> ${h(im.error)}
      <button class="btn sm" data-a="reintentarImagenes">${h(t('gd_retry'))}</button>`);
  const ap = PROG.app, na = NOV.app;
  if (REINICIANDO) sumar('listo', 'av_c_reinicio', `<b>${h(t('ap_restart').replace('{v}', REINICIANDO))}</b>`);
  else if (ap && ap.corriendo) sumar('curso', 'av_c_app_baja', `<b>${h(t('ap_updating').replace('{v}', na.version))}</b>${barra(ap)}`, { p: pct(ap) });
  else if (ap && ap.terminado && ap.error) sumar('error', 'av_c_app_err', `<b>${h(t('ap_err'))}</b> ${h(ap.error)}
      <button class="btn sm" data-a="actualizarApp">${h(t('gd_retry'))}</button>`);
  else if (na && na.hay) {
    const notas = na.notas ? `<details class="notas"><summary>${h(t('ap_notes'))}</summary>${h(na.notas)}</details>` : '';
    sumar('listo', 'av_c_app', `<b>${h(t('ap_new').replace('{v}', na.version))}</b> ` + (ESCRITORIO.desde_repo ? h(t('ap_repo'))
      : na.aplicable ? `<button class="btn sm primary" data-a="actualizarApp">${h(t('ap_go'))}</button>`
        : `${h(t('ap_installer'))}
      <a class="btn sm primary" href="${h(na.instalador)}" target="_blank" rel="noopener">${h(t('ap_installer_go'))}</a>`) + notas, { v: na.version });
  }
  const errores = [NOV.datos && NOV.datos.error, NOV.app && NOV.app.error].filter(Boolean);
  if (errores.length && !NOV.oculto) sumar('info', 'av_c_revisar', `${h(t('av_check_err'))} ${h([...new Set(errores)].join(' · '))}
    <button class="btn sm" data-a="ocultarAviso">${h(t('av_hide'))}</button>`);
  return out;
}
/** El panel de los avisos: lo abre su botón; un error que no se había visto lo abre solo. `errores`: los que había. */
const PANEL_AVISOS = { abierto: false, errores: [] };
const PESO_AVISO = ['error', 'listo', 'curso', 'info'];
/** Se repinta sin redibujar la vista. El botón dice el aviso que más importa y cuántos más hay. */
function pintarAvisos () {
  const btn = $('#avisosbtn'), panel = $('#avisos');
  if (!btn || !panel) return;
  const xs = avisos().sort((a, b) => PESO_AVISO.indexOf(a.tipo) - PESO_AVISO.indexOf(b.tipo));
  const errores = xs.filter(x => x.tipo === 'error').map(x => x.corto);
  if (errores.some(x => !PANEL_AVISOS.errores.includes(x))) PANEL_AVISOS.abierto = true;
  PANEL_AVISOS.errores = errores;
  if (!xs.length) PANEL_AVISOS.abierto = false;
  btn.hidden = !xs.length;
  btn.className = 'avisosbtn' + (xs.length ? ' ' + xs[0].tipo : '');
  btn.setAttribute('aria-expanded', PANEL_AVISOS.abierto);
  btn.innerHTML = xs.length ? h(xs[0].corto) + (xs.length > 1 ? ` <b>+${xs.length - 1}</b>` : '') : '';
  panel.hidden = !PANEL_AVISOS.abierto;
  panel.innerHTML = xs.length ? xs.map(x => x.html).join('') + `<button class="btn sm" data-a="avisosToggle">${h(t('av_cerrar'))}</button>` : '';
}
/** La ventana avisa que sigue abierta: el servidor se apaga solo cuando ninguna late
 *  (desktop/lanzador.py). Al volver a primer plano late enseguida, porque minimizada el
 *  navegador espacia los timers. */
function latir () {
  fetch('/api/latido', { method: 'POST', headers: { 'X-MFF': '1' } }).then(() => {}, () => verificarServidor());
}

// ============================================================================
// ESTADO DE UI (no persistido)
// ============================================================================
let ui = {
  view: 'roster', search: '', page: 0,
  pickMode: false, picks: [], avisoPick: null,  // avisoPick: por qué no se sumó la última que se tocó
  pickDe: null,                // el personaje desde cuya ficha se empezó a comparar: sus versiones van primero (pickPrimero)
  charId: null, uniformId: 'base',
  tierList: (TIERLISTS_SEED[0] || {}).id || '',
  avisoDireccion: null,              // la dirección que se abrió y no es de la app (abrirDireccion)
  avisoMesa: null,                   // { txt, ok }: por qué la mesa no sumó al último que se puso, o que se guardó (ok)
  movil: 'centro',                   // ventana angosta: qué panel se ve ('lista', 'centro' o 'mesa')
  plFiltros: false,                  // la lista de la izquierda con el panel de filtros abierto
  avisoEdiciones: null,              // ediciones de antes que se convirtieron al cargar la capa (convertirEdiciones)
  avisoLideres: null,                // equipos de antes a los que se les declaró el líder al cargar la capa (declararLideres)
  newListName: '', newListTpl: 'rango', newListKind: 'personajes', editRows: false, poolOpen: false, poolSearch: '', marcando: false,
  tlEditar: false,                   // Tier lists: se están editando (crear, duplicar, mover entradas); si no, son de lectura y una entrada abre su ficha
  edStep: 0, edDraft: null, edId: null,
  dragKey: null, dragFrom: '', tlPick: null,
  aliados: null,                     // grupo cuya lista de personajes está abierta: { r, tg } (aliadosModal)
  tip: null,                         // «Cómo funciona» abierto: { key de la variante, si: skill, ti y fi: el efecto tocado o null }
  fichaTab: 'resumen',               // pestaña de la ficha; se conserva al pasar de un personaje a otro
  cuentaTab: 'resumen',              // apartado de Mi cuenta (CUENTA_TABS); Equipos y el editor son vistas propias
  rosTen: 'todos',                   // Mi cuenta › A quién tenés: todos, los que tenés ('si') o los que no ('no')
  // Mi cuenta › Qué jugar hoy (casoPlan): el modo ('wb' Jefe mundial, 'ab' Batalla de alianza); en Jefe mundial, dificultad, jefe
  // (null: el primero) y rango de fases (su índice); en Batalla de alianza, día y modo ('' : el primero del día); el orden de
  // la lista (ORDENES_PLAN); el que pega (su clave) y los que se suman (claves); y los que ya usaste en esta sesión, por modo
  // (no se guardan: el juego los devuelve al reiniciar).
  plan: { modo: 'wb', dif: 'leyenda', jefe: null, fase: 0, abDia: 1, abModo: '', orden: 'rol', pega: null, con: [], usados: { wb: [], ab: [] } },
  kitCon: null,                      // pestaña Skills: la otra versión del personaje contra la que se marca lo que cambia (su uid o 'base')
  cmpRef: null,                      // comparativa skill por skill de un mismo personaje: la clave de la versión de referencia (sin ella, la primera)
  cmpCambios: true,                  // ...y si se ve solo lo que cambia
  menu: false,                       // el menú de la barra (ajustes, ayuda, recorrido, idioma) abierto
  modoAbierto: null, abxDia: 1,
  glBusca: '',                       // búsqueda del glosario
  glTab: 'juego',                    // pestaña del glosario: 'juego' (sus términos) o 'app' (el catálogo de efectos)
  guiaTab: null,                     // el tema de la Guía que se lee (MFF_GUIA_CORTA; el primero lo pone iniciarDatos)
  // Cromos: búsqueda por nombre, tipo ('', un tipo o 'sin'), premium ('', 'si' o 'no'), colección ('', su id o 'sin'), el
  // stat que se busca y si fijo, posible o cualquiera, la activación ('', 'con' o cuándo), la calidad con que se ven las
  // fijas (1 a 7), la vista (los cromos o las colecciones) y el aviso de un mazo lleno
  crBusca: '', crTipo: '', crPrem: '', crCol: '', crStat: '', crModo: 'cualquiera', crAct: '', crCal: 7, crVista: 'cromos', crAviso: null,
  // Objetos: la pestaña, el elemento que se pidió ver desde otro lado (el id de su ancla: queda abierto) y la
  // búsqueda y los filtros de cada pestaña (OB_BUSCAS, OB_FILTROS); los C.T.P. se ven con los valores de un grado.
  objTab: 'ctp', objVer: null,
  ctpBusca: '', ctpGrupo: '', ctpGrado: 'brillante', isoBusca: '', isoStat: '', isoPiezas: '', odinBusca: '', odinStat: '', odinColor: '',
  emBusca: '', emCol: '', emRar: '', emTipo: '', emStat: '', jvBusca: '', jvCat: '',
  hiPj: '', hiTipo: 'todos', hiN: 20, // Histórico: personaje, tipo de hecho y cuántas versiones se ven
  // Comparativa (#6): la vista ('efecto' o 'ficha'), qué destino se ve ('todo', 'q', 'r', 'e' o 'i'), si lo igual en todos
  // va en una línea, si lo que tiene uno solo va aparte al final de cada sección y las filas con sus textos abiertos
  cmpVista: null,                    // el método de la comparativa (metodosCmp): kit, efecto, pot, pvp, listas o ficha; sin elegir, el sugerido
  cmpDestino: 'todo', cmpIguales: true, cmpSolos: true, cmpTextos: [],
  artEst: '6',                       // nivel de estrellas que muestra el artefacto de la ficha
  // combinaciones de 3 de la pestaña Equipos: orden, filtros (se excluye por personaje) y página
  eqOrden: 'foco', eqExcluir: [], eqCon: '', eqPagina: 0, eqCalculando: null,
  eqCobertura: [],                   // grupos de COBERTURA marcados: solo los tríos en que los recibe
  eqUltimo: false,                   // «Solo el último uniforme»: de cada compañero, solo su uniforme más nuevo
  eqVerDescartados: false,           // la lista muestra solo los descartados, para restaurarlos
  volverY: null,                     // posición a la que se vuelve con «Atrás» (ver HISTORIAL)
  volverAbiertos: [],                // plegados que se vuelven a abrir con «Atrás» (ver HISTORIAL)
  pq: null,                          // ventana del «Por qué» abierta: { id de su tarjeta, charId y uid de la ficha, tab, y }
  volverPq: null,                    // la que se vuelve a abrir con «Atrás» (ver HISTORIAL)
  entradaNueva: false,               // el próximo render abre otra entrada del historial aunque no cambie el lugar
  rec: null,                         // el recorrido abierto (RECORRIDO): { modo: 'paso' o 'elegir', pasos, i, antes, y }
  bienvenida: false                  // la bienvenida del primer uso (sin capa guardada) está abierta
};

// ============================================================================
// HELPERS
// ============================================================================
const $ = (s, r) => (r || document).querySelector(s);
/** Texto escapado para HTML, en el contenido o en un atributo: también las comillas, que innerHTML deja como están
 *  (un title con «"Give Power"» se cortaba en la primera). */
function h (v) {
  const d = document.createElement('div'); d.textContent = v == null ? '' : String(v);
  return d.innerHTML.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function classColor (c) { return ({'Combate':'var(--class-combate)','Detonación':'var(--class-detonacion)','Velocidad':'var(--class-velocidad)','Universal':'var(--class-universal)'})[c] || 'var(--text-3)'; }
/** El atributo que tiñe un elemento (y lo que contiene) con los colores de una clase (styles.css, [data-clase]). */
function clase (v) { return v ? ` data-clase="${h(v.c)}"` : ''; }
function tierColor (t) { return ({'T2':'var(--tier-t2)','T3':'var(--tier-t3)','T4':'var(--tier-t4)'})[t] || 'var(--text-3)'; }
function roleColor (r) { return ({'Daño':'var(--role-dano)','Soporte':'var(--role-soporte)','Control':'var(--role-control)','Tanque':'var(--role-tanque)'})[r] || 'var(--line-2)'; }
/** El nivel de una fila de una lista, para su color: 3 el primer puesto (el único dorado), 2 el segundo, 1 el resto y 0 la
 *  que deja afuera («Not for wbl», «Poo»). En las listas con roles curados (MFF_ROLES_LISTAS) sale de ahí; en Soportes, del
 *  rango que dice su rótulo (tiene uno de PvE y otro de PvP); las de C.T.P. no ordenan de mejor a peor. */
function nivelFila (list, i) {
  const fila = rowsOf(list)[i];
  for (const ctx of Object.keys(ROLES_LISTAS)) { const x = ROLES_LISTAS[ctx][list.id]; if (x && x[fila.id]) return x[fila.id][1]; }
  if (list.id === 'tv-soportes') return /\bs tier/i.test(fila.label) ? 3 : /\ba tier/i.test(fila.label) ? 2 : 1;
  if (/ctp/i.test(list.name)) return 1;
  return /\bpoo\b|not for|not worth|skip/i.test(fila.label) ? 0 : i === 0 ? 3 : i === 1 ? 2 : 1;
}
/** El rótulo de una fila como se muestra: con mayúscula inicial y sin el asterisco suelto del final. */
function rotuloFila (label) { const s = label.replace(/ \*$/, '').trim(); return s && s[0].toUpperCase() + s.slice(1); }
/** La placa de un puesto. extra: lo que va después del rótulo; titulo: el tooltip. */
function placaHtml (label, nivel, extra, titulo) {
  return `<span class="pu n${nivel}"${titulo ? ` title="${h(titulo)}"` : ''}>${h(rotuloFila(label))}${extra || ''}</span>`;
}
/** La placa de una fila de una lista. */
function placaFila (list, i) { const x = rowsOf(list)[i]; return placaHtml(x.label, nivelFila(list, i), '', x.label); }
function tagSolid (label, color) { return `<span class="tag solid" style="background:${color}">${h(label)}</span>`; }
function tagGhost (label, color) { return `<span class="tag ghost" style="color:${color}">${h(label)}</span>`; }
function icon (value) { const u = imgUrl('icon-' + value); return u ? `<img class="ico" src="${u}" alt="">` : ''; }
/** El ícono de la clase, en su círculo. */
function iconoClase (c) { return `<span class="classdot" title="${h(dom(c))}">${icon(c) || h(c[0])}</span>`; }
function shot (id, cls) { const u = imgUrl('portrait-' + id); return u ? `<img class="${cls||''}" src="${u}" alt="" loading="lazy">` : `<span class="ph">${h(t('sin_retrato'))}</span>`; }
function pluralUni (n) { return LANG === 'es' ? n + (n === 1 ? ' uniforme' : ' uniformes')
                                                : n + (n === 1 ? ' uniform' : ' uniforms'); }
/** Un personaje creado con «+ Personaje» puede no tener instinto: mostrar "Desconocido" es ruido, se omite. */
function insTag (v) { return v && v !== 'Desconocido' ? `<span class="tag dim">${h(dom(v))}</span>` : ''; }
/** Marca de trascendido: glifo aparte porque no todas las fuentes de texto traen ✦. */
function transTag (on) { return on ? `<span class="tag solid" style="background:var(--aviso)" title="${h(t('transcended_tag'))}">TR</span>` : ''; }

function findUniform (ch, uid) { return ch && ch.uniforms.find(u => u.id === uid); }
/** Vista efectiva de "personaje base" o "personaje con uniforme X": el uniforme pisa lo que redefine. */
/** Vista efectiva de "base" o "personaje con uniforme X". Las skills salen del set
 *  del retrato correspondiente: cada uniforme tiene el suyo en la API. */
function variant (cid, uid) {
  const ch = CHAR_BY_ID[cid]; if (!ch) return null;
  const u = uid && uid !== 'base' ? findUniform(ch, uid) : null;
  const p = u ? u.p : ch.p;
  const skills = SKILLS[p] || [];
  if (!u) return { cid: ch.id, uid: null, key: ch.id + '::base', id: ch.id, name: ch.name, sub: 'Base',
                   c: ch.c, f: ch.f, race: ch.race, gender: ch.gender, t: ch.t, ins: ch.ins, r: ch.r, ab: ch.abilities || [],
                   striker: ch.striker, wba: ch.wba, trans: ch.trans, nuevo: ch.new, cost: '', pr: ch.pr || null,
                   p, up: null, op: null, ch, skills };
  return { cid: ch.id, uid: u.id, key: ch.id + '::' + u.id, id: u.id, name: ch.name, sub: u.name,
           c: u.c || ch.c, f: u.f || ch.f, race: u.race || ch.race, gender: u.gender || ch.gender,
           t: u.tier || ch.t, ins: ch.ins, r: u.r || ch.r,
           ab: u.ab || ch.abilities || [],
           striker: u.striker != null ? u.striker : ch.striker, wba: u.wba || ch.wba,
           trans: u.trans, nuevo: u.new, cost: u.cost || '', pr: u.pr || null,
           p, up: u.up || null, op: u.op || null, ch, skills };
}
/** El análisis de una variante (MFF_ANALISIS, por retrato: scripts/modelo.py). Lo creado a mano (un personaje, o un
 *  uniforme agregado a uno del juego) no tiene retrato ni skills: su análisis es vacío. Un retrato de los datos sin
 *  análisis es un error de los datos. */
const SIN_ANALISIS = { fx: [], sc: [] };
function analisisDe (v) {
  if (v.p === undefined) return SIN_ANALISIS;
  const an = ANALISIS[v.p];
  if (!an) throw new Error('falta el análisis del retrato ' + v.p);
  return an;
}
/** Totales que muestra thanosvibs: carga combinada de las cinco activas. null si ninguna skill trae ese dato (un
 *  personaje creado a mano): no es lo mismo que 0. */
function cargas (skills) {
  const suma = (k) => skills.some(sk => sk[k] != null) ? Math.round(skills.reduce((a, sk) => a + (sk[k] || 0), 0) * 10) / 10 : null;
  return { ult: suma('ult'), stk: suma('stk') };
}
/** Una carga combinada, en texto: «47%», o «—» sin dato. */
function cargaTxt (n) { return n == null ? '—' : n + '%'; }
/** Suma del % de ataque de todas las etapas de las skills activas. */
function danoTotal (skills) {
  let n = 0;
  skills.forEach(sk => { if (!/^Active/.test(sk.sl)) return;
    (sk.st || []).forEach(st => (st.fx || []).forEach(f => { const d = dano(f); if (d) n += d.pct; })); });
  return Math.round(n);
}
function allVariants () {
  const out = [];
  CHARS.forEach(ch => { out.push(variant(ch.id, null)); ch.uniforms.forEach(u => out.push(variant(ch.id, u.id))); });
  return out;
}
function fullLabel (v) { return v.uid ? v.name + ' — ' + v.sub : v.name; }

// FUENTE DE UN LIDERAZGO O SOPORTE. Los de MFF_SOPORTES son de Leads & Supports, salvo los que el build completa con
// la skill de la API de skills cuando Leads & Supports no los publica (src: 'api'): la Leader Skill, la pasiva, la
// pasiva de Tier-2 y la de uniforme. Donde la app muestra un
// liderazgo, dice cuáles no son de Leads & Supports: «según la skill del juego». Si la API no dice qué otorga el
// «Give Power» de la Leader Skill y lo dice el juego, el slot trae esa fuente (otorga: scripts/liderazgos.py).
/** ¿Sale de una skill de la API (src 'api') y no de Leads & Supports? */
function esDeApi (x) { return x.src === 'api'; }
/** « (según la skill del juego)» para un liderazgo que no es de Leads & Supports, o nada. */
function srcTxt (x) { return esDeApi(x) ? ' (' + t('sp_src_api') + ')' : ''; }
/** Lo mismo, como etiqueta, con la explicación en el title. */
function srcHtml (x) {
  return esDeApi(x) ? ` <span class="tag dim srcapi" title="${h(t(x.otorga ? 'sp_src_otorga_t' : 'sp_src_api_t'))}">${h(t('sp_src_api'))}</span>` : '';
}
/** Las fuentes de unos liderazgos y soportes: Leads & Supports y, si alguno sale de la API, sus skills, más las de lo
 *  que otorga un «Give Power» según el juego y las del Tier que pide un soporte derivado (reqf). */
function fuentesSop (xs) {
  const base = xs.some(esDeApi) ? (xs.every(esDeApi) ? ['tv-pj'] : ['tv-sup', 'tv-pj']) : ['tv-sup'];
  return [...new Set([...base, ...xs.flatMap(x => [...(x.otorga || []), ...(x.reqf || [])])])];
}
/** ¿Un efecto de líder o de soporte (MFF_SOPORTES) alcanza a la variante b? */
function aplicaA (x, b) {
  if (!x.r) return true;
  const [cat, val] = x.r;
  switch (cat) {
    case 'Ability':   return (b.ab || []).includes(val);
    case 'Type':      return b.c === val;
    case 'Allies':    return b.race === val;
    case 'Side':      return b.f === val;
    case 'Character': return b.name === val;
  }
  throw new Error('restricción de soporte desconocida: ' + cat);
}
// Para quién sirve cada efecto de líder, de soporte y de bono de equipo: la regla de su stat en el catálogo
// (MFF_CATALOGO.soporte; scripts/contenido/catalogo.json), la misma que muestran el Glosario y el «Cómo
// funciona». Mira el perfil de combate de quien lo recibe (perfilDano): con qué ataque escala (escala:), qué
// elementos (elemento:) y qué tipos de daño (tipo:) tienen sus skills activas, y qué resistencias le suben el
// daño (resistencia:), con «*» para cualquiera; «todos» le sirve a cualquiera y «nadie», a ninguno. Un stat que
// el catálogo no tiene (thanosvibs sumó uno nuevo, o la wiki escribe un stat de bono que no conoce) cuenta para
// todos y la sinergia lo dice. PIDE lo arma iniciarDatos(): por stat que pide algo, [qué mira del perfil, qué
// valor pide (null: cualquiera)], o ['nadie', null].
const MIRA = { escala: 'src', elemento: 'elem', tipo: 'tipo', resistencia: 'res' };
let PIDE;
/** [qué mira, qué valor] de una regla del catálogo para un stat; null si le sirve a cualquiera. Una regla que la
 *  app no sabe evaluar (de las que miran las skills, como aplica_debuffs) corta: el build no la deja pasar. */
function reglaStat (stat, r) {
  if (r === 'todos') return null;
  if (r === 'nadie') return ['nadie', null];
  const i = r.indexOf(':'), mira = MIRA[r.slice(0, i)];
  if (i < 0 || !mira) throw new Error(`regla de «le sirve» que la app no sabe evaluar en ${stat}: ${r}`);
  const valor = r.slice(i + 1);
  return [mira, valor === '*' ? null : valor];
}
/** Perfil de combate de un retrato, calculado en el build (scripts/modelo.py): de qué ataque
 *  sale su daño (esc), de qué tipo es (tip), qué elementos lleva (ele) y qué resistencias le
 *  suben el daño (res). Un personaje agregado a mano no tiene skills ni perfil: no pega con nada
 *  conocido y ningún efecto que pida algo le sirve. */
const SIN_PERFIL = { esc: [], tip: [], ele: [], res: [] };
function perfilDe (v) { return PERFIL[v.p] || SIN_PERFIL; }
/** El perfil en conjuntos, para preguntarle millones de veces en la consulta de combinaciones. */
const _PERFIL = new Map();
function perfilDano (v) {
  let pf = _PERFIL.get(v.p);
  if (pf) return pf;
  const m = perfilDe(v);
  pf = { src: new Set(m.esc.map(e => e[0])), tipo: new Set(m.tip), elem: new Set(m.ele), res: new Set(m.res) };
  if (v.p) _PERFIL.set(v.p, pf);
  return pf;
}
/** ¿Le sirve a b este efecto (una línea de un soporte, un liderazgo o un bono de equipo)? */
function sirve (f, b) {
  const q = PIDE[f.s];
  if (!q) return true;
  if (q[0] === 'nadie') return false;
  const de = perfilDano(b)[q[0]];
  return q[1] ? de.has(q[1]) : de.size > 0;
}
/** ¿Le sirve a b algo de este soporte o liderazgo? (Que le llegue lo dice aplicaA.) La mayoría
 *  no pide nada: se anota cuáles piden, porque la consulta de combinaciones pregunta esto
 *  millones de veces. */
const _PIDE_ALGO = new WeakMap();
function leSirve (x, b) {
  let pide = _PIDE_ALGO.get(x);
  if (pide === undefined) { pide = x.fx.some(f => PIDE[f.s]); _PIDE_ALGO.set(x, pide); }
  if (!pide) return true;
  for (const f of x.fx) if (sirve(f, b)) return true;
  return false;
}
// ÍNDICE PARA ARMAR EQUIPOS: lo que da cada liderazgo y cada soporte, en las categorías con
// las que se arman los equipos (las pidió el usuario), con los stats de thanosvibs que entran
// en cada una; a quién le sirve cada stat lo dice su regla en el catálogo (sirve()). Se ven en la
// ficha, filtran el roster y dicen en cada combinación de 3 qué le dan al personaje sus
// compañeros. No cambian los puntos de la sinergia.
const CATEGORIAS = [
  { k: 'fis',      s: ['Physical Attack'], ataque: true },
  { k: 'ene',      s: ['Energy Attack'], ataque: true },
  { k: 'atk',      s: ['All Basic Attacks', 'All Basic Attacks (Stackable)'], ataque: true },
  { k: 'fuego',    s: ['Fire Damage', 'Fire Damage by % Fire Resist'], ataque: true },
  { k: 'hielo',    s: ['Cold Damage'], ataque: true },
  { k: 'rayo',     s: ['Lightning Damage'], ataque: true },
  { k: 'veneno',   s: ['Poison Damage'], ataque: true },
  { k: 'mente',    s: ['Mind Damage'], ataque: true },
  { k: 'elems',    s: ['All Element Damage'], ataque: true },
  { k: 'evasion',  s: ['Ignore Dodge'] },
  { k: 'defensas', s: ['All Basic Defenses', 'Super Armor, All Basic Defenses'] },
  { k: 'vida',     s: ['HP'] },
  { k: 'mermas',   s: [] },                           // los de anti-mermas de la tabla de valor (iniciarDatos)
];
const CAT = Object.fromEntries(CATEGORIAS.map(c => [c.k, c]));
const CAT_DE = {};                    // stat de thanosvibs -> categoría
for (const c of CATEGORIAS) for (const s of c.s) CAT_DE[s] = c.k;
/** Categorías de un liderazgo o un soporte, en el orden de CATEGORIAS; con b, solo las de
 *  los efectos que le sirven a b (que le llegue lo dice aplicaA). */
function categoriasDe (x, b) {
  const ks = new Set();
  for (const f of x.fx) { const k = CAT_DE[f.s]; if (k && (!b || sirve(f, b))) ks.add(k); }
  return CATEGORIAS.filter(c => ks.has(c.k)).map(c => c.k);
}
/** Las categorías que le sirven a b: las de ataque según con qué pega, y las demás. */
function categoriasQueSirven (b) {
  return CATEGORIAS.filter(c => c.s.some(s => sirve({ s }, b))).map(c => c.k);
}
/** ¿Este liderazgo o soporte pasa el filtro del índice? Con restr ('Tipo|valor'), solo si es
 *  para esa restricción; con para (una variante), solo lo que le llega y le sirve; con
 *  categorías, alguno de sus efectos tiene que ser de una de ellas. */
function slotPasa (x, cats, para, restr) {
  if (restr && (!x.r || x.r.join('|') !== restr)) return false;
  if (para && !aplicaA(x, para)) return false;
  if (!cats.length) return !para || leSirve(x, para);
  return x.fx.some(f => cats.includes(CAT_DE[f.s]) && (!para || sirve(f, para)));
}
/** Lo que el filtro del índice encontró en v, para mostrarlo en el roster:
 *  { lid: [categorías], sop: [categorías] }, o null si v no pasa. */
function indiceDe (v, F, para, restr) {
  if (para && v.cid === para.cid) return null;
  const s = SOPORTES[v.p]; if (!s) return null;
  const da = (ks, cats) => {
    const out = new Set(); let pasa = false;
    for (const k of ks) {
      const x = s[k]; if (!x || !slotPasa(x, cats, para, restr)) continue;
      pasa = true;
      for (const c of categoriasDe(x, para)) if (!cats.length || cats.includes(c)) out.add(c);
    }
    return pasa ? CATEGORIAS.filter(c => out.has(c.k)).map(c => c.k) : null;
  };
  if (!F.lid.length && !F.sop.length) {
    const lid = da(LIDERAZGOS, []), sop = da(SLOTS_SOPORTE, []);
    return lid || sop ? { lid: lid || [], sop: sop || [] } : null;
  }
  const lid = F.lid.length ? da(LIDERAZGOS, F.lid) : [], sop = F.sop.length ? da(SLOTS_SOPORTE, F.sop) : [];
  return lid && sop ? { lid, sop } : null;
}
/** Lo que recibe el foco en el equipo: los soportes de los otros integrantes y el liderazgo
 *  del líder elegido (también si el líder es él: el liderazgo es para todo el equipo); lo
 *  que le llega y le sirve, por categoría. { categoría: true, o false si solo llega con un
 *  artefacto }. Es la suma de lo que le da cada integrante (aporte). */
function cobertura (foco, vs, lider) {
  const out = {};
  for (const a of vs) for (const [c, sinArtefacto] of Object.entries(aporte(foco, a, a === lider))) out[c] = out[c] || sinArtefacto;
  return out;
}
/** Lo que le da al foco un integrante del equipo, por categoría (lo que le llega según recibe());
 *  como cobertura(). */
function aporte (foco, a, esLider) {
  const out = {};
  for (const { k, fx } of recibe(foco, a, esLider)) for (const f of fx) {
    const c = CAT_DE[f.s];
    if (c) out[c] = out[c] || k !== 'artifact';
  }
  return out;
}
/** Lo que le llega a `destino` de un integrante `a` del equipo y le sirve: los soportes de `a` (también
 *  los suyos, si `a` es `destino`: el soporte propio cuenta para su dueño),
 *  si `a` es el líder su liderazgo (también si `a` es `destino`: el liderazgo es para todo el equipo) y, si
 *  `a` es `destino`, sus anti-mermas propios que cuentan (los de sus skills, recibePropio()). [{ de: a, k, x,
 *  fx: [los efectos que le sirven] }], en el orden en que se aplican (ver «Efectos iguales que no se suman»): de él
 *  mismo, los de sus skills, sus soportes y su liderazgo; de otro, su liderazgo y sus soportes. De acá salen la
 *  cobertura de la tarjeta y su «Por qué» (lo que recibe y aporta cada integrante, en la ventana). En la
 *  sinergia, en cambio, un soporte cuenta solo si le llega a otro integrante (synergy). */
function recibe (destino, a, esLider) {
  const propio = a === destino, out = propio ? recibePropio(a) : [], s = SOPORTES[a.p];
  if (s) for (const k of propio ? (esLider ? SLOTS_SOPORTE.concat(LIDERAZGOS) : SLOTS_SOPORTE) : (esLider ? LIDERAZGOS.concat(SLOTS_SOPORTE) : SLOTS_SOPORTE)) {
    const x = s[k];
    if (!x || !aplicaA(x, destino)) continue;
    const fx = x.fx.filter(f => sirve(f, destino));
    if (fx.length) out.push({ de: a, k, x, fx });
  }
  return out;
}
// ANTI-MERMAS PROPIOS. Lo que las skills de un personaje le dan a él mismo
// cuenta como anti-mermas para su dueño (Knull: su pasiva de Tier-2, al recibir un debuff), aunque Leads &
// Supports no lo publique, porque no es para el equipo. Uno que se activa con una probabilidad (Hulkling: 25% al
// recibir un golpe) no cubre: se muestra con su probabilidad y se dice que no cuenta. Salen del análisis
// (MFF_ANALISIS): los efectos de los stats de anti-mermas de la tabla de valor, según el catálogo, que van a él
// (destino «e»), de sus pasivas (no de las activas ni de la Striker).
/** Efecto del catálogo (índice) -> el stat de anti-mermas que le corresponde. Lo arma iniciarDatos(). */
let STAT_ANTI;
const _ANTI_PROPIO = new Map();
/** Los anti-mermas propios de v: { cuenta: [...], prob: [...] }, cada uno { sk, st, s, p }: la skill, la etapa,
 *  el stat de anti-mermas y la probabilidad de su activación (null si no tiene; solo en prob). Uno por etapa. */
function antiPropio (v) {
  let r = _ANTI_PROPIO.get(v.p);
  if (r) return r;
  r = { cuenta: [], prob: [] };
  const vistas = new Set();
  for (const [ie, d, , fuentes] of analisisDe(v).fx) {
    if (d !== 'e' || !STAT_ANTI.has(ie)) continue;
    for (const [si, ti] of fuentes) {
      const sk = v.skills[si];
      if (/^Active/.test(sk.sl) || sk.sl === 'Striker Skill' || vistas.has(si + '|' + ti)) continue;
      vistas.add(si + '|' + ti);
      const st = sk.st[ti], p = probabilidad(st);
      (p == null ? r.cuenta : r.prob).push({ sk, st, s: STAT_ANTI.get(ie), p });
    }
  }
  if (v.p) _ANTI_PROPIO.set(v.p, r);
  return r;
}
/** La probabilidad de la activación de una etapa («25% al recibir un golpe»: 25), o null si no tiene (o es 100%). */
function probabilidad (st) {
  const a = st.ac != null ? fila('act', st.ac) : null;
  if (!a || !/^\{?#\}?%/.test(a.en)) return null;
  const p = (st.av || [])[0];
  if (typeof p !== 'number') throw new Error('activación con probabilidad sin el número: ' + a.en);
  return p >= 100 ? null : p;
}
/** La activación de una etapa, en el idioma activo («al recibir un debuff»), o «sin condición». */
function activacionTxt (st) { return st.ac != null ? txt('act', st.ac, st.av) : t('tt_sin_cond'); }
/** Los anti-mermas propios de v que cuentan, como lo de recibe(): { de: v, k: 'propio', x, fx }, con la skill
 *  (x.sk), su activación (x.ac, ya en el idioma activo) y su entrada de antiPropio (x.ap). */
function recibePropio (v) {
  return antiPropio(v).cuenta.map(ap => {
    const { sk, st, s } = ap, x = { sk, ac: st.ac != null ? txt('act', st.ac, st.av) : null, fx: [{ s }], ap };
    return { de: v, k: 'propio', x, fx: x.fx };
  });
}
// EFECTOS IGUALES. El juego no suma dos habilidades iguales (el anti-mermas de Apocalypse y el de Deadpool: funciona
// uno), y sí las estadísticas (el daño contra facciones, el ataque, la defensa, la vida). Si se suma lo dice el catálogo, en cada stat (MFF_CATALOGO.soporte, acumula): las
// estadísticas se suman; las habilidades (anti-mermas, inmunidades, barrera, escudos, revivir, invocar...) cuentan una vez.
// Una habilidad que a un integrante le llega de dos o más fuentes se le aplica una sola vez: la de mayor valor y, a igual
// valor, la primera en este orden: lo propio (sus anti-mermas de las skills y lo de sus soportes que le llega), el liderazgo
// del líder y los soportes de los demás en el orden del equipo (el líder primero y los otros en un orden fijo, su clave: el
// mismo desde la lista de cualquiera). Las demás fuentes no le suman nada a ese integrante: un soporte o un liderazgo suma
// en la sinergia, y un soporte en PvP y PvE, solo si a algún otro integrante le llega algo que se le aplica y le sirve, y
// las pantallas muestran atenuada la fuente que no se aplica, con la que sí. iniciarDatos confirma lo que esto supone de
// los datos (que las líneas de un mismo stat se puedan comparar, entre otras cosas).
/** ¿Se suma el efecto f (una línea de un liderazgo, un soporte o un bono de equipo) cuando a un integrante le llega de más
 *  de una fuente? Lo dice el catálogo; un stat que el catálogo no tiene se suma, y la tabla de lo que recibe lo marca sin
 *  clasificar. */
function seAcumula (f) { const c = CATALOGO.soporte[f.s]; return !c || c.acumula; }
const _NO_ACUM = new WeakMap();
/** ¿Trae x (un liderazgo o un soporte) algún efecto que no se acumula? Pocos: se anota, porque la consulta de
 *  combinaciones lo pregunta millones de veces. */
function traeNoAcumulable (x) {
  let r = _NO_ACUM.get(x);
  if (r === undefined) { r = x.fx.some(f => !seAcumula(f)); _NO_ACUM.set(x, r); }
  return r;
}
/** El valor de la línea x en el stat s, para elegir la mayor entre las que no se acumulan: su número (el mayor, si lo trae
 *  dos veces) o null si no trae (iniciarDatos confirma que las de un mismo stat traen todas número o ninguna). */
function valorEn (x, s) {
  let v = null;
  for (const f of x.fx) if (f.s === s && typeof f.v === 'number' && (v === null || f.v > v)) v = f.v;
  return v;
}
/** Lo que trae v que no se acumula, por stat, cada uno en el orden en que se aplica: propio, lo de él (sus anti-mermas de
 *  las skills, con su entrada de antiPropio de x, y después sus soportes que le llegan); lid, sus liderazgos; sop, sus
 *  soportes. Cada uno, { k, x, val: valorEn }. No depende del equipo: se guarda por retrato (variant() arma otra variante
 *  cada vez). */
const _NO_ACUM_DE = new Map();
function noAcumulablesDe (v) {
  let r = _NO_ACUM_DE.get(v.p);
  if (r) return r;
  r = { propio: new Map(), lid: new Map(), sop: new Map() };
  const pon = (m, s, e) => { const l = m.get(s); if (l) l.push(e); else m.set(s, [e]); };
  for (const ap of antiPropio(v).cuenta) pon(r.propio, ap.s, { k: 'propio', x: ap, val: null });
  const so = SOPORTES[v.p];
  if (so) for (const [k] of TIPOS_SOPORTE) {
    const x = so[k];
    if (!x || !traeNoAcumulable(x)) continue;
    const lid = LIDERAZGOS.includes(k), propio = !lid && aplicaA(x, v);
    for (const s of new Set(x.fx.filter(f => !seAcumula(f)).map(f => f.s))) {
      const e = { k, x, val: valorEn(x, s) };
      pon(lid ? r.lid : r.sop, s, e);
      if (propio) pon(r.propio, s, e);
    }
  }
  if (v.p) _NO_ACUM_DE.set(v.p, r);
  return r;
}
/** El equipo en el orden en que se aplican sus soportes: el líder primero y los demás por su clave. */
function ordenEquipo (vs, lider) {
  const otros = vs.filter(x => x !== lider).sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
  return lider ? [lider].concat(otros) : otros;
}
/** La fuente cuya línea del stat s, uno que no se acumula, se le aplica a m en el equipo vs con ese líder: de las que le
 *  llegan, la de mayor valor y, a igual valor (o sin valor), la primera en el orden: lo propio, el liderazgo del líder y los
 *  soportes de los demás en ordenEquipo. { de, k, x, val, r }, o null si no le llega de nadie. Sin armar ordenEquipo, porque
 *  se pregunta millones de veces: r es su lugar en ese orden (0 lo propio, 1 el liderazgo del líder, 2 sus soportes, 3 los
 *  de los demás, y entre dos de los demás, el de clave menor); entre las líneas de uno mismo, la primera. */
function fuenteQueSeAplica (m, s, vs, lider) {
  let p = null;
  const toma = (de, e, r) => {
    if (p && !(e.val !== null && p.val !== null && e.val !== p.val ? e.val > p.val : r < p.r || (r === p.r && de !== p.de && de.key < p.de.key))) return;
    p = { de, k: e.k, x: e.x, val: e.val, r };
  };
  const propio = noAcumulablesDe(m).propio.get(s);
  if (propio) for (const e of propio) toma(m, e, 0);
  if (lider) { const ls = noAcumulablesDe(lider).lid.get(s); if (ls) for (const e of ls) if (aplicaA(e.x, m)) toma(lider, e, 1); }
  for (const a of vs) {
    if (a === m) continue;
    const ss = noAcumulablesDe(a).sop.get(s);
    if (ss) for (const e of ss) if (aplicaA(e.x, m)) toma(a, e, a === lider ? 2 : 3);
  }
  return p;
}
/** La fuente de la que le llegan primero a m los anti-mermas (cualquiera de sus stats), en el mismo orden: la que lo
 *  cubre. Los anti-mermas no traen valor (iniciarDatos lo confirma), así que entre dos decide el orden, como en
 *  fuenteQueSeAplica. null si no le llegan. */
function primeraAnti (m, vs, lider) {
  const ap = antiPropio(m).cuenta[0];
  if (ap) return { de: m, k: 'propio', x: ap };
  const da = (a, ks) => {
    const so = SOPORTES[a.p];
    if (so) for (const k of ks) { const x = so[k]; if (x && aplicaA(x, m) && x.fx.some(f => ANTI_MERMAS.has(f.s))) return { de: a, k, x }; }
    return null;
  };
  let r = da(m, SLOTS_SOPORTE) || (lider && da(lider, LIDERAZGOS));
  if (r) return r;
  for (const a of ordenEquipo(vs, lider)) if (a !== m && (r = da(a, SLOTS_SOPORTE))) return r;
  return null;
}
/** ¿Es la fuente p la línea (de, k, x) de recibe()? La de las skills trae su entrada de antiPropio en x.ap. Cada integrante,
 *  por su clave: variant() arma otra variante cada vez. */
function esLaFuente (p, de, k, x) { return p.de.key === de.key && p.k === k && p.x === (k === 'propio' ? x.ap : x); }
/** De los efectos fx (los que le sirven) que le llegan a m de la línea (de, k, x): los que se le aplican (si) y los que no
 *  se suman porque ya los tiene de otra fuente (no: [[efecto, esa fuente]]). */
function aplicacion (m, de, k, x, fx, vs, lider) {
  const si = [], no = [];
  for (const f of fx) {
    if (seAcumula(f)) { si.push(f); continue; }
    const p = fuenteQueSeAplica(m, f.s, vs, lider);
    if (esLaFuente(p, de, k, x)) si.push(f); else no.push([f, p]);
  }
  return { si, no };
}
/** ¿Le llega a b algo de x (el slot k de de) que se le aplica y le sirve? */
function aplicaAlgo (b, de, k, x, vs, lider) {
  if (!aplicaA(x, b) || !leSirve(x, b)) return false;
  if (!traeNoAcumulable(x)) return true;
  for (const f of x.fx) if (sirve(f, b) && (seAcumula(f) || esLaFuente(fuenteQueSeAplica(b, f.s, vs, lider), de, k, x))) return true;
  return false;
}
/** A quiénes del equipo (menos de) les llega x y les sirve: { si: a los que se les aplica algo, no: [[integrante, [[efecto,
 *  la fuente que ya se lo da]]]] los que reciben algo que ya tienen }, o null si no le llega ni le sirve a nadie más.
 *  conNo: también lo que no se suma (para mostrarlo; la consulta de combinaciones no lo pide). */
function reparto (de, k, x, vs, lider, conNo) {
  let si = null, no = null;
  for (const b of vs) {
    if (b === de || !aplicaA(x, b) || !leSirve(x, b)) continue;
    if (!traeNoAcumulable(x)) { (si || (si = [])).push(b); continue; }
    if (!conNo) { if (aplicaAlgo(b, de, k, x, vs, lider)) (si || (si = [])).push(b); continue; }
    const ap = aplicacion(b, de, k, x, x.fx.filter(f => sirve(f, b)), vs, lider);
    if (ap.si.length) (si || (si = [])).push(b);
    if (ap.no.length) (no || (no = [])).push([b, ap.no]);
  }
  return si || no ? { si: si || [], no: no || [] } : null;
}
/** De quién ya tiene m un efecto (p, de fuenteQueSeAplica): «propio (Pasiva T2)», «de su liderazgo», «del liderazgo de
 *  Thanos» o «de Wasp (Pasiva 4★)». nombre: cómo se nombra a cada integrante; con html, el nombre va con su title y el
 *  resto escapado. */
function yaDe (m, p, nombre, html) {
  const slot = p.k === 'propio' ? slotEs(p.x.sk.sl) : t(CLAVE_SOPORTE[p.k]), esc = html ? h : (s) => s;
  if (p.de.key === m.key) return esc(t(LIDERAZGOS.includes(p.k) ? 'ya_su_lid' : 'ya_propio').replace('{s}', slot));
  return esc(t(LIDERAZGOS.includes(p.k) ? 'ya_lid' : 'ya_sop').replace('{s}', slot)).replace('{x}', () => html ? nombreHtml(p.de, nombre) : nombre(p.de));
}
/** Las fuentes distintas de unos efectos que no se suman ([[efecto, fuente]]), en su orden. */
function fuentesDistintas (fs) {
  const m = new Map();
  for (const [, p] of fs) { const c = p.de.key + '|' + p.k + (p.k === 'propio' ? '|' + p.x.sk.sl : ''); if (!m.has(c)) m.set(c, p); }
  return [...m.values()];
}
/** «(no se suma: ya lo tiene de su liderazgo)», atenuado: lo que le llega a m de una fuente y ya tiene de otra (p). */
function noSumaHtml (m, p, nombre) { return `<span class="muted pqrep">(${h(t('rep_no_suma')).replace('{de}', () => yaDe(m, p, nombre, true))})</span>`; }
/** « (Deadpool ya lo tiene de su liderazgo)», atenuado: los integrantes a los que les llega algo de una fuente que no se les
 *  suma (no: [[integrante, [[efecto, fuente]]]]), con de quién ya lo tienen. Vacío si no hay. */
function yaLoTienenHtml (no, nombre) {
  if (!no.length) return '';
  const y = LANG === 'es' ? ' y ' : ' and ';
  return ` <span class="muted pqrep">(${no.map(([b, fs]) => h(t('rep_quien')).replace('{y}', () => nombreHtml(b, nombre))
    .replace('{de}', () => fuentesDistintas(fs).map(p => yaDe(b, p, nombre, true)).join(y))).join('; ')})</span>`;
}
/** Los anti-mermas propios de los integrantes que no cuentan, por tener probabilidad: un renglón por cada uno. */
function antiProbHtml (vs, nombre) {
  return vs.flatMap(m => antiPropio(m).prob.map(x => h(t('cx_prob')).replace('{x}', () => nombreHtml(m, nombre))
    .replace('{s}', () => h(slotEs(x.sk.sl))).replace('{a}', () => h(activacionTxt(x.st)))));
}
/** Personajes a los que alcanza una restricción, con las variantes que la cumplen: cuenta
 *  el uniforme puesto, que puede cambiar la clase, el bando, la raza y las habilidades. */
function alcanzados (r) {
  return CHARS.map(ch => {
    const vs = [variant(ch.id, null)].concat(ch.uniforms.map(u => variant(ch.id, u.id)));
    const si = vs.filter(v => aplicaA({ r }, v));
    return si.length ? { vs, si } : null;
  }).filter(Boolean).sort((a, b) => a.vs[0].name.localeCompare(b.vs[0].name));
}
/** El nombre de un grupo de aliados (una restricción [tipo, valor]) sin un objetivo de grupo de las skills que lo
 *  nombre: «Habilidad: Llama». */
function grupoTitulo (r) { const n = t('sp_r_' + r[0]); return n[0].toUpperCase() + n.slice(1) + ': ' + (r[0] === 'Character' ? r[1] : dom(r[1])); }
/** Ventana con los personajes que cumplen un grupo (ui.aliados: { r, tg }, tg el objetivo de grupo de las skills que lo
 *  nombra, o null). Uno por personaje con su retrato base, salvo que la base no lo cumpla: ahí va cada uniforme que sí. */
function aliadosModal () {
  const { r, tg } = ui.aliados, grupos = alcanzados(r);
  const tile = (v, nota) => `<button class="altile" data-a="open" data-cid="${v.cid}" data-uid="${v.uid || ''}"
      title="${h(v.name + (nota ? ' — ' + nota : ''))}">
      <span class="shot">${shot(v.id)}</span><span class="alnm">${h(v.name)}</span>
      ${nota ? `<span class="alnota">${h(nota)}</span>` : ''}</button>`;
  const tiles = grupos.flatMap(g => {
    const base = g.si.find(v => !v.uid);
    if (!base) return g.si.map(v => tile(v, t('al_only_with') + ' ' + v.sub));
    const fuera = g.vs.filter(v => !g.si.includes(v));
    return [tile(base, fuera.length ? t('al_except_with') + ' ' + fuera.map(v => v.sub).join(', ') : '')];
  });
  const porUniforme = grupos.some(g => g.si.length !== g.vs.length);
  return `<div class="backdrop" data-a="aliadosCerrar"><div class="modal ancho" data-a="aliadosModal">
    <div class="row alcab">
      <div><div class="altitulo">${h(tg != null ? txt('tgt', tg) : grupoTitulo(r))}</div>
        <div>${restrHtml({ r })} <span class="muted">· ${h(t('al_count').replace('{n}', grupos.length))}</span></div></div>
      <button class="btn sm" data-a="aliadosCerrar">${h(t('al_close'))}</button>
    </div>
    ${porUniforme ? `<p class="muted" style="margin-bottom:10px">${h(t('al_by_uniform'))}</p>` : ''}
    ${tiles.length ? `<div class="algrid">${tiles.join('')}</div>` : `<p class="muted">${h(t('al_none'))}</p>`}
  </div></div>`;
}
// ---------------------------------------------------------------------------
// UN EFECTO DE LIDERAZGO, SOPORTE O BONO DE EQUIPO
// Una sola forma de escribirlo, la misma en todas las pantallas (Resumen, «Cómo funciona», comparativa,
// bonos de equipo, detalle de PvP y PvE y «Por qué»): el stat, el valor con la parte del instinto y, entre
// paréntesis, cuándo llega (la activación y su recarga, lo que pide, la condición del efecto, cuánto dura y
// hasta dónde acumula). Los números van en el idioma de la app: +5,2% y −40% en español, +5.2% y −40% en
// inglés.
// ---------------------------------------------------------------------------
/** Un número en el idioma de la app, con hasta dos decimales: 0,7 (es), 0.7 (en). */
function numTxt (n) { return (Math.round(n * 100) / 100).toLocaleString(LANG === 'es' ? 'es-AR' : 'en-US', { maximumFractionDigits: 2 }); }
/** Un porcentaje con su signo: +65%, −40%. */
function pctTxt (n) { const r = Math.round(n * 100) / 100; return (r > 0 ? '+' : r < 0 ? '−' : '') + numTxt(Math.abs(r)) + '%'; }
/** El valor de un efecto: «+20% +0,4% del instinto total», «1 golpe», o vacío si no tiene número. */
function valorTxt (v, i) {
  const out = [];
  if (typeof v === 'string') out.push(trTxt(v)); else if (v != null) out.push(pctTxt(v));
  if (i != null) out.push(pctTxt(i) + ' ' + t('sp_inst'));
  return out.join(' ');
}
/** Cuándo llega el efecto f de x (vacío si llega siempre): la activación del liderazgo o del soporte y su
 *  recarga, lo que pide (Tier-2), la condición del efecto («con 2 personajes de Combate»), cuánto dura y, si
 *  acumula, hasta dónde. */
function condicionTxt (x, f) {
  const p = [];
  if (x.ac) p.push(minuscula(trTxt(x.ac)));
  if (x.cd) p.push(t('sp_cd') + ' ' + numTxt(x.cd) + ' s');
  if (x.req) p.push(minuscula(t('sp_req')) + ' ' + trTxt(x.req));
  if (f.c) p.push(trTxt(f.c));
  const d = f.d != null ? f.d : x.d;
  if (d != null) p.push(t('an_dura') + ' ' + numTxt(d) + ' s');
  if (f.tope != null) p.push(t('sp_cap') + ' ' + numTxt(f.tope) + '%');
  return p.join(', ');
}
/** El efecto f de x (un liderazgo o un soporte de MFF_SOPORTES, o una versión de un bono de equipo), en
 *  partes: { s: el stat de thanosvibs, val: valorTxt, cond: condicionTxt }. El texto y el HTML salen de acá. */
function efectoSoporte (x, f) { return { s: f.s, val: valorTxt(f.v, f.i), cond: condicionTxt(x, f) }; }
/** En texto: «Quita todos los debuffs (al recibir un debuff, recarga 20 s, dura 12 s)». */
function efectoSoporteTxt (x, f) {
  const e = efectoSoporte(x, f);
  return trTxt(e.s) + (e.val ? ' ' + e.val : '') + (e.cond ? ` (${e.cond})` : '') + (sinClasificar(e.s) ? ` (${t('sy_unclassified')})` : '');
}
/** Un renglón de efecto en HTML, con el mismo texto que efectoSoporteTxt: el stat, el valor en negrita, lo
 *  que va pegado al valor (extra: el «*» de la suma del «Por qué») y, atenuada, la condición. */
function renglonHtml (s, val, cond, extra) {
  return `${statAyudaHtml(s)}${val ? ` <b>${h(val)}</b>` : ''}${extra || ''}${cond ? ` <span class="muted">(${h(cond)})</span>` : ''}${
    sinClasificar(s) ? ` <span class="muted">(${h(t('sy_unclassified'))})</span>` : ''}`;
}
function efectoSoporteHtml (x, f) { const e = efectoSoporte(x, f); return renglonHtml(e.s, e.val, e.cond); }
const LIDERAZGOS = ['leader', 'leader2'];
const ROLES_EQUIPO = ['Tanque', 'Control', 'Daño', 'Soporte'];
/** Bonos de equipo de cada personaje (MFF_BONOS), por id. Cada versión de sus stats (más de una
 *  si las páginas de la wiki empatan) tiene la forma de un efecto de soporte ({ fx: [{ s, v }] }),
 *  para que la sinergia les aplique sirve() y efectoSoporteTxt(). Lo arma iniciarDatos(). */
let BONOS_DE;
/** De quiénes es striker cada personaje: { cid: [[cid del personaje, %, 'ataca'|'atacado'], ...] }, al
 *  revés de STRIKERS. Lo arma iniciarDatos(). */
let STRIKERS_DE;
/** Por efecto del catálogo (id): el efecto, los términos del glosario del juego que le corresponden,
 *  las etiquetas de skills que apuntan a él (índices en MFF_TABLAS.ab, solo las que traen los
 *  datos) y los stats de liderazgo, soporte y bono de equipo que apuntan a él (MFF_CATALOGO.soporte).
 *  Lo arma iniciarDatos(). */
let GL_DE;
/** ¿Están en el equipo todos estos personajes? */
function estanTodos (cids, vs) {
  for (const c of cids) {
    let esta = false;
    for (const x of vs) if (x.cid === c) { esta = true; break; }
    if (!esta) return false;
  }
  return true;
}
/** Ventaja de tipo (SEED.VENTAJA_TIPO): a qué clases le gana cada una, 'normal' o 'menor'
 *  (la de Universal sobre las otras tres). LE_GANA_A: la amenaza de cada clase, la que le gana
 *  con ventaja normal; Universal no tiene. Las arma iniciarDatos(). */
let VENTAJA, LE_GANA_A;
/** Sinergia de un grupo de variantes. Lo que puntúa más son los efectos de líder y de
 *  soporte de thanosvibs que alcanzan a otro integrante, se le aplican (una habilidad, una sola
 *  vez: ver «Efectos iguales») y le sirven (sirve()): los de soporte
 *  valen en cualquier lugar del equipo; el liderazgo, el del líder del equipo (liderDe: el
 *  mismo sea cual sea el orden y desde la lista de quien se mire; lider, si se pasa, es el de
 *  un contexto). Cada bono de equipo con todos sus integrantes en el equipo
 *  suma 1 (de la wiki, o del juego si se cargó). Se suman dos lecturas propias, dichas como tales:
 *  los roles derivados de las skills y la ventaja de tipo (Combate > Velocidad > Detonación >
 *  Combate; Universal le gana a las tres con ventaja menor y no tiene debilidad). No es un
 *  cálculo del juego.
 *  foco: cuenta solo lo que involucra a ese integrante (los equipos armados para él).
 *  Escrita con bucles y sin armar textos si no hacen falta: la consulta de combinaciones la
 *  llama cientos de miles de veces. */
function synergy (vs, { soloPuntaje = false, foco = null, lider } = {}) {
  if (vs.length < 2) return { score: 0, razones: [], aplicados: [], lider: null, art: false };
  // razones: lo que suma, para explicarlo (sin soloPuntaje): cada soporte o liderazgo con los
  // integrantes a los que se les aplica algo que les sirve (a) y a los que solo les llega lo que ya
  // tienen (no: [[integrante, [[efecto, la fuente que ya se lo da]]]]; si no se le aplica a nadie, va
  // con 0), cada versión de un bono de equipo, los roles, las clases y cada ventaja de clase, cada una
  // con lo que suma (pts; el punto de un bono va con su primera versión). Los textos salen de ahí
  // (razonesTxt y el «Por qué»).
  // aplicados: { de, a: [integrantes] }, los soportes y bonos de equipo que suman: quién le da algo a
  // quién (en un bono de equipo, cada integrante a los otros, que están juntos por el bono). El
  // liderazgo no va: vincula según quién lidera (vinculoLider), y el líder depende del contexto.
  // art: algún soporte de artefacto sumó (cuenta como si lo llevara; los puntos lo marcan con «*»).
  const razones = [], aplicados = []; let score = 0, art = false;
  // El líder del equipo (liderDe, sin contexto; o el que se pasa, el de la tarjeta en PvP o PvE), el mismo desde la lista
  // de cualquiera de los integrantes: de él depende qué se le aplica a cada uno (ver «Efectos iguales que no se suman»).
  if (lider === undefined) lider = liderDe(vs, null);
  // Un soporte o un liderazgo suma si a otro integrante le llega algo que se le aplica y le sirve (reparto: lo que no
  // tiene valor, solo si no lo tiene ya de una fuente anterior). Con foco (un equipo armado para un integrante) solo
  // cuenta lo que lo involucra: lo que le dan a él y lo que da él. Lo que los demás se dan entre ellos no suma para él.
  // Sin soloPuntaje, también va a las razones, con 0, lo que le llega y no se le suma (para decirlo).
  const suma = (tipo, a, k, x) => {
    const r = reparto(a, k, x, vs, lider, !soloPuntaje); if (!r) return;
    const involucra = (ms) => ms.includes(foco);
    if (foco && a !== foco && !involucra(r.si) && !r.no.some(([b]) => b === foco)) return;
    const pts = r.si.length && (!foco || a === foco || involucra(r.si)) ? (x.sig ? 3 : 2) : 0;
    if (pts) { score += pts; if (tipo === 'soporte') aplicados.push({ de: a, a: r.si }); if (k === 'artifact') art = true; }
    if (!soloPuntaje) razones.push({ tipo, de: a, k, x, a: r.si, no: r.no, pts });
  };
  // Soportes: pasivas de 4★ y Tier-2, efecto de uniforme y artefacto (si lo lleva).
  for (const a of vs) { const s = SOPORTES[a.p]; if (s) for (const k of SLOTS_SOPORTE) if (s[k]) suma('soporte', a, k, s[k]); }
  // Liderazgo: con foco, cuenta si lo involucra.
  const sl = lider && SOPORTES[lider.p];
  if (sl) for (const k of LIDERAZGOS) if (sl[k]) suma('liderazgo', lider, k, sl[k]);
  // Bonos de equipo: con todos sus integrantes en el equipo, les suben stats a todos. Cada uno suma
  // 1 si le sirve a alguien; con foco, si lo involucra: él está en el bono o le sirve a él. Sus
  // integrantes quedan vinculados entre sí, porque están juntos por el bono; a los demás les llega
  // como a cualquiera que esté en el equipo, así que no los vincula.
  for (const a of vs) {
    const bonos = BONOS_DE[a.cid]; if (!bonos) continue;
    for (const b of bonos) {
      if (b.m[0] !== a.cid || !estanTodos(b.m, vs)) continue;     // cada bono, una vez: desde su primer integrante
      const reciben = vs.filter(x => b.vs.some(v => leSirve(v, x)));
      if (!reciben.length || (foco && !b.m.includes(foco.cid) && !reciben.includes(foco))) continue;
      const integrantes = vs.filter(x => b.m.includes(x.cid));
      score += 1;
      for (const x of integrantes) aplicados.push({ de: x, a: integrantes.filter(y => y !== x) });
      // cada versión de sus stats (más de una si las páginas de la wiki no coinciden), a quienes les sirve; su
      // punto va con la primera
      if (!soloPuntaje) b.vs.forEach((v, i) => razones.push({ tipo: 'bono', b, i, x: v, integrantes, a: reciben.filter(x => leSirve(v, x)), pts: i ? 0 : 1 }));
    }
  }
  const covered = ROLES_EQUIPO.filter(r => vs.some(v => v.r.includes(r)));
  if (covered.length >= 2) { score += 1; if (!soloPuntaje) razones.push({ tipo: 'roles', roles: covered, pts: 1 }); }
  if (vs.every((v, i) => vs.findIndex(w => w.c === v.c) === i)) { score += 1; if (!soloPuntaje) razones.push({ tipo: 'clases', pts: 1 }); }
  // a cubre la debilidad de b si a le gana a la clase que le gana a b (un Universal también,
  // con su ventaja menor: suma lo mismo y la razón lo dice).
  for (const a of vs) for (const b of vs) {
    const amenaza = LE_GANA_A[b.c], fuerza = amenaza && VENTAJA[a.c][amenaza];
    if (a !== b && fuerza && (!foco || a === foco || b === foco)) {
      score += 1;
      if (!soloPuntaje) razones.push({ tipo: 'ventaja', a, b, amenaza, fuerza, pts: 1 });
    }
  }
  return { score, razones, aplicados, lider, art };
}
/** Nombre de un bono de equipo en las razones: «Bono de equipo «X» (A + B)», con la versión si la
 *  wiki no coincide (sin version, el bono entero: el detalle de PvP y PvE lo cuenta una vez). */
function nombreBono (r, version = true) {
  const nombre = `${t('sy_bonus')} ${r.b.n ? '«' + r.b.n + '»' : t('sy_bonus_noname')} (${r.integrantes.map(x => x.name).join(' + ')})`;
  return version && r.b.vs.length > 1 ? `${nombre} · ${t('sy_bonus_ver').replace('{i}', r.i + 1).replace('{n}', r.b.vs.length)}` : nombre;
}
/** El «*» de unos puntos que cuentan el soporte de un artefacto como si lo llevara (como el de las casillas). */
function artPts (art) { return art ? `<span class="pqart" title="${h(t('pt_art'))}">*</span>` : ''; }
/** Una razón de la sinergia que no es un efecto (roles, clases o ventaja de clase), en texto, con los
 *  integrantes nombrados por `nombre`. */
function razonTxt (r, nombre) {
  const ES = LANG === 'es';
  if (r.tipo === 'roles') return (ES ? 'Roles cubiertos (derivados de las skills): ' : 'Roles covered (derived from skills): ') + r.roles.map(dom).join(' + ') + '.';
  if (r.tipo === 'clases') return ES ? 'Clases distintas: no comparten la misma debilidad.' : 'Different classes: they do not share the same weakness.';
  if (r.tipo !== 'ventaja') throw new Error('razón de la sinergia desconocida: ' + r.tipo);
  return (ES ? `${nombre(r.a)} (${dom(r.a.c)}) cubre la debilidad de ${nombre(r.b)} (${dom(r.b.c)}) contra ${dom(r.amenaza)}`
             : `${nombre(r.a)} (${dom(r.a.c)}) covers ${nombre(r.b)}'s (${dom(r.b.c)}) weakness against ${dom(r.amenaza)}`)
    + (r.fuerza === 'menor' ? (ES ? ' (ventaja menor).' : ' (minor advantage).') : '.');
}
/** Las razones de la sinergia en texto, una por línea (la comparativa). A cada integrante, solo los
 *  efectos que le sirven: los que reciben lo mismo van en una línea. */
function razonesTxt (razones) {
  const ES = LANG === 'es', out = [];
  // A cada uno, lo que le sirve; lo que ya tiene de otra fuente (r.no), con «(no se suma: ya lo tiene de X)».
  const lineas = (prefijo, x, bs, no) => {
    const grupos = new Map();
    for (const b of bs.concat(no.map(([b]) => b).filter(b => !bs.includes(b)))) {
      const ya = new Map((no.find(([y]) => y === b) || [b, []])[1]);
      const fx = x.fx.filter(f => sirve(f, b)), txts = fx.map(f => efectoSoporteTxt(x, f)
        + (ya.has(f) ? ` (${t('rep_no_suma').replace('{de}', yaDe(b, ya.get(f), fullLabel, false))})` : '')), k = txts.join('\u0000');
      if (!grupos.has(k)) grupos.set(k, { txts, bs: [] });
      grupos.get(k).bs.push(b);
    }
    for (const g of grupos.values()) out.push(`${prefijo} → ${g.bs.map(fullLabel).join(', ')}: ${g.txts.join(' · ')}`);
  };
  for (const r of razones) {
    if (r.tipo === 'soporte') lineas(`${fullLabel(r.de)} · ${t(CLAVE_SOPORTE[r.k])}${r.k === 'artifact' ? ' (' + t('pq_si_art') + ')' : ''}`, r.x, r.a, r.no || []);
    else if (r.tipo === 'liderazgo') lineas(`${ES ? 'Con' : 'With'} ${fullLabel(r.de)} ${ES ? 'de líder' : 'as leader'}${srcTxt(r.x)}`, r.x, r.a, r.no || []);
    else if (r.tipo === 'bono') lineas(nombreBono(r), r.x, r.a, []);
    else out.push(razonTxt(r, fullLabel));
  }
  return [...new Set(out)];
}
/** ¿Un stat que el catálogo no tiene (MFF_CATALOGO.soporte)? Cuenta para todos y se dice. */
function sinClasificar (s) { return !CATALOGO.soporte[s]; }
/** Las razones de la sinergia en piezas, para comparar dos equipos (comoEntra): un efecto de un soporte,
 *  de un liderazgo o de un bono de equipo que le llega a un integrante, o una razón entera (roles, clases,
 *  ventaja de clase). { r, f, para, clave } (f y para, solo en las de un efecto). */
function piezas (razones) {
  const out = [];
  for (const r of razones) {
    if (r.tipo === 'roles' || r.tipo === 'clases' || r.tipo === 'ventaja') {
      out.push({ r, clave: r.tipo + '|' + (r.tipo === 'roles' ? r.roles.join('+') : r.tipo === 'ventaja' ? r.a.key + '|' + r.b.key : '') });
      continue;
    }
    // Solo lo que se le aplica: lo que ya tenía de otra fuente (r.no) no es una pieza.
    const origen = r.tipo === 'bono' ? 'b|' + r.b.m.join('+') + '|' + r.i : 's|' + r.de.key + '|' + r.k;
    const ya = (b, f) => !!r.no && r.no.some(([y, fs]) => y === b && fs.some(([g]) => g === f));
    for (const b of r.a) r.x.fx.forEach((f, n) => { if (sirve(f, b) && !ya(b, f)) out.push({ r, f, para: b, clave: origen + '|' + n + '|' + b.key }); });
  }
  return out;
}
/** ¿x tiene un vínculo con v en el equipo por un soporte o un bono de equipo? Le da algo (un soporte),
 *  recibe algo de él o forman juntos un bono. El liderazgo vincula según quién lidera (vinculoLider).
 *  Las clases y los roles no cuentan: un equipo armado alrededor de v no lleva compañeros que no
 *  tengan nada que ver con él. */
function vinculo (v, x, aplicados) {
  for (const e of aplicados) if ((e.de === v && e.a.includes(x)) || (e.de === x && e.a.includes(v))) return true;
  return false;
}
/** ¿El liderazgo vincula a x con v? Si el líder del equipo es v y su liderazgo le llega a x, o es x y le
 *  llega a v. El líder es el del contexto: sin contexto, el de la sinergia (liderSinContexto); en PvP y
 *  PvE, el del modo (un solo líder, el del modo, para todo lo de ese modo). */
function vinculoLider (v, x, lider) { return (lider === v && llegaLiderazgo(v, x)) || (lider === x && llegaLiderazgo(x, v)); }
/** ¿Le llega a b algo del liderazgo de a que se le aplica y le sirve? Se cuenta de a pares, con a de líder: lo que no se
 *  acumula se le aplica si gana entre lo propio de b, el liderazgo y los soportes de a (fuenteQueSeAplica). El tercero no
 *  cambiaría eso: ningún soporte trae más valor que un liderazgo del mismo stat (iniciarDatos lo confirma). */
function llegaLiderazgo (a, b) {
  const s = SOPORTES[a.p], vs = [a, b];
  return !!s && LIDERAZGOS.some(k => s[k] && aplicaAlgo(b, a, k, s[k], vs, a));
}

// ---------------------------------------------------------------------------
// TEXTO DE LAS SKILLS
// Un efecto guarda el índice de su patrón y sus números; el texto se arma acá.
// ---------------------------------------------------------------------------
/** Fila de una tabla de data.js. */
function fila (tabla, i) { return (i == null || !TB[tabla]) ? null : TB[tabla][i]; }
// thanosvibs publica algunas descripciones con marcadores de plantilla sin resolver
// ($HEROSUBTYPE1, $HEROCLASS1, $TIME). $TIME y $TICK tienen un campo real detrás y se
// resuelven con él: el número solo, porque los textos ya traen la unidad después («for $TIME sec.»,
// «durante $TIME s.»). La facción, el tipo o la raza no vienen en ningún campo de la skill: el
// build los completa con la tabla a mano, con Leads & Supports o con la wiki (f.g, y de dónde
// salió en f.gs: 'm', 'l' o 'w') y se muestran marcados con su origen. Lo que no se completó
// se marca "sin especificar" en vez de inventarle un valor o dejar el marcador crudo a la vista.
const ORIGEN_MARCADOR = { m: 'tpl_manual', l: 'tpl_ls', w: 'tpl_wiki' };
/** lang: el idioma del texto (el «Texto del juego» muestra los dos); las marcas y sus títulos van en el de la app. */
function marcadores (texto, f, lang) {
  const chip = (clave, titulo) => `<i class="tpl" title="${h(t(titulo))}">${h(t(clave))}</i>`;
  const grupo = () => {
    if (!(f && f.g)) return chip('tpl_unspec', 'tpl_pending');
    const titulo = ORIGEN_MARCADOR[f.gs];
    if (!titulo) throw new Error('origen de marcador desconocido: ' + f.gs);
    return `<span class="tpl-ok" title="${h(t(titulo))}">${h(domIdioma(f.g, lang || LANG))}</span>`;
  };
  return texto
    .replace(/\$TIME/g, () => (f && f.d != null) ? String(f.d) : chip('tpl_unspec', 'tpl_title'))
    .replace(/\$TICK/g, () => (f && f.t != null) ? String(f.t) : chip('tpl_unspec', 'tpl_title'))
    .replace(/\$HERO(?:SUBTYPE|CLASS)\d*/g, grupo);
}
/** Los números de un efecto para su texto, con el nombre en lugar de cada código que el build nombró (f.cn:
 *  [lugar, inglés, español, origen], scripts/codigos.py): «targets with 206 effect» → «with Removes all Debuffs effect». */
function numerosFx (f, lang = LANG) {
  if (!f.cn) return f.v;
  const v = f.v.slice();
  for (const [i, en, es, o] of f.cn) {
    if (o !== 'a' && o !== 'm') throw new Error('origen de código desconocido: ' + o);
    v[i] = lang === 'en' ? en : es;
  }
  return v;
}
/** Reemplaza cada '#' del patrón por el número que le toca, en orden. */
function rellenar (patron, nums) {
  let i = 0;
  return String(patron).replace(/#/g, () => (nums && nums[i] !== undefined ? nums[i++] : '#'));
}
/** {txt, sinTraducir} de una fila, en el idioma activo o en el pedido (el «Texto del juego» muestra los dos). */
function texto (tabla, i, nums, lang = LANG) {
  const f = fila(tabla, i);
  if (!f) return null;
  if (lang === 'en') return { txt: rellenar(f.en, nums), sinTraducir: false };
  if (f.es == null) return { txt: rellenar(f.en, nums), sinTraducir: true };
  return { txt: rellenar(f.es, nums), sinTraducir: false };
}
// Tres objetivos de la fuente traen un "\n" literal (dos caracteres) metiendo la
// condicion de activacion adentro del objetivo. Se muestra como separador, no crudo.
const BARRA_N = /\\n/g;
function txt (tabla, i, nums, lang) { const r = texto(tabla, i, nums, lang); return r ? r.txt.replace(BARRA_N, ' · ') : ''; }
/** Los números de daño de un efecto, si el patrón es una línea de daño. */
function dano (f) {
  const d = fila('desc', f.p);
  if (!d || d.pi === undefined || !f.v) return null;
  return { pct: f.v[d.pi], flat: d.fi !== undefined ? f.v[d.fi] : null, src: d.src, elem: d.elem };
}
function esDano (f) { return dano(f) !== null; }
/** Nombre de la skill: traducción con el original al lado, que es con lo que se busca. */
function nombreSkill (sk) {
  const f = fila('name', sk.n);
  if (!f) return '';
  if (LANG === 'en' || f.es == null) return `<span class="nm">${h(f.en)}</span>`;
  return `<span class="nm">${h(f.es)}<span class="orig">${h(f.en)}</span></span>`;
}
function slotEs (sl) { return LANG === 'es' ? (SLOT_ES[sl] || sl) : sl; }
/** ¿El objetivo de la etapa es alguien distinto de uno mismo? */
function esAjeno (idxObjetivo) {
  const f = fila('tgt', idxObjetivo);
  return !!f && f.en.trim().toLowerCase() !== 'self';
}
/** Si el objetivo es un grupo de aliados (clase, bando, raza o habilidad), la restricción
 *  que lo define: la misma forma que las de líder y soporte, así que vale aplicaA. */
function grupoDe (idxObjetivo) { const f = fila('tgt', idxObjetivo); return f && f.r ? f.r : null; }
/** Etiqueta de un objetivo. Si es un grupo de aliados se toca y muestra quiénes lo cumplen. */
function objetivoTag (i, flecha) {
  const texto = h((flecha ? '→ ' : '') + txt('tgt', i));
  return grupoDe(i)
    ? `<button class="tag objetivo grupo" data-a="verAliados" data-tg="${i}" title="${h(t('al_ver'))}">${texto}</button>`
    : `<span class="tag objetivo">${texto}</span>`;
}
/** Lo mismo dentro de una línea de texto (el objetivo de una etapa). */
function objetivoTexto (i) {
  const texto = h(txt('tgt', i));
  return grupoDe(i) ? `<button class="objlink" data-a="verAliados" data-tg="${i}" title="${h(t('al_ver'))}">${texto}</button>` : texto;
}
/** Si todas las etapas declaran el mismo valor, devuelve ese índice; si no, null. */
function comunEnEtapas (sk, campo) {
  const vals = (sk.st || []).map(st => st[campo]).filter(x => x != null);
  if (!vals.length || vals.length !== (sk.st || []).length) return null;
  return vals.every(v => v === vals[0]) ? vals[0] : null;
}
// Atributos que el juego tiene pero la API de thanosvibs no publica (los verifiqué en
// las 886 respuestas). Los marca el usuario a mano y viven en su capa, así que
// sobreviven a cualquier sincronización.
const ATRIBUTOS = [
  { k:'it',  es:'Ignora objetivo',        en:'Ignore Targeting' },
  { k:'iat', es:'Ignora todo objetivo',   en:'Ignore All Targeting' },
  { k:'gb',  es:'Rotura de guardia',      en:'Guard Break' },
  { k:'sgb', es:'Superrotura de guardia', en:'Super Guard Break' },
];
function atrNombre (k) { const a = ATRIBUTOS.find(x => x.k === k); return a ? a[LANG] : k; }
/** Clave estable de una skill: el retrato y el tipo no cambian al regenerar los datos. */
function claveSkill (portrait, tipo) { return portrait + '::' + tipo; }
function marcasDe (portrait, tipo) { return U.marcas[claveSkill(portrait, tipo)] || {}; }
function marcar (portrait, tipo, k, valor) {
  const clave = claveSkill(portrait, tipo);
  const m = Object.assign({}, U.marcas[clave]);
  if (valor) m[k] = 1; else delete m[k];
  if (Object.keys(m).length) U.marcas[clave] = m; else delete U.marcas[clave];
  commit();
}
/** Atributos marcados en un set de skills, para filtrar y comparar. */
function atributosDe (portrait, skills) {
  const out = new Set();
  skills.forEach(sk => Object.keys(marcasDe(portrait, sk.sl)).forEach(k => out.add(k)));
  return out;
}

/** Índices de objetivo ajeno que toca un set de skills (para filtrar y comparar). */
function objetivosDe (skills) {
  const out = new Set();
  skills.forEach(sk => (sk.st || []).forEach(st => { if (esAjeno(st.tg)) out.add(st.tg); }));
  return out;
}
function slotClase (sl) {
  return sl === 'Leader Skill' ? 'lead'
       : (sl === 'Passive' || sl === 'Tier-2 Passive' || sl === 'Uniform Passive') ? 'pass'
       : sl === 'Active Ult' ? 'ult'
       : sl === 'Striker Skill' ? 'stk' : '';
}

/** El texto de un efecto en renglones (la fuente los separa con <br>), en HTML y con los marcadores
 *  resueltos, en el idioma activo o en el pedido. sinTraducir: falta la traducción y va el inglés. */
function renglonesEfecto (f, lang) {
  const r = texto('desc', f.p, numerosFx(f, lang), lang);
  return { renglones: r.txt.split(/<br\s*\/?>/i).map(x => x.trim()).filter(Boolean).map(x => marcadores(h(x), f, lang)), sinTraducir: r.sinTraducir };
}
/** Lo que la fuente dice de un efecto aparte del texto: cada cuánto, cuánto dura y si lo marca persistente
 *  (persistent) o de equipo (team_buff). Con dura, la duración lo dice («dura 5 s»): fuera del renglón de la
 *  skill, «5 s» solo no se entiende. */
function metaEfecto (f, dura) {
  const meta = [];
  if (f.t != null) meta.push(t('every') + ' ' + f.t + ' s');
  if (f.d != null) meta.push((dura ? t('an_dura') + ' ' : '') + f.d + ' s');
  if (f.m) meta.push(t('permanent_fx'));
  if (f.b) meta.push(t('team_fx'));
  return meta;
}
/** Un efecto que no es daño: etiqueta tipada + texto, uno por línea. Al tocarlo se abre el «Cómo funciona»
 *  de la skill en ese efecto (si, ti, fi: skill, etapa y efecto). */
function efectoLinea (v, f, si, ti, fi, destino) {
  const { renglones, sinTraducir } = renglonesEfecto(f), meta = metaEfecto(f), etiqueta = txt('ab', f.a);
  // Duración, tick y marcas van pegadas al final de la última línea, no en un renglón aparte.
  return `<div class="fxline" data-a="skTip" data-k="${h(v.key)}" data-si="${si}" data-st="${ti}" data-fx="${fi}">
    <span class="fxtag${destino ? ' d-' + destino : ''}" data-ay="fx"${U.prefs.ayuda ? '' : ` title="${h(etiqueta)}"`}>${h(etiqueta)}</span>
    <div class="fxitems ${sinTraducir ? 'sintrad' : ''}"
         ${sinTraducir ? `title="${h(t('untranslated'))}"` : ''}>
      ${renglones.map((x, i) => `<div>${x}${
        i === renglones.length - 1 && meta.length ? ` <span class="dur">${h(meta.join(' · '))}</span>` : ''}</div>`).join('')}
    </div></div>`;
}

/** Una skill (la si de la variante v): tabla de daño por etapa arriba, y el resto de los efectos abajo. La
 *  cabecera abre su «Cómo funciona»; cada renglón, el mismo, en ese efecto. */
function skillCard (sk, v, si) {
  const etapas = sk.st || [];
  const marcas = marcasDe(v.p, sk.sl), abierta = tipAbierto(v, si);
  const filasDano = [];
  etapas.forEach((st, i) => {
    (st.fx || []).forEach((f, fi) => {
      const dn = dano(f);
      if (dn) filasDano.push({ i, st, dn, f, fi });
    });
  });
  // A quien le pega y que lo dispara son datos de cabecera, no una nota al pie: se
  // muestran junto al nombre cuando valen para toda la skill.
  const tgComun = comunEnEtapas(sk, 'tg'), acComun = comunEnEtapas(sk, 'ac');
  const cabecera = [];
  ATRIBUTOS.forEach(a => { if (marcas[a.k]) cabecera.push(`<span class="tag atributo">${h(a[LANG])}</span>`); });
  if (DUDAS.skill[v.p + '|' + sk.sl]) cabecera.push(dudaHtml('skill', v.p + '|' + sk.sl));
  // Una skill que el build corrige con el juego (scripts/contenido/skills_juego.json) lo dice, con su fuente.
  if (sk.j) cabecera.push(`<span class="tag dim skjuego" title="${h(t('sk_juego_t').replace('{f}', nombresFuentes(sk.j)))}">${h(t('sk_juego'))}</span>`);
  // Una skill del contenido propio (fuentes/propio/), con sus fuentes.
  if (sk.pr) cabecera.push(propioTag(sk.pr));
  if (esAjeno(tgComun)) cabecera.push(objetivoTag(tgComun, true));
  if (acComun != null) {
    const st0 = sk.st.find(x => x.ac === acComun) || {};
    cabecera.push(`<span class="tag dim act">${h(t('st_activation'))}: ${h(txt('act', acComun, st0.av))}</span>`);
  }
  const varias = etapas.length > 1;
  // A quién le llega cada efecto (el destino del análisis), para el color de su etiqueta: 'e', 'q', 'r' o 'i'; si un mismo
  // efecto va a más de uno (un texto que da algo a él y le saca algo al rival), 'mix'.
  const destinos = new Map();
  for (const x of entradasSkill(v, si)) if (!x.sc) for (const [, ti, fi] of x.fuentes) {
    const k = ti + '|' + fi;
    destinos.set(k, destinos.has(k) && destinos.get(k) !== x.d ? 'mix' : x.d);
  }

  // Cada etapa, junta (lo que ocurre en cada etapa se lee unido): su activación y su objetivo si difieren de la skill, el
  // daño (% del ataque, el fijo y el elemento) y los demás efectos, en ese orden.
  const danoLinea = (r) => `<div class="stdano" data-a="skTip" data-k="${h(v.key)}" data-si="${si}" data-st="${r.i}" data-fx="${r.fi}">
      <span class="fxlabel dano" data-ay="fx">${h(t('st_dano'))}</span>
      <b class="num">${h(r.dn.pct)}%</b> <span class="muted">${h(srcEs(r.dn.src))}</span>
      ${r.dn.flat != null ? `<span class="num">+${h(r.dn.flat)}</span>` : ''}
      ${r.st.el != null ? `<span class="tag dim">${h(txt('elem', r.st.el))}</span>` : `<span class="muted">${h(elemEs(r.dn.elem))}</span>`}</div>`;
  const otros = etapas.map((st, i) => {
    const danos = filasDano.filter(r => r.i === i).map(danoLinea);
    const fx = (st.fx || []).map((f, fi) => esDano(f) ? '' : efectoLinea(v, f, si, i, fi, destinos.get(i + '|' + fi))).filter(Boolean);
    const meta = [];
    if (st.ac != null && st.ac !== acComun) meta.push(`<span class="stmeta">${h(t('st_activation'))}: ${h(txt('act', st.ac, st.av))}</span>`);
    if (st.tg != null && st.tg !== tgComun) meta.push(`<span class="stmeta">${h(t('st_target'))}: ${objetivoTexto(st.tg)}</span>`);
    if (!danos.length && !fx.length && !meta.length) return '';
    return `<div class="stageblock${varias ? ' varias' : ''}">
      ${varias ? `<span class="stnum" title="${h(t('st_stage'))} ${i + 1}">${i + 1}</span>` : ''}
      <div class="stcuerpo">${meta.length ? `<div class="stagehead">${meta.join('')}</div>` : ''}${danos.join('')}${fx.join('')}</div></div>`;
  }).join('');

  const cargas = [recargaHtml(v, sk)];
  if (sk.ult != null) cargas.push(`<span class="tag dim">${h(t('c_ult'))} ${h(sk.ult)}%</span>`);
  if (sk.stk != null) cargas.push(`<span class="tag dim">${h(t('c_striker'))} ${h(sk.stk)}%</span>`);

  // El tipo y el nombre son el botón del «Cómo funciona» (para el teclado); el resto de la cabecera
  // también lo abre al tocarlo, salvo el objetivo de grupo, que muestra quiénes lo cumplen.
  return `<div class="skill" id="${anclaSkill(sk.sl)}">
    <div class="top" data-a="skTip" data-k="${h(v.key)}" data-si="${si}">
      <button class="sktit" id="skt-${si}" data-a="skTip" data-k="${h(v.key)}" data-si="${si}" data-ay="sk" aria-haspopup="dialog" aria-expanded="${abierta}"${
        abierta ? ' aria-controls="skpop"' : ''}>
        <span class="slotbadge ${slotClase(sk.sl)}">${h(slotEs(sk.sl))}</span>
        ${nombreSkill(sk)}
      </button>
      ${cabecera.join('')}
      ${cargas.join('')}
    </div>
    ${lecturaSkillHtml(v, si)}
    <div class="body">${otros}
      ${ui.marcando ? `<div class="marcador">
        <span class="muted">${h(t('at_mark'))}</span>
        ${ATRIBUTOS.map(a => `<label class="chk"><input type="checkbox" data-a="marca"
            data-p="${h(v.p)}" data-sl="${h(sk.sl)}" data-k="${a.k}"
            ${marcas[a.k] ? 'checked' : ''}> ${h(a[LANG])}</label>`).join('')}
      </div>` : ''}
    </div>
  </div>`;
}
/** La recarga de una skill, la misma en su tarjeta, la comparativa y el «Cómo funciona», en dos niveles: la de
 *  la skill (o que se carga con su barra) y, si Leads & Supports le da a un efecto de esa skill una recarga
 *  distinta (soportesDeSkill), también esa. Sin recarga (la fuente pone 0 s), la skill es constante y no se dice
 *  nada: null, o solo la de sus efectos. El liderazgo secundario de Thanos — Wise
 *  Harvester: «según Leads & Supports, el efecto Quita todos los debuffs se recarga en 20 s». */
function recargaTxt (v, sk) {
  const otras = soportesDeSkill(v, sk).map(([k]) => SOPORTES[v.p][k]).filter(x => x.cd && x.cd !== sk.cd).map(x =>
    t(x.fx.length > 1 ? 'rc_efectos' : 'rc_efecto').replace('{x}', x.fx.map(f => trTxt(f.s)).join(' + ')).replace('{n}', numTxt(x.cd) + ' s'));
  if (sk.cd === 0) return otras.length ? otras.join('; ') : null;
  const propia = sk.cd ? numTxt(sk.cd) + ' s'
    : sk.sl === 'Active Ult' ? t('sk_bar_ult') : sk.sl === 'Striker Skill' ? t('sk_bar_stk') : t('tt_sin_dato');
  if (!otras.length) return propia;
  return [sk.cd ? t('rc_skill').replace('{n}', propia) : propia].concat(otras).join('; ');
}
/** recargaTxt como etiqueta, con su rótulo: «Recarga: 12 s»; '' si la skill es constante. */
function recargaHtml (v, sk) { const r = recargaTxt(v, sk); return r === null ? '' : `<span class="tag dim rec">${h(t('tt_recarga'))}: ${h(r)}</span>`; }
function srcEs (v) {
  if (LANG === 'en') return v;
  return { 'Physical Attack':'ataque físico', 'Energy Attack':'ataque de energía', 'HP':'vida' }[v] || v;
}
function elemEs (v) { return LANG === 'en' ? v : (txt('elem', (TB.elem || []).findIndex(x => x.en === v)) || v); }

/** Columnas de la comparación. */
const MAX_COMPARAR = 4;
/** Elige o deja de elegir una variante para comparar. Con MAX_COMPARAR elegidas no suma otra: lo dice
 *  (ui.avisoPick, en la mesa) en vez de descartar una. */
function togglePick (cid, uid) {
  const key = cid + '::' + (uid || 'base');
  const i = ui.picks.findIndex(x => x.key === key);
  ui.avisoPick = null;
  if (i > -1) { ui.picks.splice(i, 1); return; }
  if (ui.picks.length >= MAX_COMPARAR) {
    ui.avisoPick = t('cmp_lleno').replace('{n}', MAX_COMPARAR).replace('{x}', fullLabel(variant(cid, uid)));
    return;
  }
  ui.picks.push({ cid, uid: uid || null, key });
}
function readFile (file, cb) { const r = new FileReader(); r.onload = () => cb(r.result); r.readAsDataURL(file); }

// ============================================================================
// ROSTER
// ============================================================================
/** La fecha en que llegó al juego cada variante (el personaje o su uniforme), del histórico: la del hecho «personaje» de
 *  su base o «uniforme» de su uniforme (scripts/historico.py), con la fecha de su versión. Se arma la primera vez. Lo
 *  creado a mano (un personaje nuevo o un uniforme agregado en la capa) no está en el histórico: null. Una variante de
 *  los datos sin su llegada es un error de los datos. */
let LANZAMIENTO = null, DE_LOS_DATOS = null;
function lanzamientoDe (v) {
  if (!LANZAMIENTO) {
    const fecha = new Map(HISTORICO.versiones.map(x => [x[0], x[2]]));
    LANZAMIENTO = new Map(HISTORICO.hechos.filter(x => x[1] === 'personaje' || x[1] === 'uniforme').map(x => [x[0], fecha.get(x[2])]));
    DE_LOS_DATOS = new Set(CHARS_SEED.flatMap(c => [c.id + '::base', ...c.uniforms.map(u => c.id + '::' + u.id)]));
  }
  const f = LANZAMIENTO.get(v.key);
  if (f) return f;
  if (DE_LOS_DATOS.has(v.key)) throw new Error('el histórico no trae la llegada de ' + fullLabel(v) + ' (' + v.key + ')');
  return null;
}
const SORTS = {
  // Lo más nuevo primero: el orden por defecto del roster. Lo creado a mano va antes
  // que todo: es lo último que entró a la app.
  lanz:   { k:'s_lanz',   get: v => { const f = lanzamientoDe(v); return f === null ? -Infinity : -Date.parse(f); } },
  name:   { k:'s_name',   get: v => fullLabel(v).toLowerCase() },
  tier:   { k:'s_tier',   get: v => ({T4:0,T3:1,T2:2})[v.t] },
  clase:  { k:'s_class',  get: v => v.c },
  bando:  { k:'s_side',   get: v => v.f },
  rank:   { k:'s_rank',   get: v => rankIndex(v.key) },
  skills: { k:'s_skills', get: v => -v.skills.length }
};
/** Índices de fila (en orden) de una entrada en una lista. */
function indicesFila (list, key) {
  const rows = rowsOf(list);
  return filasDe(list.id, key).map(r => rows.findIndex(x => x.id === r)).filter(i => i > -1).sort((a, b) => a - b);
}
/** Posición en la lista de referencia: la mejor fila en la que esté. */
function rankIndex (key) {
  const list = listById(U.prefs.refList); if (!list) return 999;
  const idx = indicesFila(list, key);
  return idx.length ? idx[0] : 999;
}
/** Las filas de una entrada en una lista: la mejor (su rótulo y su nivel) y los rótulos de todas; null si
 *  no está ubicada. */
function filaEn (list, key) {
  const idx = indicesFila(list, key); if (!idx.length) return null;
  const rows = rowsOf(list);
  return { label: rows[idx[0]].label, nivel: nivelFila(list, idx[0]), todas: idx.map(i => rows[i].label) };
}
/** Sus filas en la lista de referencia (filaEn), o null. */
function rankLabel (key) { const list = listById(U.prefs.refList); return list ? filaEn(list, key) : null; }
/** La placa de la mejor fila, con "+N" si la entrada está en más filas. */
function rankHtml (rank, titulo) { return placaHtml(rank.label, rank.nivel, rank.todas.length > 1 ? ' +' + (rank.todas.length - 1) : '', titulo); }
/** Lo mismo, como texto. */
function rankTexto (rank) { return rank.label + (rank.todas.length > 1 ? ' +' + (rank.todas.length - 1) : ''); }

/** Las categorías del índice que da la pasiva del artefacto exclusivo de v (los stats de su `fx`, que saca el build de
 *  contenido/artefactos_stats.json), entre `cats`, en el orden de CATEGORIAS; [] si no tiene artefacto o no da
 *  ninguna (el filtro del roster incluye personajes por su artefacto). */
function artefactoDa (v, cats) {
  const a = ARTES.find(x => x.p === v.ch.p); if (!a) return [];
  const ks = new Set(a.fx.map(f => CAT_DE[f.s]).filter(k => k && cats.includes(k)));
  return CATEGORIAS.filter(c => ks.has(c.k)).map(c => c.k);
}
/** El filtro del índice (lo que da su liderazgo o su soporte) con su personaje de destino, o
 *  null si no se está usando. para.falta: el personaje elegido ya no está en los datos. */
function filtroIndice () {
  const P = U.prefs, F = P.filters;
  if (!F.lid.length && !F.sop.length && !P.para && !P.restr) return null;
  const para = P.para ? variant(...P.para.split('::')) : null;
  return { F, para, restr: P.restr, falta: !!P.para && !para };
}
function rosterData () {
  const q = ui.search.trim().toLowerCase();
  const P = U.prefs, F = P.filters, G = P.flags, FI = filtroIndice();
  let list = allVariants().filter(v => {
    if (P.kind === 'base' && v.uid) return false;
    if (P.kind === 'uni' && !v.uid) return false;
    if (q && !(v.name.toLowerCase().includes(q) || v.sub.toLowerCase().includes(q))) return false;
    if (F.c.length && !F.c.includes(v.c)) return false;
    if (F.t.length && !F.t.includes(v.t)) return false;
    if (F.f.length && !F.f.includes(v.f)) return false;
    if (F.ins.length && !F.ins.includes(v.ins)) return false;
    if (F.race.length && !F.race.includes(v.race)) return false;
    if (F.origin.length && !F.origin.includes(v.ch.origin)) return false;
    if (F.r.length && !F.r.some(r => v.r.includes(r))) return false;
    if (F.ab.length && !F.ab.some(a => v.ab.includes(a))) return false;
    if (G.t4 && v.t !== 'T4') return false;
    if (G.trans && !v.trans) return false;
    if (G.nuevo && !v.nuevo) return false;
    if (P.objetivo !== '' && !objetivosDe(v.skills).has(Number(P.objetivo))) return false;
    if (P.atributo !== '' && !atributosDe(v.p, v.skills).has(P.atributo)) return false;
    if (FI && !indiceDe(v, FI.F, FI.para, FI.restr)) return false;
    if (F.art.length && !artefactoDa(v, F.art).length) return false;
    return true;
  });
  const s = SORTS[U.prefs.sort];
  if (!s) throw new Error('orden del roster desconocido: ' + U.prefs.sort);
  list.sort((a, b) => {
    const x = s.get(a), y = s.get(b);
    if (x < y) return -1 * U.prefs.dir;
    if (x > y) return 1 * U.prefs.dir;
    return fullLabel(a).localeCompare(fullLabel(b));
  });
  const primero = pickPrimero(list);
  return primero ? primero.concat(list.filter(v => v.cid !== ui.pickDe)) : list;
}
/** Al comparar desde una ficha («+ Comparar esta versión»), las versiones de ese personaje van primero en la lista, en
 *  el orden elegido (para no tener que buscarlo). Si no tiene otras versiones en la lista, la lista queda como está: null. */
function pickPrimero (list) {
  if (!ui.pickMode || !ui.pickDe) return null;
  const suyas = list.filter(v => v.cid === ui.pickDe);
  return suyas.length > 1 ? suyas : null;
}

/** Las restricciones que tienen los liderazgos y soportes de los datos, por tipo:
 *  [[tipo, [valores]]] en un orden fijo. */
function restriccionesSoporte () {
  const por = {};
  for (const s of Object.values(SOPORTES)) for (const [k] of TIPOS_SOPORTE) {
    const x = s[k]; if (x && x.r) (por[x.r[0]] = por[x.r[0]] || new Set()).add(x.r[1]);
  }
  const orden = ['Type', 'Side', 'Allies', 'Ability', 'Character'];
  for (const cat in por) if (!orden.includes(cat)) throw new Error('restricción de soporte desconocida: ' + cat);
  return orden.filter(cat => por[cat]).map(cat => [cat, [...por[cat]].sort()]);
}
/** Filtros del índice: qué da su liderazgo, qué da su soporte, para quién (el personaje que
 *  se elige desde su ficha) y si es un liderazgo o soporte solo para una clase, un bando, una
 *  raza, una etiqueta o un personaje. */
function filtrosIndice () {
  const P = U.prefs, F = P.filters, FI = filtroIndice();
  const chips = (cat) => CATEGORIAS.map(c => `<button class="chip ${F[cat].includes(c.k) ? 'on' : ''}" data-a="filter"
    data-cat="${cat}" data-v="${c.k}">${h(t('ct_' + c.k))}</button>`).join('');
  return `<div class="filtergroup ancho"><div class="lbl">${h(t('f_lid'))}</div><div class="row">${chips('lid')}</div></div>
    <div class="filtergroup ancho"><div class="lbl">${h(t('f_sop'))}</div><div class="row">${chips('sop')}</div></div>
    <div class="filtergroup ancho"><div class="lbl">${h(t('f_art'))}</div><div class="row">${chips('art')}</div></div>
    <div class="filtergroup"><div class="lbl">${h(t('f_para'))}</div>
      ${P.para ? `<button class="tag dim eqfuera" data-a="paraQuitar" title="${h(t('f_para_rm'))}">${
        h(FI.falta ? t('f_para_gone') : fullLabel(FI.para))} ✕</button>`
               : `<div class="muted">${h(t('f_para_how'))}</div>`}</div>
    <div class="filtergroup"><div class="lbl">${h(t('f_restr'))}</div>
      <select data-a="restr" style="width:100%">
        <option value="">${h(t('f_any_target'))}</option>
        ${restriccionesSoporte().map(([cat, vals]) => `<optgroup label="${h(t('sp_r_' + cat))}">${vals.map(val =>
          `<option value="${h(cat + '|' + val)}" ${cat + '|' + val === P.restr ? 'selected' : ''}>${h(cat === 'Character' ? val : dom(val))}</option>`).join('')}</optgroup>`).join('')}
      </select></div>`;
}
/** En el roster, con el filtro del índice: lo que encontró en el liderazgo y el soporte. */
function indiceLinea (v) {
  const FI = filtroIndice(), art = U.prefs.filters.art;
  const parte = (k, cats, extra) => cats.length ? `<div><span class="muted">${h(t(k))}:</span> ${cats.map(c => h(t('ct_' + c))).join(' · ')}${extra || ''}</div>` : '';
  let ind = '';
  if (FI) {
    const x = indiceDe(v, FI.F, FI.para, FI.restr);
    if (x) {
      const s = SOPORTES[v.p], api = LIDERAZGOS.some(k => s[k] && esDeApi(s[k]) && slotPasa(s[k], FI.F.lid, FI.para, FI.restr));
      ind = parte('cd_lid', x.lid, api ? srcHtml({ src: 'api' }) : '') + parte('cd_sop', x.sop);
    }
  }
  const a = art.length ? parte('cd_art', artefactoDa(v, art)) : '';
  return ind || a ? `<div class="indlinea">${ind}${a}</div>` : '';
}
/** Cuántos filtros del roster están puestos (los mismos para el roster y la lista de la izquierda). */
function filtrosActivos () {
  const P = U.prefs;
  return Object.values(P.filters).reduce((n, a) => n + a.length, 0) + Object.values(P.flags).filter(Boolean).length
       + (P.objetivo !== '' ? 1 : 0) + (P.atributo !== '' ? 1 : 0) + (P.para ? 1 : 0) + (P.restr ? 1 : 0);
}
/** El panel de filtros: el mismo en Personajes y en las listas (una sola regla, rosterData). En Personajes la clase está arriba,
 *  a la vista (toolbar), y no se repite. */
function filtrosHtml (conClase) {
  const P = U.prefs, F = P.filters, G = P.flags;
  // El valor que viaja en data-v es siempre el del snapshot (español): el idioma solo
  // cambia lo que se ve, nunca la clave con la que se filtra ni la del ícono.
  const group = (clave, cat, values, ancho) => `<div class="filtergroup ${ancho ? 'ancho' : ''}"><div class="lbl">${h(t(clave))}</div><div class="row">${
    values.map(v => `<button class="chip ${F[cat].includes(v) ? 'on' : ''}" data-a="filter" data-cat="${cat}" data-v="${h(v)}">${icon(v)}${h(dom(v))}</button>`).join('')
  }</div></div>`;
  return `
      ${conClase ? group('f_class','c',SEED.CLASSES) : ''}
      ${group('f_role','r',SEED.ROLES)}
      ${group('f_tier','t',SEED.TIERS)}
      ${group('f_side','f',SEED.FACTIONS)}
      ${group('f_instinct','ins',SEED.INSTINCTS)}
      ${group('f_race','race',SEED.RACES)}
      ${group('f_origin','origin',[...new Set(CHARS.map(c => c.origin).filter(Boolean))].sort())}
      ${group('f_ability','ab',SEED.SKILL_TAGS, true)}
      ${filtrosIndice()}
      <div class="filtergroup"><div class="lbl">${h(t('f_shortcuts'))}</div><div class="row">
        <button class="chip ${G.t4 ? 'on' : ''}" data-a="flag" data-v="t4">${h(t('f_only_t4'))}</button>
        <button class="chip ${G.trans ? 'on' : ''}" data-a="flag" data-v="trans">${h(t('f_transcended'))}</button>
        <button class="chip ${G.nuevo ? 'on' : ''}" data-a="flag" data-v="nuevo">${h(t('f_new'))}</button>
      </div></div>
      <div class="filtergroup"><div class="lbl">${h(t('f_attrs'))}</div>
        <select data-a="atributo" style="width:100%">
          <option value="">${h(t('f_any_target'))}</option>
          ${ATRIBUTOS.map(a => `<option value="${a.k}" ${a.k === P.atributo ? 'selected' : ''}>${h(a[LANG])}</option>`).join('')}
        </select>
      </div>
      <div class="filtergroup"><div class="lbl">${h(t('f_targets'))}</div>
        <select data-a="objetivo" style="width:100%">
          <option value="">${h(t('f_any_target'))}</option>
          ${(TB.tgt || []).map((f, i) => ({ f, i })).filter(x => x.f.en.trim().toLowerCase() !== 'self')
            .sort((a, b) => (LANG === 'es' ? (a.f.es || a.f.en) : a.f.en).localeCompare(LANG === 'es' ? (b.f.es || b.f.en) : b.f.en))
            .map(x => `<option value="${x.i}" ${String(x.i) === String(P.objetivo) ? 'selected' : ''}>${h(txt('tgt', x.i))}</option>`).join('')}
        </select>
      </div>
      <div class="filtergroup"><div class="lbl">${h(t('f_reflist'))}</div>
        <select data-a="refList" style="width:100%">
          <option value="">${h(t('none_f'))}</option>
          ${listasAgrupadas().map(gr => ({ k: gr.k, ls: gr.ls.filter(l => tipoLista(l) === 'personajes') })).filter(gr => gr.ls.length)
            .map(gr => `<optgroup label="${h(t(gr.k))}">${gr.ls.map(l =>
            `<option value="${l.id}" ${l.id === U.prefs.refList ? 'selected' : ''}>${h(listName(l))}</option>`).join('')}</optgroup>`).join('')}
        </select>
      </div>
`;
}
/** La cabecera de Personajes, en un renglón: cuántos hay, las cuatro clases, los filtros, el orden y comparar. La búsqueda es la
 *  de la barra. Lo que se toca de vez en cuando (bases o uniformes, tarjetas o tabla) va con los filtros. */
function toolbar (total, shown) {
  const P = U.prefs, active = filtrosActivos();
  const seg = (accion, actual, ops) => `<div class="seg">${ops.map(([k, c]) =>
    `<button class="${actual === k ? 'on' : ''}" aria-pressed="${actual === k}" data-a="${accion}" data-v="${k}">${h(t(c))}</button>`).join('')}</div>`;
  return `<div class="toolbar">
    <div class="line">
      <h1>${h(t('nav_roster'))} <small class="count"><b>${shown}</b> ${h(t('of'))} ${total}</small></h1>
      <div class="clases" role="group" aria-label="${h(t('f_class'))}">${SEED.CLASSES.map(c => `<button class="${P.filters.c.includes(c) ? 'on' : ''}" aria-pressed="${P.filters.c.includes(c)}"
        data-a="filter" data-cat="c" data-v="${h(c)}" aria-label="${h(dom(c))}">${iconoClase(c)}<span>${h(dom(c))}</span></button>`).join('')}</div>
      <button class="btn ${P.filtersOpen ? 'primary' : ''}" data-a="toggleFilters" aria-expanded="${P.filtersOpen}">${h(t('filters'))}${active ? ' (' + active + ')' : ''}</button>
      ${active || ui.search ? `<button class="btn" data-a="clearFilters">${h(t('clear'))}</button>` : ''}
      <div class="orden"><select data-a="sort" aria-label="${h(t('sort'))}">${Object.entries(SORTS).map(([k, o]) => `<option value="${k}" ${k === P.sort ? 'selected' : ''}>${h(t(o.k))}</option>`).join('')}</select><button
        class="btn icon" data-a="dir" title="${h(t('invert'))}" aria-label="${h(t('invert'))}">${P.dir === 1 ? '↑' : '↓'}</button></div>
      <button class="btn ${ui.pickMode ? 'primary' : ''}" data-a="pickMode">${ui.pickMode ? `${h(t('comparing'))} (${ui.picks.length}/${MAX_COMPARAR})` : h(t('compare'))}</button>
    </div>
    ${P.filtersOpen ? `<div class="filterpanel">
      <div class="filtergroup"><div class="lbl">${h(t('f_versiones'))}</div>${seg('kind', P.kind, [['todo', 'all'], ['base', 'bases'], ['uni', 'uniforms']])}</div>
      <div class="filtergroup"><div class="lbl">${h(t('f_vista'))}</div>${seg('view', P.view, [['grid', 'cards'], ['dense', 'compact'], ['table', 'table']])}</div>
      ${filtrosHtml(false)}    </div>` : ''}
  </div>`;
}

/** Una tarjeta del roster: el nombre primero, su uniforme abajo, su clase (el color y el ícono) y su puesto en la lista de
 *  referencia. El Tier solo si no es T4: es lo que lo aparta de los demás. */
function cardHtml (v) {
  const picked = ui.picks.some(p => p.key === v.key), rank = rankLabel(v.key);
  return `<div class="ccard ${v.uid ? 'uni' : ''} ${picked ? 'sel' : ''}"${clase(v)} data-a="open" data-cid="${v.cid}" data-uid="${v.uid || ''}">
    ${ui.pickMode ? `<div class="pick ${picked ? 'on' : ''}" data-a="pick" data-cid="${v.cid}" data-uid="${v.uid || ''}">✓</div>` : ''}
    <div class="shot">${shot(v.id)}</div>
    <div class="ccmarcas">${iconoClase(v.c)}${v.t !== 'T4' ? `<span class="cctier">${h(v.t)}</span>` : ''}${v.nuevo ? `<span class="cctier">${h(t('new_tag'))}</span>` : ''}</div>
    ${!ui.pickMode && rank ? rankHtml(rank, listName(listById(U.prefs.refList)) + ': ' + rank.todas.join(' · ')) : ''}
    <div class="ccpie"><div class="nm">${h(v.name)}</div>
      <div class="of" title="${h(v.uid ? v.sub : t('base_word'))}">${h(v.uid ? v.sub : t('base_word'))}</div>${indiceLinea(v)}</div>
  </div>`;
}

function tableHtml (rows) {
  const cols = ['c_character','f_class','f_tier','f_side','c_instinct','c_roles','c_striker','c_worldboss','c_skills','c_list'];
  return `<div class="tablewrap"><table class="dt"><thead><tr>${cols.map(k => `<th>${h(t(k))}</th>`).join('')}</tr></thead><tbody>
    ${rows.map(v => {
      const rank = rankLabel(v.key), u = imgUrl('portrait-' + v.id);
      return `<tr data-a="open" data-cid="${v.cid}" data-uid="${v.uid || ''}">
        <td><div class="cellname"${clase(v)}>${u ? `<img class="thumb" src="${u}" alt="" loading="lazy">` : '<span class="thumb"></span>'}
          <div><b>${h(v.name)}</b><div class="muted">${h(v.uid ? v.sub : t('base'))}</div>${indiceLinea(v)}</div></div></td>
        <td><span class="conclase">${iconoClase(v.c)}${h(dom(v.c))}</span></td>
        <td style="white-space:nowrap">${h(v.t)}${transTag(v.trans)}</td>
        <td class="muted">${h(dom(v.f))}</td>
        <td class="muted">${h(v.ins === 'Desconocido' ? '—' : dom(v.ins))}</td>
        <td>${h(v.r.map(dom).join(', '))}</td>
        <td class="mono">${v.striker != null ? h(v.striker) : '—'}</td>
        <td class="muted">${h(dom(v.wba) || '—')}</td>
        <td class="mono">${v.skills.length}</td>
        <td>${rank ? rankHtml(rank, rank.todas.join(' · ')) : '<span class="muted">—</span>'}</td>
      </tr>`;
    }).join('')}
  </tbody></table></div>`;
}

function renderRoster () {
  const rows = rosterData();
  const total = allVariants().length;
  const PAGE = U.prefs.view === 'table' ? 60 : 36;
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  ui.page = Math.min(Math.max(0, ui.page), pages - 1);
  const slice = rows.slice(ui.page * PAGE, (ui.page + 1) * PAGE);
  const primero = pickPrimero(rows);
  const aviso = primero ? `<div class="pickprimero">${h(t('pick_primero').replace('{x}', primero[0].name))}</div>` : '';
  const body = rows.length === 0
    ? `<div class="empty"><div class="big">∅</div><div>${h(t('no_match'))}</div>
       <button class="btn sm" style="margin-top:12px" data-a="clearFilters">${h(t('clear_filters'))}</button></div>`
    : U.prefs.view === 'table' ? tableHtml(slice)
    : `<div class="grid ${U.prefs.view === 'dense' ? 'dense' : ''}">${slice.map(cardHtml).join('')}</div>`;
  return toolbar(total, rows.length) + aviso + body + pager(pages, ui.page, 'page');
}
/** Paginador: extremos, vecinos de la actual y "…" entre medio, así llega a todas las páginas sin una fila de
 *  veintitantos botones. `accion` es el data-a que atiende el clic. */
function pager (pages, cur, accion) {
  if (pages <= 1) return '';
  const nums = [];
  for (let i = 0; i < pages; i++) {
    if (i < 2 || i > pages - 3 || Math.abs(i - cur) <= 1) nums.push(i);
    else if (nums[nums.length - 1] !== '…') nums.push('…');
  }
  return `<div class="row" style="justify-content:center;margin-top:22px">
    <button class="btn sm" data-a="${accion}" data-p="${Math.max(0, cur - 1)}" ${cur === 0 ? 'disabled' : ''}>←</button>
    ${nums.map(n => n === '…' ? '<span class="muted">…</span>' : `<button class="btn sm ${n === cur ? 'primary' : ''}" data-a="${accion}" data-p="${n}">${n + 1}</button>`).join('')}
    <button class="btn sm" data-a="${accion}" data-p="${Math.min(pages - 1, cur + 1)}" ${cur === pages - 1 ? 'disabled' : ''}>→</button>
  </div>`;
}

// ============================================================================
// FICHA
// ============================================================================
const STAT_ES = { recovery_rate:'Recuperación', fire_resist:'Res. fuego', cold_resist:'Res. frío',
                  lightning_resist:'Res. rayo', poison_resist:'Res. veneno', mind_resist:'Res. mental' };
function statLabel (k) { return LANG === 'es' ? (STAT_ES[k] || k) : dom(k); }
// La ficha abre con la respuesta: quién es, dónde rinde, qué le da al equipo y qué necesita (fichaCabecera), sobre el color
// de su clase; después, los uniformes por su retrato (cambian casi todo lo de abajo) y las pestañas, que quedan fijas arriba.
// Cada pestaña responde una pregunta: qué es y para qué sirve, qué hace (las skills
// tal como las publica la fuente, y su análisis según el modelo), cómo se arma, cuánto
// avanzaste con él, y el resto.
// Las pestañas de la ficha: las cinco del juego y, aparte, «Mi cuenta» (lo tuyo con el personaje).
const FICHA_TABS = ['resumen', 'skills', 'armado', 'equipos', 'fuentes', 'cuenta'];
function renderDetail () {
  const ch = CHAR_BY_ID[ui.charId];
  if (!ch) { ui.view = 'roster'; return renderRoster(); }
  const v = variant(ch.id, ui.uniformId);
  const cuerpo = { resumen: fichaResumen, skills: fichaSkills, armado: fichaArmado, equipos: fichaEquipos, fuentes: fichaFuentes, cuenta: fichaCuenta }[ui.fichaTab];
  if (!cuerpo) throw new Error('pestaña de la ficha desconocida: ' + ui.fichaTab);
  return `${fichaCabecera(ch, v)}
  <div class="fcuerpo" id="fcuerpo">${cuerpo(ch, v)}</div>`;
}
/** Una regla o una explicación, a un «?» junto al título, en vez de un párrafo arriba de lo que explica (#24). */
function ayudaHtml (texto) {
  return `<details class="ayuda"><summary title="${h(t('ay_label'))}" aria-label="${h(t('ay_label'))}">?</summary><div class="ayudatx">${h(texto)}</div></details>`;
}
/** Ubica una caja flotante (position: fixed) junto a un rectángulo de la pantalla: debajo si entra; si no, del lado con
 *  más lugar, con el alto de ese lado como máximo; y adentro de la ventana a lo ancho. Lo usan el tooltip de la ayuda y
 *  el «?» (abierto siempre hacia abajo, cerca del borde de abajo quedaría fuera de la pantalla). */
function ubicarFlotante (caja, r) {
  Object.assign(caja.style, { position: 'fixed', top: '', bottom: 'auto', left: '', right: 'auto', maxHeight: '' });
  const W = document.documentElement.clientWidth, H = innerHeight, m = 8;
  const debajo = H - r.bottom - m - 6, encima = r.top - m - 6;
  const abajo = caja.offsetHeight <= debajo || debajo >= encima;
  caja.style.maxHeight = Math.max(120, abajo ? debajo : encima) + 'px';
  caja.style.top = (abajo ? r.bottom + 6 : Math.max(m, r.top - 6 - caja.offsetHeight)) + 'px';
  caja.style.left = Math.max(m, Math.min(r.left, W - caja.offsetWidth - m)) + 'px';
}
/** El «?» abierto, ubicado en la pantalla; en el celular es una hoja de abajo y lo ubica styles.css. */
const AYUDA_CELULAR = '(max-width: 900px)';      // el mismo de styles.css (.ayudatx)
function ubicarAyuda (d) {
  const tx = d.querySelector('.ayudatx');
  if (matchMedia(AYUDA_CELULAR).matches) { tx.removeAttribute('style'); return; }
  ubicarFlotante(tx, d.querySelector('summary').getBoundingClientRect());
}
/** Qué es un efecto del catálogo, en el tooltip: el término del glosario del juego o, si no tiene, su grupo. `extra` va
 *  junto al nombre. */
function queEsEfectoHtml (e, extra) {
  const term = GL_DE[e.id].terminos[0], g = CATALOGO.grupos.find(y => y.id === e.grupo);
  return `<div class="flotit">${nombreAnHtml(e)}${extra ? ' ' + extra : ''}</div><p>${h(bi(term ? term.que : g.que))}</p>`;
}
/** Lo que da un soporte, un liderazgo o un bono (un stat de CATALOGO.soporte), con el tooltip de lo que es. */
function statAyudaHtml (s) {
  return CATALOGO.soporte[s] ? `<span class="aytx" data-ay="stat" data-s="${h(s)}">${trHtml(s)}</span>` : trHtml(s);
}
/** El tooltip de la ayuda: con la ayuda activada, al pasar el mouse por el nombre de una skill (data-ay="sk") dice qué hace
 *  (sus efectos, con a quién le llegan, y lo que la distingue); por la etiqueta de un efecto (fx) o un stat de un soporte
 *  (stat), qué es; y por un enlace al Glosario (gl), lo que dice ahí. El clic de los que son botones abre el detalle; un
 *  stat no es un botón, y en el celular el toque muestra su tooltip. */
function ayudaFlotanteHtml (el) {
  if (el.dataset.ay === 'stat') return CATALOGO.soporte[el.dataset.s].efectos.map(id => queEsEfectoHtml(GL_DE[id].e)).join('');
  if (el.dataset.ay === 'gl') {
    const [, tipo, id] = el.dataset.v.match(/^(gl|ef|gle)-(.*)$/), pie = `<div class="flopie">${h(t('ay_clic_gl'))}</div>`;
    if (tipo === 'ef') return queEsEfectoHtml(GL_DE[id].e) + pie;
    const x = (tipo === 'gl' ? GLOSARIO.terminos : GLOSARIO.errores).find(y => y.id === id);
    return `<div class="flotit"><b>${h(tipo === 'gl' ? nombreGl(x) : bi(x.titulo))}</b></div><p>${h(bi(tipo === 'gl' ? x.que : x.texto))}</p>${pie}`;
  }
  const o = el.closest('[data-a="skTip"], [data-a="irSkill"]'), v = variantDeClave(o.dataset.k), si = +o.dataset.si, sk = v.skills[si];
  const pie = `<div class="flopie">${h(t(o.dataset.a === 'irSkill' ? 'ay_clic_ficha' : 'ay_clic'))}</div>`;
  if (el.dataset.ay === 'sk') {
    const es = entradasSkill(v, si).filter(x => !x.sc);
    return `<div class="flotit"><span class="slotbadge ${slotClase(sk.sl)}">${h(slotEs(sk.sl))}</span>${nombreSkill(sk)}</div>
      <div class="floefs">${es.map(x => `<span class="floef">${nombreAnHtml(CATALOGO.efectos[x.ie])} ${destinoTipHtml(x)}</span>`).join('')}</div>
      ${lecturaSkillHtml(v, si)}${pie}`;
  }
  const ti = +o.dataset.st, fi = +o.dataset.fx;
  return entradasSkill(v, si).filter(x => tocaEfecto(x, ti, fi)).map(x => {
    if (x.sc) return `<p>${h(t('an_sc_t'))}</p>`;
    return queEsEfectoHtml(CATALOGO.efectos[x.ie], destinoTipHtml(x));
  }).join('') + pie;
}
let FLOTA_DE = null;
function mostrarFlotante (el) {
  let caja = document.getElementById('flotay');
  if (!caja) { caja = document.createElement('div'); caja.id = 'flotay'; caja.className = 'flotay'; caja.setAttribute('role', 'tooltip'); }
  (el.closest('dialog') || document.body).appendChild(caja);   // la ventana del «Por qué» tapa todo lo que no está en ella
  caja.innerHTML = ayudaFlotanteHtml(el); caja.hidden = false; FLOTA_DE = el;
  ubicarFlotante(caja, el.getBoundingClientRect());
}
function ocultarFlotante () {
  const caja = document.getElementById('flotay');
  if (caja) caja.hidden = true;
  FLOTA_DE = null;
}
/** La información dudosa sobre algo (#32, MFF_DUDAS): lo que un idioma del juego dice distinto de otro y lo que quiere
 *  decir el coreano, en un «≠» como el «?» de ayudaHtml. '' si no hay. Dentro de un <summary> va dudaTag y, en el
 *  cuerpo, dudaCaja (un «≠» plegable dentro de un summary abriría los dos). */
function dudaHtml (tipo, id) {
  const ds = DUDAS[tipo][id];
  return ds ? `<details class="ayuda duda"><summary title="${h(t('du_label'))}" aria-label="${h(t('du_label'))}">≠</summary><div class="ayudatx">${ds.map(dudaTx).join('')}</div></details>` : '';
}
function dudaTag (tipo, id) { return DUDAS[tipo][id] ? `<span class="tag solid dudatag" title="${h(t('du_label'))}">${h(t('du_tag'))}</span>` : ''; }
function dudaCaja (tipo, id) { const ds = DUDAS[tipo][id]; return ds ? `<div class="dudacaja">${ds.map(dudaTx).join('')}</div>` : ''; }
function dudaTx (d) {
  const dice = ['ko', 'en', 'es'].filter(k => d[k]).map(k => `<div><b>${h(t('du_' + k))}</b> <span lang="${k}">${h(d[k])}</span></div>`).join('');
  return `<div class="dudatx"><p>${h(bi(d.nota))}</p><div class="dudadice">${dice}</div>
    <div class="muted">${h(bi(CATALOGO.certeza[d.certeza]))} ${fuentesHtml(d.fuente)}</div></div>`;
}
/** Abre la ficha de un personaje (con un uniforme) desde el roster o desde las flechas. */
function abrirFicha (cid, uid) {
  if (cid !== ui.charId) ui.kitCon = null;      // «Comparar con» otra versión vale mientras se sigue en el mismo personaje
  ui.view = 'detail'; ui.charId = cid; ui.uniformId = uid || 'base'; ui.movil = 'centro';
  ui.eqPagina = 0; ui.eqCon = ''; ui.eqVerDescartados = false;
  render(); window.scrollTo({ top: 0, behavior: 'instant' });
}
/** Anterior y siguiente en el listado del roster tal como está filtrado y ordenado: la misma
 *  entrada (personaje y uniforme) o, si esa no está, la primera de ese personaje. */
function vecinosEnListado (v) {
  const lista = rosterData();
  let i = lista.findIndex(x => x.key === v.key);
  if (i < 0) i = lista.findIndex(x => x.cid === v.cid);
  return { i, n: lista.length, prev: i > 0 ? lista[i - 1] : null, next: i > -1 && i < lista.length - 1 ? lista[i + 1] : null };
}
function navFicha (v) {
  const nav = vecinosEnListado(v);
  const flecha = (x, txt, k) => x
    ? `<button class="btn icon fnavb" data-a="fichaVecina" data-cid="${x.cid}" data-uid="${x.uid || ''}" title="${h(t(k) + ': ' + fullLabel(x))}" aria-label="${h(t(k) + ': ' + fullLabel(x))}">${txt}</button>`
    : `<button class="btn icon fnavb" disabled title="${h(t(k))}" aria-label="${h(t(k))}">${txt}</button>`;
  return `<div class="fnav">${flecha(nav.prev, '‹', 'nav_prev')}
    <span class="muted" title="${h(t('nav_title'))}">${h(nav.i > -1 ? t('nav_pos').replace('{i}', nav.i + 1).replace('{n}', nav.n) : t('nav_out'))}</span>
    ${flecha(nav.next, '›', 'nav_next')}</div>`;
}
/** Las listas principales, en las que se mira dónde rinde. */
function listasPrincipales () { return LISTS.filter(l => l.group === 'principal'); }
/** El mejor puesto del personaje en una lista: el de esta versión o, si no está, el mejor de las otras; null si no está con
 *  ninguna. { i: la fila, vv: la versión } */
function mejorPuesto (ch, v, l) {
  const mio = indicesFila(l, v.key);
  if (mio.length) return { i: mio[0], vv: v };
  let m = null;
  for (const vv of variantesDe(ch)) for (const i of indicesFila(l, vv.key)) if (!m || i < m.i) m = { i, vv };
  return m;
}
/** Dónde rinde: su puesto en cada lista principal, que es también el enlace a la lista; si es con otro uniforme, cuál. */
function puestosHtml (ch, v) {
  const xs = listasPrincipales().map(l => ({ l, m: mejorPuesto(ch, v, l) })).filter(x => x.m);
  if (!xs.length) return `<p class="muted">${h(t('fi_sin_puestos'))}</p>`;
  return `<div class="puestos">${xs.map(({ l, m }) => `<button class="puesto" data-a="verLista" data-id="${l.id}" title="${h(t('md_see_list'))}">
    <span class="puli">${h(listName(l))}</span>${placaFila(l, m.i)}${m.vv.key !== v.key ? `<small>${h(t('fi_con').replace('{u}', m.vv.uid ? m.vv.sub : t('fi_la_base')))}</small>` : ''}</button>`).join('')}</div>`;
}
/** Los uniformes por su retrato, con su puesto en la lista de referencia. */
function uniformesHtml (ch, v) {
  if (!ch.uniforms.length) return '';
  return `<div class="funis"><div class="funisx" role="group" aria-label="${h(t('d_uniform'))}">${variantesDe(ch).map(x => { const rank = rankLabel(x.key), on = x.key === v.key;
    return `<button class="funi${on ? ' on' : ''}" data-a="uniform" data-uid="${x.uid || 'base'}" aria-pressed="${on}"${clase(x)}><span class="shot">${shot(x.id)}</span>
      <span class="funom">${h(x.uid ? x.sub : t('base'))}</span>${rank ? `<b>${h(rotuloFila(rank.label))}</b>` : ''}${x.t !== ch.t ? ` <small>${h(x.t)}</small>` : ''}</button>`; }).join('')}</div></div>`;
}
function fichaCabecera (ch, v) {
  const ant = lugarAnterior();
  const datos = [`<span class="conclase">${iconoClase(v.c)}${h(dom(v.c))}</span>`, `<span>${h(v.t)}${v.trans ? ', ' + h(t('fi_trans')) : ''}</span>`, `<span>${h(dom(v.f))}</span>`,
    `<span>${h(v.r.map(dom).join(', '))}</span>`, v.nuevo ? `<span class="tag dim">${h(t('new_tag'))}</span>` : '', v.pr ? propioTag(v.pr) : ''].filter(Boolean);
  const largo = Math.max(...ch.name.split(/[\s-]+/).map(x => x.length)) > 9 || ch.name.length > 13;
  return `<header class="fcab"><div class="fcab-x">
      <div class="fcab-id">
        <div class="migas">
          ${ant && ant.view !== 'roster' ? `<button class="btn" data-a="atras" title="${h(t('back_to').replace('{x}', nombreLugar(ant, true)))}">← ${h(nombreLugar(ant))}</button>` : ''}
          <button class="btn" data-a="back">${h(t('back_roster'))}</button>
          <button class="btn" data-a="pickThis" data-cid="${ch.id}" data-uid="${v.uid || ''}" ${ui.picks.some(p => p.key === v.key) ? 'disabled' : ''}>${h(t('compare_this'))}</button>
          ${ch.uniforms.length ? `<button class="btn" data-a="cmpVersiones" data-cid="${ch.id}" data-uid="${v.uid || ''}" title="${h(t('cmp_versiones_t').replace('{n}', MAX_COMPARAR))}">${h(t('cmp_versiones'))}</button>` : ''}
          ${mesaVisible() ? botonPoner(v) : ''}
          ${navFicha(v)}
        </div>
        <div class="fcab-nom"><h1${largo ? ' class="largo"' : ''}>${h(ch.name)}</h1>
          <div class="fcab-uni">${h(v.uid ? v.sub : t('fi_sin_uni'))}</div>
          <div class="fcab-dat">${datos.join('')}</div></div>
        ${puestosHtml(ch, v)}
      </div>
      <div class="resumen3">
        <section class="bloque" data-rec="da"><h2>${h(t('rs_da'))}</h2>${queDaHtml(v)}</section>
        <section class="bloque" data-rec="necesita"><h2>${h(t('rs_necesita'))}</h2>${queNecesitaHtml(ch, v)}</section>
      </div>
      <div class="fcab-face shot">${shot(v.id)}</div>
    </div></header>
    ${uniformesHtml(ch, v)}
    <div class="fpest"><div class="ftabs" role="tablist">${FICHA_TABS.map(k => `<button class="ftab ${ui.fichaTab === k ? 'on' : ''}${k === 'cuenta' ? ' mia' : ''}" role="tab"
      aria-selected="${ui.fichaTab === k}" data-a="fichaTab" data-v="${k}">${h(t('ft_' + k))}</button>`).join('')}</div></div>`;
}
/** Resumen: lo que lo distingue, cuánto pega cada skill, quién es y, plegado, lo demás que dicen las fuentes. Dónde rinde, qué
 *  da y qué necesita están arriba, en la cabecera. */
function fichaResumen (ch, v) {
  const vf = verifDe(ch, v);
  const stats = Object.entries(ch.stats || {}).filter(([, val]) => parseFloat(val) !== 0);
  const box = (k, val) => `<div class="stat"><div class="k">${h(k)}</div><div class="v">${val}</div></div>`;
  return `${distingueHtml(v)}
    <div class="dos">
    ${danoResumenHtml(v)}
    <div class="section fid"><h2>${h(t('rs_quien'))}</h2>
    <div class="statgrid">
      ${box(t('f_side'), h(dom(v.f)))}
      ${v.ins && v.ins !== 'Desconocido' ? box(t('c_instinct'), h(dom(v.ins))) : ''}
      ${box(t('c_roles'), `<span title="${h(t('an_roles_t'))}">${h(v.r.map(dom).join(', '))}</span>`)}
      ${box(t('d_race'), icon(v.race) + h(dom(v.race) || '—'))}
      ${box(t('d_gender'), icon(v.gender) + h(dom(v.gender) || '—'))}
      ${box(t('d_origin'), h(dom(ch.origin) || '—'))}
      ${box(t('c_striker'), v.striker != null ? 'Skill ' + h(v.striker) : '—')}
      ${box(t('c_worldboss'), icon(v.wba) + h(dom(v.wba) || '—'))}
      ${v.cost ? box(t('d_cost'), h(v.cost)) : ''}
      ${stats.map(([k, val]) => box(statLabel(k), h(val))).join('')}
    </div>
    <p>${pegaAn(v)}</p>
    <div class="row">
      <span class="muted">${h(t('d_abilities'))}</span>
      ${(v.ab || []).map(a => `<span class="tag dim">${icon(a)}${h(dom(a))}</span>`).join('') || '<span class="muted">—</span>'}
    </div>
    ${(ch.tuc || []).length ? `<div class="row"><span class="muted">${h(t('d_tuc'))}</span>${ch.tuc.map(x => `<span class="tag dim">${h(x)}</span>`).join('')}</div>` : ''}
    ${leSirveHtml(v)}
    ${vf.dif.length ? `<div class="row"><a href="#verif" class="tag ghost" style="color:var(--aviso)" data-a="irVerif" title="${h(t('vf_title'))}">⚠ ${h(verifCuenta(vf))}</a></div>` : ''}
    </div></div>
    <div class="section plegados"><h2>${h(t('rs_mas_fuentes'))}</h2>
      <details class="usgrupo usodet" id="det-soportes"><summary>${h(t('rs_det_sop'))}</summary>${usoSoportes(v)}</details>
      <details class="usgrupo" id="det-analisis"><summary>${h(t('an_todo'))}</summary>${analisisResumenHtml(v)}</details>
      <details class="usgrupo" id="det-listas"><summary>${h(t('us_listas'))}</summary>${usoListas(ch, v)}</details>
      <details class="usgrupo"><summary>Alliance Battle</summary>${usoABX(ch, v)}</details>
      <details class="usgrupo"><summary>${h(t('us_guide'))}</summary>${usoGuia(ch, v)}</details>
      <details class="usgrupo"><summary>${h(t('ga_title'))}</summary>${usoArmado(ch, v)}</details>
    </div>`;
}
/** Lo que le da al equipo, corto: cada liderazgo o soporte con lo que da y a quién. El detalle (activación, recarga,
 *  condiciones, categorías) va plegado más abajo (usoSoportes). */
function queDaHtml (v) {
  const s = SOPORTES[v.p], tipos = s ? TIPOS_SOPORTE.filter(([k]) => s[k]) : [];
  const otorga = otorgaSinPublicar(v) ? `<p class="usotorga">⚠ ${h(t('us_otorga'))}</p>` : '';
  if (!tipos.length) return `${otorga}<p class="muted">${h(t('us_sup_none'))}</p>`;
  const resto = tipos.length - DA_N;
  return `${otorga}${tipos.slice(0, DA_N).map(([k, clave]) => { const x = s[k];
    return `<div class="rsda">
      <div class="rsfx">${x.fx.slice(0, DA_FX).map(f => `<span>${h(efectoSoporteTxt(x, f))}</span>`).join('')}${x.fx.length > DA_FX ? `<span class="rsmas">${h(t('fi_mas_fx').replace('{n}', x.fx.length - DA_FX))}</span>` : ''}</div>
      <div class="rsquien"><b>${h(t(clave))}</b>${x.sig ? ` <span class="tag ghost" title="${h(t('sp_notable_t'))}">${h(t('sp_notable'))}</span>` : ''}${
        x.est ? ` <span class="tag dim">${h(t('sp_est').replace('{n}', x.est))}</span>` : ''}${srcHtml(x)} ${restrHtml(x)}</div></div>`; }).join('')}
    <button class="enlace" data-a="verDetalle" data-id="det-soportes">${h(resto > 0 ? t(resto === 1 ? 'fi_mas_sop_1' : 'fi_mas_sop').replace('{n}', resto) : t('fi_ver_sop'))}</button>`;
}
/** Cuántos liderazgos y soportes, y cuántos efectos de cada uno, entran en la cabecera; el resto, en su detalle. */
const DA_N = 2, DA_FX = 3;
/** Lo que necesita, corto: C.T.P. (las dos fuentes), artefacto, ISO-8 y obelisco. El detalle, en la pestaña Armado. */
function queNecesitaHtml (ch, v) {
  const r = ctpRecomendado(v, null), a = armadoDe(ch), art = ARTES.find(x => x.p === ch.p);
  const fila = (k, val) => `<div class="rsfila"><span class="muted">${h(k)}</span><div>${val}</div></div>`;
  const ctps = [r.armado ? `${r.armado.cols.filter(([, c]) => c).map(([, c]) => ctpCorto(c)).join(' ')} <span class="muted">${h(t('rs_ctp_armado'))}</span>${otraVar(r.armado.vv, v)}` : '',
                r.ideal ? `${r.ideal.filas.map(ctpFilaIdeal).join(' ')} <span class="muted">${h(t('rs_ctp_ideal'))}</span>${otraVar(r.ideal.vv, v)}` : '']
    .filter(Boolean).map(x => `<div class="row" style="gap:5px">${x}</div>`).join('');
  return `${fila('C.T.P.', ctps || '<span class="muted">—</span>')}
    ${fila(t('ar_art'), art ? `${h(art.name)}${a && a.e.art ? ` <span class="muted">· ${trHtml(a.e.art.t)}</span>` : ''}` : '<span class="muted">—</span>')}
    ${fila('ISO-8', a && (a.e.iso || a.e.iso_x) ? `${(a.e.iso || []).map(trHtml).join(', ')}${a.e.iso_x ? sinInterpretar(a.e.iso_x) : ''}` : '<span class="muted">—</span>')}
    ${fila(t('ga_obelisk'), a && (a.e.ob || a.e.ob_x) ? `${(a.e.ob || []).map(trHtml).join(', ')}${(a.e.ob_x || []).map(sinInterpretar).join('')}` : '<span class="muted">—</span>')}
    <button class="enlace" data-a="fichaTab" data-v="armado">${h(t('rs_ver_armado'))}</button>`;
}
/** Skills del uniforme puesto: cargas, buffs clave, rotaciones y cada skill. */
// ---------------------------------------------------------------------------
// EL KIT DE UN VISTAZO: ver las skills de un golpe y comparar un personaje entre sus uniformes. Arriba de la pestaña Skills, una fila por skill: cuánto pega (y su
// parte del total), cada cuánto, y lo que hace, separado por a quién le llega (él, el equipo, el rival) con el color de
// cada destino. Es el índice del detalle de abajo: el nombre lleva a la skill; cada efecto abre su «Cómo funciona».
// Con otra versión del personaje elegida («Comparar con»), marca lo que cambia: lo nuevo, lo que sube o baja y lo que
// la otra tiene y esta no. La comparativa («Skill por skill») usa las mismas filas, una columna por variante.
// ---------------------------------------------------------------------------
/** El kit de v: por skill, su daño (la suma de sus golpes, % del ataque) y su parte del total, los elementos de ese daño,
 *  su recarga y sus efectos (uno por destino, efecto del catálogo y aliados), con el mayor número, la mayor duración y el
 *  primer efecto de la skill del que sale ([etapa, efecto]). */
function kitDe (v) {
  const dn = danoSkillsAn(v);
  return v.skills.map((sk, si) => {
    const d = dn.xs.find(x => x.si === si), es = entradasSkill(v, si), elems = [];
    (sk.st || []).forEach(st => (st.fx || []).forEach(f => {
      const x = dano(f);
      if (!x) return;
      const n = st.el != null ? txt('elem', st.el) : elemEs(x.elem);
      if (n && !elems.includes(n)) elems.push(n);
    }));
    // Un efecto por destino, efecto del catálogo y aliados: si la skill lo trae en más de una entrada del análisis (con otra
    // condición: daño contra héroes y contra villanos), van juntas, con el mayor número y la mayor duración.
    const efectos = new Map();
    for (const x of es) {
      const e = !x.sc && CATALOGO.efectos[x.ie];
      if (!e || e.id === 'golpe') continue;
      const fs = x.fuentes.map(src => efectoDe(v, src)), clave = x.d + '|' + e.id + '|' + (x.d === 'q' && x.objetivo != null ? x.objetivo : '');
      const y = efectos.get(clave) || { clave, e, d: x.d, objetivo: x.objetivo, val: null, dura: null, ti: x.fuentes[0][1], fi: x.fuentes[0][2] };
      for (const f of fs) {
        const val = valorFx(f, e.id);
        if (val && (!y.val || val.n > y.val.n)) y.val = val;
        if (f.d != null && (y.dura === null || f.d > y.dura)) y.dura = f.d;
      }
      efectos.set(clave, y);
    }
    return { si, sk, sl: sk.sl, dano: d ? d.n : 0, parte: d ? d.parte : 0, elems, cd: sk.cd, efectos: [...efectos.values()], sinClasificar: es.filter(x => x.sc).length };
  });
}
/** Lo que cambia en una skill de un kit (a) respecto de la del mismo slot de otro (ref): por efecto, 'nuevo' (ref no lo
 *  tiene) o 'cambia' (otro número u otra duración; antes: el de ref); los que ref tiene y a no (perdidos), y la diferencia
 *  de daño. Sin ref (el otro kit no tiene ese slot), la skill entera es nueva. */
function difSkill (a, ref) {
  if (!ref) return { nueva: true, marcas: new Map(), perdidos: [], dano: 0 };
  const de = new Map(ref.efectos.map(x => [x.clave, x])), marcas = new Map(), num = (x) => x.val ? x.val.n : null;
  for (const x of a.efectos) {
    const y = de.get(x.clave);
    if (!y) marcas.set(x.clave, { tipo: 'nuevo' });
    else if (num(x) !== num(y) || x.dura !== y.dura) marcas.set(x.clave, { tipo: 'cambia', antes: y });
  }
  const mias = new Set(a.efectos.map(x => x.clave));
  return { nueva: false, marcas, perdidos: ref.efectos.filter(y => !mias.has(y.clave)), dano: a.dano - ref.dano };
}
/** El número y la duración de un efecto del kit: «60% · 15 s». */
function kitValorTxt (x) { return [x.val ? numCmp(x.val) : null, x.dura != null ? numTxt(x.dura) + ' s' : null].filter(Boolean).join(' · '); }
/** Un efecto del kit, con el color de su destino; abre el «Cómo funciona» de su skill en ese efecto. marca: lo que cambia
 *  contra la otra versión ({ tipo: 'nuevo' } o { tipo: 'cambia', antes }); perdido: lo tiene la otra versión y esta no. */
function kitChip (v, k, x, marca) {
  const valor = kitValorTxt(x), grupo = x.d === 'q' && grupoDe(x.objetivo) ? ' → ' + txt('tgt', x.objetivo) : '';
  return `<button class="kfx ${x.d}${marca ? ' ' + marca.tipo : ''}" data-a="skTip" data-k="${h(v.key)}" data-si="${k.si}" data-st="${x.ti}" data-fx="${x.fi}" data-ay="fx">${
    marca ? `<i class="kmarca" aria-hidden="true">${marca.tipo === 'nuevo' ? '+' : '≠'}</i> ` : ''}<b>${h(nombreAnTxt(x.e))}</b>${valor ? ` <span class="kval">${h(valor)}</span>` : ''}${h(grupo)}${
    marca && marca.tipo === 'cambia' ? ` <span class="kantes">${h(t('kit_antes').replace('{x}', kitValorTxt(marca.antes) || '—'))}</span>` : ''}</button>`;
}
function kitPerdido (x) {
  const valor = kitValorTxt(x);
  return `<span class="kfx ${x.d} perdido"><b>${h(nombreAnTxt(x.e))}</b>${valor ? ` <span class="kval">${h(valor)}</span>` : ''}</span>`;
}
/** Cada cuánto está una skill: una pasiva, su activación (o «constante»); la definitiva y la de striker, su barra; las
 *  demás, su recarga. */
function kitCuando (k) {
  const sk = k.sk;
  if (SLOTS_PASIVOS.has(sk.sl)) {
    const ac = comunEnEtapas(sk, 'ac'), st0 = ac != null ? sk.st.find(x => x.ac === ac) : null;
    return [st0 ? txt('act', ac, st0.av) : null, sk.cd ? numTxt(sk.cd) + ' s' : null].filter(Boolean).join(' · ') || t('kit_constante');
  }
  return sk.cd ? numTxt(sk.cd) + ' s' : sk.sl === 'Active Ult' ? t('kit_barra_ult') : sk.sl === 'Striker Skill' ? t('kit_barra_stk') : '—';
}
/** El daño de una skill del kit: la barra (contra la que más pega: max), el número y su parte del total; con dif, cuánto
 *  cambia contra la otra versión (también si esta ya no pega y la otra sí). */
function kitDanoHtml (k, max, dif) {
  const d = dif && !dif.nueva && dif.dano ? `<span class="kdelta ${dif.dano > 0 ? 'sube' : 'baja'}">${dif.dano > 0 ? '▲' : '▼'} ${h(numTxt(Math.abs(dif.dano)))}</span>` : '';
  if (!k.dano) return `<span class="knum"><span class="muted">—</span>${d}</span>`;     // sin daño; si la otra versión lo tenía, cuánto perdió
  return `<span class="kbarra"><i style="width:${Math.max(3, Math.round(100 * k.dano / max))}%"></i></span>
    <span class="knum"><b>${h(numTxt(k.dano))}%</b>${d} <small>${h(t('an_del_total').replace('{n}', k.parte))}${k.elems.length ? ' · ' + k.elems.map(h).join(' · ') : ''}</small></span>`;
}
/** Los efectos de una skill del kit que van a un destino ('e' junta lo suyo y lo de sus invocaciones), con lo que cambia. */
function kitDestinoHtml (v, k, ds, dif) {
  const chips = k.efectos.filter(x => ds.includes(x.d)).map(x => kitChip(v, k, x, dif ? dif.marcas.get(x.clave) : null));
  const perdidos = dif ? dif.perdidos.filter(x => ds.includes(x.d)).map(kitPerdido) : [];
  return chips.concat(perdidos).join('');
}
/** Las otras versiones del personaje (base y uniformes), para comparar el kit contra una. */
function otrasVersiones (v) { return variantesDe(v.ch).filter(x => x.key !== v.key); }
/** El kit de un vistazo, arriba de la pestaña Skills. */
function kitVistazoHtml (v) {
  const kit = kitDe(v), otras = otrasVersiones(v), con = otras.find(x => (x.uid || 'base') === ui.kitCon) || null;
  const ref = con ? new Map(kitDe(con).map(k => [k.sl, k])) : null;
  const max = Math.max(1, ...kit.map(k => k.dano)), total = kit.reduce((a, k) => a + k.dano, 0);
  const totalRef = con ? [...ref.values()].reduce((a, k) => a + k.dano, 0) : null;
  const hayInv = kit.some(k => k.efectos.some(x => x.d === 'i'));
  const fila = (k) => {
    const dif = ref ? difSkill(k, ref.get(k.sl)) : null;
    return `<div class="kitfila${dif && dif.nueva ? ' nueva' : ''}" role="row">
      <div class="kitc nom" role="cell"><button class="kitnom" data-a="kitIr" data-ancla="${anclaSkill(k.sl)}"><span class="slotbadge ${slotClase(k.sl)}">${h(slotEs(k.sl))}</span>
        <span>${h(nombreSkillTxt(k.sk))}</span></button>${dif && dif.nueva ? `<span class="tag solid knueva">${h(t('kit_nueva'))}</span>` : ''}</div>
      <div class="kitc dano" role="cell" data-rot="${h(t('an_k_dano'))}">${kitDanoHtml(k, max, dif)}</div>
      <div class="kitc cuando" role="cell" data-rot="${h(t('kit_cuando'))}">${h(kitCuando(k))}</div>
      <div class="kitc fx" role="cell" data-rot="${h(t('an_e'))}">${kitDestinoHtml(v, k, ['e', 'i'], dif)}</div>
      <div class="kitc fx" role="cell" data-rot="${h(t('an_q'))}">${kitDestinoHtml(v, k, ['q'], dif)}</div>
      <div class="kitc fx" role="cell" data-rot="${h(t('an_r'))}">${kitDestinoHtml(v, k, ['r'], dif)}${
        k.sinClasificar ? `<span class="kfx sc">${h(t('kit_sc').replace('{n}', k.sinClasificar))}</span>` : ''}</div>
    </div>`;
  };
  // Las skills que la otra versión tiene y esta no (un slot de más), al final.
  const soloRef = ref ? [...ref.values()].filter(k => !kit.some(x => x.sl === k.sl)) : [];
  return `<div class="section kit" id="kit">
    <div class="kitcab">
      <h3>${h(t('kit_title'))} ${ayudaHtml(t('kit_note'))}</h3>
      <span class="kittotal">${h(t('kit_total').replace('{n}', numTxt(total)))}${con && total !== totalRef
        ? ` <span class="kdelta ${total > totalRef ? 'sube' : 'baja'}">${total > totalRef ? '▲' : '▼'} ${h(numTxt(Math.abs(total - totalRef)))}</span>` : ''}</span>
      ${otras.length ? `<label class="kitcon">${h(t('kit_con'))} <select data-a="kitCon">
        <option value="">${h(t('kit_con_nada'))}</option>
        ${otras.map(x => `<option value="${x.uid || 'base'}" ${con === x ? 'selected' : ''}>${h(x.uid ? x.sub : t('base'))}</option>`).join('')}</select></label>` : ''}
    </div>
    <div class="kitley"><span class="kdot e"></span>${h(t('an_e'))}${hayInv ? ` <span class="kdot i"></span>${h(t('an_i'))}` : ''} <span class="kdot q"></span>${h(t('an_q'))} <span class="kdot r"></span>${h(t('an_r'))}</div>
    ${con ? `<p class="muted kitdif">${h(t('kit_dif_note').replace(/\{x\}/g, con.uid ? con.sub : t('base')))}</p>` : ''}
    <div class="kittabla" role="table">
      <div class="kitfila cab" role="row"><div role="columnheader">${h(t('kit_skill'))}</div><div role="columnheader">${h(t('an_k_dano'))}</div><div role="columnheader">${h(t('kit_cuando'))}</div>
        <div role="columnheader"><span class="kdot e"></span>${h(t('an_e'))}</div><div role="columnheader"><span class="kdot q"></span>${h(t('an_q'))}</div><div role="columnheader"><span class="kdot r"></span>${h(t('an_r'))}</div></div>
      ${kit.map(fila).join('')}
      ${soloRef.map(k => `<div class="kitfila perdida" role="row"><div class="kitc nom" role="cell"><span class="slotbadge ${slotClase(k.sl)}">${h(slotEs(k.sl))}</span>
        <span>${h(nombreSkillTxt(k.sk))}</span></div><div class="kitc" role="cell" style="grid-column:2 / -1"><span class="muted">${h(t('kit_solo_en').replace('{x}', con.uid ? con.sub : t('base')))}</span></div></div>`).join('')}
    </div>
  </div>`;
}
function fichaSkills (ch, v) {
  if (!v.skills.length) return `<div class="empty"><div class="big">?</div><div>${h(t('d_no_skills'))}</div></div>`;
  const car = cargas(v.skills), kb = BUFFS[v.p] || {}, ks = Object.keys(kb);
  return `${ui.marcando ? `<div class="marcando"><span>${h(t('fc_marcando'))}</span><button class="btn sm primary" data-a="marcarModo">${h(t('at_done'))}</button></div>` : ''}
    <div class="chargebar">
      <span>${h(t('c_ult'))}</span><div class="bar"><i style="width:${Math.min(100, car.ult || 0)}%;background:var(--accent)"></i></div><b>${cargaTxt(car.ult)}</b>
      <span>${h(t('c_striker'))}</span><div class="bar"><i style="width:${Math.min(100, car.stk || 0)}%;background:var(--role-control)"></i></div><b>${cargaTxt(car.stk)}</b>
    </div>
    ${ks.length ? `<div class="keybuffs">
      <div class="kbhead">${h(t('c_keybuffs'))}</div>
      ${ks.map(k => `<div class="kbrow"><span class="kbname">${h(k)}</span>
         <span class="kbsrc">${kb[k].map(x => `<span class="tag dim">${h(slotEs(x))}</span>`).join('')}</span></div>`).join('')}
    </div>` : ''}
    ${kitVistazoHtml(v)}
    ${v.skills.map((sk, si) => skillCard(sk, v, si)).join('')}
    ${skillArtefacto(ch)}
    ${panelRotaciones(ch, v)}`;
}
/** Los nombres de unas fuentes (claves de contenido/guia.json), separados por «; ». */
function nombresFuentes (ks) {
  return ks.map(k => { const f = GUIA.fuentes[k]; if (!f) throw new Error('fuente desconocida: ' + k); return f.nombre; }).join('; ');
}
/** La marca de lo que es contenido propio (fuentes/propio/: un personaje, un uniforme, una skill o un artefacto cargado de
 *  las notas del juego antes que thanosvibs, o distinto de thanosvibs), con sus fuentes. */
function propioTag (fs) {
  return `<span class="tag dim propio" title="${h(t('pr_t').replace('{f}', nombresFuentes(fs)))}">${h(t('pr_tag'))}</span>`;
}
/** La pasiva del artefacto exclusivo del personaje, si tiene, como una skill más (está en
 *  Skills y también en Armado): lo mismo que en Armado, con el selector de estrellas. */
function skillArtefacto (ch) {
  if (!ARTES.some(x => x.p === ch.p)) return '';
  return `<div class="skill" id="sk-artefacto">
    <div class="top"><span class="sktit"><span class="slotbadge pass">${h(t('sk_artefacto'))}</span></span></div>
    <div class="body">${armadoArtefacto(ch)}</div></div>`;
}
// ---------------------------------------------------------------------------
// ANÁLISIS (docs/MODELO.md, etapa 2): lo que hace la variante con sus skills según el catálogo de efectos (MFF_ANALISIS).
// No tiene pestaña propia (#33: hay que rehacerla para que conteste preguntas); lo usan el «Cómo funciona» de cada
// skill y el «Pega con» del Resumen.
// ---------------------------------------------------------------------------
/** El efecto de una fuente [skill, etapa, efecto] y cómo lo clasifica el catálogo. */
function fuenteAn (v, [si, ti, fi]) {
  const sk = v.skills[si], st = sk.st[ti], f = st.fx[fi], m = CATALOGO.skills[fila('ab', f.a).en];
  return { sk, st, f, m: m.por_patron ? m.por_patron[fila('desc', f.p).en] : m };
}
/** La condición del catálogo; las fuentes de una entrada comparten la misma. Contra una
 *  facción, un tipo o una raza que la skill nombra con un marcador, va lo que se completó. */
function condicionAn (v, fuentes) {
  const c = fuenteAn(v, fuentes[0]).m.condicion;
  if (!c) return '';
  if (c.varia) return t('an_varia') + ' ' + bi(c.varia);
  if (c.dura) return t('an_dura') + ' ' + bi(c.dura);
  const contra = bi(CATALOGO.contra[c.contra]);
  if (!c.marcador) return contra;
  return contra + ': ' + [...new Set(fuentes.map(x => fuenteAn(v, x).f.g))].map(g => g ? dom(g) : t('tpl_unspec')).join(', ');
}
/** La certeza de una lectura (CATALOGO.certeza): comprobado, probable o conjetura. */
function certHtml (c) { return `<span class="cert ${c}">${h(t('cert_' + c))}</span>`; }
function lecturaAn (L, modo) {
  return `<div class="anlect"><b>${h(modo)}</b>${h(bi(L))} ${certHtml(L.certeza)}${fuentesHtml(L.fuente)}</div>`;
}
/** La primera letra en minúscula, para seguir una frase («A quien tiene Perforación»). */
function minuscula (x) { return x ? x[0].toLowerCase() + x.slice(1) : x; }
/** A quién le sirve un efecto del catálogo, en HTML: la regla del efecto (la de sus skills) y, si un stat de liderazgo,
 *  soporte o bono de equipo que apunta a él tiene otra (MFF_CATALOGO.soporte: las velocidades, las resistencias...),
 *  la lista de esos stats con la suya, que es la que usa la app en los equipos. Lo muestran el Glosario y el «Cómo
 *  funciona», cada uno con sus renglones: renglon(rótulo, texto), los dos ya en HTML. */
function leSirveEfectoHtml (e, renglon) {
  const regla = (r) => h(minuscula(bi(CATALOGO.sirve[r])));
  const otros = GL_DE[e.id].stats.filter(st => CATALOGO.soporte[st].sirve !== e.sirve);
  if (!otros.length) return renglon(h(t('gl_le_sirve')), regla(e.sirve));
  return renglon(h(t('gl_le_sirve_skills')), regla(e.sirve)) + renglon(h(t('gl_le_sirve_ls')), `<ul class="sirvestat">${
    otros.map(st => `<li>${h(trTxt(st))}: ${regla(CATALOGO.soporte[st].sirve)}</li>`).join('')}</ul>`);
}
/** Si se suma, cuando a alguien le llega de dos fuentes (Efectos iguales), cada stat de liderazgo, soporte o bono de equipo
 *  que apunta al efecto (MFF_CATALOGO.soporte, acumula): una sola respuesta si todos dicen lo mismo y ninguno trae nota; si
 *  no, uno por uno, con su nota (la de los dudosos dice [Conjetura]). Nada si ningún stat apunta a él. Como
 *  leSirveEfectoHtml. */
function acumulaEfectoHtml (e, renglon) {
  const sts = GL_DE[e.id].stats;
  if (!sts.length) return '';
  const dice = (st) => h(t(CATALOGO.soporte[st].acumula ? 'gl_se_suma' : 'gl_una_vez'));
  const nota = (st) => CATALOGO.soporte[st].nota ? ` <span class="muted">— ${h(bi(CATALOGO.soporte[st].nota))}</span>` : '';
  if (sts.every(st => CATALOGO.soporte[st].acumula === CATALOGO.soporte[sts[0]].acumula && !CATALOGO.soporte[st].nota)) {
    return renglon(h(t('gl_acumula')), dice(sts[0]));
  }
  return renglon(h(t('gl_acumula')), `<ul class="sirvestat">${sts.map(st => `<li>${h(trTxt(st))}: ${dice(st)}${nota(st)}</li>`).join('')}</ul>`);
}
/** El tope de los stats de liderazgo, soporte o bono de equipo que apuntan al efecto (topesDe), con la fuente de la guía:
 *  uno solo si todos los stats del efecto tienen el mismo; si no, el de cada uno que tiene. Nada si ninguno tiene. Como
 *  leSirveEfectoHtml. */
function topeEfectoHtml (e, renglon) {
  const todos = GL_DE[e.id].stats, sts = todos.filter(st => topesDe(st).length);
  if (!sts.length) return '';
  const txt = (st) => topesDe(st).map(x => topeTxt(x, topesDe(st).length > 1)).join(', '), fuente = ' ' + fuentesHtml(GUIA.topes.fuente);
  if (sts.length === todos.length && sts.every(st => txt(st) === txt(sts[0]))) return renglon(h(t('gl_tope')), h(txt(sts[0])) + fuente);
  return renglon(h(t('gl_tope')), `<ul class="sirvestat">${sts.map(st => `<li>${h(trTxt(st))}: ${h(txt(st))}</li>`).join('')}</ul>${fuente}`);
}
/** La primera letra en mayúscula, para que una frase arranque un renglón («Contra una facción: …»). */
function mayuscula (x) { return x ? x[0].toUpperCase() + x.slice(1) : x; }
/** El nombre de un efecto del análisis. Un «Give Power» que queda como entrada es uno que no dice qué otorga. */
function nombreAnTxt (e) { return e.id === 'otorga' ? t('an_otorga') : bi(e); }
function nombreAnHtml (e) {
  return `<span class="annom" ${e.id === 'otorga' ? `title="${h(t('an_otorga_t'))}"` : ''}>${h(nombreAnTxt(e))}</span>`;
}
/** Un efecto para él que no le sirve, según la regla «le sirve» del catálogo. */
function noSirveHtml (e) {
  return `<span class="tag solid nosirve" title="${h(t('an_no_sirve_t').replace('{x}', minuscula(bi(CATALOGO.sirve[e.sirve]))))}">${h(t('an_no_sirve'))}</span>`;
}
/** Las lecturas de PvE y de PvP; si dicen lo mismo, en una sola línea. */
function lecturasAn (pve, pvp) {
  if (pve && pvp && JSON.stringify(pve) === JSON.stringify(pvp)) return lecturaAn(pve, t('an_pve_pvp'));
  return (pve ? lecturaAn(pve, 'PvE') : '') + (pvp ? lecturaAn(pvp, 'PvP') : '');
}
/** Con qué pega: de qué ataque sale su daño, de qué tipo y con qué elementos (etapa 1). */
function pegaAn (v) {
  const pf = perfilDe(v);
  if (!pf.esc.length) return `<span class="muted">${h(t('us_atk_none'))}</span>`;
  return `${h(t('an_escala'))} ${ataqueHtml(tipoAtaque(v))} · ${h(t('an_tipos'))} ${pf.tip.map(x => h(t('el_' + x))).join(' + ')} · ${
    h(t('an_elems'))}: ${pf.ele.length ? pf.ele.map(x => h(t('el_' + x))).join(', ') : h(t('an_sin_elem'))}`;
}

// ---------------------------------------------------------------------------
// CÓMO FUNCIONA UNA SKILL
// Al tocar una skill en la pestaña Skills (la cabecera o uno de sus renglones) se abre, anclado a lo
// tocado, lo que la app sabe de ella; en el celular, como hoja inferior. No trae texto propio: sale del
// análisis y del catálogo de efectos (qué es cada efecto, a quién le llega, a quién le sirve y cómo se
// lee, con su certeza), del glosario del juego, de las skills de thanosvibs (activación, recarga,
// objetivo, duración y texto) y de Leads & Supports. Cinco secciones: cómo funciona; cuándo, cuánto y a
// quién; el texto del juego; certeza y fuentes; y lo que el inglés traduce distinto del coreano. Se abre
// y se cierra sin volver a pintar la ficha (no se pliega nada de lo que estaba abierto), no abre otra
// entrada del historial y se cierra con Esc, tocando afuera o con su botón.
// ---------------------------------------------------------------------------
/** El efecto [skill, etapa, efecto] de una variante. */
function efectoDe (v, [si, ti, fi]) { return v.skills[si].st[ti].fx[fi]; }
/** ¿La entrada sale del efecto fi de la etapa ti de su skill? */
function tocaEfecto (x, ti, fi) { return x.fuentes.some(s => s[1] === ti && s[2] === fi); }
/** Lo que hace la skill si de v, en el orden de la skill: las entradas del análisis que salen de ella (un
 *  efecto del catálogo con su destino, sus aliados y su condición), el golpe (el análisis no lo trae: es el
 *  perfil de combate; va contra el rival, como lo da el catálogo) y lo que el catálogo no clasifica, cada
 *  una con sus fuentes en esta skill ([skill, etapa, efecto]). Un «Give Power» seguido de lo que otorga no
 *  es una entrada: lo otorgado, sí. Un efecto que no cae en ninguna es un error. */
function entradasSkill (v, si) {
  const an = analisisDe(v), sk = v.skills[si], out = [];
  an.fx.forEach(([ie, d, objetivo, fuentes], i) => {
    const fs = fuentes.filter(x => x[0] === si);
    if (fs.length) out.push({ ie, d, objetivo, fuentes: fs, ns: (an.ns || []).includes(i) });
  });
  for (const x of an.sc || []) if (x[0] === si) out.push({ sc: true, fuentes: [x] });
  const golpe = [];
  sk.st.forEach((st, ti) => st.fx.forEach((f, fi) => { if (esDano(f)) golpe.push([si, ti, fi]); }));
  if (golpe.length) out.push({ ie: CATALOGO.efectos.findIndex(e => e.id === 'golpe'), d: 'r', objetivo: null, fuentes: golpe, ns: false });
  sk.st.forEach((st, ti) => st.fx.forEach((f, fi) => {
    if (!out.some(x => tocaEfecto(x, ti, fi)) && !fuenteAn(v, [si, ti, fi]).m.efectos.includes('otorga'))
      throw new Error(`efecto de ${v.p} sin entrada en el análisis: ${sk.sl}, etapa ${ti + 1}, efecto ${fi + 1}`);
  }));
  const pos = (x) => Math.min(...x.fuentes.map(([, ti, fi]) => ti * 1000 + fi));
  return out.sort((a, b) => pos(a) - pos(b));
}
/** Los términos del glosario del juego que corresponden a los efectos de las entradas, en el orden del glosario. */
function terminosSkill (es) {
  const ids = new Set(es.filter(x => !x.sc).map(x => CATALOGO.efectos[x.ie].id));
  return GLOSARIO.terminos.filter(y => y.efectos.some(id => ids.has(id)));
}
/** El rótulo de los liderazgos y soportes de una skill según su fuente: Leads & Supports, la skill del juego o las dos. */
function rotuloLs (xs) { return xs.every(esDeApi) ? 'tt_ls_api' : xs.some(esDeApi) ? 'tt_ls_mixto' : 'tt_ls'; }
/** Los liderazgos y soportes de Leads & Supports que la ficha atribuye a esta skill (skillDeSoporte). */
function soportesDeSkill (v, sk) {
  const s = SOPORTES[v.p];
  return s ? TIPOS_SOPORTE.filter(([k]) => k !== 'artifact' && s[k] && skillDeSoporte(v, k, s[k]) === sk) : [];
}
/** A quién le llega una entrada (el destino del análisis) y, si es al equipo, a qué aliados. */
function destinoTipHtml (x) {
  return `<span class="tag tipd ${x.d}">${h(t('an_' + x.d))}</span>${x.d === 'q' ? ` <span class="tag objetivo">→ ${h(txt('tgt', x.objetivo))}</span>` : ''}`;
}
/** Cómo funciona: una entrada por efecto, plegada, con su destino. Abiertas: las del efecto tocado o, si
 *  son una o dos, todas. */
function tipComoHtml (v, es, foco) {
  if (!es.length) return `<p class="muted">${h(t('tt_vacia'))}</p>`;
  const abiertas = foco.length ? foco : es.length <= 2 ? es : [];
  return es.map(x => `<details class="tipef${foco.includes(x) ? ' foco' : ''}"${abiertas.includes(x) ? ' open' : ''}>
    <summary>${x.sc ? `<span class="annom">${h(t('an_sc'))}:</span> ${h(fila('ab', efectoDe(v, x.fuentes[0]).a).en)}`
      : `${nombreAnHtml(CATALOGO.efectos[x.ie])} ${destinoTipHtml(x)}${x.ns ? noSirveHtml(CATALOGO.efectos[x.ie]) : ''}`}</summary>
    ${x.sc ? `<p class="muted">${h(t('an_sc_t'))}</p>` : efectoTipHtml(v, x)}</details>`).join('');
}
/** Las lecturas de un efecto, con su certeza: [{ modo, L, grupo }], una sola si PvE y PvP dicen lo mismo. En el
 *  modo en que no trae lectura propia vale la de su grupo (grupo: su nombre; si no, null). */
function lecturasEfecto (e) {
  const g = CATALOGO.grupos.find(y => y.id === e.grupo);
  const [pve, pvp] = ['pve', 'pvp'].map(m => ({ L: e[m] || g[m], grupo: e[m] ? null : bi(g) }));
  return JSON.stringify(pve) === JSON.stringify(pvp) ? [{ modo: t('an_pve_pvp'), ...pve }] : [{ modo: 'PvE', ...pve }, { modo: 'PvP', ...pvp }];
}
function delGrupo (x) { return x.grupo ? ' ' + t('tt_del_grupo').replace('{x}', x.grupo) : ''; }
/** Una entrada de «Cómo funciona», abierta: qué es (su grupo y, si lo tiene, el término del glosario del
 *  juego), contra qué, a quién le sirve, las notas del catálogo (del efecto y de la etiqueta de la skill) y
 *  sus lecturas de PvE y de PvP, con su certeza. */
function efectoTipHtml (v, x) {
  const e = CATALOGO.efectos[x.ie], g = CATALOGO.grupos.find(y => y.id === e.grupo), cond = condicionAn(v, x.fuentes);
  const notas = [...new Set([e.nota, ...x.fuentes.map(s => CATALOGO.skills[fila('ab', efectoDe(v, s).a).en].nota)].filter(Boolean))];
  return `<ul class="tiplista">
      <li><b>${h(t('tt_grupo'))} ${h(bi(g))}:</b> ${h(bi(g.que))}</li>
      ${GL_DE[e.id].terminos.map(y => `<li><b>${h(nombreGl(y))}</b> <span class="muted">(${h(otrosNombresGl(y).join(', '))})</span>: ${h(bi(y.que))}</li>`).join('')}
      ${cond ? `<li>${h(mayuscula(cond))}</li>` : ''}
      ${leSirveEfectoHtml(e, (r, x) => `<li><b>${r}</b> ${x}</li>`)}
      ${acumulaEfectoHtml(e, (r, x) => `<li><b>${r}</b> ${x}</li>`)}
      ${topeEfectoHtml(e, (r, x) => `<li><b>${r}</b> ${x}</li>`)}
      ${notas.map(n => `<li class="muted">${h(bi(n))}</li>`).join('')}
    </ul>
    ${lecturasEfecto(e).map(l => lecturaAn(l.L, l.modo + delGrupo(l))).join('')}`;
}
/** Cuándo, cuánto y a quién: la activación, la recarga y la carga de la skill; por etapa, su activación y su
 *  objetivo si cambian, y cada efecto con su texto (los números), lo que la fuente dice aparte (duración,
 *  intervalo, persistente, de equipo) y a quién le llega según el análisis. Al final, plegado, lo que dice
 *  Leads & Supports de la misma skill. */
function tipCuandoHtml (v, sk, es, ti, fi) {
  const acComun = comunEnEtapas(sk, 'ac'), tgComun = comunEnEtapas(sk, 'tg'), sinAc = sk.st.every(st => st.ac == null);
  const activacion = acComun != null ? txt('act', acComun, sk.st.find(st => st.ac === acComun).av)
    : sinAc ? t(/^Active/.test(sk.sl) ? 'tt_al_usar' : 'tt_sin_cond') : null;
  const carga = [sk.ult != null ? t('c_ult') + ' ' + numTxt(sk.ult) + '%' : '', sk.stk != null ? t('c_striker') + ' ' + numTxt(sk.stk) + '%' : '']
    .filter(Boolean).join(', ');
  const dato = (k, val) => `<li><b>${h(t(k))}:</b> ${h(val)}</li>`;
  // El golpe no lleva a quién: siempre es contra el rival, como dice «Cómo funciona».
  const linea = (f, i, j) => {
    const { renglones, sinTraducir } = renglonesEfecto(f);
    const ds = esDano(f) ? [] : [...new Set(es.filter(x => !x.sc && tocaEfecto(x, i, j)).map(x => x.d))];
    return `<li class="tipfx${i === ti && j === fi ? ' foco' : ''}"><span${sinTraducir ? ` class="sintrad" title="${h(t('untranslated'))}"` : ''}>${renglones.join(' ')}</span>${
      metaEfecto(f, true).map(m => ` <span class="dur">${h(m)}</span>`).join('')}${ds.map(d => ` <span class="tag tipd ${d}">${h(t('an_' + d))}</span>`).join('')}</li>`;
  };
  const etapas = sk.st.map((st, i) => {
    const ls = [];
    if (acComun == null && !sinAc) ls.push(dato('st_activation', st.ac != null ? txt('act', st.ac, st.av) : t('tt_etapa_sin_ac')));
    if (tgComun == null && st.tg != null) ls.push(dato('st_target', txt('tgt', st.tg)));
    st.fx.forEach((f, j) => ls.push(linea(f, i, j)));
    if (!st.fx.length) ls.push(`<li class="muted">${h(t('tt_etapa_vacia'))}</li>`);
    const lista = `<ul class="tiplista">${ls.join('')}</ul>`;
    return sk.st.length > 1 ? `<div class="tipetapa"><div class="tipeh">${h(t('st_stage'))} ${i + 1}</div>${lista}</div>` : lista;
  }).join('');
  const ls = soportesDeSkill(v, sk), rec = recargaTxt(v, sk);
  return `<ul class="tiplista">
      ${activacion != null ? dato('st_activation', activacion) : ''}
      ${rec !== null ? dato('tt_recarga', rec) : ''}
      ${carga ? dato('tt_carga', carga) : ''}
      ${tgComun != null ? dato('st_target', txt('tgt', tgComun)) : ''}
    </ul>
    ${sk.st.some(st => st.fx.length) ? etapas : `<p class="muted">${h(t('tt_vacia'))}</p>`}
    ${ls.length ? `<details class="tipls"><summary>${h(t(rotuloLs(ls.map(([k]) => SOPORTES[v.p][k]))))}</summary>
      <div class="sops">${ls.map(([k, clave]) => soporteHtml(k, clave, SOPORTES[v.p][k])).join('')}</div></details>` : ''}`;
}
/** El texto del juego, plegado: tal como lo publica thanosvibs y con la traducción de la app (el nombre y,
 *  por etapa, la activación, el objetivo y cada efecto). El coreano: los datos no lo traen para las skills,
 *  solo para los términos del glosario. */
function tipTextoHtml (sk, terminos) {
  const marca = (sinTraducir, html) => sinTraducir ? `<span class="sintrad" title="${h(t('untranslated'))}">${html}</span>` : html;
  const enIdioma = (lang) => {
    const nom = texto('name', sk.n, null, lang);
    if (!sk.st.some(st => st.fx.length)) return `<p class="tipnom">${marca(nom.sinTraducir, h(nom.txt))}</p><p class="muted">${h(t('tt_vacia'))}</p>`;
    return `<p class="tipnom">${marca(nom.sinTraducir, h(nom.txt))}</p>` + sk.st.map((st, i) => {
      const ls = [];
      if (st.ac != null) { const r = texto('act', st.ac, st.av, lang); ls.push(`<li><b>${h(t('st_activation'))}:</b> ${marca(r.sinTraducir, h(r.txt))}</li>`); }
      if (st.tg != null) { const r = texto('tgt', st.tg, null, lang); ls.push(`<li><b>${h(t('st_target'))}:</b> ${marca(r.sinTraducir, h(r.txt.replace(BARRA_N, ' · ')))}</li>`); }
      for (const f of st.fx) { const r = renglonesEfecto(f, lang); ls.push(`<li>${marca(r.sinTraducir, r.renglones.join(' '))}</li>`); }
      return (sk.st.length > 1 ? `<div class="tipeh">${h(t('st_stage'))} ${i + 1}</div>` : '') + (ls.length ? `<ul class="tiplista">${ls.join('')}</ul>` : '');
    }).join('');
  };
  return `<details class="tiptx"><summary>${h(t('tt_en'))}</summary>${enIdioma('en')}</details>
    <details class="tiptx"><summary>${h(t('tt_es'))}</summary>${enIdioma('es')}</details>
    <p class="muted">${h(t('tt_ko_no'))}</p>
    ${terminos.length ? `<p class="muted">${h(t('tt_ko_terminos'))}</p><ul class="tiplista">${terminos.map(y => `<li>${h(nombreGl(y))}: <span lang="ko">${h(y.ko)}</span>${
      y.falta ? ` <span class="tag dim">${h(t('gl_falta_' + y.falta))}</span>` : ''}</li>`).join('')}</ul>` : `<p class="muted">${h(t('tt_ko_sin'))}</p>`}`;
}
/** Certeza y fuentes: el texto es de thanosvibs; la traducción, de la app; lo que completó un marcador, de su
 *  origen; qué efecto es cada uno y a quién le llega, del catálogo y el análisis (los datos no traen una
 *  certeza para eso); las lecturas, con la certeza del catálogo; y las fuentes del glosario y de Leads &
 *  Supports. */
function tipCertezaHtml (v, sk, es, terminos) {
  const fxs = sk.st.flatMap(st => st.fx);
  const sinTrad = [fila('name', sk.n), ...sk.st.flatMap(st => [fila('act', st.ac), fila('tgt', st.tg)]), ...fxs.map(f => fila('desc', f.p))]
    .filter(r => r && r.es == null).length;
  const marcas = [...new Map(fxs.filter(f => fila('desc', f.p).en.includes('$HERO')).map(f => [f.g + '|' + f.gs, f])).values()];
  // Las lecturas, solo con su certeza (el texto y la fuente de cada una están en «Cómo funciona»); PvE y PvP
  // van juntas si tienen la misma certeza y salen del mismo lado (propia o del grupo).
  const lecturas = [...new Set(es.filter(x => !x.sc).map(x => CATALOGO.efectos[x.ie]))];
  const certezas = (e) => { const ls = lecturasEfecto(e);
    const juntas = ls.length === 2 && ls[0].L.certeza === ls[1].L.certeza && ls[0].grupo === ls[1].grupo ? [{ ...ls[0], modo: t('an_pve_pvp') }] : ls;
    return juntas.map(l => `${h(l.modo)} ${certHtml(l.L.certeza)}${l.grupo ? `<span class="muted">${h(delGrupo(l))}</span>` : ''}`).join(', '); };
  return `<ul class="tiplista">
    <li>${h(t('tt_f_texto'))} ${certHtml('comprobado')} ${fuentesHtml(['tv-pj'])}</li>
    <li>${h(t('tt_f_trad'))}${sinTrad ? ' ' + h(t('tt_f_sintrad').replace('{n}', sinTrad)) : ''}</li>
    ${marcas.map(f => `<li><b>${h(f.g ? dom(f.g) : t('tpl_unspec'))}:</b> ${h(t(f.g ? ORIGEN_MARCADOR[f.gs] : 'tpl_pending'))}${
      f.gs === 'l' ? ' ' + fuentesHtml(['tv-sup']) : ''}</li>`).join('')}
    ${es.length ? `<li>${h(t('tt_f_analisis'))}</li>` : ''}
    ${lecturas.length ? `<li>${h(t('tt_f_lecturas'))} ${fuentesHtml([...new Set(lecturas.flatMap(e => lecturasEfecto(e).flatMap(l => l.L.fuente || [])))])}
      <ul>${lecturas.map(e => `<li>${h(nombreAnTxt(e))}: ${certezas(e)}</li>`).join('')}</ul></li>` : ''}
    ${terminos.length ? `<li>${h(t('tt_f_glosario'))}: ${fuentesHtml([...new Set(terminos.flatMap(y => y.fuente))])}</li>` : ''}
    ${soportesDeSkill(v, sk).length ? (xs => `<li>${h(t(rotuloLs(xs)))}: ${fuentesHtml(fuentesSop(xs))}</li>`)(soportesDeSkill(v, sk).map(([k]) => SOPORTES[v.p][k])) : ''}
  </ul>`;
}
/** Lo que el inglés traduce distinto del coreano en los términos del glosario de sus efectos, y los errores
 *  del inglés que se repiten, plegados. */
function tipCoreanoHtml (terminos) {
  const difieren = terminos.filter(y => y.difiere), dudosos = terminos.filter(y => DUDAS.glosario[y.id]);
  if (!difieren.length && !dudosos.length) return `<p class="muted">${h(t(terminos.length ? 'tt_dif_nada' : 'tt_dif_sin'))}</p>`;
  const errores = GLOSARIO.errores.filter(e => difieren.some(y => y.error === e.id));
  return `<ul class="tiplista">${difieren.map(y => `<li><b>${h(nombreGl(y))}</b> <span class="muted" lang="ko">${h(y.ko)}</span>: ${h(bi(y.difiere))}</li>`).join('')}
    ${dudosos.map(y => `<li><b>${h(nombreGl(y))}</b> ${h(t('du_es'))} ${DUDAS.glosario[y.id].map(d => h(bi(d.nota))).join(' ')}</li>`).join('')}</ul>
    ${errores.length ? `<div class="tipeh">${h(t('gl_errores'))}</div>${errores.map(e =>
      `<details class="tiperr"><summary>${h(bi(e.titulo))}</summary><p>${h(bi(e.texto))}</p></details>`).join('')}` : ''}`;
}
/** ¿El «Cómo funciona» abierto sigue siendo de lo que se ve (la pestaña Skills de la misma variante, o la comparativa
 *  en una vista que tiene el botón de cada skill: la ficha y skill por skill)? */
function tipVigente () {
  if (ui.view === 'detail' && ui.fichaTab === 'skills') return variant(ui.charId, ui.uniformId).key === ui.tip.key;
  if (ui.view === 'compare' && (ui.cmpVista === 'ficha' || ui.cmpVista === 'kit')) return ui.picks.some(x => x.key === ui.tip.key);
  return false;
}
/** La variante de una clave («cid::uid» o «cid::base»). */
function variantDeClave (key) {
  const [cid, uid] = key.split('::'), v = variant(cid, uid);
  if (!v) throw new Error('no hay una variante con la clave ' + key);
  return v;
}
/** El «Cómo funciona» abierto (ui.tip), o nada. Va al final de #app, fuera de main, como las ventanas. */
function tipHtml () {
  if (!ui.tip) return '';
  const v = variantDeClave(ui.tip.key), { si, ti, fi } = ui.tip, sk = v.skills[si];
  if (!sk) throw new Error(`${fullLabel(v)} no tiene la skill ${si}`);
  const es = entradasSkill(v, si), terminos = terminosSkill(es), foco = ti == null ? [] : es.filter(x => tocaEfecto(x, ti, fi));
  const seccion = (k, cuerpo) => `<section class="tipsec" data-sec="${k}"><h4>${h(t('tt_' + k))}</h4>${cuerpo}</section>`;
  return `<div class="skpop-fondo" id="skpop-fondo"></div>
    <div class="skpop" id="skpop" role="dialog" aria-modal="true" aria-labelledby="skpop-t" tabindex="-1">
      <div class="tiphead">
        <div class="tiptit" id="skpop-t"><span class="slotbadge ${slotClase(sk.sl)}">${h(slotEs(sk.sl))}</span>${nombreSkill(sk)}</div>
        <button class="btn icon" data-a="tipCerrar" title="${h(t('tt_cerrar'))}" aria-label="${h(t('tt_cerrar'))}">✕</button>
      </div>
      <div class="muted tipsub">${h(fullLabel(v))}</div>
      ${seccion('como', tipComoHtml(v, es, foco))}
      ${seccion('cuando', tipCuandoHtml(v, sk, es, ti, fi))}
      ${seccion('texto', tipTextoHtml(sk, terminos))}
      ${seccion('certeza', tipCertezaHtml(v, sk, es, terminos))}
      ${seccion('coreano', tipCoreanoHtml(terminos))}
    </div>`;
}
/** El botón de la skill si de la variante key (en la ficha, .sktit; en la comparativa, .cmpsk): queda expandido con
 *  el «Cómo funciona» abierto y el foco vuelve ahí al cerrarlo. Se busca cada vez: un render con la ventana abierta
 *  lo reemplaza (y lo pinta expandido, tipAbierto). */
function disparadorTip ({ key, si }) {
  return document.querySelector(`[aria-haspopup="dialog"][data-a="skTip"][data-k="${CSS.escape(key)}"][data-si="${si}"]`);
}
/** ¿Está abierto el «Cómo funciona» de la skill si de v? Para pintar su botón expandido. */
function tipAbierto (v, si) { return !!ui.tip && ui.tip.key === v.key && ui.tip.si === si; }
/** Abre el «Cómo funciona» de la skill si de la variante key (en el efecto fi de la etapa ti, si se tocó un renglón),
 *  como ventana modal, le pasa el foco y, si se abrió en un efecto, lo lleva a la
 *  vista. */
function abrirTip (key, si, ti, fi) {
  ui.tip = { key, si, ti, fi };
  const b = disparadorTip(ui.tip);
  $('#app').insertAdjacentHTML('beforeend', tipHtml());
  b.setAttribute('aria-expanded', 'true'); b.setAttribute('aria-controls', 'skpop');
  const pop = document.getElementById('skpop'), foco = pop.querySelector('.tipef.foco');
  pop.focus({ preventScroll: true });
  if (foco) pop.scrollTop = foco.offsetTop - pop.querySelector('.tiphead').offsetHeight - 8;
}
/** La cierra; con devolverFoco, el foco vuelve al botón de la skill, sin mover la página. */
function cerrarTip (devolverFoco) {
  const b = disparadorTip(ui.tip);
  ui.tip = null;
  document.getElementById('skpop').remove(); document.getElementById('skpop-fondo').remove();
  b.setAttribute('aria-expanded', 'false'); b.removeAttribute('aria-controls');
  if (devolverFoco) b.focus({ preventScroll: true });
}
/** Tab y Shift+Tab dan la vuelta adentro de una ventana (el «Cómo funciona», la tarjeta del recorrido): el foco no se va
 *  a la página de atrás. */
function atraparFoco (e, pop) {
  const fs = [...pop.querySelectorAll('button, a[href], summary')].filter(x => x.getClientRects().length);
  const a = document.activeElement, primero = fs[0], ultimo = fs[fs.length - 1];
  if (e.shiftKey ? (a === primero || a === pop || !pop.contains(a)) : (a === ultimo || !pop.contains(a))) {
    e.preventDefault(); (e.shiftKey ? ultimo : primero).focus();
  }
}
/** Cómo armarlo: lo que las fuentes le asignan al personaje; las reglas generales de su
 *  tipo de ataque (iguales para todos) van plegadas. Los bloques van en dos columnas que se reparten la altura
 *  (sin el espacio en blanco que deja una grilla de filas parejas). */
function fichaArmado (ch, v) {
  const ta = tipoAtaque(v);
  return `<div class="section"><h3>${h(t('ar_title'))} ${ayudaHtml(t('ar_note'))}</h3>
    <p class="muted" style="margin-bottom:12px"><a href="#armado" data-a="irArmadoModos">${h(t('ar_more'))}</a></p>
    <div class="armado2">
      <div class="bloque"><h4>C.T.P.</h4>${armadoCTP(ch, v)}</div>
      <div class="bloque" id="artefacto"><h4>${h(t('ar_art'))}</h4>${armadoArtefacto(ch)}${artArmado(ch)}</div>
      <div class="bloque"><h4>${h(t('ga_iso_title'))}</h4>${isoArmado(ch, v)}</div>
      <div class="bloque"><h4>${h(t('md_uni_opts'))}</h4>${armadoOpciones(v)}</div>
    </div>
    <details class="reglas"><summary>${h(t('ar_rules'))}</summary>
      <div class="armado2">
        <div class="bloque"><h4>ISO-8</h4>${armadoISO(ta)}</div>
        <div class="bloque"><h4>${h(t('md_urus'))}</h4>${armadoUrus(ta)}</div>
      </div></details></div>`;
}
/** La pestaña «Mi cuenta» de la ficha: lo tuyo con este personaje, aparte de los datos del juego. Tus equipos con él y
 *  cómo entraría en los otros, tu progreso (hoja de ruta y topes), los atributos que marcaste en sus skills y tus
 *  cambios a sus datos. */
function fichaCuenta (ch, v) {
  const marcadas = v.skills.map(sk => ({ sk, ks: Object.keys(marcasDe(v.p, sk.sl)) })).filter(x => x.ks.length);
  const creado = U.charNew.some(c => c.id === ch.id), editado = !!U.ediciones[ch.id];
  return `<p class="muted fcnota">${h(t('fc_note'))}</p>
    ${equiposTuyosHtml(ch, v)}
    <div class="section"><h3>${h(t('ft_progreso'))}</h3>
      <div class="usogrid par">
        <div class="bloque"><h4>${h(t('ru_title'))}</h4>${armadoRuta(ch, v)}</div>
        <div class="bloque"><h4>${h(t('cap_title'))}</h4>${armadoTopes(ch)}</div>
      </div></div>
    <div class="section"><h3>${h(t('fc_marcas'))}</h3>
      ${marcadas.length ? marcadas.map(x => `<div class="row" style="gap:6px;margin-bottom:6px"><span class="slotbadge ${slotClase(x.sk.sl)}">${h(slotEs(x.sk.sl))}</span>
        <b>${nombreSkill(x.sk)}</b>${x.ks.map(k => `<span class="tag atributo">${h(atrNombre(k))}</span>`).join('')}</div>`).join('')
        : `<p class="muted" style="margin-bottom:8px">${h(t('fc_marcas_none'))}</p>`}
      <div class="row"><button class="btn sm" data-a="marcarModo">${h(t('at_edit'))}</button></div></div>
    <div class="section"><h3>${h(t('fc_datos'))}</h3>
      <p class="muted" style="margin-bottom:8px">${h(t(creado ? 'fc_datos_creado' : editado ? 'fc_datos_editado' : 'fc_datos_none'))}</p>
      <div class="row"><button class="btn sm" data-a="edit" data-cid="${ch.id}">${h(t('edit'))}</button></div></div>`;
}
/** Abre el armador con estos integrantes, para guardarlo como equipo de tu cuenta. */
function botonArmar (vs, modo, nombre, etiqueta) {
  return `<button class="btn sm" data-a="teamDesde" data-m="${vs.map(x => x.key).join(',')}"
    data-modo="${modo || ''}" data-nombre="${h(nombre || '')}">${h(etiqueta || t('eq_build'))}</button>`;
}
// «POR QUÉ» DE UNA TARJETA DE EQUIPO (combinaciones de 3 y «Cómo entraría en tus otros equipos»), EN UNA VENTANA,
// con los retratos de cada personaje, para que el desglose se lea prolijo. La tarjeta tiene un botón que la abre; la
// ventana (un <dialog> fuera de #app: pintar la página no la toca) tiene arriba el equipo (los retratos, con el
// líder primero y su marca, los puntos de la tarjeta y quién lidera y por qué) y de dónde salen los puntos, parte
// por parte (en PvP y PvE, el detalle del contexto; si no, la sinergia); después, una pestaña por integrante con lo
// que recibe (un renglón por stat y condición, con el total de lo que se le aplica, el tope de la guía si el stat
// tiene, y de dónde sale cada parte: quién la da, el enlace a la skill o al artefacto y lo que suma) y lo que
// aporta; abajo, lo demás (en PvP y PvE, lo de los puntos para él; en «cómo entraría», lo que se gana y lo que se
// pierde) y los C.T.P. recomendados en el contexto de la tarjeta. Son las cuentas de siempre (recibe, enContexto,
// synergy, ctpRecomendado), las mismas de la tarjeta. Con los nombres cortos (el completo, en el title) y «a todos»
// si algo les llega a todos. Cada efecto, con efectoSoporteHtml.
/** Cómo se nombra a cada integrante: el personaje, sin uniforme, si en el equipo no hay otro con el
 *  mismo nombre; si no, el nombre completo. */
function nombreEn (vs) { return (x) => vs.some(y => y !== x && y.name === x.name) ? fullLabel(x) : x.name; }
function nombreHtml (x, nombre) { return `<span title="${h(fullLabel(x))}">${h(nombre(x))}</span>`; }
/** A quiénes les llega algo: «a todos» si les llega a todos los del equipo; si no, sus nombres. */
function aQuienesHtml (ms, vs, nombre) { return ms.length === vs.length ? h(t('pq_todos')) : ms.map(x => nombreHtml(x, nombre)).join(', '); }
/** Lo que le llega al foco, por origen, en el orden en que se aplica (ver «Efectos iguales que no se suman»): lo
 *  suyo, el líder (su liderazgo y sus soportes) y los demás en el orden del equipo; al final, el artefacto de cada
 *  uno. [{ de, art, skills: [lo de recibe(), con no: los efectos que no se le suman → la fuente que ya se los da] }] */
function origenesDe (foco, vs, lider) {
  const pjs = [], arts = [];
  for (const a of [foco].concat(ordenEquipo(vs, lider).filter(x => x !== foco))) {
    const rs = recibe(foco, a, a === lider).map(r => Object.assign(r, { no: new Map(aplicacion(foco, r.de, r.k, r.x, r.fx, vs, lider).no) }));
    const sin = rs.filter(r => r.k !== 'artifact'), con = rs.filter(r => r.k === 'artifact');
    if (sin.length) pjs.push({ de: a, art: false, skills: sin });
    if (con.length) arts.push({ de: a, art: true, skills: con });
  }
  return pjs.concat(arts);
}
/** La suma de lo que le llega: un renglón por stat y condición (los que llegan siempre primero). De cada uno, lo que
 *  se le aplica sin artefacto y lo que solo con uno: v y i (% del instinto), [sin, con], null si de ese lado no se le
 *  aplica nada con número; sin: si algo de lo que se le aplica le llega sin artefacto; de: de dónde sale cada parte, en el
 *  orden de los orígenes ({ o: el origen, r: lo de recibe(), f: el efecto, ya: la fuente que se le aplica en su lugar, si
 *  esta no se le suma }); rep: si no se le suma ninguna parte. Una habilidad que le llega de dos fuentes va en las dos
 *  partes, pero en el total solo la que se le aplica (Efectos iguales). */
function sumaDe (origenes) {
  const m = new Map();
  for (const o of origenes) for (const r of o.skills) for (const f of r.fx) {
    const cond = condicionTxt(r.x, f), txt = typeof f.v === 'string' ? f.v : null, clave = f.s + '|' + cond + '|' + (txt || '');
    let l = m.get(clave);
    if (!l) m.set(clave, l = { s: f.s, cond, txt, v: [null, null], i: [null, null], sin: false, de: [], rep: true });
    const j = o.art ? 1 : 0, ya = r.no.get(f) || null;
    if (!ya) {
      if (typeof f.v === 'number') l.v[j] = (l.v[j] || 0) + f.v;
      if (f.i != null) l.i[j] = (l.i[j] || 0) + f.i;
      if (!o.art) l.sin = true;
      l.rep = false;
    }
    l.de.push({ o, r, f, ya });
  }
  return [...m.values()].sort((a, b) => !!a.cond - !!b.cond);
}
/** ¿El renglón lleva «*» (algo de lo que se le aplica solo llega con un artefacto)? Con número, si un artefacto le suma;
 *  sin número, si solo se le aplica por artefactos. Si no se le aplica nada, no. */
function conArtefacto (l) { return !l.rep && (l.v[1] != null || l.i[1] != null || (!l.sin && l.v[0] == null && l.i[0] == null)); }
/** El «*» de lo que solo llega si el compañero lleva su artefacto. */
function marcaArt () { return `<span class="pqart" title="${h(t('cb_art'))}">*</span>`; }
// TOPES: algunas estadísticas llegan a un tope (índice crítico, daño crítico, esquiva). El tope de cada stat lo dice la guía (MFF_GUIA.topes, con su fuente), y qué stat de liderazgo, soporte o bono
// de equipo lo tiene, el catálogo (MFF_CATALOGO.soporte, tope: claves de la guía); acá no hay ningún número. Lo muestran
// la tabla de lo que recibe cada integrante (con el aviso si lo que suman los buffs pasa lo que queda hasta el tope: el
// tope menos la base, si el stat arranca en una), el Glosario y «Cómo funciona».
/** Los topes de un stat de liderazgo, soporte o bono: [{ k: la clave de la guía, tope, base (0 si no arranca en una) }],
 *  vacío si no tiene. */
function topesDe (s) {
  const c = CATALOGO.soporte[s];
  if (!c || !c.tope) return [];
  return c.tope.map(k => {
    const it = GUIA.topes.items.find(y => y.stats.includes(k) && y.tope != null);
    if (!it) throw new Error(`el tope ${k} de ${s} no está en la guía (MFF_GUIA.topes)`);
    return { k, tope: it.tope, base: it.base || 0 };
  });
}
/** Un tope, para leerlo: «75%» o «130% (desde 100%)»; con el nombre del stat de la guía si conNombre. */
function topeTxt (x, conNombre) {
  return (conNombre ? statNom(x.k) + ' ' : '') + (x.base ? t('pq_tope_base').replace('{n}', numTxt(x.tope)).replace('{b}', numTxt(x.base)) : numTxt(x.tope) + '%');
}
/** El tope de un renglón de lo que recibe (sumaDe), si su stat tiene: el tope, con la fuente de la guía y, si lo que suman los
 *  buffs que se le aplican pasa lo que queda hasta el tope, el aviso de que lo de más no suma. Un renglón con condición se
 *  cuenta con lo que le llega siempre del mismo stat (siempre: el total de su renglón sin condición). Cuenta el valor
 *  absoluto: la recarga se escribe en negativo. */
function topeFilaHtml (l, siempre) {
  const ts = topesDe(l.s);
  if (!ts.length) return '';
  const total = l.v[0] == null && l.v[1] == null ? null : (l.v[0] || 0) + (l.v[1] || 0);
  const suma = total == null ? null : Math.abs(total + (l.cond ? siempre : 0)), queda = Math.min(...ts.map(x => x.tope - x.base));
  return `<div class="muted pqtope" title="${h(t('pq_tope_t'))}">${h(t('pq_tope').replace('{t}', ts.map(x => topeTxt(x, ts.length > 1)).join(', ')))} ${
    fuentesHtml(GUIA.topes.fuente)}</div>${suma != null && suma > queda ? `<div class="pqpasa">${h(t(l.cond && siempre ? 'pq_tope_pasa_cond' : 'pq_tope_pasa')
      .replace('{x}', numTxt(suma)).replace('{r}', numTxt(queda)))}</div>` : ''}`;
}
/** Lo que recibe el integrante m, en una tabla «Efecto | Total | De dónde»: un renglón por stat y condición (sumaDe), con
 *  la leyenda del «*» si algún renglón la lleva. hid: el id del título que la nombra. */
function recibeTablaHtml (m, suma, nombre, hid) {
  // De cada stat, lo que le llega siempre (su renglón sin condición): con eso se cuenta el tope de un renglón con condición.
  const siempre = new Map(suma.filter(l => !l.cond).map(l => [l.s, (l.v[0] || 0) + (l.v[1] || 0)]));
  return `<div class="pqm-tabla" role="table" aria-labelledby="${hid}">
      <div class="pqm-fila pqm-th" role="row"><span role="columnheader">${h(t('pq_col_efecto'))}</span><span role="columnheader">${
        h(t('pq_col_total'))}</span><span role="columnheader">${h(t('pq_col_de'))}</span></div>
      ${suma.map(l => recibeFilaHtml(m, l, nombre, siempre.get(l.s) || 0)).join('')}
    </div>${suma.some(conArtefacto) ? `<p class="muted pqley">${h(t('cb_art'))}</p>` : ''}`;
}
/** Un renglón de la tabla: el efecto (con su condición, que es la de todas sus partes), el total de lo que se le aplica
 *  (con «*» si algo de él solo llega con un artefacto y, si también llega algo sin artefacto, cuánto) y de dónde sale cada
 *  parte: quién la da (su retrato y su nombre), el enlace a su skill o a su artefacto y lo que suma. La parte que no se le
 *  suma (una habilidad que se le aplica de otra fuente: Efectos iguales) va atenuada, con de dónde la tiene; si no se le
 *  suma ninguna, el renglón entero. Si el stat tiene tope, debajo del efecto (topeFilaHtml; siempre: lo que le llega sin
 *  condición del mismo stat). */
function recibeFilaHtml (m, l, nombre, siempre) {
  const tot = (p) => p[0] == null && p[1] == null ? null : (p[0] || 0) + (p[1] || 0);
  const art = conArtefacto(l), val = l.rep ? '' : valorTxt(l.txt != null ? l.txt : tot(l.v), tot(l.i));
  const sin = art && (l.v[0] != null || l.i[0] != null) ? valorTxt(l.v[0], l.i[0]) : '';
  return `<div class="pqm-fila${l.rep ? ' rep' : ''}" role="row">
      <div class="pqm-ef" role="cell">${statAyudaHtml(l.s)}${sinClasificar(l.s) ? ` <span class="muted">(${h(t('sy_unclassified'))})</span>` : ''}${
        l.cond ? ` <div class="muted pqm-cond">(${h(l.cond)})</div>` : ''}${topeFilaHtml(l, siempre)}</div>
      <div class="pqm-tot" role="cell">${val ? `<b>${h(val)}</b>` : ''}${art ? marcaArt() : ''}${
        sin ? ` <div class="muted">(${h(t('pq_sin_art').replace('{x}', sin))})</div>` : ''}</div>
      <div class="pqm-de" role="cell">${l.de.map(({ o, r, f, ya }) => { const v = valorTxt(f.v, f.i);
        return `<span class="pqm-de1${ya ? ' rep' : ''}"><span class="shot" aria-hidden="true">${shot(r.de.id)}</span><span>${nombreHtml(r.de, nombre)}: ${
          enlaceSkill(r)}${v ? ` <b>${h(v)}</b>` : ''}${o.art ? marcaArt() : ''}${ya ? ' ' + noSumaHtml(m, ya, nombre) : ''}</span></span>`; }).join('')}</div>
    </div>`;
}
// Slot de Leads & Supports -> tipo de la skill que lo da en la ficha.
const SKILL_DE_SLOT = { leader: 'Leader Skill', leader2: 'Leader Skill', passive: 'Passive', passive2: 'Passive',
  t2: 'Tier-2 Passive', t22: 'Tier-2 Passive', uniform: 'Uniform Passive', uniform2: 'Uniform Passive' };
/** La skill de la ficha de v que da su soporte o liderazgo k. Un liderazgo es la Leader Skill. Un soporte, la de su tipo,
 *  salvo que la skill con el nombre que le da Leads & Supports sea otra y dé lo que da el soporte (alguno de sus stats, en
 *  los efectos del catálogo que el análisis le encuentra): la «Pasiva 4★ (secundaria)» de Jeff the Land Shark es su
 *  Activa 5, Jeff's Cuddle Buddy. Un nombre que cae en una skill que no lo da es un error de Leads & Supports y no cuenta
 *  (#25: la Tier-2 de Polaris — Uncanny X-Men se llama ahí «Magnetic Pulse», el nombre de su Activa 1). null si la ficha
 *  no la tiene. */
function skillDeSoporte (v, k, x) {
  const nombre = (sk) => { const f = fila('name', sk.n); return f ? f.en : null; };
  const porNombre = !LIDERAZGOS.includes(k) && x.n ? v.skills.find(sk => nombre(sk) === x.n) : null;
  return (porNombre && daSoporte(v, v.skills.indexOf(porNombre), x) ? porNombre : null)
    || v.skills.find(sk => sk.sl === SKILL_DE_SLOT[k]) || null;
}
/** ¿Da la skill si de v algo del soporte x? Alguno de los efectos del catálogo de sus stats está entre los que el análisis
 *  le encuentra a esa skill. */
function daSoporte (v, si, x) {
  const efs = new Set(x.fx.flatMap(f => CATALOGO.soporte[f.s].efectos));
  return analisisDe(v).fx.some(([ie, , , fuentes]) => efs.has(CATALOGO.efectos[ie].id) && fuentes.some(([s]) => s === si));
}
/** Ancla de una skill en la pestaña Skills de la ficha: hay una por tipo. */
function anclaSkill (sl) { return 'sk-' + slugId(sl); }
/** Enlace a la skill (o al artefacto) que da un soporte o un liderazgo, en la ficha de quien lo da, con
 *  su uniforme: la abre en la pestaña donde se ve, la lleva a la vista y la resalta. */
function enlaceSkill ({ de, k, x }) {
  const rotulo = k === 'propio' ? slotEs(x.sk.sl) : t(CLAVE_SOPORTE[k]), sinSkill = `<span title="${h(t('pq_sin_skill'))}">${h(rotulo)}</span>`;
  let tab, ancla, ayuda = '', txt = rotulo, extra = '', titulo = t('pq_ver').replace('{x}', fullLabel(de));
  if (k === 'artifact') {
    const art = ARTES.find(y => y.p === de.ch.p);
    if (!art) return sinSkill;
    tab = 'armado'; ancla = 'artefacto'; txt = art.name; titulo += ': ' + art.name + ' · ' + art.pasiva;
    extra = x.est ? ` <span class="muted">(${h(t('sp_est').replace('{n}', x.est))})</span>` : '';
  } else {
    const sk = k === 'propio' ? x.sk : skillDeSoporte(de, k, x);
    if (!sk) return sinSkill;
    const f = fila('name', sk.n);
    tab = 'skills'; ancla = anclaSkill(sk.sl); ayuda = ` data-ay="sk" data-k="${h(de.key)}" data-si="${de.skills.indexOf(sk)}"`; titulo += ': ' + slotEs(sk.sl) + (f ? ' · ' + f.en : '');
  }
  return `<button class="objlink" data-a="irSkill" data-cid="${de.cid}" data-uid="${de.uid || ''}" data-tab="${tab}" data-ancla="${ancla}"${ayuda}
    ${ayuda && U.prefs.ayuda ? 'aria-label' : 'title'}="${h(titulo)}">${h(txt)}</button>${extra}${srcHtml(x)}`;
}
/** Lo que da el foco a los demás (sus soportes y, si es el líder de la tarjeta, su liderazgo, según
 *  recibe()), como grupos de agrupar(): uno por slot, con a quiénes les llega cada efecto. */
function daGrupos (foco, vs, lider) {
  const gs = new Map();
  for (const b of vs) if (b !== foco) for (const r of recibe(b, foco, foco === lider)) {
    let g = gs.get(r.k);
    if (!g) gs.set(r.k, g = { r: { tipo: LIDERAZGOS.includes(r.k) ? 'liderazgo' : 'soporte', de: foco, k: r.k, x: r.x }, fx: new Map() });
    const no = new Map(aplicacion(b, foco, r.k, r.x, r.fx, vs, lider).no);
    for (const f of r.fx) {
      if (!g.fx.has(f)) g.fx.set(f, { si: [], no: [] });
      if (no.has(f)) g.fx.get(f).no.push([b, [[f, no.get(f)]]]); else g.fx.get(f).si.push(b);
    }
  }
  const orden = TIPOS_SOPORTE.map(([k]) => k);
  return [...gs.values()].sort((a, b) => orden.indexOf(a.r.k) - orden.indexOf(b.r.k));
}
/** Piezas (piezas()) en grupos: las de un efecto, por origen (un soporte o liderazgo de alguien, o una
 *  versión de un bono de equipo), con a quiénes les llega cada efecto; las demás razones, solas. */
function agrupar (ps) {
  const gs = new Map(), out = [];
  for (const p of ps) {
    if (!p.f) { out.push({ r: p.r }); continue; }
    let g = gs.get(p.r);
    if (!g) { gs.set(p.r, g = { r: p.r, fx: new Map() }); out.push(g); }
    if (!g.fx.has(p.f)) g.fx.set(p.f, { si: [], no: [] });
    g.fx.get(p.f).si.push(p.para);
  }
  return out;
}
/** Un grupo, para una viñeta: de dónde sale y, debajo, cada efecto con a quiénes les llega (en la cabecera, si les
 *  llega a los mismos). conEnlace: la cabecera es el enlace a la skill o al artefacto, sin el nombre de quien lo da (lo
 *  que aporta un integrante, en su pestaña). tras: lo que va después de la cabecera (lo que suma). */
function grupoHtml (g, vs, nombre, conEnlace, tras) {
  const { r } = g;
  if (!g.fx) { const txt = razonTxt(r, nombre), largo = razonTxt(r, fullLabel);
    return (largo !== txt ? `<span title="${h(largo)}">${h(txt)}</span>` : h(txt)) + (tras || ''); }
  const art = r.k === 'artifact' ? ` <span class="muted">(${h(t('pq_si_art'))})</span>` : '';
  const cab = r.tipo === 'bono' ? h(nombreBono(r)) : conEnlace ? enlaceSkill(r) + art
    : `${nombreHtml(r.de, nombre)}: ${h(t(CLAVE_SOPORTE[r.k]))}${art}${srcHtml(r.x)}`;
  // Cada efecto con a quiénes se les aplica (si) y, atenuado, a quiénes les llega y ya lo tienen de otra fuente (no).
  const efs = [...g.fx].sort((a, b) => r.x.fx.indexOf(a[0]) - r.x.fx.indexOf(b[0]));
  const quienes = (e) => e.si.map(x => x.key).join('|') + '/' + e.no.map(([x, [[, p]]]) => x.key + ':' + p.de.key + ':' + p.k).join('|');
  const iguales = efs.every(([, e]) => quienes(e) === quienes(efs[0][1]));
  const a = (e) => ` → ${aQuienesHtml(e.si, vs, nombre)}${yaLoTienenHtml(e.no, nombre)}`;
  return `${cab}${iguales ? a(efs[0][1]) : ''}${tras || ''}<ul>${efs.map(([f, e]) => `<li>${efectoSoporteHtml(r.x, f)}${iguales ? '' : a(e)}</li>`).join('')}</ul>`;
}
/** Grupos (agrupar, daGrupos) como lista. */
function gruposHtml (gs, vs, conEnlace) {
  const nombre = nombreEn(vs);
  return `<ul class="pqm-lista">${gs.map(g => `<li>${grupoHtml(g, vs, nombre, conEnlace)}</li>`).join('')}</ul>`;
}
// STRIKERS EN UN EQUIPO: suman muy poco, así que son un desempate. No suman puntos en ningún lado: a igual puntaje, desempatan (el orden de las combinaciones y el mejor lugar en «cómo
// entraría»), y cada tarjeta dice cuántos.
/** Los strikers de un equipo: [a, b, %, cuándo] por cada integrante b que es striker de otro a (de la pestaña
 *  Striker de la wiki). Con foco, solo los pares en que está él. */
function strikersDe (vs, foco) {
  const out = [];
  for (const a of vs) for (const [x, p, cuando] of STRIKERS[a.cid] || []) {
    const b = vs.find(y => y !== a && y.cid === x);
    if (b && (!foco || a === foco || b === foco)) out.push([a, b, p, cuando]);
  }
  return out;
}
/** Cuántos son (strikersDe), sin armarlos: la consulta de combinaciones lo pregunta cientos de miles de veces. */
function cuantosStrikers (vs, foco) {
  let n = 0;
  for (const a of vs) { const ss = STRIKER_SET[a.cid]; if (ss) for (const b of vs) if (b !== a && ss.has(b.cid) && (!foco || a === foco || b === foco)) n++; }
  return n;
}
/** Un striker del equipo, en texto: «Jeff de Adam Warlock (5% al atacar)». */
function strikerParHtml ([a, b, p, cuando], nombre) {
  return `${h(t('cx_striker_de')).replace('{b}', () => nombreHtml(b, nombre)).replace('{a}', () => nombreHtml(a, nombre))} (${strikerProbHtml(p, cuando)})`;
}
/** El desempate de una tarjeta: «desempate: 2 strikers», o nada si no tiene. */
function desempateHtml (n) { return n ? `<div class="muted desempate">${h(t(n === 1 ? 'cx_desempate_1' : 'cx_desempate').replace('{n}', n))}</div>` : ''; }
/** El rótulo del desempate, como parte de un puntaje: «Desempate: 2 strikers». */
function desempateRotulo (n) { return h(mayuscula(t(n === 1 ? 'cx_desempate_1' : 'cx_desempate').replace('{n}', n))); }
/** Los puntos de una combinación, como en su tarjeta: en PvP y PvE, los del contexto y, debajo, los de siempre (para él y
 *  del equipo), contados con el líder del contexto; si no, los puntos para él y los del equipo. stk: cuántos strikers
 *  desempatan (los del trío en PvP y PvE; si no, los de él). */
function ptsComboHtml (e, ctx, sc, equipo, stk) {
  return e ? `<div class="eqpts"><b>${numTxt(e.score)}</b>${artPts(e.art)} ${h(t('cx_pts_' + ctx))}
      <div class="muted">${h(t('cx_para_el')).replace('{a}', () => sc.score + artPts(sc.art)).replace('{b}', () => equipo.score + artPts(equipo.art))}</div>
      ${desempateHtml(stk)}</div>`
    : `<div class="eqpts"><b>${sc.score}</b>${artPts(sc.art)} ${h(t('eq_pts_for'))}
      <div class="muted">${h(t('eq_pts_team')).replace('{n}', () => equipo.score + artPts(equipo.art))}</div>
      ${desempateHtml(stk)}</div>`;
}
/** Los puntos de «cómo entraría» en un equipo (comoEntra), como en su tarjeta: la sinergia después, lo que gana y la de antes. */
function ptsEntraHtml (o) {
  return `<div class="eqpts"><b>${o.despues.score}</b>${artPts(o.despues.art)} ${h(t('tm_synergy_pts'))} <span class="eqdelta">+${o.delta}</span>
    <div class="muted">${h(t('eq_before')).replace('{n}', () => o.antes.score + artPts(o.antes.art))}</div>${desempateHtml(cuantosStrikers(o.vs, null))}</div>`;
}
/** Las partes de un puntaje, en la ventana del «Por qué»: cada una con su rótulo, lo que suma (si suma) y sus viñetas.
 *  partes: [[rótulo (HTML), puntos o null, [viñetas (HTML)], con el «*» de un artefacto]]. */
function partesHtml (partes) {
  return `<div class="pqm-partes">${partes.map(([k, pts, vi, art]) => `<div class="pqm-parte">
      <div class="pqm-parteh"><b>${k}</b>${pts != null ? ` <span class="pqm-pts">+${h(numTxt(pts))}${artPts(art)}</span>` : ''}</div>
      ${vi.length ? `<ul class="pqm-lista">${vi.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div>`).join('')}</div>`;
}
/** De dónde salen los puntos de la sinergia (sc: synergy(), con sus razones; sin contexto y en «cómo entraría»): el
 *  liderazgo del líder, los soportes, los bonos de equipo y las lecturas propias (roles, clases y ventaja de clase), cada
 *  una con lo que suma (pts de cada razón) y sus viñetas, y los strikers (st: strikersDe), como desempate. Si las partes
 *  no dan el puntaje, es un error. */
function partesSinergia (sc, vs, st) {
  const nombre = nombreEn(vs), quien = (x) => nombreHtml(x, nombre), a = (ms) => aQuienesHtml(ms, vs, nombre);
  const de = (...tipos) => sc.razones.filter(r => tipos.includes(r.tipo)), suma = (rs) => rs.reduce((n, r) => n + r.pts, 0);
  const lid = de('liderazgo'), sop = de('soporte'), bonos = de('bono'), otras = de('roles', 'clases', 'ventaja'), partes = [];
  // Cada liderazgo y soporte con a quiénes se les aplica y, atenuado, a quiénes les llega algo que ya tienen (con 0 si es lo único).
  const pts = (r) => r.pts ? ptsHtml(r.pts) : `<span class="muted pqrep">· ${h(t('rep_nada'))}</span>`;
  if (lid.length) partes.push([h(t('cx_lider')).replace('{x}', () => quien(lid[0].de)), suma(lid),
    lid.map(r => `${enlaceSkill(r)} → ${a(r.a)}${yaLoTienenHtml(r.no, nombre)} ${pts(r)}`)]);
  if (sop.length) partes.push([h(t('pq_p_sop')), suma(sop), sop.map(r => `${quien(r.de)}: ${enlaceSkill(r)}${r.k === 'artifact' ? artPts(true) : ''} → ${
    a(r.a)}${yaLoTienenHtml(r.no, nombre)} ${pts(r)}`), sop.some(r => r.k === 'artifact' && r.pts)]);
  if (bonos.length) partes.push([h(t('pq_p_bonos')), suma(bonos), agrupar(piezas(bonos)).map(g => grupoHtml(g, vs, nombre, false, g.r.pts ? ' ' + ptsHtml(g.r.pts) : ''))]);
  if (otras.length) partes.push([h(t('pq_p_otras')), suma(otras), otras.map(r => grupoHtml({ r }, vs, nombre, false, ' ' + ptsHtml(r.pts)))]);
  const total = partes.reduce((n, p) => n + p[1], 0);
  if (total !== sc.score) throw new Error(`las partes de la sinergia suman ${total} y su puntaje es ${sc.score}`);
  if (st.length) partes.push([desempateRotulo(st.length), null, st.map(x => strikerParHtml(x, nombre))]);
  return partesHtml(partes);
}
/** Los integrantes como candidatos a liderar, con la cuenta de liderDe: { m, tiene (algún liderazgo), puede (en PvP, si
 *  con su liderazgo todos tienen anti-mermas), pts (lo que suma su liderazgo; null si no puede), puesto (el que desempata:
 *  en las tier lists del contexto o, sin contexto, en la General) }. */
function candidatosLider (vs, ctx) {
  if (!ctx) return vs.map(m => ({ m, tiene: !!SOPORTES[m.p] && LIDERAZGOS.some(k => SOPORTES[m.p][k]), puede: true,
                                  pts: ptsLiderSinContexto(m, vs), puesto: puestoSinContexto(m) }));
  const C = CONTEXTO[ctx], sl = vs.map(slotsDe), cub = cubiertos(vs, sl);
  return vs.map((m, i) => { const puede = puedeLiderar(vs, i, C, sl, cub);
    return { m, tiene: sl[i].lid.length > 0, puede, pts: puede ? ptsLiderazgo(vs, i, C, sl) : null, puesto: rolEn(m, ctx).puesto }; });
}
/** Quién lidera y por qué: lo que suma su liderazgo (en el contexto o en la sinergia), lo de los demás y, si empata, qué
 *  desempata (el puesto en las tier lists del contexto o en la General, y después un orden fijo). */
function porQueLideraHtml (vs, lider, ctx) {
  if (!lider) return `<p class="pqm-porque">${h(t('pq_sin_lider'))}</p>`;
  const nombre = nombreEn(vs), quien = (x) => nombreHtml(x, nombre), cs = candidatosLider(vs, ctx);
  const yo = cs.find(c => c.m === lider), otros = cs.filter(c => c !== yo), c = ctx ? t('ctp_ctx_' + ctx) : '';
  const lidera = (!yo.tiene ? h(t('pq_lidera_sin')) : h(t(ctx ? 'pq_lidera_ctx' : 'pq_lidera_sc')).replace('{p}', () => h(numTxt(yo.pts))))
    .replace('{x}', () => `<b>${quien(lider)}</b>`).replace('{c}', () => h(c));
  const cand = (x) => h(t(!x.tiene ? 'pq_cand_sin' : !x.puede ? 'pq_cand_anti' : 'pq_cand')).replace('{x}', () => quien(x.m))
    .replace('{p}', () => h(numTxt(x.pts)));
  const listas = h(ctx ? nombresListas(ctx === 'pvp' ? LISTAS_PVP : LISTAS_PVE) : listName(listById(LISTA_SIN_CONTEXTO)));
  const empatan = otros.filter(x => x.puede && x.pts === yo.pts), igual = empatan.filter(x => x.puesto === yo.puesto);
  const peor = empatan.filter(x => x.puesto !== yo.puesto), nombres = (xs) => xs.map(x => quien(x.m)).join(', ');
  return `<p class="pqm-porque">${lidera} ${h(t('pq_demas')).replace('{l}', () => otros.map(cand).join('; '))}${
    peor.length ? ' ' + h(t('pq_empate_puesto')).replace('{y}', () => nombres(peor)).replace('{l}', () => listas) : ''}${
    igual.length ? ' ' + h(t('pq_empate_orden')).replace('{y}', () => nombres(igual)).replace('{l}', () => listas) : ''}</p>`;
}
/** Qué tarjeta tiene abierta la ventana, en su id (el data-pq de su botón): 'c|contexto|claves' (una combinación de 3: el
 *  personaje de la ficha y los dos compañeros; el contexto, el del orden en que se abrió, o vacío) o 't|equipo|clave' (cómo
 *  entraría la variante en uno de tus equipos). Lo que muestra sale de nuevo de los datos, con las cuentas de la tarjeta:
 *  { v (el de la ficha), vs, lider, ctx, e (el puntaje de contexto), sc (la sinergia de la tarjeta), equipo, demas, o
 *  (comoEntra), ctp (el contexto de los C.T.P.), st (los strikers que desempatan) }. Una tarjeta cuyo equipo o cuyos
 *  personajes no están es un error: su botón solo se pinta con ellos. */
function pqDatos (id) {
  const [tipo, a, b] = id.split('|');
  if (tipo === 'c') {
    const ctx = a || null, vs = b.split(',').map(k => variant(...k.split('::')));
    if (vs.some(x => !x)) throw new Error('«Por qué» de una combinación con un personaje que no está: ' + id);
    const v = vs[0], e = ctx ? enContexto(vs, ctx, true) : null, lider = e ? e.lider : liderDe(vs, null);
    const sc = synergy(vs, { foco: v, lider });
    return { v, vs, lider, ctx, e, sc, equipo: synergy(vs, { soloPuntaje: true, lider }), ctp: ctx, st: strikersDe(vs, e ? null : v),
             demas: piezas(sc.razones).filter(p => !p.f || p.r.tipo === 'bono'), o: null };
  }
  if (tipo !== 't') throw new Error('tarjeta del «Por qué» desconocida: ' + id);
  const tt = U.teams.find(x => x.id === a), v = variant(...b.split('::'));
  if (!tt || !v) throw new Error('«Por qué» de «cómo entraría» con un equipo o un personaje que no está: ' + id);
  const o = comoEntra(v, tt);
  if (o.sinVinculo) throw new Error('«Por qué» de «cómo entraría» en un equipo con el que no tiene vínculo: ' + id);
  return { v, vs: o.vs, lider: o.despues.lider, ctx: null, e: null, sc: o.despues, ctp: o.ctp, st: strikersDe(o.vs, null), o };
}
/** El botón de una tarjeta que abre su «Por qué» (la ventana). id: de qué tarjeta es (pqDatos). */
function porqueBoton (id) {
  return `<button type="button" class="btn sm pqabrir" data-a="pqAbrir" data-pq="${h(id)}" aria-haspopup="dialog" title="${h(t('pq_abrir_t'))}">${
    h(t('pq_abrir'))}</button>`;
}
/** Un integrante, en su pestaña: quién es, lo que recibe (la tabla) y lo que aporta (daGrupos, con el enlace a cada skill). */
function integranteHtml (m, vs, lider, i, activo) {
  const nombre = nombreEn(vs), suma = sumaDe(origenesDe(m, vs, lider)), da = daGrupos(m, vs, lider);
  return `<div class="pqm-panel" role="tabpanel" id="pqm-p${i}" aria-labelledby="pqm-tab${i}" tabindex="0"${activo ? '' : ' hidden'}>
      <div class="pqm-quien"><b>${h(fullLabel(m))}</b>${m === lider ? ` <span class="pqm-pill">${h(t('eq_lider_pill'))}</span>` : ''}</div>
      <h4 id="pqm-r${i}">${h(t('pq_recibe').replace('{x}', nombre(m)))}</h4>
      ${suma.length ? recibeTablaHtml(m, suma, nombre, 'pqm-r' + i) : `<p class="muted">${h(t('pq_nada'))}</p>`}
      ${antiProbHtml([m], nombre).map(x => `<p class="muted pqprob">${x}</p>`).join('')}
      <h4>${h(t('pq_aporta').replace('{x}', nombre(m)))}</h4>
      ${da.length ? gruposHtml(da, vs, true) : `<p class="muted">${h(t('pq_aporta_nada'))}</p>`}
    </div>`;
}
/** La ventana del «Por qué» de una tarjeta (pq: { id, tab: la clave del integrante elegido }): la cabecera (con el botón de
 *  cerrar) y, debajo, el equipo y quién lidera, de dónde salen los puntos, una pestaña por integrante (el líder primero;
 *  arranca en el personaje de la ficha), lo demás y los C.T.P. */
function pqHtml (pq, d) {
  const { v, vs, lider, ctx, o } = d, nombre = nombreEn(vs), orden = conLider(vs, lider);
  const tab = orden.some(x => x.key === pq.tab) ? pq.tab : v.key;
  const titulo = t('eq_why') + ' · ' + (o ? o.tt.name : ctx ? t('ctp_ctx_' + ctx) : t('eq_sort_foco'));
  const sub = orden.map(fullLabel).join(' + ') + (o ? ' · ' + (o.sale ? t('eq_instead').replace('{x}', fullLabel(o.sale)) : t('eq_room')) : '');
  const sec = (k, cuerpo, cls) => `<section class="pqm-sec${cls ? ' ' + cls : ''}"><h3>${k}</h3>${cuerpo}</section>`;
  const tabs = orden.map((m, i) => { const sel = m.key === tab, tit = m === lider ? t('eq_lider_de').replace('{x}', fullLabel(m)) : fullLabel(m);
    return `<button type="button" class="pqm-tab${m === lider ? ' lider' : ''}" role="tab" id="pqm-tab${i}" aria-controls="pqm-p${i}" aria-selected="${sel}"
      tabindex="${sel ? 0 : -1}" data-a="pqTab" data-i="${i}" data-key="${h(m.key)}" title="${h(tit)}"><span class="shot" aria-hidden="true">${shot(m.id)}</span>
      <span class="pqm-tabnom">${h(nombre(m))}${m === lider ? ` <span class="pqm-pill">${h(t('eq_lider_pill'))}</span>` : ''}</span></button>`; }).join('');
  const ademas = o ? (o.gana.length ? sec(h(t('pq_gana').replace('{x}', nombre(v))), gruposHtml(agrupar(o.gana), vs)) : '')
    : ctx && d.demas.length ? sec(h(t('pq_ademas')), gruposHtml(agrupar(d.demas), vs)) : '';
  return `<div class="pqm-cab">
      <h2 id="pqm-t" tabindex="-1">${h(titulo)}</h2>
      <button type="button" class="btn icon" data-a="pqCerrar" title="${h(t('tt_cerrar'))}" aria-label="${h(t('tt_cerrar'))}">✕</button>
    </div>
    <div class="pqm-cuerpo">
      <p class="muted pqm-sub">${h(sub)}</p>
      <section class="pqm-sec pqm-equipo">${retratosEquipo(vs, v.key, lider, true)}${o ? ptsEntraHtml(o) : ptsComboHtml(d.e, ctx, d.sc, d.equipo, d.st.length)}</section>
      ${porQueLideraHtml(vs, lider, ctx)}
      ${sec(h(t('pq_puntos')), d.e ? detalleContexto(d.e, vs, ctx) : partesSinergia(d.sc, vs, d.st))}
      ${sec(h(t('pq_integrantes')), `<div class="pqm-tabs" role="tablist" aria-label="${h(t('pq_integrantes'))}">${tabs}</div>
        ${orden.map((m, i) => integranteHtml(m, vs, lider, i, m.key === tab)).join('')}`)}
      ${ademas}
      ${o && o.pierde.length ? sec(h(t('pq_pierde')), gruposHtml(agrupar(o.pierde), o.antesVs), 'pqm-pierde') : ''}
      ${sec(h(ctpsRotulo(d.ctp)), ctpsTablaHtml(orden, d.ctp), 'ga-eq')}
    </div>`;
}
// La ventana: un <dialog> modal (el resto de la página queda inerte), con el foco adentro (Tab da la vuelta), Esc y el
// botón de cerrar, aria-modal y su título; al cerrarla, el foco vuelve al botón que la abrió. Su estado (ui.pq) va en el
// historial: si desde ella se va a una skill, «Atrás» vuelve con la ventana abierta, en la misma pestaña y altura.
/** El <dialog> de la ventana, fuera de #app (render() no lo toca). Se crea la primera vez. */
function dialogoPq () {
  let d = document.getElementById('pqdlg');
  if (d) return d;
  d = document.createElement('dialog');
  d.id = 'pqdlg'; d.className = 'pqdlg';
  d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'pqm-t');
  // Esc del navegador (y el gesto de volver, donde lo haya): se cierra como con el botón.
  d.addEventListener('cancel', (e) => { e.preventDefault(); cerrarPq(true); });
  // Un clic en el fondo (fuera del cuadro) la cierra; arrastrar desde adentro (al seleccionar texto) no.
  let desdeFondo = false;
  d.addEventListener('mousedown', (e) => { desdeFondo = e.target === d; });
  d.addEventListener('click', (e) => { if (e.target === d && desdeFondo) cerrarPq(true); });
  document.body.appendChild(d);
  return d;
}
/** El botón de la tarjeta que abrió la ventana, si está en la página. */
function botonPq (id) { return document.querySelector(`#app [data-a="pqAbrir"][data-pq="${CSS.escape(id)}"]`); }
/** ¿La ventana sigue siendo de lo que se ve (la misma ficha y el mismo uniforme, en la pestaña de su tarjeta: Equipos
 *  para una combinación, «c|…»; Mi cuenta para «cómo entraría en tus otros equipos», «t|…»)? */
function pqVigente (pq) {
  return ui.view === 'detail' && ui.charId === pq.charId && ui.uniformId === pq.uid && ui.fichaTab === (pq.id.startsWith('t|') ? 'cuenta' : 'equipos');
}
/** Abre la ventana de una tarjeta (pq: { id, charId, uid, tab, y }), con el foco en su título y, si se vuelve a ella, a la
 *  altura en que estaba. */
function abrirPq (pq) {
  const dlg = dialogoPq(), html = pqHtml(pq, pqDatos(pq.id));
  ui.pq = pq;
  dlg.innerHTML = html;
  dlg.showModal();
  if (pq.y) dlg.querySelector('.pqm-cuerpo').scrollTop = pq.y;
  dlg.querySelector('#pqm-t').focus({ preventScroll: true });
}
/** La cierra; con devolverFoco, el foco vuelve al botón que la abrió (sin mover la página). */
function cerrarPq (devolverFoco) {
  const pq = ui.pq;
  if (!pq) return;
  ui.pq = null;
  const dlg = document.getElementById('pqdlg');
  dlg.close(); dlg.innerHTML = '';
  const b = devolverFoco && botonPq(pq.id);
  if (b) b.focus({ preventScroll: true });
}
/** Para el historial: la ventana abierta, con la altura a la que se la recorrió; null si no hay. */
function pqAnotado () {
  if (!ui.pq) return null;
  return { ...ui.pq, y: document.querySelector('#pqdlg .pqm-cuerpo').scrollTop };
}
/** Elige la pestaña i de la ventana (sin volver a pintarla: lo desplegado y la altura quedan). */
function elegirTabPq (i) {
  const dlg = document.getElementById('pqdlg');
  dlg.querySelectorAll('[role="tab"]').forEach((b, j) => {
    b.setAttribute('aria-selected', String(j === i)); b.tabIndex = j === i ? 0 : -1;
    if (j === i) ui.pq.tab = b.dataset.key;
  });
  dlg.querySelectorAll('[role="tabpanel"]').forEach((p, j) => { p.hidden = j !== i; });
}
/** Las teclas con la ventana abierta: Esc la cierra, Tab y Shift+Tab dan la vuelta adentro y, en las pestañas, ← → Inicio
 *  y Fin pasan de una a otra (sin Alt ni Ctrl: Alt+← es volver). Ninguna llega a la página de atrás (las flechas de la
 *  ficha, por ejemplo). */
function teclaPq (e) {
  const dlg = document.getElementById('pqdlg');
  if (e.key === 'Escape') { e.preventDefault(); cerrarPq(true); return; }
  if (e.key === 'Tab') {
    const fs = [...dlg.querySelectorAll('button, a[href], summary, [tabindex="0"]')].filter(x => x.getClientRects().length && x.tabIndex >= 0);
    const i = fs.indexOf(document.activeElement);
    if (e.shiftKey ? i <= 0 : (i === fs.length - 1 || !dlg.contains(document.activeElement))) {
      e.preventDefault(); (e.shiftKey ? fs[fs.length - 1] : fs[0]).focus();
    }
    return;
  }
  const tab = e.target.closest && e.target.closest('#pqdlg [role="tab"]');
  if (!tab || e.altKey || e.ctrlKey || e.metaKey) return;
  const tabs = [...dlg.querySelectorAll('[role="tab"]')], i = tabs.indexOf(tab);
  const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
  if (j == null) return;
  e.preventDefault();
  const k = (j + tabs.length) % tabs.length;
  elegirTabPq(k); tabs[k].focus();
}
/** Equipos: cómo entra el personaje (con el uniforme elegido) en los equipos que armaste y
 *  todas las combinaciones de 3 con él. */
/** Equipos de la ficha: lo que el juego y las fuentes dicen de con quién va (bonos, strikers, combinaciones). Tus equipos
 *  con él están en su pestaña «Mi cuenta» (equiposTuyosHtml). */
function fichaEquipos (ch, v) {
  return `${bonosHtml(ch)}
  ${strikersHtml(ch)}
  ${combinacionesHtml(v)}`;
}
/** Tus equipos guardados en los que está el personaje y cómo entraría esta versión en los demás. */
function equiposTuyosHtml (ch, v) {
  const suyos = U.teams.filter(tt => tt.members.some(k => k.split('::')[0] === ch.id));
  const otros = U.teams.filter(tt => !suyos.includes(tt)).map(tt => comoEntra(v, tt));
  const sinVinculo = otros.filter(o => o.sinVinculo), entra = otros.filter(o => !o.sinVinculo);
  const mejoran = entra.filter(o => o.delta > 0).sort((a, b) => b.delta - a.delta);
  const no = entra.filter(o => o.delta <= 0);
  return `<div class="section"><h3>${h(t('eq_mine'))}</h3>
    ${!U.teams.length ? `<p class="muted" style="margin-bottom:10px">${h(t('eq_none'))}</p>` : ''}
    ${suyos.length ? `<div class="grid eqgrid">${suyos.map(tt => equipoCard(tt)).join('')}</div>`
                   : U.teams.length ? `<p class="muted">${h(t('eq_in_none'))}</p>` : ''}
    <div class="row" style="margin-top:10px">${botonPoner(v)}</div>
  </div>
  ${otros.length ? `<div class="section"><h3>${h(t('eq_could'))}</h3>
    <p class="muted" style="margin-bottom:10px">${h(t('eq_could_note').replace('{v}', fullLabel(v)))}</p>
    ${mejoran.map(o => `<div class="card eqsug">
      <div class="row" style="justify-content:space-between">
        <div><b>${h(o.tt.name)}</b>${o.modo ? ` <span class="tag dim">${h(o.modo)}</span>` : ''}
          <div class="muted">${h(o.sale ? t('eq_instead').replace('{x}', fullLabel(o.sale)) : t('eq_room'))}</div></div>
        ${ptsEntraHtml(o)}
      </div>
      ${retratosEquipo(o.vs, v.key, o.despues.lider)}
      <div class="row">${porqueBoton('t|' + o.tt.id + '|' + v.key)}${botonArmar(conLider(o.vs, o.despues.lider), o.tt.modeId, t('eq_name_swap').replace('{e}', o.tt.name).replace('{v}', v.name))}</div>
    </div>`).join('')}
    ${no.length ? `<p class="muted">${h(t('eq_no_gain'))} ${no.map(o => `${h(o.tt.name)} (${o.delta >= 0 ? '±0' : o.delta})`).join(' · ')}</p>` : ''}
    ${sinVinculo.length ? `<p class="muted">${h(t('eq_no_link'))} ${sinVinculo.map(o => h(o.tt.name)).join(' · ')}</p>` : ''}
  </div>` : ''}`;
}
/** Los bonos de equipo del personaje (valen con cualquier uniforme), plegados: el nombre, con
 *  quiénes, qué suben y de dónde sale cada uno. Primero los de tres. */
function bonosHtml (ch) {
  const bonos = (BONOS_DE[ch.id] || []).slice().sort((a, b) => b.m.length - a.m.length || (a.n || '').localeCompare(b.n || ''));
  if (!bonos.length) return `<div class="section" id="bonos"><h3>${h(t('bn_title'))}</h3><p class="muted">${h(t('bn_none'))}</p></div>`;
  return `<div class="section" id="bonos"><h3>${h(t('bn_title'))} ${ayudaHtml(t('bn_note'))}</h3>
    <details class="reglas"><summary>${h(t('bn_show').replace('{n}', bonos.length))}</summary>
      <div class="grid eqgrid">${bonos.map(b => `<div class="card bono">
        <b>${h(b.n || t('bn_noname'))}</b>
        ${retratosEquipo(b.m.filter(c => c !== ch.id).map(c => variant(c, null)), null)}
        ${b.vs.length > 1 ? `<div class="muted bonoaviso">${h(t('bn_tie'))}</div>` : ''}
        ${b.vs.map(v => `<div class="bonostats">${h(v.fx.map(f => efectoSoporteTxt(v, f)).join(' · '))}</div>`).join('')}
        <div class="fuentes">${fuentesHtml(b.f)}</div>
      </div>`).join('')}</div>
    </details>
  </div>`;
}
/** La probabilidad de que aparezca un striker y cuándo: «12% al atacar», en la ficha, el «Por qué» y el detalle
 *  de PvP y PvE. Más de 100% es un dato imposible de la wiki (Daken: Doctor Octopus, 219%): va tal cual, sin
 *  topear, marcado (docs/AUDITORIA.md, sección 11). */
function strikerProbHtml (p, cuando) {
  const txt = h(t('sk_' + cuando).replace('{p}', numTxt(p)));
  return p > 100 ? `<span class="imposible" title="${h(t('sk_imposible'))}">${txt} ⚠</span>` : txt;
}
/** Los strikers del personaje (de la pestaña Striker de la wiki; valen con cualquier uniforme) y de
 *  quiénes es striker, plegados: cada uno con su retrato, su probabilidad de aparecer y cuándo, de
 *  mayor a menor probabilidad. */
function strikersHtml (ch) {
  // Una fila por personaje con los dos sentidos (#24): la relación no es simétrica, y en dos grillas habría que
  // cruzarlas a ojo. «Sin dato»: la wiki no tiene la pestaña Striker de ese lado.
  const suyos = STRIKERS[ch.id], de = STRIKERS_DE[ch.id] || [], filas = new Map();
  for (const [cid, p, c] of suyos || []) filas.set(cid, { cid, ayudan: [p, c] });
  for (const [cid, p, c] of de) filas.set(cid, Object.assign(filas.get(cid) || { cid }, { ayuda: [p, c] }));
  const max = (f) => Math.max(f.ayudan ? f.ayudan[0] : 0, f.ayuda ? f.ayuda[0] : 0);
  const celda = (x, conDato) => x ? strikerProbHtml(x[0], x[1])
    : conDato ? `<span class="muted">${h(t('sk_no'))}</span>` : `<span class="muted" title="${h(t('sk_sin_dato_t'))}">${h(t('sk_sin_dato'))}</span>`;
  const lista = [...filas.values()].sort((a, b) => max(b) - max(a));
  return `<div class="section" id="strikers"><h3>${h(t('sk_title'))} ${ayudaHtml(t('sk_note') + ' ' + t('sk_de_nota'))}</h3>
    ${!suyos ? `<p class="muted">${h(t('sk_sin_pestana'))}</p>` : ''}${!de.length ? `<p class="muted">${h(t('sk_de_nadie'))}</p>` : ''}
    ${lista.length ? `<details class="reglas"><summary>${h(t('sk_resumen').replace('{n}', lista.length).replace('{a}', (suyos || []).length).replace('{b}', de.length))}</summary>
      <div class="tablawrap"><table class="sktabla"><thead><tr><th>${h(t('sk_con'))}</th><th>${h(t('sk_lo_ayudan'))}</th><th>${h(t('sk_el_ayuda'))}</th></tr></thead>
      <tbody>${lista.map(f => { const x = variant(f.cid, null);
        return `<tr><td><button class="plabrir sk" data-a="open" data-cid="${x.cid}" data-uid=""><span class="plfoto" style="--cc:${classColor(x.c)}">${shot(x.id)}</span>
          <span class="pltx"><b>${h(x.name)}</b></span></button></td>
          <td>${celda(f.ayudan, !!suyos)}</td><td>${celda(f.ayuda, !!STRIKERS[f.cid])}</td></tr>`; }).join('')}</tbody></table></div>
    </details>` : ''}
    <div class="fuentes">${fuentesHtml(['wiki-strikers'])}</div>
  </div>`;
}
/** El mejor lugar para v en un equipo: reemplazando a cada integrante o, si hay lugar,
 *  sumándolo. Solo valen los lugares donde queda con vínculo con alguien del
 *  equipo; si no hay ninguno, no encaja. Con lo que se gana y se pierde según las razones (en
 *  piezas): de lo que se gana quedan afuera lo que le llega a v y lo que da él, que el «Por qué» de
 *  la tarjeta dice aparte. */
function comoEntra (v, tt) {
  const { vs } = integrantes(tt.members), lider = liderEquipo(tt, vs);
  // El líder es el declarado; si sale él, el que entra ocupa su lugar y lidera.
  const opciones = vs.map((x, i) => ({ sale: x, vs: vs.map((y, j) => j === i ? v : y), lider: x === lider ? v : lider }));
  if (vs.length < tamModo(tt.modeId)) opciones.push({ sale: null, vs: vs.concat(v), lider });
  const validas = opciones.map(o => Object.assign(o, { despues: synergy(o.vs, { lider: o.lider }) }))
    .filter(o => o.vs.some(x => x !== v && (vinculo(v, x, o.despues.aplicados) || vinculoLider(v, x, o.despues.lider))));
  if (!validas.length) return { tt, sinVinculo: true };
  const antes = synergy(vs, { lider });
  // El mejor lugar: el de más puntos; a igual puntaje, el de más strikers (desempatan).
  const mejor = validas.sort((a, b) => b.despues.score - a.despues.score || cuantosStrikers(b.vs, null) - cuantosStrikers(a.vs, null))[0];
  const modo = modosEquipo().find(m => m.id === tt.modeId);
  const pa = piezas(antes.razones), pd = piezas(mejor.despues.razones);
  const habia = new Set(pa.map(p => p.clave)), hay = new Set(pd.map(p => p.clave));
  return { tt, antes, antesVs: vs, vs: mejor.vs, sale: mejor.sale, despues: mejor.despues, delta: mejor.despues.score - antes.score,
           modo: modo ? modo.name : '', ctp: modo ? modo.ctp : null,
           gana: pd.filter(p => !habia.has(p.clave) && !(p.f && p.r.tipo !== 'bono' && (p.para === v || p.r.de === v))),
           pierde: pa.filter(p => !hay.has(p.clave)) };
}
/** Retratos de un equipo. Con su líder (liderDe), el líder va primero (a la izquierda, como en el juego) con su
 *  marca: el aro del color de acento y la pastilla «Líder», también en el title. El de la clave `resaltada` (el
 *  personaje de la ficha) va marcado aparte. Cada uno abre su ficha; fijo: no abren nada (la ventana del «Por qué»,
 *  donde cada integrante tiene su pestaña). */
function retratosEquipo (vs, resaltada, lider, fijo) {
  return `<div class="row eqfotos">${conLider(vs, lider).map(x => { const titulo = x === lider ? t('eq_lider_de').replace('{x}', fullLabel(x)) : fullLabel(x);
    const cls = `eqfoto${x.key === resaltada ? ' nuevo' : ''}${x === lider ? ' lider' : ''}`, cuerpo = `<span class="shot">${shot(x.id)}${
      x === lider ? `<span class="pillider"${fijo ? '' : ' aria-hidden="true"'}>${h(t('eq_lider_pill'))}</span>` : ''}</span><span>${h(x.name)}</span>`;
    return fijo ? `<span class="${cls}" data-cid="${x.cid}" data-uid="${x.uid || ''}" title="${h(titulo)}">${cuerpo}</span>`
      : `<button class="${cls}" data-a="open" data-cid="${x.cid}" data-uid="${x.uid || ''}" title="${h(titulo)}" aria-label="${h(titulo)}">${cuerpo}</button>`; }).join('')}</div>`;
}
// COMBINACIONES DE 3 CON ÉL: una consulta sobre los datos, no listas armadas de antemano.
// Para el personaje (con el uniforme elegido) recorre todas las parejas de compañeros y se
// queda con los equipos en que los dos tienen vínculo con él (vinculo() y, por el liderazgo,
// vinculoLider() con el líder de cada orden: sin contexto, el de la sinergia; en PvP y PvE, el del
// contexto), con el puntaje para
// él (synergy con foco: lo que le dan, lo que da él, sus bonos de equipo, la ventaja de clase
// con él, roles y clases).
// Solo se recorren las parejas en que cada uno puede vincularse con él (puedeVincular): si
// ningún soporte ni liderazgo de uno le llega al otro y le sirve, ni están juntos en un bono de
// equipo, en ningún equipo se vinculan. La consulta queda en memoria (la última) hasta el
// próximo cambio de datos (rebuild()); el orden, los filtros y las páginas trabajan sobre ella.
const POR_PAGINA = 20;
// Contextos PvP y PvE: las tier lists de thanosvibs de esos modos (Arena de Equipos; Batalla de
// Alianza y World Boss Legend), las de scripts/contenido/roles_listas.json. Las arma iniciarDatos().
let LISTAS_PVP, LISTAS_PVE;
function puedeVincular (de, a) {
  const s = SOPORTES[de.p];
  if (s && TIPOS_SOPORTE.some(([k]) => s[k] && aplicaA(s[k], a) && leSirve(s[k], a))) return true;
  const bonos = BONOS_DE[de.cid];
  return !!bonos && bonos.some(b => b.m.includes(a.cid));
}
// CONTEXTO PvP / PvE (reglas de Ezequiel). Un equipo vale según dónde se usa:
// - Quién es DPS, soporte o líder sale de las filas de las tier lists del contexto (rolEn). Un trío
//   sin ningún DPS de ese contexto no sirve.
// - Lo demás está en la tabla de valor (MFF_VALOR, scripts/contenido/valor_equipos.json), una fila por
//   contexto: el requisito (en PvP, que los tres tengan anti-mermas, del liderazgo del líder o del soporte
//   de alguno; si viene de un soporte, el lugar de líder queda para otro liderazgo), cuánto suma cada stat
//   del liderazgo del líder por cada integrante al que le llega y le sirve (y qué parte, si el liderazgo
//   se activa con una condición: el slot trae ac), cuánto cada nivel de fila de cada DPS (3 la más alta),
//   cada soporte que le llega a otro y le sirve y cada bono de equipo activo que le sirve a alguien. Los
//   strikers no suman: a igual puntaje, desempatan (strikersDe).
// El líder es el que más suma de los que cumplen; a igual puntaje, el mejor ubicado en las tier lists
// del contexto y después la clave. Es el mismo en las listas de los tres (un liderazgo
// condicional vale la mitad que uno permanente, sin mirar los porcentajes).
// Lo arma iniciarDatos(): ANTI_MERMAS, los stats que cuentan como anti-mermas, y CONTEXTO[ctx], la fila de
// la tabla con vale (índice de cada stat que pesa), peso (el de cada uno, por índice) y llega (a quiénes
// les llega cada uno, en bits de integrante: 0-2 por un liderazgo permanente, 3-5 por uno condicional;
// se reusa en los cientos de miles de tríos de la consulta).
let ANTI_MERMAS, CONTEXTO;
/** A cuántos integrantes marcan los bits 0-2. */
const aCuantos = (bits) => (bits & 1) + (bits >> 1 & 1) + (bits >> 2 & 1);
/** Los strikers de cada personaje, como conjunto, para preguntar rápido. Lo arma iniciarDatos(). */
let STRIKER_SET;
/** Rol de una variante en un contexto, según las filas de las listas de ese contexto en las que está
 *  (las de thanosvibs, con tus cambios): { dps, soporte (nivel de la mejor fila, 0 si no lo es),
 *  lider, striker, fuera, filas: [[lista, fila]], puesto (la suma de su puesto() en esas listas:
 *  desempata al líder) }. Se guarda hasta el próximo rebuild(). */
const _ROL = new Map();
function rolEn (v, ctx) {
  const k = ctx + '|' + v.key;
  let r = _ROL.get(k);
  if (r) return r;
  r = { dps: 0, soporte: 0, lider: false, striker: false, fuera: false, filas: [], puesto: 0 };
  for (const lid of Object.keys(ROLES_LISTAS[ctx])) {
    const l = listById(lid);
    if (!l) throw new Error('falta la tier list ' + lid);
    r.puesto += puesto(l, v.key);
    for (const { fid, rol, nivel } of filasConRol(l, v, ctx)) {
      if (rol === 'dps' || rol === 'soporte') r[rol] = Math.max(r[rol], nivel);
      else r[rol] = true;
      r.filas.push([l, fid]);
    }
  }
  _ROL.set(k, r);
  return r;
}
/** Las filas de la lista l (una de las del contexto ctx en MFF_ROLES_LISTAS) en las que está v, con el rol que da cada una:
 *  [{ fid, rol, nivel }], en el orden de la lista. */
function filasConRol (l, v, ctx) {
  const roles = ROLES_LISTAS[ctx][l.id];
  if (!roles) throw new Error(`la lista ${l.id} no tiene roles en el contexto ${ctx}`);
  return filasDe(l.id, v.key).map(fid => {
    const rf = roles[fid];
    if (!rf) throw new Error(`fila ${fid} de ${l.id} sin rol en roles_listas.json`);
    return { fid, rol: rf[0], nivel: rf[1] };
  });
}
/** ¿Tiene función en el contexto? Según Ezequiel, quien no figura en las tier lists del contexto, o
 *  solo en una fila que lo deja fuera («Not for wbl»), no la tiene (Thor base, en PvP y en PvE), y
 *  el orden de ese contexto no le arma combinaciones. */
/** Las filas de las listas del contexto que lo dejan fuera (rol «fuera» en MFF_ROLES_LISTAS), para el aviso:
 *  «, o solo como «Not for wbl»», o nada si el contexto no tiene. */
function filasFueraTxt (ctx) {
  const fs = Object.entries(ROLES_LISTAS[ctx]).flatMap(([lid, filas]) => Object.entries(filas).filter(([, [rol]]) => rol === 'fuera')
    .map(([fid]) => '«' + rowsOf(listById(lid)).find(r => r.id === fid).label + '»'));
  return fs.length ? t('cx_o_solo').replace('{f}', fs.join(', ')) : '';
}
function tieneFuncion (v, ctx) { const r = rolEn(v, ctx); return r.dps > 0 || r.soporte > 0 || r.lider || r.striker; }
/** Liderazgos y soportes de un retrato (con el slot de cada soporte), y cuáles dan anti-mermas, para el
 *  puntaje de contexto. */
const _SLOTS = new Map();
function slotsDe (v) {
  let s = _SLOTS.get(v.p);
  if (s) return s;
  const so = SOPORTES[v.p] || {};
  s = { lid: [], lidK: [], sop: [], sopK: [], antiLid: [], antiSop: [] };   // lidK y sopK: el slot de cada uno de lid y sop
  for (const [k] of TIPOS_SOPORTE) {
    const x = so[k];
    if (!x) continue;
    const lid = LIDERAZGOS.includes(k), anti = x.fx.some(f => ANTI_MERMAS.has(f.s));
    if (lid) { s.lid.push(x); s.lidK.push(k); } else { s.sop.push(x); s.sopK.push(k); }
    if (anti) (lid ? s.antiLid : s.antiSop).push(x);
  }
  if (v.p) _SLOTS.set(v.p, s);
  return s;
}
// LÍDER DE UN EQUIPO. Un equipo tiene un
// solo líder, el mismo sea cual sea el orden de sus integrantes y desde la lista de quien se lo mire: el que
// más puntos de liderazgo suma en el contexto; a igual puntaje, el mejor ubicado en las tier lists del
// contexto (sin contexto, la General de thanosvibs) y después la clave. En PvP solo puede liderar uno con el
// que todos tienen anti-mermas. Lo usan la sinergia (puntos para él, del equipo, tus equipos, favoritos, la
// comparativa, «cómo entraría» y las tier lists sin contexto) y los órdenes PvP y PvE.
const LISTA_SIN_CONTEXTO = 'tv-general';
const _PUESTO_SC = new Map();
/** Puesto de una variante en la lista que desempata al líder sin contexto (puesto()). Se guarda hasta el
 *  próximo rebuild(). */
function puestoSinContexto (v) {
  let p = _PUESTO_SC.get(v.key);
  if (p === undefined) {
    const l = listById(LISTA_SIN_CONTEXTO);
    if (!l) throw new Error('falta la tier list ' + LISTA_SIN_CONTEXTO + ', la que desempata al líder sin contexto');
    _PUESTO_SC.set(v.key, p = puesto(l, v.key));
  }
  return p;
}
/** Lo que suma el liderazgo de a en un equipo sin contexto: cada slot de liderazgo con el que a otro integrante le llega
 *  algo que se le aplica y le sirve, 3 si es Notable y 2 si no, como en la sinergia (con a de líder). */
function ptsLiderSinContexto (a, vs) {
  const s = SOPORTES[a.p]; if (!s) return 0;
  let pts = 0;
  for (const k of LIDERAZGOS) {
    const x = s[k]; if (!x) continue;
    for (const b of vs) if (b !== a && aplicaAlgo(b, a, k, x, vs, a)) { pts += x.sig ? 3 : 2; break; }
  }
  return pts;
}
/** El líder de un equipo sin contexto: el que más suma con su liderazgo (ptsLiderSinContexto). null si ninguno suma. */
function liderSinContexto (vs) {
  let lider = null, ptsLider = 0;
  for (const a of vs) {
    const pts = ptsLiderSinContexto(a, vs);
    if (pts && (pts > ptsLider || (pts === ptsLider && (puestoSinContexto(a) < puestoSinContexto(lider)
        || (puestoSinContexto(a) === puestoSinContexto(lider) && a.key < lider.key))))) { lider = a; ptsLider = pts; }
  }
  return lider;
}
/** ¿Puede liderar vs[i] en el contexto (la fila C de la tabla de valor)? En PvP, solo si con su liderazgo los tres
 *  tienen anti-mermas (cubreSop: a quiénes ya se los cubre otra cosa, cubiertos()). sl: los slotsDe de cada uno. */
function puedeLiderar (vs, i, C, sl, cubreSop) {
  return C.requisito !== 'anti_mermas' || vs.every((m, j) => cubreSop[j] || sl[i].antiLid.some(x => aplicaA(x, m)));
}
/** Lo que suma el liderazgo de vs[i] en el contexto (la fila C de la tabla de valor). Cada stat que vale cuenta una
 *  vez por integrante, aunque el liderazgo lo traiga en varias líneas (Arachknight 2099: todos los ataques +45%,
 *  +55% o +65% según sus Infinity Warps), con la de más peso: el suyo si le llega por un liderazgo permanente y la
 *  parte del condicional si solo le llega por uno que se activa con una condición (Silver Surfer: al recibir un
 *  debuff). Usa C.llega, que se reusa en los cientos de miles de tríos de la consulta. */
function ptsLiderazgo (vs, i, C, sl) {
  const vale = C.vale, llega = C.llega;
  llega.fill(0);
  for (let n = 0; n < sl[i].lid.length; n++) {
    const x = sl[i].lid[n], b = x.ac ? 3 : 0;
    for (const f of x.fx) {
      const k = vale.get(f.s);
      if (k === undefined) continue;
      // Uno que no se acumula (la tabla de hoy no pesa ninguno) suma si es el que se le aplica (fuenteQueSeAplica).
      for (let j = 0; j < vs.length; j++) if (aplicaA(x, vs[j]) && sirve(f, vs[j])
          && (seAcumula(f) || esLaFuente(fuenteQueSeAplica(vs[j], f.s, vs, vs[i]), vs[i], sl[i].lidK[n], x))) llega[k] |= 1 << (b + j);
    }
  }
  let pts = 0;
  for (let k = 0; k < llega.length; k++) {
    const bits = llega[k];
    pts += aCuantos(bits) * C.peso[k] + aCuantos(bits >> 3 & ~bits) * C.peso[k] * C.condicional;
  }
  return pts;
}
/** El líder de un equipo en PvP o PvE, con lo que enContexto ya sabe de él (los slots de cada uno, sus roles y a
 *  quiénes les cubre anti-mermas un soporte): de los que pueden liderar (puedeLiderar), el que más suma con su
 *  liderazgo (ptsLiderazgo); a igual puntaje, el mejor ubicado en las tier lists del contexto y después la clave.
 *  { li: su índice en vs (-1 si en PvP ninguno deja a todos con anti-mermas), pts: sus puntos de liderazgo }. */
function liderContexto (vs, ctx, sl, roles, cubreSop) {
  const C = CONTEXTO[ctx];
  let li = -1, ptsLider = 0;
  for (let i = 0; i < vs.length; i++) {
    if (!puedeLiderar(vs, i, C, sl, cubreSop)) continue;
    const pts = ptsLiderazgo(vs, i, C, sl);
    if (li < 0 || pts > ptsLider || (pts === ptsLider && (roles[i].puesto < roles[li].puesto
        || (roles[i].puesto === roles[li].puesto && vs[i].key < vs[li].key)))) { li = i; ptsLider = pts; }
  }
  return { li, pts: ptsLider };
}
/** Quiénes del equipo tienen anti-mermas sin el liderazgo del líder: de un soporte de alguno (también el propio)
 *  o de sus propias skills (antiPropio; los que tienen probabilidad no cuentan). sl: los slotsDe de cada uno. */
function cubiertos (vs, sl) { return vs.map(m => sl.some(s => s.antiSop.some(x => aplicaA(x, m))) || antiPropio(m).cuenta.length > 0); }
/** El líder de un equipo en un contexto (null, 'pvp' o 'pve'); null si no lo tiene. */
function liderDe (vs, ctx) {
  if (!ctx) return liderSinContexto(vs);
  const sl = vs.map(slotsDe);
  const { li } = liderContexto(vs, ctx, sl, vs.map(x => rolEn(x, ctx)), cubiertos(vs, sl));
  return li < 0 ? null : vs[li];
}
/** Un equipo con su líder primero (a la izquierda, como en el juego) y los demás en su orden. */
function conLider (vs, lider) { return lider ? [lider].concat(vs.filter(x => x !== lider)) : vs; }
/** Un trío en un contexto. null si no entra: sin ningún DPS de ese contexto o, en PvP, sin un líder
 *  con el que los tres tengan anti-mermas. Si entra: { score, lider, partes: { lider, dps, sinergia },
 *  strikers: cuántos (desempatan), art: si sumó el soporte de un artefacto }; con detalle, también de
 *  dónde sale cada punto (detalleContexto lo escribe). */
function enContexto (vs, ctx, detalle) {
  const roles = vs.map(x => rolEn(x, ctx));
  if (!roles.some(r => r.dps)) return null;
  const sl = vs.map(slotsDe);
  const cubreSop = cubiertos(vs, sl);
  const { li, pts: ptsLider } = liderContexto(vs, ctx, sl, roles, cubreSop);
  if (li < 0) return null;
  const C = CONTEXTO[ctx];
  let dps = 0;
  for (const r of roles) dps += r.dps * C.dps;
  // Un soporte suma si a otro integrante le llega algo que se le aplica y le sirve (reparto: lo que no tiene valor, solo
  // si no lo tiene ya de una fuente anterior). Con detalle, también qué soportes (de quién, cuál, a quiénes se les aplica
  // y a quiénes les llega algo que ya tienen; con 0 los que no suman por eso) y qué bonos sumaron.
  let sinergia = 0, art = false;
  const sops = detalle ? [] : null, bonos = detalle ? [] : null, lider = vs[li];
  for (let a = 0; a < vs.length; a++) for (let n = 0; n < sl[a].sop.length; n++) {
    const x = sl[a].sop[n], k = sl[a].sopK[n];
    if (!detalle) {
      if (!vs.some((b, j) => j !== a && aplicaAlgo(b, vs[a], k, x, vs, lider))) continue;
      sinergia += C.soporte;
      if (k === 'artifact') art = true;
      continue;
    }
    const r = reparto(vs[a], k, x, vs, lider, true);
    if (!r) continue;
    if (r.si.length) { sinergia += C.soporte; if (k === 'artifact') art = true; }
    sops.push({ de: vs[a], k, x, a: r.si, no: r.no, pts: r.si.length ? C.soporte : 0 });
  }
  for (const a of vs) for (const b of BONOS_DE[a.cid] || []) {
    if (b.m[0] === a.cid && estanTodos(b.m, vs) && vs.some(x => b.vs.some(bv => leSirve(bv, x)))) {
      sinergia += C.bono;
      if (detalle) bonos.push({ b, integrantes: vs.filter(x => b.m.includes(x.cid)), a: vs.filter(x => b.vs.some(bv => leSirve(bv, x))) });
    }
  }
  // Los strikers del trío no suman: desempatan (strikersDe).
  const out = { score: ptsLider + dps + sinergia, lider: vs[li], partes: { lider: ptsLider, dps, sinergia }, strikers: cuantosStrikers(vs, null), art };
  if (detalle) Object.assign(out, { roles, sl, cubreSop, sops, bonos });
  return out;
}
function consultaCon (v) {
  if (CONSULTA && CONSULTA.clave === v.key) return CONSULTA;
  const pool = allVariants().filter(x => x.cid !== v.cid);
  const puede = pool.map(x => puedeVincular(x, v) || puedeVincular(v, x));
  // En los contextos PvP y PvE, un DPS de ese contexto entra aunque no tenga vínculo con él.
  const dps = pool.map(x => rolEn(x, 'pvp').dps > 0 || rolEn(x, 'pve').dps > 0);
  // El liderazgo vincula según quién lidera (vinculoLider), de a pares: si el de cada compañero le llega a
  // él (ld) y si el suyo le llega a cada compañero (lv). vinculosFila lo suma con el líder de cada orden.
  const ld = Uint8Array.from(pool, x => llegaLiderazgo(x, v)), lv = Uint8Array.from(pool, x => llegaLiderazgo(v, x));
  // sv: quiénes tienen un soporte que trae algo que no se acumula (y él, svV). En un trío con alguno, el vínculo por un
  // soporte depende del líder (de él depende qué se le aplica a cada uno: ver «Efectos iguales»).
  const sv = Uint8Array.from(pool, sopNoAcumulable), svV = sopNoAcumulable(v);
  const max = pool.length * (pool.length - 1) / 2;
  // G: qué compañeros tienen vínculo con él por un soporte o un bono de equipo (1, el primero; 2, el
  // segundo), con el líder de la sinergia. P: los puntos para él y L: el líder de la sinergia, el de la
  // tarjeta sin contexto (0 él, 1 o 2 el compañero, 3 ninguno; lo usan el filtro de cobertura y los
  // vínculos sin contexto). Van las filas que pueden entrar en algún orden: con los dos vinculados, con
  // cualquiera de los tres de líder (en un trío con sv, por un soporte con cualquier líder: puede), o con
  // un DPS de PvP o PvE en lugar del que no.
  // S: cuántos strikers del trío lo involucran (desempatan los puntos para él).
  const A = new Int32Array(max), B = new Int32Array(max), P = new Int16Array(max), G = new Uint8Array(max), L = new Uint8Array(max),
        S = new Uint8Array(max);
  // Un solo arreglo de equipo y unas solas opciones para los cientos de miles de llamadas
  // (synergy no se los guarda: lo que devuelve se usa acá mismo y se descarta).
  const vs = [v, null, null], op = { soloPuntaje: true, foco: v };
  let n = 0;
  for (let i = 0; i < pool.length; i++) {
    if (!puede[i] && !dps[i]) continue;
    vs[1] = pool[i];
    for (let j = i + 1; j < pool.length; j++) {
      if ((!puede[j] && !dps[j]) || pool[i].cid === pool[j].cid) continue;
      vs[2] = pool[j];
      let g = 0, pts = 0, li = 3;
      if (puede[i] || puede[j]) {
        const sc = synergy(vs, op);
        if (puede[i] && vinculo(v, pool[i], sc.aplicados)) g |= 1;
        if (puede[j] && vinculo(v, pool[j], sc.aplicados)) g |= 2;
        pts = sc.score;
        if (sc.lider) li = vs.indexOf(sc.lider);
      }
      const gs = svV || sv[i] || sv[j] ? (puede[i] ? 1 : 0) | (puede[j] ? 2 : 0) : g;
      const f = gs | (ld[i] || lv[i] ? 1 : 0) | (ld[j] || lv[j] ? 2 : 0);
      if (f !== 3 && !((f & 1 || dps[i]) && (f & 2 || dps[j]))) continue;
      A[n] = i; B[n] = j; P[n] = pts; G[n] = g; L[n] = li; S[n] = cuantosStrikers(vs, v); n++;
    }
  }
  CONSULTA = { clave: v.key, cid: v.cid, v, pool, puede: Uint8Array.from(puede), sv, svV, ld, lv, A, B, P, G, L, S, n, vista: null };
  return CONSULTA;
}
/** ¿Tiene v algún soporte que trae algo que no se acumula? */
function sopNoAcumulable (v) { const so = SOPORTES[v.p]; return !!so && SLOTS_SOPORTE.some(k => so[k] && traeNoAcumulable(so[k])); }
/** Con qué compañeros (1, vs[1]; 2, vs[2]) tiene vs[0] un vínculo por un soporte o un bono de equipo, con este líder (G de
 *  la consulta, contado con otro). */
function vinculosSoporte (vs, lider) {
  const ap = synergy(vs, { soloPuntaje: true, foco: vs[0], lider }).aplicados;
  return (vinculo(vs[0], vs[1], ap) ? 1 : 0) | (vinculo(vs[0], vs[2], ap) ? 2 : 0);
}
/** Con qué compañeros de la fila i de la consulta tiene vínculo él (1, el primero; 2, el segundo), con li de
 *  líder (0 él, 1 o 2 el compañero, 3 ninguno): por un soporte o un bono de equipo (g: el de la consulta, G, que
 *  se contó con el líder de la sinergia) y por el liderazgo del líder (vinculoLider). */
function vinculosFila (q, i, li, g = q.G[i]) {
  const a = q.A[i], b = q.B[i];
  return g | (li === 0 ? (q.lv[a] ? 1 : 0) | (q.lv[b] ? 2 : 0) : li === 1 ? (q.ld[a] ? 1 : 0) : li === 2 ? (q.ld[b] ? 2 : 0) : 0);
}
/** Contexto del orden elegido: 'pvp', 'pve' o null (puntos para él, o una tier list). */
function contextoOrden () { return ui.eqOrden === 'pvp' || ui.eqOrden === 'pve' ? ui.eqOrden : null; }
/** Tier lists del orden elegido: las de PvP, las de PvE o una sola (cualquiera de personajes). */
function listasOrden () {
  const o = ui.eqOrden;
  const ids = o === 'pvp' ? LISTAS_PVP : o === 'pve' ? LISTAS_PVE : o.startsWith('lista:') ? [o.slice(6)] : [];
  return ids.map(id => { const l = listById(id); if (!l) throw new Error('falta la tier list ' + id); return l; });
}
/** Puesto de una variante en una lista: su mejor fila (0 es la de arriba); sin ubicar, una
 *  fila más abajo que la última. */
function puesto (l, key) { const i = indicesFila(l, key); return i.length ? i[0] : rowsOf(l).length; }
/** Su lugar en una lista, como en el roster: la mejor fila con «+N» si está en más (todas, en el title), o «—». */
function puestoHtml (l, key) { const f = filaEn(l, key); return f ? `<span title="${h(f.todas.join(' · '))}">${h(rankTexto(f))}</span>` : '—'; }
// SOLO EL ÚLTIMO UNIFORME (un filtro de las combinaciones de 3). En las combinaciones de 3, de cada compañero entra solo su uniforme más nuevo: sin uniformes, la
// base; con uniformes, la base no entra. El personaje de la ficha va con el uniforme elegido. El más nuevo es el que salió
// en la versión del juego más alta (up.update de thanosvibs, comparada como versión: 10.2 < 12.0 < 12.0.5; la letra va
// después del número, 9.1.5a antes que 9.1.5b) y, a igual versión, el de número de uniforme más alto en el juego (el del
// id: deadpool-10800164, Deadpool & Wolverine, va antes que deadpool-10700164, Nicepool). Todos los uniformes traen su
// versión (el build la saca de /api/updates de thanosvibs).
/** La versión del juego en que salió un uniforme, para comparar: { n: [números], l: letra o '' }. */
function versionUniforme (u) { return leerVersion(u.up.update, 'el uniforme ' + u.id); }
/** Orden de dos versiones (versionUniforme): los números, de a uno (12.0 = 12.0.0), y después la letra. */
function cmpVersion (a, b) {
  for (let i = 0; i < Math.max(a.n.length, b.n.length); i++) { const d = (a.n[i] || 0) - (b.n[i] || 0); if (d) return d; }
  return a.l < b.l ? -1 : a.l > b.l ? 1 : 0;
}
/** El número de un uniforme en el juego: el del final de su id (deadpool-10800164). */
function numeroUniforme (u) {
  const m = /-(\d+)$/.exec(u.id);
  if (!m) throw new Error('uniforme sin el número del juego en su id: ' + u.id);
  return Number(m[1]);
}
/** La clave de la variante de un personaje que entra con «Solo el último uniforme»: sin uniformes, la base; con uniformes,
 *  el más nuevo. Se guarda hasta el próximo rebuild(). */
const _ULTIMO = new Map();
function ultimoUniforme (ch) {
  let k = _ULTIMO.get(ch.id);
  if (k) return k;
  if (!ch.uniforms.length) k = ch.id + '::base';
  else {
    const mejor = ch.uniforms.map(u => ({ u, ver: versionUniforme(u) }))
      .reduce((m, x) => !m || (cmpVersion(x.ver, m.ver) || numeroUniforme(x.u) - numeroUniforme(m.u)) > 0 ? x : m, null);
    k = ch.id + '::' + mejor.u.id;
  }
  _ULTIMO.set(ch.id, k);
  return k;
}
/** ¿Entra esta variante con «Solo el último uniforme»? */
function esUltimo (x) { return ultimoUniforme(x.ch) === x.key; }
/** Filas de la consulta en el orden elegido y con los filtros, una por trío de personajes: la
 *  primera en ese orden (el mejor uniforme de cada uno para ese orden) que pasa los filtros; con
 *  casillas de cobertura, la primera con ✓ en todas. Con tier lists, gana el trío mejor ubicado
 *  (suma de puestos); a igual puesto, más puntos para él; a igual puntaje, más strikers (desempatan);
 *  después, el mejor ubicado en tu lista de referencia. Los tríos descartados no van (o van solos, si
 *  se piden). Con «Solo el último uniforme», cada compañero con su uniforme más nuevo (esUltimo), y cuántas
 *  quedarían sin ese filtro: { filas, ocultos, sinUltimo (null sin el filtro) }. */
function vistaConsulta (q) {
  // Descartes en los que está él: los otros dos personajes de cada uno.
  const descartes = new Set(U.descartados.filter(d => d.includes(q.cid)).map(d => d.filter(c => c !== q.cid).join('|')));
  const clave = [ui.eqOrden, ui.eqExcluir.join(','), ui.eqCon, ui.eqCobertura.join(','), ui.eqUltimo, ui.eqVerDescartados,
                 [...descartes].join(',')].join('|');
  if (q.vista && q.vista.clave === clave) return q.vista;
  const ls = listasOrden(), ctx = contextoOrden();
  const pos = q.pool.map(x => ls.reduce((suma, l) => suma + puesto(l, x.key), 0));
  const ref = q.pool.map(x => rankIndex(x.key));
  const dpsCtx = ctx ? q.pool.map(x => rolEn(x, ctx).dps > 0) : null;
  // Con casillas de cobertura, el líder de cada fila, el de su tarjeta: en PvP y PvE, el del
  // contexto (sale de enContexto, acá abajo); si no, el de la sinergia (consultaCon).
  const cubre = ui.eqCobertura.length ? filtroCobertura(q, ui.eqCobertura) : null;
  const lider = cubre && (ctx ? new Uint8Array(q.n) : q.L);
  // Orden por una sola clave numérica por fila, de 64 bits: el orden nativo de un BigUint64Array es
  // varias veces más rápido que comparar de a pares. Cada parte entra en su lugar: si no entrara, el
  // orden saldría mal sin avisar. Sin contexto: puestos, puntos para él al revés, sus strikers al revés
  // (desempatan), referencia y fila, solo con los dos compañeros vinculados. En PvP y PvE: el puntaje
  // de contexto al revés (en centésimas: los pesos de la tabla de valor tienen decimales), los strikers
  // del trío al revés, los puestos, la referencia y la fila, si el trío entra, con cada compañero
  // vinculado o DPS de ese contexto. El liderazgo vincula con el líder de cada orden: sin contexto, el de
  // la sinergia; en PvP y PvE, el del contexto (vinculosFila). La clave son dos mitades de 31 bits: lo
  // que ordena primero y, abajo, la referencia y la fila.
  const claves = new BigUint64Array(q.n), vs = [q.v, null, null];
  const sirveEn = (f, i) => (f & 1 || dpsCtx[q.A[i]]) && (f & 2 || dpsCtx[q.B[i]]);
  let m = 0;
  for (let i = 0; i < q.n; i++) {
    const ps = pos[q.A[i]] + pos[q.B[i]], rf = ref[q.A[i]] + ref[q.B[i]];
    let pts, stk, tope;
    if (!ctx) {
      if (vinculosFila(q, i, q.L[i]) !== 3) continue;
      pts = q.P[i]; stk = q.S[i]; tope = 128;
    } else {
      // Antes de calcular el trío: ¿podría entrar con alguno de los tres de líder? En un trío con algún soporte que trae
      // algo que no se acumula, el vínculo por un soporte depende del líder: con cualquiera, el que puede (q.puede).
      const sv = q.svV || q.sv[q.A[i]] || q.sv[q.B[i]], a = q.A[i], b = q.B[i];
      const gs = sv ? (q.puede[a] ? 1 : 0) | (q.puede[b] ? 2 : 0) : q.G[i];
      if (!sirveEn(gs | (q.ld[a] || q.lv[a] ? 1 : 0) | (q.ld[b] || q.lv[b] ? 2 : 0), i)) continue;
      vs[1] = q.pool[a]; vs[2] = q.pool[b];
      const e = enContexto(vs, ctx);
      if (!e) continue;
      // El vínculo con el líder del contexto: si no es el de la sinergia y en el trío el soporte depende del líder, se cuenta con él,
      // salvo que no haga falta: si con el liderazgo y los DPS ya alcanza, la fila entra sea cual sea el vínculo por un soporte.
      const li = vs.indexOf(e.lider);
      const g = sv && li !== q.L[i] && (q.puede[a] || q.puede[b]) && !sirveEn(vinculosFila(q, i, li, 0), i) ? vinculosSoporte(vs, e.lider) : q.G[i];
      if (!sirveEn(vinculosFila(q, i, li, g), i)) continue;
      pts = Math.round(e.score * 100); stk = e.strikers; tope = 65536;
      if (lider) lider[i] = vs.indexOf(e.lider);
    }
    if (ps >= 4096 || pts < 0 || pts >= tope || stk >= 8 || rf >= 2048) throw new Error('orden de combinaciones fuera de rango: ' + [ps, pts, stk, rf]);
    const alto = ctx ? ((65535 - pts) * 8 + (7 - stk)) * 4096 + ps : (ps * 128 + (127 - pts)) * 8 + (7 - stk);
    claves[m++] = BigInt(alto) << 31n | BigInt(rf * 1048576 + i);
  }
  const ordenadas = claves.subarray(0, m).sort();
  const fuera = new Set(ui.eqExcluir), vistos = new Set(), filas = [];
  // Con «Solo el último uniforme», también las parejas que quedarían sin él (para decir cuántas quedan).
  const todas = ui.eqUltimo ? new Set() : null;
  let ocultos = 0, sinUltimo = 0;
  for (const k of ordenadas) {
    const i = Number(k & 0xFFFFFn);
    const a = q.pool[q.A[i]], b = q.pool[q.B[i]];
    if (fuera.has(a.cid) || fuera.has(b.cid) || (ui.eqCon && a.cid !== ui.eqCon && b.cid !== ui.eqCon)) continue;
    const pareja = a.cid < b.cid ? a.cid + '|' + b.cid : b.cid + '|' + a.cid;
    // Con casillas de cobertura, cada pareja va con su primera combinación de uniformes que las cumple.
    if (cubre && !cubre(i, lider[i])) continue;
    if (todas && !todas.has(pareja)) { todas.add(pareja); if (descartes.has(pareja) === ui.eqVerDescartados) sinUltimo++; }
    if (vistos.has(pareja) || (todas && !(esUltimo(a) && esUltimo(b)))) continue;
    vistos.add(pareja);
    const descartado = descartes.has(pareja);
    if (descartado) ocultos++;
    if (descartado === ui.eqVerDescartados) filas.push(i);
  }
  q.vista = { clave, filas, ocultos, sinUltimo: todas ? sinUltimo : null };
  return q.vista;
}
/** Un descarte: los tres personajes, en orden (vale para cualquier uniforme de cada uno). */
function trioDe (cids) { return cids.slice().sort(); }
function estaDescartado (cids) { const k = trioDe(cids).join('|'); return U.descartados.some(d => d.join('|') === k); }
function claveFavorito (keys) { return keys.slice().sort().join('|'); }
function esFavorito (keys) { const c = claveFavorito(keys); return U.favoritos.some(f => claveFavorito(f.members) === c); }
function estrella (keys) {
  const on = esFavorito(keys);
  return `<button class="btn sm icon estrella ${on ? 'on' : ''}" data-a="favorito" data-m="${keys.join(',')}"
    title="${h(t(on ? 'eq_fav_rm' : 'eq_fav_add'))}">${on ? '★' : '☆'}</button>`;
}
// Cobertura de un trío: lo que le dan al personaje sus compañeros, en cinco grupos (el ataque
// junta todas las categorías de ataque que le sirven).
const COBERTURA = [{ k: 'ataque', cats: CATEGORIAS.filter(c => c.ataque).map(c => c.k) },
  ...CATEGORIAS.filter(c => !c.ataque).map(c => ({ k: c.k, cats: [c.k] }))];
/** Los grupos en que la tarjeta muestra ✓: le llega algo de sus categorías, también si solo con
 *  un artefacto. En bits: el n, COBERTURA[n]. */
function gruposCubiertos (cob) {
  let bits = 0;
  COBERTURA.forEach((g, n) => { if (g.cats.some(c => c in cob)) bits |= 1 << n; });
  return bits;
}
/** Filtro de cobertura de vistaConsulta: (fila, líder) → ¿su tarjeta muestra ✓ en todos estos
 *  grupos? Líder: 0 él, 1 o 2 el compañero A o B de la fila, 3 ninguno. Como la cobertura es la
 *  suma de lo que le da cada integrante (aporte), se arma con lo de cada uno, calculado una vez
 *  con su liderazgo y sin él. */
function filtroCobertura (q, grupos) {
  const quiere = COBERTURA.reduce((bits, g, n) => grupos.includes(g.k) ? bits | 1 << n : bits, 0);
  const de = (a) => [gruposCubiertos(aporte(q.v, a, false)), gruposCubiertos(aporte(q.v, a, true))];
  const foco = de(q.v), pool = q.pool.map(de);
  return (i, li) => ((foco[li === 0 ? 1 : 0] | pool[q.A[i]][li === 1 ? 1 : 0] | pool[q.B[i]][li === 2 ? 1 : 0]) & quiere) === quiere;
}
function coberturaHtml (cob) {
  // ' *': solo le llega si el compañero lleva su artefacto.
  const nom = (c) => t('ct_' + c) + (c in cob && !cob[c] ? ' *' : '');
  const cubiertos = gruposCubiertos(cob);
  return `<div class="row cobertura">${COBERTURA.map((g, n) => {
    const cs = g.cats.filter(c => c in cob);
    const estado = !(cubiertos >> n & 1) ? 'no' : cs.some(c => cob[c]) ? 'si' : 'art';
    const nombre = g.k === 'ataque' ? t('cb_ataque') + (cs.length ? ': ' + cs.map(nom).join(', ') : '') : nom(g.k);
    return `<span class="tag cob ${estado}" ${cs.some(c => !cob[c]) ? `title="${h(t('cb_art'))}"` : ''}>${estado === 'no' ? '✗' : '✓'} ${h(nombre)}</span>`;
  }).join('')}</div>`;
}
/** De dónde salen los puntos de contexto de un trío (enContexto con detalle), en la ventana del «Por qué»: una parte del
 *  puntaje por renglón, con sus viñetas: los anti-mermas (en PvP), el liderazgo del líder (cada efecto y a quiénes les
 *  llega), los DPS con su fila, los soportes y bonos de equipo (de quién es cada soporte, con el enlace a su skill, y a
 *  quiénes les llega; cada bono) y los strikers, como desempate. Con los nombres cortos (el completo, en el title) y «a
 *  todos» si algo les llega a los tres. */
function detalleContexto (e, vs, ctx) {
  const nombre = nombreEn(vs), quien = (x) => nombreHtml(x, nombre), a = (ms) => aQuienesHtml(ms, vs, nombre);
  const partes = [], C = CONTEXTO[ctx];   // [rótulo (HTML), puntos o null, [viñetas (HTML)], con el «*» de un artefacto]
  if (C.requisito === 'anti_mermas') {
    const fuentes = new Map();
    // De cada uno, quién lo cubre: la fuente de anti-mermas que se le aplica (primeraAnti: lo propio, de sus skills o de su
    // soporte; el liderazgo del líder; o el soporte de otro, en el orden del equipo).
    vs.forEach(m => {
      const p = primeraAnti(m, vs, e.lider), clave = p.k === 'propio' ? 'cx_de_propio' : LIDERAZGOS.includes(p.k) ? 'cx_de_lid' : 'cx_de_sop';
      const k = clave + '|' + p.de.key;
      if (!fuentes.has(k)) fuentes.set(k, { p, clave, ms: [] });
      fuentes.get(k).ms.push(m);
    });
    partes.push([h(t('cx_anti')), null, [...fuentes.values()].map(f => `${h(t(f.clave)).replace('{x}', () => quien(f.p.de))
      .replace('{s}', () => h(f.p.k === 'propio' ? slotEs(f.p.x.sk.sl) : ''))} → ${a(f.ms)}`).concat(antiProbHtml(vs, nombre))]);
  }
  // Por stat que vale y activación: sus líneas (un liderazgo puede traer varias del mismo stat; cada una
  // con efectoSoporteTxt, que ya dice la activación), a quiénes llega y cuánto suma (su peso por cada uno). Las
  // de un liderazgo condicional cuentan la parte del condicional, y solo para quien no recibe el mismo stat de
  // uno permanente (cada stat cuenta una vez por integrante, la de más peso).
  // Uno que no se acumula suma si es el que se le aplica (como en ptsLiderazgo; la tabla de hoy no pesa ninguno).
  const grupos = new Map(), lleno = new Set(), slL = slotsDe(e.lider);
  slL.lid.forEach((x, n) => { for (const f of x.fx) {
    if (!C.vale.has(f.s)) continue;
    const k = f.s + '|' + (x.ac || '');
    const g = grupos.get(k) || { s: f.s, ac: x.ac, txt: [], ms: new Set(), no: new Map() };
    grupos.set(k, g);
    g.txt.push(efectoSoporteTxt(x, f) + srcTxt(x));
    vs.forEach(m => { if (!aplicaA(x, m) || !sirve(f, m)) return;
      if (!seAcumula(f)) { const p = fuenteQueSeAplica(m, f.s, vs, e.lider); if (!esLaFuente(p, e.lider, slL.lidK[n], x)) { g.no.set(m, [[f, p]]); return; } }
      g.ms.add(m); if (!x.ac) lleno.add(f.s + '|' + m.key); });
  } });
  const liderazgo = [...grupos.values()].map(g => {
    const ms = vs.filter(m => g.ms.has(m) && !(g.ac && lleno.has(g.s + '|' + m.key)));
    const pts = ms.length * C.peso[C.vale.get(g.s)] * (g.ac ? C.condicional : 1);
    return ms.length || g.no.size ? `${h(g.txt.join(' / ') + (g.ac ? ': ' + t('cx_lider_cond').replace('{p}', numTxt(C.condicional * 100)) : ''))} → ${
      a(ms)}${yaLoTienenHtml([...g.no], nombre)} ${ptsHtml(pts)}` : null;
  }).filter(Boolean);
  partes.push([h(t('cx_lider')).replace('{x}', () => quien(e.lider)), e.partes.lider, liderazgo.length ? liderazgo : [h(t('cx_lider_nada'))]]);
  const dps = vs.map((m, j) => ({ m, r: e.roles[j] })).filter(x => x.r.dps).map(({ m, r }) =>
    `${quien(m)} (${h(r.filas.filter(([l, fid]) => ROLES_LISTAS[ctx][l.id][fid][0] === 'dps')
      .map(([l, fid]) => `${listName(l)}: ${rowsOf(l).find(x => x.id === fid).label}`).join(', '))})`);
  partes.push([h(t('cx_dps')), e.partes.dps, dps]);
  // Cada soporte con a quiénes se les aplica y, atenuado, a quiénes les llega algo que ya tienen (con 0 si es lo único).
  if (e.sops.length || e.bonos.length) partes.push([h(t('cx_sinergia')), e.partes.sinergia, e.sops.map(x => `${quien(x.de)}: ${enlaceSkill(x)}${
      x.k === 'artifact' ? artPts(true) : ''} → ${a(x.a)}${yaLoTienenHtml(x.no, nombre)}${x.pts ? '' : ` <span class="muted pqrep">· ${h(t('rep_nada'))}</span>`}`)
    .concat(e.bonos.map(x => `${h(nombreBono({ b: x.b, integrantes: x.integrantes, i: 0 }, false))} → ${a(x.a)}`)), e.art]);
  // Los strikers no suman: se dicen como desempate, sin puntos.
  const st = strikersDe(vs, null);
  if (st.length) partes.push([desempateRotulo(st.length), null, st.map(x => strikerParHtml(x, nombre))]);
  return partesHtml(partes);
}
/** Los puntos de una línea del detalle de PvP o PvE: «(+2,5)». */
function ptsHtml (pts) { return `<span class="muted">(+${h(numTxt(pts))})</span>`; }
/** La nota de un orden de contexto (PvP o PvE): las reglas, con los pesos de la tabla de valor (MFF_VALOR). */
function notaContexto (ctx) {
  const C = CONTEXTO[ctx], listas = ctx === 'pvp' ? LISTAS_PVP : LISTAS_PVE;
  return t('cx_nota').replace('{c}', ctx === 'pvp' ? 'PvP' : 'PvE').replace('{l}', nombresListas(listas))
    .replace('{req}', C.requisito === 'anti_mermas'
      ? t('cx_req_anti').replace('{a}', VALOR.anti_mermas.map(trTxt).join(t('cx_o'))) : t('cx_req_no'))
    .replace('{stats}', C.liderazgo.map(x => trTxt(x.stat) + ' ' + numTxt(x.peso)).join(', '))
    .replace('{cond}', numTxt(C.condicional * 100)).replace('{dps}', numTxt(C.dps))
    .replace('{mejor}', listas.length > 1 ? t('cx_mejor_lista') : '')
    .replace('{sop}', numTxt(C.soporte)).replace('{bono}', numTxt(C.bono))
    + (VALOR.propuesta ? ' ' + t('cx_propuesta') : '');
}
function opcionHtml (val, txt, sel) { return `<option value="${h(val)}" ${val === sel ? 'selected' : ''}>${h(txt)}</option>`; }
function nombresListas (ids) { return ids.map(id => listName(listById(id))).join(' + '); }
/** El orden de las combinaciones: puntos para él, los contextos PvP y PvE, o una tier list. */
function ordenCombinacionesHtml () {
  return `<label>${h(t('eq_sort'))}
        <select data-a="eqOrden">
          ${opcionHtml('foco', t('eq_sort_foco'), ui.eqOrden)}
          ${opcionHtml('pvp', t('cx_orden').replace('{c}', 'PvP').replace('{l}', nombresListas(LISTAS_PVP)), ui.eqOrden)}
          ${opcionHtml('pve', t('cx_orden').replace('{c}', 'PvE').replace('{l}', nombresListas(LISTAS_PVE)), ui.eqOrden)}
          ${listasAgrupadas().map(gr => ({ k: gr.k, ls: gr.ls.filter(l => tipoLista(l) === 'personajes') })).filter(gr => gr.ls.length)
            .map(gr => `<optgroup label="${h(t(gr.k))}">${gr.ls.map(l => opcionHtml('lista:' + l.id, listName(l), ui.eqOrden)).join('')}</optgroup>`).join('')}
        </select></label>`;
}
function combinacionesHtml (v) {
  const cab = `<h3>${h(t('eq_new'))} ${ayudaHtml(t('eq_new_note') + ' ' + t('rep_regla') + ' ' + t('cb_note'))}</h3>`;
  const ctx = contextoOrden();
  // Sin función en el contexto, no hay lista: solo el aviso y el orden, para cambiarlo. Tampoco se
  // calcula la consulta.
  if (ctx && !tieneFuncion(v, ctx)) {
    return `<div class="section" id="combos">${cab}<div class="row eqfiltros">${ordenCombinacionesHtml()}</div>
      <p class="muted cxnota">${h(t('cx_sin_funcion_' + ctx).replace('{x}', fullLabel(v)).replace('{f}', filasFueraTxt(ctx))
        .replace('{l}', nombresListas(ctx === 'pvp' ? LISTAS_PVP : LISTAS_PVE)))}</p></div>`;
  }
  if (!CONSULTA || CONSULTA.clave !== v.key) {
    // La consulta tarda (más de un segundo con quien tiene un liderazgo para todos): primero
    // se pinta la pestaña con el aviso y recién después se calcula.
    if (ui.eqCalculando !== v.key) {
      ui.eqCalculando = v.key;
      requestAnimationFrame(() => setTimeout(() => { consultaCon(v); ui.eqCalculando = null; render(); volverAPosicion(); }, 0));
    }
    return `<div class="section" id="combos">${cab}<p class="muted">${h(t('eq_calc'))}</p></div>`;
  }
  const q = CONSULTA, { filas, ocultos, sinUltimo } = vistaConsulta(q), ls = listasOrden();
  const paginas = Math.max(1, Math.ceil(filas.length / POR_PAGINA));
  ui.eqPagina = Math.min(ui.eqPagina, paginas - 1);
  const personajes = CHARS.filter(c => c.id !== v.cid).sort((a, b) => a.name.localeCompare(b.name));
  const fila = (i) => {
    const vs = [v, q.pool[q.A[i]], q.pool[q.B[i]]], keys = vs.map(x => x.key);
    // En PvP y PvE, el líder y los puntos son los del contexto, y los de siempre (abajo) se cuentan con ese líder. De
    // dónde sale cada punto lo dice la ventana del «Por qué».
    const e = ctx ? enContexto(vs, ctx) : null, lider = e ? e.lider : liderDe(vs, null);
    const sc = synergy(vs, { foco: v, lider, soloPuntaje: true }), equipo = synergy(vs, { soloPuntaje: true, lider });
    return `<div class="card combo">
      <div class="combofila">
        ${estrella(keys)}${retratosEquipo(vs, v.key, lider)}
        <div class="combotx">
          <div>${h(vs.slice(1).map(fullLabel).join(' + '))}</div>
          <div class="combolider">${h(lider ? t('eq_leader').replace('{x}', fullLabel(lider)) : t('eq_no_leader'))}</div>
          ${coberturaHtml(cobertura(v, vs, lider))}
          ${ls.map(l => `<div class="muted">${h(listName(l))}: ${conLider(vs, lider).map(x => puestoHtml(l, x.key)).join(' · ')}</div>`).join('')}
        </div>
        ${ptsComboHtml(e, ctx, sc, equipo, e ? e.strikers : cuantosStrikers(vs, v))}
        ${botonArmar(conLider(vs, lider), '', '')}
        ${ui.eqVerDescartados
          ? `<button class="btn sm" data-a="restaurar" data-c="${vs.map(x => x.cid).join(',')}">${h(t('eq_restaurar'))}</button>`
          : `<button class="btn sm" data-a="descartar" data-c="${vs.map(x => x.cid).join(',')}" title="${h(t('eq_descartar_title'))}">${h(t('eq_descartar'))}</button>`}
      </div>
      ${porqueBoton('c|' + (ctx || '') + '|' + keys.join(','))}
    </div>`;
  };
  const numero = (n) => n.toLocaleString(LANG === 'es' ? 'es-AR' : 'en-US');
  const cuantos = (n, k) => t(n === 1 ? k + '_1' : k).replace('{n}', numero(n));
  return `<div class="section" id="combos">${cab}
    <div class="row eqfiltros">
      ${ordenCombinacionesHtml()}
      <label>${h(t('eq_con'))}
        <select data-a="eqCon">${opcionHtml('', t('eq_con_any'), ui.eqCon)}${personajes.map(c => opcionHtml(c.id, c.name, ui.eqCon)).join('')}</select></label>
      <label>${h(t('eq_excluir'))}
        <select data-a="eqExcluir">${opcionHtml('', t('eq_excluir_ph'), '')}${personajes.filter(c => !ui.eqExcluir.includes(c.id)).map(c => opcionHtml(c.id, c.name, '')).join('')}</select></label>
    </div>
    <div class="row" style="gap:6px;margin-bottom:10px"><div class="muted">${h(t('eq_comp'))}</div>
      <label class="chk" title="${h(t('eq_ultimo_t'))}"><input type="checkbox" data-a="eqUltimo"${ui.eqUltimo ? ' checked' : ''}> ${h(t('eq_ultimo'))}</label></div>
    ${ui.eqUltimo ? `<p class="muted cxnota ultnota">${h(t('eq_ultimo_nota').replace('{x}', fullLabel(v)))}</p>` : ''}
    <div class="row" style="gap:6px;margin-bottom:10px" title="${h(t('eq_cob_title'))}"><div class="muted">${h(t('eq_cob'))}</div>
      ${COBERTURA.map(g => `<label class="chk"><input type="checkbox" data-a="eqCobertura" data-g="${g.k}"${ui.eqCobertura.includes(g.k) ? ' checked' : ''}>
        ${h(g.k === 'ataque' ? t('cb_ataque') : t('ct_' + g.k))}</label>`).join('')}</div>
    ${ctx ? `<p class="muted cxnota">${h(notaContexto(ctx))}</p>` : ''}
    ${ui.eqExcluir.length ? `<div class="row" style="gap:6px;margin-bottom:10px">${ui.eqExcluir.map(cid =>
      `<button class="tag dim eqfuera" data-a="eqIncluir" data-cid="${h(cid)}" title="${h(t('eq_incluir'))}">${h(CHAR_BY_ID[cid].name)} ✕</button>`).join('')}</div>` : ''}
    <div class="row" style="justify-content:space-between;margin-bottom:10px">
      <span class="muted">${h((ui.eqVerDescartados ? cuantos(ocultos, 'eq_count_desc') : cuantos(filas.length, 'eq_count'))
        + (sinUltimo != null ? ' (' + t('eq_ultimo_de').replace('{n}', numero(sinUltimo)) + ')' : '')
        + (!ui.eqVerDescartados && ocultos ? ' · ' + cuantos(ocultos, 'eq_count_desc') : ''))}</span>
      ${ocultos || ui.eqVerDescartados ? `<button class="btn sm ${ui.eqVerDescartados ? 'primary' : ''}" data-a="eqVerDescartados">${h(ui.eqVerDescartados
        ? t('eq_ver_lista') : t('eq_ver_desc').replace('{n}', numero(ocultos)))}</button>` : ''}
    </div>
    ${filas.length ? filas.slice(ui.eqPagina * POR_PAGINA, (ui.eqPagina + 1) * POR_PAGINA).map(fila).join('')
                   : `<p class="muted">${h(t(ui.eqVerDescartados ? 'eq_none_desc' : 'eq_none_q'))}</p>`}
    ${pager(paginas, ui.eqPagina, 'eqPagina')}
  </div>`;
}
/** El resto: verificación entre fuentes y el retrato propio. */
function fichaFuentes (ch, v) {
  return `<div class="section" id="verif"><h3>${h(t('vf_title'))}</h3><div class="bloque">${usoVerificacion(ch, v)}</div></div>
  ${historialFicha(ch)}
  <div class="section"><h3>${h(t('d_portraits'))}</h3>
    <p class="muted" style="margin-bottom:10px">${h(t('d_portraits_note'))}</p>
    <div class="row">
      <label class="btn sm" style="cursor:pointer">${h(t('d_upload'))}<input type="file" accept="image/*" hidden data-a="upload" data-img="portrait-${v.id}"></label>
      ${U.images['portrait-' + v.id] ? `<button class="btn sm danger" data-a="clearImg" data-img="portrait-${v.id}">${h(t('d_revert_img'))}</button>` : ''}
    </div>
  </div>`;
}
/** Al cambiar de pestaña, el contenido arranca desde arriba (un poco debajo de la cabecera
 *  fija) si la página ya estaba más abajo. Sin animación: el contenido ya cambió. */
function irA (id) {
  const cab = document.querySelector('.fpest'), cuerpo = document.getElementById(id);
  if (!cab || !cuerpo) return;
  const destino = cuerpo.getBoundingClientRect().top + scrollY - document.querySelector('nav.topnav').offsetHeight - cab.offsetHeight - 14;
  if (scrollY > destino) window.scrollTo({ top: destino, behavior: 'instant' });
}

// ============================================================================
// HISTÓRICO: cada cambio de los personajes y de los modos de juego (#4) con el link a su nota. Lo arma
// scripts/historico.py (MFF_HISTORICO): las versiones del juego con su nombre y fecha (thanosvibs), las notas del foro oficial que van a cada una y
// los hechos: [clave, tipo, versión, nota, líneas de la nota en inglés, fecha]. La clave de una llegada es la de la
// variante (cid::base o cid::uniforme); la de un hecho de balance, la del personaje (las notas no dicen el uniforme); la
// de un hecho de modo, «modo:<id de MFF_MODOS>». Lo que no cierra entre las dos fuentes, en docs/HISTORICO.md.
// ============================================================================
const HISTORICO = window.MFF_HISTORICO;
const HI_TIPOS = ['personaje', 'uniforme', 't3', 'tp', 't4', 'balance', 'modo'];
/** El personaje de un hecho, o «modo:<id>» el de un modo (#4, datos de formato 12). */
function cidHecho (x) { return x[0].split('::')[0]; }
/** El nombre de un modo que lo abre en Modos. */
function modoLink (m) { return `<button class="objlink" data-a="verModo" data-id="${m.id}">${h(nombreModo(m))}</button>`; }
/** Los hechos de un modo (las secciones de las notas que lo nombran). */
const MODO_HI = 'modo:';
/** Para qué variante o personaje es un hecho: su nombre, y el botón que abre su ficha. */
function hechoQuien (x) {
  if (x[0].startsWith(MODO_HI)) {
    const m = MODOS.find(y => 'modo:' + y.id === x[0]);
    if (!m) throw new Error('el histórico nombra un modo que no está en MFF_MODOS: ' + x[0]);
    return modoLink(m);
  }
  const [cid, uid] = x[0].split('::');
  const v = variant(cid, uid || null);
  if (!v) throw new Error('el histórico nombra una variante que no está en el roster: ' + x[0]);
  const nom = uid ? fullLabel(v) : v.name;
  return `<button class="objlink" data-a="open" data-cid="${v.cid}" data-uid="${v.uid || ''}">${h(nom)}</button>`;
}
function notaLink (id) {
  const n = HISTORICO.notas[id];
  if (!n) throw new Error('el histórico cita una nota que no está en MFF_HISTORICO.notas: ' + id);
  return `<a href="${h(n[2])}" target="_blank" rel="noopener">${h(n[0].trim())}</a> <span class="muted">(${h(n[1])}${n[3] ? ', ' + h(t('hi_nota_err')) : ''})</span>${dudaHtml('nota', id)}`;
}
/** Un hecho dentro de la fila de su personaje: su tipo y, si la nota trae texto sobre él, el texto plegado (la primera
 *  línea a la vista). La nota misma va una vez, en la cabecera de la versión (#24: no se repite en cada hecho); acá
 *  solo si la versión tiene más de una, para decir de cuál sale, o si el hecho no tiene ninguna. */
function hechoHtml (x, variasNotas) {
  return `<span class="hihecho"><span class="tag dim">${h(t('hi_t_' + x[1]))}</span>
    ${x[3] != null ? (variasNotas ? `<span class="hinota">${notaLink(x[3])}</span>` : '') : (x[1] !== 'balance' ? `<span class="muted">${h(t('hi_sin_nota'))}</span>` : '')}
    ${x[4].length > 1 ? `<details><summary class="muted">${h(x[4][0])}</summary><ul class="hitexto" lang="en">${x[4].slice(1).map(l => `<li>${h(l)}</li>`).join('')}</ul></details>`
      : x[4].length ? `<span class="muted hitexto1" lang="en">${h(x[4][0])}</span>` : ''}</span>`;
}
/** Los grupos del histórico, del más nuevo al más viejo: una versión (con sus notas) o una nota sin versión, con sus
 *  hechos filtrados. */
function gruposHistorico (filtro) {
  const porV = new Map(), sinV = new Map();
  for (const x of HISTORICO.hechos) {
    if (!filtro(x)) continue;
    if (x[2] != null) { if (!porV.has(x[2])) porV.set(x[2], []); porV.get(x[2]).push(x); }
    else { if (!sinV.has(x[3])) sinV.set(x[3], []); sinV.get(x[3]).push(x); }
  }
  const out = HISTORICO.versiones.filter(v => porV.has(v[0])).map(v => ({ fecha: v[2], v, hechos: porV.get(v[0]) }));
  for (const [id, hs] of sinV) out.push({ fecha: HISTORICO.notas[id][1], nota: id, hechos: hs });
  return out.sort((a, b) => a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0);
}
/** Una versión (o una nota sin versión), plegada (#24): a la vista su número, su nombre, su fecha y cuántos hechos de
 *  cada tipo trae; al abrirla, sus notas (una vez) y una fila por personaje con sus hechos. La primera va abierta. */
function grupoHistoricoHtml (g, conQuien, abierta) {
  const orden = (x) => HI_TIPOS.indexOf(x[1]);
  const notas = g.v ? g.v[3] : [g.nota], varias = notas.length > 1;
  const porQuien = new Map();
  for (const x of g.hechos.slice().sort((a, b) => orden(a) - orden(b))) { if (!porQuien.has(x[0])) porQuien.set(x[0], []); porQuien.get(x[0]).push(x); }
  const cuenta = HI_TIPOS.map(k => [k, g.hechos.filter(x => x[1] === k).length]).filter(([, n]) => n);
  const cab = g.v ? `<b>${h(g.v[0])}</b> · ${h(g.v[1])} · <span class="muted">${h(g.v[2])}</span>`
    : `<span class="muted">${h(t('hi_nota_sin_v').replace('{d}', HISTORICO.ventana))}</span>`;
  return `<details class="hiversion"${abierta ? ' open' : ''}><summary class="hicab"><span>${cab}</span>
      <span class="hicuenta">${cuenta.map(([k, n]) => `<span class="tag dim">${h(t('hi_t_' + k))} ${n}</span>`).join('')}</span></summary>
    ${notas.length ? `<div class="hinotas">${notas.map(notaLink).join('<br>')}</div>` : ''}
    <div class="hifilas">${[...porQuien.values()].map(hs => `<div class="hifila">${conQuien ? `<div class="hiquien">${hechoQuien(hs[0])}</div>` : ''}
      <div class="hihechos">${hs.map(x => hechoHtml(x, varias)).join('')}</div></div>`).join('')}</div></details>`;
}
function renderHistorico () {
  const pj = ui.hiPj, tipo = ui.hiTipo;
  const grupos = gruposHistorico(x => (!pj || cidHecho(x) === pj) && (tipo === 'todos' || x[1] === tipo));
  const personajes = CHARS.slice().sort((a, b) => a.name.localeCompare(b.name));
  return `<div class="page-head"><div><h1>${h(t('hi_title'))} ${ayudaHtml(t('hi_note'))}</h1></div></div>
    <div class="row" style="gap:10px;margin-bottom:12px;flex-wrap:wrap">
      <label class="hipj" data-rec="hi-pj">${h(t('hi_pj'))} <select data-a="hiPj">${opcionHtml('', t('hi_pj_todos'), pj)}
        <optgroup label="${h(t('hi_pj_modos'))}">${MODOS.slice().sort((a, b) => nombreModo(a).localeCompare(nombreModo(b))).map(m => opcionHtml(MODO_HI + m.id, nombreModo(m), pj)).join('')}</optgroup>
        <optgroup label="${h(t('hi_pj_pjs'))}">${personajes.map(c => opcionHtml(c.id, c.name, pj)).join('')}</optgroup></select></label>
      <div class="seg" data-rec="hi-tipo">${['todos'].concat(HI_TIPOS).map(k => `<button class="${tipo === k ? 'on' : ''}" data-a="hiTipo" data-v="${k}">${h(t(k === 'todos' ? 'hi_t_todos' : 'hi_t_' + k))}</button>`).join('')}</div>
    </div>
    <p class="muted">${h(t('hi_cuenta').replace('{n}', grupos.length))}</p>
    ${grupos.length ? grupos.slice(0, ui.hiN).map((g, i) => grupoHistoricoHtml(g, true, i === 0)).join('') : `<p class="muted">${h(t('hi_vacio'))}</p>`}
    ${grupos.length > ui.hiN ? `<button class="btn" data-a="hiMas">${h(t('hi_mas'))}</button>` : ''}`;
}
/** El bloque «Historial» de un modo (#4): las versiones más recientes cuyas notas hablan de él, con el link al Histórico. */
const HI_MODO_N = 5;
function historialModo (m) {
  const grupos = gruposHistorico(x => x[0] === MODO_HI + m.id);
  return `<div class="bloque">
    ${grupos.length ? `<p class="muted">${h(t('hi_modo_mas').replace('{n}', Math.min(HI_MODO_N, grupos.length)).replace('{t}', grupos.length))}</p>`
      + grupos.slice(0, HI_MODO_N).map((g, i) => grupoHistoricoHtml(g, false, i === 0)).join('') : `<p class="muted">${h(t('hi_vacio'))}</p>`}
    <p><button class="btn sm" data-a="goHistorico" data-cid="${MODO_HI + m.id}">${h(t('hi_modo_ver'))}</button></p></div>`;
}
/** El bloque «Historial» de la ficha: lo del personaje, de lo más nuevo a lo más viejo, con el link al Histórico. */
function historialFicha (ch) {
  const grupos = gruposHistorico(x => cidHecho(x) === ch.id);
  return `<div class="section" id="historial"><h3>${h(t('hi_ficha'))}</h3>
    ${grupos.length ? grupos.map((g, i) => grupoHistoricoHtml(g, true, i === 0)).join('') : `<p class="muted">${h(t('hi_vacio'))}</p>`}
    <p><button class="btn sm" data-a="goHistorico" data-cid="${ch.id}">${h(t('hi_ficha_ver'))}</button></p></div>`;
}

// ============================================================================
// GLOSARIO
// El glosario de skills del juego (scripts/contenido/glosario.json): qué dice cada término y lo
// que el inglés traduce distinto del coreano, que es el original. Y todos los efectos del catálogo,
// por grupo, con sus lecturas de PvE y de PvP, a quién le sirven y cómo aparecen en las skills.
// ============================================================================
/** Para buscar: sin tildes ni mayúsculas. */
function plano (s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
function nombreGl (x) { return LANG === 'es' ? x.es : x.en; }
/** Los otros nombres de un término: el inglés (si la app está en español y es distinto) y el coreano. */
function otrosNombresGl (x) { return [LANG === 'es' && x.en !== x.es ? x.en : '', x.ko].filter(Boolean); }
function enlaceGl (destino, texto, titulo) {
  return `<a href="#${destino}" class="tag ghost" data-a="irGlos" data-ay="gl" data-v="${destino}"${titulo && !U.prefs.ayuda ? ` title="${h(titulo)}"` : ''}>${h(texto)}</a>`;
}
/** Con el Glosario a la vista, lleva a una entrada (gl-<término> o ef-<efecto>): su pestaña, los plegados que la contienen
 *  abiertos y la marca un momento. Si la búsqueda la deja afuera, se vacía para que aparezca (sin volver a poner el foco en
 *  la búsqueda: en el celular abriría el teclado). */
function irAGlosario (id) {
  const tab = id.startsWith('ef-') ? 'app' : 'juego';
  if (ui.glTab !== tab) { ui.glTab = tab; render(); }
  if (!document.getElementById(id)) { ui.glBusca = ''; ui.focusSearch = false; render(); }
  const destino = document.getElementById(id);
  if (!destino) throw new Error('el Glosario no tiene ' + id);
  for (let x = destino; x; x = x.parentElement.closest('details')) if (x.tagName === 'DETAILS') x.open = true;
  destino.scrollIntoView({ behavior: 'smooth', block: 'start' });
  destino.classList.add('glfoco');
  setTimeout(() => destino.classList.remove('glfoco'), 1600);
}
/** Un término del juego, plegado (#24): a la vista sus nombres, lo que dice en una línea y sus marcas (el inglés
 *  difiere, lo da un C.T.P.); al abrirlo, el texto entero, lo que el inglés traduce distinto, qué C.T.P. lo da y de
 *  qué opción sale, la nota y a qué efectos del catálogo corresponde. */
function terminoGl (x, errores) {
  const otros = otrosNombresGl(x).join(' · ');
  return `<details class="glitem" id="gl-${x.id}">
    <summary><span class="glnom"><b>${h(nombreGl(x))}</b><span class="muted">${h(otros)}</span></span>
      <span class="glcorto">${h(bi(x.que))}</span>
      <span class="glmarcas">${x.difiere ? `<span class="tag solid gldif">${h(t('gl_difiere_tag'))}</span>` : ''}${dudaTag('glosario', x.id)}
        ${x.ctp ? `<span class="tag dim">C.T.P.</span>` : ''}
        ${x.falta ? `<span class="tag dim">${h(t('gl_falta_' + x.falta))}</span>` : ''}</span></summary>
    <div class="glcuerpo">
    <p>${h(bi(x.que))}</p>
    ${x.difiere ? `<div class="gldifbox"><b>${h(t('gl_en_ko'))}</b> ${h(bi(x.difiere))}
      ${x.error ? `<div class="row">${enlaceGl('gle-' + x.error, bi(errores[x.error].titulo))}</div>` : ''}</div>` : ''}
    ${dudaCaja('glosario', x.id)}
    ${x.ctp ? `<div class="muted">${h(t('gl_lo_da'))} ${x.ctp.map(c => `${h(ctpNomCorto(CTPS.find(k => k.id === c.id)))} (<span title="${
      h(t('gl_op_' + c.opcion + '_t'))}">${h(t('gl_op_' + c.opcion))}</span>)`).join(', ')}</div>` : ''}
    ${x.nota ? `<div class="muted">${h(bi(x.nota))}</div>` : ''}
    ${x.efectos.length ? `<div class="row"><span class="muted">${h(t('gl_en_catalogo'))}</span>${
      x.efectos.map(id => enlaceGl('ef-' + id, bi(GL_DE[id].e))).join('')}</div>` : ''}
    <div class="fuentes">${fuentesHtml(x.fuente)}</div></div>
  </details>`;
}
/** Los errores del inglés que se repiten, con sus términos, y las otras diferencias: plegados, con cuántos son. */
function erroresGl () {
  const otras = GLOSARIO.terminos.filter(x => x.difiere && !x.error);
  return `<details class="glerrs"><summary>${h(t('gl_errores_sum').replace('{n}', GLOSARIO.errores.length).replace('{m}', otras.length))}</summary>
    ${GLOSARIO.errores.map(e => `<div class="glerr" id="gle-${e.id}"><b>${h(bi(e.titulo))}</b><p>${h(bi(e.texto))}</p>
      <div class="row">${GLOSARIO.terminos.filter(x => x.error === e.id).map(x => enlaceGl('gl-' + x.id, nombreGl(x))).join('')}</div></div>`).join('')}
    <h4 class="glh4">${h(t('gl_otras'))}</h4>
    ${otras.map(x => `<div class="glotra">${enlaceGl('gl-' + x.id, nombreGl(x))} ${h(bi(x.difiere))}</div>`).join('')}
  </details>`;
}
/** Un efecto del catálogo, plegado: a la vista su nombre, el inglés y los términos del juego que le corresponden; al
 *  abrirlo, sus lecturas de PvE y de PvP, su nota, a quién le sirve, si se suma, su tope y con qué etiquetas aparece. */
function efectoGl (e) {
  const d = GL_DE[e.id];
  return `<details class="glitem glef" id="ef-${e.id}">
    <summary><span class="glnom"><b>${h(bi(e))}</b>${LANG === 'es' ? `<span class="muted">${h(e.en)}</span>` : ''}</span>
      <span class="glcorto">${h(t('gl_le_sirve'))} ${h(minuscula(bi(CATALOGO.sirve[e.sirve])))}</span>
      <span class="glmarcas">${dudaTag('efecto', e.id)}${resumenAcumula(d)}${d.terminos.map(x => `<span class="tag ghost" title="${h(t('gl_termino'))}">${h(nombreGl(x))}</span>`).join('')}</span></summary>
    <div class="glcuerpo">
    ${dudaCaja('efecto', e.id)}
    ${d.terminos.length ? `<div class="row">${d.terminos.map(x => enlaceGl('gl-' + x.id, nombreGl(x) + ' · ' + x.ko, t('gl_termino'))).join('')}</div>` : ''}
    ${lecturasAn(e.pve, e.pvp)}
    ${e.nota ? `<div class="muted annota">${h(bi(e.nota))}</div>` : ''}
    ${leSirveEfectoHtml(e, (r, x) => `<div class="muted annota">${r} ${x}</div>`)}
    ${acumulaEfectoHtml(e, (r, x) => `<div class="muted annota">${r} ${x}</div>`)}
    ${topeEfectoHtml(e, (r, x) => `<div class="muted annota">${r} ${x}</div>`)}
    ${d.etiquetas.length ? `<div class="glet"><span class="muted">${h(t('gl_en_skills'))}</span>${
      d.etiquetas.map(i => `<span class="tag dim">${h(txt('ab', i))}</span>`).join('')}</div>` : ''}</div>
  </details>`;
}
/** La marca corta de si se suma o cuenta una vez y del tope, para la línea del efecto; nada si sus stats no coinciden
 *  (el detalle lo dice uno por uno). */
function resumenAcumula (d) {
  const sts = d.stats;
  if (!sts.length) return '';
  const a = CATALOGO.soporte[sts[0]].acumula, iguales = sts.every(st => CATALOGO.soporte[st].acumula === a);
  const topes = sts.flatMap(topesDe);
  return `${iguales ? `<span class="tag dim">${h(t(a ? 'gl_se_suma' : 'gl_una_vez_corto'))}</span>` : ''}${
    topes.length ? `<span class="tag dim">${h(t('gl_tope_corto'))} ${h(topeTxt(topes[0], false))}</span>` : ''}`;
}
// GLOSARIO EN DOS PESTAÑAS (#24): lo que es del juego (sus 44 términos) separado de lo que es
// de la app (su catálogo de efectos, por grupo). Cada entrada a la vista en una línea, con el detalle plegado. La
// búsqueda vale para las dos y dice cuántas hay en la otra.
function renderGlosario () {
  const q = plano(ui.glBusca.trim());
  const pasa = (...nombres) => !q || nombres.some(n => plano(n).includes(q));
  const terminos = GLOSARIO.terminos.filter(x => pasa(x.es, x.en, x.ko));
  const efectos = CATALOGO.efectos.filter(e => { const d = GL_DE[e.id];
    return pasa(e.es, e.en, ...d.terminos.flatMap(x => [x.es, x.en, x.ko]), ...d.etiquetas.flatMap(i => [fila('ab', i).en, txt('ab', i)])); });
  const errores = Object.fromEntries(GLOSARIO.errores.map(e => [e.id, e]));
  const juego = ui.glTab === 'juego', aca = juego ? terminos.length : efectos.length, otra = juego ? efectos.length : terminos.length;
  return `<div class="page-head"><div><h1>${h(t('gl_title'))} ${ayudaHtml(t('gl_note'))}</h1></div></div>
    <div class="row glbusca"><div class="search"><input id="q" placeholder="${h(t('gl_busca'))}" value="${h(ui.glBusca)}" data-a="glBusca"></div>
      <div class="seg gltabs" role="tablist">
        <button class="${juego ? 'on' : ''}" role="tab" aria-selected="${juego}" data-a="glTab" data-v="juego">${h(t('gl_tab_juego').replace('{n}', terminos.length))}</button>
        <button class="${juego ? '' : 'on'}" role="tab" aria-selected="${!juego}" data-a="glTab" data-v="app">${h(t('gl_tab_app').replace('{n}', efectos.length))}</button>
      </div>
      ${q && otra ? `<span class="muted">${h(t('gl_en_otra').replace('{n}', otra))}</span>` : ''}</div>
    ${!aca ? `<div class="empty"><div>${h(t('gl_nada'))}</div></div>` : ''}
    ${juego ? `${q ? '' : erroresGl()}
      ${terminos.length ? `<div class="section"><h3>${h(t('gl_terminos'))} ${ayudaHtml(t('gl_terminos_nota').replace('{n}', GLOSARIO.terminos.length))}</h3>
        <div class="gllista">${terminos.map(x => terminoGl(x, errores)).join('')}</div></div>` : ''}`
    : `<p class="glaviso">${h(t('gl_app_aviso'))}</p>
      ${efectos.length ? `<div class="section"><h3>${h(t('gl_efectos'))} ${ayudaHtml(t('gl_efectos_nota'))}</h3>
      ${CATALOGO.grupos.filter(g => efectos.some(e => e.grupo === g.id)).map(g => `<div class="glgrupo">
        <div class="angh"><b>${h(bi(g))}</b> <span class="muted">${h(bi(g.que))}</span>
          ${g.pve || g.pvp ? `<details class="ayuda"><summary title="${h(t('ay_label'))}" aria-label="${h(t('ay_label'))}">?</summary><div class="ayudatx">${lecturasAn(g.pve, g.pvp)}</div></details>` : ''}</div>
        <div class="gllista">${efectos.filter(e => e.grupo === g.id).map(efectoGl).join('')}</div>
      </div>`).join('')}</div>` : ''}`}`;
}

// ============================================================================
// GUÍA: una guía corta de progreso y rutina, enlazada a las secciones de la app en vez de un texto largo.
// Para quien abre la app sin conocer el juego a fondo o vuelve después de un tiempo: un tema por pestaña (la sub-barra de
// Objetos, que hace de índice), cada uno con sus bloques de puntos. Cada parte de un punto dice qué es (k): un dato (con
// sus fuentes), el criterio de alguien (thanosvibs o la app), un hecho que solo da mffguide.fyi (sin confirmar), dos
// fuentes que no coinciden (≠, con las dos) o qué hace la app; el orden de armado y los topes salen de MFF_GUIA (los de la
// hoja de ruta y la calculadora de la ficha). Los textos son de MFF_GUIA_CORTA (scripts/contenido/guia_corta.json, que
// valida scripts/guia_corta.py). Cada enlace (guiaIr) lleva a lo que la app ya tiene, en una entrada nueva del historial:
// «Atrás» vuelve a la Guía, a la misma altura.
// ============================================================================
function guiaCabHtml () {
  return subBarraHtml(t('nav_guia'), GUIA_CORTA.temas.map(x => ({ k: x.id, txt: bi(x), attrs: `data-a="guiaTab" data-v="${x.id}"` })), ui.guiaTab, true);
}
function renderGuia () {
  const tm = GUIA_CORTA.temas.find(x => x.id === ui.guiaTab);
  if (!tm) throw new Error('tema de la Guía desconocido: ' + ui.guiaTab);
  return `<div class="guia">
    <div class="page-head"><div><h1>${h(bi(tm))}</h1></div></div>
    <p class="glaviso" data-rec="guia-marcas">${h(t('gu_marcas'))}</p>
    ${tm.bloques.map(b => `<div class="section guiabloque" id="gu-${b.id}"><h3>${h(bi(b))}</h3>
      <div class="gllista">${b.items.map(guiaItemHtml).join('')}</div></div>`).join('')}</div>`;
}
function modoDeGuia (id) {
  const m = MODOS.find(x => x.id === id);
  if (!m) throw new Error('la Guía nombra un modo que no está: ' + id);
  return m;
}
/** Un punto: su título (el del modo, si es de un modo), sus partes y sus enlaces (el del modo primero). */
function guiaItemHtml (it) {
  const ir = (it.modo ? [{ a: 'modo', id: it.modo }] : []).concat(it.ir || []);
  return `<div class="guiaitem" id="gu-${it.id}"><div class="guiatit">${h(it.modo ? nombreModo(modoDeGuia(it.modo)) : bi(it))}</div>
    ${it.partes.map(guiaParteHtml).join('')}
    ${ir.length ? `<div class="guiair">${ir.map(guiaEnlaceHtml).join('')}</div>` : ''}</div>`;
}
/** La marca de cada tipo de parte: qué es y, en un criterio, de quién. */
function guiaMarca (k, de) {
  if (k === 'dato') return `<span class="tag dim" title="${h(t('gu_k_dato_t'))}">${h(t('gu_k_dato'))}</span>`;
  if (k === 'criterio') return `<span class="tag ghost guiacrit" title="${h(t('gu_k_criterio_t'))}">${h(t('gu_k_criterio').replace('{x}', t('gu_de_' + de)))}</span>`;
  if (k === 'mg') return `<span class="tag dim propio" title="${h(t('gu_k_mg_t'))}">${h(t('gu_k_mg'))}</span>`;
  if (k === 'dif') return `<span class="tag solid dudatag" title="${h(t('gu_k_dif_t'))}">${h(t('gu_k_dif'))}</span>`;
  if (k === 'app') return `<span class="tag dim">${h(t('gu_k_app'))}</span>`;
  throw new Error('parte de la Guía de un tipo desconocido: ' + k);
}
function guiaParteHtml (p) {
  if (p.k === 'orden') {
    const O = GUIA.orden_build;
    return `<div class="guiap">${guiaMarca('criterio', 'thanosvibs')} ${fuentesHtml(O.fuente, GUIA_CORTA.fuentes_cortas)}
      <ol class="guiaol">${O.pasos.map(x => `<li>${h(bi(x))}</li>`).join('')}</ol></div>`;
  }
  if (p.k === 'topes') {
    const T2 = GUIA.topes, con = T2.items.filter(x => x.tope != null), sin = T2.items.filter(x => x.tope == null).flatMap(x => x.stats);
    return `<div class="guiap">${guiaMarca('dato')} ${fuentesHtml(T2.fuente, GUIA_CORTA.fuentes_cortas)}
      <ul class="guiaol">${con.map(x => `<li>${h(x.stats.map(statNom).join(', '))}: <b>${x.tope}%</b>${
        x.base ? ` <span class="muted">(${h(t('cap_base').replace('{n}', x.base))})</span>` : ''}</li>`).join('')}
        <li>${h(t('cap_none'))} ${h(sin.map(statNom).join(', '))}.</li></ul></div>`;
  }
  const cap = p.cap ? ` title="${h(t('gu_cap').replace('{c}', p.cap))}"` : '';
  return `<p class="guiap"${cap}>${guiaMarca(p.k, p.de)} ${h(bi(p))} ${fuentesHtml(p.fuente, GUIA_CORTA.fuentes_cortas)}</p>`;
}
/** Adónde lleva un enlace de la Guía, en palabras (el nombre de lo que abre, como lo dice la app). */
function guiaDestino (d) {
  const cuenta = (tab) => t('nav_cuenta') + ' › ' + t('cu_tab_' + tab);
  switch (d.a) {
    case 'modo': return t('nav_modes') + ' › ' + nombreModo(modoDeGuia(d.id));
    case 'objetos': return t('nav_objetos') + ' › ' + t('ob_tab_' + d.tab);
    case 'cuenta': return cuenta(d.tab);
    case 'plan': return cuenta('plan') + ' · ' + nombreModo(modoDeGuia(Object.keys(PLAN_DE_MODO).find(k => PLAN_DE_MODO[k] === d.modo)));
    case 'ficha': { const v = variant(d.pj, null);
      if (!v) throw new Error('la Guía lleva a la ficha de un personaje que no está: ' + d.pj);
      return v.name + ' › ' + t('ft_' + d.tab); }
    case 'glosario': { const x = d.id.startsWith('ef-') ? CATALOGO.efectos.find(e => 'ef-' + e.id === d.id) : GLOSARIO.terminos.find(e => 'gl-' + e.id === d.id);
      if (!x) throw new Error('la Guía lleva a una entrada del glosario que no está: ' + d.id);
      return t('nav_glossary') + ' › ' + (d.id.startsWith('ef-') ? bi(x) : nombreGl(x)); }
    case 'vista': return t({ tierlist: 'nav_tierlists', roster: 'nav_roster' }[d.v]);
    case 'recorrido': return d.area === '*' ? t('rc_completo') : t('rc_btn') + ' · ' + t('rc_area_' + d.area);
  }
  throw new Error('enlace de la Guía de un tipo desconocido: ' + d.a);
}
function guiaEnlaceHtml (d) {
  return `<button class="objlink" data-a="guiaIr" data-ir="${h(JSON.stringify(d))}">→ ${h(guiaDestino(d))}</button>`;
}
/** Sigue un enlace de la Guía. Lo que abre es otro lugar (anotarLugar lo anota): «Atrás» vuelve a la Guía. */
/** Abre un plegado de la página y lo lleva a la vista. */
function abrirDetalle (id) { const x = document.getElementById(id); x.open = true; irAlTope(x); }
/** Lleva un elemento a la vista, debajo de lo que queda fijo arriba (scrollIntoView lo deja tapado por la barra). */
function irAlTope (el) {
  const pest = document.querySelector('.fpest');
  window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - document.querySelector('nav.topnav').offsetHeight - (pest ? pest.offsetHeight : 0) - 14, behavior: 'instant' });
}
function irDesdeGuia (d) {
  Object.assign(ui, { focusSearch: false, movil: 'centro' });
  switch (d.a) {
    case 'modo': modoDeGuia(d.id); Object.assign(ui, { view: 'modos', modoAbierto: d.id }); break;
    case 'objetos': if (!OBJ_TABS.includes(d.tab)) throw new Error('Objetos no tiene la pestaña ' + d.tab);
      Object.assign(ui, { view: 'objetos', objTab: d.tab, objVer: null, crAviso: null }); break;
    case 'cuenta': if (!CUENTA_TABS.includes(d.tab)) throw new Error('Mi cuenta no tiene la pestaña ' + d.tab);
      if (d.tab === 'equipos') ui.view = 'teams'; else Object.assign(ui, { view: 'cuenta', cuentaTab: d.tab }); break;
    case 'plan': if (!Object.values(PLAN_DE_MODO).includes(d.modo)) throw new Error('el planificador no tiene el modo ' + d.modo);
      Object.assign(ui, { view: 'cuenta', cuentaTab: 'plan' }); if (ui.plan.modo !== d.modo) planCambia({ modo: d.modo }); break;
    case 'ficha': if (!FICHA_TABS.includes(d.tab) || !CHAR_BY_ID[d.pj]) throw new Error('la Guía lleva a una ficha que no está: ' + d.pj + ' › ' + d.tab);
      ui.fichaTab = d.tab; abrirFicha(d.pj, null); return;
    case 'glosario': ui.view = 'glosario'; render(); irAGlosario(d.id); return;
    case 'vista': if (!['tierlist', 'roster'].includes(d.v)) throw new Error('la Guía lleva a una vista que no está: ' + d.v);
      Object.assign(ui, { view: d.v, charId: null }); break;
    case 'recorrido': empezarRecorrido(d.area === '*' ? RECORRIDO.map(tr => tr.k) : [d.area]); return;
    default: throw new Error('enlace de la Guía de un tipo desconocido: ' + d.a);
  }
  render(); window.scrollTo({ top: 0, behavior: 'instant' });   // sin la animación de html{scroll-behavior}: «Atrás» en medio la arrastraba
}

// ============================================================================
// OBJETOS: C.T.P., ISO-8, Bendiciones de Odín, Emblemas, J.A.R.V.I.S. y Cromos, con todo su detalle.
// Una sola sección del juego para el equipamiento («Objetos», como el glosario de objetos del juego, que los nombra a
// todos), con una pestaña por sistema (OBJ_TABS) y la sub-barra de Mi cuenta (subBarraHtml). Cada pestaña es de consulta:
// la lista entera, búsqueda y filtros, y cada elemento plegado en una línea (las entradas del Glosario) con su detalle,
// sus valores donde la fuente los da y su fuente. Los datos: MFF_CTPS (el detalle de cada C.T.P.) y MFF_OBJETOS
// (scripts/objetos.py); Cromos es su propia sección, adentro tal cual. Lo que nombra un C.T.P. o un set de ISO-8
// en otro lado de la app (la ficha, Modos, Alliance Battle) lleva a su detalle acá (verObj).
// ============================================================================
const OBJ = window.MFF_OBJETOS;
const OBJ_TABS = ['ctp', 'iso', 'odin', 'emblemas', 'jarvis', 'cromos'];
const CTP_GRADOS = ['normal', 'poderoso', 'brillante'];
// Los filtros de Objetos que cambia un chip o un desplegable (obFiltro): la clave de ui de cada uno.
const OB_FILTROS = ['ctpGrupo', 'ctpGrado', 'isoStat', 'isoPiezas', 'odinStat', 'odinColor', 'emCol', 'emRar', 'emTipo', 'emStat', 'jvCat'];
const OB_BUSCAS = ['ctpBusca', 'isoBusca', 'odinBusca', 'emBusca', 'jvBusca'];
function objetosCabHtml () {
  const n = { ctp: CTPS.length, iso: OBJ.iso.sets.length, odin: OBJ.odin.bendiciones.length, emblemas: OBJ.emblemas.emblemas.length,
              jarvis: OBJ.jarvis.chips.length, cromos: CROMOS.cromos.length };
  return subBarraHtml(t('nav_objetos'), OBJ_TABS.map(k => ({ k, txt: t('ob_tab_' + k), n: n[k], attrs: `data-a="objTab" data-v="${k}"` })),
    ui.objTab, true);
}
function renderObjetos () {
  const cuerpo = { ctp: objCtps, iso: objIso, odin: objOdin, emblemas: objEmblemas, jarvis: objJarvis, cromos: renderCromos }[ui.objTab];
  if (!cuerpo) throw new Error('apartado de Objetos desconocido: ' + ui.objTab);
  return cuerpo();
}
/** El nombre de un stat de Objetos (MFF_OBJETOS.stats), en el idioma activo. */
function statObj (k) {
  const n = OBJ.stats[k];
  if (!n) throw new Error('stat de Objetos sin nombre: ' + k);
  return n[LANG];
}
/** Un elemento de una lista de Objetos, plegado en una línea como las entradas del Glosario: el nombre, lo corto (se
 *  oculta al abrir y en el celular), las marcas y el detalle. Abierto si es el que se pidió ver desde otro lado (ui.objVer). */
function objItem (id, nom, corto, marcas, cuerpo) {
  return `<details class="glitem objitem" id="${id}"${ui.objVer === id ? ' open' : ''}>
    <summary><span class="glnom"><span class="objnom">${nom}</span></span><span class="glcorto">${corto}</span><span class="glmarcas">${marcas}</span></summary>
    <div class="glcuerpo">${cuerpo}</div></details>`;
}
/** La cabecera de una pestaña: el título con su «?», la búsqueda (q: la clave de ui), extra (el filtro por lo que da) y
 *  cuántos se ven de cuántos. */
function objCabeza (titulo, nota, q, n, total, extra) {
  return `<div class="page-head"><div><h1>${h(titulo)} ${ayudaHtml(nota)}</h1></div></div>
    <div class="row glbusca">
      <div class="search"><input id="q" placeholder="${h(t('ob_busca'))}" value="${h(ui[q])}" data-a="${q}"></div>${extra || ''}
      <span class="count">${h(t('ob_n').replace('{n}', n).replace('{total}', total))}</span>
    </div>`;
}
/** Un grupo de filtros como chips (los de Cromos): k, la clave de ui; ops, [valor, texto]. */
function objChips (lbl, k, ops) {
  return `<div class="filtergroup"><div class="lbl">${h(lbl)}</div><div class="row">${ops.map(([v, n]) =>
    `<button class="chip ${ui[k] === v ? 'on' : ''}" data-a="obFiltro" data-k="${k}" data-v="${h(v)}">${h(n)}</button>`).join('')}</div></div>`;
}
/** Un filtro por lo que da: un desplegable con los stats de esa lista. */
function objSelectStat (k, stats) {
  return `<select data-a="obFiltro" data-k="${k}" aria-label="${h(t('ob_da'))}"><option value="">${h(t('ob_da') + ': ' + t('cr_stat_todos'))}</option>${
    stats.sort((a, b) => statObj(a).localeCompare(statObj(b))).map(s => `<option value="${s}" ${ui[k] === s ? 'selected' : ''}>${
      h(t('ob_da') + ': ' + statObj(s))}</option>`).join('')}</select>`;
}
/** Cómo funciona el sistema, plegado arriba de la lista: cada nota con sus fuentes. */
function objNotas (notas, extra) {
  return `<details class="usgrupo objnotas"><summary>${h(t('ob_como'))}</summary>
    ${notas.map(n => `<p>${h(bi(n))} ${fuentesHtml(n.f)}</p>`).join('')}${extra || ''}</details>`;
}
function objLista (items, vacio) {
  return items.length ? `<div class="gllista">${items.join('')}</div>` : `<div class="empty"><div>${h(vacio || t('ob_nada'))}</div></div>`;
}
/** Lleva a la vista un elemento de Objetos (abierto por objItem), debajo de la barra y la sub-barra, y lo resalta. */
function irAObjeto (id) {
  const el = document.getElementById(id);
  if (!el) throw new Error('Objetos no tiene ' + id);
  window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - document.querySelector('nav.topnav').offsetHeight - 14, behavior: 'instant' });
  el.classList.add('resaltada');
}
/** Abre en Objetos el detalle de un elemento (de la ficha, Modos o Alliance Battle), con los filtros de su pestaña
 *  vacíos para que esté a la vista. */
function verObjeto (tab, id) {
  const vacios = { ctp: { ctpBusca: '', ctpGrupo: '' }, iso: { isoBusca: '', isoStat: '', isoPiezas: '' } }[tab];
  if (!vacios) throw new Error('Objetos no abre detalles de ' + tab);
  Object.assign(ui, vacios, { view: 'objetos', objTab: tab, objVer: id, focusSearch: false, movil: 'centro' });
  render();
  irAObjeto(id);
}

// ---- C.T.P. ----
/** Los personajes a los que la guía de armado les pone un C.T.P. (en alguna de sus columnas), con cuáles y si reforjado. */
function armadoConCtp (id) {
  return Object.entries(GUIA_ARMADO.pj).map(([p, e]) => ({ v: varDeRetrato(p), xs: (e.ctp || []).filter(x => x.c === id) }))
    .filter(x => x.v && x.xs.length).sort((a, b) => a.v.name.localeCompare(b.v.name));
}
function ctpsFiltrados () {
  const q = plano(ui.ctpBusca.trim());
  return CTPS.filter(c => (!q || [c.name, ctpNombre(c), ...(c.es ? Object.values(c.es) : [])].some(n => plano(n).includes(q)))
    && (!ui.ctpGrupo || (ui.ctpGrupo === 'sin' ? !c.grupo : c.grupo === ui.ctpGrupo)));
}
/** Una opción de un C.T.P. en el grado elegido: sus líneas, la primera con viñeta, y cada marcador con su valor. */
function ctpOpcionHtml (lineas, vals) {
  return `<div class="artlineas ctpop">${lineas.map((ln, i) => `<div class="artl"${i ? ' style="padding-left:14px"' : ''}>${i ? '' : '• '}${
    lineaConValores(ln, vals)}</div>`).join('')}</div>`;
}
function ctpObjCuerpo (c) {
  const g = ui.ctpGrado, por = Object.fromEntries(c.op.map(o => [o.k, o]));
  const reforja = ['esp', 'gen'].filter(k => por[k]);
  const pjs = armadoConCtp(c.id);
  return `${c.es && LANG === 'es' ? `<p class="muted">${h(t('ob_ctp_juego'))}: ${[c.es.base, c.es.poderoso, c.es.brillante].map(h).join(' · ')}</p>` : ''}
    ${dudaCaja('ctp', c.id)}
    <p>${trHtml(c.desc)}</p>${c.descR ? `<p class="muted"><b>${h(t('md_reforged'))}:</b> ${trHtml(c.descR)}</p>` : ''}
    <div class="objsec"><b>${h(t('ob_ctp_fija'))}</b> <span class="muted">${h(t('ob_grado_' + g))}</span></div>
    ${por.fija.o.map(ls => ctpOpcionHtml(ls, por.fija.v[g] || [])).join('')}
    ${reforja.length ? `<div class="objsec"><b>${h(t('ob_ctp_reforja'))}</b> <span class="muted">${h(g === 'normal' ? t('ob_ctp_sin_reforja') : t('ob_grado_' + g))}</span></div>
      ${g === 'normal' ? '' : reforja.map(k => por[k].o.map(ls => ctpOpcionHtml(ls, por[k].v[g] || [])).join('')).join('')}` : ''}
    ${c.obt[g] ? `<div class="objsec"><b>${h(t('ar_obtain'))}</b> <span class="muted">${h(t('ob_grado_' + g))}</span></div>
      <ul class="sopfx">${c.obt[g].map(x => `<li>${trHtml(x)}</li>`).join('')}</ul>` : ''}
    <details class="usgrupo"><summary>${h(t('ob_ctp_armado').replace('{n}', pjs.length))}</summary>
      ${pjs.length ? `<div class="objpjs">${pjs.map(x => miniPj(x.v, `${x.xs.some(y => y.r) ? reforjadoTag() : ''}${
        x.xs.map(y => `<span class="tag ghost">${h(t('ga_ctp_' + y.k))}</span>`).join('')}`)).join('')}</div>${fuenteArmado()}`
      : `<p class="muted">${h(t('ob_ctp_armado_nadie'))}</p>`}</details>
    <div class="fuentes">${fuentesHtml([...(c.pr || ['tv-ctps']), ...(c.es ? ['juego-ctp-es'] : [])])}</div>`;
}
function objCtps () {
  const lista = ctpsFiltrados(), grupos = GUIA.ctp_ranking.grupos.map(g => g.id);
  const grupoTxt = (c) => c.grupo ? t('ob_ctp_g_' + c.grupo) : t('ob_ctp_g_sin');
  return `${objCabeza(t('ob_ctp_title'), t('ob_ctp_note'), 'ctpBusca', lista.length, CTPS.length)}
    <div class="crfiltros">
      ${objChips(t('ob_ctp_grupo'), 'ctpGrupo', [['', t('cr_tipo_todos')], ...grupos.map(g => [g, t('ob_ctp_g_' + g)]),
        ...(CTPS.some(c => !c.grupo) ? [['sin', t('ob_ctp_g_sin')]] : [])])}
      ${objChips(t('ob_grado'), 'ctpGrado', CTP_GRADOS.map(g => [g, t('ob_grado_' + g)]))}
    </div>
    ${objNotas([], `<p>${h(t('ob_ctp_sistema'))} ${fuentesHtml(['juego-guia', 'tv-ctps'])}</p>`)}
    ${objLista(lista.map(c => objItem('ctp-' + c.id, `${ctpIcono(c.id)}<b>${h(ctpNombre(c))}</b>`,
      `${h(grupoTxt(c))} · ${h(trTxt(c.desc))}`, `${c.pr ? propioTag(c.pr) : ''}${dudaTag('ctp', c.id)}<span class="tag dim" title="${h(t('ob_ctp_armado_t'))}">${
        h(t('ob_ctp_armado_n').replace('{n}', armadoConCtp(c.id).length))}</span>`,
      ctpObjCuerpo(c))))}`;
}

// ---- ISO-8 ----
/** El set de ISO-8 de un nombre (como lo escriben la guía y la guía de armado: «Spider Sense» es «Spider-Sense»). */
function isoSetDe (nombre) {
  const k = plano(nombre).replace(/-/g, ' '), s = OBJ.iso.sets.find(x => plano(x.n).replace(/-/g, ' ') === k);
  if (!s) throw new Error('set de ISO-8 desconocido: ' + nombre);
  return s;
}
/** El nombre de un set de ISO-8 que lleva a su detalle en Objetos. */
function isoSetLink (nombre) {
  const s = isoSetDe(nombre);
  return `<button class="objlink" data-a="verObj" data-tab="iso" data-id="iso-${s.id}" title="${h(t('ob_ver'))}">${h(isoSetNombre(s))}</button>`;
}
function isoSetNombre (s) { return LANG === 'es' && s.es ? s.es : s.n; }
function piedraNombre (k) { return LANG === 'es' && OBJ.iso.piedras_es[k] ? OBJ.iso.piedras_es[k] : GUIA.iso.piedras[k].nombre; }
/** Las categorías de la guía de armado que nombran un set, y cuántos personajes llevan cada una. */
function isoEnArmado (s) {
  return Object.entries(GUIA_ARMADO.leyenda.iso).filter(([, ns]) => ns.some(n => isoSetDe(n) === s))
    .map(([k]) => [k, Object.values(GUIA_ARMADO.pj).filter(e => (e.iso || []).includes(k)).length]);
}
function isoSetCuerpo (s) {
  const guia = [['sets_pve', 'PvE'], ['sets_pvp', 'PvP']].filter(([k]) => GUIA.iso[k].some(x => isoSetDe(x.nombre) === s)).map(([, m]) => m);
  const cats = isoEnArmado(s);
  return `${s.es ? `<p class="muted">${h(LANG === 'es' ? s.n : s.es)}</p>` : ''}
    <div class="objsec"><b>${h(t('ob_iso_piezas').replace('{n}', s.piezas.length))}</b></div>
    <div class="objpiezas">${[...new Set(s.piezas)].map(k => `<span class="row" style="gap:6px">${piedrasHtml([k])}
      <b>${h(piedraNombre(k))}</b>${s.piezas.filter(x => x === k).length > 1 ? ` <span class="muted">×${s.piezas.filter(x => x === k).length}</span>` : ''}
      <span class="muted">${GUIA.iso.piedras[k].stats.map(statNom).join(' / ') || h(bi(GUIA.iso.piedras[k]))}</span></span>`).join('')}</div>
    <div class="objsec"><b>${h(t('ob_iso_da'))}</b> <span class="muted">${h(t('ob_iso_valores'))}</span></div>
    <ul class="sopfx">${s.st.map(x => `<li>${h(statObj(x.s))} <b>${h(numTxt(x.v))}%</b>${x.d
      ? ` <span class="tag solid dudatag" title="${h(bi(x.d))}">${h(t('cr_dudoso'))}</span>` : ''}</li>`).join('')}</ul>
    <div class="objsec"><b>${h(t('ob_iso_act'))}</b></div>
    <ul class="sopfx">${s.act.map(x => `<li>${h(bi(x))}</li>`).join('')}</ul>
    ${guia.length || cats.length ? `<p class="muted">${guia.length ? h(t('ob_iso_guia').replace('{m}', guia.join(' y '))) + ' ' : ''}${
      cats.map(([k, n]) => h(t('ob_iso_armado').replace('{c}', trTxt(k)).replace('{n}', n))).join(' ')}</p>` : ''}
    <div class="fuentes">${fuentesHtml([...new Set(['wiki-iso', ...(s.es ? OBJ.iso.piedras_es_fuente.f : []), ...(guia.length ? GUIA.iso.fuente : []),
      ...(cats.length ? ['cyn-armado'] : [])])])}</div>`;
}
function objIso () {
  const q = plano(ui.isoBusca.trim()), S = OBJ.iso.sets;
  const lista = S.filter(s => (!q || [s.n, s.es || ''].some(n => plano(n).includes(q)))
    && (!ui.isoStat || s.st.some(x => x.s === ui.isoStat)) && (!ui.isoPiezas || String(s.piezas.length) === ui.isoPiezas));
  const P = GUIA.iso.piedras;
  return `${objCabeza(t('ob_iso_title'), t('ob_iso_note'), 'isoBusca', lista.length, S.length,
    objSelectStat('isoStat', [...new Set(S.flatMap(s => s.st.map(x => x.s)))]))}
    <div class="crfiltros">${objChips(t('ob_iso_npiezas'), 'isoPiezas', [['', t('cr_tipo_todos')],
      ...[...new Set(S.map(s => s.piezas.length))].sort((a, b) => b - a).map(n => [String(n), String(n)])])}</div>
    ${objNotas(OBJ.iso.notas)}
    <div class="section objpiedras"><h3>${h(t('ob_iso_piedras'))} ${ayudaHtml(bi(OBJ.iso.piedras_es_fuente))}</h3>
      <div class="gllista">${Object.keys(P).map(k => `<div class="objpiedra">${piedrasHtml([k])}<b>${h(piedraNombre(k))}</b>
        <span class="muted">${h(t('iso_' + k))}${LANG === 'es' && OBJ.iso.piedras_es[k] ? ' · ' + h(P[k].nombre) : ''}</span>
        <span>${P[k].stats.map(statNom).join(' / ') || ''}</span><span class="muted">${h(bi(P[k]))}</span></div>`).join('')}</div>
      <div class="fuentes">${fuentesHtml([...new Set([...GUIA.iso.fuente, ...OBJ.iso.piedras_es_fuente.f])])}</div></div>
    <div class="section"><h3>${h(t('ob_iso_sets'))}</h3>
    ${objLista(lista.map(s => objItem('iso-' + s.id, `<b>${h(isoSetNombre(s))}</b>`,
      `${piedrasHtml(s.piezas)} <span class="muted">${s.st.map(x => h(statObj(x.s))).join(' · ')}</span>`,
      `<span class="tag dim">${h(t('ob_iso_piezas').replace('{n}', s.piezas.length))}</span>${s.st.some(x => x.d)
        ? `<span class="tag solid dudatag">${h(t('cr_dudoso'))}</span>` : ''}`, isoSetCuerpo(s))))}</div>`;
}

// ---- Bendiciones de Odín ----
function odinColor (k) { const c = OBJ.odin.colores[k]; return `<i class="objcolor" style="background:${c.css}" title="${h(c[LANG])}"></i>`; }
function odinImg (b) { const u = imgUrl(b.img); return u ? `<img class="ctpico" src="${u}" alt="" loading="lazy">` : ''; }
function objOdin () {
  const q = plano(ui.odinBusca.trim()), B = OBJ.odin.bendiciones;
  const lista = B.filter(b => (!q || [b.n, ...b.st.map(x => statObj(x.s))].some(n => plano(n).includes(q)))
    && (!ui.odinStat || b.st.some(x => x.s === ui.odinStat)) && (!ui.odinColor || b.color === ui.odinColor));
  const val = (x, i) => h(numTxt(x.v[i]) + x.u);
  return `${objCabeza(t('ob_odin_title'), t('ob_odin_note'), 'odinBusca', lista.length, B.length,
    objSelectStat('odinStat', [...new Set(B.flatMap(b => b.st.map(x => x.s)))]))}
    <div class="crfiltros">${objChips(t('ob_odin_color'), 'odinColor', [['', t('cr_tipo_todos')],
      ...Object.entries(OBJ.odin.colores).filter(([k]) => B.some(b => b.color === k)).map(([k, c]) => [k, c[LANG]])])}</div>
    ${objNotas(OBJ.odin.notas, `<p>${h(bi(GUIA.urus.odin))} ${fuentesHtml(GUIA.urus.fuente)}</p>`)}
    ${objLista(lista.map(b => objItem('odin-' + b.id, `${odinImg(b)}<b>${h(t('ob_odin_nom').replace('{n}', b.n))}</b>`,
      b.st.map(x => `${h(statObj(x.s))} <b>${val(x, 2)}</b>`).join(' · '),
      `${odinColor(b.color)}<span class="tag dim">${h(OBJ.odin.formas[b.forma][LANG])}</span>`,
      `<div class="stagewrap"><table class="cutabla objtabla"><thead><tr><th>${h(t('ob_stat'))}</th><th class="num">${h(t('ob_odin_valor'))}</th>
        <th class="num">${h(t('ob_odin_amp'))}</th><th class="num">${h(t('ob_odin_total'))}</th></tr></thead>
        <tbody>${b.st.map(x => `<tr><td>${h(statObj(x.s))}</td><td class="num">${val(x, 0)}</td><td class="num">+${val(x, 1)}</td>
          <td class="num"><b>${val(x, 2)}</b></td></tr>`).join('')}</tbody></table></div>
      <p class="muted">${h(t('ob_odin_color'))}: ${odinColor(b.color)} ${h(OBJ.odin.colores[b.color][LANG])} · ${h(t('ob_odin_forma'))}: ${
        h(OBJ.odin.formas[b.forma][LANG])}</p>
      <p>${b.drop ? `${h(t('ob_odin_drop'))}: ${h(bi(b.drop))}` : `<span class="muted">${h(t('ob_odin_sin_drop'))}</span>`}</p>
      <div class="fuentes">${fuentesHtml(['tv-odin'])}</div>`)))}`;
}

// ---- Emblemas ----
function rarezaEm (id) { return OBJ.emblemas.rarezas.find(r => r.id === id); }
function rarezaTag (id) {
  const r = rarezaEm(id);
  return `<span class="tag dim" style="color:${r.color};border-color:${r.color}">${h(r[LANG])}</span>${r.duda
    ? `<span class="tag solid dudatag" title="${h(bi(r.duda))}">${h(t('cr_dudoso'))}</span>` : ''}`;
}
function emImg (e) { const u = imgUrl(e.img); return u ? `<img class="ctpico" src="${u}" alt="" loading="lazy">` : ''; }
/** Dónde rige un emblema: en todo o en el modo de su colección (con enlace a Modos); sin colección, sin dato. */
function emRige (e) {
  const E = OBJ.emblemas;
  if (e.libre) return h(bi(E.sin_restriccion));
  const col = E.colecciones.find(c => c.n === e.col);
  if (!col) return `<span class="muted">${h(t('ob_em_sin_modo'))}</span>`;
  const m = MODOS.find(x => x.id === col.modo);
  return modoLink(m);
}
/** El valor de un emblema en cada nivel, en una grilla; cada nivel en el que sube de estrellas, marcado. */
function emNiveles (e) {
  const N = OBJ.emblemas.niveles;
  return `<div class="emniv">${e.v.map((v, i) => `<span class="${i && N[i][0] !== N[i - 1][0] ? 'st' : ''}" title="${
    h(t('ob_em_nivel').replace('{n}', i + 1) + ' · ' + N[i][0] + '★')}"><i>${i + 1}</i>${h(numTxt(v))}%</span>`).join('')}</div>`;
}
function objEmblemas () {
  const E = OBJ.emblemas, q = plano(ui.emBusca.trim());
  const lista = E.emblemas.filter(e => (!q || [e.n, e.col || '', statObj(e.s)].some(n => plano(n).includes(q)))
    && (!ui.emCol || (ui.emCol === 'sin' ? !e.col : e.col === ui.emCol)) && (!ui.emRar || e.r === ui.emRar)
    && (!ui.emTipo || (ui.emTipo === 'libre' ? e.libre : e.tipo === ui.emTipo)) && (!ui.emStat || e.s === ui.emStat));
  const N = E.niveles;
  return `${objCabeza(t('ob_em_title'), t('ob_em_note'), 'emBusca', lista.length, E.emblemas.length,
    objSelectStat('emStat', [...new Set(E.emblemas.map(e => e.s))]))}
    <div class="crfiltros" data-rec="em-filtros">
      ${objChips(t('ob_em_col'), 'emCol', [['', t('cr_tipo_todos')], ...E.colecciones.map(c => [c.n, c.n]),
        ...(E.emblemas.some(e => !e.col) ? [['sin', t('ob_em_sin_col')]] : [])])}
      ${objChips(t('ob_em_rareza'), 'emRar', [['', t('cr_tipo_todos')], ...E.rarezas.map(r => [r.id, r[LANG]])])}
      ${objChips(t('ob_em_tipo'), 'emTipo', [['', t('cr_tipo_todos')], ...Object.entries(E.tipos).map(([k, x]) => [k, x[LANG]]),
        ['libre', t('ob_em_libre')]])}
    </div>
    ${objNotas(E.notas, `<details class="usgrupo"><summary>${h(t('ob_em_costos'))}</summary><div class="stagewrap">
      <table class="cutabla objtabla"><thead><tr><th class="num">${h(t('ob_em_nv'))}</th><th class="num">★</th><th class="num">${h(t('ob_em_datos'))}</th>
        <th class="num">${h(t('ob_em_kits'))}</th><th class="num">${h(t('ob_em_oro'))}</th></tr></thead>
      <tbody>${N.map(([st, d, k, o], i) => `<tr><td class="num">${i + 1}</td><td class="num">${st}</td><td class="num">${h(numTxt(d))}</td>
        <td class="num">${k ? h(numTxt(k)) : '—'}</td><td class="num">${h(numTxt(o))}</td></tr>`).join('')}</tbody></table></div>
      ${fuentesHtml(['tv-emblemas'])}</details>`)}
    ${objLista(lista.map(e => objItem('emblema-' + e.id, `${emImg(e)}<b>${h(e.n)}</b>`,
      `${h(statObj(e.s))} <b>${h(numTxt(e.v[59]))}%</b> <span class="muted">${h(t('ob_em_nv60'))}</span>`,
      `${rarezaTag(e.r)}<span class="tag dim">${h(e.col || t('ob_em_sin_col'))}</span>`,
      `<p><b>${h(statObj(e.s))}</b>: ${h(numTxt(e.v[0]))}% ${h(t('ob_em_nv1'))} → <b>${h(numTxt(e.v[59]))}%</b> ${h(t('ob_em_nv60'))}</p>
      <p>${h(t('ob_em_tipo'))}: ${e.tipo ? h(E.tipos[e.tipo][LANG]) : '—'} · ${h(t('ob_em_rige'))}: ${emRige(e)}</p>
      <p>${h(t('ob_em_col'))}: ${h(e.col || t('ob_em_sin_col'))} · ${h(t('ob_em_rareza'))}: ${rarezaTag(e.r)}</p>
      <p>${h(t('ar_obtain'))}: ${e.obt.length ? e.obt.map(k => h(bi(E.obtencion[k]))).join(' · ') : '—'}</p>
      <div class="objsec"><b>${h(t('ob_em_por_nivel'))}</b></div>${emNiveles(e)}
      <div class="fuentes">${fuentesHtml(['tv-emblemas', ...E.rarezas_fuente.filter(f => rarezaEm(e.r).duda && f !== 'tv-emblemas')])}</div>`)))}`;
}

// ---- J.A.R.V.I.S. ----
function objJarvis () {
  const J = OBJ.jarvis, q = plano(ui.jvBusca.trim());
  const lista = J.chips.filter(c => (!q || [c.n, c.en, c.es].some(n => plano(n).includes(q))) && (!ui.jvCat || c.cat === ui.jvCat));
  const modos = J.modos.ids.map(id => MODOS.find(m => m.id === id));
  return `${objCabeza(t('ob_jv_title'), t('ob_jv_note'), 'jvBusca', lista.length, J.chips.length)}
    <div class="crfiltros">${objChips(t('ob_jv_cat'), 'jvCat', [['', t('cr_tipo_todos')], ...J.categorias.map(c => [c.id, c[LANG]])])}</div>
    ${objNotas(J.notas, `<p>${h(t('ob_jv_modos'))}: ${modos.map(modoLink).join(' · ')} ${fuentesHtml(J.modos.fuente)}</p>
      <p>${h(t('ob_jv_ex'))}: ${J.ex_opciones.stats.map(s => h(statObj(s))).join(' · ')}. ${fuentesHtml(J.ex_opciones.fuente)}</p>`)}
    <p class="muted objaviso">${h(t('ob_jv_sin_valores'))}</p>
    ${J.categorias.filter(c => lista.some(x => x.cat === c.id)).map(c => `<div class="section"><h3>${h(c[LANG])}</h3>
      ${objLista(lista.filter(x => x.cat === c.id).map(x => objItem('jarvis-' + x.id, `<b>${h(x.n)}</b>`, h(bi(x)), '',
        `<p>${h(bi(x))}</p>${LANG === 'es' ? `<p class="muted">${h(t('ob_jv_nota_en'))}: «${h(x.en)}»</p>` : ''}
        <p class="muted">${h(t('ob_jv_valor'))}</p>
        <div class="fuentes">${fuentesHtml(J.chips_fuente)} <a class="fuente" href="${h(J.imagen_lista)}" target="_blank" rel="noopener">${h(t('ob_jv_imagen'))}</a></div>`)))}
    </div>`).join('') || `<div class="empty"><div>${h(t('ob_nada'))}</div></div>`}`;
}

// ============================================================================
// CROMOS DE CÓMIC (#35): todos los cromos con sus características y, en Mi cuenta, los tuyos en sus dos mazos.
// Todos los cromos (MFF_CROMOS) con sus fijas, las opciones posibles de cada grado y sus activaciones, para contestar
// «¿qué cromos me dan X?»; cada uno dice en cuál de tus mazos está y se pone o se saca de ahí (lo tuyo, con el color de
// Mi cuenta). Tus mazos y lo que le salió a cada cromo, en Mi cuenta › Cromos.
// ============================================================================
let CROMO_POR_ID;                      // los cromos por id (iniciarDatos)
/** El nombre de un stat de los cromos, en el idioma activo: cómo lo escribe el juego en el cromo (j, de mffguide) o, si la
 *  fuente no lo dice, el de la app (el de la ficha del juego). */
function statCromo (k) {
  const n = CROMOS.stats[k];
  if (!n) throw new Error('stat de cromo sin nombre: ' + k);
  return (n.j || n)[LANG];
}
/** El nombre de un cromo: en español, el del juego (mffguide); si no está, el de thanosvibs. */
function nomCromo (c) { return LANG === 'es' && c.es ? c.es : c.n; }
/** Lo que guarda la capa de una opción: el stat, o el stat y cuándo si es una activación. */
function claveOpcion (o) { return o.act ? o.s + '@' + o.act : o.s; }
/** Una opción, en palabras: el stat o, si es una activación, «Activación: stat, cuándo». */
function opcionTxt (o) { return o.act ? `${t('cr_act')}: ${statCromo(o.s)}, ${bi(CROMOS.cuando[o.act])}` : statCromo(o.s); }
/** Los grados de un cromo, en orden (los Premium no tienen 3★). */
function gradosDe (c) { return GRADOS_CROMO.filter(g => c.grados[g]); }
/** El valor de una fija de un cromo 6★: según la calidad (1 a 7) o fijo; null si las fuentes no lo dan. */
function valorFija (f, cal) { return f.cal ? CROMOS.valores.calidad[cal - 1] : f.v != null ? f.v : null; }
function tipoCromo (c) {
  // Sin tipo publicado (los propios de la nota, los de mffguide): premium o no, como lo dice mffguide.
  if (c.t == null) return c.vf ? `<span class="tag dim" title="${h(t('cr_prem_fuente'))}">${h(t(c.p ? 'cr_prem_si' : 'cr_prem_no'))}</span>`
    : `<span class="tag dim">${h(t('cr_sin_tipo'))}</span>`;
  const tp = CROMOS.tipos.find(x => x.id === c.t);
  return `<span class="tag dim">${h(tp[LANG])}</span>${c.td ? `<span class="tag solid dudatag" title="${h(t('cr_dudoso_t'))}">${h(t('cr_dudoso'))}</span>` : ''}`;
}
/** Las marcas de fuente de un cromo: propio (la nota) o solo de mffguide. */
function marcaCromo (c) {
  return (c.pr ? propioTag(c.pr) : '') + (c.mg ? `<span class="tag dim propio" title="${h(t('cr_mg_t'))}">${h(t('cr_mg_tag'))}</span>` : '');
}
function cromoImg (c) {
  const u = c.img ? imgUrl(c.img) : '';
  return u ? `<img src="${u}" alt="" loading="lazy">` : `<span class="ph">${h(t('cr_sin_img'))}</span>`;
}
/** Los mazos en los que está un cromo (sus índices). */
function mazosDe (id) { return U.cromos.mazos.map((m, i) => m.some(x => x.id === id) ? i : -1).filter(i => i > -1); }
/** ¿Lo da el cromo? modo: 'fija', 'posible' (en algún grado, también como activación) o 'cualquiera'. */
function cromoDa (c, k, modo) {
  const fija = c.fijas.some(f => f.s === k), posible = gradosDe(c).some(g => c.grados[g].some(o => o.s === k));
  return modo === 'fija' ? fija : modo === 'posible' ? posible : fija || posible;
}
function coleccionDe (c) { return c.col ? CROMOS.colecciones.find(x => x.id === c.col) : null; }
function cromosFiltrados () {
  const q = plano(ui.crBusca.trim());
  return CROMOS.cromos.filter(c => (!q || plano(c.n).includes(q) || (c.es && plano(c.es).includes(q)))
    && (!ui.crTipo || (ui.crTipo === 'sin' ? c.t == null : c.t === ui.crTipo))
    && (!ui.crPrem || (ui.crPrem === 'si') === c.p)
    && (!ui.crCol || (ui.crCol === 'sin' ? !c.col : c.col === ui.crCol))
    && (!ui.crStat || cromoDa(c, ui.crStat, ui.crModo))
    && (!ui.crAct || gradosDe(c).some(g => c.grados[g].some(o => o.act && (ui.crAct === 'con' || o.act === ui.crAct)))));
}
/** La pestaña Cromos de Objetos: la lista de cromos (con búsqueda, filtros y la calidad con que se ven las fijas) o las
 *  colecciones (ui.crVista). */
function renderCromos () {
  const vista = `<div class="seg" data-rec="cr-vista">${['cromos', 'col'].map(v =>
    `<button class="${ui.crVista === v ? 'on' : ''}" data-a="crVista" data-v="${v}">${h(t('cr_vista_' + v))}</button>`).join('')}</div>`;
  const cab = `<div class="page-head"><div><h1>${h(t('cr_title'))} ${ayudaHtml(t('cr_note'))}</h1></div>${vista}</div>`;
  return cab + (ui.crVista === 'col' ? cromosColecciones() : cromosLista());
}
function cromosLista () {
  const lista = cromosFiltrados(), orden = CROMOS.tipos.map(x => x.id);
  lista.sort((a, b) => (a.t == null ? -1 : orden.indexOf(a.t)) - (b.t == null ? -1 : orden.indexOf(b.t)) || nomCromo(a).localeCompare(nomCromo(b)));
  const stats = Object.keys(CROMOS.stats).sort((a, b) => statCromo(a).localeCompare(statCromo(b)));
  const tipos = [['', t('cr_tipo_todos')]].concat(CROMOS.tipos.map(x => [x.id, x[LANG]]),
    CROMOS.cromos.some(c => c.t == null) ? [['sin', t('cr_sin_tipo')]] : []);
  const prems = [['', t('cr_tipo_todos')], ['si', t('cr_prem_si')], ['no', t('cr_prem_no')]];
  const acts = [['', t('cr_act_todas')], ['con', t('cr_act_con')]].concat(Object.entries(CROMOS.cuando).map(([k, v]) => [k, v[LANG]]));
  const cols = CROMOS.colecciones.slice().sort((a, b) => bi(a.n).localeCompare(bi(b.n)));
  const chips = (a, actual, ops) => ops.map(([v, n]) => `<button class="chip ${actual === v ? 'on' : ''}" data-a="${a}" data-v="${v}">${h(n)}</button>`).join('');
  const resumen = ui.crStat ? t('cr_resumen_stat').replace('{s}', statCromo(ui.crStat))
    .replace('{f}', CROMOS.cromos.filter(c => cromoDa(c, ui.crStat, 'fija')).length)
    .replace('{p}', CROMOS.cromos.filter(c => cromoDa(c, ui.crStat, 'posible')).length) : '';
  return `<div class="row glbusca">
      <div class="search"><input id="q" placeholder="${h(t('cr_busca'))}" value="${h(ui.crBusca)}" data-a="crBusca"></div>
      <select data-a="crStat" aria-label="${h(t('cr_stat'))}"><option value="">${h(t('cr_stat') + ': ' + t('cr_stat_todos'))}</option>${
        stats.map(k => `<option value="${k}" ${ui.crStat === k ? 'selected' : ''}>${h(t('cr_stat') + ': ' + statCromo(k))}</option>`).join('')}</select>
      ${ui.crStat ? `<div class="seg">${['cualquiera', 'fija', 'posible'].map(m =>
        `<button class="${ui.crModo === m ? 'on' : ''}" data-a="crModo" data-v="${m}">${h(t('cr_modo_' + m))}</button>`).join('')}</div>` : ''}
      <span class="count">${h(t('cr_n').replace('{n}', lista.length).replace('{total}', CROMOS.cromos.length))}</span>
    </div>
    <div class="crfiltros">
      <div class="filtergroup"><div class="lbl">${h(t('cr_tipo'))}</div><div class="row">${chips('crTipo', ui.crTipo, tipos)}</div></div>
      <div class="filtergroup"><div class="lbl">${h(t('cr_prem'))}</div><div class="row">${chips('crPrem', ui.crPrem, prems)}</div></div>
      <div class="filtergroup"><div class="lbl">${h(t('cr_act'))}</div><div class="row">${chips('crAct', ui.crAct, acts)}</div></div>
      <div class="filtergroup"><div class="lbl">${h(t('cr_col'))}</div><div class="row"><select data-a="crCol" aria-label="${h(t('cr_col'))}">
        <option value="">${h(t('cr_col_todas'))}</option>${cols.map(x => `<option value="${x.id}" ${ui.crCol === x.id ? 'selected' : ''}>${h(bi(x.n))}</option>`).join('')}
        <option value="sin" ${ui.crCol === 'sin' ? 'selected' : ''}>${h(t('cr_col_sin'))}</option></select></div></div>
      <div class="filtergroup"><div class="lbl">${h(t('cr_cal'))} ${ayudaHtml(t('cr_cal_t'))}</div><div class="row"><div class="seg crcal">${
        CROMOS.valores.calidad.map((v, i) => `<button class="${ui.crCal === i + 1 ? 'on' : ''}" data-a="crCal" data-v="${i + 1}" title="${h(numTxt(v) + '%')}">${i + 1}</button>`).join('')}</div>
        ${fuentesHtml(CROMOS.valores.f)}</div></div>
    </div>
    ${resumen ? `<p class="muted crresumen">${h(resumen)}</p>` : ''}
    ${ui.crAviso ? `<div class="aviso crresumen">${h(ui.crAviso)}</div>` : ''}
    ${lista.length ? `<div class="crgrid">${lista.map(cromoCard).join('')}</div>` : `<div class="empty"><div>${h(t('cr_nada'))}</div></div>`}`;
}
/** Lo que la guía dice distinto de thanosvibs en un cromo (se muestra lo de thanosvibs). */
function difCromoTxt (d) {
  const ops = (xs) => xs.map(k => k === 'act' ? t('cr_act') : statCromo(k)).join(', ');
  const campo = d.k === 'casilla' ? t('cr_grado').replace('{g}', d.g) : t('cr_dif_' + d.k);
  const mg = d.k === 'act' ? `${statCromo(d.mg[0])}, ${bi(CROMOS.cuando[d.mg[1]])}` : d.k === 'premium' ? t(d.mg ? 'cr_prem_si' : 'cr_prem_no') : ops(d.mg);
  return t('cr_dif').replace('{c}', campo).replace('{m}', mg);
}
/** Un cromo: su imagen, nombre y tipo, en qué mazo tuyo está, sus fijas (con su valor a la calidad elegida) y las opciones
 *  de cada grado (con el valor de la casilla), con el efecto propio y lo que se busca resaltado; su colección, de dónde
 *  sale y de qué fuente es cada cosa. */
function cromoCard (c) {
  const hit = (o) => ui.crStat && o.s === ui.crStat ? ' hit' : '';
  const enMazos = mazosDe(c.id);
  const col = coleccionDe(c), V = CROMOS.valores;
  const pct = (v) => `<b>${h(numTxt(v))}%</b>`;
  // La activación: con el texto del juego (mffguide) si se sabe lo que da; si no, el stat y cuándo.
  const opcion = (o) => {
    if (!o.act) return `<span class="crop${hit(o)}">${h(statCromo(o.s))}</span>`;
    const txt = c.act ? `${bi(c.act.txt)} ${bi(c.act.cu)} · ${t('cr_act_rec').replace('{r}', numTxt(V.act.rec))}` : `${statCromo(o.s)}, ${bi(CROMOS.cuando[o.act])}`;
    return `<span class="crop act${hit(o)}" title="${h(opcionTxt(o))}">⚡ ${h(txt)}</span>`;
  };
  const fija = (f) => { const v = c.vf ? valorFija(f, ui.crCal) : null;
    return `<span class="crop fija${hit(f)}"${f.v != null ? ` title="${h(t('cr_fija_cte'))}"` : ''}>${h(statCromo(f.s))}${v != null ? ' ' + pct(v) : ''}</span>`; };
  const obt = c.obt ? [bi(CROMOS.obtencion[c.obt.o]),
    c.obt.te ? t('cr_obt_te').replace('{n}', c.obt.te.toLocaleString(LANG === 'es' ? 'es-AR' : 'en-US')) : '',
    c.obt.sp ? t('cr_obt_sp') : '', c.obt.mc ? t('cr_obt_mc') : '', c.obt.cl !== 'normal' ? t('cr_obt_' + c.obt.cl) : ''].filter(Boolean) : [];
  return `<div class="crcard" id="cromo-${h(c.id)}">
    <div class="crimg">${cromoImg(c)}</div>
    <div class="crbody">
      <div class="crcab"><b class="crnom">${h(nomCromo(c))}</b>${tipoCromo(c)}${marcaCromo(c)}
        ${c.obt && c.obt.cl !== 'normal' ? `<span class="tag dim">${h(t('cr_clase_' + c.obt.cl))}</span>` : ''}
        <span class="crmazos">${Array.from({ length: MAZOS }, (_, i) => `<button class="btn sm crmazo ${enMazos.includes(i) ? 'on' : ''}"
          data-a="crMazo" data-id="${h(c.id)}" data-m="${i}" aria-pressed="${enMazos.includes(i)}"
          title="${h(t(enMazos.includes(i) ? 'cr_mazo_sacar' : 'cr_mazo_poner').replace('{n}', i + 1))}">${h(t('cr_mazo').replace('{n}', i + 1))}</button>`).join('')}</span></div>
      ${LANG === 'es' && c.es ? `<div class="muted crnomen">${h(c.n)}</div>` : ''}
      <div class="crfila"><span class="crg">${h(t('cr_fijas'))}${c.vf ? ` <span title="${h(t('cr_cal'))}">· ${h(t('cr_cal_n').replace('{n}', ui.crCal))}</span>` : ''}</span>${c.fijas.map(fija).join('')}</div>
      ${gradosDe(c).map(g => `<div class="crfila"><span class="crg">${h(t('cr_grado').replace('{g}', g))}${
        c.vf ? ' ' + pct(V.casilla[g]) : ''}</span>${c.grados[g].map(opcion).join('')}</div>`).join('')}
      ${c.dif.map(d => `<p class="crdif"><span class="tag solid dudatag">≠</span> ${h(difCromoTxt(d))}</p>`).join('')}
      ${c.nota ? `<p class="muted">${h(bi(c.nota))}</p>` : ''}
      ${col ? `<p class="muted crcol">${h(t('cr_coleccion').replace('{n}', bi(col.n)).replace('{k}', col.cromos.length)
        .replace('{s}', statCromo(col.premio.s)).replace('{v}', numTxt(col.premio.v)))}
        <button class="objlink" data-a="crVerCol" data-id="${col.id}">${h(t('cr_col_ver'))}</button></p>` : ''}
      ${obt.length ? `<details class="crobt"><summary>${h(t('cr_obt'))}</summary><ul>${obt.map(x => `<li>${h(x)}</li>`).join('')}</ul></details>` : ''}
      ${c.vf ? `<p class="crfuente">${h(t(c.mg ? 'cr_fuente_mg' : 'cr_fuente'))} ${fuentesHtml(c.vf)}</p>`
        : `<p class="muted crfuente">${h(t('cr_sin_valores'))}</p>`}
    </div></div>`;
}
/** Las colecciones: qué da cada una al completarla y qué cromos la forman (cada uno lleva a su tarjeta). */
function cromosColecciones () {
  const cols = CROMOS.colecciones.slice().sort((a, b) => bi(a.n).localeCompare(bi(b.n)));
  const tam = {};
  for (const x of cols) tam[x.cromos.length] = (tam[x.cromos.length] || 0) + 1;
  return `<p class="muted crresumen">${h(t('cr_col_nota').replace('{n}', cols.length)
      .replace('{t}', Object.entries(tam).sort((a, b) => b[0] - a[0]).map(([k, n]) => t('cr_col_tam').replace('{n}', n).replace('{k}', k)).join(', ')))}
      ${fuentesHtml(['mffguide'])}</p>
    <div class="gllista">${cols.map(x => objItem(x.id, h(bi(x.n)),
      h(`${statCromo(x.premio.s)} +${numTxt(x.premio.v)}% · ${(x.cromos.length === 1 ? t('cr_col_1') : t('cr_col_k').replace('{k}', x.cromos.length))}`), '',
      `<p>${h(t('cr_col_da').replace('{s}', statCromo(x.premio.s)).replace('{v}', numTxt(x.premio.v)))} ${fuentesHtml(x.f)}</p>
       <ul class="crcollista">${x.cromos.map(id => { const c = CROMO_POR_ID[id];
         return `<li><a class="crmini" href="#cromo-${h(id)}" data-a="crVer" data-id="${h(id)}"><span class="crimg">${cromoImg(c)}</span><b>${h(nomCromo(c))}</b></a></li>`; }).join('')}</ul>`)).join('')}</div>`;
}
/** Lleva a la vista un cromo de la sección, debajo de la barra, y lo resalta hasta que se vuelva a pintar. */
function irACromo (id) {
  const el = document.getElementById('cromo-' + id);
  if (!el) throw new Error('la sección Cromos no tiene el cromo ' + id);
  window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - document.querySelector('nav.topnav').offsetHeight - 14, behavior: 'instant' });
  el.classList.add('resaltada');
}
/** Pone un cromo en un mazo tuyo o lo saca. Un mazo lleno no lo toma y lo dice. */
function cromoEnMazo (id, i) {
  const m = U.cromos.mazos[i], j = m.findIndex(x => x.id === id);
  ui.crAviso = null;
  if (j > -1) { m.splice(j, 1); return; }
  if (m.length >= LUGARES_MAZO) {
    ui.crAviso = t('cr_mazo_lleno').replace('{n}', i + 1).replace('{k}', LUGARES_MAZO).replace('{c}', nomCromo(CROMO_POR_ID[id]));
    return;
  }
  m.push({ id, op: {} });
}

// ============================================================================
// COMPARACIÓN
// ============================================================================
const CMP_FX = 6;                      // efectos de cada skill a la vista; el resto, plegado
function renderCompare () {
  const vs = ui.picks.map(p => variant(p.cid, p.uid)).filter(Boolean);
  if (vs.length < 2) { ui.view = 'roster'; return renderRoster(); }
  const same = (get) => { const m = {}; vs.forEach(v => { const k = get(v); m[k] = (m[k] || 0) + 1; }); return m; };
  const cC = same(v => v.c), cF = same(v => v.f), cT = same(v => v.t), cI = same(v => v.ins);
  const slots = SLOT_ORDER.filter(sl => vs.some(v => v.skills.some(sk => sk.sl === sl)));
  const car = vs.map(v => cargas(v.skills));
  // La sinergia entre los comparados, como equipo: no la hay si un personaje está dos veces (versiones del mismo).
  const syn = synergy(vs), razones = razonesTxt(syn.razones);
  const cell = (v, txt, counts, key) => `<td class="${counts && counts[key] > 1 ? 'same' : ''}">${txt}</td>`;
  // Los efectos de una skill: los primeros CMP_FX a la vista y el resto plegado, con cuántos son.
  // Cada efecto abre el «Cómo funciona» de su skill en ese efecto, como en la ficha; con la ayuda, su etiqueta dice qué hace.
  const fxCmp = (v, si) => ({ f, ti, fi }) => `<div class="cmpfx" data-a="skTip" data-k="${h(v.key)}" data-si="${si}" data-st="${ti}" data-fx="${fi}"><span class="fxtag" data-ay="fx"${
    U.prefs.ayuda ? '' : ` title="${h(txt('ab', f.a))}"`}>${h(txt('ab', f.a))}</span>${marcadores(h(txt('desc', f.p, numerosFx(f)).replace(/<br\s*\/?>/gi, ' ')), f)}</div>`;
  const attr = (label, fn) => `<tr><th>${h(label)}</th>${vs.map(v => `<td>${fn(v)}</td>`).join('')}</tr>`;
  // Una comparación se abre en el método sugerido para lo elegido; después, el que se elija.
  const ms = metodosCmp(vs);
  if (!ui.cmpVista) ui.cmpVista = ms.sugerida;
  const vista = ui.cmpVista, mismo = vs.every(v => v.cid === vs[0].cid);
  const nota = { efecto: t('cmp_ef_nota'), pvp: t('cmp_pvp_nota'), pot: t('cmp_pot_nota'), listas: t('cmp_listas_nota'), ficha: t('cmp_note'),
    kit: mismo ? t('cmp_kit_mismo').replace('{x}', vs[0].name) : t('cmp_kit_nota') }[vista];
  if (!nota) throw new Error('método de comparación desconocido: ' + vista);

  return `
  <div class="row" style="margin-bottom:14px"><button class="btn sm" data-a="back">${h(t('back_roster'))}</button></div>
  <div class="page-head"><div><h1>${h(t('cmp_title'))}</h1>
    <div class="sub">${h(nota)}${vista === 'pvp' ? ' ' + ayudaHtml(bi(CATALOGO.pvp.nota)) : ''}</div></div></div>
  ${cmpMetodosHtml(ms)}
  ${vista === 'efecto' || vista === 'pvp' ? cmpPorEfecto(vs, vista === 'pvp') : vista === 'pot' ? cmpPorPotenciador(vs) : vista === 'kit' ? cmpPorKit(vs) : vista === 'listas' ? cmpEnListas(vs) : `
  <div class="cmp"><table class="cmpt">
    <thead><tr><th></th>${vs.map(v => `<th><div class="cmphead">
      ${imgUrl('portrait-' + v.id) ? `<img src="${imgUrl('portrait-' + v.id)}" alt="">` : ''}
      <div><div style="font-weight:700">${h(v.uid ? v.sub : v.name)}</div>
      <div class="muted">${h(v.uid ? v.name : t('base'))}</div></div>
      <button class="btn sm danger" data-a="unpick" data-cid="${v.cid}" data-uid="${v.uid || ''}">${h(t('cmp_remove'))}</button>
    </div></th>`).join('')}</tr></thead>
    <tbody>
      <tr><th>${h(t('f_class'))}</th>${vs.map(v => cell(v, tagGhost(dom(v.c), classColor(v.c)), cC, v.c)).join('')}</tr>
      <tr><th>${h(t('f_tier'))}</th>${vs.map(v => cell(v, tagSolid(v.t, tierColor(v.t)) + transTag(v.trans), cT, v.t)).join('')}</tr>
      <tr><th>${h(t('f_side'))}</th>${vs.map(v => cell(v, h(dom(v.f)), cF, v.f)).join('')}</tr>
      <tr><th>${h(t('c_instinct'))}</th>${vs.map(v => cell(v, h(v.ins === 'Desconocido' ? '—' : dom(v.ins)), cI, v.ins)).join('')}</tr>
      ${attr(t('c_roles'), v => v.r.map(r => `<span class="tag ghost" style="color:${roleColor(r)}">${h(dom(r))}</span>`).join(' '))}
      ${attr(t('c_striker'), v => v.striker != null ? 'Skill ' + h(v.striker) : '—')}
      ${attr(t('c_worldboss'), v => icon(v.wba) + h(dom(v.wba) || '—'))}
      ${attr(t('cmp_abilities'), v => (v.ab || []).map(a => `<span class="tag dim">${h(dom(a))}</span>`).join(' ') || '—')}
      ${attr(t('cmp_cost'), v => h(v.cost || '—'))}
      <tr><th>${h(t('c_ult'))}</th>${vs.map((v, i) => `<td class="num">${cargaTxt(car[i].ult)}</td>`).join('')}</tr>
      <tr><th>${h(t('c_striker'))}</th>${vs.map((v, i) => `<td class="num">${cargaTxt(car[i].stk)}</td>`).join('')}</tr>
      <tr><th>${h(t('c_dmg_total'))}</th>${vs.map(v => `<td class="num">${danoTotal(v.skills)}%</td>`).join('')}</tr>
      <tr><th>${h(t('c_attrs'))}</th>${vs.map(v => { const a = [...atributosDe(v.p, v.skills)];
        return `<td>${a.length ? a.map(k => `<span class="tag atributo">${h(atrNombre(k))}</span>`).join(' ')
                               : '<span class="muted">—</span>'}</td>`; }).join('')}</tr>
      <tr><th>${h(t('c_targets'))}</th>${vs.map(v => { const o = [...objetivosDe(v.skills)];
        return `<td>${o.length ? o.map(i => objetivoTag(i)).join(' ')
                               : '<span class="muted">—</span>'}</td>`; }).join('')}</tr>
      <tr><th>${h(t('c_keybuffs'))}</th>${vs.map(v => `<td>${
        Object.keys(BUFFS[v.p] || {}).map(b => `<span class="tag dim">${h(b)}</span>`).join(' ') || '—'}</td>`).join('')}</tr>
      <tr><th>${h(t('c_uni_cost'))}</th>${vs.map(v => `<td>${v.up
        ? `<div class="muted">${h(t('d_kits'))}: ${(v.up.uniform_kits || []).reduce((a, b) => a + b, 0)}
           · ${h(t('d_gold'))}: ${((v.up.gold || []).reduce((a, b) => a + b, 0) / 1000).toFixed(0)}k
           · ${h(t('d_xp'))}: ${((v.up.uniform_xp || []).reduce((a, b) => a + b, 0) / 1000).toFixed(0)}k</div>`
        : '<span class="muted">—</span>'}</td>`).join('')}</tr>
      ${LISTS.filter(l => vs.some(v => indicesFila(l, v.key).length)).map(l => `<tr><th>${h(listName(l))}</th>${vs.map(v =>
        `<td>${filasListaHtml(l, v) || `<span class="muted">${h(t('cmp_unplaced'))}</span>`}</td>`).join('')}</tr>`).join('')}
      ${slots.map(sl => `<tr class="slotrow"><th>${h(slotEs(sl))}</th>${vs.map(v => {
        const sk = v.skills.find(x => x.sl === sl);
        if (!sk) return `<td><span class="muted">${h(t('cmp_missing_slot'))}</span></td>`;
        const dmg = [];
        (sk.st || []).forEach(st => (st.fx || []).forEach(f => { const d = dano(f); if (d) dmg.push(d); }));
        const otros = [], si = v.skills.indexOf(sk), fxv = fxCmp(v, si);
        (sk.st || []).forEach((st, ti) => (st.fx || []).forEach((f, fi) => { if (!esDano(f)) otros.push({ f, ti, fi }); }));
        const tgC = comunEnEtapas(sk, 'tg'), acC = comunEnEtapas(sk, 'ac');
        const mk = marcasDe(v.p, sk.sl);
        return `<td><button class="cmpsk" data-a="skTip" data-k="${h(v.key)}" data-si="${si}" data-ay="sk" aria-haspopup="dialog" aria-expanded="${tipAbierto(v, si)}"${
          tipAbierto(v, si) ? ' aria-controls="skpop"' : ''}>${nombreSkill(sk)}</button>
          ${Object.keys(mk).length ? `<div class="row" style="margin-bottom:5px">${
            ATRIBUTOS.filter(a => mk[a.k]).map(a => `<span class="tag atributo">${h(a[LANG])}</span>`).join('')}</div>` : ''}
          ${esAjeno(tgC) ? `<div class="row" style="margin-bottom:5px">${objetivoTag(tgC, true)}</div>` : ''}
          ${acC != null ? `<div class="muted" style="margin-bottom:5px">${h(t('st_activation'))}: ${h(txt('act', acC, (sk.st.find(x => x.ac === acC) || {}).av))}</div>` : ''}
          ${(sk.st || []).some(st => st.tg != null && st.tg !== tgC)
            ? `<div class="muted" style="margin-bottom:5px">${(sk.st || []).filter(st => st.tg != null && st.tg !== tgC)
                .map((st, i) => `${h(t('st_stage'))} ${(sk.st.indexOf(st) + 1)}: ${objetivoTexto(st.tg)}`).join(' · ')}</div>` : ''}
          <div class="row" style="gap:4px;margin-bottom:6px">
            ${recargaHtml(v, sk)}
            ${sk.ult != null ? `<span class="tag dim">${h(t('c_ult'))} ${h(sk.ult)}%</span>` : ''}
            ${sk.stk != null ? `<span class="tag dim">${h(t('c_striker'))} ${h(sk.stk)}%</span>` : ''}
          </div>
          ${dmg.length ? `<div class="muted" style="margin-bottom:5px">${dmg.map(d =>
             `<b>${h(d.pct)}%</b>${d.flat != null ? ' +' + h(d.flat) : ''}`).join(' · ')}</div>` : ''}
          ${otros.slice(0, CMP_FX).map(fxv).join('')}
          ${otros.length > CMP_FX ? `<details class="cmpmas"><summary>${h(t(otros.length - CMP_FX === 1 ? 'cmp_mas_1' : 'cmp_mas')
            .replace('{n}', otros.length - CMP_FX))}</summary>${otros.slice(CMP_FX).map(fxv).join('')}</details>` : ''}</td>`;
      }).join('')}</tr>`).join('')}
    </tbody>
  </table></div>
`}
  ${new Set(vs.map(v => v.cid)).size < vs.length ? '' : `<div class="card" style="margin-top:18px">
    <div class="row" style="justify-content:space-between;margin-bottom:8px">
      <h3 style="margin:0">${h(t('cmp_synergy'))}</h3><span class="muted">${syn.score}${artPts(syn.art)} ${h(t('cmp_pts'))}</span></div>
    <div style="height:5px;background:var(--surface-3);border-radius:3px;overflow:hidden;margin-bottom:10px">
      <div style="height:100%;width:${Math.min(100, syn.score * 12)}%;background:linear-gradient(90deg,var(--accent),var(--aviso))"></div></div>
    ${razones.length ? `<ul style="margin:0;padding-left:18px">${razones.map(r => `<li>${h(r)}</li>`).join('')}</ul>`
      : `<p class="muted">${h(t('cmp_no_synergy'))}</p>`}
    <p class="muted" style="margin-top:10px">${h(t('cmp_heuristic'))}</p>
  </div>`}`;
}

// ---------------------------------------------------------------------------
// COMPARATIVA POR EFECTO (#6)
// Cada efecto del análisis (MFF_ANALISIS), por destino y por grupo del catálogo, con lo que tiene cada uno: el número
// del efecto (MFF_CATALOGO.valor: cuál de los números del texto es el suyo), cuánto dura y de qué skills sale. Marca al
// que más da (si dan lo mismo, al que más dura); lo igual en todos va en una línea y lo que tiene uno solo, aparte.
// ---------------------------------------------------------------------------
const CMP_DESTINOS = ['q', 'r', 'e', 'i'];
const SLOT_CORTO = { 'Leader Skill': ['LÍD', 'LDR'], 'Passive': ['PAS', 'PAS'], 'Tier-2 Passive': ['T2', 'T2'],
  'Uniform Passive': ['UNI', 'UNI'], 'Striker Skill': ['STR', 'STR'], 'Active Ult': ['DEF', 'ULT'], 'Active 1': ['A1', 'A1'],
  'Active 2': ['A2', 'A2'], 'Active 3': ['A3', 'A3'], 'Active 4': ['A4', 'A4'], 'Active 5': ['A5', 'A5'] };
function slotCorto (sl) {
  const x = SLOT_CORTO[sl];
  if (!x) throw new Error('slot sin abreviatura: ' + sl);
  return x[LANG === 'es' ? 0 : 1];
}
/** El número del efecto efId en el efecto de skill f: { n, pct } (pct: va con «%»), o null si no tiene número propio. */
function valorFx (f, efId) {
  const m = CATALOGO.valor[f.p];
  if (!m || !(efId in m)) throw new Error(`MFF_CATALOGO.valor no trae el efecto ${efId} del patrón ${f.p}`);
  const i = m[efId];
  if (i === null) return null;
  const patron = fila('desc', f.p).en;
  let pos = -1;
  for (let k = 0; k <= i; k++) pos = patron.indexOf('#', pos + 1);
  return { n: f.v[i], pct: patron[pos + 1] === '%' };
}
function numCmp (x) { return numTxt(x.n) + (x.pct ? '%' : ''); }
/** Las filas de la comparativa: una por destino y efecto, con lo de cada variante (cel[k]: grupos de fuentes con el mismo
 *  número, duración y condición, cada uno con sus slots; tx[k]: el texto de cada fuente, sin repetidos). */
function filasCmp (vs) {
  const filas = new Map();
  vs.forEach((v, k) => {
    for (const [ie, d, objetivo, fuentes] of analisisDe(v).fx) {
      const e = CATALOGO.efectos[ie], clave = d + '|' + e.id;
      if (!filas.has(clave)) filas.set(clave, { d, e, ie, clave, cel: vs.map(() => []), tx: vs.map(() => []) });
      const r = filas.get(clave);
      const cond = [d === 'q' && grupoDe(objetivo) ? txt('tgt', objetivo) : '', condicionAn(v, fuentes)].filter(Boolean).join(' · ');
      for (const src of fuentes) {
        const f = efectoDe(v, src), sk = v.skills[src[0]], sl = sk.sl, val = valorFx(f, e.id), dura = f.d != null ? f.d : null;
        // De una pasiva sin activación y sin duración: está siempre (dura más que cualquier efecto con tiempo).
        const siempre = dura === null && SLOTS_PASIVOS.has(sl) && sk.st[src[1]].ac == null;
        // Si la etiqueta de la skill da varios efectos (Pánico: pánico y más daño recibido), se dice de cuál sale.
        const origen = fuenteAn(v, src).m.efectos.filter(x => x !== 'golpe' && x !== 'otorga').length > 1 ? txt('ab', f.a) : '';
        const firma = JSON.stringify([origen, val, dura, cond, siempre]);
        let g = r.cel[k].find(x => x.firma === firma);
        if (!g) { g = { firma, origen, val, dura, cond, siempre, slots: [] }; r.cel[k].push(g); }
        if (!g.slots.includes(sl)) g.slots.push(sl);
        const tx = marcadores(h(txt('desc', f.p, numerosFx(f)).replace(/<br\s*\/?>/gi, ' ')), f);
        if (!r.tx[k].some(x => x.sl === sl && x.tx === tx && x.dura === dura)) r.tx[k].push({ sl, tx, dura });
      }
    }
  });
  const orden = (r) => [CMP_DESTINOS.indexOf(r.d), CATALOGO.grupos.findIndex(g => g.id === r.e.grupo), r.ie];
  return [...filas.values()].map(r => Object.assign(r, cmpFila(r))).sort((a, b) => {
    const x = orden(a), y = orden(b);
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
  });
}
/** Quién tiene la fila, quién da más (por número y, a igual número, por duración; sin números, por duración; lo de una
 *  pasiva sin activación está siempre: dura más que cualquier efecto con tiempo), si empatan
 *  todos los que la tienen y si es igual en todos (los mismos números, duraciones y condiciones). */
function cmpFila (r) {
  const tienen = r.cel.map((c, k) => c.length ? k : -1).filter(k => k >= 0);
  const nums = r.cel.flatMap(c => c.filter(g => g.val).map(g => g.val));
  const medible = nums.length > 0 && nums.every(x => x.pct === nums[0].pct);
  const metrica = (c) => {
    const n = medible ? Math.max(...c.map(g => g.val ? g.val.n : -Infinity)) : null;
    const dur = Math.max(...c.filter(g => !medible || (g.val && g.val.n === n)).map(g => g.siempre ? Infinity : g.dura == null ? -Infinity : g.dura));
    return [medible ? n : 0, dur];
  };
  const ms = r.cel.map(c => c.length ? metrica(c) : null);
  const top = tienen.reduce((a, k) => (!a || ms[k][0] > a[0] || (ms[k][0] === a[0] && ms[k][1] > a[1])) ? ms[k] : a, null);
  const arriba = tienen.filter(k => ms[k][0] === top[0] && ms[k][1] === top[1]);
  const comparable = top && (top[1] !== -Infinity || medible);
  const firmas = r.cel.map(c => JSON.stringify(c.map(g => g.firma).sort()));
  return {
    tienen,
    mayor: comparable && tienen.length > 1 && arriba.length < tienen.length ? arriba : [],
    empate: comparable && tienen.length > 1 && arriba.length === tienen.length,
    igual: tienen.length === r.cel.length && firmas.every(x => x === firmas[0])
  };
}
/** Un grupo de fuentes de una celda: de qué efecto de la skill sale (si da varios), el número, los slots, la duración y
 *  la condición. Lo igual en todos va sin los slots, que no son los mismos. */
function grupoCmp (g, sinSlots) {
  return `<div class="cpefu">${g.origen ? `<span class="cpeo">${h(g.origen)}</span>` : ''}${g.val ? `<span class="cpev">${h(numCmp(g.val))}</span>` : ''}${
    sinSlots ? '' : g.slots.map(sl => `<span class="slotbadge ${slotClase(sl)}" title="${h(slotEs(sl))}">${h(slotCorto(sl))}</span>`).join('')}${
    g.dura != null ? `<span class="cped">${h(numTxt(g.dura))} s</span>` : ''}${g.cond ? `<span class="cpec">${h(g.cond)}</span>` : ''}</div>`;
}
/** El «?» de un efecto: sus lecturas de PvE y de PvP y a quién le sirve. */
function ayudaEfecto (e) {
  return `<details class="ayuda"><summary title="${h(t('ay_label'))}" aria-label="${h(t('ay_label'))}">?</summary><div class="ayudatx">${
    lecturasAn(e.pve, e.pvp)}${leSirveEfectoHtml(e, (r, x) => `<div class="muted annota">${r} ${x}</div>`)}</div></details>`;
}
/** El nombre de quien va en una celda, que se ve solo en el celular (las columnas pasan a renglones). */
function quienCmp (v) { return `<span class="cpequien">${h(v.uid ? v.sub : v.name)}</span>`; }
function filaCmpHtml (r, vs) {
  const abierta = ui.cmpTextos.includes(r.clave), quien = (k) => quienCmp(vs[k]);
  return `<div class="cpefila" data-clave="${h(r.clave)}"><div class="cpelab"><span class="cpenom">${h(nombreAnTxt(r.e))}</span>${ayudaEfecto(r.e)}${
      dudaHtml('efecto', r.e.id)}${r.empate ? `<span class="cpechip" title="${h(t('cmp_empate_t'))}">${h(t('cmp_empate'))}</span>` : ''}
      <button class="cpetxb" data-a="cmpTextos" data-v="${h(r.clave)}" aria-expanded="${abierta}">${h(t(abierta ? 'cmp_ocultar_tx' : 'cmp_ver_tx'))}</button></div>
    ${r.cel.map((c, k) => !c.length ? `<div class="cpecel no" aria-label="${h(t('cmp_no_lo_tiene'))}">${quien(k)}—</div>`
      : `<div class="cpecel${r.mayor.includes(k) ? ' mayor' : ''}">${quien(k)}${r.mayor.includes(k) ? `<span class="cpemayor" title="${h(t('cmp_mayor_t'))}">${h(t('cmp_mayor'))}</span>` : ''}${
        c.map(g => grupoCmp(g)).join('')}</div>`).join('')}
    ${abierta ? `<div class="cpetx"><div class="cpelab muted">${h(t('cmp_tx_nota'))}</div>${r.tx.map((ls, k) => `<div class="cpecel">${quien(k)}${
      ls.map(x => `<div><span class="slotbadge ${slotClase(x.sl)}">${h(slotCorto(x.sl))}</span> ${x.tx}${x.dura != null ? ` <span class="cped">${h(numTxt(x.dura))} s</span>` : ''}</div>`).join('')
      || '<span class="muted">—</span>'}</div>`).join('')}</div>` : ''}</div>`;
}
// ---------------------------------------------------------------------------
// COMPARATIVA: LAS COLUMNAS, LOS MÉTODOS, SKILL POR SKILL Y LAS LISTAS. Compara un personaje entre sus uniformes y,
// entre personajes distintos, propone un método de comparación.
// ---------------------------------------------------------------------------
/** La cabecera de la comparativa: una columna por variante elegida, con su retrato, su nombre, su versión (un
 *  desplegable si el personaje tiene más de una: cambia esa columna por otra versión suya) y el botón de sacarla. */
function cmpCabHtml (vs) {
  return `<div class="cpecab"><div class="cpelab"></div>${vs.map(v => {
    const suyas = variantesDe(v.ch).filter(x => x.key === v.key || !vs.some(y => y.key === x.key));
    const version = (x) => x.uid ? x.sub : t('base');
    return `<div class="cpecel cpepj">
      ${imgUrl('portrait-' + v.id) ? `<img src="${imgUrl('portrait-' + v.id)}" alt="">` : ''}
      <div class="cpepjn"><b>${h(v.name)}</b>${suyas.length > 1
        ? `<select class="cpever" data-a="cmpVersion" data-key="${h(v.key)}" aria-label="${h(t('cmp_version').replace('{x}', v.name))}">${
            suyas.map(x => `<option value="${x.uid || 'base'}" ${x.key === v.key ? 'selected' : ''}>${h(version(x))}</option>`).join('')}</select>`
        : `<span class="muted">${h(version(v))}</span>`}</div>
      <button class="btn sm danger" data-a="unpick" data-cid="${v.cid}" data-uid="${v.uid || ''}" aria-label="${h(t('cmp_remove'))} ${h(fullLabel(v))}">✕</button></div>`;
  }).join('')}</div>`;
}
/** Los métodos para comparar lo elegido, cada uno con la vista que abre, y el sugerido con su porqué. Sale de si son el
 *  mismo personaje y del rol que les dan las listas (rolEn): versiones de uno, lo que cambia; soportes, lo que le dan al
 *  equipo; un soporte y uno que pega, lo mismo (si lo de uno le llega al otro); los que pegan, o los que las listas no
 *  ubican, efecto por efecto. */
function metodosCmp (vs) {
  const mismo = vs.every(v => v.cid === vs[0].cid);
  const rol = vs.map(v => { const a = rolEn(v, 'pve'), b = rolEn(v, 'pvp'); return { pega: a.dps > 0 || b.dps > 0, soporte: a.soporte > 0 || b.soporte > 0 }; });
  const soloSoporte = rol.map(r => r.soporte && !r.pega), soloPega = rol.map(r => r.pega && !r.soporte);
  let sugerida, razon;
  if (mismo) { sugerida = 'kit'; razon = t('cm_r_mismo').replace('{x}', vs[0].name); }
  else if (rol.every(r => r.soporte)) { sugerida = 'pot'; razon = t('cm_r_soportes'); }
  else if (soloSoporte.some(Boolean) && soloPega.some(Boolean)) {
    sugerida = 'pot';
    razon = t('cm_r_mixto').replace('{a}', vs[soloSoporte.indexOf(true)].name).replace('{b}', vs[soloPega.indexOf(true)].name);
  }
  else if (rol.some(r => r.pega)) { sugerida = 'efecto'; razon = t('cm_r_dps'); }
  else { sugerida = 'efecto'; razon = t('cm_r_sin_rol'); }
  const m = (id, k) => ({ id, titulo: t('cm_' + k + '_t'), que: t('cm_' + k + '_d'), sugerida: id === sugerida });
  return { razon, sugerida, lista: [m('kit', mismo ? 'cambia' : 'kit'), m('efecto', 'efecto'), m('pot', 'pot'), m('pvp', 'pvp'), m('listas', 'listas'), m('ficha', 'ficha')] };
}
/** «Cómo compararlos»: los métodos, con el sugerido y su porqué. Es el selector de vistas de la comparativa. */
function cmpMetodosHtml (ms) {
  return `<div class="cmet"><div class="cmetcab"><h3>${h(t('cm_title'))} ${ayudaHtml(t('cm_note'))}</h3>
      <p class="cmetrazon"><span class="cmetsug">${h(t('cm_sugerida'))}</span> <b>${h(ms.lista.find(m => m.sugerida).titulo)}</b>. ${h(ms.razon)}</p></div>
    <div class="cmetlista" role="group" aria-label="${h(t('cm_title'))}">${ms.lista.map(m =>
      `<button class="cmetb${m.id === ui.cmpVista ? ' on' : ''}${m.sugerida ? ' sug' : ''}" aria-pressed="${m.id === ui.cmpVista}" data-a="cmpVista" data-v="${m.id}">
        <b>${h(m.titulo)}</b>${m.sugerida ? `<span class="cmetsug">${h(t('cm_sugerida'))}</span>` : ''}<span class="cmetque">${h(m.que)}</span></button>`).join('')}</div>
  </div>`;
}
/** Skill por skill: una fila por slot y una columna por variante, con el daño de cada skill (las barras comparten
 *  escala), cada cuánto y sus efectos con el color de a quién le llegan. Si todas son versiones del mismo personaje, lo
 *  que cada una suma, cambia o pierde se marca contra la de referencia (la primera, o la que se elija) y, con «Solo lo que
 *  cambia», las skills iguales en todas se juntan al pie. */
function cmpPorKit (vs) {
  const kits = vs.map(kitDe), mismo = vs.every(v => v.cid === vs[0].cid), todas = variantesDe(vs[0].ch).length;
  const iRef = mismo ? Math.max(0, vs.findIndex(v => v.key === ui.cmpRef)) : -1;
  const ref = mismo ? new Map(kits[iRef].map(k => [k.sl, k])) : null, nomRef = mismo ? (vs[iRef].uid ? vs[iRef].sub : t('base')) : '';
  const max = Math.max(1, ...kits.flatMap(ks => ks.map(k => k.dano)));
  const totales = kits.map(ks => ks.reduce((a, k) => a + k.dano, 0)), maxTotal = Math.max(1, ...totales);
  const slots = SLOT_ORDER.filter(sl => kits.some(ks => ks.some(k => k.sl === sl)));
  const difs = slots.map(sl => kits.map((ks, i) => { const k = ks.find(x => x.sl === sl); return mismo && i !== iRef && k ? difSkill(k, ref.get(sl)) : null; }));
  const cambia = (d) => d.nueva || d.marcas.size > 0 || d.perdidos.length > 0 || d.dano !== 0;
  // Con «Solo lo que cambia», una skill que no cambia en ninguna versión (y que tienen todas) no lleva fila.
  const quieta = slots.map((sl, f) => mismo && ui.cmpCambios && kits.every(ks => ks.some(k => k.sl === sl)) && difs[f].every(d => !d || !cambia(d)));
  const celda = (sl, f) => (v, i) => {
    const k = kits[i].find(x => x.sl === sl), dif = difs[f][i];
    if (!k) return `<div class="cpecel no" aria-label="${h(t('cmp_missing_slot'))}">${quienCmp(v)}—</div>`;
    const igual = dif && !cambia(dif) && ui.cmpCambios;
    return `<div class="cpecel ckcel${i === iRef ? ' ref' : ''}">${quienCmp(v)}
      <div class="cknom"><button class="cmpsk" data-a="skTip" data-k="${h(v.key)}" data-si="${k.si}" data-ay="sk" aria-haspopup="dialog" aria-expanded="${tipAbierto(v, k.si)}"${
        tipAbierto(v, k.si) ? ' aria-controls="skpop"' : ''}>${h(nombreSkillTxt(k.sk))}</button>${dif && dif.nueva ? `<span class="tag solid knueva">${h(t('kit_nueva'))}</span>` : ''}</div>
      ${k.dano || (dif && !dif.nueva && dif.dano) ? `<div class="kitc dano">${kitDanoHtml(k, max, dif)}</div>` : ''}
      <div class="ckcuando">${h(kitCuando(k))}</div>
      ${igual ? `<span class="ckigual">${h(t('cmp_igual_ref').replace('{x}', nomRef))}</span>`
        : `<div class="kitc fx">${kitDestinoHtml(v, k, ['e', 'i'], dif)}${kitDestinoHtml(v, k, ['q'], dif)}${kitDestinoHtml(v, k, ['r'], dif)}${
            k.sinClasificar ? `<span class="kfx sc">${h(t('kit_sc').replace('{n}', k.sinClasificar))}</span>` : ''}</div>`}
    </div>`;
  };
  const cuenta = (ks, ds) => new Set(ks.flatMap(k => k.efectos.filter(x => ds.includes(x.d)).map(x => x.clave))).size;
  return `<div class="cpe ck" style="--cpe-n:${vs.length}">
    <div class="row cpectl">
      <div class="kitley"><span class="kdot e"></span>${h(t('an_e'))} <span class="kdot q"></span>${h(t('an_q'))} <span class="kdot r"></span>${h(t('an_r'))}</div>
      ${mismo ? `<label class="chk"><input type="checkbox" data-a="cmpCambios"${ui.cmpCambios ? ' checked' : ''}> ${h(t('cmp_cambios'))}</label>
        <span class="muted ckrefnota">${h(t('kit_dif_note').replace(/\{x\}/g, nomRef))}${todas > vs.length
          ? ' ' + h(t('cmp_versiones_mas').replace('{x}', vs[0].name).replace('{n}', todas).replace('{m}', vs.length)) : ''}</span>` : ''}
    </div>
    ${cmpCabHtml(vs)}
    <section class="cpesec">
      ${mismo ? `<div class="cpefila ckref"><div class="cpelab"><span class="cpenom">${h(t('cmp_ref'))}</span>${ayudaHtml(t('cmp_ref_t'))}</div>${vs.map((v, i) =>
        `<div class="cpecel">${i === iRef ? `<span class="tag solid ckesref">${h(t('cmp_ref'))}</span>`
          : `<button class="btn sm" data-a="cmpRef" data-key="${h(v.key)}">${h(t('cmp_ref_usar'))}</button>`}</div>`).join('')}</div>` : ''}
      <div class="cpefila cktotal"><div class="cpelab"><span class="cpenom">${h(t('cmp_total'))}</span>${ayudaHtml(t('cmp_total_t'))}</div>${vs.map((v, i) => {
        const d = mismo && i !== iRef ? totales[i] - totales[iRef] : 0;
        return `<div class="cpecel">${quienCmp(v)}<span class="kbarra"><i style="width:${Math.max(3, Math.round(100 * totales[i] / maxTotal))}%"></i></span>
          <span class="knum"><b>${h(numTxt(totales[i]))}%</b>${d ? `<span class="kdelta ${d > 0 ? 'sube' : 'baja'}">${d > 0 ? '▲' : '▼'} ${h(numTxt(Math.abs(d)))}</span>` : ''}</span></div>`; }).join('')}</div>
      <div class="cpefila ckcuenta"><div class="cpelab"><span class="cpenom">${h(t('cmp_efectos'))}</span></div>${kits.map((ks, i) =>
        `<div class="cpecel">${quienCmp(vs[i])}<span class="ckn"><span class="kfx e">${cuenta(ks, ['e', 'i'])}</span><span class="kfx q">${cuenta(ks, ['q'])}</span><span class="kfx r">${cuenta(ks, ['r'])}</span></span></div>`).join('')}</div>
    </section>
    <section class="cpesec">
      ${slots.map((sl, f) => quieta[f] ? '' : `<div class="cpefila ckfila" data-sl="${h(sl)}"><div class="cpelab"><span class="slotbadge ${slotClase(sl)}">${h(slotEs(sl))}</span></div>${vs.map(celda(sl, f)).join('')}</div>`).join('')}
      ${quieta.some(Boolean) ? `<div class="ckquietas"><span class="muted">${h(t('cmp_sin_cambios'))}:</span> ${slots.filter((sl, f) => quieta[f]).map(sl =>
        `<span class="slotbadge ${slotClase(sl)}">${h(slotEs(sl))}</span>`).join(' ')}</div>` : ''}
    </section>
    <p class="muted cpepie">${h(t('cmp_total_t'))}</p>
  </div>`;
}
/** Las filas de una lista en las que está una variante, como etiquetas con su color; nada si no está. */
function filasListaHtml (l, v) {
  const rows = rowsOf(l);
  return indicesFila(l, v.key).map(i => placaFila(l, i)).join(' ');
}
/** El rol de una variante en un contexto según las listas (rolEn), en palabras. */
function rolTxt (v, ctx) {
  const r = rolEn(v, ctx);
  // El nivel más alto que las listas de ese contexto le dan a cada rol.
  const tope = (rol) => Math.max(...Object.values(ROLES_LISTAS[ctx]).flatMap(filas => Object.values(filas).filter(x => x[0] === rol).map(x => x[1])));
  const nivel = (k, rol) => t(k).replace('{n}', r[rol]).replace('{m}', tope(rol));
  const xs = [r.dps > 0 ? nivel('cmp_rol_dps', 'dps') : '', r.soporte > 0 ? nivel('cmp_rol_soporte', 'soporte') : '', r.lider ? t('cmp_rol_lider') : '',
    r.striker ? t('cmp_rol_striker') : '', r.fuera ? t('cmp_rol_fuera') : ''].filter(Boolean);
  return xs.length ? xs.join(' · ') : t('cmp_rol_nada');
}
/** En las listas: el rol que les dan las listas en PvE y en PvP y, lista por lista (las de personajes en las que está
 *  alguno), la fila de cada uno. */
function cmpEnListas (vs) {
  const grupos = listasAgrupadas().map(g => ({ g, ls: g.ls.filter(l => tipoLista(l) === 'personajes' && vs.some(v => indicesFila(l, v.key).length)) })).filter(x => x.ls.length);
  const celda = (v, cuerpo) => `<div class="cpecel${cuerpo ? '' : ' no'}">${quienCmp(v)}${cuerpo || '—'}</div>`;
  return `<div class="cpe cli" style="--cpe-n:${vs.length}">
    ${cmpCabHtml(vs)}
    <section class="cpesec"><div class="cpesech"><h3>${h(t('cmp_rol'))} ${ayudaHtml(t('cmp_rol_t'))}</h3></div>
      ${['pve', 'pvp'].map(ctx => `<div class="cpefila"><div class="cpelab"><span class="cpenom">${ctx === 'pve' ? 'PvE' : 'PvP'}</span></div>${vs.map(v => {
        const r = rolEn(v, ctx), tiene = r.dps > 0 || r.soporte > 0 || r.lider || r.striker || r.fuera;
        return `<div class="cpecel${tiene ? '' : ' no'}">${quienCmp(v)}${tiene ? `<span>${h(rolTxt(v, ctx))}</span>` : h(t('cmp_rol_nada'))}</div>`; }).join('')}</div>`).join('')}
    </section>
    ${grupos.map(({ g, ls }) => `<section class="cpesec"><div class="cpesech"><h3>${h(t(g.k))}</h3></div>
      ${ls.map(l => `<div class="cpefila"><div class="cpelab"><button class="cplista" data-a="verLista" data-id="${l.id}">${h(listName(l))}</button>${
        l.gameVersion ? `<span class="muted cplver">${h(l.gameVersion)}</span>` : ''}</div>${vs.map(v => celda(v, filasListaHtml(l, v))).join('')}</div>`).join('')}
    </section>`).join('')}
  </div>`;
}

function cmpPorEfecto (vs, soloPvp) {
  const filas = filasCmp(vs).filter(r => !soloPvp || pesaEnPvp(r.d, r.e.id));
  if (!filas.length) return `<div class="cpe" style="--cpe-n:${vs.length}">${cmpCabHtml(vs)}<div class="empty">${h(t('cmp_pvp_vacio'))}</div></div>`;
  const destinos = CMP_DESTINOS.filter(d => filas.some(r => r.d === d) && (ui.cmpDestino === 'todo' || ui.cmpDestino === d));
  const nombre = (v) => v.uid ? v.sub : v.name;
  const seccion = (d) => {
    const fs = filas.filter(r => r.d === d);
    const iguales = ui.cmpIguales ? fs.filter(r => r.igual) : [];
    const solos = ui.cmpSolos ? fs.filter(r => r.tienen.length === 1 && !iguales.includes(r)) : [];
    const resto = fs.filter(r => !iguales.includes(r) && !solos.includes(r));
    let grupo = null;
    const cuerpo = resto.map(r => {
      const g = r.e.grupo !== grupo ? CATALOGO.grupos.find(x => x.id === r.e.grupo) : null;
      grupo = r.e.grupo;
      return (g ? `<div class="cpegrupo">${h(bi(g))}</div>` : '') + filaCmpHtml(r, vs);
    }).join('');
    return `<section class="cpesec" data-d="${d}"><div class="cpesech"><h3><i class="cpedot ${d}"></i>${h(t('an_' + d))}</h3></div>
      ${cuerpo}
      ${iguales.map(r => `<div class="cpeigual"><span class="cpechip">${h(t('cmp_igual'))}</span><b>${h(nombreAnTxt(r.e))}</b>${
        r.cel[0].map(g => grupoCmp(g, true)).join('')}</div>`).join('')}
      ${solos.length ? `<div class="cpesolo"><div class="cpelab">${h(t('cmp_solo'))}</div>${vs.map((v, k) => `<ul class="cpecel">${solos.some(r => r.tienen[0] === k) ? `<li class="cpequien">${h(nombre(v))}</li>` : ''}${
        solos.filter(r => r.tienen[0] === k).map(r => `<li><span class="cpesolon">${h(nombreAnTxt(r.e))}</span>${r.cel[k].map(g => grupoCmp(g)).join('')}</li>`).join('')
        }</ul>`).join('')}</div>` : ''}
    </section>`;
  };
  return `<div class="cpe" style="--cpe-n:${vs.length}">
    <div class="row cpectl">
      <div class="seg" role="group" aria-label="${h(t('cmp_destino'))}">${['todo'].concat(CMP_DESTINOS.filter(d => filas.some(r => r.d === d))).map(d =>
        `<button class="${ui.cmpDestino === d ? 'on' : ''}" aria-pressed="${ui.cmpDestino === d}" data-a="cmpDestino" data-v="${d}">${
          d === 'todo' ? '' : `<i class="cpedot ${d}"></i>`}${h(t(d === 'todo' ? 'cmp_todo' : 'an_' + d))}</button>`).join('')}</div>
      <label class="chk"><input type="checkbox" data-a="cmpIguales"${ui.cmpIguales ? ' checked' : ''}> ${h(t('cmp_iguales'))}</label>
      <label class="chk"><input type="checkbox" data-a="cmpSolos"${ui.cmpSolos ? ' checked' : ''}> ${h(t('cmp_solos'))}</label>
    </div>
    <div class="cpeley muted"><span><span class="cpev">40%</span> ${h(t('cmp_ley_valor'))}</span><span><span class="cped">5 s</span> ${h(t('cmp_ley_dura'))}</span>
      <span><span class="slotbadge">A3</span> ${h(t('cmp_ley_slot'))}</span><span><span class="cpemayor">${h(t('cmp_mayor'))}</span> ${h(t('cmp_mayor_t'))}</span></div>
    ${cmpCabHtml(vs)}
    ${destinos.map(seccion).join('')}
    <p class="muted cpepie">${h(t('cmp_ef_pie'))}</p>
  </div>`;
}

// ---------------------------------------------------------------------------
// COMPARATIVA POR POTENCIADOR
// Cada potenciador (un efecto del catálogo que alguien puede tener a su favor) en una fila y, al lado, lo que tiene de él
// cada personaje comparado: de sus skills (para él, el equipo o sus invocaciones; las que van al equipo desde el
// liderazgo o una pasiva son su liderazgo y su soporte) y de su artefacto. Cada fuente dice de dónde sale en un
// tooltip; si hay más de una con número, debajo va la suma (lo que se acumula se suma, lo que no cuenta una vez, la
// mayor: catálogo, acumula), por cada grupo de a quiénes llega; y al pie, a quiénes del roster les llega.
// ---------------------------------------------------------------------------
const SLOTS_SOPORTE_SKILL = new Set(['Passive', 'Tier-2 Passive', 'Uniform Passive']);
/** A quién llega una fuente, como clave: 'propio', 'inv' (sus invocaciones), 'todos' (todos los aliados) o la
 *  restricción «tipo|valor». */
function destinoPot (r) { return r ? r.join('|') : 'todos'; }
function destinoPotTxt (k) {
  if (k === 'propio') return t('pb_propio');
  if (k === 'inv') return t('an_i');
  if (k === 'todos') return t('pb_todos');
  const i = (TB.tgt || []).findIndex(x => x.r && x.r.join('|') === k);
  return i >= 0 ? txt('tgt', i) : grupoTitulo(k.split('|'));
}
/** ¿Le llega a v una fuente con destino k? */
function llegaPot (k, v) { return k === 'propio' || k === 'todos' || (k !== 'inv' && aplicaA({ r: k.split('|') }, v)); }
/** El nombre de una skill, en texto. */
function nombreSkillTxt (sk) { const f = fila('name', sk.n); return f ? (LANG === 'es' && f.es != null ? f.es : f.en) : ''; }
/** Un renglón de la pasiva de un artefacto en texto, con los valores de est estrellas («?» donde la fuente no los trae). */
function lineaArtefactoTxt (a, ln, est) {
  const vals = a.valores[est] || [], es = LANG === 'en' ? ln.t : TXT[ln.t];
  return (es == null ? ln.t : es).replace(/\[P(\d+)\]/g, (_, n) => vals[n - 1] != null ? vals[n - 1] : '?');
}
/** Las filas: una por potenciador, con las fuentes de cada personaje (cel[k]). Cada fuente: { tipo ('skill', 'lid',
 *  'sop' o 'art'), sl, nombre, val ({ n, pct } o null), sumable (su número es el de este potenciador), dura, cond,
 *  dest, tx (HTML) }. */
function filasPot (vs) {
  const filas = new Map(), est = ui.artEst;
  const fila_ = (ie) => {
    const e = CATALOGO.efectos[ie];
    if (!filas.has(e.id)) filas.set(e.id, { e, ie, cel: vs.map(() => []) });
    return filas.get(e.id);
  };
  vs.forEach((v, k) => {
    for (const [ie, d, objetivo, fuentes] of analisisDe(v).fx) {
      const e = CATALOGO.efectos[ie];
      if (d === 'r' || e.grupo === 'golpe' || e.id === 'otorga') continue;
      if (typeof e.acumula !== 'boolean') throw new Error('efecto a favor sin acumula en el catálogo: ' + e.id);
      const dest = d === 'e' ? 'propio' : d === 'i' ? 'inv' : destinoPot(grupoDe(objetivo)), cond = condicionAn(v, fuentes);
      for (const src of fuentes) {
        const f = efectoDe(v, src), sk = v.skills[src[0]], st = sk.st[src[1]];
        const tipo = d !== 'q' ? 'skill' : sk.sl === 'Leader Skill' ? 'lid' : SLOTS_SOPORTE_SKILL.has(sk.sl) ? 'sop' : 'skill';
        const val = valorFx(f, e.id);
        const r = fila_(ie);
        const tx = marcadores(h(txt('desc', f.p, numerosFx(f)).replace(/<br\s*\/?>/gi, ' ')), f);
        if (r.cel[k].some(x => x.sl === sk.sl && x.tx === tx && x.dest === dest)) continue;
        r.cel[k].push({ tipo, sl: sk.sl, nombre: nombreSkillTxt(sk), val, sumable: !!val, dura: f.d != null ? f.d : null,
          cond, act: st.ac != null ? txt('act', st.ac, st.av) : '', dest, tx });
      }
    }
    const a = ARTES.find(x => x.p === v.ch.p);
    if (!a) return;
    const dest = a.a === 'propio' ? 'propio' : destinoPot(a.a);
    for (const f of a.fx) {
      const efs = CATALOGO.soporte[f.s].efectos, ln = a.lineas[f.l];
      const n = f.p != null ? (a.valores[est] || [])[f.p - 1] : null;
      const val = n != null ? { n: parseFloat(n), pct: ln.t.includes(`[P${f.p}]%`) } : null;
      for (const id of efs) {
        const ie = CATALOGO.efectos.findIndex(x => x.id === id), e = CATALOGO.efectos[ie];
        if (typeof e.acumula !== 'boolean') throw new Error('efecto a favor sin acumula en el catálogo: ' + e.id);
        fila_(ie).cel[k].push({ tipo: 'art', sl: null, nombre: a.name + ' ' + est + '★', val, sumable: !!val && efs.length === 1,
          dura: null, cond: '', act: '', dest, tx: h(lineaArtefactoTxt(a, ln, est)), sinValor: f.p != null && n == null });
      }
    }
  });
  const orden = (r) => [CATALOGO.grupos.findIndex(g => g.id === r.e.grupo), r.ie];
  return [...filas.values()].sort((a, b) => { const x = orden(a), y = orden(b); return x[0] - y[0] || x[1] - y[1]; });
}
/** La suma de unas fuentes, por unidad (con «%» y sin): lo que se acumula se suma; lo que no, la mayor. «+60% · +200». */
function sumaPot (fs, acumula) {
  const por = new Map();
  for (const x of fs) { const u = x.val.pct; por.set(u, acumula ? (por.get(u) || 0) + x.val.n : Math.max(por.has(u) ? por.get(u) : -Infinity, x.val.n)); }
  return [...por].map(([pct, n]) => numCmp({ n, pct })).join(' · ');
}
/** Las sumas de una celda: una por cada grupo de a quiénes llega (él, todos los aliados, cada grupo, sus invocaciones),
 *  con las fuentes con número que le llegan a ese grupo; solo si hay al menos dos fuentes con número. */
function sumasPot (v, c, acumula) {
  const nums = c.filter(x => x.sumable);
  if (nums.length < 2) return [];
  const out = [], ds = [...new Set(c.map(x => x.dest))];
  const linea = (k, fs) => { if (fs.length) out.push({ k, fs, txt: sumaPot(fs, acumula) }); };
  linea('propio', nums.filter(x => llegaPot(x.dest, v)));
  if (ds.includes('todos')) linea('todos', nums.filter(x => x.dest === 'todos'));
  for (const d of ds) if (d !== 'propio' && d !== 'todos' && d !== 'inv') linea(d, nums.filter(x => x.dest === 'todos' || x.dest === d));
  if (ds.includes('inv')) linea('inv', nums.filter(x => x.dest === 'inv'));
  // Una línea igual a la de él (las mismas fuentes) no dice nada nuevo.
  return out.filter((l, i) => i === 0 || l.fs.length !== out[0].fs.length || l.fs.some(x => !out[0].fs.includes(x)));
}
const TIPO_POT = { skill: 'pb_t_skill', lid: 'pb_t_lid', sop: 'pb_t_sop', art: 'pb_t_art' };
/** Una fuente: de dónde sale, su número, cuánto dura y a quién llega; el tooltip dice todo eso con el texto del juego. */
function fuentePotHtml (x) {
  const badge = x.tipo === 'art' ? `<span class="slotbadge art">${h(t('pb_art_corto'))}</span>`
    : `${x.tipo === 'sop' ? `<span class="slotbadge sop">${h(t('pb_sop_corto'))}</span>` : ''}<span class="slotbadge ${slotClase(x.sl)}">${h(slotCorto(x.sl))}</span>`;
  const origen = x.tipo === 'art' ? x.nombre : slotEs(x.sl) + (x.nombre ? ' · ' + x.nombre : '');
  const notas = [x.tipo === 'lid' ? t('pb_nota_lid') : '', x.val && !x.sumable ? t('pb_nota_nosuma') : '',
    x.sinValor ? t('pb_nota_sinvalor') : '', x.tipo === 'art' && !x.val && !x.sinValor ? t('pb_nota_sinnum') : ''].filter(Boolean);
  return `<span class="cpbfu" tabindex="0">${badge}${x.val ? `<span class="cpev${x.sumable ? '' : ' nosuma'}">${h(numCmp(x.val))}</span>` : ''}${
      x.dura != null ? `<span class="cped">${h(numTxt(x.dura))} s</span>` : ''}${x.dest !== 'propio' ? `<span class="cpbdest">→ ${h(destinoPotTxt(x.dest))}</span>` : ''}
    <span class="cpbtip" role="tooltip"><span><b>${h(t(TIPO_POT[x.tipo]))}</b> · ${h(origen)}</span>
      <span class="cpbtx">${x.tx}</span>
      ${x.act ? `<span>${h(t('st_activation'))}: ${h(x.act)}</span>` : ''}${x.cond ? `<span>${h(x.cond)}</span>` : ''}
      ${x.dura != null ? `<span>${h(t('pb_dura').replace('{s}', numTxt(x.dura)))}</span>` : ''}
      <span>${h(t('pb_llega'))}: ${h(destinoPotTxt(x.dest))}</span>
      ${notas.map(n => `<span class="muted">${h(n)}</span>`).join('')}</span></span>`;
}
/** El pie de una celda: a quiénes del roster les llega lo que tiene. Un grupo se toca y abre la lista. */
function piePot (v, c) {
  const ds = [...new Set(c.map(x => x.dest))];
  return `<div class="cpbpie"><span class="muted">${h(t('pb_pie'))}:</span> ${ds.map(d => d === 'propio' ? `<span class="tag dim">${h(v.uid ? v.sub : v.name)}</span>`
    : d === 'inv' ? `<span class="tag dim">${h(t('an_i'))}</span>`
    : d === 'todos' ? `<span class="tag dim">${h(t('pb_todos_roster').replace('{n}', CHARS.length))}</span>`
    : `<button class="tag objetivo grupo" data-a="verGrupo" data-r="${h(d)}" title="${h(t('al_ver'))}">${h(destinoPotTxt(d))} · ${
        h(t('al_count').replace('{n}', alcanzados(d.split('|')).length))}</button>`).join(' ')}</div>`;
}
function cmpPorPotenciador (vs) {
  const filas = filasPot(vs);
  let grupo = null;
  const cuerpo = filas.map(r => {
    const g = r.e.grupo !== grupo ? CATALOGO.grupos.find(x => x.id === r.e.grupo) : null;
    grupo = r.e.grupo;
    return (g ? `<div class="cpegrupo">${h(bi(g))}</div>` : '') + `<div class="cpefila" data-e="${h(r.e.id)}">
      <div class="cpelab"><span class="cpenom">${h(nombreAnTxt(r.e))}</span>${ayudaEfecto(r.e)}${dudaHtml('efecto', r.e.id)}
        <span class="cpechip" title="${h(t(r.e.acumula ? 'pb_acumula_t' : 'pb_noacumula_t'))}">${h(t(r.e.acumula ? 'pb_acumula' : 'pb_noacumula'))}</span></div>
      ${r.cel.map((c, k) => !c.length ? `<div class="cpecel no" aria-label="${h(t('cmp_no_lo_tiene'))}">${quienCmp(vs[k])}—</div>`
        : `<div class="cpecel">${quienCmp(vs[k])}${c.map(fuentePotHtml).join('')}${(() => {
            const s = sumasPot(vs[k], c, r.e.acumula);
            return s.length ? `<div class="cpbsuma"><span class="muted">${h(t(r.e.acumula ? 'pb_suma' : 'pb_mayor'))}</span>${
              s.map(l => `<span><span class="muted">${h(l.k === 'propio' ? t('pb_el') : destinoPotTxt(l.k))}:</span> <span class="cpev">${h(l.txt)}</span></span>`).join('')}</div>` : '';
          })()}${piePot(vs[k], c)}</div>`).join('')}</div>`;
  }).join('');
  return `<div class="cpe cpb" style="--cpe-n:${vs.length}">
    <div class="cpeley muted"><span><span class="slotbadge">A3</span> ${h(t('cmp_ley_slot'))}</span><span><span class="slotbadge sop">${h(t('pb_sop_corto'))}</span> ${h(t('pb_t_sop'))}</span>
      <span><span class="slotbadge art">${h(t('pb_art_corto'))}</span> ${h(t('pb_t_art'))} <span class="seg cpbest" role="group" aria-label="${h(t('pb_t_art'))}">${['3', '4', '5', '6'].map(e =>
        `<button class="${e === ui.artEst ? 'on' : ''}" aria-pressed="${e === ui.artEst}" data-a="artEst" data-v="${e}">${e}★</button>`).join('')}</span></span><span>${h(t('pb_ley_tip'))}</span></div>
    ${cmpCabHtml(vs)}
    <section class="cpesec">${cuerpo}</section>
    <p class="muted cpepie">${h(t('pb_nota_pie'))}</p>
  </div>`;
}

// ---------------------------------------------------------------------------
// QUÉ HACE CON SUS SKILLS (#33, con #7)
// El análisis de cada variante con números: de MFF_ANALISIS, cada efecto con su mayor número (MFF_CATALOGO.valor), de qué
// skills sale, cuánto dura y cada cuánto (tiempo activo: duración ÷ recarga, una estimación); qué tan raro es en el roster
// y qué tan alto es su número entre los que lo tienen; el daño de cada skill; lo que el catálogo lee distinto en PvE y en
// PvP; y lo que más vale en PvP (MFF_CATALOGO.pvp, según Ezequiel). Lo usan el Resumen (el bloque) y
// la pestaña Skills (la lectura de cada una).
// ---------------------------------------------------------------------------
const SLOTS_PASIVOS = new Set(['Leader Skill', 'Passive', 'Tier-2 Passive', 'Uniform Passive']);
const AN_RARO = 15;        // lo tiene a lo sumo este % de las variantes
const AN_ALTO = 90;        // su número es tanto o más que el de este % de las que lo tienen
const AN_ALTO_MIN = 20;    // con menos variantes para comparar, no se dice «alto»
const AN_N = 6;            // filas a la vista en cada panel; el resto, plegado
/** De cada destino y efecto, en todo el roster: cuántas variantes lo tienen y el mayor número de cada una. */
let _RAREZA = null;
function rarezaAn () {
  if (_RAREZA) return _RAREZA;
  const m = new Map(), ps = Object.keys(ANALISIS);
  for (const p of ps) {
    const vista = new Map();
    for (const [ie, d, , fuentes] of ANALISIS[p].fx) {
      const e = CATALOGO.efectos[ie], k = d + '|' + e.id;
      let mx = vista.has(k) ? vista.get(k) : null;
      for (const [si, ti, fi] of fuentes) {
        const val = valorFx(SKILLS[p][si].st[ti].fx[fi], e.id);
        if (val && (!mx || val.n > mx.n)) mx = val;
      }
      vista.set(k, mx);
    }
    for (const [k, mx] of vista) {
      if (!m.has(k)) m.set(k, { n: 0, vals: [] });
      const r = m.get(k); r.n++;
      if (mx) r.vals.push(mx);
    }
  }
  _RAREZA = { total: ps.length, m };
  return _RAREZA;
}
/** Lo que distingue a una fila: { tienen: % de las variantes que la tienen, raro, percentil (o null), alto }. */
function distincionAn (f) {
  const R = rarezaAn(), r = R.m.get(f.d + '|' + f.e.id);
  const tienen = Math.round(100 * r.n / R.total);
  let percentil = null;
  if (f.val) {
    const comp = r.vals.filter(x => x.pct === f.val.pct);
    if (comp.length >= AN_ALTO_MIN) percentil = Math.floor(100 * comp.filter(x => x.n <= f.val.n).length / comp.length);
  }
  return { tienen, raro: tienen <= AN_RARO, percentil, alto: percentil !== null && percentil >= AN_ALTO };
}
/** ¿Es de lo que más pesa en PvP (MFF_CATALOGO.pvp)? Para él o sus invocaciones, la prioridad; para el equipo, el soporte. */
function pesaEnPvp (d, efId) {
  return (d === 'e' || d === 'i') ? CATALOGO.pvp.prioridad.includes(efId) : d === 'q' && CATALOGO.pvp.soporte.includes(efId);
}
/** Las filas del análisis de v: una por destino y efecto, con sus fuentes (skill, slot, número, duración y tiempo activo),
 *  el mayor número, si sale solo de pasivas (siempre activo), su mayor tiempo activo y a qué aliados va. */
function filasAn (v) {
  const filas = new Map();
  for (const [ie, d, objetivo, fuentes] of analisisDe(v).fx) {
    const e = CATALOGO.efectos[ie], clave = d + '|' + e.id;
    if (!filas.has(clave)) filas.set(clave, { d, e, ie, clave, fuentes: [], objetivos: [] });
    const r = filas.get(clave);
    if (d === 'q' && objetivo != null && !r.objetivos.includes(objetivo)) r.objetivos.push(objetivo);
    for (const [si, ti, fi] of fuentes) {
      const sk = v.skills[si], st = sk.st[ti], f = st.fx[fi], val = valorFx(f, e.id), dura = f.d != null ? f.d : null;
      // Tiempo activo: de las skills con recarga y con duración; la curación no (la fuente le pone 1 s).
      const uso = !SLOTS_PASIVOS.has(sk.sl) && sk.cd > 0 && dura != null && e.id !== 'curacion' ? Math.min(1, dura / sk.cd) : null;
      // La activación de la etapa: una pasiva que se activa (al estar mermado, al morir…) no está siempre.
      r.fuentes.push({ si, sl: sk.sl, val, dura, uso, cd: sk.cd, ac: st.ac != null ? txt('act', st.ac, st.av) : null });
    }
  }
  return [...filas.values()].map(r => {
    const vals = r.fuentes.map(x => x.val).filter(Boolean), usos = r.fuentes.map(x => x.uso).filter(x => x !== null);
    const val = vals.length ? vals.reduce((a, b) => b.n > a.n ? b : a) : null;
    const pasivas = r.fuentes.every(x => SLOTS_PASIVOS.has(x.sl));
    return Object.assign(r, { val, pasiva: pasivas && r.fuentes.every(x => x.ac === null), activada: pasivas && r.fuentes.some(x => x.ac !== null),
      uso: usos.length ? Math.max(...usos) : null, pvp: pesaEnPvp(r.d, r.e.id) });
  }).map(r => Object.assign(r, { dist: distincionAn(r) }));
}
/** El daño de cada skill (la suma de sus golpes, en % del ataque) y su parte del total. */
function danoSkillsAn (v) {
  const xs = v.skills.map((sk, si) => ({ si, sl: sk.sl, n: (sk.st || []).reduce((a, st) => a + (st.fx || []).reduce((b, f) => { const d = dano(f); return b + (d ? d.pct : 0); }, 0), 0) }));
  const total = xs.reduce((a, x) => a + x.n, 0);
  return { total, xs: xs.filter(x => x.n > 0).map(x => Object.assign(x, { parte: Math.round(100 * x.n / total) })) };
}
/** Los slots de una fila, sin repetidos y en el orden de la skill. */
function slotsAn (fuentes) { return [...new Set(fuentes.map(x => x.sl))].map(sl => `<span class="slotbadge ${slotClase(sl)}" title="${h(slotEs(sl))}">${h(slotCorto(sl))}</span>`).join(''); }
function duraAn (fuentes) {
  const ds = [...new Set(fuentes.map(x => x.dura).filter(x => x != null))].sort((a, b) => a - b);
  return ds.length ? `<span class="cped">${h(ds.length > 1 ? numTxt(ds[0]) + '–' + numTxt(ds[ds.length - 1]) : numTxt(ds[0]))} s</span>` : '';
}
/** La marca de lo que distingue a una fila: «más que el N%» o «lo tiene el N%»; '' si nada. */
function marcaAn (dist) {
  if (dist.alto) return `<span class="qhmarca alto" title="${h(t('an_alto_t'))}">${h(t('an_alto').replace('{n}', dist.percentil))}</span>`;
  if (dist.raro) return `<span class="qhmarca raro" title="${h(t('an_raro_t'))}">${h(t('an_raro').replace('{n}', dist.tienen))}</span>`;
  return '';
}
function pvpAn () { return `<span class="qhmarca pvp" title="${h(bi(CATALOGO.pvp.nota))}">PvP</span>`; }
/** Cuándo está: siempre (pasivas sin activación), cuando se activa (pasivas que se activan: al estar mermado, al morir…,
 *  con su recarga), su tiempo activo (con la duración y la recarga de la que más dura) o con la definitiva o el striker,
 *  que van por carga. */
function cuandoAn (r) {
  const aliados = r.objetivos.filter(o => grupoDe(o)).map(o => txt('tgt', o)), ali = aliados.length ? ' · ' + h(aliados.join(', ')) : '';
  if (r.pasiva) return `<span class="qhsiempre">${h(t('an_siempre'))}${ali}</span>`;
  if (r.activada) {
    const cuando = [...new Set(r.fuentes.map(x => x.ac === null ? t('an_siempre') : x.ac + (x.cd > 0 ? ' · ' + t('an_recarga').replace('{c}', numTxt(x.cd)) : '')))];
    return `<span class="qhsiempre">${h(t('st_activation'))}: ${h(cuando.join(' / '))}${ali}</span>`;
  }
  if (r.uso === null) return `<span class="muted qhuso">${h(t('an_por_carga'))}</span>`;
  const x = r.fuentes.filter(f => f.uso === r.uso)[0];
  return `<div class="qhuso"><div class="qhbarra ${r.d}"><i style="width:${Math.round(100 * r.uso)}%"></i></div><span>${
    h(t('an_uso').replace('{n}', Math.round(100 * r.uso)).replace('{d}', numTxt(x.dura)).replace('{c}', numTxt(x.cd)))}</span></div>`;
}
function filaAnHtml (r) {
  return `<div class="qhfila"><div class="qhfu"><span class="annom">${h(nombreAnTxt(r.e))}</span>${r.val ? `<span class="cpev">${h(numCmp(r.val))}</span>` : ''}${
    slotsAn(r.fuentes)}${duraAn(r.fuentes)}${r.pvp ? pvpAn() : ''}${marcaAn(r.dist)}</div>${cuandoAn(r)}</div>`;
}
/** Orden dentro de un panel: lo que vale en PvP, lo que distingue y lo que más tiempo está activo. */
function ordenAn (a, b) {
  const k = (r) => [r.pvp ? 1 : 0, r.dist.alto || r.dist.raro ? 1 : 0, r.pasiva ? 1 : r.uso === null ? 0.5 : r.uso];
  const x = k(a), y = k(b);
  return y[0] - x[0] || y[1] - x[1] || y[2] - x[2];
}
/** Las lecturas que el catálogo da para un solo modo (la de PvE de un efecto sin lectura de PvP, y al revés),
 *  agrupadas por texto, cada una con los efectos y slots que la tienen. */
function soloModoAn (filas, modo, otro) {
  const g = new Map();
  for (const r of filas) {
    const L = r.e[modo], O = r.e[otro];
    if (!L || O) continue;
    const k = bi(L);
    if (!g.has(k)) g.set(k, []);
    g.get(k).push(r);
  }
  return [...g.entries()].map(([texto, rs]) => `<div class="qhlee"><span>${h(texto)}</span><div class="qhfu">${rs.map(r =>
    `<span class="annom">${h(nombreAnTxt(r.e))}</span>${slotsAn(r.fuentes)}`).join('<span class="muted">·</span>')}</div></div>`).join('');
}
/** Lo que lo distingue: lo raro en el roster y lo que tiene más alto que casi todos, con su número grande. */
function distingueHtml (v) {
  const distingue = filasAn(v).filter(r => r.dist.alto || r.dist.raro).sort((a, b) =>
    (b.dist.alto ? b.dist.percentil : 0) - (a.dist.alto ? a.dist.percentil : 0) || a.dist.tienen - b.dist.tienen);
  return `<div class="section qhres" id="analisis"><h2>${h(t('an_titulo'))} ${ayudaHtml(t('an_nota'))}</h2>
    ${distingue.length ? `<div class="qhdist">${distingue.slice(0, AN_N).map(r => `<div class="qhdchip">${r.val ? `<b class="cpev">${h(numCmp(r.val))}</b>` : ''}
      <span class="annom">${h(nombreAnTxt(r.e))}</span><span class="muted">${h(t('an_' + r.d))}${r.pvp ? '. ' + h(t('fi_pesa_pvp')) : ''}</span>
      <div class="qhfu">${slotsAn(r.fuentes)}</div>${marcaAn(r.dist)}${r.dist.alto ? `<span class="muted">${h(t('an_tienen').replace('{n}', r.dist.tienen))}</span>` : ''}</div>`).join('')}</div>`
      : `<p class="muted">${h(t('an_nada_distingue'))}</p>`}
  </div>`;
}
/** Cuánto pega cada skill, de un vistazo: la que más pega, en marfil. */
function danoResumenHtml (v) {
  const dn = danoSkillsAn(v), max = Math.max(...dn.xs.map(x => x.n));
  return `<div class="section"><h2>${h(t('an_dano_skill'))}</h2>${dn.xs.length ? `<div class="qhdano">${dn.xs.map(x =>
    `<div class="qhdanof${x.n === max ? ' max' : ''}">${slotsAn([x])}<div class="qhbarra dano"><i style="width:${Math.max(2, Math.round(100 * x.n / max))}%"></i></div><span class="cpev">${
      h(numTxt(x.n))}% <small>(${h(x.parte)}%)</small></span></div>`).join('')}</div><p class="muted qhpie">${h(t('an_dano_nota').replace('{n}', numTxt(dn.total)))}</p>`
    : `<p class="muted">${h(t('us_atk_none'))}</p>`}</div>`;
}
/** Todo lo que hace con sus skills: un panel por destino, lo que vale en un solo modo y cómo se calcula. */
function analisisResumenHtml (v) {
  const filas = filasAn(v);
  const panel = (d) => {
    const rs = filas.filter(r => r.d === d).sort(ordenAn);
    if (!rs.length) return '';
    return `<div class="qhpanel"><h4><i class="cpedot ${d}"></i>${h(t('an_' + d))}</h4>${rs.slice(0, AN_N).map(filaAnHtml).join('')}${
      rs.length > AN_N ? `<details class="qhmas"><summary>${h(t(rs.length - AN_N === 1 ? 'cmp_mas_1' : 'cmp_mas').replace('{n}', rs.length - AN_N))}</summary>${
        rs.slice(AN_N).map(filaAnHtml).join('')}</details>` : ''}</div>`;
  };
  const pve = soloModoAn(filas, 'pve', 'pvp'), pvp = soloModoAn(filas, 'pvp', 'pve');
  return `<div class="qhpaneles">${CMP_DESTINOS.map(panel).join('')}</div>
    ${pve || pvp ? `<div class="qhmodos">${pve ? `<div><h4>${h(t('an_solo_pve'))}</h4>${pve}</div>` : ''}${pvp ? `<div><h4>${h(t('an_solo_pvp'))}</h4>${pvp}</div>` : ''}</div>` : ''}
    <p class="muted qhpie">${h(t('an_pie').replace('{r}', AN_RARO).replace('{a}', AN_ALTO))}</p>`;
}
/** La lectura de una skill (pestaña Skills): su daño y su parte del total, lo que la distingue, lo que vale en PvP, el
 *  tiempo activo de lo que dura y lo que el catálogo lee solo en PvE o en PvP. '' si no tiene nada que decir. */
function lecturaSkillHtml (v, si) {
  const filas = filasAn(v).map(r => Object.assign({}, r, { fuentes: r.fuentes.filter(x => x.si === si) })).filter(r => r.fuentes.length)
    .map(r => { const vals = r.fuentes.map(x => x.val).filter(Boolean), usos = r.fuentes.map(x => x.uso).filter(x => x !== null);
      const val = vals.length ? vals.reduce((a, b) => b.n > a.n ? b : a) : null;
      return Object.assign(r, { val, uso: usos.length ? Math.max(...usos) : null, dist: distincionAn(Object.assign({}, r, { val })) }); });
  const dn = danoSkillsAn(v), mio = dn.xs.find(x => x.si === si);
  const partes = [];
  if (mio) partes.push(`<span><span class="qhk">${h(t('an_k_dano'))}</span><b>${h(numTxt(mio.n))}%</b> · ${h(t('an_del_total').replace('{n}', mio.parte))}</span>`);
  const dist = filas.filter(r => r.dist.alto || r.dist.raro);
  if (dist.length) partes.push(`<span><span class="qhk">${h(t('an_k_distingue'))}</span>${dist.map(r => `<b>${h(nombreAnTxt(r.e))}${r.val ? ' ' + h(numCmp(r.val)) : ''}</b>${marcaAn(r.dist)}`).join(' ')}</span>`);
  const pvp = filas.filter(r => r.pvp);
  if (pvp.length) partes.push(`<span>${pvpAn()}${pvp.map(r => h(nombreAnTxt(r.e))).join(', ')}</span>`);
  const usos = filas.filter(r => r.uso !== null);
  if (usos.length) partes.push(`<span><span class="qhk">${h(t('an_k_activo'))}</span>${usos.map(r => `${h(nombreAnTxt(r.e))} <b>${Math.round(100 * r.uso)}%</b>`).join(' · ')}</span>`);
  const soloPve = filas.filter(r => r.e.pve && !r.e.pvp);
  if (soloPve.length) partes.push(`<span><span class="qhk">${h(t('an_k_solo_pve'))}</span>${soloPve.map(r => `<span title="${h(bi(r.e.pve))}">${h(nombreAnTxt(r.e))}</span>`).join(', ')}</span>`);
  return partes.length ? `<div class="sklect">${partes.join('')}</div>` : '';
}

// ============================================================================
// TIER LISTS
// ============================================================================
function renderTierList () {
  const list = listById(ui.tierList) || LISTS[0];
  if (!list) return `<div class="empty">${h(t('tl_ninguna'))}</div>`;
  ui.tierList = list.id;
  const rows = rowsOf(list), a = assignOf(list.id);
  const items = itemsDeLista(list);
  const byRow = {}; rows.forEach(r => { byRow[r.id] = []; });
  const unset = [];
  let ubicados = 0, ubicaciones = 0;
  items.forEach(it => {
    const fs = (a[it.key] || []).filter(r => byRow[r]);
    if (fs.length) { fs.forEach(r => byRow[r].push(it)); ubicados++; ubicaciones += fs.length; } else unset.push(it);
  });
  const imported = TIERLISTS_SEED.some(l => l.id === list.id);
  const mios = imported && U.assign[list.id] ? Object.keys(U.assign[list.id]).length : 0;
  // Sin editar, una entrada lleva a su ficha (la del personaje, o la del dueño del artefacto; un CTP o un equipo no tienen).
  // Editando, abre el selector de filas (sirve en el celular, donde no hay arrastrar y soltar) y se puede arrastrar.
  const editando = ui.tlEditar;
  const chip = (it, fila) => {
    const cuerpo = `${it.img ? `<img src="${it.img}" alt="" loading="lazy">` : ''}
      <span class="chtx"><span class="who">${h(it.nom)}</span>${it.sub || it.v ? `<span class="what">${h(it.sub || t('base_word'))}</span>` : ''}</span>
      ${(a[it.key] || []).length > 1 ? `<span class="multi" title="${h(t('tl_multi'))}">×${a[it.key].length}</span>` : ''}`;
    const titulo = h(it.sub ? it.nom + ' — ' + it.sub : it.nom);
    if (editando) return `<span class="ch tlchip"${clase(it.v)} draggable="true" data-a="tlAbrir" data-key="${h(it.key)}" data-from="${h(fila)}" title="${titulo}">${cuerpo}
      ${fila ? `<span class="x" data-a="unassign" data-key="${h(it.key)}" data-row="${h(fila)}" title="${h(t('tl_remove_row'))}">✕</span>` : ''}</span>`;
    const cid = it.v ? it.v.cid : it.cid;
    return cid ? `<button class="ch tlchip"${clase(it.v)} data-a="open" data-cid="${h(cid)}" data-uid="${h(it.v && it.v.uid || '')}" data-key="${h(it.key)}" title="${titulo}">${cuerpo}</button>`
               : `<span class="ch tlchip fija" data-key="${h(it.key)}" title="${titulo}">${cuerpo}</span>`;
  };
  const conteo = `<span class="tag dim">${ubicados} ${h(t('tl_placed'))}${ubicaciones > ubicados ? ` · ${ubicaciones} ${h(t('tl_spots'))}` : ''}</span>`;

  return `
  <div class="page-head"><div><h1>${h(t('tl_title'))}</h1>
    ${editando ? `<div class="sub">${h(t('tl_note'))}</div>` : ''}</div>
    <button class="btn ${editando ? 'primary' : ''}" data-a="tlEditar" aria-pressed="${editando}" title="${h(t('tl_editar_t'))}">${h(t(editando ? 'tl_rows_done' : 'tl_editar'))}</button>
  </div>
  ${editando ? `<div class="tledit"><span class="muted">${h(t('tl_editando'))}</span>
    <div class="row">
      <input placeholder="${h(t('tl_new_ph'))}" value="${h(ui.newListName)}" data-a="newListName" style="width:220px">
      <select data-a="newListKind" title="${h(t('tk_title'))}">${TIPOS_LISTA.map(([id, k]) =>
        `<option value="${id}" ${id === ui.newListKind ? 'selected' : ''}>${h(t(k))}</option>`).join('')}</select>
      <select data-a="newListTpl" title="${h(t('tp_title'))}">${PLANTILLAS.map(p =>
        `<option value="${p.id}" ${p.id === ui.newListTpl ? 'selected' : ''}>${h(t(p.k))}</option>`).join('')}</select>
      <button class="btn" data-a="addList">${h(t('tl_create'))}</button>
    </div></div>` : ''}
  <div class="tlbar">${listasAgrupadas().map(gr => gr.g === 'principal'
    ? `<div class="tlgroup" role="group" aria-label="${h(t(gr.k))}">${gr.ls.map(l => `<button class="btn ${l.id === list.id ? 'primary' : ''}" aria-pressed="${l.id === list.id}" data-a="pickList" data-id="${l.id}">${h(listName(l))}</button>`).join('')}</div>`
    : `<select data-a="listaSel" aria-label="${h(t(gr.k))}" class="${gr.ls.includes(list) ? 'on' : ''}"><option value="">${h(t(gr.k))} (${gr.ls.length})</option>${
        gr.ls.map(l => `<option value="${h(l.id)}" ${l.id === list.id ? 'selected' : ''}>${h(listName(l))}</option>`).join('')}</select>`).join('')}</div>
  <div class="tlsource">
    ${imported
      ? `<span>${h(t('tl_source'))} <a href="https://thanosvibs.money/tierlist" target="_blank" rel="noopener">THANO$VIB$</a> · «${h(list.source)}»</span>
         ${list.author ? `<span class="tag dim">${h(t('tl_author'))} ${h(list.author)}</span>` : ''}
         ${list.gameVersion ? `<span class="tag dim">${h(t('tl_game'))} ${h(list.gameVersion)}</span>` : ''}
         ${list.published ? `<span class="tag dim">${h(t('tl_published'))} ${h(list.published)}</span>` : ''}
         ${list.ratings ? `<span class="tag dim" title="${h(t('tl_rating_title'))}">★ ${h(list.rating)} · ${h(list.ratings)} ${h(t('tl_votes'))}</span>` : ''}
         ${(list.tags || []).map(x => `<span class="tag dim">${h(x)}</span>`).join('')}
         ${conteo}`
      : `<span>${h(t('tl_own'))}</span>
         ${editando ? `<input value="${h(list.name)}" data-a="listName" data-id="${list.id}" title="${h(t('tl_rename'))}" style="width:220px;padding:5px 9px">` : ''}
         <span class="tag dim">${h(t((TIPOS_LISTA.find(x => x[0] === tipoLista(list)) || TIPOS_LISTA[0])[1]))}</span>
         ${conteo}
         ${editando ? `<button class="btn sm ${ui.editRows ? 'primary' : ''}" data-a="editRows">${h(ui.editRows ? t('tl_rows_done') : t('tl_rows_edit'))}</button>
         <button class="btn sm danger" data-a="removeList" data-id="${list.id}">${h(t('tl_delete'))}</button>` : ''}`}
    ${mios && !editando ? `<span class="tag mia" title="${h(t('tl_editar_t'))}">${h(t('tl_cambios').replace('{n}', mios))}</span>` : ''}
    ${imported && editando ? `<button class="btn sm" data-a="dupList" data-id="${list.id}" title="${h(t('tl_dup_title'))}">${h(t('tl_dup'))}</button>` : ''}
    ${mios && editando ? `<button class="btn sm" data-a="resetList" data-id="${list.id}">${h(t('tl_undo'))} (${mios})</button>` : ''}
  </div>
  ${list.description || list.notes ? `<div class="tlmeta">
    ${list.description ? `<details><summary>${h(t('tl_description'))}</summary><p class="autor">${h(list.description)}</p></details>` : ''}
    ${list.notes ? `<details><summary>${h(t('tl_notes'))}</summary><p class="autor">${h(list.notes)}</p></details>` : ''}
    <span class="muted">${h(t('tl_author_lang'))}</span>
  </div>` : ''}
  ${esPropia(list) && editando && ui.editRows ? `<div class="card roweditor">
    ${rows.map((r, i) => `<div class="row">
      <span class="pu n${nivelFila(list, i)}">${i + 1}</span>
      <input value="${h(r.label)}" data-a="rowLabel" data-row="${h(r.id)}" style="flex:1;min-width:140px">
      <button class="btn sm icon" data-a="rowMove" data-row="${h(r.id)}" data-dir="-1" ${i === 0 ? 'disabled' : ''} title="${h(t('tl_row_up'))}">↑</button>
      <button class="btn sm icon" data-a="rowMove" data-row="${h(r.id)}" data-dir="1" ${i === rows.length - 1 ? 'disabled' : ''} title="${h(t('tl_row_down'))}">↓</button>
      <button class="btn sm danger icon" data-a="rowDel" data-row="${h(r.id)}" ${rows.length === 1 ? 'disabled' : ''} title="${h(t('tl_row_del'))}">✕</button>
    </div>`).join('')}
    <div class="row"><button class="btn sm" data-a="rowAdd">${h(t('tl_row_add'))}</button>
      <span class="muted">${h(t('tl_rows_note2'))}</span></div>
  </div>` : ''}
  ${rows.map((r, i) => `<div class="tierrow n${nivelFila(list, i)}" ${editando ? 'data-a="drop" ' : ''}data-row="${h(r.id)}">
    <div class="tierlabel"><h2 title="${h(r.label)}">${h(rotuloFila(r.label))}</h2><small>${h(t(byRow[r.id].length === 1 ? 'tl_cuantos_1' : 'tl_cuantos').replace('{n}', byRow[r.id].length))}</small></div>
    <div class="tieritems">${byRow[r.id].map(v => chip(v, r.id)).join('') || `<span class="muted nada">${h(t(editando ? 'tl_drop_here' : 'tl_vacia'))}</span>`}</div>
  </div>`).join('')}
  ${!editando ? '' : `<div style="margin-top:18px">
    <div class="row">
      <button class="btn sm" data-a="togglePool">${h(ui.poolOpen ? t('tl_hide_pool') : t('tl_show_pool'))} (${unset.length})</button>
      ${ui.poolOpen ? `<input placeholder="${h(t('tl_filter'))}" value="${h(ui.poolSearch)}" data-a="poolSearch" style="width:220px">` : ''}
    </div>
    ${ui.poolOpen ? (() => {
      const q2 = ui.poolSearch.trim().toLowerCase();
      const pool = (q2 ? unset.filter(it => (it.nom + ' ' + it.sub).toLowerCase().includes(q2)) : unset);
      return `<div class="tieritems sueltos" data-a="drop" data-row="">
        ${pool.slice(0, 150).map(it => chip(it, '')).join('') || `<span class="muted">${h(t('tl_nothing'))}</span>`}
        ${pool.length > 150 ? `<span class="muted" style="align-self:center">…${pool.length - 150} ${h(t('tl_more'))}</span>` : ''}
      </div>`;
    })() : ''}
  </div>`}
  ${ui.tlPick ? selectorFilas(list, rows, a, items) : ''}`;
}

/** Selector de filas de una entrada: una casilla por fila, así puede estar en varias. */
function selectorFilas (list, rows, a, items) {
  const it = items.find(x => x.key === ui.tlPick);
  if (!it) { ui.tlPick = null; return ''; }
  const v = it.v, mias = a[it.key] || [];
  // A qué ficha lleva "Ver ficha": la del personaje, o la del dueño del artefacto.
  const ficha = v ? { cid: v.cid, uid: v.uid || '' } : it.cid ? { cid: it.cid, uid: '' } : null;
  return `<div class="backdrop" data-a="tlCerrar"><div class="modal" data-a="tlModal">
    <div class="row" style="justify-content:space-between;margin-bottom:12px">
      <div class="cellname">${it.img ? `<img class="thumb" src="${it.img}" alt="">` : ''}
        <div><div style="font-weight:700">${h(v ? (v.uid ? v.sub : v.name) : it.nom)}</div>
        <div class="muted">${h(v ? (v.uid ? v.name : t('base')) : it.sub)} · ${h(listName(list))}</div></div></div>
      <button class="btn sm" data-a="tlCerrar">${h(t('tl_done'))}</button>
    </div>
    <p class="muted" style="margin-bottom:10px">${h(t('tl_rows_note'))}</p>
    <div class="filasel">${rows.map((r, i) => `<label class="chk">
      <input type="checkbox" data-a="tlFila" data-row="${h(r.id)}" ${mias.includes(r.id) ? 'checked' : ''}>
      ${placaFila(list, i)}</label>`).join('')}</div>
    ${ficha ? `<div class="row" style="margin-top:14px">
      <button class="btn sm" data-a="open" data-cid="${ficha.cid}" data-uid="${ficha.uid}">${h(t('tl_open_sheet'))}</button>
    </div>` : ''}
  </div></div>`;
}

// ============================================================================
// FUENTES CURADAS: textos traducidos, fuentes citadas y vocabulario de stats
// ============================================================================
const GUIA   = window.MFF_GUIA || { fuentes: {}, stats: {} };
const MODOS  = window.MFF_MODOS || [];
const ABX    = window.MFF_ABX || { restricciones: [], equipos: [] };
const CANCELS = window.MFF_CANCELS || {};
const GUIA_PJ = window.MFF_GUIA_PJ || {};
const SOPORTES = window.MFF_SOPORTES || {};
const ROTACIONES = window.MFF_ROTACIONES || {};
const VERIF = window.MFF_VERIFICACION || {};
const TXT    = window.MFF_TXT || {};
// Guía de armado de Cynicalex (scripts/guia_armado.py). iniciarDatos() confirma que está.
const GUIA_ARMADO = window.MFF_GUIA_ARMADO || null;
/** Texto de una fuente en inglés, en el idioma activo. Sin traducción cargada se muestra
 *  el inglés marcado, como las líneas de efecto: nunca se inventa una. Devuelve HTML.
 *  '[n]' es el salto de línea de la guía de thanosvibs. */
function trHtml (en) {
  if (!en) return '';
  const br = (s) => h(s).replace(/\[n\]/g, '<br>');
  if (LANG === 'en') return br(en);
  const es = TXT[en];
  return es == null ? `<span class="sintrad" title="${h(t('untranslated'))}">${br(en)}</span>` : br(es);
}
/** Texto plano (para atributos title). */
function trTxt (en) { return !en ? '' : (LANG === 'en' ? en : (TXT[en] || en)).replace(/\[n\]/g, ' '); }
/** Objeto {es, en} de lo curado a mano. */
function bi (o) { return o ? (o[LANG] || o.es || '') : ''; }
function statNom (k) { const s = GUIA.stats[k]; return s ? bi(s) : k; }
/** El nombre de la stat para mostrar, con su información dudosa si la tiene. */
function statHtml (k) { return h(statNom(k)) + dudaHtml('stat', k); }
/** Chips con las fuentes citadas: con su enlace, o sin él si la fuente no tiene dirección (la
 *  guía dentro del juego). */
/** Las fuentes, cada una con su nombre (o, si tiene, su nombre corto, con el completo al pasar el mouse) y su enlace.
 *  cortos: los nombres cortos de un lugar que los necesita ({clave: {es, en}}: la Guía, MFF_GUIA_CORTA.fuentes_cortas). */
function fuentesHtml (claves, cortos) {
  return (claves || []).map(k => { const f = GUIA.fuentes[k]; if (!f) throw new Error('fuente desconocida: ' + k);
    const corto = f.corto || (cortos && cortos[k] ? bi(cortos[k]) : '');
    const tit = h(corto ? f.nombre : t('md_source')), txt = h(corto || f.nombre);
    return f.url ? `<a class="fuente" href="${h(f.url)}" target="_blank" rel="noopener" title="${tit}">${txt}</a>`
                 : `<span class="fuente" title="${tit}">${txt}</span>`; }).join('');
}
/** Retrato de la API -> variante del roster (base o uniforme). */
let _PORT = null;
function varDeRetrato (p) {
  if (!_PORT) { _PORT = {};
    CHARS.forEach(ch => { if (ch.p) _PORT[ch.p] = [ch.id, null]; (ch.uniforms || []).forEach(u => { if (u.p) _PORT[u.p] = [ch.id, u.id]; }); }); }
  const x = _PORT[p]; return x ? variant(x[0], x[1]) : null;
}
/** Ficha chica de personaje que abre su ficha al tocarla. */
function miniPj (v, extra, nota) {
  if (!v) return '';
  const u = imgUrl('portrait-' + v.id);
  return `<span class="minipj"${clase(v)} data-a="open" data-cid="${v.cid}" data-uid="${v.uid || ''}" title="${h((nota ? nota + ' — ' : '') + fullLabel(v))}">
    ${u ? `<img src="${u}" alt="" loading="lazy">` : ''}<span class="who">${h(v.name)}</span>${v.uid ? `<span class="what">${h(v.sub)}</span>` : ''}${extra || ''}</span>`;
}
/** Tarjeta chica de un personaje, con su retrato grande: en las filas de una lista y en los equipos de un modo. rol: su lugar en
 *  el equipo; extra: lo que va debajo. */
function chicoPj (v, rol, extra) {
  return `<button class="ch"${clase(v)} data-a="open" data-cid="${v.cid}" data-uid="${v.uid || ''}" title="${h(fullLabel(v))}">${rol ? `<span class="chrol">${h(rol)}</span>` : ''}${shot(v.id)}
    <span class="chtx"><span class="who">${h(v.name)}</span><span class="what">${h(v.uid ? v.sub : t('base_word'))}</span>${extra || ''}</span></button>`;
}
/** El nombre del C.T.P.: en español, el del juego (el del base: el juego llama distinto a algunos reforjados, #43). */
/** El nombre de un C.T.P.: en español, el del juego; uno propio que todavía no se vio en el juego en español (es: null) va
 *  en inglés. */
function ctpNombre (c) { return LANG === 'es' && c.es ? c.es.base : 'C.T.P. of ' + c.name; }
/** El nombre corto (tablas y etiquetas): en español, el del base sin «C.T.P. de». */
function ctpNomCorto (c) { if (LANG !== 'es' || !c.es) return c.name; const n = c.es.base.replace(/^C\.T\.P\. de /, ''); return n[0].toUpperCase() + n.slice(1); }
/** El nombre corto de un C.T.P. que lleva a su detalle en Objetos (sus opciones y valores). */
function ctpLink (c) {
  return `<button class="objlink" data-a="verObj" data-tab="ctp" data-id="ctp-${c.id}" title="${h(t('ob_ver'))}">${h(ctpNomCorto(c))}</button>`;
}
function ctpIcono (id) { const u = imgUrl('ctp-' + id); return u ? `<img class="ctpico" src="${u}" alt="" loading="lazy">` : ''; }
/** Un C.T.P. plegable con lo que hace según thanosvibs (normal y reforjado). */
function ctpDetalle (c, extra) {
  return `<details class="ctp"><summary>${ctpIcono(c.id)}<b>${h(ctpNombre(c))}</b>${dudaTag('ctp', c.id)}${extra || ''}</summary>
    ${dudaCaja('ctp', c.id)}<p>${trHtml(c.desc)}</p>${c.descR ? `<p class="muted"><b>${h(t('md_reforged'))}:</b> ${trHtml(c.descR)}</p>` : ''}
    <p><button class="objlink" data-a="verObj" data-tab="ctp" data-id="ctp-${c.id}">${h(t('ob_ctp_ver'))}</button></p></details>`;
}
/** Controles de Alliance Battle que aplican las skills de un retrato, como etiquetas:
 *  "Parálisis: 1/4" = las skills 1 y 4 (6 = la definitiva). */
function cortesHtml (p, tipos) {
  const c = CANCELS[p] || {};
  return tipos.filter(x => c[x]).map(x => `<span class="tag cancel" title="${h(c[x].map(slotEs).join(', '))}">${h(trTxt(x))}: ${h(c[x].map(s => s.replace('Active ', '').replace('Ult', '6')).join('/'))}</span>`).join('');
}

// ============================================================================
// FICHA: PARA QUÉ SE USA
// Lo que dicen las fuentes del personaje y de sus uniformes: listas, guía, Alliance
// Battle y lo que le da al equipo. Lo derivado (el tipo de ataque) se dice derivado.
// ============================================================================
/** Base y uniformes del personaje, como variantes. */
function variantesDe (ch) { return [variant(ch.id, null)].concat(ch.uniforms.map(u => variant(ch.id, u.id))); }
/** Rótulo de la variante cuando no es la que está abierta en la ficha. */
function otraVar (vv, v) { return vv.key === v.key ? '' : `<span class="tag dim varx">${h(vv.uid ? vv.sub : t('base'))}</span>`; }

const SRC_ATAQUE = { 'Physical Attack': 'fisico', 'Energy Attack': 'energia', 'HP': 'vida' };
/** Tipo de ataque derivado de las skills activas: con qué stat escala su % de daño.
 *  {k: fisico|energia|vida|mixto, reparto: [{src, k, pct}]}, o null si no hacen daño. */
/** Tipo de ataque de la variante, del perfil: físico, energía, vida o mixto (con el reparto). */
function tipoAtaque (v) {
  const esc = perfilDe(v).esc;
  if (!esc.length) return null;
  const reparto = esc.map(([src, pct]) => ({ src, k: SRC_ATAQUE[src], pct }));
  return { k: reparto.length === 1 ? reparto[0].k : 'mixto', reparto };
}
function ataqueHtml (ta) {
  if (!ta) return `<span class="muted" title="${h(t('us_atk_note'))}">${h(t('us_atk_none'))}</span>`;
  const nom = (x) => x.k ? t('at_' + x.k) : x.src;
  const color = { fisico: 'var(--dmg-fisico)', energia: 'var(--dmg-energia)', vida: 'var(--dmg-pg)' }[ta.k] || 'var(--text)';
  return `<span style="color:${color};font-weight:700" title="${h(t('us_atk_note'))}">${h(ta.k === 'mixto' ? t('at_mixto') : nom(ta.reparto[0]))}</span>${
    ta.k === 'mixto' ? `<div class="muted">${ta.reparto.map(x => h(nom(x)) + ' ' + x.pct + '%').join(' · ')}</div>` : ''}`;
}
/** Posiciones del personaje (todas sus variantes) en las tier lists de personajes. */
function usoListas (ch, v) {
  const vs = variantesDe(ch);
  const linea = (l, siempre) => {
    const rows = rowsOf(l), fs = [];
    vs.forEach(vv => indicesFila(l, vv.key).forEach(i => fs.push({ i, r: rows[i], vv })));
    if (!fs.length && !siempre) return '';
    fs.sort((a, b) => a.i - b.i);
    return `<div class="uslista"><span class="usl" title="${h(listName(l))}">${h(listName(l))}</span>
      <span class="usf">${fs.length ? fs.map(f => placaFila(l, f.i) + otraVar(f.vv, v)).join(' ')
                                   : '<span class="muted">—</span>'}</span>
      <button class="btn sm" data-a="verLista" data-id="${l.id}">${h(t('md_see_list'))}</button></div>`;
  };
  const grupos = listasAgrupadas().map(g => ({ g, ls: g.ls.filter(l => tipoLista(l) === 'personajes') }));
  return grupos.map(({ g, ls }) => {
    if (g.g === 'principal') return `<div class="usgrupo">${ls.map(l => linea(l, true)).join('')}</div>`;
    const con = ls.map(l => linea(l, false)).filter(Boolean);
    return con.length ? `<details class="usgrupo"><summary>${h(t(g.k))}: ${h(t('us_in_n_lists').replace('{n}', con.length).replace('{t}', ls.length))}</summary>${con.join('')}</details>` : '';
  }).join('');
}

/** Nombre de una skill de soporte: traducido si la tabla de nombres de skills lo tiene. */
let _NOMBRES = null;
function nombreTabla (en) {
  if (!_NOMBRES) { _NOMBRES = new Map(); (TB.name || []).forEach(f => _NOMBRES.set(f.en, f)); }
  const f = _NOMBRES.get(en);
  if (!f || LANG === 'en' || f.es == null) return `<span class="nm">${h(en)}</span>`;
  return `<span class="nm">${h(f.es)}<span class="orig">${h(f.en)}</span></span>`;
}
const TIPOS_SOPORTE = [['leader', 'sp_leader'], ['leader2', 'sp_leader2'], ['passive', 'sp_passive'], ['passive2', 'sp_passive2'],
  ['t2', 'sp_t2'], ['t22', 'sp_t22'], ['uniform', 'sp_uniform'], ['uniform2', 'sp_uniform2'], ['artifact', 'sp_artifact']];
const SLOTS_SOPORTE = TIPOS_SOPORTE.map(([k]) => k).filter(k => !LIDERAZGOS.includes(k));
const CLAVE_SOPORTE = Object.fromEntries(TIPOS_SOPORTE);   // slot -> su nombre en la tabla de idioma
function restrHtml (x) {
  if (!x.r) return `<span class="muted">${h(t('sp_all'))}</span>`;
  const [cat, val] = x.r;
  const corr = x.rc ? ` <span class="corr" title="${h(t('sp_corrected') + ' ' + x.rc.join(': '))}">⚠</span>` : '';
  return `<span class="muted">${h(t('sp_applies'))}: ${h(t('sp_r_' + cat))}</span> ${icon(val)}<b>${h(cat === 'Character' ? val : dom(val))}</b>${corr}`;
}
/** Un liderazgo o un soporte (Resumen y «Cómo funciona»): de qué slot es, su nombre, a quiénes llega, sus
 *  categorías y cada efecto con efectoSoporteHtml, que dice también su activación, su recarga, cuánto dura y
 *  lo que pide. */
function soporteHtml (tipo, clave, x) {
  return `<div class="sop">
    <div class="soph"><span class="slotbadge ${tipo.startsWith('leader') ? 'lead' : 'pass'}">${h(t(clave))}</span>
      ${x.n ? nombreTabla(x.n) : ''}
      ${x.sig ? `<span class="tag solid" style="background:var(--aviso)" title="${h(t('sp_notable_t'))}">${h(t('sp_notable'))}</span>` : ''}
      ${x.est ? `<span class="tag dim">${h(t('sp_est').replace('{n}', x.est))}</span>` : ''}${srcHtml(x)}</div>
    <div class="sopr">${restrHtml(x)}</div>
    ${categoriasDe(x).length ? `<div class="row sopcats" title="${h(t('ct_title'))}">${categoriasDe(x).map(k =>
      `<span class="tag ghost">${h(t('ct_' + k))}</span>`).join('')}</div>` : ''}
    <ul class="sopfx">${x.fx.map(f => `<li>${efectoSoporteHtml(x, f)}</li>`).join('')}</ul>
  </div>`;
}
/** Qué le sirve de un liderazgo o un soporte: las categorías de ataque según con qué pega
 *  (el daño de sus skills activas) y las que le sirven a cualquiera, con atajos al roster
 *  filtrado por los que se lo dan. */
function leSirveHtml (v) {
  const cats = categoriasQueSirven(v);
  const atq = cats.filter(k => CAT[k].ataque), resto = cats.filter(k => !CAT[k].ataque);
  return `<div class="row lesirve">
    <span class="muted" title="${h(t('ls_note'))}">${h(t('ls_title'))}</span>
    ${atq.map(k => `<span class="tag dim">${h(t('ct_' + k))}</span>`).join('')}
    <span class="muted">${h(t('ls_also'))} ${resto.map(k => h(t('ct_' + k))).join(' · ')}</span>
    <span class="row" style="gap:6px">
      <button class="btn sm" data-a="paraVer" data-tipo="lid">${h(t('ls_leaders'))}</button>
      <button class="btn sm" data-a="paraVer" data-tipo="sop">${h(t('ls_supports'))}</button></span>
  </div>`;
}
/** ¿Su Leader Skill da un poder que ninguna fuente publica? Es la entrada «otorga» del análisis (un «Give Power»
 *  que no dice qué otorga, scripts/modelo.py) que sale de la Leader Skill, salvo que lo diga el juego: entonces el
 *  liderazgo lo trae, con su fuente (otorga). Lo que Leads & Supports publica en esas variantes no se toma como lo que
 *  otorga: solo se avisa. */
function otorgaSinPublicar (v) {
  const so = SOPORTES[v.p] || {};
  if (LIDERAZGOS.some(k => so[k] && so[k].otorga)) return false;
  return analisisDe(v).fx.some(([ie, , , fuentes]) => CATALOGO.efectos[ie].id === 'otorga'
    && fuentes.some(([si]) => v.skills[si].sl === 'Leader Skill'));
}
/** Lo que el retrato le da al equipo según thanosvibs (Leads & Supports), y el aviso de un «Give Power» de su Leader
 *  Skill que ninguna fuente publica. */
function usoSoportes (v) {
  const s = SOPORTES[v.p];
  const tipos = s ? TIPOS_SOPORTE.filter(([k]) => s[k]) : [];
  const otorga = otorgaSinPublicar(v) ? `<p class="usotorga" style="color:var(--aviso)">⚠ ${h(t('us_otorga'))}</p>` : '';
  if (!tipos.length) return `${otorga}<p class="muted">${h(t('us_sup_none'))}</p>`;
  return `${s.np ? `<p><span class="tag solid" style="background:var(--role-soporte)">${h(t('sp_np'))}</span></p>` : ''}
    ${otorga}<div class="sops">${tipos.map(([k, clave]) => soporteHtml(k, clave, s[k])).join('')}</div>
    <div class="fuentes">${fuentesHtml(fuentesSop(tipos.map(([k]) => s[k])))}</div>
    ${equiposGuiaHtml()}`;
}

/** Lo que dice la guía de principiantes de cómo se arma un equipo (líder, principal y soporte; dónde vale el
 *  liderazgo y dónde los soportes), plegado: todas sus notas, en el orden de la guía. */
function equiposGuiaHtml () {
  const E = GUIA.equipos, notas = (xs) => xs.map(x => `<p class="muted">${h(bi(x))}</p>`).join('');
  return `<details class="usgrupo"><summary>${h(t('us_equipos'))}</summary>
    <p><b>PvE</b></p>${notas(E.pve)}<p><b>PvP</b></p>${notas(E.pvp)}
    <p><b>${h(t('us_equipos_tema'))}</b></p>${notas([E.tematicos])}
    <div class="fuentes">${fuentesHtml(E.fuente)}</div></details>`;
}
/** Dónde lo recomienda la guía de principiantes (cualquiera de sus variantes). */
function usoGuia (ch, v) {
  const es = variantesDe(ch).flatMap(vv => (GUIA_PJ[vv.p] || []).map(e => ({ e, vv })));
  if (!es.length) return `<p class="muted">${h(t('us_guide_none'))}</p>`;
  const modo = (id) => { const m = MODOS.find(x => x.id === id); return m ? nombreModo(m) : id; };
  return es.map(({ e, vv }) => `<div class="usguia">
      <div class="muted">${trHtml(e.sec)}${e.sub ? ' › ' + trHtml(e.sub) : ''} ${otraVar(vv, v)}</div>
      ${e.textos.map(x => `<p>${trHtml(x)}</p>`).join('')}
      ${e.ctps.length || e.modos.length ? `<div class="row" style="gap:5px">
        ${e.ctps.map(c => { const x = CTPS.find(y => y.id === c);
          return x ? `<span class="tag dim">${ctpIcono(c)}${h(ctpNombre(x))}</span>` : `<span class="tag dim">${h(c === 'obelisco6' ? t('us_obelisk') : c)}</span>`; }).join('')}
        ${e.modos.map(m => `<span class="tag ghost" style="color:var(--allies)" title="${h(t('md_guide_mentions_note'))}">${h(modo(m))}</span>`).join('')}</div>` : ''}
    </div>`).join('') + `<div class="fuentes">${fuentesHtml(['tv-guia-1', 'tv-guia-2'])}</div>`;
}

/** Alliance Battle: equipos recomendados que lo incluyen y qué controles aplica. */
function usoABX (ch, v) {
  const ps = new Map(variantesDe(ch).map(vv => [vv.p, vv]));
  const eqs = ABX.equipos.filter(e => e.pj.some(p => ps.has(p)));
  const ab = MODOS.find(m => m.abx);
  const cortes = ab && ab.cancels ? Object.entries(ab.cancels).map(([modo, tipos]) => {
    const c = cortesHtml(v.p, tipos); return c ? `<div class="row" style="gap:5px"><span class="tag dim">${h(modo)}</span>${c}</div>` : ''; }).join('') : '';
  const rol = (e, p) => p === e.lider && e.dps.includes(p) ? t('md_r_leaddps') : p === e.lider ? t('md_r_lead') : e.dps.includes(p) ? t('md_r_dps') : t('md_r_support');
  return `${cortes ? `<p class="muted">${h(t('us_cancels'))}</p>${cortes}`
                  : `<p class="muted">${h(t('us_cancels_none').replace('{m}', Object.keys(ab.cancels).join(t('us_cancels_ni'))))}</p>`}
    ${eqs.length ? `<p class="muted" style="margin-top:8px">${h(t('us_abx_teams'))}</p>
      <div class="usabx">${eqs.map(e => { const p = e.pj.find(x => ps.has(x));
        return `<div class="row" style="gap:5px"><span class="tag dim">${h(t('us_day'))} ${e.d}</span><span class="tag dim">${h(e.m)}</span>
          <span class="tag ghost">${h(rol(e, p))}</span>${otraVar(ps.get(p), v)}
          <span class="minis">${e.pj.filter(x => x !== p).map(x => miniPj(varDeRetrato(x))).join('')}</span></div>`; }).join('')}</div>`
    : `<p class="muted" style="margin-top:8px">${h(t('us_abx_none'))}</p>`}
    <div class="fuentes">${fuentesHtml(['tv-abxl'])}</div>`;
}

/** La fila de la guía de armado del personaje: la de su mejor uniforme (hay una por
 *  personaje). {e, vv} o null. */
function armadoDe (ch) {
  for (const vv of variantesDe(ch)) { const e = GUIA_ARMADO.pj[vv.p]; if (e) return { e, vv }; }
  return null;
}
/** Chip de la fuente, con la versión de la planilla en uso. */
function fuenteArmado () {
  return `<div class="fuentes">${fuentesHtml(['cyn-armado'])}<span class="tag dim">${h(GUIA_ARMADO.version)}</span></div>`;
}
/** Un valor de la guía que la app no interpreta: va tal cual, marcado. */
function sinInterpretar (x) { return `<span class="sinint" title="${h(t('ga_unknown'))}">${h(x)}</span>`; }
/** Lo que dice la guía de armado del personaje: su mejor uniforme, su lugar en la tier list
 *  de la guía con los emojis y su leyenda, cómo se consigue y la nota. */
function usoArmado (ch, v) {
  const a = armadoDe(ch);
  if (!a) return `<p class="muted">${h(t('ga_none'))}</p>`;
  const { e, vv } = a, L = GUIA_ARMADO.leyenda;
  return `<div class="row ga-mejor" style="gap:6px;margin-bottom:6px"><span class="muted">${h(t('ga_best_uni'))}</span>${miniPj(vv)}
      ${vv.key === v.key ? `<span class="muted">(${h(t('ga_this_uni'))})</span>` : ''}</div>
    ${e.rank || e.bl || e.bl_x ? `<div class="row ga-tier" style="gap:5px;margin-bottom:6px"><span class="muted">${h(t('ga_tier'))}</span>
      ${e.rank ? `<span class="tag ghost">${h(e.rank)}</span>` : ''}
      ${(e.bl || []).map(k => `<span class="tag dim">${k} ${trHtml(L.emojis[k])}</span>`).join('')}
      ${e.bl_x ? sinInterpretar(e.bl_x) : ''}</div>` : ''}
    ${e.adq ? `<div class="row ga-adq" style="gap:5px;margin-bottom:6px"><span class="muted">${h(t('ga_acq'))}</span>
      ${e.adq.map(x => `<span class="tag dim">${h(x)}${L.adq[x] ? ' · ' + h(L.adq[x]) : ''}</span>`).join('')}</div>` : ''}
    ${e.nota ? `<p class="ga-nota">${trHtml(e.nota)}</p>` : ''}
    ${fuenteArmado()}`;
}
/** Rotación y skill de proc según la guía de armado, con su notación. Son de su mejor
 *  uniforme: si es otro, se dice cuál. */
function rotacionArmado (ch, v) {
  const a = armadoDe(ch);
  if (!a) return `<p class="muted">${h(t('ga_none'))}</p>`;
  const filas = [['ga_rot', a.e.rot], ['ga_rotc', a.e.rotc], ['ga_proc', a.e.proc]].filter(x => x[1]);
  return `${filas.length ? `<div class="rots ga-rot">${filas.map(([k, x]) => `<div class="rot" data-k="${k}"><div class="roth"><b>${h(t(k))}</b>${otraVar(a.vv, v)}</div>
      <div class="rotd">${h(x)}</div></div>`).join('')}</div>
    <details class="usgrupo"><summary>${h(t('ga_rot_legend'))}</summary>
      <table class="abx"><tbody>${GUIA_ARMADO.leyenda.rot.map(([k, x]) => `<tr><th>${h(k)}</th><td>${trHtml(x)}</td></tr>`).join('')}</tbody></table></details>`
    : `<p class="muted">${h(t('ga_rot_none'))}</p>`}
    ${fuenteArmado()}`;
}

// ============================================================================
// FICHA: CÓMO ARMARLO
// Las reglas generales de la guía (las mismas de Modos → Armado) aplicadas a su tipo
// de ataque, el C.T.P. que le asignan las fuentes y su artefacto.
// ============================================================================
function slugId (s) { return String(s).toLowerCase().replace(/[^a-z0-9]/g, ''); }
/** C.T.P. según la Ideal CTP List (una fila por C.T.P.) y según la guía de principiantes. */
function armadoCTP (ch, v) {
  const li = GUIA.ctp_ranking.lista_ideal, l = listById(li.id);
  let lista;
  if (!l) lista = `<p class="muted">${h(t('ar_ctp_noimport'))}</p>`;
  else {
    const rows = rowsOf(l), fs = [];
    variantesDe(ch).forEach(vv => indicesFila(l, vv.key).forEach(i => fs.push({ r: rows[i], vv })));
    lista = fs.length ? `<div class="ctps">${fs.map(f => { const c = CTPS.find(x => x.id === slugId(f.r.label));
        return c ? ctpDetalle(c, otraVar(f.vv, v)) : `<div class="row" style="gap:6px">${ctpFilaIdeal(f.r.label)}${otraVar(f.vv, v)}</div>`; }).join('')}</div>`
      : `<p class="muted">${h(t('ar_ctp_nolist'))}</p>`;
  }
  const guia = [...new Set(variantesDe(ch).flatMap(vv => (GUIA_PJ[vv.p] || []).flatMap(e => e.ctps)))];
  return `${ctpRecFichaHtml(v)}
    <p class="muted" style="margin-top:12px">${h(li.nombre)}: ${h(bi(li))}</p>${lista}
    ${guia.length ? `<p class="muted" style="margin-top:8px">${h(t('ar_ctp_guide'))}</p>
      <div class="ctps">${guia.map(id => { const c = CTPS.find(x => x.id === id);
        return c ? ctpDetalle(c) : `<span class="tag dim">${h(id === 'obelisco6' ? t('us_obelisk') : id)}</span>`; }).join('')}</div>` : ''}
    <div class="fuentes">${fuentesHtml(li.fuente.concat(['tv-guia-1', 'tv-guia-2', 'tv-ctps']))}</div>
    ${ctpsArmado(ch, v)}`;
}
/** C.T.P. según la guía de armado: uno por C.T.P. (y reforjado o no), con los lugares en los
 *  que lo pone (mejor, segundo, meta y fuera del meta de PvE y de PvP). */
function ctpsArmado (ch, v) {
  const titulo = (variante) => `<p class="muted" style="margin-top:12px">${h(t('ga_ctp_title'))} ${variante}</p>`;
  const a = armadoDe(ch);
  if (!a) return titulo('') + `<p class="muted">${h(t('ga_none'))}</p>`;
  const grupos = [];
  (a.e.ctp || []).forEach(x => { const id = x.c ? x.c + (x.r ? '+' : '') : '?' + x.x;
    let g = grupos.find(y => y.id === id); if (!g) grupos.push(g = { id, x, ks: [] }); g.ks.push(x.k); });
  const extra = (g) => `<span class="ctproles">${g.x.r ? reforjadoTag() : ''}${
    g.ks.map(k => `<span class="tag ghost">${h(t('ga_ctp_' + k))}</span>`).join('')}</span>`;
  return `${titulo(otraVar(a.vv, v))}
    ${grupos.length ? `<div class="ctps ga-ctp">${grupos.map(g => { const c = g.x.c && CTPS.find(y => y.id === g.x.c);
        return c ? ctpDetalle(c, extra(g)) : `<div class="row" style="gap:6px">${sinInterpretar(g.x.x)}${extra(g)}</div>`; }).join('')}</div>`
      : `<p class="muted">${h(t('ga_ctp_none'))}</p>`}
    ${notasCtpArmado()}
    ${fuenteArmado()}`;
}
/** La etiqueta de un C.T.P. que la guía de armado pide reforjado. */
function reforjadoTag () { return `<span class="tag solid" style="background:var(--aviso)">${h(t('md_reforged'))}</span>`; }
/** Las notas de la guía de armado sobre C.T.P. (su leyenda), plegadas. */
function notasCtpArmado () {
  return `<details class="usgrupo"><summary>${h(t('ga_ctp_notes'))}</summary>
      <ul class="sopfx">${GUIA_ARMADO.leyenda.ctp.map(x => `<li>${trHtml(x)}</li>`).join('')}</ul></details>`;
}
/** Columnas de la guía de armado para el C.T.P. de un contexto: el tipo del modo de un equipo (el ctp de
 *  MODOS, salvo Alliance Battle, 'abx', que no va por columnas: ctpsAbxHtml), el orden de las combinaciones o el que se
 *  eligió al marcar un favorito. En PvP, el meta y fuera
 *  del meta de PvP; en PvE, los de PvE; sin contexto (sin modo, un modo propio, «puntos para él» o una tier
 *  list), el mejor y el segundo. */
function columnasCtp (ctx) {
  const cols = ctx === null ? ['mejor', 'segundo'] : { pvp: ['pvp', 'pvp_alt'], pve: ['pve', 'pve_alt'] }[ctx];
  if (!cols) throw new Error('tipo de modo sin columnas de C.T.P. en la guía de armado: ' + ctx);
  return cols;
}
/** Un C.T.P. de la guía de armado, corto: ícono, nombre y si va reforjado. Un valor que la app no
 *  interpreta va tal cual, marcado. */
function ctpCorto (x) {
  if (!x.c) return sinInterpretar(x.x);
  const c = CTPS.find(y => y.id === x.c);
  return `<span class="row" style="gap:4px">${ctpIcono(c.id)}<span>${ctpLink(c)}</span>${x.r ? reforjadoTag() : ''}</span>`;
}
// C.T.P. RECOMENDADO: una sola respuesta, la misma en la ficha y en todas las tarjetas de equipo (combinaciones, «cómo
// entraría», tus equipos y favoritos), siempre con su fuente, y con las dos fuentes que tiene la app una al lado de la
// otra (con una sola, la información quedaría a medias): la guía de armado de Cynicalex y la Ideal CTP List; si no
// coinciden, se ven las dos.
/** El C.T.P. recomendado para v en un contexto (null, 'pvp' o 'pve'), según cada fuente:
 *  - armado: las dos columnas del contexto en la guía de armado (columnasCtp; la fila es la de su mejor uniforme), si le
 *    da alguna: { vv, cols: [[columna, entrada de la guía o null], ...] }; si no, null.
 *  - ideal: las filas de la Ideal CTP List en las que está (esta variante o, si no está, otra del personaje; «Not worth»
 *    se dice): { vv, filas: [rótulos] }; si no está, null. No depende del contexto.
 *  vv: la variante de la que sale. */
function ctpRecomendado (v, ctx) {
  const out = { armado: null, ideal: null };
  const a = armadoDe(v.ch);
  if (a) {
    const cols = columnasCtp(ctx).map(k => [k, (a.e.ctp || []).find(y => y.k === k) || null]);
    if (cols.some(([, c]) => c)) out.armado = { vv: a.vv, cols };
  }
  const l = listById(GUIA.ctp_ranking.lista_ideal.id);
  if (l) {
    const rows = rowsOf(l);
    for (const vv of [v].concat(variantesDe(v.ch).filter(x => x.key !== v.key))) {
      const fs = indicesFila(l, vv.key);
      if (fs.length) { out.ideal = { vv, filas: fs.map(i => rows[i].label) }; break; }
    }
  }
  return out;
}
/** Una fila de la Ideal CTP List: el C.T.P. que nombra, «Not worth» dicho, u otro rótulo tal cual, marcado. */
function ctpFilaIdeal (rotulo) {
  const id = slugId(rotulo), c = CTPS.find(x => x.id === id);
  if (c) return `<span class="row" style="gap:4px">${ctpIcono(c.id)}<span>${ctpLink(c)}</span></span>`;
  return id === 'notworth' ? `<span>${h(t('ctp_not_worth'))}</span>` : sinInterpretar(rotulo);
}
/** La fuente de una recomendación, como enlace: la guía de armado (con su versión) o la Ideal CTP List. */
function ctpFuenteLink (fuente) {
  return fuente === 'armado' ? `<span class="ctpfuente">${fuentesHtml(['cyn-armado'])} <span class="tag dim">${h(GUIA_ARMADO.version)}</span></span>`
    : `<span class="ctpfuente">${fuentesHtml(GUIA.ctp_ranking.lista_ideal.fuente)} <span class="tag dim">${h(GUIA.ctp_ranking.lista_ideal.nombre)}</span></span>`;
}
/** Lo que recomienda, en celdas: las dos columnas de la guía de armado (una que no da, «—») y la de la Ideal CTP List, cada
 *  una con el uniforme del que sale si no es el que lleva (x). */
function ctpCeldasHtml (r, celda, x) {
  const ov = (q) => q ? otraVar(q.vv, x) : '';
  const guia = r.armado
    ? r.armado.cols.map(([, c], i) => `<td ${celda} data-f="armado">${c ? ctpCorto(c) : `<span class="muted" title="${h(t('ctp_sin_col'))}">—</span>`}${i ? '' : ov(r.armado)}</td>`).join('')
    : `<td ${celda} colspan="2" data-f="armado"><span class="muted ctpsin" title="${h(t('ctp_sin_armado'))}">—</span></td>`;
  const ideal = r.ideal ? `${r.ideal.filas.map(ctpFilaIdeal).join('')}${ov(r.ideal)}` : `<span class="muted ctpsin" title="${h(t('ctp_sin_ideal'))}">—</span>`;
  return guia + `<td ${celda} data-f="ideal">${ideal}</td>`;
}
/** Lo que recomienda, en líneas (la ficha): la guía de armado, cada columna con su rótulo, y la Ideal CTP List, cada una
 *  con su fuente y el uniforme del que sale si no es v. */
function ctpLineaHtml (r, v) {
  const guia = r.armado
    ? `<span class="row ctp-armado" style="gap:6px">${r.armado.cols.map(([k, c]) => `<span class="row" style="gap:4px"><span class="muted">${h(t('ga_ctp_' + k))}:</span>${
        c ? ctpCorto(c) : `<span class="muted" title="${h(t('ctp_sin_col'))}">—</span>`}</span>`).join('')}${otraVar(r.armado.vv, v)}${ctpFuenteLink('armado')}</span>`
    : `<span class="row ctp-armado" style="gap:6px"><span class="muted ctpsin">${h(t('ctp_sin_armado'))}</span>${ctpFuenteLink('armado')}</span>`;
  const ideal = r.ideal
    ? `<span class="row ctp-ideal" style="gap:6px"><span class="muted">${h(t('ctp_ideal_col'))}:</span>${r.ideal.filas.map(ctpFilaIdeal).join('')}${otraVar(r.ideal.vv, v)}${ctpFuenteLink('ideal')}</span>`
    : `<span class="row ctp-ideal" style="gap:6px"><span class="muted ctpsin">${h(t('ctp_sin_ideal'))}</span>${ctpFuenteLink('ideal')}</span>`;
  return guia + ideal;
}
/** Las fuentes de las recomendaciones, con sus chips: la guía de armado (con su versión y sus notas) y la Ideal CTP List. */
function ctpFuentesHtml () {
  return `${notasCtpArmado()}${fuenteArmado()}
    <div class="fuentes">${fuentesHtml(GUIA.ctp_ranking.lista_ideal.fuente)}<span class="tag dim">${h(GUIA.ctp_ranking.lista_ideal.nombre)}</span></div>`;
}
/** El C.T.P. recomendado (ctpRecomendado) a cada integrante de un equipo en un contexto: una fila por integrante, con las
 *  dos columnas de la guía de armado y la de la Ideal CTP List, y las fuentes abajo. Si la recomendación es de otro
 *  uniforme que el que lleva, se dice. */
function ctpsTablaHtml (vs, ctx) {
  if (ctx === 'abx') return ctpsAbxHtml();
  const cols = columnasCtp(ctx), celda = 'style="white-space:normal;vertical-align:top;padding:4px 10px 4px 0"';
  const rs = vs.map(x => ctpRecomendado(x, ctx));
  const otra = rs.some((r, i) => (r.armado && r.armado.vv.key !== vs[i].key) || (r.ideal && r.ideal.vv.key !== vs[i].key));
  const filas = vs.map((x, i) => `<tr><th ${celda}>${h(x.name)}</th>${ctpCeldasHtml(rs[i], celda, x)}</tr>`);
  return `<table class="abx" style="table-layout:fixed;width:100%;max-width:760px"><colgroup><col style="width:28%"><col><col><col></colgroup>
      <thead><tr><th ${celda}></th>${cols.map(k => `<th ${celda}>${h(t('ga_ctp_' + k))}</th>`).join('')}<th ${celda}>${h(t('ctp_ideal_col'))}</th></tr></thead>
      <tbody>${filas.join('')}</tbody></table>
    ${otra ? `<p class="muted">${h(t('ga_eq_other'))}</p>` : ''}
    ${ctpFuentesHtml()}`;
}
/** Los C.T.P. de Alliance Battle (el contexto 'abx', #25): la guía de armado no los da por personaje sino en su leyenda
 *  («ABX: Rage», «Judgement+ can replace Rage»): el mismo para todos, y el otro, reforjado, en su lugar. */
function ctpsAbxHtml () {
  const a = GUIA_ARMADO.leyenda.abx;
  return `<p class="row ctpabx" style="gap:6px">${ctpCorto({ c: a.c })}<span class="muted">${h(t('ctp_abx_alt'))}</span>${ctpCorto(a.alt)}</p>
    <ul class="sopfx">${a.ley.map(x => `<li>${trHtml(x)}</li>`).join('')}</ul>${fuenteArmado()}`;
}
/** El rótulo de los C.T.P. de un equipo: las columnas del contexto y la Ideal CTP List. */
function ctpsRotulo (ctx) { if (ctx === 'abx') return t('ctp_eq_title_abx'); const cols = columnasCtp(ctx); return t('ctp_eq_title').replace('{a}', t('ga_ctp_' + cols[0])).replace('{b}', t('ga_ctp_' + cols[1])); }
/** Los C.T.P. de un equipo, plegados (tus equipos y favoritos; en las combinaciones y «cómo entraría», van en la ventana
 *  del «Por qué»). */
function ctpsEquipo (vs, ctx) { return `<details class="usgrupo ga-eq"><summary>${h(ctpsRotulo(ctx))}</summary>${ctpsTablaHtml(vs, ctx)}</details>`; }
/** En la ficha, el C.T.P. recomendado en cada contexto (lo mismo que dicen sus tarjetas de equipo). */
function ctpRecFichaHtml (v) {
  const rs = [null, 'pvp', 'pve'].map(ctx => [ctx, ctpRecomendado(v, ctx)]);
  return `<p class="muted">${h(t('ctp_rec_title'))}</p>
    <ul class="ctprec">${rs.map(([ctx, r]) => `<li><b>${h(t('ctp_ctx_' + (ctx || 'sin')))}</b>
      <div class="ctprec-l">${ctpLineaHtml(r, v)}</div></li>`).join('')}</ul>`;
}
/** Si necesita artefacto, según la guía de armado (con su leyenda). */
function artArmado (ch) {
  if (!GUIA_ARMADO) return '';
  const a = armadoDe(ch);
  if (!a || !(a.e.art || a.e.art_x)) return '';
  const x = a.e.art;
  return `<p class="ga-art" style="margin-top:10px"><span class="muted">${h(t('ga_art'))}</span>
    ${x ? `<b title="${h(x.v)}">${trHtml(x.t)}${x.modo ? ' (' + h(x.modo) + ')' : ''}</b>` : sinInterpretar(a.e.art_x)}</p>${fuenteArmado()}`;
}
/** ISO-8 y obelisco según la guía de armado: cada categoría con sus sets (y las piedras de los
 *  que tiene la guía de principiantes). */
function isoArmado (ch, v) {
  const a = armadoDe(ch);
  if (!a) return `<p class="muted">${h(t('ga_none'))}</p>`;
  const e = a.e, L = GUIA_ARMADO.leyenda, sets = GUIA.iso.sets_pve.concat(GUIA.iso.sets_pvp);
  const set = (nombre) => { const s = sets.find(x => x.nombre === nombre);
    return `<div class="isoset">${isoSetLink(nombre)}${s ? piedrasHtml(s.piedras) : ''}</div>`; };
  return `${otraVar(a.vv, v) ? `<div class="row" style="margin-bottom:6px">${otraVar(a.vv, v)}</div>` : ''}
    <p class="muted">${h(t('ga_iso'))}</p>
    ${(e.iso || []).map(k => `<div class="isocat"><b>${trHtml(k)}</b>${(L.iso[k] || []).map(set).join('')}</div>`).join('')}
    ${e.iso_x ? `<p class="ga-iso-x">${sinInterpretar(e.iso_x)}</p>` : ''}
    ${!e.iso && !e.iso_x ? '<p class="muted">—</p>' : ''}
    <p class="muted" style="margin-top:8px">${h(t('ga_obelisk'))}</p>
    ${e.ob || e.ob_x ? `<div class="row ga-ob" style="gap:5px">${(e.ob || []).map(x => `<span class="tag dim">${trHtml(x)}</span>`).join('')}${
      (e.ob_x || []).map(sinInterpretar).join('')}</div>` : '<p class="muted">—</p>'}
    ${fuenteArmado()}`;
}
/** Sets ISO de ataque (PvE), la nota de piedra que corresponde a su tipo de ataque y las notas de ISO-8 de la
 *  guía (todas, como en Modos). */
function armadoISO (ta) {
  const G = GUIA.iso, P = G.piedras, k = ta ? ta.k : null;
  const piedras = k === 'fisico' ? ['roja'] : k === 'energia' ? ['blanca'] : k === 'mixto' ? ['roja', 'blanca'] : [];
  return `<p class="muted">${h(t('ar_iso_pve').replace('{n}', G.sets_pve.length))}</p>
    ${G.sets_pve.map(s => `<div class="isoset"><b>${isoSetLink(s.nombre)}</b> ${piedrasHtml(s.piedras)}
      <div class="muted">${s.stats.map(statNom).join(' · ')}</div></div>`).join('')}
    ${piedras.map(p => `<p>${piedrasHtml([p])} <b>${h(P[p].nombre)}</b>: ${h(bi(P[p]))}</p>`).join('')}
    <p>${piedrasHtml(['caos'])} <b>${h(P.caos.nombre)}</b>: ${h(bi(P.caos))}</p>
    ${G.notas_pve.map(x => `<p class="muted">${h(bi(x))}</p>`).join('')}
    ${G.notas_pvp.map(x => `<p class="muted"><b>PvP:</b> ${h(bi(x))}</p>`).join('')}
    <div class="fuentes">${fuentesHtml(G.fuente)}</div>`;
}
/** Urus: primero los del tipo de ataque del personaje; después, los topes en orden. */
function armadoUrus (ta) {
  const G = GUIA.urus, k = ta ? ta.k : 'ninguno';
  return `<p><b>${h(t('ar_uru_' + k))}</b></p>
    <p class="muted">${h(bi(G.ataque))}</p>
    <p class="muted">${h(bi(G.prioridad_nota))}</p>
    <ol class="prio">${G.prioridad.map(x => `<li>${statHtml(x)}</li>`).join('')}</ol>
    <p class="muted"><b>${h(t('md_gear4'))}:</b> ${GUIA.gear4.prioridad.map(x => statHtml(x)).join(' › ')}.</p>
    ${GUIA.gear4.notas.map(x => `<p class="muted">${h(bi(x))}</p>`).join('')}
    <div class="fuentes">${fuentesHtml(G.fuente.concat(GUIA.gear4.fuente.filter(x => !G.fuente.includes(x))))}</div>`;
}
/** Una línea de la fuente con marcadores [P1]..[Pn] (artefactos y C.T.P.): en el idioma activo (sin traducción, el inglés
 *  marcado) y cada marcador con su valor, o marcado si la fuente no lo trae. Devuelve HTML. */
function lineaConValores (en, vals) {
  const es = LANG === 'en' ? en : TXT[en];
  const txt = h(es == null ? en : es).replace(/\[P(\d+)\]/g, (_, n) => vals[n - 1] != null ? `<b>${h(vals[n - 1])}</b>`
    : `<i class="tpl" title="${h(t('ar_nodata_t'))}">${h(t('ar_nodata'))}</i>`);
  return es == null ? `<span class="sintrad" title="${h(t('untranslated'))}">${txt}</span>` : txt;
}
/** Artefacto exclusivo: el texto del juego con los valores del nivel de estrellas elegido. Una línea que el build
 *  corrige con el juego (scripts/fuentes.py) va marcada, con lo que publica thanosvibs, y cita su fuente. */
function armadoArtefacto (ch) {
  const a = ARTES.find(x => x.p === ch.p);
  if (!a) return `<p class="muted">${h(t('ar_art_none'))}</p>`;
  const est = ui.artEst, vals = a.valores[est] || [];
  const linea = (ln) => `<div class="artl" style="padding-left:${ln.n * 14}px">${ln.b ? '• ' : ''}${lineaConValores(ln.t, vals)}${ln.tv
      ? ` <span class="corr" title="${h(t('ar_corregida').replace('{tv}', ln.tv))}">⚠</span>` : ''}</div>`;
  // Uno del contenido propio no tiene puntaje de thanosvibs todavía (null): lo dice.
  const puntaje = (lbl, n) => n == null ? `<span class="tag dim" title="${h(t('ar_score_t'))}">${lbl} ${h(t('ar_sin_puntaje'))}</span>`
    : `<span class="tag dim" title="${h(t('ar_score_t'))}">${lbl} ${'★'.repeat(n)}${'☆'.repeat(Math.max(0, 3 - n))}</span>`;
  return `<div class="row" style="gap:8px;margin-bottom:6px;flex-wrap:nowrap">${imgUrl('art-' + a.p) ? `<img class="artico" src="${imgUrl('art-' + a.p)}" alt="">` : ''}
      <div><b>${h(a.name)}</b>${a.pr ? ' ' + propioTag(a.pr) : ''}<div class="muted">${h(a.pasiva)} · ${h(t('ar_since'))} ${h(a.desde)}</div></div></div>
    <div class="row" style="gap:6px;margin-bottom:8px">${puntaje('PvE', a.pve)}${puntaje('PvP', a.pvp)}</div>
    <div class="seg" style="margin-bottom:8px">${Object.keys(a.valores).map(e => `<button class="${e === est ? 'on' : ''}" data-a="artEst" data-v="${e}">${e}★</button>`).join('')}</div>
    <div class="artlineas">${a.lineas.map(linea).join('')}</div>
    ${a.obtencion.length ? `<details class="usgrupo"><summary>${h(t('ar_obtain'))} (${a.obtencion.length})</summary>
      <ul class="sopfx">${a.obtencion.map(x => `<li>${trHtml(x)}</li>`).join('')}</ul></details>` : ''}
    <div class="fuentes">${fuentesHtml([...(a.pr || ['tv-art']), ...new Set(a.lineas.flatMap(ln => ln.f || []))])}</div>`;
}
/** Opciones del uniforme abierto: qué uniforme habilita cada una (thanosvibs) y qué stat
 *  conviene elegir en cada rango (guía de principiantes). */
function armadoOpciones (v) {
  if (!v.uid) return `<p class="muted">${h(t('op_base'))}</p>`;
  if (!v.op) return `<p class="muted">${h(t('op_none'))}</p>`;
  const G = GUIA.opciones_uniforme;
  return `<p class="muted" style="margin-bottom:6px">${h(t('op_note'))}</p>
    <div class="opuni">${v.op.map((p, i) => { const vv = varDeRetrato(p);
      return `<div class="opfila"><b>${h(G.rangos[i].rango)}</b>${vv ? miniPj(vv) : `<span class="muted">${h(p)}</span>`}
        <div class="muted opstat">${G.rangos[i].mejor.map(k => k === 'ataque' ? h(t('md_own_attack')) : statHtml(k)).join(' › ')}</div></div>`; }).join('')}</div>
    <p class="muted" style="margin-top:6px">${h(bi(G.pvp))}</p>
    <div class="fuentes">${fuentesHtml(['tv-uni'].concat(G.fuente))}</div>`;
}
/** Hoja de ruta de la guía para esta variante: los pasos que le tocan según su tier
 *  máximo y si sube a Tier-3 o trasciende, con los requisitos de la wiki. El usuario
 *  marca hasta dónde llegó con ese personaje. */
/** Los pasos de la hoja de ruta que le tocan a v: un T2 llega hasta el de antes de subir a Tier-3; un T3, hasta el de antes
 *  de Tier-4 (el orden de la guía). */
function pasosRuta (v) {
  const P = GUIA.progresion, corte = { T2: 't3', T3: 't4' }[v.t], fin = corte ? P.pasos.findIndex(p => p.id === corte) : P.pasos.length;
  if (fin < 0) throw new Error('la hoja de ruta de la guía no tiene el paso ' + corte);
  return P.pasos.slice(0, fin);
}
function armadoRuta (ch, v) {
  const P = GUIA.progresion, R = Object.fromEntries(P.requisitos.items.map(x => [x.id, x]));
  const pasos = pasosRuta(v);
  // El avance es del personaje: si marcó un paso que esta variante no tiene (Tier-4 en
  // una sin Tier-4), todos los que sí tiene quedan hechos.
  const hecho = Math.min(P.pasos.findIndex(p => p.id === U.ruta[ch.id]), pasos.length - 1);
  const extra = (p) => {
    if (p.id === 't3') return `<div class="req"><b>${h(t(v.trans ? 'ru_this_tp' : 'ru_this_t3'))}</b> ${h(bi(R[v.trans ? 'tp' : 't3']))}</div>`;
    if (p.id === 't4') return `<div class="req">${h(bi(R.t4))}</div><div class="req aviso">${h(bi(P.requisitos.discrepancia))}</div>`;
    return '';
  };
  return `<p class="muted">${h(t('ru_note'))}</p>
    <ol class="ruta">${pasos.map((p, i) => `<li class="${i <= hecho ? 'hecho' : ''}">
      <div class="row" style="gap:6px;flex-wrap:nowrap;align-items:flex-start"><span style="flex:1">${h(bi(p))}</span>
        ${i === hecho ? `<button class="btn sm" data-a="ruta" data-cid="${ch.id}" data-v="${i ? pasos[i - 1].id : ''}">${h(t('ru_undo'))}</button>`
                      : `<button class="btn sm" data-a="ruta" data-cid="${ch.id}" data-v="${p.id}">${h(t('ru_done'))}</button>`}</div>
      ${extra(p)}</li>`).join('')}</ol>
    ${v.t === 'T2' ? `<p class="muted">${h(t('ru_no_t3'))}</p>` : v.t === 'T3' ? `<p class="muted">${h(t('ru_no_t4'))}</p>` : ''}
    <details class="usgrupo"><summary>${h(t('ru_notes'))}</summary>${P.notas.map(x => `<p class="muted">${h(bi(x))}</p>`).join('')}</details>
    <div class="fuentes">${fuentesHtml(P.fuente.concat(P.requisitos.fuente))}</div>`;
}
/** Estado de un stat frente a su tope: lo que falta, en el tope o lo que sobra. */
function estadoTope (cid, k, tope) {
  const x = (U.topes[cid] || {})[k] || {};
  if (x.v == null && x.b == null) return '<span class="muted">—</span>';
  const total = (x.v || 0) + (x.b || 0), dif = Math.round((total - tope) * 10) / 10;
  return dif < 0 ? `<span style="color:var(--allies)">${h(t('cap_short').replace('{n}', -dif))}</span>`
       : dif === 0 ? `<span style="color:var(--self)">${h(t('cap_ok'))}</span>`
       : `<span style="color:var(--aviso)">${h(t('cap_over').replace('{n}', dif))}</span>`;
}
/** Calculadora de topes: el usuario pone lo que muestra la pantalla de stats (y los
 *  buffs con duración, que esa pantalla no suma) y ve cuánto le falta o le sobra. */
function armadoTopes (ch) {
  const T2 = GUIA.topes, mis = U.topes[ch.id] || {};
  const conTope = T2.items.filter(x => x.tope != null).flatMap(x => x.stats.map(k => ({ k, tope: x.tope, base: x.base })));
  const sinTope = T2.items.filter(x => x.tope == null).flatMap(x => x.stats);
  const num = (k, f) => `<input type="number" step="0.1" inputmode="decimal" data-a="tope" data-cid="${ch.id}" data-k="${k}" data-f="${f}"
      value="${(mis[k] || {})[f] != null ? mis[k][f] : ''}" aria-label="${h(statNom(k) + ' ' + t(f === 'v' ? 'cap_val' : 'cap_buff'))}">`;
  return `<p class="muted">${h(t('cap_note'))}</p>
    <div class="stagewrap"><table class="topes"><thead><tr><th>${h(t('cap_stat'))}</th><th>${h(t('cap_cap'))}</th>
      <th>${h(t('cap_val'))}</th><th>${h(t('cap_buff'))}</th><th>${h(t('cap_state'))}</th></tr></thead><tbody>
      ${conTope.map(x => `<tr><td>${statHtml(x.k)}${x.base ? `<div class="muted">${h(t('cap_base').replace('{n}', x.base))}</div>` : ''}</td>
        <td class="num">${x.tope}%</td><td>${num(x.k, 'v')}</td><td>${num(x.k, 'b')}</td>
        <td data-estado="${x.k}">${estadoTope(ch.id, x.k, x.tope)}</td></tr>`).join('')}
    </tbody></table></div>
    <p class="muted">${h(t('cap_none'))} ${sinTope.map(statNom).map(h).join(', ')}.</p>
    <details class="usgrupo"><summary>${h(t('ru_notes'))}</summary>${T2.notas.map(x => `<p class="muted">${h(bi(x))}</p>`).join('')}</details>
    <div class="fuentes">${fuentesHtml(T2.fuente)}</div>`;
}
// ============================================================================
// FICHA: ROTACIONES
// ============================================================================
/** Notación de las rotaciones: **tramo del proc** en negrita, *palabra* en cursiva. */
function notacionHtml (s) {
  return h(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
}
function rotacionHtml (r) {
  const es = r.n || LANG === 'en' ? r.desc : TXT[r.desc];
  const falta = es == null;
  return `<div class="rot"><div class="roth"><span class="tag dim">${h(bi(GUIA.rotaciones.categorias[r.cat]))}</span><b>${trHtml(r.nom)}</b></div>
    <div class="rotd ${falta ? 'sintrad' : ''}" ${falta ? `title="${h(t('untranslated'))}"` : ''}>${notacionHtml(falta ? r.desc : es)}</div></div>`;
}
/** Rotaciones de skills del retrato abierto, con la leyenda de la notación. */
function panelRotaciones (ch, v) {
  const rs = ROTACIONES[v.p] || [], G = GUIA.rotaciones;
  const otras = rs.length ? [] : variantesDe(ch).filter(vv => vv.key !== v.key && (ROTACIONES[vv.p] || []).length);
  return `<div class="section"><h3>${h(t('rot_title'))} · ${h(v.uid ? v.sub : t('base'))}</h3>
    ${rs.length ? `<div class="rots">${rs.map(rotacionHtml).join('')}</div>` : `<p class="muted">${h(t('rot_none'))}</p>`}
    ${otras.length ? `<div class="row" style="gap:5px;margin:6px 0"><span class="muted">${h(t('rot_other'))}</span>${otras.map(vv =>
      `<button class="btn sm" data-a="uniform" data-uid="${vv.uid || 'base'}">${h(vv.uid ? vv.sub : t('base'))}</button>`).join('')}</div>` : ''}
    <details class="usgrupo"><summary>${h(t('rot_legend'))}</summary>
      <table class="abx"><tbody>${G.leyenda.map(x => `<tr><th>${h(x.k)}</th><td>${h(bi(x))}</td></tr>`).join('')}</tbody></table>
      <p class="muted" style="margin-top:6px">${h(bi(G.nota))}</p></details>
    <div class="fuentes">${fuentesHtml(G.fuente)}</div>
    <h4 class="subrot">${h(t('ga_title'))}</h4>${rotacionArmado(ch, v)}</div>`;
}

// ============================================================================
// FICHA: VERIFICACIÓN ENTRE FUENTES (scripts/auditar.py)
// ============================================================================
/** Diferencias del retrato abierto y, para lo que es del personaje (artefacto), del base. */
function verifDe (ch, v) {
  const propio = VERIF[v.p] || { ok: 0, nd: 0, dif: [] };
  const base = v.p !== ch.p ? (VERIF[ch.p] || { dif: [] }).dif.filter(d => d.t === 'art' || d.t === 'art_incompleto') : [];
  return { ok: propio.ok, nd: propio.nd, dif: propio.dif.concat(base) };
}
const CAMPO_VERIF = { type: 'vf_type', side: 'vf_side', gender: 'vf_gender', allies: 'vf_allies' };
function verifLinea (d) {
  const n = (x) => Array.isArray(x) ? x.join(', ') : String(x);
  const sk = () => `${slotEs(d.sl)} · <b>${h(d.n)}</b>: `;
  switch (d.t) {
    case 'dano': return sk() + h(t('vf_dano').replace('{a}', n(d.api)).replace('{w}', n(d.wiki)));
    case 'cd': return sk() + h(t('vf_cd').replace('{a}', n(d.api)).replace('{w}', n(d.wiki)));
    case 'atk': return h(t('vf_atk').replace('{a}', n(d.api)).replace('{w}', n(d.wiki)));
    case 'instinto': return h(t('vf_inst').replace('{a}', n(d.api)).replace('{w}', n(d.wiki)));
    case 't4': return h(t('vf_t4'));
    case 's6': return h(t('vf_s6').replace('{v}', d.v));
    case 'art': return h(t('vf_art').replace('{a}', n(d.api) || '—').replace('{w}', n(d.wiki) || '—'));
    case 'art_incompleto': return h(t('vf_art_inc').replace('{v}', d.v.map(e => e + '★').join(', ')));
  }
  if (CAMPO_VERIF[d.t]) return h(t(CAMPO_VERIF[d.t]).replace('{a}', n(d.api)).replace('{w}', n(d.wiki)));
  throw new Error('diferencia de verificación desconocida: ' + d.t);
}
/** Cuántas diferencias entre fuentes tiene: todas las de verifDe(), las mismas en el Resumen y en Más. */
function verifCuenta (vf) { const n = vf.dif.length; return t(n === 1 ? 'vf_tag_1' : 'vf_tag').replace('{n}', n); }
/** Más › Verificación: cuántas diferencias hay (verifCuenta, como el Resumen), cuántas skills se pudieron
 *  contrastar con la wiki (las que difieren en daño o recarga, una vez cada una) y cada diferencia. */
function usoVerificacion (ch, v) {
  const vf = verifDe(ch, v), skills = new Set(vf.dif.filter(d => d.t === 'dano' || d.t === 'cd').map(d => d.sl)).size;
  return `${vf.dif.length ? `<p class="vfcuenta"><b>⚠ ${h(verifCuenta(vf))}</b></p>` : ''}
    <p class="muted">${h(t('vf_resumen').replace('{ok}', vf.ok).replace('{d}', skills).replace('{nd}', vf.nd))}</p>
    ${vf.dif.length ? `<ul class="sopfx verif">${vf.dif.map(d => `<li>${verifLinea(d)}</li>`).join('')}</ul>`
                    : `<p>${h(t('vf_sin_dif'))}</p>`}
    <p class="muted">${h(t('vf_nota'))} <a href="docs/AUDITORIA.md" target="_blank" rel="noopener">docs/AUDITORIA.md</a></p>`;
}


// ============================================================================
// MODOS DE JUEGO
// ============================================================================
/** El modo que se ve: el elegido o, al entrar sin elegir, el que pide un equipo distinto cada día. */
const MODO_DE_ENTRADA = 'alliance-battle';
function modoActual () {
  const id = ui.modoAbierto || MODO_DE_ENTRADA, m = MODOS.find(x => x.id === id);
  if (!m) throw new Error('modo desconocido: ' + id);
  return m;
}
/** Modos: a la izquierda, todos, por cada cuánto se juegan; al lado, el elegido. */
function renderModos () {
  const m = modoActual();
  const grupos = ['diario', 'semanal', 'siempre', 'evento'].map(f => ({ f, ms: MODOS.filter(x => x.frecuencia === f) })).filter(g => g.ms.length);
  return `<div class="modos">
    <aside class="lado"><nav aria-label="${h(t('md_title'))}">${grupos.map((g, i) => `<div${i ? '' : ' data-rec="modos-lista"'}>${
      i ? '' : `<select data-a="modoSel" aria-label="${h(t('md_title'))}">${grupos.map(x => `<optgroup label="${h(t('md_f_' + x.f))}">${x.ms.map(y =>
        `<option value="${y.id}" ${y === m ? 'selected' : ''}>${h(nombreModo(y))}</option>`).join('')}</optgroup>`).join('')}</select>`}<h3>${h(t('md_f_' + g.f))}</h3>${g.ms.map(x =>
      `<button class="${x === m ? 'on' : ''}" ${x === m ? 'aria-current="true"' : ''} data-a="modoAbrir" data-id="${x.id}">${h(nombreModo(x))}<small>${x.tipo === 'pvp' ? 'PvP' : 'PvE'}</small></button>`).join('')}</div>`).join('')}</nav></aside>
    ${modoDetalle(m)}
  </div>`;
}

/** Los modos que tienen planificador en Mi cuenta (cuentaPlan). */
const PLAN_DE_MODO = { 'world-boss': 'wb', 'alliance-battle': 'ab' };
/** El nombre del modo: en español, el del glosario de contenidos del juego (#45). */
function nombreModo (m) { return LANG === 'es' ? m.nombre_es : m.nombre; }
/** Un modo: qué es, en una frase; con quién se juega (lo que pide y los recomendados), y plegado, todo lo que dicen las guías. */
function modoDetalle (m) {
  const eq = m.equipo, que = m.que || [], desact = GUIA.version_fuente && GUIA.version_fuente !== GUIA.version_guia;
  return `<article class="mod" id="modo-${m.id}">
    <h1>${h(nombreModo(m))}</h1>
    <div class="moddat"><span>${m.tipo === 'pvp' ? 'PvP' : 'PvE'}</span><span>${h(t('md_f_' + m.frecuencia))}</span>${eq ? `<span>${h(t('md_team'))} ${eq.tam}${eq.escuadras ? ' × ' + eq.escuadras : ''}</span>` : ''}</div>
    ${que.length ? `<p class="modque">${h(bi(que[0]))}</p>` : ''}
    ${PLAN_DE_MODO[m.id] ? `<p class="plenlace"><button class="btn primary" data-a="irPlan" data-v="${PLAN_DE_MODO[m.id]}">${h(t('md_plan_ir'))}</button> <span class="muted">${h(t('md_plan_x'))}</span></p>` : ''}
    ${m.abx ? panelABX(m) : ''}
    ${eq ? `<div class="bloque"><h2>${h(t('md_team'))}</h2><p>${h(bi(eq))}</p><div class="fuentes">${fuentesHtml(eq.fuente)}</div></div>` : ''}
    ${panelRecomendados(m)}
    ${m.ctp ? panelCTPs(m.ctp) : ''}
    <details class="modmas" id="modo-guias"${que.length > 1 || (m.avisos || []).length ? '' : ' open'}><summary>${h(t('md_todo'))}</summary>
      ${(m.avisos || []).length ? `<div class="bloque aviso">${m.avisos.map(x => `<p>${h(bi(x))}</p>`).join('')}<div class="fuentes">${fuentesHtml(m.avisos_fuente)}</div></div>` : ''}
      <div class="bloque"><ul>${que.map(x => `<li>${h(bi(x))}</li>`).join('')}</ul>
        <div class="fuentes">${fuentesHtml(m.fuente)}</div>
        ${m.corrobora ? `<p class="muted">${h(bi(m.corrobora))}</p><div class="fuentes">${fuentesHtml(m.corrobora_fuente)}</div>` : ''}
        <p class="muted">${h(t('md_note'))} ${h(t('md_guide'))} ${h(GUIA.version_guia)}${desact ? ` <span class="tag ghost" style="color:var(--aviso)" title="${h(t('md_guide_old_t'))}">${h(t('md_guide_old'))} ${h(GUIA.version_fuente)}</span>` : ''}</p></div>
    </details>
    <details class="modmas" id="armado"><summary>${h(t('md_builds'))}</summary>
      <p class="muted">${h(t('md_builds_note'))}</p>
      <div class="armados">${(m.tipo === 'pvp' ? ['pvp', 'pve'] : ['pve', 'pvp']).map(armadoHtml).join('')}</div></details>
    <details class="modmas" id="modo-historial"><summary>${h(t('hi_ficha'))}</summary>${historialModo(m)}</details>
  </article>`;
}

/** Personajes recomendados para un modo: las primeras filas de sus listas, las filas de
 *  PvP de todas las listas (modos PvP) y las menciones de la guía. */
function panelRecomendados (m) {
  const bloques = [];
  (m.listas || []).forEach(id => { const l = listById(id); if (l) bloques.push(bloqueLista(l, (r, i) => i < 3)); });
  if (m.pvp_filas) LISTS.filter(l => l.group && l.rows.some(r => /pvp/i.test(r.label)))
    .forEach(l => bloques.push(bloqueLista(l, r => /pvp/i.test(r.label))));
  const guia = Object.entries(GUIA_PJ).filter(([, es]) => es.some(e => e.modos.includes(m.id)));
  return `<div class="bloque"><h2>${h(t('md_recs'))}</h2>
    ${bloques.join('') || `<p class="muted">${h(t('md_no_list'))}</p>`}
    ${guia.length ? `<div class="reclista"><div class="reclh">${h(t('md_guide_mentions'))}
        <span class="muted">${h(t('md_guide_mentions_note'))}</span></div>
      <div class="minis">${guia.map(([p, es]) => { const v = varDeRetrato(p);
        const txt = es.filter(e => e.modos.includes(m.id)).flatMap(e => e.textos).map(trTxt).join(' · ');
        return v ? miniPj(v, '', txt) : ''; }).join('')}</div>
      <div class="fuentes">${fuentesHtml(['tv-guia-1', 'tv-guia-2'])}</div></div>` : ''}
  </div>`;
}
/** Filas elegidas de una lista importada, con sus personajes. */
function bloqueLista (l, elegir) {
  const a = assignOf(l.id);
  const filas = rowsOf(l).map((r, i) => ({ r, i })).filter(x => elegir(x.r, x.i));
  if (!filas.length) return '';
  const vs = allVariants();
  return `<div class="reclista"><div class="reclh"><h3>${h(listName(l))}</h3>
      <span class="muted">${h(l.author || '')}${l.gameVersion ? ' · ' + h(t('tl_game')) + ' ' + h(l.gameVersion) : ''}</span>
      <button class="btn sm" data-a="verLista" data-id="${l.id}">${h(t('md_see_list'))}</button></div>
    ${filas.map(({ r, i }) => { const en = vs.filter(v => (a[v.key] || []).includes(r.id));
      return en.length ? `<div class="recfila">${placaFila(l, i)}
        <div class="fila n${nivelFila(l, i)}">${en.map(v => chicoPj(v)).join('')}</div></div>` : ''; }).join('')}
  </div>`;
}

/** Alliance Battle: restricciones de un día del ciclo (los días, los modos y su orden, como los publica la
 *  fuente) y los equipos recomendados, con qué integrante corta a los jefes (cancels) y con qué skill. */
function panelABX (m) {
  const dia = ui.abxDia, dias = [...new Set(ABX.restricciones.map(r => r.d))].sort((a, b) => a - b);
  const rs = ABX.restricciones.filter(r => r.d === dia);
  const eqs = ABX.equipos.filter(e => e.d === dia);

  const restr = (r) => r.length ? r.map(x => `<span>${icon(x)}${h(dom(x))}</span>`).join('') : `<span>${h(t('md_no_restr'))}</span>`;
  const rolDe = (e, p) => p === e.lider && e.dps.includes(p) ? t('md_r_leaddps') : p === e.lider ? t('md_r_lead') : e.dps.includes(p) ? t('md_r_dps') : t('md_r_support');
  return `<div class="bloque abxbloque"><h2>${h(t('md_day'))}</h2>
    <p class="muted">${h(t('md_day_note').replace('{n}', dias.length))}</p>
    <div class="dias" role="group" aria-label="${h(t('md_day'))}">${dias.map(d => `<button class="${d === dia ? 'on' : ''}" aria-pressed="${d === dia}" data-a="abxDia" data-v="${d}">${d}</button>`).join('')}</div>
    ${rs.map(r => { const es = eqs.filter(e => e.m === r.m), tipos = (m.cancels || {})[r.m];
      return `<section class="dif" data-modo="${h(r.m)}"><div class="difpide"><h3>${h(r.m)}</h3><div class="pide">${restr(r.r)}</div>
          ${tipos ? `<p class="muted">${h(t('md_cortan').replace('{x}', tipos.map(trTxt).join(', ')))}</p>` : ''}</div>
        <div class="trios">${es.map(e => `<div class="trio"><p class="muted">${e.titulo ? `<b>${trHtml(e.titulo)}</b>. ` : ''}${h(t('md_added'))} ${h(e.v || '?')}</p>
          <div class="triox">${e.pj.map(p => chicoPj(varDeRetrato(p), rolDe(e, p), cortesHtml(p, tipos || []))).join('')}</div></div>`).join('')
          || `<p class="muted">${h(t('md_no_teams'))}</p>`}</div></section>`; }).join('')}
    ${m.cancels ? `<p class="muted">${h(bi(m.cancels_nota))} ${h(t('md_cancel_read'))}</p>` : ''}
    <p class="row ctpabx"><span class="muted">${h(t('md_abx_ctp'))}</span>${ctpCorto({ c: GUIA_ARMADO.leyenda.abx.c })}<span class="muted">${h(t('ctp_abx_alt'))}</span>${ctpCorto(GUIA_ARMADO.leyenda.abx.alt)}</p>
    <div class="fuentes">${fuentesHtml(['tv-abxl'])}</div>
  </div>`;
}

/** C.T.P.s recomendados para un tipo de modo, con la descripción de thanosvibs. */
function panelCTPs (tipo) {
  if (tipo === 'abx') return `<div class="bloque"><h2>${h(t('ctp_eq_title_abx'))}</h2>${ctpsAbxHtml()}</div>`;
  const grupos = (GUIA.ctp_ranking || { grupos: [] }).grupos.filter(g => g.id === tipo || (g.id === 'otros'));
  return `<div class="bloque"><h2>${h(t('md_ctps'))}</h2>
    ${grupos.map(g => `<p class="muted">${h(bi(g))}</p><div class="ctps">${g.ctps.map(id => {
      const c = CTPS.find(x => x.id === id); return c ? ctpDetalle(c) : ''; }).join('')}</div>`).join('')}
    <div class="fuentes">${fuentesHtml(GUIA.ctp_ranking && GUIA.ctp_ranking.fuente)}</div>
  </div>`;
}

/** Piedras de un set ISO, como puntos de color. */
function piedrasHtml (ps) {
  const P = GUIA.iso.piedras;
  return `<span class="piedras">${ps.map(k => `<i style="background:${P[k].color}" title="${h(P[k].nombre)} (${h(t('iso_' + k))})"></i>`).join('')}</span>`;
}
/** Armado general según el tipo de modo: ISO, urus, 4.º gear, opciones de uniforme, obelisco. */
function armadoHtml (tipo) {
  const G = GUIA, pvp = tipo === 'pvp';
  const sets = pvp ? G.iso.sets_pvp : G.iso.sets_pve;
  return `<div class="card armado"><h3 style="margin-bottom:10px">${pvp ? 'PvP' : 'PvE'}</h3>
    <h4>ISO-8</h4>
    ${sets.map(s => `<div class="isoset"><b>${isoSetLink(s.nombre)}</b> ${piedrasHtml(s.piedras)}
      <div class="muted">${s.stats.map(statNom).join(' · ')}${s.es ? ' — ' + h(bi(s)) : ''}</div></div>`).join('')}
    ${!pvp ? `<p class="muted">${h(bi(G.iso.efecto_pve))}</p>` : ''}
    ${(pvp ? G.iso.notas_pvp : G.iso.notas_pve).map(x => `<p class="muted">${h(bi(x))}</p>`).join('')}
    <p class="muted"><i>${h(bi(G.iso.composicion_fuente))}</i></p>
    <h4>${h(t('md_urus'))}</h4>
    <p class="muted">${h(bi(G.urus.ataque))}</p>
    ${pvp ? `<p class="muted">${h(t('md_uru_pvp'))}</p>`
          : `<ol class="prio">${G.urus.prioridad.map(k => `<li>${statHtml(k)}</li>`).join('')}</ol>
             <p class="muted">${h(bi(G.urus.prioridad_nota))}</p>${G.urus.reglas.map(x => `<p class="muted">${h(bi(x))}</p>`).join('')}`}
    <h4>${h(t('md_gear4'))}</h4>
    <ol class="prio">${G.gear4.prioridad.map(k => `<li>${statHtml(k)}</li>`).join('')}</ol>
    ${G.gear4.notas.map(x => `<p class="muted">${h(bi(x))}</p>`).join('')}
    <h4>${h(t('md_obelisk'))}</h4>
    ${pvp ? `<p class="muted">${h(bi(G.obelisco.pvp))}</p>` : G.obelisco.notas.map(x => `<p class="muted">${h(bi(x))}</p>`).join('')}
    <h4>${h(t('md_uni_opts'))}</h4>
    ${pvp ? `<p class="muted">${h(bi(G.opciones_uniforme.pvp))}</p><p class="aviso">${h(bi(G.opciones_uniforme.pvp_inconsistencia))}</p>`
          : `<table class="abx"><tbody>${G.opciones_uniforme.rangos.map(r => `<tr><th>${h(r.rango)}</th>
              <td>${r.mejor.map(k => k === 'ataque' ? h(t('md_own_attack')) : statHtml(k)).join(' › ')}</td></tr>`).join('')}</tbody></table>`}
    <div class="fuentes">${fuentesHtml(['tv-guia-3', 'wiki-iso', 'wiki-uru', 'wiki-gear'])}</div>
  </div>`;
}

// ============================================================================
// EQUIPOS
// ============================================================================
/** Modos para armar equipos: los del juego con tamaño de equipo según su fuente, y los
 *  propios. {id, name, tam, juego, ctp}: ctp es el contexto de los C.T.P. ('pvp', 'pve', 'abx' o null), el de
 *  MODOS en los del juego; los propios no tienen. */
function modosEquipo () {
  return MODOS.filter(m => m.equipo && m.equipo.tam).map(m => ({ id: m.id, name: nombreModo(m), tam: m.equipo.tam, juego: true, ctp: m.ctp }))
    .concat(U.modes.map(m => ({ id: m.id, name: m.name, tam: m.teamSize, juego: false, ctp: null })));
}
function tamModo (id) { const m = modosEquipo().find(x => x.id === id); return m ? m.tam : 3; }
/** Un equipo guardado, con su sinergia. En el armador se puede borrar; en la ficha, no. */
function equipoCard (tt, borrable) {
  const { vs, faltan } = integrantes(tt.members), lider = liderEquipo(tt, vs);
  const sc = synergy(vs, { lider }), modo = modosEquipo().find(m => m.id === tt.modeId);
  return `<div class="card" style="position:relative">
    ${borrable ? `<button class="btn sm danger" data-a="teamRemove" data-id="${tt.id}" style="position:absolute;top:10px;right:10px">✕</button>` : ''}
    <div style="font-weight:600;padding-right:34px;margin-bottom:8px">${h(tt.name)}</div>
    ${modo ? `<div class="row" style="margin-bottom:6px"><span class="tag dim">${h(modo.name)}</span></div>` : ''}
    <div class="eqcompacto" style="margin-bottom:8px">${retratosEquipo(vs, null, lider)}</div>
    <div class="muted">${h(conLider(vs, lider).map(fullLabel).join(' + '))}</div>
    ${faltanHtml(faltan)}
    ${tt.reason ? `<p class="muted" style="margin-top:6px">${h(tt.reason)}</p>` : ''}
    <div class="muted" style="margin-top:6px">${sc.score}${artPts(sc.art)} ${h(t('tm_synergy_pts'))}</div>
    ${!lider ? '' : borrable ? `<label class="row eqlider">${h(t('ms_lider'))}
      <select data-a="teamLider" data-id="${tt.id}">${vs.map(x => `<option value="${h(x.key)}" ${x === lider ? 'selected' : ''}>${h(fullLabel(x))}</option>`).join('')}</select></label>`
      : `<div class="muted">${h(t('eq_leader').replace('{x}', fullLabel(lider)))}</div>`}
    ${ctpsEquipo(conLider(vs, lider), modo ? modo.ctp : null)}
    ${borrable && lider ? `<div class="row" style="margin-top:8px">${botonArmar(conLider(vs, lider), tt.modeId, tt.name)}</div>` : ''}
  </div>`;
}
/** Un favorito: equipo de 3 marcado con ★ en las combinaciones de un personaje (el primero). */
function favoritoCard (f) {
  const { vs, faltan } = integrantes(f.members);
  const sc = synergy(vs);
  return `<div class="card eqsug">
    <div class="row" style="justify-content:space-between;align-items:flex-start">
      <div class="row" style="gap:10px;align-items:flex-start">${estrella(f.members)}${retratosEquipo(vs, f.members[0], sc.lider)}</div>
      <div class="eqpts"><b>${sc.score}</b>${artPts(sc.art)} ${h(t('tm_synergy_pts'))}</div>
    </div>
    <div class="muted">${h(conLider(vs, sc.lider).map(fullLabel).join(' + '))}${f.ctx ? ` <span class="tag dim">${h(t('tm_fav_ctx').replace('{c}', t('ctp_ctx_' + f.ctx)))}</span>` : ''}</div>
    ${faltanHtml(faltan)}
    <div><b>${h(sc.lider ? t('eq_leader').replace('{x}', fullLabel(sc.lider)) : t('tm_no_leader'))}</b></div>
    ${ctpsEquipo(conLider(vs, sc.lider), f.ctx)}
    ${vs.length ? `<div class="row">${botonArmar(conLider(vs, sc.lider), '', '')}</div>` : ''}
  </div>`;
}
function renderTeams () {
  return `
  <div class="page-head"><div><h1>${h(t('tm_title'))}</h1>
    <div class="sub">${h(t('tm_note'))}</div></div></div>
  ${ui.avisoLideres ? `<div class="avisoeq">⚠ ${h(t('tm_lideres').replace('{e}', ui.avisoLideres.join(' · ')))}</div>` : ''}
  ${U.descartados.length ? `<div class="section"><details class="usgrupo"><summary>${h(t('tm_desc').replace('{n}', U.descartados.length))}</summary>
    <p class="muted" style="margin:8px 0 10px">${h(t('tm_desc_note'))}</p>
    ${U.descartados.map(d => { const vs = d.map(c => variant(c, null)).filter(Boolean);
      return `<div class="card combo"><div class="combofila">${retratosEquipo(vs, '')}
        <div class="combotx">${h(vs.map(x => x.name).join(' + '))}</div>
        <button class="btn sm" data-a="restaurar" data-c="${d.join(',')}">${h(t('eq_restaurar'))}</button></div></div>`; }).join('')}
  </details></div>` : ''}
  ${U.favoritos.length ? `<div class="section"><h3>${h(t('tm_favs'))}</h3>
    <p class="muted" style="margin-bottom:10px">${h(t('tm_favs_note'))}</p>
    <div class="grid eqgrid">${U.favoritos.map(favoritoCard).join('')}</div></div>` : ''}
  <div class="section"><h3>${h(t('tm_mine'))}</h3>
  ${U.teams.length ? `<div class="grid eqgrid">${U.teams.map(tt => equipoCard(tt, true)).join('')}</div>`
  : `<div class="empty"><div class="big">◇</div><div>${h(t('tm_empty'))}</div></div>`}</div>`;
}

// ============================================================================
// MESA DE TRABAJO
// La pantalla va en tres paneles: en la ficha, la lista del roster a la izquierda (la misma de las flechas ‹ ›);
// en el centro, la sección; a la derecha, en todas las secciones, la mesa. La mesa es el único lugar donde se arma
// un equipo: sus integrantes en orden (el primero es el líder, como en el juego), el modo y, en Alliance Battle, el
// día y la dificultad, con la restricción marcada en cada integrante; los bonos de equipo activos; lo que le llega a
// cada uno (las casillas de cobertura de las combinaciones, sin puntajes); guardarlo en Mis equipos. Abajo, los que
// se van a comparar. Se guarda en la capa (U.mesa): sigue ahí al cambiar de sección y al volver a abrir la app.
// En una ventana angosta los paneles se ven de a uno, con pestañas abajo (ui.movil).
// ============================================================================
function mesaVs () { return integrantes(U.mesa.members).vs; }
/** La mesa es de tu cuenta (armar un equipo): se ve en Mi cuenta › Tus equipos y, en las demás pantallas, solo si está abierta
 *  (U.prefs.mesa: el botón «Mesa» de la barra; poner a alguien en la mesa la abre). Con la mesa cerrada, las pantallas del
 *  juego no muestran nada del armado. */
function mesaVisible () { return U.prefs.mesa || ui.view === 'teams'; }
/** La bandeja de lo que se va a comparar: en el roster y en la ficha, que es donde se elige, mientras se elige o hay
 *  elegidos; en la comparativa misma no (ya están arriba) y en las demás secciones tampoco (ahí no se elige: render). */
function bandejaVisible () { return (ui.view === 'roster' || ui.view === 'detail') && (ui.pickMode || ui.picks.length > 0); }
/** Restricción del día de Alliance Battle elegida en la mesa ({ d, m, r }), o null si el modo no es Alliance Battle. */
function restriccionMesa () {
  if (U.mesa.modeId !== 'alliance-battle') return null;
  const del = ABX.restricciones.filter(r => r.d === U.mesa.abxDia);
  return del.find(r => r.m === U.mesa.abxDif) || del[0];
}
/** ¿v cumple un valor de una restricción de un modo (Alliance Battle, Jefe mundial)? Cada valor es una clase, un bando, un
 *  género, una raza o una habilidad (dominio.RESTRICCION). */
function cumpleRestriccion (v, x) {
  if (SEED.CLASSES.includes(x)) return v.c === x;
  if (SEED.FACTIONS.includes(x)) return v.f === x;
  if (SEED.GENDERS.includes(x)) return v.gender === x;
  if (SEED.RACES.includes(x)) return v.race === x;
  if (SEED.SKILL_TAGS.includes(x)) return v.ab.includes(x);
  throw new Error('restricción de un modo que no es clase, bando, género, raza ni habilidad: ' + x);
}
/** Pone una variante en la mesa: al final, o en el lugar del mismo personaje si ya estaba con otro uniforme (el
 *  juego no deja dos veces al mismo). Con la mesa llena no suma: lo dice. */
function ponerEnMesa (key) {
  const v = variant(...key.split('::')), m = U.mesa, max = tamModo(m.modeId);
  U.prefs.mesa = true;
  ui.avisoMesa = null;
  if (m.members.includes(key)) { ui.avisoMesa = { txt: t('ms_ya').replace('{x}', fullLabel(v)) }; return; }
  const i = m.members.findIndex(k => k.split('::')[0] === v.cid);
  if (i > -1) { m.members[i] = key; ui.avisoMesa = { txt: t('ms_cambia').replace('{x}', v.name) }; return; }
  if (m.members.length >= max) { ui.avisoMesa = { txt: t('tm_lleno').replace(/\{n\}/g, max).replace('{x}', fullLabel(v)) }; return; }
  m.members.push(key);
}
function botonPoner (v) {
  const ya = U.mesa.members.includes(v.key);
  return `<button class="btn sm ${ya ? '' : 'primary'}" data-a="mesaPoner" data-key="${v.key}" ${ya ? 'disabled' : ''}>${h(t(ya ? 'ms_en_mesa' : 'ms_poner'))}</button>`;
}
/** La lista de la izquierda (en Equipos): el roster con sus filtros, su búsqueda y su orden (los mismos
 *  del roster: una sola regla, rosterData), para pasar de uno a otro y poner en la mesa. */
function panelListaHtml () {
  const lista = rosterData(), P = U.prefs, activos = filtrosActivos(), total = allVariants().length;
  return `<div class="panelcab"><span>${h(t('ms_lista_n').replace('{n}', lista.length).replace('{t}', total))}</span></div>
    <div class="plfiltros">
      <div class="search"><input id="q" placeholder="${h(t('search_ph'))}" value="${h(ui.search)}" data-a="search"></div>
      <div class="row">
        <button class="btn sm ${ui.plFiltros ? 'primary' : ''}" data-a="plFiltros" aria-expanded="${ui.plFiltros}">${h(t('filters'))}${activos ? ' · ' + activos : ''}</button>
        ${activos || ui.search ? `<button class="btn sm" data-a="clearFilters">${h(t('clear'))}</button>` : ''}
        <div class="seg">${[['todo', 'all'], ['base', 'bases'], ['uni', 'uniforms']].map(([k, c]) =>
          `<button class="${P.kind === k ? 'on' : ''}" data-a="kind" data-v="${k}">${h(t(c))}</button>`).join('')}</div>
      </div>
      ${ui.plFiltros ? `<div class="filterpanel plpanel">${filtrosHtml(true)}</div>` : ''}
    </div>
    <div class="plitems">${lista.length ? lista.map(x => `<div class="plit">
      <button class="plabrir" data-a="fichaVecina" data-cid="${x.cid}" data-uid="${x.uid || ''}">
        <span class="plfoto" style="--cc:${classColor(x.c)}">${shot(x.id)}</span>
        <span class="pltx"><b>${h(x.name)}</b><small>${h(x.uid ? x.sub : t('base_word'))}</small></span>
        <span class="tag dim">${h(x.t)}</span></button>
      ${U.mesa.members.includes(x.key) ? `<span class="plmas en" title="${h(t('ms_en_mesa'))}" aria-label="${h(t('ms_en_mesa'))}">✓</span>`
        : `<button class="plmas" data-a="mesaPoner" data-key="${x.key}" title="${h(t('ms_poner') + ': ' + fullLabel(x))}" aria-label="${h(t('ms_poner') + ': ' + fullLabel(x))}">+</button>`}
    </div>`).join('') : `<p class="muted plvacio">${h(t('no_match'))}</p>`}</div>`;
}
function mesaHtml () {
  const m = U.mesa, claves = m.members, vs = mesaVs(), max = tamModo(m.modeId), modos = modosEquipo();
  const lider = vs.find(x => x.key === claves[0]) || null;
  const rs = restriccionMesa();
  // Personajes que ya están en otro equipo de tu cuenta del mismo modo: dentro de un modo no se repiten (las dos
  // escuadras de Alliance Conquest). Se avisa; no se impide.
  // El equipo guardado igual al de la mesa no cuenta: es el mismo.
  const enModo = new Map(), este = m.members.slice().sort().join('|');
  if (m.modeId) U.teams.filter(tt => tt.modeId === m.modeId && tt.members.join('|') !== este)
    .forEach(tt => tt.members.forEach(k => { const cid = k.split('::')[0]; if (!enModo.has(cid)) enModo.set(cid, tt.name); }));
  const bonos = [];
  for (const a of vs) for (const b of BONOS_DE[a.cid] || []) if (b.m[0] === a.cid && estanTodos(b.m, vs)) bonos.push(b);
  const lugares = [];
  for (let i = 0; i < Math.max(max, claves.length); i++) {
    const k = claves[i], x = vs.find(y => y.key === k);
    lugares.push(k && !x ? `<div class="mslot${i >= max ? ' sobra' : ''}"><span class="msfoto"></span>
        <div class="mstx"><b>${h(nombreAusente(k))}</b><small>${h(t('tm_falta').replace('{x}', k))}</small></div>
        <div class="msacc"><button class="btn icon sm" data-a="mesaQuitar" data-key="${h(k)}" title="${h(t('ms_quitar'))}" aria-label="${h(t('ms_quitar') + ': ' + nombreAusente(k))}">×</button></div></div>` : x ? `<div class="mslot${i === 0 ? ' lider' : ''}${i >= max ? ' sobra' : ''}">
        <button class="msfoto" data-a="fichaVecina" data-cid="${x.cid}" data-uid="${x.uid || ''}" title="${h(fullLabel(x))}" style="--cc:${classColor(x.c)}">${shot(x.id)}</button>
        <div class="mstx"><span class="msrol">${i === 0 ? h(t('ms_lider')) : '&nbsp;'}</span><b>${h(x.name)}</b><small>${h(x.uid ? x.sub : t('base_word'))}</small></div>
        <div class="msacc">${i > 0 ? `<button class="btn icon sm" data-a="mesaLider" data-key="${h(k)}" title="${h(t('ms_hacer_lider'))}" aria-label="${h(t('ms_hacer_lider') + ': ' + fullLabel(x))}">↑</button>` : ''}
          <button class="btn icon sm" data-a="mesaQuitar" data-key="${h(k)}" title="${h(t('ms_quitar'))}" aria-label="${h(t('ms_quitar') + ': ' + fullLabel(x))}">×</button></div>
      </div>` : `<div class="mslot libre"><span class="msfoto"></span><div class="mstx"><b>${h(t('ms_libre'))}</b>${i === claves.length ? `<small>${h(t('ms_libre_nota'))}</small>` : ''}</div></div>`);
  }
  const dias = [...new Set(ABX.restricciones.map(r => r.d))].sort((a, b) => a - b);
  const avisos = [ui.avisoMesa && !ui.avisoMesa.ok ? ui.avisoMesa.txt : null,
    vs.length < claves.length ? t('ms_falta') : null,
    claves.length > max ? t('tm_sobran').replace('{n}', max).replace('{m}', claves.length).replace('{k}', claves.length - max) : null,
    ...vs.filter(x => enModo.has(x.cid)).map(x => t('tm_dup').replace('{x}', x.name).replace('{e}', enModo.get(x.cid)))].filter(Boolean);
  return `<div class="panelcab"><span>${h(t('ms_title'))} · ${h(t('ms_team'))}</span><span>${claves.length} / ${max}</span></div>
    <div class="msbloque">
      <select data-a="mesaModo" aria-label="${h(t('ms_modo'))}">
        <option value="">${h(t('tm_nomode'))}</option>
        ${[[true, 'tm_modes_game'], [false, 'tm_modes_own']].map(([juego, k]) => { const ms = modos.filter(x => x.juego === juego);
          return ms.length ? `<optgroup label="${h(t(k))}">${ms.map(x => `<option value="${x.id}" ${x.id === m.modeId ? 'selected' : ''}>${h(x.name)} (${x.tam})</option>`).join('')}</optgroup>` : ''; }).join('')}
      </select>
      ${rs ? `<div class="row msabx"><label>${h(t('ms_dia'))} <select data-a="mesaDia">${dias.map(d => `<option value="${d}" ${d === m.abxDia ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
        <label>${h(t('ms_dif'))} <select data-a="mesaDif">${ABX.restricciones.filter(r => r.d === m.abxDia).map(r => `<option ${r.m === rs.m ? 'selected' : ''}>${h(r.m)}</option>`).join('')}</select></label></div>` : ''}
    </div>
    <div class="msslots">${lugares.join('')}</div>
    ${ui.avisoMesa && ui.avisoMesa.ok ? `<div class="okmesa">✓ ${h(ui.avisoMesa.txt)}</div>` : ''}
    ${avisos.map(x => `<div class="avisoeq">⚠ ${h(x)}</div>`).join('')}
    ${rs ? `<div class="panelcab sub"><span>${h(t('ms_restr'))}</span></div><div class="msbloque">
      ${rs.r.length ? `<table class="msrestr"><thead><tr><th></th>${vs.map(x => `<th title="${h(fullLabel(x))}">${h(x.name.slice(0, 3))}</th>`).join('')}</tr></thead>
        <tbody>${rs.r.map(x => `<tr><td>${icon(x)}${h(dom(x))}</td>${vs.map(y => cumpleRestriccion(y, x) ? '<td class="si">✓</td>' : '<td class="no">✗</td>').join('')}</tr>`).join('')}</tbody></table>`
        : `<p class="muted">${h(t('md_no_restr'))}</p>`}
      <div class="fuentes muted">${h(t('ms_restr_src'))}</div></div>` : ''}
    ${vs.length >= 2 ? `<div class="panelcab sub"><span>${h(t('ms_recibe'))}</span></div><div class="msbloque">
      ${vs.map(x => `<div class="msrecibe"><b>${h(x.name)}</b>${coberturaHtml(cobertura(x, vs, lider))}</div>`).join('')}
      <p class="muted">${h(t('ms_recibe_nota'))}</p></div>
    <div class="panelcab sub"><span>${h(t('ms_bonos'))}</span></div><div class="msbloque">
      ${bonos.length ? bonos.map(b => `<div class="msbono"><b>${h(b.n || t('bn_noname'))}</b> <span class="muted">${h(b.m.map(c => CHAR_BY_ID[c].name).join(' + '))}</span>
        ${b.vs.map(v => `<div class="muted">${h(v.fx.map(f => efectoSoporteTxt(v, f)).join(' · '))}</div>`).join('')}</div>`).join('')
        : `<p class="muted">${h(t('ms_sin_bonos'))}</p>`}</div>` : ''}
    <div class="msbloque" data-rec="mesa-guardar">
      <input data-a="mesaNombre" value="${h(m.name)}" placeholder="${h(t('ms_nombre_ph'))}" aria-label="${h(t('ms_nombre_ph'))}">
      <div class="row"><button class="btn primary" data-a="mesaGuardar" ${claves.length < 2 || claves.length > max || vs.length < claves.length ? 'disabled' : ''}>${h(t('ms_guardar'))}</button>
        <button class="btn" data-a="mesaVaciar" ${claves.length || m.name ? '' : 'disabled'}>${h(t('ms_vaciar'))}</button></div>
    </div>`;
}
/** Lo que se va a comparar (hasta MAX_COMPARAR), con el botón que lleva a la comparativa. */
function bandejaHtml () {
  return `<div class="panelcab${mesaVisible() ? ' sub' : ''}"><span>${h(t('ms_cmp'))}</span><span>${ui.picks.length} / ${MAX_COMPARAR}</span></div>
    <div class="msbloque">
      ${ui.picks.length ? ui.picks.map(pk => { const x = variant(pk.cid, pk.uid);
        return `<div class="mscmp"><button class="plabrir" data-a="fichaVecina" data-cid="${x.cid}" data-uid="${x.uid || ''}"><span class="plfoto" style="--cc:${classColor(x.c)}">${shot(x.id)}</span>
          <span class="pltx"><b>${h(x.name)}</b><small>${h(x.uid ? x.sub : t('base_word'))}</small></span></button>
          <button class="btn icon sm" data-a="unpick" data-cid="${x.cid}" data-uid="${x.uid || ''}" aria-label="${h(t('ms_quitar') + ': ' + fullLabel(x))}">×</button></div>`; }).join('')
        : `<p class="muted">${h(t('ms_cmp_vacio'))}</p>`}
      ${ui.avisoPick ? `<div class="avisoeq">⚠ ${h(ui.avisoPick)}</div>` : ''}
      ${ui.picks.length >= 2 ? `<button class="btn primary" data-a="goCompare">${h(t('ms_cmp_ir').replace('{n}', ui.picks.length))}</button>` : ''}
    </div>`;
}
/** Pestañas de abajo en una ventana angosta: qué panel se ve. */
function movilTabsHtml (conLista, conMesa, derecha) {
  const tabs = (conLista ? [['lista', t('ms_lista_tab')]] : []).concat([['centro', t('ms_ver_tab')]])
    .concat(derecha ? [['mesa', conMesa ? t('ms_title') + ' · ' + U.mesa.members.length : t('ms_cmp') + ' · ' + ui.picks.length]] : []);
  if (tabs.length < 2) return '';
  return `<nav class="movtabs" aria-label="${h(t('ms_title'))}">${tabs.map(([k, n]) => `<button data-a="movil" data-v="${k}" aria-pressed="${ui.movil === k}">${h(n)}</button>`).join('')}</nav>`;
}

// ============================================================================
// MI CUENTA: el armado de tu cuenta, aparte de lo demás del juego (la sección «Mi cuenta» de la arquitectura de
// #24/#41). Todo lo tuyo en un lugar, aparte de las secciones del
// juego: tus equipos (con la mesa), tu progreso con cada personaje, los personajes que creaste o editaste, los atributos
// que marcaste y tu capa. Lo que es de un personaje se sigue cargando en su ficha (pestaña «Mi cuenta»); acá se lista.
// Tus tier lists quedan en Tier lists, junto a las públicas (decisión de la arquitectura: un solo lugar para cada cosa).
// ============================================================================
const CUENTA_TABS = ['resumen', 'roster', 'plan', 'equipos', 'progreso', 'propios', 'marcas', 'cromos', 'capa'];
/** Los cuatro lugares de Mi cuenta, con sus apartados: tus personajes, tus equipos, qué jugar hoy, y los mazos y la copia. */
const CUENTA_LUGARES = [['personajes', ['roster', 'progreso', 'propios', 'marcas']], ['equipos', ['equipos']], ['hoy', ['plan']], ['mazos', ['cromos', 'capa']]];
/** El apartado de Mi cuenta en el que se está: Equipos y el editor de personajes son vistas propias. */
function cuentaTabActual () { return ui.view === 'teams' ? 'equipos' : ui.view === 'editor' ? 'propios' : ui.cuentaTab; }
/** Cuánto hay en cada apartado, para la sub-barra y el resumen. */
function cuentaCuentas () {
  const conRuta = Object.keys(U.ruta), conTopes = Object.keys(U.topes);
  return { roster: conRuta.length, equipos: U.teams.length, progreso: new Set(conRuta.concat(conTopes)).size, ruta: conRuta.length, topes: conTopes.length,
           creados: U.charNew.length, editados: Object.keys(U.ediciones).length, propios: U.charNew.length + Object.keys(U.ediciones).length,
           marcas: Object.keys(U.marcas).length, listas: U.lists.length, cromos: U.cromos.mazos.reduce((n, m) => n + m.length, 0),
           // Cambios sobre las listas importadas: las ubicaciones de tus listas propias no lo son.
           cambios: Object.entries(U.assign).filter(([id]) => !U.lists.some(l => l.id === id)).reduce((n, [, o]) => n + Object.keys(o).length, 0) };
}
/** Una sub-barra de sección (Mi cuenta y Objetos): el rótulo de la sección y una pestaña por apartado, cada una con su
 *  acción (attrs: los data-a de su botón), su texto y cuántos tiene (n, si no es 0). juego: con el color de las secciones
 *  del juego (la de Mi cuenta lleva el suyo). */
function subBarraHtml (rotulo, tabs, actual, juego) {
  return `<div class="cucab${juego ? ' juego' : ''}">${rotulo ? `<span class="curot">${h(rotulo)}</span>` : ''}
    <div class="cutabs" role="tablist">${tabs.map(x => `<button class="cutab ${actual === x.k ? 'on' : ''}" role="tab" aria-selected="${actual === x.k}"
      ${x.attrs}>${h(x.txt)}${x.n ? ` <span class="cun">${x.n}</span>` : ''}</button>`).join('')}</div></div>`;
}
/** La acción que abre un apartado de Mi cuenta (Equipos es una vista propia). */
function irACuenta (k) { return k === 'equipos' ? 'data-a="goTeams"' : `data-a="cuentaTab" data-v="${k}"`; }
/** La sub-barra de Mi cuenta: los cuatro lugares y, si el que se ve tiene varios apartados, los suyos abajo. */
function cuentaCabHtml () {
  const n = cuentaCuentas(), tab = cuentaTabActual(), aqui = CUENTA_LUGARES.find(([, ks]) => ks.includes(tab));
  return subBarraHtml('', CUENTA_LUGARES.map(([k, ks]) => ({ k, txt: t('cu_l_' + k), attrs: irACuenta(ks[0]) })), aqui && aqui[0], false)
    + (aqui && aqui[1].length > 1 ? `<div class="cusub">${subBarraHtml('', aqui[1].map(k => ({ k, txt: t('cu_tab_' + k), n: n[k], attrs: irACuenta(k) })), tab, false)}</div>` : '');
}
function renderCuenta () {
  const cuerpo = { resumen: cuentaResumen, roster: cuentaRoster, plan: cuentaPlan, progreso: cuentaProgreso, propios: cuentaPropios, marcas: cuentaMarcas, cromos: cuentaCromos,
                   capa: cuentaCapa }[ui.cuentaTab];
  if (!cuerpo) throw new Error('apartado de Mi cuenta desconocido: ' + ui.cuentaTab);
  return cuerpo();
}
/** El resumen: los cuatro lugares, cada uno con sus apartados y cuánto hay en cada uno. */
function cuentaResumen () {
  const n = cuentaCuentas();
  const mios = CHARS.filter(ch => U.ruta[ch.id]).slice(0, 8), eq = U.teams[0];
  const linea = (attrs, titulo, valor, detalle) => `<button class="cutile" ${attrs}><span class="v">${valor}</span><span class="k">${h(titulo)}</span><span class="d">${h(detalle)}</span></button>`;
  const lugar = (k, cuerpo) => `<section class="puerta" data-lugar="${k}"><h2>${h(t('cu_l_' + k))}</h2><p>${h(t('cu_l_' + k + '_d'))}</p>${cuerpo}</section>`;
  return `<div class="page-head"><div><h1>${h(t('nav_cuenta'))}</h1><div class="sub">${h(t('cu_note'))}</div></div></div>
    <div class="cuhub">
      ${lugar('personajes', `${mios.length ? `<div class="chicos">${mios.map(ch => { const v = varUsada(ch).v;
          return `<button${clase(v)} data-a="abrirEn" data-cid="${v.cid}" data-uid="${v.uid || ''}" data-tab="cuenta" title="${h(fullLabel(v))}">${shot(v.id)}</button>`; }).join('')}</div>` : ''}
        ${linea(irACuenta('roster'), t('cu_ros_t'), n.roster, t('cu_ros_d').replace('{n}', CHARS.length))}
        ${linea(irACuenta('progreso'), t('cu_prog_t'), n.progreso, t('cu_prog_d').replace('{r}', n.ruta).replace('{c}', n.topes))}
        ${linea(irACuenta('propios'), t('cu_tab_propios'), n.propios, t('cu_prop_d').replace('{n}', n.creados).replace('{e}', n.editados))}
        ${linea(irACuenta('marcas'), t('cu_marcas_t'), n.marcas, t('cu_marcas_d'))}`)}
      ${lugar('equipos', `${eq ? `<div class="trio"><p class="muted">${h(eq.name)}</p><div class="triox">${eq.members.map(k => variant(...k.split('::'))).filter(Boolean).map(v => chicoPj(v, v.key === eq.lider ? t('ms_lider') : '')).join('')}</div></div>` : ''}
        ${linea(irACuenta('equipos'), t('cu_eq_t'), n.equipos, t('cu_eq_d').replace('{f}', U.favoritos.length).replace('{d}', U.descartados.length).replace('{m}', U.mesa.members.length))}
        ${linea('data-a="cuentaListas"', t('cu_listas_t'), n.listas, t('cu_listas_d').replace('{c}', n.cambios))}`)}
      ${lugar('hoy', `<div class="row"><button class="btn primary" data-a="irPlan" data-v="wb">${h(t('cu_plan_wb'))}</button><button class="btn primary" data-a="irPlan" data-v="ab">${h(t('cu_plan_ab'))}</button></div>`)}
      ${lugar('mazos', `${linea(irACuenta('cromos'), t('cu_cr_t'), n.cromos, t('cu_cr_d').replace('{a}', U.cromos.mazos[0].length).replace('{b}', U.cromos.mazos[1].length))}
        <button class="btn" ${irACuenta('capa')}>${h(t('cu_capa_d'))}</button>`)}
    </div>`;
}
/** Tu progreso con cada personaje: el paso de la hoja de ruta al que llegó y los topes que cargaste. Se edita en su ficha. */
function cuentaProgreso () {
  const P = GUIA.progresion, cids = [...new Set(Object.keys(U.ruta).concat(Object.keys(U.topes)))]
    .filter(c => CHAR_BY_ID[c]).sort((a, b) => CHAR_BY_ID[a].name.localeCompare(CHAR_BY_ID[b].name));
  const fila = (cid) => {
    const v = variant(cid, null), i = P.pasos.findIndex(x => x.id === U.ruta[cid]), topes = Object.keys(U.topes[cid] || {});
    return `<tr><td>${miniPj(v)}</td>
      <td>${i > -1 ? `<b>${h(t('cu_prog_paso').replace('{i}', i + 1).replace('{n}', P.pasos.length))}</b><div class="muted">${h(bi(P.pasos[i]))}</div>` : '<span class="muted">—</span>'}</td>
      <td>${topes.length ? topes.map(k => statHtml(k)).join(' · ') : '<span class="muted">—</span>'}</td>
      <td><button class="btn sm" data-a="abrirEn" data-cid="${cid}" data-tab="cuenta">${h(t('cu_ir'))}</button></td></tr>`;
  };
  return `<div class="page-head"><div><h1>${h(t('cu_tab_progreso'))}</h1><div class="sub">${h(t('cu_prog_note'))}</div></div></div>
    ${cids.length ? `<div class="stagewrap"><table class="cutabla"><thead><tr><th>${h(t('cu_prog_pj'))}</th><th>${h(t('cu_prog_ruta'))}</th><th>${h(t('cu_prog_topes'))}</th><th></th></tr></thead>
      <tbody>${cids.map(fila).join('')}</tbody></table></div>`
    : `<div class="empty"><div class="big">◇</div><div>${h(t('cu_prog_vacio'))}</div></div>`}`;
}
// TU ROSTER Y EL PLANIFICADOR: para Jefe mundial y Batalla de alianza, qué equipo armar con lo que tenés para la
// restricción de la fase o del día. Tu roster es la hoja de
// ruta de cada personaje (U.ruta, la misma de su ficha: una sola fuente): lo tenés si marcaste un paso, y el paso dice su
// categoría (NIVEL_PASO); el uniforme con que lo usás va en U.uniforme. El planificador es una consulta en pasos a la vista y
// sin puntajes que no se ven (#34): qué pide la fase o el día, quiénes de tu roster lo cumplen, en qué orden (uno que se ve y
// se cambia) y quiénes le dan algo al que pega. No elige el equipo ni dice cuál es el mejor.
/** La categoría que deja cada paso de la hoja de ruta (3: Tier-3 o potencial trascendido). iniciarDatos() comprueba que
 *  estén todos los pasos de la guía. */
const NIVEL_PASO = { desbloqueo: 1, t1: 1, t2: 2, n70: 2, t3: 3, n80: 3, t4: 4 };
/** Lo que se marca de un toque en Tu roster: los pasos que cambian la categoría, y el 6★ (lo piden Normal y Definitivo). Un
 *  paso intermedio (Nv. 70, Nv. 80) se marca en la ficha y cuenta como el toque de su categoría (TOQUE_DE). */
const PASOS_TOQUE = ['desbloqueo', 't1', 't2', 't3', 't4'];
const TOQUE_DE = { desbloqueo: 'desbloqueo', t1: 't1', t2: 't2', n70: 't2', t3: 't3', n80: 't3', t4: 't4' };
function indicePaso (id) {
  const i = GUIA.progresion.pasos.findIndex(p => p.id === id);
  if (i < 0) throw new Error('paso que la hoja de ruta no tiene: ' + id);
  return i;
}
/** Tu paso con un personaje: { id, i (su lugar en la hoja de ruta), nivel } o null si no lo marcaste (no lo tenés). Uno que la
 *  hoja de ruta ya no tiene queda con perdido (y nivel 0): Tu roster lo dice. */
function pasoDe (cid) {
  const id = U.ruta[cid]; if (!id) return null;
  const i = GUIA.progresion.pasos.findIndex(p => p.id === id);
  return i < 0 ? { id, i, nivel: 0, perdido: true } : { id, i, nivel: NIVEL_PASO[id] };
}
/** ¿Llega tu paso x al paso pedido? */
function llegaA (x, paso) { return !!x && !x.perdido && x.i >= indicePaso(paso); }
/** Cómo se nombra un paso del toque para v: T1, 6★, T2, T3 o TP (si trasciende), T4. */
function rotuloPaso (id, v) { return id === 't3' && v.trans ? 'TP' : t('ro_p_' + id); }
/** Tu paso, en corto: el rótulo de su toque y, si es intermedio, el paso. */
function pasoCorto (x, v) {
  if (x.perdido) return t('ro_perdido').replace('{p}', x.id);
  const p = GUIA.progresion.pasos[x.i];
  return rotuloPaso(TOQUE_DE[x.id], v) + (PASOS_TOQUE.includes(x.id) ? '' : ' · ' + bi(p).replace(/\.$/, ''));
}
/** La variante con que usás a un personaje: su uniforme anotado o la base. perdido: el uniforme anotado ya no está en los
 *  datos (se usa la base y se dice). */
function varUsada (ch) {
  const uid = U.uniforme[ch.id], u = uid ? findUniform(ch, uid) : null;
  return { v: variant(ch.id, u ? uid : null), perdido: !!uid && !u };
}

/** Mi cuenta › A quién tenés: a quién tenés y en qué categoría, un toque por personaje, con la búsqueda y los filtros del roster
 *  (rosterData: un personaje está si alguna de sus versiones pasa los filtros), por nombre. */
function cuentaRoster () {
  const vistos = new Set();
  for (const v of rosterData()) vistos.add(v.cid);
  const ten = ui.rosTen;
  const lista = [...vistos].map(c => CHAR_BY_ID[c]).filter(ch => ten === 'todos' || (ten === 'si') === !!U.ruta[ch.id])
    .sort((a, b) => a.name.localeCompare(b.name));
  const tenes = CHARS.filter(ch => U.ruta[ch.id]).length, activos = filtrosActivos();
  const fila = (ch) => {
    const base = variant(ch.id, null), x = pasoDe(ch.id), ps = pasosRuta(base);
    const toques = PASOS_TOQUE.filter(id => ps.some(p => p.id === id)), actual = x && !x.perdido ? TOQUE_DE[x.id] : null;
    const uid = U.uniforme[ch.id], usada = varUsada(ch);
    const boton = (id, txt, titulo) => `<button class="${(id === '' ? !x : id === actual) ? 'on' : ''}" data-a="rosPaso" data-cid="${ch.id}" data-v="${id}"
      title="${h(titulo)}" aria-pressed="${id === '' ? !x : id === actual}">${h(txt)}</button>`;
    return `<div class="rosfila${x ? ' tengo' : ''}">
      <div class="rospj">${miniPj(base)}<span class="tag dim" title="${h(t('ro_max_t'))}">${h(base.t)}${base.trans ? ' · TP' : ''}</span></div>
      <div class="seg rospasos" role="group" aria-label="${h(t('ro_cat_de').replace('{x}', ch.name))}">${boton('', t('ro_no'), t('ro_no_t'))}${
        toques.map(id => boton(id, rotuloPaso(id, base), bi(GUIA.progresion.pasos[indicePaso(id)]))).join('')}</div>
      <div class="rosuni">${x && ch.uniforms.length ? `<select data-a="rosUni" data-cid="${ch.id}" aria-label="${h(t('ro_uni_de').replace('{x}', ch.name))}">
          <option value="">${h(t('ro_uni_base'))}</option>${ch.uniforms.map(u => `<option value="${h(u.id)}" ${u.id === uid ? 'selected' : ''}>${h(u.name)}</option>`).join('')}
          ${usada.perdido ? `<option value="${h(uid)}" selected>${h(t('ro_uni_perdido').replace('{u}', uid))}</option>` : ''}</select>` : ''}
        ${x && !PASOS_TOQUE.includes(x.id) ? `<small class="muted">${h(pasoCorto(x, base))}</small>` : ''}
        ${usada.perdido ? `<div class="aviso">${h(t('ro_uni_perdido_x'))}</div>` : ''}</div>
    </div>`;
  };
  return `<div class="page-head"><div><h1>${h(t('cu_tab_roster'))}</h1><div class="sub">${h(t('ro_note'))}</div></div>
      <button class="btn" data-a="cuentaTab" data-v="plan">${h(t('cu_tab_plan'))} →</button></div>
    <div class="rosbarra" data-rec="ros-barra">
      <div class="search"><input id="q" placeholder="${h(t('search_ph'))}" value="${h(ui.search)}" data-a="search" aria-label="${h(t('search_ph'))}"></div>
      <button class="btn sm ${ui.plFiltros ? 'primary' : ''}" data-a="plFiltros" aria-expanded="${ui.plFiltros}">${h(t('filters'))}${activos ? ' · ' + activos : ''}</button>
      ${activos || ui.search ? `<button class="btn sm" data-a="clearFilters">${h(t('clear'))}</button>` : ''}
      <div class="seg">${['todos', 'si', 'no'].map(k => `<button class="${ten === k ? 'on' : ''}" data-a="rosTen" data-v="${k}">${h(t('ro_ten_' + k))}</button>`).join('')}</div>
      <span class="muted">${h(t('ro_cuenta').replace('{n}', tenes).replace('{t}', CHARS.length).replace('{l}', lista.length))}</span>
    </div>
    ${ui.plFiltros ? `<div class="filterpanel plpanel">${filtrosHtml(true)}</div>` : ''}
    ${lista.length ? `<div class="roslista">${lista.map(fila).join('')}</div>` : `<div class="empty"><div>${h(t('no_match'))}</div></div>`}
    <div class="fuentes">${fuentesHtml(GUIA.progresion.fuente)}</div>`;
}

/** El caso del planificador: qué se eligió y qué pide. Jefe mundial: dificultad (d), sus jefes, el jefe (j), el rango de
 *  fases (rango: [desde, hasta, restricción] o null si la dificultad no tiene) y lo que pide a los principales y a los
 *  aliados (pasos de la hoja de ruta). Batalla de alianza: el día y el modo (r, de MFF_ABX) y su restricción; no pide
 *  categoría (la guía del juego no dice ninguna). lista: la tier list de thanosvibs del modo. */
function casoPlan () {
  const P = ui.plan;
  if (P.modo === 'wb') {
    const d = JEFE_MUNDIAL.dificultades.find(x => x.id === P.dif);
    if (!d) throw new Error('dificultad de Jefe mundial desconocida: ' + P.dif);
    const jefes = JEFE_MUNDIAL.jefes.filter(j => j.dif === d.jefes), j = jefes.find(x => x.id === P.jefe) || jefes[0];
    const rango = j.r.length ? j.r[Math.min(P.fase, j.r.length - 1)] : null;
    return { modo: 'wb', modeId: 'world-boss', d, jefes, j, rango, restr: rango ? rango[2] : [], principal: d.principal.paso,
             aliados: d.aliados.paso, lista: 'tv-wbl' };
  }
  const dias = [...new Set(ABX.restricciones.map(r => r.d))].sort((a, b) => a - b);
  const del = ABX.restricciones.filter(r => r.d === P.abDia), r = del.find(x => x.m === P.abModo) || del[0];
  if (!r) throw new Error('día de Batalla de alianza sin restricciones: ' + P.abDia);
  return { modo: 'ab', modeId: 'alliance-battle', dias, del, r, restr: r.r, principal: 'desbloqueo', aliados: null, lista: 'tv-alianza' };
}
function cumpleTodo (v, restr) { return restr.every(x => cumpleRestriccion(v, x)); }
/** De tu roster, con el uniforme con que usás a cada uno: los que ya usaste en esta sesión (usados, cumplan o no lo de
 *  ahora), los que cumplen la restricción y llegan a lo que pide para jugar (si), los que llegan solo como aliados (aliados),
 *  los que la cumplen y no llegan (falta) y los que la cumplirían con otro uniforme (otroUni); y cuántos del juego la cumplen con alguna versión y no
 *  están en tu roster (noTenes). Cada fila: { v, x (tu paso), perdido (el uniforme anotado ya no está) }. */
function evaluarPlan (c) {
  const out = { si: [], aliados: [], falta: [], otroUni: [], usados: [], noTenes: 0 };
  for (const ch of CHARS) {
    const x = pasoDe(ch.id);
    if (!x) { if (variantesDe(ch).some(y => cumpleTodo(y, c.restr))) out.noTenes++; continue; }
    const { v, perdido } = varUsada(ch), fila = { v, x, perdido };
    if (ui.plan.usados[c.modo].includes(ch.id)) { out.usados.push(fila); continue; }
    if (!cumpleTodo(v, c.restr)) {
      const otros = variantesDe(ch).filter(y => y.key !== v.key && cumpleTodo(y, c.restr));
      if (otros.length) out.otroUni.push(Object.assign(fila, { otros }));
      continue;
    }
    if (llegaA(x, c.principal)) out.si.push(fila);
    else if (c.aliados && llegaA(x, c.aliados)) out.aliados.push(fila);
    else out.falta.push(fila);
  }
  return out;
}
/** El lugar de v en la lista del modo, para ordenar por rol: el que pega (de la mejor fila a la peor), líder, apoyo, striker,
 *  la fila que lo deja fuera («Not for wbl») y, al final, los que no están en la lista. */
function ordenRol (fs) {
  const k = (f) => f.rol === 'dps' ? 3 - f.nivel : f.rol === 'lider' ? 3 : f.rol === 'soporte' ? 6 - f.nivel : f.rol === 'striker' ? 6 : 7;
  return fs.length ? Math.min(...fs.map(k)) : 8;
}
const ORDENES_PLAN = ['rol', 'fila', 'nombre'];
function ordenarPlan (filas, l) {
  const key = { rol: (f) => ordenRol(filasConRol(l, f.v, 'pve')), fila: (f) => puesto(l, f.v.key), nombre: () => 0 }[ui.plan.orden];
  if (!key) throw new Error('orden del planificador desconocido: ' + ui.plan.orden);
  return filas.slice().sort((a, b) => key(a) - key(b) || fullLabel(a.v).localeCompare(fullLabel(b.v)));
}
/** Una versión de juego («12.1.5») en partes, para comparar con cmpVersion. */
function leerVersion (s, donde) {
  const m = /^(\d+(?:\.\d+)*)([a-z]?)$/.exec(s || '');
  if (!m) throw new Error(`versión de juego que la app no sabe leer en ${donde}: ${s}`);
  return { n: m[1].split('.').map(Number), l: m[2] };
}
/** Qué dice la lista del modo de v: su fila y su rol, o que no está (y si salió después de la lista); si no está con este
 *  uniforme pero sí con otro, cuál. */
function enListaHtml (l, v) {
  const fs = filasConRol(l, v, 'pve'), rows = rowsOf(l);
  if (fs.length) return fs.map(f => { const r = rows.find(x => x.id === f.fid);
    return `<span class="tag ghost plrol" title="${h(listName(l))}">${h(r.label)} · ${h(t('pl_rol_' + f.rol))}</span>`; }).join(' ');
  const llego = lanzamientoDe(v), nuevo = llego && l.published && llego > l.published;
  const otros = variantesDe(v.ch).filter(y => y.key !== v.key && filasDe(l.id, y.key).length);
  return `<span class="muted">${h(t(nuevo ? 'pl_no_lista_nuevo' : 'pl_no_lista').replace('{f}', llego || ''))}</span>${otros.length
    ? ` <span class="muted">${h(t('pl_otro_en_lista').replace('{u}', otros.map(y => y.sub + ' (' + filasConRol(l, y, 'pve').map(f => rows.find(r => r.id === f.fid).label).join(', ') + ')').join('; ')))}</span>` : ''}`;
}
/** Lo que le da y le aplica al que pega (p) cada uno de los que pueden jugar (si): sus liderazgos (si lo llevás de líder) y
 *  sus soportes, de Leads & Supports y los derivados (MFF_SOPORTES), los que le llegan (aplicaA) y le sirven (leSirve). */
function lesDanAlQuePega (p, si) {
  const out = [];
  for (const f of si) {
    if (f.v.cid === p.cid) continue;
    const so = SOPORTES[f.v.p] || {}, lid = [], sop = [];
    for (const [k, clave] of TIPOS_SOPORTE) {
      const x = so[k];
      if (x && aplicaA(x, p) && leSirve(x, p)) (LIDERAZGOS.includes(k) ? lid : sop).push({ k, clave, x });
    }
    if (lid.length || sop.length) out.push({ f, lid, sop });
  }
  return out.sort((a, b) => fullLabel(a.f.v).localeCompare(fullLabel(b.f.v)));
}

/** Mi cuenta › Qué jugar hoy. */
function cuentaPlan () {
  const P = ui.plan, c = casoPlan(), l = listById(c.lista);
  if (!l) throw new Error('falta la tier list ' + c.lista);
  const hayRoster = Object.keys(U.ruta).length > 0, ev = evaluarPlan(c);
  const restr = (r) => r.length ? r.map(x => `<span class="tag dim">${icon(x)}${h(dom(x))}</span>`).join(' ') : `<span class="muted">${h(t('md_no_restr'))}</span>`;
  const sel = (accion, ops, actual, rotulo) => `<label class="plsel"><span class="muted">${h(rotulo)}</span><select data-a="${accion}">${
    ops.map(([v, txt]) => `<option value="${h(v)}" ${String(v) === String(actual) ? 'selected' : ''}>${h(txt)}</option>`).join('')}</select></label>`;
  const nomJefe = (j) => LANG === 'es' ? j.es : j.en;
  // Paso 1: qué pide.
  const eleccion = c.modo === 'wb'
    ? sel('planDif', JEFE_MUNDIAL.dificultades.map(d => [d.id, bi(d)]), P.dif, t('pl_dif'))
      + sel('planJefe', c.jefes.map(j => [j.id, nomJefe(j)]), c.j.id, t('pl_jefe'))
      + (c.j.r.length ? sel('planFase', c.j.r.map(([a, b], i) => [i, t('pl_fases').replace('{a}', a).replace('{b}', b)]), Math.min(P.fase, c.j.r.length - 1), t('pl_fase')) : '')
    : sel('planDia', c.dias.map(d => [d, t('pl_dia_op').replace('{d}', d).replace('{r}', ABX.restricciones.filter(r => r.d === d)
        .map(r => r.m + ': ' + (r.r.map(dom).join(' ') || t('md_no_restr'))).join(' · '))]), P.abDia, t('pl_dia'))
      + sel('planModo', c.del.map(r => [r.m, r.m]), c.r.m, t('pl_modo'));
  const pide = c.modo === 'wb' ? `
      <dl class="plpide"><dt>${h(t('pl_restr'))}</dt><dd>${restr(c.restr)}${c.rango ? '' : ` <span class="muted">${h(t('pl_sin_fases'))}</span>`}</dd>
        <dt>${h(t('pl_principales'))}</dt><dd>${h(bi(c.d.principal))}</dd>
        <dt>${h(t('pl_aliados'))}</dt><dd>${h(bi(c.d.aliados))}${c.d.repiten_aliados ? '' : ` <span class="muted">${h(t('pl_no_repiten'))}</span>`}</dd></dl>
      ${c.d.nota ? `<p class="muted">${h(bi(c.d.nota))}</p>` : ''}
      ${['normal', 'definitivo'].includes(c.d.id) ? `<p class="muted">${h(t('pl_def_nota'))}</p>` : ''}
      <p class="muted">${h(bi(JEFE_MUNDIAL.repetir))}</p>
      ${c.j.consejos.length ? `<details class="usgrupo"><summary>${h(t('pl_consejos').replace('{j}', nomJefe(c.j)))}</summary>
        <ul class="sopfx">${c.j.consejos.map(x => `<li>${h(bi(x))}</li>`).join('')}</ul></details>` : ''}
      <div class="fuentes">${fuentesHtml(JEFE_MUNDIAL.f)}</div>`
    : `<dl class="plpide"><dt>${h(t('pl_restr'))}</dt><dd>${restr(c.restr)}</dd>
        <dt>${h(t('pl_categoria'))}</dt><dd>${h(t('pl_ab_sin_cat'))}</dd></dl>
      <p class="muted">${h(t('pl_ab_dia'))}</p><p class="muted">${h(t('pl_ab_repite'))}</p>
      <div class="fuentes">${fuentesHtml(['tv-abxl', 'juego-guia', 'juego-guia-ko'])}</div>`;
  // Paso 2 y 3: de tu roster, en el orden elegido.
  const usar = (f) => `<button class="btn sm" data-a="planUsado" data-cid="${f.v.cid}">${h(t('pl_usado'))}</button>`;
  const pegaBtn = (f) => { const on = P.pega === f.v.key;
    return `<button class="btn sm ${on ? 'primary' : ''}" data-a="planPega" data-key="${f.v.key}" aria-pressed="${on}">${h(t(on ? 'pl_pega_si' : 'pl_pega'))}</button>`; };
  // Una fila de un personaje de tu roster; acc: sus botones (el que pega, solo los que pueden jugar; ya lo usé, los que
  // pueden entrar).
  const filaPj = (f, extra, acc) => `<div class="plfila${P.pega === f.v.key ? ' on' : ''}">
      <div class="plpj">${miniPj(f.v)}<span class="tag dim" title="${h(t('pl_tu_cat'))}">${h(pasoCorto(f.x, f.v))}</span></div>
      <div class="plinfo">${enListaHtml(l, f.v)}${f.perdido ? ` <span class="aviso">${h(t('ro_uni_perdido_x'))}</span>` : ''}${extra ? `<div>${extra}</div>` : ''}</div>
      <div class="placc">${acc || ''}</div></div>`;
  const pideTxt = (paso, v) => rotuloPaso(TOQUE_DE[paso], v);
  const falta = (f) => {
    const ps = pasosRuta(f.v), max = (paso) => ps.some(p => p.id === paso);
    const partes = [[c.aliados, 'pl_falta_aliado'], [c.principal, 'pl_falta_principal']].filter(([paso]) => paso && !llegaA(f.x, paso))
      .map(([paso, k]) => max(paso) ? t(k).replace('{p}', pideTxt(paso, f.v)) : t('pl_no_llega').replace('{p}', pideTxt(paso, f.v)).replace('{m}', f.v.t));
    return `<span class="muted plfalta">${h(partes.join(' · '))}</span>`;
  };
  const otroUni = (f) => `<span class="muted">${h(t('pl_con_otro').replace('{u}', f.otros.map(y => y.uid ? y.sub : t('ro_uni_base')).join(', ')))}</span>`;
  const grupo = (titulo, filas, nota, filaHtml) => filas.length ? `<div class="plgrupo"><h4>${h(titulo)} <span class="cun">${filas.length}</span></h4>
      ${nota ? `<p class="muted">${h(nota)}</p>` : ''}${filas.map(filaHtml).join('')}</div>` : '';
  const si = ordenarPlan(ev.si, l), aliados = ordenarPlan(ev.aliados, l);
  const viejaLista = cmpVersion(leerVersion(l.gameVersion, 'la lista ' + l.id), leerVersion(window.MFF_VERSION.juego, 'los datos')) < 0;
  const p = P.pega && variant(...P.pega.split('::'));
  const pegaVigente = p && si.some(f => f.v.key === p.key);
  const dan = pegaVigente ? lesDanAlQuePega(p, si) : [];
  const ordenes = ORDENES_PLAN.map(k => `<button class="${P.orden === k ? 'on' : ''}" data-a="planOrden" data-v="${k}">${h(t('pl_orden_' + k))}</button>`).join('');
  return `<div class="page-head"><div><h1>${h(t('cu_tab_plan'))}</h1><div class="sub">${h(t('pl_note'))}</div></div>
      <button class="btn" data-a="cuentaTab" data-v="roster">${h(t('cu_tab_roster'))} →</button></div>
    <p class="plaviso" data-rec="plan-aviso">${h(t('pl_consulta'))}</p>
    <div class="seg plmodo">${[['wb', 'pl_wb'], ['ab', 'pl_ab']].map(([k, c2]) => `<button class="${P.modo === k ? 'on' : ''}" data-a="planModoJuego" data-v="${k}">${h(t(c2))}</button>`).join('')}</div>
    <div class="plpasos">
    <section class="plpaso"><h3><span class="pln">1</span>${h(t('pl_p1'))}</h3>
      <div class="row plsels">${eleccion}</div>${pide}</section>
    <section class="plpaso"><h3><span class="pln">2</span>${h(t('pl_p2'))}</h3>
      ${hayRoster ? `<p class="plcuenta">${h(t(c.modo === 'wb' ? 'pl_cuenta_wb' : 'pl_cuenta_ab').replace('{s}', ev.si.length).replace('{a}', ev.aliados.length)
          .replace('{f}', ev.falta.length).replace('{o}', ev.otroUni.length).replace('{u}', ev.usados.length))}</p>`
        : `<div class="empty plvacio"><div>${h(t('pl_sin_roster'))}</div><button class="btn primary" data-a="cuentaTab" data-v="roster">${h(t('pl_ir_roster'))}</button></div>`}
      <p class="muted">${h(t('pl_no_tenes').replace('{n}', ev.noTenes))}</p>
      ${grupo(t('pl_g_falta'), ev.falta, t('pl_g_falta_x'), f => filaPj(f, falta(f)))}
      ${grupo(t('pl_g_otro'), ev.otroUni, t('pl_g_otro_x'), f => filaPj(f, otroUni(f)))}
      ${ev.usados.length ? `<div class="plgrupo"><h4>${h(t('pl_g_usados'))} <span class="cun">${ev.usados.length}</span></h4><p class="muted">${h(t(c.modo === 'wb' ? 'pl_usados_wb' : 'pl_usados_ab'))}</p>
        <div class="row">${ev.usados.map(f => `<span class="plusado">${miniPj(f.v)}<button class="btn sm" data-a="planDevolver" data-cid="${f.v.cid}">${h(t('pl_devolver'))}</button></span>`).join('')}</div></div>` : ''}
    </section>
    <section class="plpaso"><h3><span class="pln">3</span>${h(t('pl_p3'))}</h3>
      <div class="row pllista"><span class="muted">${h(t('pl_orden'))}</span><div class="seg">${ordenes}</div></div>
      <p class="muted">${h(t('pl_orden_x_' + P.orden))}</p>
      <p class="pllistacab"><b>${h(listName(l))}</b> <span class="muted">${h(l.author || '')} · ${h(t('tl_game'))} ${h(l.gameVersion)} · ${h(t('tl_published'))} ${h(l.published)}</span>
        <button class="btn sm" data-a="verLista" data-id="${l.id}">${h(t('md_see_list'))}</button></p>
      ${viejaLista ? `<p class="aviso">${h(t('pl_lista_vieja').replace('{v}', l.gameVersion).replace('{j}', window.MFF_VERSION.juego))}</p>` : ''}
      ${c.modo === 'wb' && !['leyenda', 'leyenda+'].includes(c.d.id) ? `<p class="muted">${h(t('pl_lista_otra_dif'))}</p>` : ''}
      ${si.length || aliados.length ? grupo(t(c.modo === 'wb' ? 'pl_g_si_wb' : 'pl_g_si_ab'), si, '', f => filaPj(f, '', pegaBtn(f) + usar(f)))
        + grupo(t('pl_g_aliados'), aliados, t('pl_g_aliados_x'), f => filaPj(f, '', usar(f)))
        : `<p class="muted">${h(t(hayRoster ? 'pl_nadie' : 'pl_sin_roster_corto'))}</p>`}
      <div class="fuentes">${fuentesHtml(['tv-listas'])}</div>
    </section>
    <section class="plpaso"><h3><span class="pln">4</span>${h(t('pl_p4'))}</h3>
      ${!pegaVigente ? `<p class="muted">${h(t('pl_elegi_pega'))}</p>` : `<p>${h(t('pl_le_dan').replace('{x}', fullLabel(p)))}</p>
        <p class="muted">${h(t('pl_le_dan_x'))}</p>
        ${dan.length ? dan.map(({ f, lid, sop }) => { const on = P.con.includes(f.v.key);
          return `<div class="plda${on ? ' on' : ''}"><div class="plpj">${miniPj(f.v)}<span class="tag dim">${h(pasoCorto(f.x, f.v))}</span>
              <button class="btn sm ${on ? 'primary' : ''}" data-a="planCon" data-key="${f.v.key}" aria-pressed="${on}" ${!on && P.con.length >= 2 ? 'disabled' : ''}>${h(t(on ? 'pl_con_si' : 'pl_con'))}</button></div>
            ${lid.length ? `<div class="plda-g"><span class="muted">${h(t('pl_si_lider'))}</span>${lid.map(y => soporteHtml(y.k, y.clave, y.x)).join('')}</div>` : ''}
            ${sop.length ? `<div class="plda-g"><span class="muted">${h(t('pl_de_apoyo'))}</span>${sop.map(y => soporteHtml(y.k, y.clave, y.x)).join('')}</div>` : ''}
            <div class="fuentes">${fuentesHtml(fuentesSop(lid.concat(sop).map(y => y.x)))}</div></div>`; }).join('')
          : `<p class="muted">${h(t('pl_nadie_da'))}</p>`}
        <div class="row plmesa"><button class="btn primary" data-a="planMesa">${h(t('pl_mesa').replace('{n}', 1 + P.con.length))}</button>
          <span class="muted">${h(t('pl_mesa_x'))}</span></div>`}
    </section>
    </div>`;
}
/** Cambia el caso del planificador: suelta al que pega y a los que se suman (pueden no cumplir lo nuevo). */
function planCambia (cambios) { Object.assign(ui.plan, cambios, { pega: null, con: [] }); }
/** «Poner en la mesa»: el que pega y los que sumaste, con el modo (y el día, en Batalla de alianza), en lugar de lo que había
 *  en la mesa (se dice). Primero va uno de los sumados que le da su liderazgo al que pega, si hay (la mesa lo toma de líder;
 *  se cambia con ↑); si no, el que pega. */
function planEnMesa () {
  const P = ui.plan, c = casoPlan(), m = U.mesa, p = variant(...P.pega.split('::'));
  const dan = lesDanAlQuePega(p, evaluarPlan(c).si);
  const lider = P.con.find(k => dan.some(x => x.f.v.key === k && x.lid.length));
  const orden = lider ? [lider, p.key, ...P.con.filter(k => k !== lider)] : [p.key, ...P.con];
  const antes = m.members.length;
  m.members = []; m.name = ''; m.modeId = c.modeId;
  if (c.modo === 'ab') { m.abxDia = c.r.d; m.abxDif = c.r.m; }
  for (const k of orden) ponerEnMesa(k);
  ui.avisoMesa = { txt: t(antes ? 'pl_mesa_reemplaza' : 'pl_mesa_puesto').replace('{n}', antes), ok: true };
}
/** Qué cambia una edición tuya: los campos y los uniformes. */
const NOMBRE_CAMPO_ED = { name:'ed_name', c:'f_class', f:'f_side', t:'f_tier', ins:'f_instinct', race:'f_race', gender:'d_gender',
                          r:'c_roles', abilities:'cmp_abilities', striker:'ed_striker' };
function edicionTxt (e) {
  const u = e.uniformes, n = Object.keys(u.editados).length + u.nuevos.length + u.quitados.length;
  return Object.keys(e.campos).map(k => t(NOMBRE_CAMPO_ED[k])).concat(n ? `${t('ed_step_unis')} (${n})` : []).join(' · ');
}
/** Los personajes que creaste a mano y los del juego que editaste, con el botón para crear otro. */
function cuentaPropios () {
  const filas = U.charNew.map(c => [c, 'creado']).concat(Object.keys(U.ediciones).filter(id => CHAR_BY_ID[id]).map(id => [CHAR_BY_ID[id], 'editado']))
    .sort((a, b) => a[0].name.localeCompare(b[0].name));
  return `<div class="page-head"><div><h1>${h(t('cu_tab_propios'))}</h1><div class="sub">${h(t('cu_prop_note'))}</div></div>
      <button class="btn primary" data-a="goEditor">${h(t('nav_new_char'))}</button></div>
    ${ui.avisoEdiciones ? `<div class="avisoeq">⚠ ${h(t('cu_prop_conv').replace('{x}', ui.avisoEdiciones.join(' · ')))}</div>` : ''}
    ${filas.length ? `<div class="stagewrap"><table class="cutabla"><tbody>${filas.map(([c, tipo]) => `<tr>
        <td>${miniPj(variant(c.id, null))}</td><td><span class="tag dim">${h(t('cu_prop_' + tipo))}</span>${tipo === 'editado' ? ` <span class="muted">${h(edicionTxt(U.ediciones[c.id]))}</span>` : ''}</td>
        <td><button class="btn sm" data-a="edit" data-cid="${c.id}">${h(t('edit'))}</button></td></tr>`).join('')}</tbody></table></div>`
    : `<div class="empty"><div class="big">◇</div><div>${h(t('cu_prop_vacio'))}</div></div>`}`;
}
/** Los atributos que marcaste a mano en las skills, por personaje. Se marcan en la pestaña Skills de la ficha. */
function cuentaMarcas () {
  const por = new Map();
  for (const [clave, m] of Object.entries(U.marcas)) {
    const [p, sl] = clave.split('::'), v = varDeRetrato(p);
    if (!v) continue;                       // el retrato ya no está en los datos: la marca queda guardada, sin dónde mostrarse
    if (!por.has(v.key)) por.set(v.key, { v, skills: [] });
    por.get(v.key).skills.push({ sl, ks: Object.keys(m) });
  }
  const grupos = [...por.values()].sort((a, b) => fullLabel(a.v).localeCompare(fullLabel(b.v)));
  return `<div class="page-head"><div><h1>${h(t('cu_tab_marcas'))}</h1><div class="sub">${h(t('cu_marcas_note'))}</div></div></div>
    ${grupos.length ? `<div class="stagewrap"><table class="cutabla"><tbody>${grupos.map(g => `<tr>
        <td>${miniPj(g.v)}</td>
        <td>${g.skills.map(x => `<div class="row" style="gap:6px"><span class="slotbadge ${slotClase(x.sl)}">${h(slotEs(x.sl))}</span>${
          x.ks.map(k => `<span class="tag atributo">${h(atrNombre(k))}</span>`).join('')}</div>`).join('')}</td>
        <td><button class="btn sm" data-a="abrirEn" data-cid="${g.v.cid}" data-uid="${g.v.uid || ''}" data-tab="skills">${h(t('cu_ir'))}</button></td></tr>`).join('')}</tbody></table></div>`
    : `<div class="empty"><div class="big">◇</div><div>${h(t('cu_marcas_vacio'))}</div></div>`}`;
}
/** Tus dos mazos de cromos: en cada lugar, el cromo y la opción que le salió en cada grado (o sin anotar), y qué cubre el
 *  mazo. Un cromo o una opción anotada que ya no están en los datos quedan a la vista con su aviso. */
function cuentaCromos () {
  return `<div class="page-head"><div><h1>${h(t('cu_tab_cromos'))}</h1><div class="sub">${h(t('cu_cr_note'))}</div></div>
      <button class="btn" data-a="goCromos">${h(t('cr_title'))}</button></div>
    ${U.cromos.mazos.map(mazoHtml).join('')}`;
}
function mazoHtml (m, i) {
  const libres = Array.from({ length: LUGARES_MAZO - m.length }, (_, k) => m.length + k);
  const poner = CROMOS.cromos.filter(c => !m.some(x => x.id === c.id)).sort((a, b) => nomCromo(a).localeCompare(nomCromo(b)));
  const fila = (x, l) => {
    const c = CROMO_POR_ID[x.id];
    const sacar = `<button class="btn sm" data-a="crQuitar" data-m="${i}" data-l="${l}">${h(t('cu_cr_sacar'))}</button>`;
    if (!c) return `<tr><td class="num">${l + 1}</td><td colspan="2"><span class="aviso">${h(t('cu_cr_no_esta').replace('{id}', x.id))}</span></td><td>${sacar}</td></tr>`;
    const perdidas = Object.entries(x.op).filter(([g, k]) => !(c.grados[g] || []).some(o => claveOpcion(o) === k));
    return `<tr><td class="num">${l + 1}</td>
      <td><a class="crmini" href="#cromo-${h(c.id)}" data-a="crVer" data-id="${h(c.id)}"><span class="crimg">${cromoImg(c)}</span><b>${h(nomCromo(c))}</b></a>
        <div class="row">${tipoCromo(c)}${marcaCromo(c)}</div></td>
      <td class="crtdops"><div class="crops"><label class="crsel crselcal"><span class="crg">${h(t('cu_cr_calidad'))}</span>
          <select data-a="crCalMazo" data-m="${i}" data-l="${l}"><option value="">${h(t('cu_cr_sin_anotar'))}</option>${
            Array.from({ length: CALIDADES_CROMO }, (_, k) => `<option value="${k + 1}" ${x.cal === k + 1 ? 'selected' : ''}>${k + 1}</option>`).join('')}</select></label>
        ${gradosDe(c).map(g => `<label class="crsel"><span class="crg">${h(t('cr_grado').replace('{g}', g))}</span>
        <select data-a="crOp" data-m="${i}" data-l="${l}" data-g="${g}"><option value="">${h(t('cu_cr_sin_anotar'))}</option>${
          c.grados[g].map(o => `<option value="${h(claveOpcion(o))}" ${x.op[g] === claveOpcion(o) ? 'selected' : ''}>${h(opcionTxt(o))}</option>`).join('')}</select></label>`).join('')}</div>
        ${perdidas.map(([g, k]) => `<div class="aviso">${h(t('cu_cr_op_no_esta').replace('{g}', g).replace('{o}', k))}</div>`).join('')}</td>
      <td>${sacar}</td></tr>`;
  };
  return `<div class="section"><h3>${h(t('cr_mazo').replace('{n}', i + 1))} <span class="cun">${m.length}/${LUGARES_MAZO}</span></h3>
    <div class="stagewrap"><table class="cutabla crmazotabla"><thead><tr><th>${h(t('cu_cr_lugar'))}</th><th>${h(t('cu_cr_cromo'))}</th>
      <th>${h(t('cu_cr_opciones'))}</th><th></th></tr></thead><tbody>
      ${m.map(fila).join('')}
      ${libres.map((l, k) => `<tr><td class="num">${l + 1}</td><td colspan="3">${k === 0
        ? `<select data-a="crPoner" data-m="${i}" aria-label="${h(t('cu_cr_poner'))}"><option value="">${h(t('cu_cr_poner'))}</option>${
            poner.map(c => `<option value="${h(c.id)}">${h(nomCromo(c))}</option>`).join('')}</select>`
        : `<span class="muted">${h(t('cu_cr_libre'))}</span>`}</td></tr>`).join('')}
    </tbody></table></div>
    ${m.length ? coberturaMazo(m, i) : `<p class="muted">${h(t('cu_cr_vacio'))}</p>`}</div>`;
}
/** Qué cubre un mazo: por stat, cuánto suma (con los valores de un cromo 6★ según mffguide): las fijas según la calidad
 *  anotada y las casillas con la opción anotada. Un cromo sin calidad anotada (o sin valores en las fuentes) no se suma, y
 *  se dice; lo que falta anotar, también. Las activaciones anotadas van aparte, con lo que dan. */
function coberturaMazo (m, i) {
  const V = CROMOS.valores, por = {}, acts = [], sinCal = [], sinVal = [], faltan = [];
  const suma = (k, campo, v, de) => { const p = por[k] = por[k] || { fijas: 0, casillas: 0, de: [] }; p[campo] += v; p.de.push(de); };
  for (const x of m) {
    const c = CROMO_POR_ID[x.id];
    if (!c) continue;
    const nom = nomCromo(c);
    if (!c.vf) { sinVal.push(nom); continue; }
    if (x.cal == null) { sinCal.push(nom); continue; }
    for (const f of c.fijas) { const v = valorFija(f, x.cal); suma(f.s, 'fijas', v, `${nom}: ${numTxt(v)}%`); }
    const sinOp = [];
    for (const g of gradosDe(c)) {
      const o = (c.grados[g] || []).find(y => claveOpcion(y) === x.op[g]);
      if (!o) { sinOp.push(g + '★'); continue; }
      if (o.act) acts.push([c, o, g]); else suma(o.s, 'casillas', V.casilla[g], `${nom} (${g}★): ${numTxt(V.casilla[g])}%`);
    }
    if (sinOp.length) faltan.push(`${nom} (${sinOp.join(', ')})`);
  }
  const ks = Object.keys(por).sort((a, b) => (por[b].fijas + por[b].casillas) - (por[a].fijas + por[a].casillas) || statCromo(a).localeCompare(statCromo(b)));
  const n = (v) => v ? h(numTxt(v)) + '%' : '<span class="muted">—</span>';
  const estado = [
    sinCal.length ? t('cu_cr_sin_cal').replace('{c}', sinCal.join(' · ')) : '',
    faltan.length ? t('cu_cr_falta_op').replace('{c}', faltan.join(' · ')) : '',
    sinVal.length ? t('cu_cr_sin_valores').replace('{c}', sinVal.join(' · ')) : ''].filter(Boolean);
  const actTxt = (c, o) => c.act ? `${bi(c.act.txt)} ${bi(c.act.cu)}` : opcionTxt(o);
  return `<div class="crcobertura"><h4>${h(t('cu_cr_resumen').replace('{n}', i + 1))} ${ayudaHtml(t('cu_cr_resumen_nota'))} ${fuentesHtml(V.f)}</h4>
    ${estado.length ? estado.map(x => `<p class="aviso crfalta">${h(x)}</p>`).join('') : `<p class="muted">${h(t('cu_cr_completo'))}</p>`}
    ${ks.length ? `<table class="cutabla"><thead><tr><th>${h(t('cu_cr_stat'))}</th><th class="num">${h(t('cu_cr_n_fija'))}</th><th class="num">${h(t('cu_cr_n_casillas'))}</th><th class="num">${h(t('cu_cr_total'))}</th></tr></thead>
      <tbody>${ks.map(k => `<tr title="${h(por[k].de.join(' · '))}"><td>${h(statCromo(k))}</td><td class="num">${n(por[k].fijas)}</td><td class="num">${n(por[k].casillas)}</td>
        <td class="num"><b>${n(por[k].fijas + por[k].casillas)}</b></td></tr>`).join('')}</tbody></table>` : ''}
    ${acts.length ? `<h4>${h(t('cu_cr_acts'))}</h4><ul>${acts.map(([c, o, g]) => `<li>${h(actTxt(c, o))} <span class="muted">— ${h(nomCromo(c))} (${g}★)</span></li>`).join('')}</ul>` : ''}
  </div>`;
}
/** Tu capa guardada: cuánto hay de cada cosa y exportarla, importarla o borrarla (antes en Ajustes). */
function cuentaCapa () {
  const n = cuentaCuentas();
  return `<div class="page-head"><div><h1>${h(t('st_layer'))}</h1><div class="sub">${h(t('cu_note'))}</div></div></div>
    <div class="statgrid">
      <div class="stat"><div class="k">${h(t('st_own_chars'))}</div><div class="v">${n.propios}</div></div>
      <div class="stat"><div class="k">${h(t('st_teams'))}</div><div class="v">${n.equipos}</div></div>
      <div class="stat"><div class="k">${h(t('st_own_lists'))}</div><div class="v">${n.listas}</div></div>
      <div class="stat"><div class="k">${h(t('st_list_changes'))}</div><div class="v">${n.cambios}</div></div>
      <div class="stat"><div class="k">${h(t('st_images'))}</div><div class="v">${Object.keys(U.images).length}</div></div>
      <div class="stat"><div class="k">${h(t('st_marks'))}</div><div class="v">${n.marcas}</div></div>
      <div class="stat"><div class="k">${h(t('st_routes'))}</div><div class="v">${n.ruta}</div></div>
      <div class="stat"><div class="k">${h(t('st_caps'))}</div><div class="v">${n.topes}</div></div>
      <div class="stat"><div class="k">${h(t('st_cromos'))}</div><div class="v">${n.cromos}</div></div>
    </div>
    <div class="row" style="margin-top:12px" data-rec="capa-botones">
      <button class="btn" data-a="exportUser">${h(t('st_export'))}</button>
      <label class="btn" style="cursor:pointer">${h(t('st_import'))}<input type="file" accept=".json" hidden data-a="importUser"></label>
      <button class="btn danger" data-a="resetUser">${h(t('st_reset'))}</button>
    </div>`;
}

// ============================================================================
// EDITOR DE PERSONAJES (capa de usuario)
// ============================================================================
function blankDraft () {
  return { name:'', c:'Combate', f:SEED.FACTIONS[0], r:[], t:'T2', ins:SEED.INSTINCTS[0], race:SEED.RACES[0],
           gender:SEED.GENDERS[0], origin:'Original MFF', abilities:[], tuc:[], stats:{}, striker:4, wba:'',
           trans:false, new:false, uniforms:[] };
}
function renderEditor () {
  const d = ui.edDraft, steps = [t('ed_step_data'), t('ed_step_unis'), t('ed_step_review')];
  const pick = (opts, field, multi) => opts.map(v => {
    const on = multi ? d[field].includes(v) : d[field] === v;
    return `<button class="chip ${on ? 'on' : ''}" data-a="edPick" data-f="${field}" data-v="${h(v)}" data-multi="${multi ? 1 : 0}">${icon(v)}${h(dom(v))}</button>`;
  }).join('');
  const field = (label, inner) => `<div style="margin-bottom:12px"><div class="lbl" style="margin-bottom:6px;font-weight:700">${h(label)}</div>${inner}</div>`;
  let body = '';
  if (ui.edStep === 0) {
    body = field(t('ed_name'), `<input style="width:100%;max-width:420px" data-a="edField" data-f="name" value="${h(d.name)}">`)
      + field(t('f_class'), `<div class="row">${pick(SEED.CLASSES, 'c', false)}</div>`)
      + field(t('f_side'), `<div class="row">${pick(SEED.FACTIONS, 'f', false)}</div>`)
      + field(t('f_tier'), `<div class="row">${pick(SEED.TIERS, 't', false)}</div>`)
      + field(t('f_instinct'), `<div class="row">${pick(SEED.INSTINCTS, 'ins', false)}</div>`)
      + field(t('f_race'), `<div class="row">${pick(SEED.RACES, 'race', false)}</div>`)
      + field(t('d_gender'), `<div class="row">${pick(SEED.GENDERS, 'gender', false)}</div>`)
      + field(t('c_roles'), `<div class="row">${pick(SEED.ROLES, 'r', true)}</div>`)
      + field(t('cmp_abilities'), `<div class="row">${pick(SEED.SKILL_TAGS, 'abilities', true)}</div>`)
      + field(t('ed_striker'), `<input type="number" min="1" max="6" style="width:90px" data-a="edField" data-f="striker" value="${h(d.striker)}">`);
  } else if (ui.edStep === 1) {
    body = d.uniforms.map((u, i) => `<div class="card" style="margin-bottom:12px">
      <div class="row">
        <input placeholder="${h(t('ed_uni_name'))}" style="flex:2;min-width:180px" data-a="edUni" data-i="${i}" data-f="name" value="${h(u.name)}">
        <select data-a="edUni" data-i="${i}" data-f="tier">${SEED.TIERS.map(x => `<option ${x === u.tier ? 'selected' : ''}>${x}</option>`).join('')}</select>
        <input placeholder="${h(t('ed_cost'))}" style="flex:1;min-width:120px" data-a="edUni" data-i="${i}" data-f="cost" value="${h(u.cost || '')}">
        <button class="btn sm danger" data-a="edUniDel" data-i="${i}">✕</button>
      </div>
    </div>`).join('') + `<button class="btn" data-a="edUniAdd">${h(t('ed_add_uni'))}</button>`
      + `<p class="muted" style="margin-top:12px">${h(t('ed_no_skills'))}</p>`;
  } else {
    body = `<div class="card"><div style="font-weight:700;font-size:17px">${h(d.name || t('ed_sin_nombre'))}</div>
      <div class="muted">${[dom(d.c), dom(d.f), d.t, dom(d.ins), d.r.map(dom).join('/')].filter(Boolean).join(' · ')}</div>
      <div class="muted">${pluralUni(d.uniforms.length)}</div></div>`;
  }
  return `<div class="page-head"><div><h1>${h(ui.edId ? t('ed_edit') : t('ed_new'))}</h1>
    <div class="sub">${h(t('ed_note'))}</div></div></div>
  <div class="row" style="margin-bottom:18px">${steps.map((s, i) => `<button class="chip ${i === ui.edStep ? 'on' : ''}" data-a="edStep" data-i="${i}">${i + 1}. ${s}</button>`).join('')}</div>
  ${body}
  <div class="row" style="justify-content:space-between;margin-top:22px">
    <button class="btn" data-a="edPrev" ${ui.edStep === 0 ? 'disabled' : ''}>${h(t('ed_back'))}</button>
    <div class="row">
      ${ui.edId && U.ediciones[ui.edId] ? `<button class="btn danger" data-a="edRevert">${h(t('ed_discard'))}</button>` : ''}
      ${ui.edStep === 2 ? `<button class="btn primary" data-a="edSave">${h(t('ed_save'))}</button>` : `<button class="btn primary" data-a="edNext">${h(t('ed_next'))}</button>`}
    </div>
  </div>`;
}

// ============================================================================
// AJUSTES
// ============================================================================
function renderSettings () {
  return `<div class="page-head"><div><h1>${h(t('st_title'))}</h1>
    <div class="sub">${h(t('st_note'))}</div></div></div>

  <div class="section"><div class="row">
      <button class="btn" data-a="exportCsv">${h(t('st_export_csv'))}</button>
      <button class="btn" data-a="cuentaTab" data-v="capa">${h(t('st_layer'))} →</button>
    </div></div>

  ${seccionActualizaciones()}

  ${seccionGuiaArmado()}

  <div class="section"><h3>${h(t('st_brand'))}</h3>
    <div style="width:200px;height:52px;overflow:hidden;background:var(--surface-2);display:flex;align-items:center;justify-content:center">
      ${imgUrl('brand-logo') ? `<img src="${imgUrl('brand-logo')}" style="max-width:100%;max-height:100%">` : `<span class="muted">${h(t('st_no_logo'))}</span>`}
    </div>
    <div class="row" style="margin-top:10px">
      <label class="btn sm" style="cursor:pointer">${h(t('st_upload_logo'))}<input type="file" accept="image/*" hidden data-a="upload" data-img="brand-logo"></label>
      ${U.images['brand-logo'] ? `<button class="btn sm danger" data-a="clearImg" data-img="brand-logo">${h(t('st_remove'))}</button>` : ''}
    </div>
  </div>

  <div class="section"><h3>${h(t('st_modes'))}</h3>
    <p class="muted" style="margin-bottom:10px">${h(t('st_modes_note'))}</p>
    <div style="display:flex;flex-direction:column;gap:8px;max-width:520px">
      ${U.modes.map((m, i) => `<div class="row">
        <input value="${h(m.name)}" data-a="modeName" data-i="${i}" style="flex:1">
        <input type="number" min="1" max="8" value="${h(m.teamSize)}" data-a="modeSize" data-i="${i}" style="width:80px">
        <button class="btn sm danger" data-a="modeDel" data-i="${i}">✕</button>
      </div>`).join('')}
    </div>
    <button class="btn sm" style="margin-top:10px" data-a="modeAdd">${h(t('st_add_mode'))}</button>
  </div>

  <div class="section"><h3>${h(t('st_translation'))}</h3>
    <p class="muted">${h(t('st_translation_txt'))}</p>
  </div>

  <div class="section"><h3>${h(t('st_sources'))}</h3>
    <p class="muted">${h(t('st_sources_txt'))}<a href="https://thanosvibs.money" target="_blank" rel="noopener">THANO$VIB$</a>${h(t('st_sources_txt2'))}<a href="https://future-fight.fandom.com" target="_blank" rel="noopener">Future Fight Wiki</a>${
      h(t('st_sources_txt3'))}<a href="https://docs.google.com/spreadsheets/d/1H0Hcl9oVZV9gA266xkJAqPv5bD1qwqhC5NeVbLj_-FE" target="_blank" rel="noopener">Cynicalex Mega Guides</a>${h(t('st_sources_txt4'))}</p>
  </div>`;
}

/** Estado de la guía de armado de Cynicalex: qué versión se usa, cuándo se revisó por
 *  última vez y, si la planilla de esa revisión no se pudo usar, por qué. También lo que la
 *  app no cruza o no interpreta. */
function seccionGuiaArmado () {
  const G = GUIA_ARMADO;
  const E = G.estado, rx = E.rechazo, raros = Object.entries(G.raros);
  const nRaros = raros.reduce((n, [, xs]) => n + xs.length, 0);
  const COL = { ctp: 'C.T.P.', iso: 'Best ISO-8 Set', obelisco: 'Obelisk (SL/AC)', art: 'Needs Artifact?', bling: 'Tier List Bling' };
  return `<div class="section" id="guia-armado"><h3>${h(t('ga_title'))}</h3>
    <p class="muted" style="margin-bottom:12px">${h(t('ga_st_note'))}</p>
    <div class="statgrid" style="margin-bottom:12px">
      <div class="stat"><div class="k">${h(t('ga_st_version'))}</div><div class="v">${h(G.version)}</div>
        <div class="muted">${h(t('ga_st_taken').replace('{f}', E.tomada))}</div></div>
      <div class="stat"><div class="k">${h(t('ga_st_checked'))}</div><div class="v">${h(E.comprobada)}</div>
        <div class="muted">${h(t(rx ? 'ga_st_bad' : 'ga_st_ok'))}</div></div>
      <div class="stat"><div class="k">${h(t('ga_st_chars'))}</div><div class="v">${Object.keys(G.pj).length}</div></div>
    </div>
    ${rx ? `<div class="bloque aviso ga-rechazo" style="margin-bottom:12px"><p><b>⚠ ${h(t('ga_st_rejected').replace('{f}', E.comprobada)
        .replace('{n}', rx.version && rx.version !== G.version ? ' (' + rx.version + ')' : '').replace('{v}', G.version).replace('{t}', E.tomada))}</b></p>
      <ul class="sopfx">${rx.motivos.map(m => `<li>${h(m)}</li>`).join('')}</ul></div>` : ''}
    ${G.sin_pj.length ? `<details class="usgrupo"><summary>${h(t('ga_st_nopj').replace('{n}', G.sin_pj.length))}</summary>
      <ul class="sopfx">${G.sin_pj.map(x => `<li>${h(x)}</li>`).join('')}</ul></details>` : ''}
    ${nRaros ? `<details class="usgrupo"><summary>${h(t('ga_st_raros').replace('{n}', nRaros))}</summary>
      <ul class="sopfx">${raros.map(([k, xs]) => xs.map(x => `<li>${h(COL[k])}: <span class="sinint">${h(x)}</span></li>`).join('')).join('')}</ul></details>` : ''}
    <div class="fuentes">${fuentesHtml(['cyn-armado', 'cyn-tierlist'])}</div>
  </div>`;
}

/** Sección de actualizaciones de Ajustes. Se repinta sola (pintarActualizaciones) cuando
 *  llega la respuesta de GitHub o avanza una descarga. */
function seccionActualizaciones () {
  const loc = ESCRITORIO.datos_local || {}, n = NOV.datos || {}, rem = n.remoto || {};
  const p = PROG.datos;
  let estado;
  if (NOV.buscando) estado = `<span class="muted">${h(t('ac_checking'))}</span>`;
  else if (n.error || (NOV.app && NOV.app.error)) estado = `<span class="tag solid" style="background:var(--danger)">${h(t('av_check_err'))}</span> <span class="muted">${h([n.error, NOV.app && NOV.app.error].filter(Boolean).join(' · '))}</span>`;
  else if (p && p.corriendo) estado = `<span class="muted">${h(t('av_dl'))}…</span>`;
  else if (n.hay || (NOV.app && NOV.app.hay)) estado = `<span class="tag solid" style="background:var(--aviso)">${h(t(n.hay ? 'ac_new' : 'ac_new_app'))}</span>`;
  else if (NOV.hora) estado = `<span class="tag dim">${h(t('ac_uptodate'))}</span>`;
  else estado = '';
  return `<div class="section" id="seccion-actualizaciones"><h3>${h(t('ac_title'))}</h3>
    <p class="muted" style="margin-bottom:12px">${h(t('ac_note'))}</p>
    <div class="statgrid" style="margin-bottom:12px">
      <div class="stat"><div class="k">${h(t('ac_app'))}</div><div class="v">${h(ESCRITORIO.version)}</div>
        <div class="muted">${NOV.app && NOV.app.hay ? h(t('ap_new').replace('{v}', NOV.app.version)) : ''}</div></div>
      <div class="stat"><div class="k">${h(t('ac_local'))}</div><div class="v">${h(loc.juego || '?')}</div>
        <div class="muted">${h(t('ac_built'))} ${h(loc.generado || '?')}</div></div>
      <div class="stat"><div class="k">${h(t('ac_remote'))}</div><div class="v">${h(rem.juego || '—')}</div>
        <div class="muted">${rem.generado ? h(t('ac_built') + ' ' + rem.generado) : ''}
          ${NOV.hora ? ' · ' + h(t('ac_checked')) + ' ' + h(NOV.hora.toLocaleTimeString(LANG === 'es' ? 'es-AR' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: LANG !== 'es' })) : ''}</div></div>
    </div>
    <div class="row" style="margin-bottom:12px">${estado}
      <button class="btn sm" data-a="buscarNovedades" ${NOV.buscando || (p && p.corriendo) ? 'disabled' : ''}>${h(t('ac_check'))}</button></div>
    <p class="muted" style="margin-bottom:8px">${h(t('ac_img'))}: ${h(imagenesTexto())}</p>
    <p class="muted">${h(t('ac_folder'))}: <code>${h(ESCRITORIO.datos)}</code>. ${h(t('ac_folder_note'))}</p>
  </div>`;
}
function imagenesTexto () {
  const im = ESCRITORIO.imagenes, r = PROG.imagenes && PROG.imagenes.resultado;
  const np = r ? r.no_publicadas.length : 0;
  if (!im.faltan) return t('ac_img_ok').replace('{total}', im.total);
  return t('ac_img_miss').replace('{n}', im.faltan).replace('{total}', im.total) + (np ? ' ' + t('ac_img_np').replace('{n}', np) : '');
}
function pintarActualizaciones () {
  const el = $('#seccion-actualizaciones');
  if (el) el.outerHTML = seccionActualizaciones();
}

// ============================================================================
// REFERENCIA: lo que se consulta de vez en cuando (Objetos, Guía, Glosario e Histórico), en una sola sección de la barra
// ============================================================================
const REFERENCIA = [['objetos', 'goObjetos', 'nav_objetos'], ['guia', 'goGuia', 'nav_guia'], ['glosario', 'goGlosario', 'nav_glossary'], ['historico', 'goHistorico', 'nav_history']];
function refCabHtml () {
  return subBarraHtml('', REFERENCIA.map(([k, a, n]) => ({ k, txt: t(n), attrs: `data-a="${a}"` })), ui.view, true);
}
function renderReferencia () {
  return `<div class="page-head"><div><h1>${h(t('nav_referencia'))}</h1></div></div>
    <div class="cuhub ref">${REFERENCIA.map(([k, a, n]) => `<button class="puerta" data-a="${a}"><h2>${h(t(n))}</h2><p>${h(t('ref_' + k))}</p>${
      k === 'objetos' ? `<span class="refico">${CTPS.map(c => ctpIcono(c.id)).join('')}</span>` : ''}</button>`).join('')}</div>`;
}

// ============================================================================
// NAV + DISPATCH
// ============================================================================
/** Vistas del juego que cuelgan del roster (la ficha y la comparativa) y vistas de Mi cuenta. */
const VISTAS_ROSTER = ['roster', 'detail', 'compare'], VISTAS_CUENTA = ['cuenta', 'teams', 'editor'];
/** La barra: las cinco secciones, la búsqueda, la mesa, los avisos y un botón con lo que se toca de vez en cuando (ajustes,
 *  idioma, ayuda y recorrido). La sección en la que se está queda marcada también dentro de una ficha o comparando. En el
 *  celular, las secciones van abajo (styles.css). La búsqueda achica Personajes mientras se escribe; en las demás pantallas
 *  ofrece a quién abrir (sugerenciasHtml). */
function renderNav () {
  const link = (vistas, clave, act, extra) => { const on = vistas.includes(ui.view);
    return `<button class="navlink ${on ? 'on' : ''}${extra || ''}" ${on ? 'aria-current="true"' : ''} data-a="${act}">${h(t(clave))}</button>`; };
  const fija = ui.view === 'teams', max = tamModo(U.mesa.modeId), enRoster = ui.view === 'roster';
  return `<nav class="topnav">
    <span class="brand" data-a="back">${imgUrl('brand-logo')
      ? `<img src="${imgUrl('brand-logo')}" style="height:26px">`
      : `<span class="brandtx">TA GUIANAEL</span> <i>MFF</i>`}</span>
    <div class="navgrupo" role="group" aria-label="${h(t('nav_secciones'))}" data-rec="nav-secciones">
      ${link(VISTAS_ROSTER, 'nav_roster', 'back')}
      ${link(['modos'], 'nav_modes', 'goModos')}
      ${link(['tierlist'], 'nav_tierlists', 'goTier')}
      ${link(['referencia', ...REFERENCIA.map(([k]) => k)], 'nav_referencia', 'goReferencia')}
      ${link(VISTAS_CUENTA, 'nav_cuenta', 'goCuenta', ' mia')}
    </div>
    <div class="busca"><input type="search" id="${enRoster ? 'q' : 'qg'}" data-a="${enRoster ? 'search' : 'buscar'}" value="${h(enRoster ? ui.search : '')}" autocomplete="off"
      placeholder="${h(t('search_ph'))}" aria-label="${h(t('search_ph'))}"><div class="busug" id="sug"></div></div>
    <div class="navtools">
      <button class="mesabtn${mesaVisible() ? ' on' : ''}" data-a="mesaToggle" aria-pressed="${mesaVisible()}" ${fija ? 'disabled' : ''}
        title="${h(t(fija ? 'nav_mesa_fija' : 'nav_mesa_t'))}">${h(t('ms_title'))} <b>${U.mesa.members.length}/${max}</b></button>
      <button id="avisosbtn" class="avisosbtn" data-a="avisosToggle" aria-controls="avisos" title="${h(t('av_btn_t'))}" hidden></button>
      <button class="menubtn${ui.view === 'settings' ? ' on' : ''}" data-a="menuToggle" aria-expanded="${ui.menu}" aria-controls="navmenu" title="${h(t('nav_menu_t'))}" aria-label="${h(t('nav_menu_t'))}">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg></button>
    </div>
    <div class="navmenu" id="navmenu" ${ui.menu ? '' : 'hidden'}>
      <button data-a="goSettings">${h(t('nav_settings'))}</button>
      <button class="ayudabtn${U.prefs.ayuda ? ' on' : ''}" data-a="ayudaToggle" aria-pressed="${!!U.prefs.ayuda}" title="${h(t('ay_toggle_t'))}">${h(t('ay_toggle'))}<b>${h(t(U.prefs.ayuda ? 'ay_si' : 'ay_no'))}</b></button>
      <button data-a="recorrido" title="${h(t('rc_btn_t'))}">${h(t('rc_btn'))}</button>
      <button class="langbtn" data-a="lang" title="${h(t('lang_title'))}">${h(t('rc_barra_idioma_t'))}<b><span class="${LANG === 'es' ? 'on' : ''}">ES</span> <span class="${LANG === 'en' ? 'on' : ''}">EN</span></b></button>
    </div>
  </nav>`;
}
/** A quién abrir con lo que se escribió en la búsqueda de la barra: primero los que empiezan con eso. */
const SUG_N = 9;
function sugerenciasHtml (texto) {
  const q = texto.trim().toLowerCase();
  if (q.length < 2) return '';
  const peso = (v) => { const n = v.name.toLowerCase(); return n.startsWith(q) ? 0 : n.includes(q) ? 1 : 2; };
  const vs = allVariants().filter(v => v.name.toLowerCase().includes(q) || v.sub.toLowerCase().includes(q)).sort((a, b) => peso(a) - peso(b));
  if (!vs.length) return `<p>${h(t('no_match'))}</p>`;
  return vs.slice(0, SUG_N).map(v => `<button${clase(v)} data-a="fichaVecina" data-cid="${v.cid}" data-uid="${v.uid || ''}"><span class="shot">${shot(v.id)}</span>
    <span><b>${h(v.name)}</b><small>${h(v.uid ? v.sub : t('base_word'))}</small></span></button>`).join('');
}
function render () {
  anotarLugar();
  // El «Cómo funciona» de una skill es de la pestaña Skills en que se abrió: si se pinta otra cosa, queda cerrado. La
  // ventana del «Por qué», lo mismo con la pestaña Equipos (anotarLugar ya la anotó para volver con «Atrás»).
  if (ui.tip && !tipVigente()) ui.tip = null;
  if (ui.pq && !pqVigente(ui.pq)) cerrarPq(false);
  // Elegir para comparar es del roster (y de la ficha y la comparativa, que cuelgan de él): al pasar a otra sección se deja
  // de elegir, para que ahí tocar a alguien abra su ficha; lo elegido queda.
  if (ui.pickMode && !VISTAS_ROSTER.includes(ui.view)) { ui.pickMode = false; ui.pickDe = null; }
  let body;
  switch (ui.view) {
    case 'detail':   body = renderDetail(); break;
    case 'compare':  body = renderCompare(); break;
    case 'tierlist': body = renderTierList(); break;
    case 'modos':    body = renderModos(); break;
    case 'teams':    body = renderTeams(); break;
    case 'referencia': body = renderReferencia(); break;
    case 'glosario': body = refCabHtml() + renderGlosario(); break;
    case 'objetos':  body = refCabHtml() + objetosCabHtml() + renderObjetos(); break;
    case 'guia':     body = refCabHtml() + guiaCabHtml() + renderGuia(); break;
    case 'historico': body = refCabHtml() + renderHistorico(); break;
    case 'editor':   body = renderEditor(); break;
    case 'cuenta':   body = renderCuenta(); break;
    case 'settings': body = renderSettings(); break;
    default:         body = renderRoster();
  }
  if (VISTAS_CUENTA.includes(ui.view)) body = cuentaCabHtml() + body;
  // El panel de la derecha: la mesa de armado (si está a la vista) y la bandeja de lo que se va a comparar (si hay algo).
  const conMesa = mesaVisible(), conBandeja = bandejaVisible(), derecha = conMesa || conBandeja;
  if (ui.movil === 'mesa' && !derecha) ui.movil = 'centro';
  // El panel de los avisos va fuera de la barra, que en el celular se desplaza y lo recortaría.
  // Tres paneles (ver MESA DE TRABAJO): la lista y la mesa conservan su desplazamiento al repintar.
  const conLista = ui.view === 'teams', previo = {};
  for (const sel of ['.plista', '.mesa']) { const x = $(sel); if (x) previo[sel] = x.scrollTop; }
  // En Objetos, lo que estaba abierto sigue abierto al repintar (cambiar el grado o un filtro no lo cierra).
  const abiertosObj = [...document.querySelectorAll('main details.objitem[open]')].map(x => x.id);
  $('#app').innerHTML = renderNav() + '<div id="avisos" class="avisos" role="status" hidden></div>'
    + `<div class="trabajo${conLista ? ' con-lista' : ''}${derecha ? '' : ' sin-mesa'}" data-movil="${ui.movil}">`
    + (conLista ? `<aside class="plista" aria-label="${h(t('ms_lista_tab'))}">${panelListaHtml()}</aside>` : '')
    + `<main class="v-${ui.view}">` + body + '</main>'
    + (derecha ? `<aside class="mesa" aria-label="${h(t(conMesa ? 'ms_title' : 'ms_cmp'))}">${(conMesa ? mesaHtml() : '') + (conBandeja ? bandejaHtml() : '')}</aside>` : '')
    + '</div>' + movilTabsHtml(conLista, conMesa, derecha)
    + (ui.aliados != null ? aliadosModal() : '') + tipHtml();
  for (const sel in previo) { const x = $(sel); if (x) x.scrollTop = previo[sel]; }
  for (const id of abiertosObj) { const x = document.getElementById(id); if (x && x.matches('main details.objitem')) x.open = true; }
  const q = $('#q');
  if (q && ui.focusSearch) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  pintarAvisos();
  sincronizarLugar();
  // La ficha toma el color de la clase de lo que muestra (styles.css, [data-clase]).
  if (ui.view === 'detail') document.body.dataset.clase = variant(ui.charId, ui.uniformId).c; else delete document.body.dataset.clase;
  const uni = $('.funi.on');
  if (uni) uni.parentNode.scrollLeft = uni.offsetLeft - uni.parentNode.clientWidth / 2 + uni.offsetWidth / 2;
  document.body.classList.toggle('sin-ayuda', !U.prefs.ayuda);
  ocultarFlotante();
  pintarRecorrido();
}

// ============================================================================
// HISTORIAL («Atrás»)
// Cada lugar (una vista; en la ficha, un personaje) es una entrada del historial de la
// ventana. Al irse de un lugar queda anotado cómo estaba (uniforme, pestaña, página de las
// combinaciones o del roster, posición, los plegados con id que estaban abiertos y la ventana
// del «Por qué» de una tarjeta, con su pestaña y su altura), y «Atrás» —el botón de la ficha,
// Alt+← o el botón de volver del mouse— vuelve a ese lugar tal cual. Ir a una skill desde un
// «Por qué» abre otra entrada aunque sea la ficha del mismo personaje (el líder puede ser él).
// ============================================================================
/** La dirección de cada vista (#41): la palabra que va después de #/ y las partes que dicen qué se mira ahí. Recargar la
 *  ventana o abrir una dirección lleva a ese lugar. El editor de personajes no tiene la suya (lo que se escribe no está
 *  guardado): da la de los personajes propios, desde donde se abre. */
const DIRECCIONES = {
  roster: { palabra: 'roster', partes: () => [], abrir: () => true },
  detail: { palabra: 'personaje', partes: () => [ui.charId, ui.uniformId, ui.fichaTab],
            abrir: ([cid, uid = 'base', tab = 'resumen']) => {
              const ch = CHAR_BY_ID[cid];
              if (!ch || !(uid === 'base' || findUniform(ch, uid)) || !FICHA_TABS.includes(tab)) return false;
              Object.assign(ui, { charId: ch.id, uniformId: uid, fichaTab: tab }); return true; } },
  compare: { palabra: 'comparar', partes: () => ui.picks.map(x => x.key),
             abrir: (claves) => {
               const vs = claves.map(k => { const [cid, uid] = k.split('::'); return uid === 'base' || (CHAR_BY_ID[cid] && findUniform(CHAR_BY_ID[cid], uid)) ? variant(cid, uid) : null; });
               if (vs.length > MAX_COMPARAR || !vs.every(Boolean)) return false;
               ui.picks = vs.map(v => ({ cid: v.cid, uid: v.uid, key: v.key })); return true; } },
  tierlist: { palabra: 'tier-lists', partes: () => [ui.tierList],
              abrir: ([id]) => id === undefined || (LISTS.some(x => x.id === id) && (ui.tierList = id, true)) },
  modos: { palabra: 'modos', partes: () => ui.modoAbierto ? [ui.modoAbierto] : [],
           abrir: ([id]) => { if (id !== undefined && !MODOS.some(m => m.id === id)) return false; ui.modoAbierto = id || null; return true; } },
  referencia: { palabra: 'referencia', partes: () => [], abrir: () => true },
  objetos: { palabra: 'objetos', partes: () => [ui.objTab], abrir: ([k = 'ctp']) => OBJ_TABS.includes(k) && (ui.objTab = k, true) },
  glosario: { palabra: 'glosario', partes: () => [ui.glTab], abrir: ([k = 'juego']) => ['juego', 'app'].includes(k) && (ui.glTab = k, true) },
  historico: { palabra: 'historico', partes: () => ui.hiPj ? [ui.hiTipo, ui.hiPj] : [ui.hiTipo],
               abrir: ([tipo = 'todos', pj = '']) => {
                 if (!['todos', ...HI_TIPOS].includes(tipo) || (pj && !CHAR_BY_ID[pj])) return false;
                 Object.assign(ui, { hiTipo: tipo, hiPj: pj }); return true; } },
  guia: { palabra: 'guia', partes: () => [ui.guiaTab], abrir: ([k = GUIA_CORTA.temas[0].id]) => GUIA_CORTA.temas.some(x => x.id === k) && (ui.guiaTab = k, true) },
  teams: { palabra: 'equipos', partes: () => [], abrir: () => true },
  cuenta: { palabra: 'mi-cuenta', partes: () => [ui.cuentaTab], abrir: ([k = 'resumen']) => CUENTA_TABS.includes(k) && (ui.cuentaTab = k, true) },
  settings: { palabra: 'ajustes', partes: () => [], abrir: () => true }
};
function direccion () {
  if (ui.view === 'editor') return '#/mi-cuenta/propios';
  const d = DIRECCIONES[ui.view];
  return '#/' + [d.palabra, ...d.partes()].map(encodeURIComponent).join('/');
}
/** Lleva ui al lugar que dice la dirección de la ventana; si no dice ninguno, al roster, y si dice uno que no existe,
 *  también, con el aviso. */
function abrirDireccion () {
  ui.avisoDireccion = null;
  const [palabra, ...crudas] = location.hash.replace(/^#\/?/, '').split('/');
  if (!palabra) { ui.view = 'roster'; return; }
  let partes = null;
  try { partes = crudas.map(decodeURIComponent); } catch (e) { /* un % suelto: no es una dirección de la app */ }
  const vista = Object.keys(DIRECCIONES).find(k => DIRECCIONES[k].palabra === palabra);
  if (vista && partes && DIRECCIONES[vista].abrir(partes)) { ui.view = vista; return; }
  ui.view = 'roster'; ui.avisoDireccion = location.hash;
}
function lugar () { return ui.view === 'detail' ? 'detail:' + ui.charId : ui.view; }
function fotoLugar () {
  return { lugar: lugar(), view: ui.view, charId: ui.charId, uniformId: ui.uniformId, fichaTab: ui.fichaTab, cuentaTab: ui.cuentaTab,
           objTab: ui.objTab, guiaTab: ui.guiaTab, glTab: ui.glTab, hiPj: ui.hiPj, hiTipo: ui.hiTipo, modoAbierto: ui.modoAbierto,
           eqPagina: ui.eqPagina, eqCon: ui.eqCon, eqVerDescartados: ui.eqVerDescartados, page: ui.page, tierList: ui.tierList };
}
/** Antes de pintar: si cambió el lugar, el anterior queda anotado con su posición y se abre
 *  una entrada nueva que recuerda de dónde se vino. */
function anotarLugar () {
  if (ui.rec) return;            // lo que abre el recorrido no es un lugar al que se vuelva (RECORRIDO)
  const previo = history.state, nueva = ui.entradaNueva;
  ui.entradaNueva = false;
  if (!previo || !previo.lugar) { history.replaceState({ ...fotoLugar(), n: 0, y: 0, abiertos: [], desde: null }, '', direccion()); return; }
  if (previo.lugar === lugar() && !nueva) return;
  history.replaceState({ ...previo, y: scrollY, abiertos: [...document.querySelectorAll('main details[open][id]')].map(d => d.id), pq: pqAnotado() }, '');
  ui.volverY = null;
  history.pushState({ ...fotoLugar(), n: previo.n + 1, y: 0, abiertos: [],
                      desde: { view: previo.view, charId: previo.charId, uniformId: previo.uniformId, fichaTab: previo.fichaTab } }, '', direccion());
}
/** Después de pintar: la entrada actual sigue lo que cambió en el lugar (pestaña, uniforme,
 *  página), para volver a él como quedó. */
function sincronizarLugar () {
  if (ui.rec) return;
  const s = history.state, nuevo = { ...s, ...fotoLugar() };
  if (JSON.stringify(nuevo) !== JSON.stringify(s) || location.hash !== direccion()) history.replaceState(nuevo, '', direccion());
}
/** El lugar del que se vino, si lo hay. */
function lugarAnterior () { const s = history.state; return s && s.n > 0 ? s.desde : null; }
/** Nombre de un lugar: el personaje (con su uniforme y la pestaña) o la sección. */
function nombreLugar (d, largo) {
  if (d.view === 'detail') {
    const v = variant(d.charId, d.uniformId);
    if (!v) return t('nav_roster');
    return largo ? fullLabel(v) + ' · ' + t('ft_' + d.fichaTab) : v.name;
  }
  return t({ tierlist: 'nav_tierlists', modos: 'nav_modes', teams: 'nav_teams', cuenta: 'nav_cuenta', referencia: 'nav_referencia', glosario: 'nav_glossary', historico: 'nav_history', objetos: 'nav_objetos', guia: 'nav_guia',
             settings: 'nav_settings', editor: 'nav_new_char', compare: 'cmp_title' }[d.view] || 'nav_roster');
}
window.addEventListener('popstate', (e) => {
  const s = e.state;
  // Una dirección escrita a mano o un enlace a otra: es un lugar nuevo, sin nada anotado.
  if (!s || !s.lugar) {
    if (ui.rec) cerrarRecorrido();
    if (ui.pq) cerrarPq(false);
    abrirDireccion(); Object.assign(ui, { aliados: null, tip: null, tlPick: null, focusSearch: false }); render(); window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }
  // «Atrás» con el recorrido abierto lo cierra (la pantalla vuelve a como estaba) y va al lugar anterior, como siempre.
  if (ui.rec) cerrarRecorrido();
  if (ui.pq) cerrarPq(false);
  Object.assign(ui, { view: s.view, charId: s.charId, uniformId: s.uniformId, fichaTab: s.fichaTab, cuentaTab: s.cuentaTab, objTab: s.objTab, guiaTab: s.guiaTab,
                      glTab: s.glTab, hiPj: s.hiPj, hiTipo: s.hiTipo, modoAbierto: s.modoAbierto,
                      objVer: null, eqPagina: s.eqPagina,
                      eqCon: s.eqCon, eqVerDescartados: s.eqVerDescartados, page: s.page, tierList: s.tierList,
                      aliados: null, tip: null, tlPick: null, focusSearch: false, volverY: s.y,
                      volverAbiertos: s.abiertos || [],   // una entrada anotada por una versión anterior no los trae
                      volverPq: s.pq || null });
  render();
  volverAPosicion();
});
/** Vuelve a la posición anotada, con los plegados que estaban abiertos (cambian el alto de la página;
 *  uno que ya no está, porque la lista cambió, no se abre) y la ventana del «Por qué», si estaba abierta
 *  y su tarjeta sigue en la página. Si la pestaña Equipos todavía calcula las combinaciones, se aplica
 *  cuando termina (la lista cambia el alto de la página). */
function volverAPosicion () {
  if (ui.volverY == null || ui.eqCalculando) return;
  for (const id of ui.volverAbiertos) { const d = document.getElementById(id); if (d) d.open = true; }
  window.scrollTo({ top: ui.volverY, behavior: 'instant' });   // sin la animación de html{scroll-behavior}
  const pq = ui.volverPq;
  ui.volverY = null; ui.volverAbiertos = []; ui.volverPq = null;
  if (pq && pqVigente(pq) && botonPq(pq.id)) abrirPq(pq);
}
/** Lleva a la vista un elemento de la ficha (una skill, el artefacto), debajo de la cabecera fija, y lo
 *  resalta hasta que se vuelva a pintar. */
function resaltar (id) {
  const el = document.getElementById(id);
  if (!el) throw new Error('la ficha no tiene el ancla ' + id);
  const arriba = document.querySelector('nav.topnav').offsetHeight + document.querySelector('.fpest').offsetHeight + 14;
  window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - arriba, behavior: 'instant' });
  el.classList.add('resaltada');
}

// ============================================================================
// RECORRIDO: un tutorial de cada área de la app, qué mirar y cómo llegar, para enseñar a usarla (al abrirla por primera
// vez o con el botón).
// Un tramo por área y, en cada paso, lo que señala en la pantalla (an: un selector; vale el primero que coincide), su
// texto (k: k_t, el título, y k_x, qué mirar y cómo llegar, en T) y lo que hace falta para que esté a la vista (ui). El
// botón «Recorrido» arranca el tramo del área en la que se está (con lo que se tiene abierto: el personaje, los
// comparados); desde otra área, el tramo abre el ejemplo (RECORRIDO_EJEMPLO). Todo lo que el recorrido abre es estado de
// la pantalla (ui): no toca tu capa (U) ni guarda nada, cada paso parte de cómo estaba la pantalla al empezar y al salir
// vuelve a eso. Mientras está abierto no se anota el historial: «Atrás» lo cierra y hace lo de siempre (popstate).
// La primera vez (sin capa guardada) va la bienvenida: empezar u omitir guardan la capa, y con capa no vuelve a salir.
// ============================================================================
const RECORRIDO_EJEMPLO = { ficha: 'thor', comparar: ['hulk', 'wolverine'] };
function ejemploRec (cid) {
  if (!CHAR_BY_ID[cid]) throw new Error('el personaje de ejemplo del recorrido no está en los datos: ' + cid);
  return cid;
}
const RECORRIDO = [
  { k: 'barra', ir: () => ({}), pasos: [
    { an: '[data-rec="nav-secciones"]', k: 'rc_barra_juego' },
    { an: 'nav.topnav .busca', k: 'rc_barra_buscar' },
    { an: 'nav.topnav [data-a="menuToggle"]', k: 'rc_barra_menu' },
    { an: 'nav.topnav [data-a="ayudaToggle"]', k: 'rc_barra_ayuda', ui: { menu: true } },
    { an: 'nav.topnav [data-a="recorrido"]', k: 'rc_barra_rec', ui: { menu: true } },
    { an: 'nav.topnav [data-a="lang"]', k: 'rc_barra_idioma', ui: { menu: true } },
    { an: 'nav.topnav [data-a="goSettings"]', k: 'rc_barra_ajustes', ui: { menu: true } }] },
  { k: 'roster', ir: () => ({ view: 'roster' }), pasos: [
    { an: 'nav.topnav .busca', k: 'rc_roster_buscar' },
    { an: '.toolbar [data-a="toggleFilters"]', k: 'rc_roster_filtros' },
    { an: '.toolbar [data-a="sort"]', k: 'rc_roster_orden' },
    { an: 'main [data-a="open"]', k: 'rc_roster_pj' },
    { an: '.toolbar [data-a="pickMode"]', k: 'rc_roster_cmp' }] },
  { k: 'ficha', ir: (aqui) => aqui ? {} : { view: 'detail', charId: ejemploRec(RECORRIDO_EJEMPLO.ficha), uniformId: 'base' }, pasos: [
    { an: '.fcab-nom', k: 'rc_ficha_cab', ui: { fichaTab: 'resumen' } },
    { an: '.puestos', k: 'rc_ficha_resumen', ui: { fichaTab: 'resumen' } },
    { an: '.funis', k: 'rc_ficha_unis', ui: { fichaTab: 'resumen' } },
    { an: '.ftabs', k: 'rc_ficha_tabs', ui: { fichaTab: 'resumen' } },
    { an: '#kit .kitfila:not(.cab)', k: 'rc_ficha_kit', ui: { fichaTab: 'skills' } },
    { an: '.skill .top', k: 'rc_ficha_skill', ui: { fichaTab: 'skills' } },
    { an: '#fcuerpo > .section > h3', k: 'rc_ficha_armado', ui: { fichaTab: 'armado' } },
    { an: '#bonos', k: 'rc_ficha_equipos', ui: { fichaTab: 'equipos' } },
    { an: '#verif', k: 'rc_ficha_fuentes', ui: { fichaTab: 'fuentes' } },
    { an: '.fcnota', k: 'rc_ficha_cuenta', ui: { fichaTab: 'cuenta' } }] },
  { k: 'comparativa', ir: (aqui) => aqui ? {} : { view: 'compare', cmpVista: null, cmpRef: null, pickMode: false, pickDe: null,
      picks: RECORRIDO_EJEMPLO.comparar.map(c => ({ cid: ejemploRec(c), uid: null, key: c + '::base' })) }, pasos: [
    { an: 'main .page-head', k: 'rc_cmp_elegir' },
    { an: '.cmet', k: 'rc_cmp_metodos' },
    { an: '.cpecab, .cmpt thead', k: 'rc_cmp_lado' }] },
  { k: 'tierlist', ir: () => ({ view: 'tierlist', tlPick: null }), pasos: [
    { an: '.tlbar', k: 'rc_tl_listas' },
    { an: '.tierrow .tlchip', k: 'rc_tl_fila' },
    { an: 'main [data-a="tlEditar"]', k: 'rc_tl_editar' }] },
  { k: 'modos', ir: () => ({ view: 'modos' }), pasos: [
    { an: '[data-rec="modos-lista"]', k: 'rc_modos_filtro' },
    { an: '.mod h1', k: 'rc_modos_modo' },
    { an: '#armado > summary', k: 'rc_modos_armado' }] },
  { k: 'objetos', ir: (aqui) => aqui ? {} : { view: 'objetos' }, pasos: [
    { an: '.cucab.juego .cutabs', k: 'rc_obj_tabs', ui: { objTab: 'ctp' } },
    { an: '.objitem', k: 'rc_obj_ctp', ui: { objTab: 'ctp' } },
    { an: '.objpiedras', k: 'rc_obj_iso', ui: { objTab: 'iso' } },
    { an: '.objitem', k: 'rc_obj_odin', ui: { objTab: 'odin' } },
    { an: '[data-rec="em-filtros"]', k: 'rc_obj_emblemas', ui: { objTab: 'emblemas' } },
    { an: '.objnotas', k: 'rc_obj_jarvis', ui: { objTab: 'jarvis' } },
    { an: 'main .glbusca', k: 'rc_cromos_buscar', ui: { objTab: 'cromos', crVista: 'cromos' } },
    { an: '.crfiltros', k: 'rc_cromos_filtros', ui: { objTab: 'cromos', crVista: 'cromos' } },
    { an: '.crcard', k: 'rc_cromos_cromo', ui: { objTab: 'cromos', crVista: 'cromos' } },
    { an: '[data-rec="cr-vista"]', k: 'rc_cromos_col', ui: { objTab: 'cromos', crVista: 'col' } }] },
  { k: 'glosario', ir: () => ({ view: 'glosario' }), pasos: [
    { an: '.gltabs', k: 'rc_gl_tabs' },
    { an: 'main .glbusca .search', k: 'rc_gl_buscar' },
    { an: '.gllista > *', k: 'rc_gl_entrada' }] },
  { k: 'historico', ir: () => ({ view: 'historico' }), pasos: [
    { an: '[data-rec="hi-pj"]', k: 'rc_hi_pj' },
    { an: '[data-rec="hi-tipo"]', k: 'rc_hi_tipo' },
    { an: '.hiversion > summary', k: 'rc_hi_version' }] },
  { k: 'guia', ir: () => ({ view: 'guia', guiaTab: GUIA_CORTA.temas[0].id }), pasos: [
    { an: '.cucab.juego .cutabs', k: 'rc_guia_temas' },
    { an: '[data-rec="guia-marcas"]', k: 'rc_guia_marcas' },
    { an: '.guiair', k: 'rc_guia_ir' }] },
  { k: 'cuenta', ir: () => ({ view: 'cuenta' }), pasos: [
    { an: '.cutabs', k: 'rc_cu_tabs', ui: { cuentaTab: 'resumen' } },
    { an: '.cuhub .puerta', k: 'rc_cu_resumen', ui: { cuentaTab: 'resumen' } },
    { an: '.roslista .rosfila', k: 'rc_cu_roster', ui: { cuentaTab: 'roster' } },
    { an: '.plpasos > .plpaso', k: 'rc_cu_plan', ui: { cuentaTab: 'plan' } },
    { an: 'main .page-head', k: 'rc_cu_equipos', ui: { view: 'teams' } },
    { an: 'main .page-head', k: 'rc_cu_progreso', ui: { cuentaTab: 'progreso' } },
    { an: 'main .page-head', k: 'rc_cu_propios', ui: { cuentaTab: 'propios' } },
    { an: 'main .page-head', k: 'rc_cu_marcas', ui: { cuentaTab: 'marcas' } },
    { an: 'main .page-head', k: 'rc_cu_cromos', ui: { cuentaTab: 'cromos' } },
    { an: '[data-rec="capa-botones"]', k: 'rc_cu_capa', ui: { cuentaTab: 'capa' } }] },
  { k: 'mesa', ir: () => ({ view: 'teams' }), pasos: [
    { an: 'nav.topnav [data-a="mesaToggle"]', k: 'rc_mesa_boton' },
    { an: '.mesa .msslots', k: 'rc_mesa_lugares', ui: { movil: 'mesa' } },
    { an: '[data-rec="mesa-guardar"]', k: 'rc_mesa_guardar', ui: { movil: 'mesa' } }] }
];
/** El tramo del recorrido de una vista. */
function areaDe (view) {
  const k = { roster: 'roster', detail: 'ficha', compare: 'comparativa', tierlist: 'tierlist', modos: 'modos', referencia: 'barra', objetos: 'objetos',
              glosario: 'glosario', historico: 'historico', guia: 'guia', cuenta: 'cuenta', teams: 'cuenta', editor: 'cuenta', settings: 'barra' }[view];
  if (!k) throw new Error('vista sin tramo en el recorrido: ' + view);
  return k;
}
/** La pantalla vuelve a como estaba al empezar el recorrido (antes), que sigue abierto. */
function restaurarUi (antes) {
  const rec = ui.rec;
  for (const k of Object.keys(ui)) if (!(k in antes)) delete ui[k];
  Object.assign(ui, structuredClone(antes));
  ui.rec = rec;
}
/** Arranca los tramos ks, en el orden de RECORRIDO, desde cómo estaba la pantalla al abrir el recorrido. El tramo del área
 *  en la que se estaba muestra lo que había abierto; los demás, su ejemplo. Cada paso lleva la pantalla completa que pide. */
function empezarRecorrido (ks) {
  if (!ui.rec) ui.rec = { antes: structuredClone(ui), y: scrollY };
  restaurarUi(ui.rec.antes);
  const aqui = areaDe(ui.view);
  const pasos = RECORRIDO.filter(tr => ks.includes(tr.k)).flatMap(tr => {
    const base = tr.ir(tr.k === aqui);
    return tr.pasos.map(p => ({ area: tr.k, an: p.an, k: p.k, ui: { focusSearch: false, movil: 'centro', aliados: null, ...base, ...p.ui } }));
  });
  Object.assign(ui.rec, { pasos });
  irAPaso(0);
}
function irAPaso (i) {
  const r = ui.rec;
  r.modo = 'paso'; r.i = i;
  restaurarUi(r.antes);
  Object.assign(ui, r.pasos[i].ui);
  render();
}
/** Lo cierra sin pintar (lo usa «Atrás», que pinta después): la pantalla vuelve a como estaba. Devuelve lo que se cerró. */
function cerrarRecorrido () {
  const r = ui.rec;
  ui.rec = null;
  restaurarUi(r.antes);
  return r;
}
/** Lo cierra: la app vuelve adonde estaba, a la misma altura, y el foco al botón del menú. */
function terminarRecorrido () {
  const r = cerrarRecorrido();
  render();
  window.scrollTo({ top: r.y, behavior: 'instant' });
  document.querySelector('nav.topnav [data-a="menuToggle"]').focus({ preventScroll: true });
}
/** La bienvenida se contesta una vez: empezar u omitir guardan la capa (la marca de que ya no es el primer uso). */
function contestarBienvenida (empezar) {
  ui.bienvenida = false;
  saveUser();
  if (empezar) empezarRecorrido(RECORRIDO.map(tr => tr.k)); else pintarRecorrido();
}
/** La tarjeta: la bienvenida, el selector de áreas o el paso abierto (falta: su elemento no está en la pantalla). */
function tarjetaRecHtml (falta) {
  const r = ui.rec, salir = (a) => `<button class="btn icon sm" data-a="${a}" title="${h(t('rc_salir'))}" aria-label="${h(t('rc_salir'))}">✕</button>`;
  const tarjeta = (cab, titulo, texto, pie) => `<div class="rcard" id="rc-tarjeta" role="dialog" aria-modal="true" aria-labelledby="rc-t" tabindex="-1">
    <div class="rccab">${cab}</div><div class="rctit" id="rc-t">${h(titulo)}</div><p>${h(texto)}</p>
    ${falta ? `<p class="rcfalta">${h(t('rc_no_esta'))}</p>` : ''}<div class="rcpie">${pie}</div></div>`;
  if (!r) return tarjeta(`<span class="rcarea">MFF.ar</span>${salir('recOmitir')}`, t('rc_bienv_t'), t('rc_bienv_x'),
    `<button class="btn sm" data-a="recOmitir">${h(t('rc_bienv_no'))}</button><button class="btn sm primary" data-a="recEmpezar">${h(t('rc_bienv_si'))}</button>`);
  if (r.modo === 'elegir') {
    const aqui = areaDe(r.antes.view);
    return tarjeta(`<span class="rcarea">${h(t('rc_btn'))}</span>${salir('recSalir')}`, t('rc_elegir_t'), t('rc_elegir_x'),
      `<div class="rcareas">${RECORRIDO.map(tr => `<button class="btn sm${tr.k === aqui ? ' on' : ''}" data-a="recArea" data-v="${tr.k}">${h(t('rc_area_' + tr.k))}</button>`).join('')}</div>
      <button class="btn sm primary" data-a="recCompleto">${h(t('rc_completo'))}</button>`);
  }
  const p = r.pasos[r.i], ultimo = r.i === r.pasos.length - 1;
  return tarjeta(`<span class="rcarea">${h(t('rc_area_' + p.area))}</span><span class="rcn">${h(t('rc_paso').replace('{n}', r.i + 1).replace('{m}', r.pasos.length))}</span>${salir('recSalir')}`,
    t(p.k + '_t'), t(p.k + '_x'),
    `<button class="btn sm" data-a="recOtras">${h(t('rc_otras'))}</button><span class="navspace"></span>
     <button class="btn sm" data-a="recAnt" ${r.i === 0 ? 'disabled' : ''}>${h(t('rc_ant'))}</button>
     <button class="btn sm primary" data-a="recSig">${h(t(ultimo ? 'rc_fin' : 'rc_sig'))}</button>`);
}
let REC_ANCLA = null;          // el elemento que señala el paso abierto (null: ninguno a la vista)
/** Pinta el recorrido encima de la app (fuera de #app: render la reemplaza), o lo quita. Lo llama render al terminar. Un
 *  fondo que tapa la página (tocarlo es salir, como en la ventana del «Cómo funciona»), el resaltado del elemento del paso
 *  y la tarjeta al lado (en el celular, la hoja de abajo). Sin elemento a la vista, la tarjeta va sola y lo dice. */
function pintarRecorrido () {
  let capa = document.getElementById('rc-capa');
  const r = ui.rec;
  REC_ANCLA = null;
  if (!r && !ui.bienvenida) { if (capa) capa.remove(); document.body.classList.remove('con-recorrido'); return; }
  const a = document.activeElement, foco = a && a.closest('#rc-tarjeta') ? a.dataset.a : null;
  if (!capa) { capa = document.createElement('div'); capa.id = 'rc-capa'; document.body.appendChild(capa); }
  const el = r && r.modo === 'paso' ? document.querySelector(r.pasos[r.i].an) : null;
  const ancla = el && el.getClientRects().length ? el : null;
  document.body.classList.add('con-recorrido');
  capa.innerHTML = `<div class="rcfondo${ancla ? '' : ' oscuro'}" data-a="${r ? 'recSalir' : 'recOmitir'}"></div>${ancla ? '<div class="rcluz" id="rc-luz"></div>' : ''}`
    + tarjetaRecHtml(r && r.modo === 'paso' && !ancla);
  const tarjeta = document.getElementById('rc-tarjeta');
  if (ancla) { REC_ANCLA = ancla; enfocarAncla(ancla); ubicarRecorrido(); } else tarjeta.classList.add('centro');
  const b = foco && tarjeta.querySelector(`[data-a="${foco}"]:not([disabled])`);
  (b || tarjeta).focus({ preventScroll: true });
}
/** Lleva el elemento del paso a la vista, arriba y debajo de lo que queda fijo (la barra, y la del roster o la cabecera de
 *  la ficha si no es parte de ellas); en la barra misma, solo a lo ancho (en el celular se desplaza). */
function enfocarAncla (el) {
  el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
  const nav = document.querySelector('nav.topnav');
  if (nav.contains(el)) return;
  let arriba = nav.offsetHeight;
  for (const s of document.querySelectorAll('main .fpest')) if (!s.contains(el) && getComputedStyle(s).position === 'sticky') arriba += s.offsetHeight;
  window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - arriba - 16, behavior: 'instant' });
}
/** El resaltado sobre el elemento y la tarjeta junto a él (ubicarFlotante); en el celular la ubica styles.css: abajo, o arriba si
 *  el elemento está en la mitad de abajo (la barra de secciones). */
function ubicarRecorrido () {
  const luz = document.getElementById('rc-luz'), tarjeta = document.getElementById('rc-tarjeta'), r = REC_ANCLA.getBoundingClientRect(), m = 4;
  Object.assign(luz.style, { top: r.top - m + 'px', left: r.left - m + 'px', width: r.width + 2 * m + 'px', height: r.height + 2 * m + 'px' });
  if (matchMedia(AYUDA_CELULAR).matches) { tarjeta.removeAttribute('style'); tarjeta.classList.toggle('arriba', r.top > innerHeight / 2); return; }
  ubicarFlotante(tarjeta, luz.getBoundingClientRect());
}
/** Las teclas mientras está abierto: ← y → pasan de paso, Esc sale (en la bienvenida, es «Ahora no») y Tab no sale de la
 *  tarjeta. */
function teclaRecorrido (e) {
  const r = ui.rec;
  if (e.key === 'Tab') { atraparFoco(e, document.getElementById('rc-tarjeta')); return; }
  if (e.key === 'Escape') { e.preventDefault(); if (r) terminarRecorrido(); else contestarBienvenida(false); return; }
  if (r && r.modo === 'paso' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
    e.preventDefault();
    const i = r.i + (e.key === 'ArrowRight' ? 1 : -1);
    if (i === r.pasos.length) terminarRecorrido(); else if (i >= 0) irAPaso(i);
  }
}

// ============================================================================
// EVENTOS
// ============================================================================
// La ayuda al pasar el mouse (ayudaFlotanteHtml): solo con la ayuda activada y con un mouse (en el celular, el toque abre
// el «Cómo funciona» o, en un stat, el tooltip).
let MOUSE = null;       // dónde está el mouse, para saber al desplazar si sigue sobre lo que muestra el tooltip
document.addEventListener('mousemove', (e) => { MOUSE = [e.clientX, e.clientY]; });
document.addEventListener('mouseover', (e) => {
  MOUSE = [e.clientX, e.clientY];
  if (!U.prefs.ayuda || !matchMedia('(hover: hover)').matches) return;
  const el = e.target.closest('[data-ay]');
  if (el === FLOTA_DE) return;
  if (el) mostrarFlotante(el); else ocultarFlotante();
});
// Si el mouse sale de la ventana desde lo que tiene ayuda, no hay otro mouseover que la oculte.
document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) ocultarFlotante(); });
// Al desplazar o cambiar el tamaño de la ventana, el tooltip sigue a lo suyo si el mouse sigue encima (si no, se va) y los
// «?» abiertos se vuelven a ubicar.
const reubicarAyudas = () => {
  const debajo = MOUSE && document.elementFromPoint(MOUSE[0], MOUSE[1]);
  if (FLOTA_DE && debajo && debajo.closest('[data-ay]') === FLOTA_DE) ubicarFlotante(document.getElementById('flotay'), FLOTA_DE.getBoundingClientRect());
  else ocultarFlotante();
  document.querySelectorAll('details.ayuda[open]').forEach(ubicarAyuda);
  if (REC_ANCLA) ubicarRecorrido();
};
document.addEventListener('scroll', reubicarAyudas, true);
window.addEventListener('resize', reubicarAyudas);
// El «?» se ubica al abrirse (el evento toggle no burbujea: se escucha en la captura).
document.addEventListener('toggle', (e) => { if (e.target.matches && e.target.matches('details.ayuda') && e.target.open) ubicarAyuda(e.target); }, true);
/** Lo que lleva data-a sin ser una acción de clic: el destino de soltar de las tier lists (lo atiende 'drop') y el cuerpo
 *  de las ventanas modales (un clic adentro no llega al fondo, que las cierra). */
const CLIC_SIN_ACCION = new Set(['drop', 'aliadosModal', 'tlModal']);
document.addEventListener('click', (e) => {
  // Con el «Cómo funciona» de una skill abierto, tocar afuera (el fondo de la ventana modal) lo cierra. Si el
  // foco no quedó en otra cosa, vuelve a lo que lo abrió.
  if (ui.tip && !e.target.closest('#skpop')) cerrarTip(document.activeElement === document.body);
  // En el celular, tocar un stat con ayuda (no es un botón) muestra su tooltip; otro toque lo cierra.
  if (U.prefs.ayuda && !matchMedia('(hover: hover)').matches) {
    const st = e.target.closest('[data-ay="stat"]');
    if (st && st !== FLOTA_DE) mostrarFlotante(st); else ocultarFlotante();
  }
  if (!e.target.closest('.busca')) { const sug = $('#sug'); if (sug) sug.innerHTML = ''; }
  const el = e.target.closest('[data-a]'); if (!el) return;
  // Un «?» o un «≠» (ayudaHtml, dudaHtml) se abre solo: no hace lo de lo que lo contiene (la cabecera de una skill abre
  // su «Cómo funciona»).
  const ay = e.target.closest('details.ayuda'); if (ay && !ay.contains(el)) return;
  const a = el.getAttribute('data-a'), d = el.dataset;
  const P = U.prefs;
  if (ui.menu && !e.target.closest('#navmenu, [data-a="menuToggle"]')) { ui.menu = false; $('#navmenu').hidden = true; }
  if (/^go/.test(a) || a === 'back') ui.movil = 'centro';   // ir a otra sección muestra la sección (ventana angosta)
  switch (a) {
    case 'back': {
      const ant = lugarAnterior();
      if (ant && ant.view === 'roster') { history.back(); break; }
      ui.view = 'roster'; ui.charId = null; ui.focusSearch = false; render(); break; }
    case 'atras': history.back(); break;
    case 'lang': LANG = U.prefs.lang = (LANG === 'es' ? 'en' : 'es'); commit(); break;
    case 'ayudaToggle': U.prefs.ayuda = !U.prefs.ayuda; ocultarFlotante(); commit(); break;
    // El recorrido (RECORRIDO): el botón arranca el tramo del área en la que se está.
    case 'menuToggle': ui.menu = !ui.menu; $('#navmenu').hidden = !ui.menu; el.setAttribute('aria-expanded', ui.menu); break;
    case 'recorrido': ui.menu = false; empezarRecorrido([areaDe(ui.view)]); break;
    case 'recSig': if (ui.rec.i === ui.rec.pasos.length - 1) terminarRecorrido(); else irAPaso(ui.rec.i + 1); break;
    case 'recAnt': irAPaso(ui.rec.i - 1); break;
    case 'recSalir': terminarRecorrido(); break;
    case 'recOtras': ui.rec.modo = 'elegir'; pintarRecorrido(); break;
    case 'recArea': empezarRecorrido([d.v]); break;
    case 'recCompleto': empezarRecorrido(RECORRIDO.map(tr => tr.k)); break;
    case 'recEmpezar': contestarBienvenida(true); break;
    case 'recOmitir': contestarBienvenida(false); break;
    case 'toggleFilters': P.filtersOpen = !P.filtersOpen; commit(); break;
    case 'clearFilters': P.filters = { c:[], r:[], t:[], f:[], ins:[], race:[], origin:[], ab:[], lid:[], sop:[], art:[] };
      P.flags = { t4:false, trans:false, nuevo:false }; P.kind = 'todo'; P.objetivo = ''; P.atributo = '';
      P.para = ''; P.restr = '';
      ui.search = ''; ui.page = 0; commit(); break;
    case 'filter': { const cur = P.filters[d.cat];
      P.filters[d.cat] = cur.includes(d.v) ? cur.filter(x => x !== d.v) : cur.concat(d.v);
      ui.page = 0; commit(); break; }
    case 'flag': P.flags[d.v] = !P.flags[d.v]; ui.page = 0; commit(); break;
    case 'paraQuitar': P.para = ''; ui.page = 0; commit(); break;
    case 'paraVer': { const v = variant(ui.charId, ui.uniformId), cats = categoriasQueSirven(v);
      P.filters.lid = d.tipo === 'lid' ? cats : []; P.filters.sop = d.tipo === 'sop' ? cats : [];
      // La búsqueda se vacía: casi siempre es la que se usó para llegar a este personaje.
      P.para = v.key; P.restr = ''; P.filtersOpen = true; ui.search = '';
      ui.view = 'roster'; ui.charId = null; ui.page = 0; commit(); window.scrollTo({ top: 0, behavior: 'instant' }); break; }
    case 'view': P.view = d.v; ui.page = 0; commit(); break;
    case 'kind': P.kind = d.v; ui.page = 0; commit(); break;
    case 'dir': P.dir = -P.dir; commit(); break;
    case 'page': ui.page = parseInt(d.p, 10); render(); window.scrollTo({top:0,behavior:'smooth'}); break;
    case 'pickMode': ui.pickMode = !ui.pickMode; ui.pickDe = null; ui.avisoPick = null; ui.view = 'roster'; render(); break;
    // «+ Comparar esta versión» la suma y lleva al roster a elegir las otras; las elegidas se ven en la mesa.
    case 'pick': case 'pickThis': {
      e.stopPropagation();
      togglePick(d.cid, d.uid || null);
      if (a === 'pickThis') { ui.pickMode = true; ui.pickDe = d.cid; ui.page = 0; ui.view = 'roster'; }
      render(); break; }
    case 'unpick': { const key = d.cid + '::' + (d.uid || 'base');
      ui.picks = ui.picks.filter(p => p.key !== key); ui.avisoPick = null;
      if (ui.picks.length < 2 && ui.view === 'compare') ui.view = 'roster';
      render(); break; }
    case 'goCompare': ui.cmpVista = null; ui.cmpRef = null; ui.view = 'compare'; ui.avisoPick = null; render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
    case 'open': {
      ui.tlPick = null; ui.aliados = null;
      if (ui.pickMode) { togglePick(d.cid, d.uid || null); render(); break; }
      abrirFicha(d.cid, d.uid); break; }
    case 'fichaVecina': abrirFicha(d.cid, d.uid); break;
    // Desde el «Por qué» de una tarjeta de equipo: la skill (o el artefacto) en la ficha de quien la da.
    case 'irSkill': ui.entradaNueva = true; ui.fichaTab = d.tab; abrirFicha(d.cid, d.uid); resaltar(d.ancla); break;
    case 'uniform': ui.uniformId = d.uid; ui.eqPagina = 0; render(); break;
    case 'fichaTab': ui.fichaTab = d.v; render(); irA('fcuerpo'); break;
    // Del kit de un vistazo al detalle de esa skill, más abajo.
    case 'kitIr': resaltar(d.ancla); break;
    // Seleccionar texto de una skill no abre su «Cómo funciona».
    case 'skTip': { const si = +d.si, ti = d.st == null ? null : +d.st, fi = d.fx == null ? null : +d.fx;
      if (getSelection().toString()) break;
      ocultarFlotante(); abrirTip(d.k, si, ti, fi); break; }
    case 'tipCerrar': cerrarTip(true); break;
    // La ventana del «Por qué» de una tarjeta de equipo: arranca en el personaje de la ficha.
    case 'pqAbrir': abrirPq({ id: d.pq, charId: ui.charId, uid: ui.uniformId, tab: null, y: 0 }); break;
    case 'pqTab': elegirTabPq(+d.i); break;
    case 'pqCerrar': cerrarPq(true); break;
    case 'verAliados': { const tg = parseInt(d.tg, 10); ui.aliados = { r: grupoDe(tg), tg }; render(); break; }
    case 'verGrupo': ui.aliados = { r: d.r.split('|'), tg: null }; render(); break;
    case 'aliadosCerrar': ui.aliados = null; render(); break;

    case 'goTier': ui.view = 'tierlist'; render(); break;
    // «Mi cuenta» de la barra abre siempre su resumen; a cada apartado se va desde ahí o desde la sub-barra.
    case 'goCuenta': ui.view = 'cuenta'; ui.cuentaTab = 'resumen'; render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
    case 'cuentaTab': ui.view = 'cuenta'; ui.cuentaTab = d.v; render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
    // Mi cuenta › A quién tenés: un toque marca la categoría (el paso de la hoja de ruta); el de la que ya tiene no cambia un paso
    // intermedio (Nv. 70) que se marcó en la ficha; «No» lo saca de tu roster, con su uniforme.
    case 'rosPaso': if (!d.v) { delete U.ruta[d.cid]; delete U.uniforme[d.cid]; }
      else if (TOQUE_DE[U.ruta[d.cid]] !== d.v) U.ruta[d.cid] = d.v;
      ui.focusSearch = false; saveUser(); render(); break;
    case 'rosTen': ui.rosTen = d.v; ui.focusSearch = false; render(); break;
    // El planificador: lo que cambia el caso (modo, dificultad, jefe, fases, día) suelta al que pega y a los que se suman.
    case 'irPlan': ui.view = 'cuenta'; ui.cuentaTab = 'plan'; if (ui.plan.modo !== d.v) planCambia({ modo: d.v }); render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
    case 'planModoJuego': planCambia({ modo: d.v }); render(); break;
    case 'planOrden': ui.plan.orden = d.v; render(); break;
    case 'planPega': ui.plan.pega = ui.plan.pega === d.key ? null : d.key; ui.plan.con = []; render(); break;
    case 'planCon': { const P = ui.plan; P.con = P.con.includes(d.key) ? P.con.filter(k => k !== d.key) : P.con.concat(d.key); render(); break; }
    case 'planUsado': { const P = ui.plan, cid = d.cid, sale = (k) => k.split('::')[0] === cid;
      P.usados[P.modo].push(cid); if (P.pega && sale(P.pega)) { P.pega = null; P.con = []; } P.con = P.con.filter(k => !sale(k)); render(); break; }
    case 'planDevolver': ui.plan.usados[ui.plan.modo] = ui.plan.usados[ui.plan.modo].filter(c => c !== d.cid); render(); break;
    case 'planMesa': planEnMesa(); saveUser(); render(); break;
    case 'mesaToggle': U.prefs.mesa = !U.prefs.mesa; commit(); break;
    // Abre la ficha de un personaje en una pestaña (desde Mi cuenta: su progreso, sus skills marcadas).
    case 'abrirEn': ui.fichaTab = d.tab; abrirFicha(d.cid, d.uid || null); break;
    case 'goModos': ui.view = 'modos'; render(); break;
    // Desde el Histórico: Modos con ese modo abierto, a la vista.
    case 'verModo': ui.view = 'modos'; ui.modoAbierto = d.id; ui.movil = 'centro'; render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
    case 'goReferencia': ui.view = 'referencia'; ui.focusSearch = false; render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
    case 'goGlosario': ui.view = 'glosario'; ui.focusSearch = false; render(); break;
    case 'goObjetos': ui.view = 'objetos'; ui.objVer = null; ui.focusSearch = false; ui.crAviso = null; render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
    case 'objTab': ui.objTab = d.v; ui.objVer = null; ui.focusSearch = false; ui.crAviso = null; render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
    case 'obFiltro': if (!OB_FILTROS.includes(d.k)) throw new Error('filtro de Objetos desconocido: ' + d.k);
      if (el.tagName !== 'SELECT') { ui[d.k] = d.v; ui.focusSearch = false; render(); } break;
    case 'verObj': verObjeto(d.tab, d.id); break;
    case 'crTipo': ui.crTipo = d.v; render(); break;
    case 'crPrem': ui.crPrem = d.v; render(); break;
    case 'crCal': ui.crCal = +d.v; render(); break;
    case 'crVista': ui.crVista = d.v; ui.objVer = null; ui.focusSearch = false; render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
    case 'crVerCol': Object.assign(ui, { crVista: 'col', objVer: d.id, focusSearch: false }); render(); irAObjeto(d.id); break;
    // Desde Mi cuenta › Cromos: la pestaña Cromos de Objetos.
    case 'goCromos': Object.assign(ui, { view: 'objetos', objTab: 'cromos', objVer: null, crVista: 'cromos', crAviso: null, focusSearch: false });
      render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
    case 'crAct': ui.crAct = d.v; render(); break;
    case 'crModo': ui.crModo = d.v; render(); break;
    case 'crMazo': cromoEnMazo(d.id, +d.m); saveUser(); render(); break;
    case 'crQuitar': U.cromos.mazos[+d.m].splice(+d.l, 1); saveUser(); render(); break;
    case 'crVer': e.preventDefault(); Object.assign(ui, { view: 'objetos', objTab: 'cromos', objVer: null, crVista: 'cromos', crBusca: '', crTipo: '',
      crPrem: '', crCol: '', crStat: '', crAct: '', crAviso: null, focusSearch: false });
      render(); irACromo(d.id); break;
    case 'goGuia': ui.view = 'guia'; render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
    case 'guiaTab': ui.guiaTab = d.v; render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
    case 'guiaIr': irDesdeGuia(JSON.parse(d.ir)); break;
    case 'goHistorico': ui.view = 'historico'; ui.hiPj = d.cid || ''; ui.hiN = 20; render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
    case 'hiTipo': ui.hiTipo = d.v; ui.hiN = 20; render(); break;
    case 'hiMas': ui.hiN += 20; render(); break;
    case 'irGlos': e.preventDefault(); irAGlosario(d.v); break;
    case 'modoAbrir': ui.modoAbierto = d.id; render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
    case 'abxDia': ui.abxDia = parseInt(d.v, 10); render(); break;
    case 'verLista': ui.view = 'tierlist'; ui.tierList = d.id; render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
    case 'irArmadoModos': e.preventDefault(); ui.view = 'modos'; render(); abrirDetalle('armado'); break;
    // De la cabecera de la ficha al detalle, plegado en el Resumen.
    case 'verDetalle': ui.fichaTab = 'resumen'; render(); abrirDetalle(d.id); break;
    case 'artEst': ui.artEst = d.v; render(); break;
    case 'irVerif': e.preventDefault(); ui.fichaTab = 'fuentes'; render(); irA('fcuerpo'); break;
    case 'ruta': if (d.v) U.ruta[d.cid] = d.v; else delete U.ruta[d.cid]; commit(); break;
    case 'pickList': ui.tierList = d.id; render(); break;
    case 'addList': { const name = ui.newListName.trim(); if (!name) break;
      const id = 'mia-' + Date.now();
      U.lists.push({ id, name, kind: ui.newListKind, rows: filasDePlantilla(ui.newListTpl) });
      ui.newListName = ''; ui.tierList = id; ui.editRows = false; commit(); break; }
    case 'dupList': { const orig = listById(d.id); if (!orig) break;
      const id = 'mia-' + Date.now();
      // Copia filas y ubicaciones efectivas (las de la fuente con tus cambios encima).
      U.lists.push({ id, name: listName(orig) + ' ' + t('tl_copy_suffix'), rows: rowsOf(orig).map(r => ({ id: r.id, label: r.label })) });
      U.assign[id] = JSON.parse(JSON.stringify(assignOf(orig.id)));
      ui.tierList = id; commit(); break; }
    case 'editRows': ui.editRows = !ui.editRows; render(); break;
    case 'tlEditar': ui.tlEditar = !ui.tlEditar; ui.tlPick = null; ui.editRows = false; render(); break;
    // Desde Mi cuenta: las tier lists, listas para editar, en la primera propia si hay.
    case 'cuentaListas': ui.view = 'tierlist'; ui.tlEditar = true; if (U.lists.length) ui.tierList = U.lists[0].id; render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
    case 'rowAdd': { const l = U.lists.find(x => x.id === ui.tierList); if (!l) break;
      l.rows.push({ id: 'f-' + Date.now(), label: t('tp_new_row') }); commit(); break; }
    case 'rowMove': { const l = U.lists.find(x => x.id === ui.tierList); if (!l) break;
      const i = l.rows.findIndex(r => r.id === d.row), j = i + parseInt(d.dir, 10);
      if (i < 0 || j < 0 || j >= l.rows.length) break;
      [l.rows[i], l.rows[j]] = [l.rows[j], l.rows[i]];
      // Las filas de cada entrada se guardan en el orden de la lista: se reordenan.
      const orden = l.rows.map(r => r.id);
      Object.values(U.assign[l.id] || {}).forEach(fs => { if (fs) fs.sort((x, y) => orden.indexOf(x) - orden.indexOf(y)); });
      commit(); break; }
    case 'rowDel': { const l = U.lists.find(x => x.id === ui.tierList); if (!l || l.rows.length < 2) break;
      const mias = U.assign[l.id] || {};
      const n = Object.values(mias).filter(fs => fs && fs.includes(d.row)).length;
      if (n && !confirm(t('tl_row_del_confirm').replace('{n}', n))) break;
      l.rows = l.rows.filter(r => r.id !== d.row);
      for (const k in mias) {
        if (!mias[k]) continue;
        mias[k] = mias[k].filter(r => r !== d.row);
        if (!mias[k].length) delete mias[k];
      }
      commit(); break; }
    case 'removeList': { if (!confirm(t('tl_confirm_del'))) break;
      U.lists = U.lists.filter(l => l.id !== d.id); delete U.assign[d.id];
      ui.tierList = (LISTS[0] || {}).id || ''; commit(); break; }
    case 'resetList': delete U.assign[d.id]; commit(); break;
    case 'togglePool': ui.poolOpen = !ui.poolOpen; render(); break;
    case 'unassign': e.stopPropagation();
      setFilas(ui.tierList, d.key, filasDe(ui.tierList, d.key).filter(r => r !== d.row)); break;
    case 'tlAbrir': ui.tlPick = d.key; render(); break;
    case 'tlCerrar': ui.tlPick = null; render(); break;

    case 'goTeams': ui.view = 'teams'; render(); break;
    case 'eqIncluir': ui.eqExcluir = ui.eqExcluir.filter(c => c !== d.cid); ui.eqPagina = 0; render(); break;
    // Descartar y restaurar no cambian los datos del juego: sin rebuild(), la consulta queda.
    case 'descartar': if (!estaDescartado(d.c.split(','))) U.descartados.unshift(trioDe(d.c.split(','))); saveUser(); render(); break;
    case 'restaurar': { const k = trioDe(d.c.split(',')).join('|');
      U.descartados = U.descartados.filter(x => x.join('|') !== k); saveUser(); render(); break; }
    case 'eqVerDescartados': ui.eqVerDescartados = !ui.eqVerDescartados; ui.eqPagina = 0; render(); break;
    case 'eqPagina': ui.eqPagina = parseInt(d.p, 10); render(); irA('combos'); break;
    // ★ no cambia los datos del juego: se guarda sin rebuild() para no rehacer la consulta. Guarda el
    // contexto del orden en que se marcó (PvP, PvE o ninguno): su tarjeta lo usa para el C.T.P.
    case 'favorito': { const keys = d.m.split(','), c = claveFavorito(keys);
      const i = U.favoritos.findIndex(f => claveFavorito(f.members) === c);
      if (i > -1) U.favoritos.splice(i, 1); else U.favoritos.unshift({ id: 'fav-' + Date.now(), members: keys, ctx: contextoOrden() });
      saveUser(); render(); break; }
    // «Llevar a la mesa» (combinaciones, favoritos, tus equipos): el equipo reemplaza lo que había en la mesa, con su
    // líder primero, su modo y su nombre. No cambia de sección: la mesa está a la vista.
    case 'teamDesde': U.mesa.members = d.m.split(','); U.mesa.modeId = d.modo || ''; U.mesa.name = d.nombre || '';
      U.prefs.mesa = true; ui.avisoMesa = null; if (ui.movil !== 'centro') ui.movil = 'mesa'; saveUser(); render(); break;
    case 'mesaPoner': ponerEnMesa(d.key); saveUser(); render(); break;
    case 'mesaQuitar': U.mesa.members = U.mesa.members.filter(k => k !== d.key); ui.avisoMesa = null; saveUser(); render(); break;
    case 'mesaLider': U.mesa.members = [d.key].concat(U.mesa.members.filter(k => k !== d.key)); saveUser(); render(); break;
    case 'mesaVaciar': U.mesa.members = []; U.mesa.name = ''; ui.avisoMesa = null; saveUser(); render(); break;
    // Se guarda en orden canónico (el que lo muestra va con su líder primero): el mismo equipo es uno solo. Si ya está
    // guardado con ese modo, no se repite y se dice.
    case 'mesaGuardar': { const m = U.mesa, max = tamModo(m.modeId);
      if (m.members.length < 2) { ui.avisoMesa = { txt: t('ms_pocos') }; render(); break; }
      if (m.members.length > max || integrantes(m.members).faltan.length) break;
      const members = m.members.slice().sort(), modeId = m.modeId || '', lider = m.members[0];
      const ya = U.teams.find(x => x.modeId === modeId && x.lider === lider && x.members.join('|') === members.join('|'));
      if (ya) { ui.avisoMesa = { txt: t('tm_ya_esta').replace('{e}', ya.name) }; render(); break; }
      const nombre = m.name || mesaVs().map(fullLabel).join(' + ');
      U.teams.unshift({ id: 'eq-' + Date.now(), name: nombre, members, lider, reason: '', modeId });
      ui.avisoMesa = { txt: t('ms_guardado').replace('{e}', nombre), ok: true }; commit(); break; }
    case 'glTab': ui.glTab = d.v; render(); break;
    case 'cmpVista': ui.cmpVista = d.v; render(); break;
    case 'cmpRef': ui.cmpRef = d.key; render(); break;
    // Desde la ficha: sus versiones (la que se ve, de referencia, y las más nuevas hasta MAX_COMPARAR), skill por skill.
    case 'cmpVersiones': { const v = variant(d.cid, d.uid || null);
      const otras = otrasVersiones(v).sort((a, b) => SORTS.lanz.get(a) - SORTS.lanz.get(b));
      ui.picks = [v].concat(otras.slice(0, MAX_COMPARAR - 1)).map(x => ({ cid: x.cid, uid: x.uid, key: x.key }));
      ui.cmpRef = v.key; ui.cmpVista = 'kit'; ui.pickMode = false; ui.pickDe = null; ui.avisoPick = null;
      ui.view = 'compare'; render(); window.scrollTo({ top: 0, behavior: 'instant' }); break; }
    case 'cmpDestino': ui.cmpDestino = d.v; render(); break;
    case 'cmpTextos': ui.cmpTextos = ui.cmpTextos.includes(d.v) ? ui.cmpTextos.filter(x => x !== d.v) : ui.cmpTextos.concat(d.v); render(); break;
    case 'plFiltros': ui.plFiltros = !ui.plFiltros; render(); break;
    case 'movil': ui.movil = d.v; render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
    case 'teamRemove': U.teams = U.teams.filter(x => x.id !== d.id); commit(); break;

    case 'goEditor': ui.view = 'editor'; ui.edId = null; ui.edStep = 0; ui.edDraft = blankDraft(); render(); break;
    case 'edit': { ui.view = 'editor'; ui.edId = d.cid; ui.edStep = 0;
      ui.edDraft = JSON.parse(JSON.stringify(CHAR_BY_ID[d.cid])); render(); break; }
    case 'edStep': ui.edStep = parseInt(d.i, 10); render(); break;
    case 'edPrev': ui.edStep = Math.max(0, ui.edStep - 1); render(); break;
    case 'edNext': ui.edStep = Math.min(2, ui.edStep + 1); render(); break;
    case 'edPick': { const f = d.f, v = d.v, dr = ui.edDraft;
      if (d.multi === '1') { const i = dr[f].indexOf(v); if (i > -1) dr[f].splice(i, 1); else dr[f].push(v); }
      else dr[f] = v;
      render(); break; }
    case 'edUniAdd': ui.edDraft.uniforms.push({ id:'u-' + Date.now(), name:'', tier:'T2', cost:'', striker:4 }); render(); break;
    case 'edUniDel': ui.edDraft.uniforms.splice(parseInt(d.i, 10), 1); render(); break;
    case 'edRevert': delete U.ediciones[ui.edId]; ui.view = 'detail'; ui.charId = ui.edId; ui.edId = null; commit(); break;
    case 'edSave': { const dr = ui.edDraft;
      if (!dr.name.trim()) { alert(t('ed_need_name')); break; }
      const id = ui.edId || ('mio-' + dr.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now());
      const ch = Object.assign({}, dr, { id, uniforms: dr.uniforms.map((u, i) => Object.assign({}, u, { id: u.id || id + '-u' + i })) });
      const seed = CHARS_SEED.find(c => c.id === ui.edId);
      if (seed) { const e = edicionDe(seed, ch); if (e) U.ediciones[id] = e; else delete U.ediciones[id]; }
      else if (ui.edId) U.charNew = U.charNew.map(c => c.id === id ? ch : c);
      else U.charNew.unshift(ch);
      ui.view = 'detail'; ui.charId = id; ui.uniformId = 'base'; ui.edId = null; commit(); break; }

    case 'marcarModo': ui.marcando = !ui.marcando; if (ui.marcando) ui.fichaTab = 'skills'; render(); break;
    case 'goSettings': ui.menu = false; ui.view = 'settings'; render(); break;
    case 'buscarNovedades': buscarNovedades(); break;
    case 'reintentarDatos': arrancarTarea('datos', '/api/datos/actualizar'); break;
    case 'reintentarImagenes': arrancarTarea('imagenes', '/api/imagenes/bajar'); break;
    case 'actualizarApp': actualizarApp(); break;
    case 'usarDatos': location.reload(); break;
    case 'avisosToggle':
      PANEL_AVISOS.abierto = !PANEL_AVISOS.abierto; pintarAvisos();
      if (PANEL_AVISOS.abierto) $('#avisos').scrollIntoView({ block: 'nearest' });   // la página puede estar desplazada
      break;
    case 'ocultarDireccion': ui.avisoDireccion = null; pintarAvisos(); break;
    case 'ocultarAviso': NOV.oculto = true; pintarAvisos(); break;
    case 'modeAdd': U.modes.push({ id:'modo-' + Date.now(), name:t('st_new_mode'), teamSize:3 }); commit(); break;
    case 'modeDel': U.modes.splice(parseInt(d.i, 10), 1); commit(); break;
    case 'clearImg': delete U.images[d.img]; commit(); break;
    case 'resetUser': if (confirm(t('st_confirm_reset'))) reemplazarCapa(blankUser()); break;
    case 'reintentarGuardado': saveUser(); pintarAvisos(); break;
    case 'exportUser': download('mff-mi-capa.json', JSON.stringify(U, null, 2), 'application/json'); break;
    case 'exportCsv': exportCsv(); break;
    // Una acción sin caso acá es un error (ignorarla sería silencioso). No lo son las de los campos
    // (los atienden 'input' y 'change') ni CLIC_SIN_ACCION.
    default:
      if (el.matches('input, select, textarea') || CLIC_SIN_ACCION.has(a)) break;
      throw new Error('clic con una acción que la app no atiende: ' + a);
  }
});

document.addEventListener('input', (e) => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.getAttribute('data-a'), d = el.dataset;
  if (a === 'search') { ui.search = el.value; ui.page = 0; ui.focusSearch = true; render(); return; }
  if (a === 'buscar') { $('#sug').innerHTML = sugerenciasHtml(el.value); return; }
  if (a === 'glBusca') { ui.glBusca = el.value; ui.focusSearch = true; render(); return; }
  if (a === 'crBusca') { ui.crBusca = el.value; ui.focusSearch = true; render(); return; }
  if (OB_BUSCAS.includes(a)) { ui[a] = el.value; ui.focusSearch = true; render(); return; }
  if (a === 'newListName') { ui.newListName = el.value; return; }
  if (a === 'rowLabel') { const l = U.lists.find(x => x.id === ui.tierList); const r = l && l.rows.find(x => x.id === d.row);
    if (r) { r.label = el.value; saveUser(); } return; }
  if (a === 'listName') { const l = U.lists.find(x => x.id === d.id); if (l) { l.name = el.value; saveUser(); } return; }
  if (a === 'poolSearch') { ui.poolSearch = el.value; render(); $('[data-a="poolSearch"]')?.focus(); return; }
  if (a === 'mesaNombre') { U.mesa.name = el.value; saveUser(); return; }
  if (a === 'edField') { ui.edDraft[d.f] = el.value; return; }
  if (a === 'edUni') { ui.edDraft.uniforms[d.i][d.f] = el.value; return; }
  if (a === 'modeName') { U.modes[d.i].name = el.value; saveUser(); return; }
  if (a === 'modeSize') { U.modes[d.i].teamSize = Math.max(1, parseInt(el.value, 10) || 3); saveUser(); return; }
  if (a === 'tope') {
    const mis = U.topes[d.cid] = U.topes[d.cid] || {}, x = mis[d.k] = mis[d.k] || {};
    const n = parseFloat(el.value);
    if (el.value.trim() === '' || isNaN(n)) delete x[d.f]; else x[d.f] = n;
    if (!Object.keys(x).length) delete mis[d.k];
    if (!Object.keys(mis).length) delete U.topes[d.cid];
    saveUser();
    const it = GUIA.topes.items.find(i => i.stats.includes(d.k));
    const celda = document.querySelector(`[data-estado="${d.k}"]`);
    if (celda) celda.innerHTML = estadoTope(d.cid, d.k, it.tope);
    return; }
});

document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.getAttribute('data-a'), d = el.dataset;
  if (a === 'sort') { U.prefs.sort = el.value; commit(); return; }
  if (a === 'newListTpl') { ui.newListTpl = el.value; return; }
  if (a === 'newListKind') { ui.newListKind = el.value; return; }
  if (a === 'modoSel') { ui.modoAbierto = el.value; render(); return; }
  if (a === 'listaSel') { if (el.value) { ui.tierList = el.value; render(); } return; }
  if (a === 'kitCon') { ui.kitCon = el.value || null; render(); return; }
  if (a === 'eqOrden') { ui.eqOrden = el.value; ui.eqPagina = 0; render(); return; }
  if (a === 'eqCon') { ui.eqCon = el.value; ui.eqPagina = 0; render(); return; }
  if (a === 'hiPj') { ui.hiPj = el.value; ui.hiN = 20; render(); return; }
  if (a === 'crStat') { ui.crStat = el.value; ui.focusSearch = false; render(); return; }
  if (a === 'crCol') { ui.crCol = el.value; ui.focusSearch = false; render(); return; }
  if (a === 'obFiltro') { if (!OB_FILTROS.includes(d.k)) throw new Error('filtro de Objetos desconocido: ' + d.k);
    ui[d.k] = el.value; ui.focusSearch = false; render(); return; }
  // Mi cuenta › Cromos: poner un cromo en el primer lugar libre de un mazo y anotar la opción de un grado (vacío: sin anotar).
  if (a === 'crPoner') { cromoEnMazo(el.value, +d.m); saveUser(); render(); return; }
  if (a === 'crCalMazo') { const x = U.cromos.mazos[+d.m][+d.l];
    if (el.value) x.cal = +el.value; else delete x.cal;
    saveUser(); render(); return; }
  if (a === 'crOp') { const op = U.cromos.mazos[+d.m][+d.l].op;
    if (el.value) op[d.g] = el.value; else delete op[d.g];
    saveUser(); render(); return; }
  if (a === 'eqExcluir') { if (el.value) ui.eqExcluir = ui.eqExcluir.concat(el.value); ui.eqPagina = 0; render(); return; }
  if (a === 'eqCobertura') { ui.eqCobertura = COBERTURA.map(g => g.k).filter(k => k === d.g ? el.checked : ui.eqCobertura.includes(k));
    ui.eqPagina = 0; render(); return; }
  if (a === 'eqUltimo') { ui.eqUltimo = el.checked; ui.eqPagina = 0; render(); return; }
  if (a === 'cmpIguales') { ui.cmpIguales = el.checked; render(); return; }
  if (a === 'cmpCambios') { ui.cmpCambios = el.checked; render(); return; }
  // Una columna de la comparativa pasa a otra versión del mismo personaje (y sigue siendo la referencia, si lo era).
  if (a === 'cmpVersion') { const i = ui.picks.findIndex(x => x.key === d.key), cid = ui.picks[i].cid, uid = el.value === 'base' ? null : el.value;
    const key = cid + '::' + (uid || 'base');
    if (ui.cmpRef === d.key) ui.cmpRef = key;
    ui.picks[i] = { cid, uid, key }; render(); return; }
  if (a === 'cmpSolos') { ui.cmpSolos = el.checked; render(); return; }
  if (a === 'rowLabel' || a === 'listName') { rebuild(); render(); return; }
  if (a === 'refList') { U.prefs.refList = el.value; commit(); return; }
  if (a === 'objetivo') { U.prefs.objetivo = el.value; ui.page = 0; commit(); return; }
  if (a === 'atributo') { U.prefs.atributo = el.value; ui.page = 0; commit(); return; }
  if (a === 'restr') { U.prefs.restr = el.value; ui.page = 0; commit(); return; }
  // Un modo más chico que el equipo no le saca a nadie: la mesa dice cuántos sobran y no guarda hasta que se quiten.
  if (a === 'teamLider') { U.teams.find(x => x.id === d.id).lider = el.value; ui.avisoLideres = null; commit(); return; }
  if (a === 'rosUni') { if (el.value) U.uniforme[d.cid] = el.value; else delete U.uniforme[d.cid]; saveUser(); render(); return; }
  if (a === 'planDif') { planCambia({ dif: el.value, jefe: null, fase: 0 }); render(); return; }
  if (a === 'planJefe') { planCambia({ jefe: el.value, fase: 0 }); render(); return; }
  if (a === 'planFase') { planCambia({ fase: parseInt(el.value, 10) }); render(); return; }
  if (a === 'planDia') { planCambia({ abDia: parseInt(el.value, 10), abModo: '' }); render(); return; }
  if (a === 'planModo') { planCambia({ abModo: el.value }); render(); return; }
  if (a === 'mesaModo') { U.mesa.modeId = el.value; ui.avisoMesa = null; saveUser(); render(); return; }
  if (a === 'mesaDia') { U.mesa.abxDia = parseInt(el.value, 10); U.mesa.abxDif = ''; saveUser(); render(); return; }
  if (a === 'mesaDif') { U.mesa.abxDif = el.value; saveUser(); render(); return; }
  if (a === 'edUni') { ui.edDraft.uniforms[d.i][d.f] = el.value; return; }
  if (a === 'marca') { marcar(d.p, d.sl, d.k, el.checked); return; }
  if (a === 'tlFila') { const actuales = filasDe(ui.tierList, ui.tlPick);
    setFilas(ui.tierList, ui.tlPick, el.checked ? actuales.concat(d.row) : actuales.filter(r => r !== d.row)); return; }
  if (a === 'upload') { const f = el.files[0]; if (f) readFile(f, url => {
    if (!IMAGEN_CAPA.test(url)) { alert(t('st_no_imagen')); return; }
    U.images[d.img] = url; commit(); }); return; }
  // El campo se vacía al leer: si la capa no entra, elegir otra vez el mismo archivo (ya corregido) vuelve a disparar el cambio.
  if (a === 'importUser') { const f = el.files[0]; if (!f) return;
    el.value = '';
    const r = new FileReader();
    r.onload = () => { try {
      const nueva = capaImportada(r.result);
      if (confirm(t('st_confirm_import').replace('{a}', resumenCapa(U)).replace('{b}', resumenCapa(nueva)))) reemplazarCapa(nueva); }
                       catch (err) { alert(t('st_bad_import') + err.message); } };
    r.readAsText(f); return; }
});

// arrastrar y soltar en las tier lists: arrastrar mueve la entrada desde la fila de la
// que sale (las otras filas en las que esté no cambian); para sumarla a otra fila sin
// sacarla de esta está el selector que se abre al tocarla.
document.addEventListener('dragstart', (e) => {
  const el = e.target.closest('[draggable="true"][data-key]'); if (!el) return;
  ui.dragKey = el.dataset.key; ui.dragFrom = el.dataset.from || '';
  e.dataTransfer.setData('text/plain', el.dataset.key); e.dataTransfer.effectAllowed = 'move';
});
document.addEventListener('dragover', (e) => {
  const z = e.target.closest('[data-a="drop"]'); if (!z) return;
  e.preventDefault(); z.closest('.tierrow')?.classList.add('over');
});
document.addEventListener('dragleave', (e) => { e.target.closest('[data-a="drop"]')?.closest('.tierrow')?.classList.remove('over'); });
document.addEventListener('drop', (e) => {
  const z = e.target.closest('[data-a="drop"]'); if (!z) return;
  e.preventDefault();
  const key = ui.dragKey, desde = ui.dragFrom; ui.dragKey = null; ui.dragFrom = ''; if (!key) return;
  const hacia = z.dataset.row || '';
  const resto = filasDe(ui.tierList, key).filter(r => r !== desde);
  setFilas(ui.tierList, key, hacia ? resto.concat(hacia) : resto);
});
// Íconos de C.T.P. y de artefacto (images/items/): thanosvibs no publica algunos (hoy
// devuelve 404 para los artefactos de Annihilus, Galactus y Red Skull) y el resto puede
// no haberse bajado todavía. Si uno no carga se quita: el nombre siempre va al lado.
// Los retratos no entran acá: que falte uno se tiene que ver.
// Toda imagen que falla puede ser el servidor de escritorio cerrado: se verifica.
document.addEventListener('error', (e) => {
  const el = e.target;
  if (!el || el.tagName !== 'IMG') return;
  if (/\/images\/items\//.test(el.src)) el.remove();
  verificarServidor();
}, true);
document.addEventListener('keydown', (e) => {
  // Con el recorrido (o la bienvenida) abierto, las teclas son de él (teclaRecorrido).
  if (ui.rec || ui.bienvenida) { teclaRecorrido(e); return; }
  // Con la ventana del «Por qué» abierta, las teclas son de ella (teclaPq).
  if (ui.pq) { teclaPq(e); return; }
  // Con el «Cómo funciona» abierto: Esc lo cierra (el foco vuelve a la skill) y Tab no sale de él.
  if (ui.tip && e.key === 'Escape') { e.preventDefault(); cerrarTip(true); return; }
  if (ui.tip && e.key === 'Tab') { atraparFoco(e, document.getElementById('skpop')); return; }
  if (e.key === 'Escape' && PANEL_AVISOS.abierto) { PANEL_AVISOS.abierto = false; pintarAvisos(); return; }
  // En la búsqueda de la barra, Enter abre al primero (el de la lista o el de lo que ofrece) y Esc la cierra.
  if (e.target.closest('.busca')) {
    if (e.key === 'Enter') { const x = ui.view === 'roster' ? (ui.search.trim() ? $('.ccard, table.dt tbody tr') : null) : $('#sug button'); if (x) x.click(); return; }
    if (e.key === 'Escape') { $('#sug').innerHTML = ''; return; }
  }
  if (e.key === 'Escape' && ui.menu) { ui.menu = false; $('#navmenu').hidden = true; $('[data-a="menuToggle"]').focus(); return; }
  if (e.key === 'Escape' && ui.tlPick) { ui.tlPick = null; render(); }
  if (e.key === 'Escape' && ui.aliados != null) { ui.aliados = null; render(); }
  // En la ficha, ← y → pasan al anterior y al siguiente del listado (no mientras se escribe ni con algo abierto).
  if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && ui.view === 'detail' && ui.aliados == null && ui.tip == null
      && !e.target.closest('input, select, textarea') && !e.altKey && !e.ctrlKey && !e.metaKey) {
    const ch = CHAR_BY_ID[ui.charId], v = ch && variant(ch.id, ui.uniformId);
    const x = v && vecinosEnListado(v)[e.key === 'ArrowLeft' ? 'prev' : 'next'];
    if (x) { e.preventDefault(); abrirFicha(x.cid, x.uid); }
  }
});

function download (name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; a.click(); URL.revokeObjectURL(a.href);
}
function exportCsv () {
  const head = ['clave','personaje','uniforme','clase','bando','tier','trascendido','instinto','raza','genero','origen',
                'roles','habilidades','striker','world_boss','costo',
                'slot','skill','cooldown','carga_ult','carga_striker','etapa','efecto','descripcion',
                'pct_ataque','dano_extra','elemento','duracion'];
  const rows = [head];
  allVariants().forEach(v => {
    const base = [v.key, v.name, v.uid ? v.sub : '', v.c, v.f, v.t, v.trans ? 'sí' : 'no', v.ins, v.race, v.gender,
                  v.ch.origin, v.r.join('|'), (v.ab || []).join('|'), v.striker, v.wba, v.cost];
    if (!v.skills.length) rows.push(base.concat(['', '', '', '', '', '', '', '', '']));
    v.skills.forEach(sk => (sk.st || []).forEach((st, i) => (st.fx || []).forEach(f => {
      const d = dano(f);
      rows.push(base.concat([sk.sl, txt('name', sk.n), sk.cd, sk.ult != null ? sk.ult : '',
        sk.stk != null ? sk.stk : '', i + 1, txt('ab', f.a),
        txt('desc', f.p, numerosFx(f)).replace(/<br\s*\/?>/gi, ' '),
        d ? d.pct : '', d && d.flat != null ? d.flat : '',
        st.el != null ? txt('elem', st.el) : '', f.d != null ? f.d : ''])); })));
  });
  download('mff-roster.csv', '﻿' + rows.map(r => r.map(c => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(',')).join('\n'), 'text/csv');
}

/** Pantalla de error que corta el arranque: dice qué pasó y qué hacer, en vez de una app
 *  a medias. */
function pantallaFatal (titulo, detalle) {
  $('#app').innerHTML = `<main><div class="fatal"><h1>${h(titulo)}</h1><p>${h(detalle)}</p></div></main>`;
}
/** Le avisa al servidor cómo terminó el arranque: {ok: true} o {error}. Con un error, o sin aviso a tiempo, el
 *  lanzador abre la pantalla de rescate (#2), que no depende de esta página. */
function avisarArranque (aviso) {
  return fetch('/api/arranque', { method: 'POST', headers: { 'X-MFF': '1', 'Content-Type': 'application/json' },
                                  body: JSON.stringify(aviso) });
}
/** Un error que corta el arranque: a la vista y al servidor. */
function fallaArranque (titulo, detalle) {
  pantallaFatal(titulo, detalle);
  avisarArranque({ error: titulo + ': ' + detalle });
}
/** Lo que se deriva de data.js. Lo llama arrancar() cuando ya confirmó que los datos son del
 *  formato de esta versión. */
function iniciarDatos () {
  ui.guiaTab = GUIA_CORTA.temas[0].id;
  PIDE = {};
  for (const [stat, x] of Object.entries(CATALOGO.soporte)) { const q = reglaStat(stat, x.sirve); if (q) PIDE[stat] = q; }
  for (const [p, so] of Object.entries(SOPORTES)) for (const [k] of TIPOS_SOPORTE) {
    if (so[k] && 'src' in so[k] && so[k].src !== 'api') throw new Error(`fuente de liderazgo o soporte desconocida en ${p} (${k}): ${so[k].src}`);
    if (so[k] && so[k].otorga && !(LIDERAZGOS.includes(k) && esDeApi(so[k]))) throw new Error(`«Give Power» resuelto fuera de un liderazgo de la API en ${p} (${k})`);
  }
  ANTI_MERMAS = new Set(VALOR.anti_mermas);
  for (const st of VALOR.anti_mermas) {
    if (CAT_DE[st]) throw new Error('stat de anti-mermas que ya está en otra categoría: ' + st);
    CAT.mermas.s.push(st); CAT_DE[st] = 'mermas';
  }
  STAT_ANTI = new Map();
  for (const st of VALOR.anti_mermas) for (const id of CATALOGO.soporte[st].efectos) {
    const ie = CATALOGO.efectos.findIndex(e => e.id === id);
    if (!STAT_ANTI.has(ie)) STAT_ANTI.set(ie, st);
  }
  // Lo que no se acumula (Efectos iguales): de las líneas de un stat que le llegan a alguien se aplica la de mayor valor,
  // así que tienen que poder compararse (todas con número, o ninguna); los anti-mermas no traen valor (primeraAnti mira
  // solo el orden); y ningún soporte trae más valor que un liderazgo del mismo stat (el vínculo por el liderazgo se
  // cuenta de a pares, sin el tercero: llegaLiderazgo).
  const noAcum = new Map();
  for (const [p, so] of Object.entries(SOPORTES)) for (const [k] of TIPOS_SOPORTE) {
    const x = so[k];
    if (x) for (const f of x.fx) if (!seAcumula(f)) {
      const c = noAcum.get(f.s) || { tipos: new Map(), lid: Infinity, sop: -Infinity };
      noAcum.set(f.s, c);
      c.tipos.set(typeof f.v === 'number' ? 'número' : f.v == null ? 'sin valor' : 'texto «' + f.v + '»', p + ' (' + k + ')');
      if (typeof f.v === 'number') { if (LIDERAZGOS.includes(k)) c.lid = Math.min(c.lid, f.v); else c.sop = Math.max(c.sop, f.v); }
    }
  }
  for (const [st, c] of noAcum) {
    if (c.tipos.size > 1) throw new Error(`${st} no se acumula y sus líneas no se pueden comparar para elegir la de mayor valor: ${
      [...c.tipos].map(([tipo, donde]) => tipo + ' en ' + donde).join(', ')}`);
    if (ANTI_MERMAS.has(st) && !c.tipos.has('sin valor')) throw new Error(`anti-mermas con valor (${st}): primeraAnti elige solo por el orden`);
    if (c.sop > c.lid) throw new Error(`un soporte trae ${st} con más valor que un liderazgo: el vínculo por el liderazgo (llegaLiderazgo) tendría que contarse con el tercero`);
  }
  CONTEXTO = {};
  for (const ctx of ['pvp', 'pve']) {
    const c = VALOR.contextos[ctx];
    if (!c) throw new Error('la tabla de valor (MFF_VALOR) no tiene la fila ' + ctx);
    CONTEXTO[ctx] = { ...c, vale: new Map(c.liderazgo.map((x, k) => [x.stat, k])), peso: c.liderazgo.map(x => x.peso),
                      llega: new Uint8Array(c.liderazgo.length) };
  }
  // Los stats con los que la app arma algo tienen que decir a quién le sirven (el build ya lo valida para la tabla).
  for (const st of CATEGORIAS.flatMap(c => c.s)) {
    if (!CATALOGO.soporte[st]) throw new Error('stat de una categoría sin regla de «le sirve» en el catálogo: ' + st);
  }
  BONOS_DE = {};
  for (const b of BONOS) {
    const bono = { n: b.n, m: b.m, f: b.f, vs: b.v.map(v => ({ fx: v.map(([s, x]) => ({ s, v: x })) })) };
    for (const c of b.m) (BONOS_DE[c] = BONOS_DE[c] || []).push(bono);
  }
  STRIKERS_DE = {};
  for (const [cid, filas] of Object.entries(STRIKERS)) for (const [x, p, cuando] of filas) (STRIKERS_DE[x] = STRIKERS_DE[x] || []).push([cid, p, cuando]);
  GL_DE = Object.fromEntries(CATALOGO.efectos.map(e => [e.id, { e, terminos: [], etiquetas: [], stats: [] }]));
  CROMO_POR_ID = Object.fromEntries(CROMOS.cromos.map(c => [c.id, c]));
  for (const x of GLOSARIO.terminos) for (const id of x.efectos) GL_DE[id].terminos.push(x);
  for (const [st, x] of Object.entries(CATALOGO.soporte)) for (const id of x.efectos) GL_DE[id].stats.push(st);
  TB.ab.forEach((r, i) => {
    const m = CATALOGO.skills[r.en];
    if (!m) return;
    for (const id of new Set((m.por_patron ? Object.values(m.por_patron) : [m]).flatMap(y => y.efectos))) GL_DE[id].etiquetas.push(i);
  });
  // Tu roster y el planificador leen la categoría de cada paso de la hoja de ruta de la guía (NIVEL_PASO).
  for (const p of GUIA.progresion.pasos) if (!(p.id in NIVEL_PASO)) throw new Error('paso de la hoja de ruta sin categoría (NIVEL_PASO): ' + p.id);
  for (const id of PASOS_TOQUE) indicePaso(id);
  if (!JEFE_MUNDIAL) throw new Error('los datos no traen Jefe mundial (MFF_JEFE_MUNDIAL)');
  if (!GUIA_ARMADO) throw new Error('los datos no traen la guía de armado (MFF_GUIA_ARMADO)');
  for (const d of JEFE_MUNDIAL.dificultades) { indicePaso(d.principal.paso); indicePaso(d.aliados.paso); }
  LISTAS_PVP = Object.keys(ROLES_LISTAS.pvp);
  LISTAS_PVE = Object.keys(ROLES_LISTAS.pve);
  STRIKER_SET = Object.fromEntries(Object.entries(STRIKERS).map(([c, filas]) => [c, new Set(filas.map(f => f[0]))]));
  VENTAJA = SEED.VENTAJA_TIPO;
  LE_GANA_A = {};
  for (const [c, sobre] of Object.entries(VENTAJA)) for (const [d, f] of Object.entries(sobre)) if (f === 'normal') LE_GANA_A[d] = c;
}
async function arrancar () {
  // Sin su servidor (index.html suelto, o servido por otro programa) no hay dónde
  // guardar la capa: se dice eso en vez de arrancar a medias.
  try { ESCRITORIO = await apiLocal('/api/estado'); } catch (e) { ESCRITORIO = null; }
  if (!ESCRITORIO || ESCRITORIO.app !== 'mff-escritorio') return pantallaFatal(t('ar_file_t'), t('ar_file'));
  try { U = await cargarCapa(); }
  catch (e) { return fallaArranque(t('ar_capa_t'), e.message + ' ' + t('ar_capa')); }
  LANG = U.prefs.lang;
  latir();
  setInterval(latir, ESCRITORIO.latido_cada * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) latir(); });
  if (!window.MFF_VERSION || window.MFF_VERSION.formato !== ESCRITORIO.formato_datos) return pantallaDatos();
  try {
    iniciarDatos();
    if (rebuild()) saveUser();
    abrirDireccion();
    render();
  } catch (e) { return fallaArranque(t('ar_err_t'), e.message); }
  avisarArranque({ ok: true });
  buscarNovedades();
  if (ESCRITORIO.imagenes.faltan) arrancarTarea('imagenes', '/api/imagenes/bajar');
}
arrancar();
})();
