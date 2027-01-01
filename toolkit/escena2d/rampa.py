#!/usr/bin/env python3
"""rampa.py — iguala el brillo de un reel 2D SIN que se note la exposición (3-ene, look R10 v2).

    python3 toolkit/escena2d/rampa.py reels/<carpeta> [--pases 3] [--tope 0.2] [--salto 4] [--vivo 6.5]

tabla.py (toolkit/escena3d) da una ganancia libre por fotograma: los números salen perfectos, pero en los primeros fotogramas de un plano la ganancia puede moverse un 20 % y en un
fondo liso se ve cómo «respira» la luz. Aquí la ganancia es una recta (o varios tramos de ≈ 1,5 s en los planos largos) dentro de cada plano: se ajustan solo los extremos para que
el salto en los cortes baje de --salto y, al final, se liman un 2–4 % los fotogramas en que entra algo claro de golpe (--vivo = salto máximo dentro de un plano). La escena tiene que exponer window.PLANOS = [[inicio, fin], …] y leer GANANCIA de revelado.js, como con tabla.py."""
import argparse, json, os, subprocess, tempfile
import numpy as np
from scipy.optimize import least_squares
a = argparse.ArgumentParser(); a.add_argument("carpeta"); a.add_argument("--pases", type=int, default=3); a.add_argument("--tope", type=float, default=0.2); a.add_argument("--salto", type=float, default=4.0); a.add_argument("--vivo", type=float, default=6.5); a = a.parse_args()
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); HTML = os.path.join(a.carpeta, "escena.html"); TMP = tempfile.mkdtemp()
def pon(g): open(os.path.join(a.carpeta, "revelado.js"), "w").write("// Ganancia de exposición por fotograma (toolkit/escena2d/rampa.py): recta dentro de cada plano, para que no se vea respirar la luz.\nexport const GANANCIA = " + json.dumps([round(float(x), 4) for x in g], separators=(",", ":")) + ";\n")
def mide(n=None):
    def l(k, *r): s = os.path.join(TMP, f"{k}.json"); return s, subprocess.Popen(["node", os.path.join(RAIZ, "escena3d/lum.mjs"), HTML, s, *map(str, r)])
    def lee(s, p):
        if p.wait(): raise SystemExit("lum.mjs ha fallado")
        return json.load(open(s))
    if n is None: return lee(*l("n", 0, 1))["total"]
    ps = [l(0, 0, n // 2), l(1, n // 2, n)]; return np.array(sum((lee(*p)["brillo"] for p in ps), []))
JS = 'import fs from "node:fs";import path from "node:path";import {createRequire} from "node:module";const P=createRequire(process.argv[2]+"/escena3d/package.json")("puppeteer-core");const h=path.resolve(process.argv[3]);const b=await P.launch({executablePath:process.env.CHROME||"/usr/bin/google-chrome",args:["--no-sandbox","--allow-file-access-from-files","--disable-web-security"]}),p=await b.newPage();await p.evaluateOnNewDocument("window.TIM="+fs.readFileSync(path.join(path.dirname(h),"timings.json"),"utf8"));await p.goto("file://"+h);await p.waitForFunction("window.listo===true");console.log(JSON.stringify(await p.evaluate("window.PLANOS")));await b.close();'
open(os.path.join(TMP, "p.mjs"), "w").write(JS); PL = json.loads(subprocess.run(["node", os.path.join(TMP, "p.mjs"), RAIZ, HTML], capture_output=True, text=True, check=True).stdout)
pon([]); N = mide(); C = sorted({min(N, max(0, round(p[0] * 30))) for p in PL} | {N}); nudos, plano = [], []  # nudos: (fotograma, plano)
for k, (i, j) in enumerate(zip(C, C[1:])):
    m = max(1, round((j - i) / 45)); nudos += [(i + (j - 1 - i) * q / m, k) for q in range(m + 1)]
K = np.array([n[1] for n in nudos]); F = np.array([n[0] for n in nudos])
def curva(x): return np.concatenate([np.interp(np.arange(i, j), F[K == k], x[K == k]) for k, (i, j) in enumerate(zip(C, C[1:]))])
def informe(t, l): d = np.abs(np.diff(l)); cu = [abs(l[c] - l[c - 1]) for c in C[1:-1]]; print(f"{t}: brillo {l.min():.1f}–{l.max():.1f} · salto máx. {d.max():.1f} en {(d.argmax() + 1) / 30:.2f} s · en los cortes, {max(cu):.1f} · bucle {abs(l[-1] - l[0]):.1f}", flush=True)
L0 = mide(N); informe("sin corregir", L0); x = np.ones(len(K)); L, g = L0.copy(), np.ones(N)
for it in range(a.pases):
    base = L / g  # lo que mediría con ganancia 1, según el último pase
    def err(y):
        l = base * curva(y); e = [max(0, abs(l[c] - l[c - 1]) - a.salto * 0.55) * 1.0 for c in C[1:-1]] + [max(0, abs(l[-1] - l[0]) - a.salto * 0.55)]
        r = [(y[i + 1] - y[i]) * 22 for i in range(len(y) - 1) if K[i] == K[i + 1]]; return np.array(e + r + list((y - 1) * 7) + [0.05 * (l[C[k]:C[k + 1]].mean() - base.mean()) for k in range(len(C) - 1)])
    x = least_squares(err, x, bounds=(1 - a.tope, 1 + a.tope)).x; g = curva(x); pon(g); L = mide(N); informe(f"pase {it + 1}", L)
def frena(l, m, atras=False):  # limita cuánto puede cambiar el brillo de un fotograma al siguiente
    q = l[::-1].copy() if atras else l.copy()
    for i in range(1, len(q)): q[i] = np.clip(q[i], q[i - 1] - m, q[i - 1] + m)
    return q[::-1] if atras else q
for it in range(2):  # lo que entra de golpe dentro de un plano (algo claro y grande): un retoque mínimo, de un 2–4 % y pocos fotogramas
    obj = (frena(L, a.vivo) + frena(L, a.vivo, True)) / 2; g = g * (obj / L); pon(g); L = mide(N); informe(f"retoque {it + 1}", L)
print("retoque máximo sobre la recta: %.1f %%" % (100 * np.abs(g / curva(x) - 1).max()))
print("ganancia por plano:", " ".join(f"{C[k] / 30:.2f}s {x[K == k][0]:.2f}→{x[K == k][-1]:.2f}" for k in range(len(C) - 1)))
