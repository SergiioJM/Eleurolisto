#!/usr/bin/env python3
"""revisar.py — control de calidad automático de un reel terminado (0 créditos, ~10 s).

    python3 toolkit/revisar.py reels/<carpeta>/video.mp4 [--hoja salida.jpg]

Mide lo que se nota al verlo en el móvil y saca una hoja de contacto (1 fotograma por segundo):
  - arranque: cuánto se mueve la imagen en los primeros 1,5 s y cuándo llega el primer cambio fuerte
  - tramos quietos: segundos seguidos en los que casi nada se mueve
  - cambios fuertes: cuántos hay por cada 10 s (corte, empuje, cámara, elemento grande)
  - pantalla usada: franja inferior sin dibujo (fondo liso) y % de la imagen con contenido
  - luz: saltos de brillo medio entre fotogramas (> 8 molesta a Sergio)
  - sonido: LUFS y pico real; duración, tamaño y fps
Umbrales sacados de 37 reels nuestros medidos en Instagram (22-dic): con un cambio fuerte antes de 2 s,
skip mediano 36,8 % (n=11) frente a 55,8 %; con >= 3 cambios fuertes cada 10 s, 37,8 % (n=16) frente a 56,3 %.
Devuelve código 1 si algo está en ROJO. Los umbrales son una ayuda: mira SIEMPRE la hoja.
"""
import json, re, subprocess, sys
import numpy as np, cv2

W, H = 108, 192


def cuadros(video):
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"fps=30,scale={W}:{H}:flags=area,format=gray",
                        "-f", "rawvideo", "-"], stdout=subprocess.PIPE, check=True)
    return np.frombuffer(p.stdout, np.uint8).reshape(-1, H, W)


def medir(video):
    g = cuadros(video)
    n = len(g)
    f = g.astype(np.int16)
    # % de píxeles que cambian de verdad (> 12 niveles) respecto a 0,2 s antes
    paso = 6
    mov = np.zeros(n)
    for i in range(paso, n):
        mov[i] = 100 * np.mean(np.abs(f[i] - f[i - paso]) > 12)
    # el sello de los subtítulos mueve ~1 % de la imagen: por debajo de 1,5 % se considera quieto
    quieto = mov < 1.5
    quieto[:paso] = quieto[paso]
    tramos, ini = [], None
    for i, q in enumerate(list(quieto) + [False]):
        if q and ini is None: ini = i
        if not q and ini is not None:
            if i - ini >= 30: tramos.append((round(ini / 30, 1), round((i - ini) / 30, 1)))
            ini = None
    # cambio fuerte: > 18 % de la imagen distinta en medio segundo, separados al menos 0,8 s
    fuertes, ult = [], -99
    for i in range(15, n):
        if 100 * np.mean(np.abs(f[i] - f[i - 15]) > 18) > 18 and i - ult > 24:
            fuertes.append(round(i / 30, 1)); ult = i
    luz = np.abs(np.diff(f.reshape(n, -1).mean(1)))
    # fila "vacía": sin detalle horizontal ni cambios en el tiempo en casi todo el vídeo
    muestra = g[::15]
    detalle = np.percentile(muestra.std(axis=2), 70, axis=0)
    vacia = detalle < 4.0
    abajo = 0
    for y in range(H - 1, -1, -1):
        if not vacia[y]: break
        abajo += 1
    a = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", video, "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    lufs = re.findall(r"I:\s+(-?[\d.]+) LUFS", a); pico = re.findall(r"Peak:\s+(-?[\d.]+|-inf) dBFS", a)
    i = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                   "stream=width,height,r_frame_rate:format=duration", "-of", "json", video],
                                  capture_output=True, text=True).stdout)
    dur = float(i["format"]["duration"])
    return {
        "dur": round(dur, 1), "tam": f'{i["streams"][0]["width"]}x{i["streams"][0]["height"]}', "fps": i["streams"][0]["r_frame_rate"],
        "mov_arranque": round(float(mov[paso:45].mean()), 1), "primer_cambio": fuertes[0] if fuertes else None,
        "quieto_total_pct": round(100 * float(quieto.mean()), 0), "tramo_quieto_max": max([t[1] for t in tramos], default=0.0),
        "tramos_quietos": tramos, "cambios_10s": round(10 * len(fuertes) / dur, 1), "fuertes": fuertes,
        "vacio_abajo_pct": round(100 * abajo / H, 0), "salto_luz": round(float(luz.max()), 1) if n > 1 else 0,
        "t_salto_luz": round(float(luz.argmax() + 1) / 30, 1), "lufs": float(lufs[-1]) if lufs else None,
        "pico": pico[-1] if pico else None,
    }


def hoja(video, salida):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-vf",
                    "fps=1,scale=300:-1,drawtext=text='%{pts\\:hms}':x=6:y=6:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6,tile=9x4:padding=4",
                    "-frames:v", "1", "-q:v", "3", salida], check=True)


if __name__ == "__main__":
    v = sys.argv[1]
    m = medir(v)
    if "--json" in sys.argv:
        print(json.dumps(m, ensure_ascii=False)); sys.exit()
    filas = [
        ("Movimiento en el arranque (0–1,5 s)", f'{m["mov_arranque"]} %', m["mov_arranque"] >= 6, True),
        ("Primer cambio fuerte", f'{m["primer_cambio"]} s', (m["primer_cambio"] or 99) <= 2.0, (m["primer_cambio"] or 99) <= 3.0),
        ("Tramo quieto más largo", f'{m["tramo_quieto_max"]} s', m["tramo_quieto_max"] <= 1.5, m["tramo_quieto_max"] <= 2.5),
        ("Cambios fuertes cada 10 s", m["cambios_10s"], m["cambios_10s"] >= 4, m["cambios_10s"] >= 3),
        ("Franja vacía abajo", f'{m["vacio_abajo_pct"]:.0f} %', m["vacio_abajo_pct"] <= 5, m["vacio_abajo_pct"] <= 12),
        ("Salto de luz máximo", f'{m["salto_luz"]} (en {m["t_salto_luz"]} s)', m["salto_luz"] <= 8, m["salto_luz"] <= 12),
        ("Volumen", f'{m["lufs"]} LUFS · pico {m["pico"]} dBFS', m["lufs"] and -16 <= m["lufs"] <= -12.5, m["lufs"] and -19 <= m["lufs"] <= -11),
        ("Formato", f'{m["tam"]} · {m["fps"]} · {m["dur"]} s', m["tam"] == "1080x1920", m["tam"] == "1080x1920"),
    ]
    rojo = False
    for n, val, ok, medio in filas:
        s = "VERDE  " if ok else ("AMARILLO" if medio else "ROJO   ")
        rojo |= not ok and not medio
        print(f"{s:9} {n}: {val}")
    print("Tramos quietos (inicio, duración):", m["tramos_quietos"]); print("Cambios fuertes en:", m["fuertes"])
    if "--hoja" in sys.argv:
        s = sys.argv[sys.argv.index("--hoja") + 1]; hoja(v, s); print("hoja ->", s)
    sys.exit(1 if rojo else 0)
