#!/usr/bin/env python3
"""taxi_malla.py — modela la carrocería del taxi genérico de El Euro Listo (27-dic) y la escribe en taxi_malla.js.

    python3 toolkit/escena3d/taxi/taxi_malla.py        (necesita numpy, scipy, scikit-image y `pip install fast-simplification`)

La carrocería es UNA superficie implícita suave (coche de juguete de 4,1 × 1,9 × 1,7; morro hacia +z, y = 0 el suelo) cortada en piezas de chapa
con grosor, juntas y cantos redondeados: por eso encaja al milímetro montada y se puede abrir en un despiece. Cada pieza: marching cubes fino,
reducción de triángulos y normales analíticas. Formato: base64 de int16 (posición × 8000), int8 (normal × 127 + marca de cara interior) y uint16 (índices)."""
import base64, os
import numpy as np
from scipy.interpolate import PchipInterpolator
from skimage.measure import marching_cubes
import fast_simplification as fs

AQUI = os.path.dirname(os.path.abspath(__file__))
EJE, RR, RA = 1.32, 0.40, 0.462          # posición de los ejes, radio de rueda y radio del paso de rueda
TH = 0.05                                # grosor de la chapa
G = 0.0075                               # media junta


def smax(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.maximum(a, b) + h * h * k * 0.25


def smin(a, b, k): return -smax(-a, -b, k)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


_yt = PchipInterpolator([-2.2, -1.95, -1.5, -0.9, 0.0, 0.9, 1.3, 1.75, 2.0, 2.2], [0.93, 0.98, 1.03, 1.05, 1.05, 1.035, 1.005, 0.925, 0.85, 0.78])


def bajo(x, y, z):
    ax = np.abs(x)
    ancho = 0.945 - 0.05 * ((y - 0.66) / 0.36) ** 2 - 0.09 * ss(1.15, 2.1, np.abs(z)) + 0.010 * np.tanh((0.80 - y) / 0.03)
    lado = ax - ancho
    arr = y - _yt(np.clip(z, -2.2, 2.2)) + 0.055 * (x / 0.9) ** 2
    aba = 0.285 - y
    fre = z - (2.06 - 0.17 * (x / 0.9) ** 2 - 0.075 * ((y - 0.55) / 0.3) ** 2)
    tra = -z - (2.03 - 0.13 * (x / 0.9) ** 2 - 0.05 * ((y - 0.62) / 0.35) ** 2)
    f = smax(lado, fre, 0.32); f = smax(f, tra, 0.32); f = smax(f, arr, 0.15); return smax(f, aba, 0.10)


def planos_cab(x, y, z):  # costado, parabrisas y luneta: la junta entre dos de ellos es donde valen lo mismo (corte limpio, perpendicular a la chapa)
    lado = (np.abs(x) - (0.86 - 0.19 * np.clip((y - 1.0) / 0.7, 0, 1.4) ** 1.35)) * 0.97
    par = (z - (1.10 - 0.93 * (y - 1.0)) + 0.10 * (x / 0.8) ** 2) / np.hypot(1, 0.93)
    lun = (-z - (1.52 - 0.74 * (y - 1.02)) + 0.09 * (x / 0.8) ** 2) / np.hypot(1, 0.74)
    return lado, par, lun


def cabina(x, y, z):
    lado, par, lun = planos_cab(x, y, z)
    arr = y - (1.72 - 0.05 * (x / 0.65) ** 2 - 0.10 * ((z + 0.2) / 1.0) ** 2)
    f = smax(lado, par, 0.17); f = smax(f, lun, 0.2); f = smax(f, arr, 0.17); return smax(f, 0.86 - y, 0.05)


def rueda(y, z): return np.minimum(np.hypot(y - RR, z - EJE), np.hypot(y - RR, z + EJE))


def casco(x, y, z):  # superficie exterior completa, con pasos de rueda y aletas ligeramente ensanchadas
    r = rueda(y, z); f = smin(bajo(x, y, z), cabina(x, y, z), 0.05)
    f = f - 0.03 * np.exp(-((r - RA - 0.05) / 0.075) ** 2) * ss(0.6, 0.8, np.abs(x)) * ss(1.0, 0.86, y)
    return f


def paso(x, y, z): return np.maximum(RA - rueda(y, z), 0.46 - np.abs(x))      # hueco de la rueda (> 0 fuera... se resta)


def chapa(x, y, z, th=TH, hun=0.0):
    f = casco(x, y, z) + hun; return smax(f, -(f + th), 0.022)


# --- regiones (negativo = dentro) ---
def lados(*h):
    f = h[0]
    for a in h[1:]: f = np.maximum(f, a)
    return f


def lados_r(k, *h):
    f = h[0]
    for a in h[1:]: f = smax(f, a, k)
    return f


zpa = lambda y: 1.10 - 0.93 * (y - 1.0)                 # línea del parabrisas (lateral)
zlu = lambda y: -(1.52 - 0.74 * (y - 1.02))             # línea de la luneta
zfr = lambda x: 1.87 - 0.17 * (x / 0.9) ** 2            # junta capó/morro
YP = 0.575                                              # junta parachoques
Rcapo = lambda x, y, z: lados_r(0.10, np.abs(x) - 0.70 + 0.05 * (z - 1.1), 1.13 - 0.05 * (x / 0.7) ** 2 - z, z - zfr(x), 0.78 - y)
Rmal = lambda x, y, z: lados_r(0.08, np.abs(x) - 0.63, z + 1.50 - 0.04 * (x / 0.6) ** 2, YP - y)
Rpd = lambda x, y, z: lados(y - YP, 1.60 - z)
Rpt = lambda x, y, z: lados(y - YP, z + 1.60)
Rmorro = lambda x, y, z: lados(YP - y, zfr(x) - z)
Rfaro = lambda x, y, z: lados((np.sqrt(((np.abs(x) - 0.62) / 0.185) ** 2 + ((y - 0.725) / 0.112) ** 2) - 1) * 0.112, 1.5 - z)
Rpiloto = lambda x, y, z: lados(lados_r(0.06, np.abs(np.abs(x) - 0.765) - 0.105, np.abs(y - 0.80) - 0.125), z + 1.5)
Rreja = lambda x, y, z: lados(lados_r(0.09, np.abs(x) - 0.36, np.abs(y - 0.69) - 0.062), 1.6 - z)
Rmatd = lambda x, y, z: lados(lados_r(0.04, np.abs(x) - 0.27, np.abs(y - 0.435) - 0.068), 1.6 - z)
def _pl(x, y, z, a, b): q = planos_cab(x, y, z); return q[a] - q[b]
Rpud = lambda x, y, z: lados_r(0.05, -0.065 - z, z - 0.80, _pl(x, y, z, 1, 0) + 0.045 - 3 * np.maximum(1.02 - y, 0), 0.365 - y, y - 1.585, 0.45 - np.abs(x))
Rput = lambda x, y, z: lados_r(0.05, z + 0.095, _pl(x, y, z, 2, 0) + 0.075 - 3 * np.maximum(1.02 - y, 0), 0.365 - y, y - 1.585, 0.45 - np.abs(x), -1.02 - z)
Rvd = lambda x, y, z: lados_r(0.09, 0.01 - z, _pl(x, y, z, 1, 0) + 0.115, 1.085 - y, y - 1.515, 0.45 - np.abs(x))
Rvt = lambda x, y, z: lados_r(0.09, z + 0.17, _pl(x, y, z, 2, 0) + 0.155, 1.085 - y, y - 1.515, 0.45 - np.abs(x), -0.93 - z)
Rpar = lambda x, y, z: lados_r(0.10, _pl(x, y, z, 0, 1) + 0.075, 1.085 - y, y - 1.60, 0.30 - z)
Rlun = lambda x, y, z: lados_r(0.10, _pl(x, y, z, 0, 2) + 0.095, 1.10 - y, y - 1.585, z + 0.75)
Rtecho = lambda x, y, z: lados_r(0.12, np.abs(x) - 0.545, z - 0.36, -0.93 - z, 1.4 - y)
Raldd = lambda x, y, z: lados(0.80 - z, 0.46 - np.abs(x), y - (_yt(np.clip(z, -2.2, 2.2)) + 0.03))
Raldt = lambda x, y, z: lados(z + 0.98, 0.40 - np.abs(x), y - 1.045)


def corta(f, *fuera):  # chapa sin esas regiones (con su junta)
    for r in fuera: f = smax(f, G - r, 0.026)
    return f


def dentro(f, r): return smax(f, r + G, 0.026)


def quita_paso(f, x, y, z): return smax(f, np.where(np.abs(x) > 0.46, RA - rueda(y, z), -1.0), 0.026)


P = {}
def pieza(n, caja, fn, h=0.0135, tris=2600): P[n] = (caja, fn, h, tris)


pieza("capo", ((-0.78, 0.78), (0.74, 1.08), (1.02, 1.95)), lambda x, y, z: dentro(chapa(x, y, z), Rcapo(x, y, z)), 0.009, 6000)
pieza("maletero", ((-0.7, 0.7), (0.5, 1.1), (-2.1, -1.42)), lambda x, y, z: dentro(chapa(x, y, z), Rmal(x, y, z)), 0.010, 4400)
pieza("paraD", ((-1.0, 1.0), (0.24, 0.62), (1.52, 2.12)), lambda x, y, z: corta(quita_paso(dentro(chapa(x, y, z, TH, -0.012), Rpd(x, y, z)), x, y, z), Rmatd(x, y, z) - 0.004), 0.010, 5000)
pieza("paraT", ((-1.0, 1.0), (0.24, 0.62), (-2.1, -1.52)), lambda x, y, z: quita_paso(dentro(chapa(x, y, z, TH, -0.012), Rpt(x, y, z)), x, y, z), 0.010, 4200)
pieza("morro", ((-1.0, 1.0), (0.54, 1.0), (1.6, 2.12)), lambda x, y, z: corta(quita_paso(dentro(chapa(x, y, z), Rmorro(x, y, z)), x, y, z), Rfaro(x, y, z), Rreja(x, y, z)), 0.009, 7000)
pieza("faro", ((0.38, 0.86), (0.58, 0.87), (1.6, 2.12)), lambda x, y, z: dentro(chapa(x, y, z, 0.06, -0.014), Rfaro(x, y, z)), 0.010, 900)
pieza("piloto", ((0.62, 0.92), (0.64, 0.96), (-2.1, -1.45)), lambda x, y, z: dentro(chapa(x, y, z, 0.05, -0.012), lados(Rpiloto(x, y, z), 0.655 - np.abs(x), YP - y)), 0.010, 700)
pieza("aletaD", ((0.4, 1.02), (0.27, 1.1), (0.76, 1.95)), lambda x, y, z: corta(quita_paso(dentro(chapa(x, y, z), lados(Raldd(x, y, z), 0.30 - y)), x, y, z), Rcapo(x, y, z), Rpd(x, y, z), Rmorro(x, y, z)), 0.009, 6000)
pieza("aletaT", ((0.36, 1.02), (0.27, 1.12), (-2.1, -0.8)), lambda x, y, z: corta(quita_paso(dentro(chapa(x, y, z), lados(Raldt(x, y, z), 0.30 - y)), x, y, z), Rmal(x, y, z), Rpt(x, y, z), Rput(x, y, z), lados(Rpiloto(x, y, z), 0.655 - np.abs(x))), 0.010, 5000)
pieza("puertaD", ((0.42, 1.0), (0.3, 1.66), (-0.13, 0.9)), lambda x, y, z: corta(quita_paso(dentro(chapa(x, y, z, 0.06), Rpud(x, y, z)), x, y, z), Rvd(x, y, z) - G), 0.009, 7000)
pieza("puertaT", ((0.42, 1.0), (0.3, 1.66), (-1.16, -0.02)), lambda x, y, z: corta(quita_paso(dentro(chapa(x, y, z, 0.06), Rput(x, y, z)), x, y, z), Rvt(x, y, z) - G), 0.009, 7000)
pieza("vidrioD", ((0.42, 0.96), (1.0, 1.6), (-0.1, 0.96)), lambda x, y, z: smax(chapa(x, y, z, 0.022, 0.012), Rvd(x, y, z) - 0.01, 0.01), 0.011, 900)
pieza("vidrioT", ((0.42, 0.96), (1.0, 1.6), (-1.1, -0.08)), lambda x, y, z: smax(chapa(x, y, z, 0.022, 0.012), Rvt(x, y, z) - 0.01, 0.01), 0.011, 900)
pieza("techo", ((-0.62, 0.62), (1.45, 1.78), (-1.0, 0.44)), lambda x, y, z: dentro(chapa(x, y, z), Rtecho(x, y, z)), 0.010, 3200)
pieza("parabrisas", ((-0.96, 0.96), (1.0, 1.68), (0.22, 1.12)), lambda x, y, z: smax(chapa(x, y, z, 0.025, 0.010), Rpar(x, y, z) - 0.012, 0.01), 0.0135, 1400)
pieza("luneta", ((-0.96, 0.96), (1.02, 1.68), (-1.62, -0.6)), lambda x, y, z: smax(chapa(x, y, z, 0.025, 0.010), Rlun(x, y, z) - 0.012, 0.01), 0.0135, 1400)
pieza("jaula", ((-0.96, 0.96), (0.9, 1.78), (-1.7, 1.22)), lambda x, y, z: corta(dentro(chapa(x, y, z), lados(np.where(z > 0.4, _yt(np.clip(z, -2.2, 2.2)) - 0.075, 1.045) - y, z - 1.135, -1.60 - z)), Rtecho(x, y, z), Rpar(x, y, z) - G, Rlun(x, y, z) - G, Rpud(x, y, z), Rput(x, y, z), Rcapo(x, y, z), lados(Raldd(x, y, z), 0.30 - y), Rmal(x, y, z)), 0.009, 15000)
pieza("suelo", ((-1.0, 1.0), (0.24, 0.42), (-1.75, 1.75)), lambda x, y, z: smax(quita_paso(smax(casco(x, y, z) + 0.006, lados(y - 0.355, np.abs(z) - 1.60), 0.02), x, y, z), -1 + 0 * x, 0.01), 0.018, 1800)


def mallar(fn, caja, h, tris, ap=0.003, agg=2):
    ej = [np.arange(a, b + h, h) for a, b in caja]
    X, Y, Z = np.meshgrid(*ej, indexing="ij"); V = fn(X, Y, Z)
    v, t, _, _ = marching_cubes(V, 0.0, spacing=(h, h, h)); v = v + np.array([e[0] for e in ej])
    # fuera migas: solo componentes conexas con más del 4 % de los vértices
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    e = np.concatenate([t[:, :2], t[:, 1:]]); _, et = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(v),) * 2), directed=False)
    cu = np.bincount(et); t = t[cu[et[t[:, 0]]] > 0.04 * len(v)]; us, inv = np.unique(t, return_inverse=True); v, t = v[us], inv.reshape(-1, 3)
    if len(t) > tris:
        v, t = fs.simplify(v.astype(np.float32), t.astype(np.int32), target_count=tris, agg=agg); v = v.astype(np.float64)
    def grad(v, e):
        g = np.stack([(fn(*(v + d).T) - fn(*(v - d).T)) / (2 * e) for d in np.eye(3) * e], 1); return g
    for _ in range(3):
        g = grad(v, ap); n2 = (g ** 2).sum(1) + 1e-9; paso_ = (fn(*v.T) / n2)[:, None] * g; v = v - np.clip(paso_, -h, h)
    n = grad(v, 0.004); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; ar = np.linalg.norm(np.cross(b - a, c - a), axis=1); t = t[ar > 1e-9]
    a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]
    if (np.einsum("ij,ij->i", np.cross(b - a, c - a), n[t[:, 0]]) > 0).mean() < 0.5: t = t[:, ::-1]
    us, inv = np.unique(t, return_inverse=True); return v[us], n[us], inv.reshape(-1, 3)


