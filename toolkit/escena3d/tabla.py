#!/usr/bin/env python3
"""tabla.py — iguala el brillo de un reel 3D fotograma a fotograma (regla «sin cambios de luz») sin tocar las luces.

    python3 toolkit/escena3d/tabla.py reels/<carpeta> [--pases 2] [--centro 120] [--fuerza 0.42] [--bucle]

Mide cada fotograma con lum.mjs y escribe <carpeta>/revelado.js (export const GANANCIA = [...], una ganancia de exposición por fotograma a 30 fps).
En la escena: import { GANANCIA } from "./revelado.js" (créalo antes con []), y multiplica la exposición por GANANCIA[Math.floor(t * 30 + 1e-3)] ?? 1
(con cine.js: C.dibuja({ ..., expo: ganancia })). Repítelo SIEMPRE que cambies cámara, colores o tiempos, justo antes del render final (~2 min por pase).
--fuerza: cuánto contraste entre planos se conserva (0 = todo igual, 1 = sin corregir); --bucle: iguala también el último fotograma con el primero;
--expo: 2 en 3D (revelado con curva); 1 en 2D (la ganancia es lineal: multiply / color-dodge, como en el reel del 29-dic);
--tope: corrección máxima (0.14 = nunca más de ±14 %): sin tope, en un plano que se oscurece por algo grande que se acerca, el personaje se va aclarando a la vista (1-ene)."""
import argparse, json, os, subprocess, tempfile
import numpy as np

a = argparse.ArgumentParser(); a.add_argument("carpeta"); a.add_argument("--pases", type=int, default=2); a.add_argument("--centro", type=float, default=120)
a.add_argument("--fuerza", type=float, default=0.42); a.add_argument("--bucle", action="store_true"); a.add_argument("--expo", type=float, default=2.0); a.add_argument("--tope", type=float, default=0.0); a = a.parse_args()
AQUI = os.path.dirname(os.path.abspath(__file__)); HTML = os.path.join(a.carpeta, "escena.html"); TMP = tempfile.mkdtemp()


def pon(g):
    with open(os.path.join(a.carpeta, "revelado.js"), "w") as f:
        f.write("// Ganancia de exposición por fotograma (toolkit/escena3d/tabla.py): iguala el brillo al cambiar de encuadre. Las luces no se tocan.\nexport const GANANCIA = "
                + json.dumps([round(float(x), 3) for x in g], separators=(",", ":")) + ";\n")


def lanza(k, *rango):
    s = os.path.join(TMP, f"{k}.json"); return s, subprocess.Popen(["node", os.path.join(AQUI, "lum.mjs"), HTML, s, *map(str, rango)])


def lee(s, p):
    if p.wait(): raise SystemExit("lum.mjs ha fallado")
    return json.load(open(s))


def mide(n):  # dos Chrome en paralelo (la máquina tiene 2 CPU)
    ps = [lanza(0, 0, n // 2), lanza(1, n // 2, n)]; return np.array(sum((lee(*p)["brillo"] for p in ps), []))


def suave(x, s=3.2):
    k = np.arange(-12, 13); w = np.exp(-((k / s) ** 2) / 2); return np.convolve(np.pad(x, 12, mode="wrap" if a.bucle else "edge"), w / w.sum(), "valid")


def informe(nombre, l):
    d = np.abs(np.diff(l)); print(f"{nombre}: brillo {l.min():.1f}–{l.max():.1f} · salto máx. {d.max():.2f} en {(d.argmax() + 1) / 30:.2f} s · último/primero {l[-1]:.1f}/{l[0]:.1f}", flush=True)


pon([]); N = lee(*lanza("n", 0, 1))["total"]; G = np.ones(N); L = mide(N); informe("sin corregir", L)
META = suave(a.centro + a.fuerza * (L - a.centro))
for i in range(a.pases):
    G = np.clip(G * (META / L) ** a.expo, 1 / (1 + a.tope) if a.tope else 0.45, 1 + a.tope if a.tope else 1.8); pon(G); L = mide(N); informe(f"pase {i + 1}", L)
