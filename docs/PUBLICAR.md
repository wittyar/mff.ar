# Publicar: entregas, datos, release y versiones

Cómo llega cada cambio a la app instalada, sin GitHub Actions (regla de Ezequiel en `CLAUDE.md`). Claude programa y arma
la release en su sesión; Ezequiel empuja, publica los datos desde su PC y sube la release.

## Entregas

- La forma por defecto es el **bundle**: Claude commitea en un clon y deja un `git bundle` (`origin/main..main`, después
  de `git fetch`) en la carpeta del repo, con un nombre nuevo cada vez: `mff-AAAAMMDD-HHMM-<tema>-<versión>.bundle`
  (fecha y hora UTC). Cada entrega lleva versión: el último commit del bundle es el de la versión.
- Con el bundle van los cuatro archivos de la release que Claude arma en la sesión (ver «Release»), para `dist\` de la
  carpeta del repo (git no la sigue): `TA-GUIANAEL-MFF-X.Y.Z.exe`, `mff-parche-X.Y.Z.zip`, `latest.json` y `notas.md`,
  y el commit sobre el que se armó. Los archivos de `dist/` no se commitean.
- Push: a la rama de trabajo (`claude/...`) funciona cuando el repo está entre los autorizados de la sesión; a main no se
  empuja sin permiso explícito de Ezequiel. Si el proxy no da credencial, no se esquiva. No hay credencial para crear
  releases.
- El push, los datos y la release los hace Ezequiel. No se reescribe historia ya entregada. En su carpeta, solo git de
  lectura.
- Los pasos de cada entrega van con esta sintaxis, en PowerShell, y van siempre los tres:
  1. **Código**: `cd C:\Users\ezequ\dev\MFF.ar`, `git pull --ff-only`, `git pull --ff-only .\<bundle> main`, `git push`.
  2. **Datos**: `python scripts\actualizar_datos.py` (o doble clic en `ActualizarDatos.bat`); termina con «Listo: «Datos
     actualizados AAAA-MM-DD» empujado a origin/main.» o «Sin cambios».
  3. **Release**: los cuatro archivos en `dist\` y `python desktop\construir.py subir vX.Y.Z <commit>`, con el commit
     que dio Claude: verifica y crea la release con `gh`, con la etiqueta sobre ese commit (no hay `git tag`).

  Sin formato nuevo van en ese orden, en una sola entrega: la release se arma sobre el commit de la versión y no espera
  al de datos. Con formato nuevo, ver «Versiones».

## Datos

`scripts/actualizar_datos.py` los arma y los publica en la PC de Ezequiel (Windows), con la secuencia de
`.github/workflows/actualizar.yml`: `fetch_all.py --no-portraits`, `parse_instinto.py`, `foro.py`, `cafe.py` y
`build.py`; las comprobaciones de abajo; el `git add` de las mismas rutas (`RUTAS` en el script) y, si hay cambios, el commit «Datos actualizados
AAAA-MM-DD» (fecha UTC) con su identidad git y `git push`.

- **Antes** exige: la rama main sin cambios en archivos seguidos ni archivos sin seguir en esas rutas (irían al commit),
  que siga a origin/main y que quede igual después de `git pull --ff-only`. Los archivos sin seguir de otras partes (el
  bundle de la entrega en la raíz, por ejemplo) no lo frenan: los lista en un aviso y no los toca.
- **Corta** con el motivo ante el primer error, sin commitear, y también si el build toca algo fuera de esas rutas; para
  volver atrás dice el comando (`git reset --hard HEAD` y `git clean -fd` solo sobre esas rutas). Lo que muestra queda
  también en `work\actualizar_datos.log`.
- **Comprueba los datos nuevos antes del commit**, porque las apps instaladas los bajan solas: que se hayan podido bajar
  todas las skills, los textos de wiki y los íconos (si no, `fetch_all.py` termina en error y dice cuáles), que las
  variantes completas de `docs/COMPLETITUD.md` no caigan a menos del 80% de las publicadas, y que la app abra una ficha
  con ellos (`scripts/probar_datos.py`: Edge sin ventana). Para publicar igual, a sabiendas: `--permitir-faltantes` y
  `--permitir-menos-completas`.
- Una imagen que ya está no se vuelve a bajar, ni acá ni en la app instalada: para renovarla se borra su archivo.
- **Necesita** Microsoft Edge, Python 3.12 o más (de python.org, con el lanzador `py`; los scripts usan solo la biblioteca estándar),
  Git para Windows con la credencial para empujar a GitHub, y red. Los scripts corren en modo UTF-8 (`PYTHONUTF8=1`, que
  pone el script): sin él se caen en cp1252.
- **Deuda**: los pasos y las rutas están copiados de `actualizar.yml`, que no se toca; si cambia uno, se cambia el otro,
  hasta que Ezequiel decida qué hacer con el workflow.
- El build no es determinista entre corridas (el orden de algunas listas depende de `PYTHONHASHSEED`): cada corrida
  cambia `data.js` aunque las fuentes no cambien, y hay commit.
- Los finales de línea de lo que el proceso commitea van declarados en `.gitattributes` (LF): el hash publicado tiene
  que ser el de lo que se descarga, y git no avisa al agregarlos con `core.autocrlf=true`.

### Tarea semanal (no registrada)

La crea Ezequiel si quiere, en PowerShell, los lunes a las 3:00 de Buenos Aires (las 6:00 UTC del workflow):

```
$accion = New-ScheduledTaskAction -Execute (Get-Command py).Source -Argument '-3 scripts\actualizar_datos.py' -WorkingDirectory 'C:\Users\ezequ\dev\MFF.ar'
$cuando = New-ScheduledTaskTrigger -Weekly -DaysOfWeek Monday -At 3:00
Register-ScheduledTask -TaskName 'MFF actualizar datos' -Action $accion -Trigger $cuando -Settings (New-ScheduledTaskSettingsSet -StartWhenAvailable)
```

No probado en Windows. Trade-offs:
- Corre solo con la PC prendida y la sesión de Ezequiel iniciada (así se registra); con `StartWhenAvailable`, si a esa
  hora estaba apagada, corre apenas se pueda. Abre una ventana de consola mientras dura.
- El push usa la credencial guardada de Git para Windows (Git Credential Manager), que anda en su sesión: «correr aunque
  el usuario no haya iniciado sesión» pide su contraseña de Windows y puede dejar a git sin credencial. Si sus commits
  van firmados con una clave con frase, la tarea se queda esperándola.
- Si la carpeta tiene cambios sin commitear, corta y no toca nada. Una falla se ve en la ventana, en
  `work\actualizar_datos.log` y en el Programador de tareas (último resultado 0x1).
- Si la tarea commitea entre que Claude arma un bundle y Ezequiel lo aplica, `git pull --ff-only .\<bundle> main` no
  puede avanzar (main y el bundle se separaron) y hace falta otro bundle sobre el main nuevo.
- Quitarla: `Unregister-ScheduledTask -TaskName 'MFF actualizar datos'`.

## Release

`python3 desktop/construir.py release vX.Y.Z`, en la sesión de Claude (Linux), hace lo que hacía `publicar.yml`:

- La etiqueta coincide con `version.json`; los datos del commit (`datos.json`) y los de `datos/<formato>/` son del
  formato que pide.
- El programa y el parche, con el Python embebido de python.org (verificado). Si cambia `python` en `version.json`, se
  agrega su sha256 en `PYTHON_SHA256` de `construir.py`: esa versión ya no se puede parchar y pide el instalador completo.
- Inno Setup 6.7.3, de su release oficial, verificado por sha256 antes de ejecutarlo, en el prefijo de Wine
  `/tmp/wine64pfx`; el instalador se compila con ISCC bajo Wine. Después, `latest.json` y `notas.md`.
- Se arma sobre la punta de main, sin cambios y con origin/main adentro (después de `git fetch`): es lo que Ezequiel
  empuja antes de subirla, así que los datos publicados de su formato van a ser los de ese commit.
- Al final imprime el sha256 y el tamaño de cada archivo y el comando de «3. Release».
- En el contenedor hace falta Wine con soporte de 32 bits (el instalador de Inno Setup lo es) y una pantalla virtual:
  `dpkg --add-architecture i386`, `apt-get update`, `apt-get install wine64 wine32:i386 xvfb` (Wine 9.0 de Ubuntu
  24.04). Wine se corre sin `TMPDIR` (Wine 9.0 se cae al arrancar con ella).
- Frente a lo que armaba Actions en Windows: los mismos 51 archivos instalados y el mismo `latest.json` salvo sha256 y
  tamaños; los archivos de texto del programa van con LF (mismo contenido), y el `.exe` (y su desinstalador) guarda
  además los íconos por defecto de Inno Setup (el `UpdateResource` de Wine no los borra; unos 86 KB más): el que se ve
  es el nuestro.
- `latest.json` no depende del commit: depende del instalador, del parche y de `version.json`. La etiqueta la pone
  `subir` sobre el commit que se le da, que tiene que estar en origin/main.
- `subir` verifica el instalador y el parche contra `latest.json` y que el commit esté en origin/main, y corre
  `gh release create`.

En el Windows de Ezequiel andan el script de datos (con la prueba en Edge) y `subir`. No probados ahí: el Programador de
tareas y el instalador.

## Versiones y formatos

- `version.json`: versión, notas para el usuario (lo que ve antes de actualizar), versión de Python y formato de datos.
- El formato (`formato_datos`, y `FORMATO` en `scripts/build.py`, con la historia de cada uno) sube cuando la app nueva
  necesita algo que los datos viejos no traen, o la anterior leería mal los nuevos. La app solo usa datos de su formato.
- Los datos publicados salen de main. La app baja los de `datos/<formato>/` (los copia ahí `scripts/carpeta_formato.py`,
  que corre el build); la raíz se sigue publicando para las versiones hasta la 1.0.29.
- **Con formato nuevo**, la release tiene que armarse sobre un commit «Datos actualizados» de ese formato que ya esté en
  main, así que la entrega va en dos vueltas: «1. Código» (el push de main, con el commit de la versión) y «2. Datos»
  (`actualizar_datos.py` commitea y empuja los datos del formato nuevo, en `datos/<formato>/`); recién entonces Claude,
  con `git fetch`, arma la release sobre ese commit de datos y Ezequiel corre «3. Release» con lo que le deja. Así la
  release sale con los datos que pide. `construir.py release` corta si los datos del commit o los de
  `datos/<formato>/` no son del formato de `version.json`.
- **Sin formato nuevo**, la release va sobre el commit de la versión.
- **Una versión por vez**: con un formato nuevo, los datos y la release de esa versión van antes de entregar o empujar
  la siguiente (dos bundles empujados juntos pueden dejar la etiqueta sobre datos de otro formato, y la app instalada
  trabada en la pantalla de datos).

## Los workflows de GitHub Actions

`.github/workflows/actualizar.yml` («Actualizar datos MFF»: `schedule` lunes 06:00 UTC y `workflow_dispatch`; commitea
datos como mff-bot en main) y `.github/workflows/publicar.yml` («Publicar versión»: `push` de etiquetas `v*`) están
**desactivados a mano en GitHub** (estado `disabled_manually`). Desactivados, no corren solos ni con la etiqueta que
crea la release. Si alguien los vuelve a activar, `actualizar.yml` vuelve a correr cada lunes y crear la release
dispara `publicar.yml` [Probable]. Claude no toca `.github/`; borrar los archivos lo decide Ezequiel.