def mini(nombre, h, tris):  # taxi entero en una sola malla para las multitudes
    fn = lambda x, y, z: smax(casco(x, y, z), np.where(np.abs(x) > 0.46, RA - 0.06 - rueda(y, z), -1.0), 0.05)
    return mallar(fn, ((-1.1, 1.1), (0.2, 1.85), (-2.2, 2.2)), h, tris, agg=7)


def b64(a): return base64.b64encode(a.tobytes()).decode()


if __name__ == "__main__":
    sal, tot = [], 0
    for n, (caja, fn, h, tris) in P.items():
        v, nn, t = mallar(fn, caja, h, tris); den = np.clip(-casco(*v.T) / 0.05, 0, 1); tot += len(t)
        q = np.concatenate([np.round(nn * 127).astype(np.int8), np.round(den[:, None] * 127).astype(np.int8)], 1)
        sal.append(f'"{n}":{{"p":"{b64(np.round(v * 8000).astype(np.int16))}","n":"{b64(q)}","i":"{b64(t.astype(np.uint16))}"}}'); print(f"{n:10} {len(v):5} vértices {len(t):5} triángulos", flush=True)
    for n, h, tris in (("medio", 0.035, 900),):
        v, nn, t = mini(n, h, tris); q = np.concatenate([np.round(nn * 127).astype(np.int8), np.zeros((len(v), 1), np.int8)], 1)
        sal.append(f'"{n}":{{"p":"{b64(np.round(v * 8000).astype(np.int16))}","n":"{b64(q)}","i":"{b64(t.astype(np.uint16))}"}}'); print(n, len(v), len(t))
    with open(os.path.join(AQUI, "taxi_malla.js"), "w") as f:
        f.write("// Generado por taxi_malla.py: chapa del taxi genérico (modelado propio). No editar a mano.\nexport const EJE = %s, RR = %s;\nexport const MALLA = {%s};\n" % (EJE, RR, ",\n".join(sal)))
    print("total", tot, "triángulos ·", os.path.getsize(os.path.join(AQUI, "taxi_malla.js")) // 1024, "KB")
