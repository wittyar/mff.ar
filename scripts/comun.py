"""Lo que usan varios scripts: el sha256 de un archivo, los números sin decimales de más y las consultas a los foros."""
import hashlib, json, re, time, urllib.request


def huella(ruta):
    """El sha256 y el tamaño de un archivo, como van en datos.json y en latest.json."""
    with open(ruta, 'rb') as f:
        contenido = f.read()
    return {'sha256': hashlib.sha256(contenido).hexdigest(), 'bytes': len(contenido)}


def num(x):
    """Un número, entero si no tiene decimales."""
    return int(x) if float(x).is_integer() else x


def con_numeros(patron, nums):
    """Un patrón de la API (descripción o activación) con sus números en lugar de cada '#'."""
    vals = list(nums or [])
    return re.sub('#', lambda m: str(num(vals.pop(0))) if vals else '#', patron)


def pedir_json(url, cabeceras, pausa, espera, intentos):
    """La respuesta de un foro, leída, y una pausa para no cargar sus servidores. Ante un corte de red se espera y se pide
    otra vez, hasta `intentos` veces; si sigue fallando, corta."""
    req = urllib.request.Request(url, headers=cabeceras)
    for intento in range(1, intentos + 1):
        try:
            d = json.loads(urllib.request.urlopen(req, timeout=30).read())
            break
        except OSError as e:
            if intento == intentos:
                raise
            print(f'  AVISO {url}: {e}; otra vez en {espera} s', flush=True)
            time.sleep(espera)
    time.sleep(pausa)
    return d


def guardar_indice(indice, ruta):
    """El índice de las notas de un foro, por fecha."""
    with open(ruta, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(sorted(indice.values(), key=lambda n: n['fecha']), f, ensure_ascii=False, indent=1)
