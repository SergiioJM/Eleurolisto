"""Efectos de sonido sintetizados (originales, sin licencias): whoosh, pop, ding (caja registradora), tick, thud.
Se mezclan con Reel.render(..., sfx=[(segundo, "pop"), ...]) y auto_sfx añade un whoosh en cada corte."""
import numpy as np

SR = 44100
_rng = np.random.default_rng(7)


def _lp(x, cutoff):
    from scipy.signal import lfilter
    a = np.exp(-2 * np.pi * cutoff / SR)
    return lfilter([1 - a], [1, -a], x)


def whoosh(dur=0.38):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    noise = _rng.standard_normal(n)
    # barrido: mezcla de un paso bajo cada vez más abierto
    low = _lp(noise, 600)
    high = noise - _lp(noise, 2500)
    body = low * (1 - t) + _lp(high, 7000) * t
    env = np.sin(np.pi * t) ** 1.6
    return body * env * 0.9


def pop(dur=0.09, f0=900, f1=350):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 60)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 45) * 0.8


def ding(dur=0.7):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * 1318.5 * t) + 0.6 * np.sin(2 * np.pi * 1975.5 * t) + 0.25 * np.sin(2 * np.pi * 2637 * t))
    s *= np.exp(-t * 6)
    d = int(0.075 * SR)
    out = s.copy()
    out[d:] += s[:-d] * 0.7
    return out * 0.35


def tick(dur=0.025):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 220) * 0.5


def thud(dur=0.3):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 50 + 70 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12) * 0.9


def campana(dur=2.6, f=392.0):
    """Campanada de campanario (parciales de campana: bordón, prima, tercera menor, quinta, octava). Original."""
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for r, a, d in ((0.5, 0.55, 0.9), (1.0, 1.0, 1.5), (1.19, 0.65, 2.1), (1.5, 0.35, 2.6), (2.0, 0.75, 2.4), (2.52, 0.3, 4.0), (3.01, 0.22, 5.0), (4.17, 0.16, 7.5), (5.43, 0.1, 10.0)):
        s += a * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t * d)
    g = _rng.standard_normal(n); s += (g - _lp(g, 2500)) * np.exp(-t * 70) * 0.35
    s[: int(0.002 * SR)] *= np.linspace(0, 1, int(0.002 * SR))
    return s / np.max(np.abs(s)) * 0.8


def moneda(dur=0.4, f=4200.0):
    """Moneda que cae: parciales inarmónicos agudos y secos."""
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * r * t + r * 2) * np.exp(-t * d) for r, a, d in ((1.0, 1.0, 15), (1.47, 0.7, 19), (2.09, 0.5, 26), (2.56, 0.3, 34), (0.53, 0.25, 24)))
    s[:40] *= np.linspace(0, 1, 40)
    return s / np.max(np.abs(s)) * 0.6


def claxon(dur=0.42):
    """Claxon de coche genérico, dos notas (tercera menor), con ataque de aire."""
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for f in (415.3, 493.9):
        x = np.sign(np.sin(2 * np.pi * f * t)) * 0.6 + (2 * ((f * t) % 1) - 1) * 0.5; s += _lp(x, 2600)
    e = np.minimum(1, t / 0.012) * np.minimum(1, (dur - t) / 0.05)
    return s / np.max(np.abs(s)) * e * 0.6


def frenazo(dur=0.6):
    """Neumáticos que chirrían: dos tonos ásperos que bajan, sobre ruido."""
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur
    f = 1500 - 420 * k + 26 * np.sin(2 * np.pi * 31 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    g = _rng.standard_normal(n); g = _lp(g - _lp(g, 900), 3800)
    s = np.sin(ph) * 0.5 + np.sin(ph * 1.52) * 0.3 + np.sin(ph * 2.03) * 0.16; s = np.tanh(s * (1 + 0.8 * g) * 1.6) * 0.6 + g * 0.5
    e = np.minimum(1, t / 0.03) * (1 - k) ** 0.7
    return s * e / 1.4


def matasuegras(dur=0.5):
    """Matasuegras: lengüeta zumbona que sube, tiembla y se apaga."""
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur
    f = 330 + 190 * np.minimum(1, k * 5) + 14 * np.sin(2 * np.pi * 27 * t) - 160 * np.maximum(0, k - 0.72) / 0.28
    ph = np.cumsum(f) / SR; s = np.where((ph % 1) < 0.22, 1.0, -0.35); s = s - _lp(s, 380); s = _lp(s, 3600)
    e = np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.07)
    return s / np.max(np.abs(s)) * e * 0.55


def muelle(dur=0.55, f0=150.0):
    """Suspensión que rebota: «boing» con vibrato que se amortigua."""
    n = int(dur * SR); t = np.arange(n) / SR
    f = f0 * (1 + 0.9 * np.exp(-t * 9)) * (1 + 0.16 * np.sin(2 * np.pi * 15 * t) * np.exp(-t * 4)); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.2 * np.sin(3.01 * ph)) * np.exp(-t * 7) * 0.5


def motor(dur=0.9, f0=62.0, f1=96.0):
    """Motor pequeño que acelera (f0 → f1), redondo y sin marca."""
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur; f = f0 + (f1 - f0) * k; ph = np.cumsum(f) / SR
    s = (2 * (ph % 1) - 1) * 0.6 + np.sin(2 * np.pi * ph * 0.5) * 0.6; s = _lp(s, 520) + 0.12 * _lp(_rng.standard_normal(n), 900)
    e = np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.12)
    return s / np.max(np.abs(s)) * e * 0.6


def persiana(dur=0.32, n=9):
    """Persiana metálica que cae: repique de lamas cada vez más junto y golpe seco al final."""
    L = int((dur + 0.35) * SR); x = np.zeros(L)
    for i in range(n):
        a = int(dur * (i / n) ** 0.8 * SR); m = int(0.05 * SR); t = np.arange(m) / SR; r = _rng.standard_normal(m)
        x[a:a + m] += ((r - _lp(r, 1500)) * np.exp(-t * 90) * 0.6 + np.sin(2 * np.pi * (620 + 45 * i) * t) * np.exp(-t * 70) * 0.5) * (0.4 + 0.6 * i / n)
    a = int(dur * SR); t = np.arange(L - a) / SR; r = _rng.standard_normal(L - a); x[a:] += (np.sin(2 * np.pi * (96 + 60 * np.exp(-t * 30)) * t) * np.exp(-t * 14) + (r - _lp(r, 900)) * np.exp(-t * 45) * 0.6 + 0.35 * np.sin(2 * np.pi * 410 * t) * np.exp(-t * 16))
    return x / np.max(np.abs(x)) * 0.7


def timbre(dur=1.5, f=2093.0):
    """Timbre de mostrador: clic del pulsador y campana limpia y larga."""
    t = np.arange(int(dur * SR)) / SR; r = _rng.standard_normal(len(t))
    s = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * d) for k, a, d in ((1, 1.0, 3.2), (2.0, 0.4, 5.0), (2.76, 0.32, 8), (5.4, 0.14, 16))) + (r - _lp(r, 3000)) * np.exp(-t * 220) * 0.5
    return s / np.max(np.abs(s)) * 0.55


def succion(dur=0.5):
    """Tubo neumático que aspira: soplido que sube de tono y «tup» al final."""
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur; r = _rng.standard_normal(n); f = 500 + 2600 * k ** 2; ph = 2 * np.pi * np.cumsum(f) / SR
    s = _lp(r, 1800) * (0.25 + 0.75 * np.sin(ph)) * np.sin(np.pi * k) ** 0.6 + np.sin(2 * np.pi * np.cumsum(170 + 420 * k) / SR) * 0.25 * np.sin(np.pi * k)
    m = int(0.09 * SR); q = np.arange(m) / SR; out = np.concatenate([s / np.max(np.abs(s)), np.zeros(m)]); out[n - 1:n - 1 + m] += np.sin(2 * np.pi * (240 - 900 * q) * q) * np.exp(-q * 35)
    return out * 0.6


def crujido(dur=0.22):
    """Cristal que se agrieta: ráfaga de chasquidos agudos."""
    x = np.zeros(int(dur * SR)); m = int(0.012 * SR); t = np.arange(m) / SR
    for i in range(16): a = int((_rng.random() ** 1.6) * (dur - 0.02) * SR); r = _rng.standard_normal(m); x[a:a + m] += (r - _lp(r, 3500)) * np.exp(-t * 500) * _rng.uniform(0.3, 1)
    return x / np.max(np.abs(x)) * 0.6


def rasgon(dur=0.55):
    """Papel gordo que se arranca de un tirón: chasquidos cada vez más juntos sobre ruido que sube, y un latigazo final. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur; r = _rng.standard_normal(n); x = (_lp(r, 5200) - _lp(r, 700 + 0)) * (0.25 + 0.75 * k) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * np.cumsum(38 + 90 * k) / SR)))
    m = int(0.01 * SR); q = np.arange(m) / SR
    for i in range(34): a = int(dur * (i / 34) ** 0.7 * SR * 0.96); g = _rng.standard_normal(m); x[a:a + m] += (g - _lp(g, 2000)) * np.exp(-q * 420) * (0.5 + _rng.random())
    x *= np.minimum(1, t / 0.01) * np.minimum(1, (dur - t) / 0.05); return x / np.max(np.abs(x)) * 0.7


def toctoc(dur=0.16):
    """Nudillo de hierro en una puerta de madera: golpe hueco con resonancia de tablero. Original."""
    t = np.arange(int(dur * SR)) / SR; r = _rng.standard_normal(len(t)); s = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, a, d in ((182, 1.0, 34), (305, 0.7, 42), (497, 0.4, 55), (820, 0.2, 80))) + (r - _lp(r, 1500)) * np.exp(-t * 260) * 0.6
    return s / np.max(np.abs(s)) * 0.8


def lamas(dur=0.4, n=10):
    """Cartel mecánico de lamas que giran: repique de plástico duro, acelerando y con clac final. Original."""
    L = int((dur + 0.1) * SR); x = np.zeros(L); m = int(0.03 * SR); q = np.arange(m) / SR
    for i in range(n + 1):
        a = int(dur * i / n * SR); r = _rng.standard_normal(m); x[a:a + m] += ((r - _lp(r, 2200)) * np.exp(-q * 190) * 0.8 + np.sin(2 * np.pi * (760 + 60 * (i % 3)) * q) * np.exp(-q * 150) * 0.5) * (1.4 if i == n else 0.6 + 0.4 * (i % 2))
    return x / np.max(np.abs(x)) * 0.6


def silbido(dur=0.8, f0=1900.0, f1=420.0):
    """Algo que cae del cielo: silbido de dibujos que baja, con aire. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur; f = f0 * (f1 / f0) ** (k ** 1.2) * (1 + 0.012 * np.sin(2 * np.pi * 7 * t)); ph = 2 * np.pi * np.cumsum(f) / SR; r = _rng.standard_normal(n)
    s = np.sin(ph) + 0.12 * np.sin(2 * ph) + (_lp(r, 2600) - _lp(r, 900)) * 0.5; return s * np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 0.03) * 0.4


def inflar(dur=0.9):
    """Globo que se infla: soplido que se va cerrando y goma que sube de tono al tensarse. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur; r = _rng.standard_normal(n); a = (_lp(r, 2600) - _lp(r, 500)) * (1 - 0.35 * k)
    f = 170 + 330 * k ** 1.6; ph = np.cumsum(f) / SR; g = np.sign(np.sin(2 * np.pi * ph)) * (0.5 + 0.5 * np.sin(2 * np.pi * 31 * t)) * k ** 2; g = _lp(g, 1500) - _lp(g, 300)
    x = (a * 0.8 + g * 0.55) * np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.06); return x / np.max(np.abs(x)) * 0.6


def goma(dur=0.6, f0=420.0, f1=980.0):
    """Goma o tela tensa que chirría al estirarse: pegotes y resbalones con el tono subiendo a tirones. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur; esc = np.floor(k * 9) / 9 * 0.6 + k * 0.4; f = f0 * (f1 / f0) ** esc * (1 + 0.03 * np.sin(2 * np.pi * 47 * t)); ph = np.cumsum(f) / SR
    s = 2 * (ph % 1) - 1; s = _lp(s, 3400) - _lp(s, 520); e = 0.35 + 0.65 * np.abs(np.sin(np.pi * k * 9)) ** 0.6; x = s * e * np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.04); return x / np.max(np.abs(x)) * 0.42


def pellizco(dur=0.32):
    """«¡Ñac!»: dos chasquidos metálicos pegados y la tela que vuelve de golpe. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for d, f, g in ((0, 2300, 1.0), (0.034, 1750, 0.8)):
        a = int(d * SR); q = t[:n - a]; r = _rng.standard_normal(n - a); x[a:] += ((r - _lp(r, 2600)) * np.exp(-q * 210) + np.sin(2 * np.pi * f * q) * np.exp(-q * 90) * 0.5) * g
    a = int(0.05 * SR); q = t[:n - a]; x[a:] += np.sin(2 * np.pi * np.cumsum(180 + 460 * np.exp(-q * 26)) / SR) * np.exp(-q * 17) * 0.75; return x / np.max(np.abs(x)) * 0.75


def mordisco(dur=0.42):
    """Bocado gordo: dientes que cierran (clac), crujido y masa. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; r = _rng.standard_normal(n); x = np.sin(2 * np.pi * np.cumsum(70 + 150 * np.exp(-t * 40)) / SR) * np.exp(-t * 16) * 1.1 + (r - _lp(r, 1800)) * np.exp(-t * 130) * 0.9 + np.sin(2 * np.pi * 940 * t) * np.exp(-t * 75) * 0.5
    m = int(0.02 * SR); q = np.arange(m) / SR
    for i in range(20): a = int((0.012 + 0.2 * _rng.random() ** 1.5) * SR); g = _rng.standard_normal(m); x[a:a + m] += (_lp(g, 4200) - _lp(g, 600)) * np.exp(-q * 230) * _rng.uniform(0.3, 1.0)
    return x / np.max(np.abs(x)) * 0.8


def fichar(dur=0.5):
    """Reloj de fichar de los de antes: palanca (clac), mazo (clonc) y campanita corta. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for d, fs, am, g in ((0.0, (640, 1420), 80, 0.6), (0.085, (150, 236, 520), 30, 1.0)):
        a = int(d * SR); q = t[:n - a]; r = _rng.standard_normal(n - a); x[a:] += (sum(np.sin(2 * np.pi * f * q) * np.exp(-q * am * (1 + 0.3 * i)) for i, f in enumerate(fs)) + (r - _lp(r, 1700)) * np.exp(-q * 170) * 0.9) * g
    a = int(0.12 * SR); q = t[:n - a]; x[a:] += (np.sin(2 * np.pi * 2730 * q) + 0.4 * np.sin(2 * np.pi * 5480 * q)) * np.exp(-q * 13) * 0.32; return x / np.max(np.abs(x)) * 0.75


def reventon(dur=0.7):
    """Globo enorme que revienta: estallido seco, aire que sale de golpe y jirones de tela. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; r = _rng.standard_normal(n); x = r * np.exp(-t * 95) * 1.3 + np.sin(2 * np.pi * np.cumsum(44 + 170 * np.exp(-t * 34)) / SR) * np.exp(-t * 10) + (_lp(r, 1500) - _lp(r, 180)) * np.exp(-t * 9) * 0.55
    al = (r - _lp(r, 1200)) * (np.sin(2 * np.pi * 26 * t) > 0) * np.exp(-t * 7) * np.minimum(1, t / 0.08) * 0.22; x += al; return x / np.max(np.abs(x)) * 0.85


def soplido(dur=0.6):
    """Escape de aire por un roto: «pssss» que tiembla y se apaga. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; r = _rng.standard_normal(n); x = (_lp(r, 7000) - _lp(r, 2300)) * (0.8 + 0.2 * np.sin(2 * np.pi * 19 * t)) * np.minimum(1, t / 0.02) * (1 - t / dur) ** 1.3; return x / np.max(np.abs(x)) * 0.4


def avalancha(dur=1.0, n_mon=70):
    """Avalancha de monedas que se amontonan: tintineos cada vez más apagados sobre un derrumbe suave. Original."""
    L = int((dur + 0.35) * SR); x = np.zeros(L)
    for i in range(n_mon):
        a = int(dur * _rng.random() ** 0.9 * SR); m = min(L - a, int(0.16 * SR)); q = np.arange(m) / SR; f = _rng.uniform(2600, 5600); k = 1 - 0.55 * a / (dur * SR)
        x[a:a + m] += (np.sin(2 * np.pi * f * q) + 0.6 * np.sin(2 * np.pi * f * 1.51 * q)) * np.exp(-q * _rng.uniform(36, 80)) * _rng.uniform(0.25, 1.0) * k
    t = np.arange(L) / SR; r = _rng.standard_normal(L); x += (_lp(r, 900) - _lp(r, 160)) * np.minimum(1, t / 0.08) * np.clip((dur + 0.2 - t) / 0.4, 0, 1) * 1.1; return x / np.max(np.abs(x)) * 0.7


def latigo(dur=0.34):
    """Cuerda que se suelta y restalla: silbido corto y chasquido. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur; r = _rng.standard_normal(n); f = 700 + 2600 * np.sin(np.pi * np.minimum(1, k * 1.5)); s = (_lp(r, 5200) - _lp(r, 900)) * np.sin(np.pi * np.minimum(1, k * 1.5)) ** 2 * 0.6 + np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * np.minimum(1, k * 1.5)) ** 3 * 0.12
    a = int(0.62 * n); q = t[:n - a]; g = _rng.standard_normal(n - a); s[a:] += (g - _lp(g, 2400)) * np.exp(-q * 160) * 1.1; return s / np.max(np.abs(s)) * 0.6

def traca(dur=0.13):
    """Un «clac» de la cadena de una montaña rusa: trinquete de hierro que cae en su diente, con el armazón de madera detrás. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; r = _rng.standard_normal(n); s = np.zeros(n)
    for f, a, d in ((1180, 0.7, 70), (2310, 0.5, 95), (3640, 0.35, 130), (410, 0.8, 42), (172, 0.9, 30)): s += a * np.sin(2 * np.pi * f * t + f) * np.exp(-t * d)
    s += (r - _lp(r, 1800)) * np.exp(-t * 260) * 1.4; q = int(0.028 * SR); s[q:] += 0.42 * np.sin(2 * np.pi * 1560 * t[:-q]) * np.exp(-t[:-q] * 110)
    return s / np.max(np.abs(s)) * 0.6


def ventolera(dur=1.5):
    """Viento en la cara al caer: ruido que se abre y sube con la velocidad, a ráfagas, y se corta al llegar abajo. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur; r = _rng.standard_normal(n); a, b, c = _lp(_lp(r, 420), 420) * 3.2, _lp(r, 1500) - _lp(r, 350), _lp(r, 6500) - _lp(r, 1900)
    s = a * (0.5 + 0.3 * k) + b * k * 0.9 + c * k ** 2 * 0.62; g = 1 + 0.28 * np.sin(2 * np.pi * (3 + 5 * k) * t + 1) + 0.14 * np.sin(2 * np.pi * 13 * t)
    s *= g * np.minimum(1, k * 5) * np.minimum(1, (1 - k) / 0.12); return s / np.max(np.abs(s)) * 0.6


def railes(dur=1.3):
    """Ruedas de acero lanzadas por la vía: rodar ronco con las juntas (tacatá) que se aceleran. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur; r = _rng.standard_normal(n); f = 70 + 60 * np.sin(np.pi * k); ph = 2 * np.pi * np.cumsum(f) / SR
    s = _lp(r, 260) * 3.0 + (_lp(r, 2400) - _lp(r, 700)) * 0.55 + 0.35 * np.sin(ph) + 0.2 * np.sin(2.02 * ph); j = np.cumsum(9 + 12 * np.sin(np.pi * k)) / SR; s *= 0.55 + 0.75 * np.exp(-(j % 1) * 7) + 0.35 * np.exp(-((j + 0.72) % 1) * 9)
    s *= np.sin(np.pi * np.minimum(1, k * 1.02)) ** 0.7; return s / np.max(np.abs(s)) * 0.6


def frenovia(dur=0.7):
    """Freno de vagoneta: zapatas de hierro que chirrían y bajan, y el soplido del aire al parar. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur; r = _rng.standard_normal(n); f = 2100 - 700 * k + 18 * np.sin(2 * np.pi * 43 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    s = (np.sin(ph) + 0.5 * np.sin(1.49 * ph) + 0.3 * np.sin(2.31 * ph)) * (0.7 + 0.5 * _lp(r, 90) * 6) * np.minimum(1, t / 0.02) * np.clip(1 - k * 1.7, 0, 1) ** 0.8 * 0.55
    s += (r - _lp(r, 2600)) * np.clip((k - 0.45) * 8, 0, 1) * np.clip((1 - k) / 0.45, 0, 1) ** 1.6 * 0.5 + _lp(r, 300) * np.exp(-k * 5) * 1.2; return s / np.max(np.abs(s)) * 0.55


def gong_feria(dur=1.0):
    """Campana de la torre de fuerza, tocada flojo: metal sordo y corto. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; s = sum(a * np.sin(2 * np.pi * 620 * q * t + q) * np.exp(-t * d) for q, a, d in ((1, 1, 6), (1.62, 0.6, 9), (2.41, 0.45, 13), (3.7, 0.3, 20), (0.5, 0.4, 5))); s[:30] *= np.linspace(0, 1, 30); return s / np.max(np.abs(s)) * 0.6


def _crush(x, bits=5, paso=3):
    """Baja a pocos bits y pocas muestras: el grano de consola de los efectos de R6 v2."""
    y = np.repeat(x[::paso], paso)[:len(x)]; q = 2 ** (bits - 1); return np.round(y * q) / q


def _pul(f, t, duty=0.5):
    ph = np.cumsum(f) / SR if np.ndim(f) else f * t; return np.where(ph % 1.0 < duty, 1.0, -1.0)


def salto16(dur=0.2, f0=230.0, f1=760.0):
    """Salto: pulso que sube en curva y se cierra. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur; x = _pul(f0 + (f1 - f0) * k ** 0.6, t, 0.5 - 0.3 * k) * np.minimum(1, t / 0.004) * (1 - k) ** 0.8; return _lp(_crush(x), 6000) * 0.5


def moneda16(dur=0.26):
    """Moneda propia: campanita FM que tintinea en tres toques desiguales (sol–re–la, sin la pareja si–mi de siempre). Original."""
    n = int(dur * SR); x = np.zeros(n)
    for d, f, g in ((0, 1568.0, 0.7), (0.035, 1174.7, 0.55), (0.07, 1760.0, 1.0)):
        a = int(d * SR); q = np.arange(n - a) / SR; x[a:] += np.sin(2 * np.pi * f * q + 1.7 * np.exp(-q * 40) * np.sin(2 * np.pi * f * 2.76 * q)) * np.exp(-q * 22) * g
    return _crush(x / np.max(np.abs(x)), 6, 2) * 0.45


def golpe16(dur=0.3):
    """Golpe seco: ruido de consola y tono que se hunde. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; r = np.repeat(_rng.standard_normal(n // 5 + 1), 5)[:n]; x = _pul(52 + 260 * np.exp(-t * 34), t) * np.exp(-t * 15) * 0.8 + np.sign(r) * np.exp(-t * 30) * 0.6; return _lp(_crush(x / 1.4, 5, 4), 4200) * 0.8


def losa16(dur=0.16, f=300.0):
    """Loseta que encaja en su sitio: «toc» de piedra con clic de pulso. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; r = _rng.standard_normal(n); x = np.sin(2 * np.pi * np.cumsum(f * 0.5 + f * np.exp(-t * 90)) / SR) * np.exp(-t * 32) + _pul(f * 2.02, t, 0.25) * np.exp(-t * 85) * 0.35 + (_lp(r, 5000) - _lp(r, 900)) * np.exp(-t * 170) * 0.8; return _crush(x / np.max(np.abs(x)), 6, 2) * 0.7


def sube16(dur=0.62):
    """Subir de nivel: escalera de siete pulsos en modo lidio con eco, y brillo al final. Original."""
    n = int((dur + 0.3) * SR); x = np.zeros(n)
    for i, s in enumerate((0, 4, 6, 7, 11, 14, 18)):
        a = int(i * dur / 9 * SR); q = np.arange(n - a) / SR; f = 392.0 * 2 ** (s / 12); x[a:] += _pul(f, q, 0.25) * np.exp(-q * (13 if i < 6 else 6)) * (0.6 + 0.06 * i)
    d = int(0.11 * SR); x[d:] += x[:-d] * 0.35; return _lp(_crush(x / np.max(np.abs(x)), 6, 2), 6500) * 0.5


def encoge16(dur=0.34):
    """Encoger: pulso que baja a escalones y se afina. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; k = np.floor(t / dur * 7) / 7; x = _pul(880 * 2 ** (-1.5 * k) * (1 + 0.02 * np.sin(2 * np.pi * 31 * t)), t, 0.5 - 0.34 * k) * (1 - t / dur) ** 0.6 * (0.6 + 0.4 * ((t / dur * 7) % 1 < 0.7)); return _lp(_crush(x), 5200) * 0.5


def bocado16(dur=0.36):
    """Bocado de máquina: mandíbula que cierra, metal que cruje y tres dentelladas. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; x = _pul(48 + 190 * np.exp(-t * 30), t) * np.exp(-t * 13) * 0.8
    for d in (0.0, 0.05, 0.105): a = int(d * SR); q = t[:n - a]; r = np.repeat(_rng.standard_normal((n - a) // 6 + 1), 6)[:n - a]; x[a:] += np.sign(r) * np.exp(-q * 55) * 0.8 + _pul(1230 - 4000 * d, q, 0.3) * np.exp(-q * 70) * 0.35
    return _lp(_crush(x / np.max(np.abs(x)), 5, 3), 5600) * 0.8


def escudo16(dur=0.75):
    """Rebote en el escudo: campanazo FM de acero que sube medio tono y muelle de pulso. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; x = sum(g * np.sin(2 * np.pi * f * t * (1 + 0.05 * np.minimum(1, t / 0.08)) + 2.2 * np.exp(-t * 16) * np.sin(2 * np.pi * f * 1.41 * t)) * np.exp(-t * d) for f, g, d in ((523, 1, 6), (1046, 0.5, 9), (1390, 0.45, 12), (2210, 0.25, 18))); x += _pul(170 + 420 * np.minimum(1, t / 0.2) * (1 + 0.12 * np.sin(2 * np.pi * 17 * t)), t, 0.3) * np.exp(-t * 9) * 0.35; r = _rng.standard_normal(n); x += (r - _lp(r, 2400)) * np.exp(-t * 120) * 1.1; return _crush(x / np.max(np.abs(x)), 7, 1) * 0.75


def rompe16(dur=1.0, k=60):
    """Bloque que estalla en píxeles: estampido y lluvia de chasquidos de consola que se apaga. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; r = np.repeat(_rng.standard_normal(n // 7 + 1), 7)[:n]; x = np.sign(r) * np.exp(-t * 17) * 0.7 + _pul(44 + 170 * np.exp(-t * 26), t) * np.exp(-t * 10) * 0.7
    for i in range(k): a = int((0.02 + 0.85 * dur * _rng.random() ** 1.6) * SR); m = min(n - a, int(0.05 * SR)); q = np.arange(m) / SR; x[a:a + m] += _pul(_rng.uniform(500, 2600), q, 0.4) * np.exp(-q * _rng.uniform(80, 200)) * _rng.uniform(0.1, 0.42) * (1 - a / n)
    return _lp(_crush(x / np.max(np.abs(x)), 5, 2), 6500) * 0.8


def jefa16(dur=0.8):
    """La jefa aterriza: gruñido grave de FM, planchazo de chapa y cable que vibra. Original."""
    n = int(dur * SR); t = np.arange(n) / SR; f = 58 + 40 * np.exp(-t * 14); ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph + 3.2 * np.exp(-t * 5) * np.sin(ph * 1.5)) * np.exp(-t * 5.5); r = _rng.standard_normal(n); x += (_lp(r, 3000) - _lp(r, 300)) * np.exp(-t * 26) * 1.3 + sum(np.sin(2 * np.pi * q * t) * np.exp(-t * d) for q, d in ((311, 9), (497, 13), (803, 19))) * 0.28; return _crush(x / np.max(np.abs(x)), 6, 3) * 0.85


def barra16(dur=0.42, k=16):
    """La barra de vida de la jefa que se llena: repique de pulsos que sube. Original."""
    n = int((dur + 0.06) * SR); x = np.zeros(n)
    for i in range(k): a = int(i / k * dur * SR); m = int(0.02 * SR); q = np.arange(m) / SR; x[a:a + m] += _pul(330 * 2 ** (i / k * 1.2), q, 0.3) * np.exp(-q * 120)
    return _lp(_crush(x, 5, 3), 5000) * 0.4


def boton16(dur=0.22):
    """Pulsador gordo de recreativa: clac al hundirse y cloc al volver. Original."""
    n = int(dur * SR); x = np.zeros(n)
    for d, f, g in ((0, 210.0, 1.0), (0.1, 340.0, 0.55)): a = int(d * SR); q = np.arange(n - a) / SR; r = _rng.standard_normal(n - a); x[a:] += (np.sin(2 * np.pi * np.cumsum(f * (0.6 + 0.8 * np.exp(-q * 80))) / SR) * np.exp(-q * 38) + (r - _lp(r, 2600)) * np.exp(-q * 240) * 0.7) * g
    return _crush(x / np.max(np.abs(x)), 7, 1) * 0.75


# ---- 2-ene (la tarta de cumpleaños), originales ----
def _res(x, f, q=6.0):
    """resonador de dos polos (banda estrecha) para dar tono a un ruido"""
    from scipy.signal import lfilter
    r = np.exp(-np.pi * f / q / SR); w = 2 * np.pi * f / SR
    return lfilter([1 - r], [1, -2 * r * np.cos(w), r * r], x)


def aspira(dur=0.5):
    """coger aire antes de soplar: ruido que sube de tono y se corta de golpe"""
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur; r = _rng.standard_normal(n); x = (_lp(r, 900) - _lp(r, 260)) * (1 - k) + (_lp(r, 3400) - _lp(r, 1100)) * k
    x *= k ** 1.6 * np.minimum(1, (dur - t) / 0.035); return x / np.max(np.abs(x)) * 0.6


def soplavela(dur=0.42):
    """soplido corto de vela con el «fsss» de la mecha"""
    n = int((dur + 0.35) * SR); t = np.arange(n) / SR; r = _rng.standard_normal(n); a = np.minimum(1, t / 0.03) * np.where(t < dur, 1, np.exp(-(t - dur) * 26)); x = (_lp(r, 1500) - _lp(r, 240)) * a * (1 + 0.25 * np.sin(2 * np.pi * 23 * t))
    q = np.maximum(0, t - dur * 0.86); x = x / np.max(np.abs(x)) + (r - _lp(r, 5200)) * np.where(t > dur * 0.86, np.exp(-q * 11), 0) * 0.16; return x / np.max(np.abs(x)) * 0.75


def bizcocho(dur=0.5, tono=1.0):
    """espachurre de bizcocho con nata: golpe blando + burbujeo húmedo que baja"""
    n = int(dur * SR); t = np.arange(n) / SR; f = tono * (70 + 95 * np.exp(-t * 26)); gol = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 13); r = _rng.standard_normal(n); hum = np.zeros(n)
    for i in range(11):
        a = int((0.012 + 0.024 * i + 0.012 * _rng.random()) * SR); m = min(n - a, int(0.075 * SR)); q = np.arange(m) / SR; f0 = tono * (900 - 48 * i) * (0.8 + 0.4 * _rng.random()); hum[a:a + m] += np.sin(2 * np.pi * np.cumsum(f0 * (0.55 + 1.1 * q / 0.075)) / SR) * np.exp(-q * 52) * (1 - 0.06 * i)
    x = gol * 0.95 + hum * 0.42 + (_lp(r, 1700) - _lp(r, 300)) * np.exp(-t * 17) * 0.9; return x / np.max(np.abs(x)) * 0.85


def nata(dur=0.16, tono=1.0):
    """«plop» de nata: gota gorda que sube de tono"""
    n = int(dur * SR); t = np.arange(n) / SR; f = tono * (260 + 620 * (t / dur) ** 1.5); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30) * np.minimum(1, t / 0.004); r = _rng.standard_normal(n); return (x + (_lp(r, 1400) - _lp(r, 400)) * np.exp(-t * 60) * 0.4) * 0.8


def cucharilla(dur=0.55, f=2350.0):
    """cucharilla contra la taza"""
    n = int(dur * SR); t = np.arange(n) / SR; x = sum(g * np.sin(2 * np.pi * f * k * t) * np.exp(-t * d) for k, g, d in ((1, 1, 9), (2.71, 0.5, 15), (5.15, 0.22, 26))); r = _rng.standard_normal(n); return (x + (r - _lp(r, 5000)) * np.exp(-t * 300) * 0.8) * 0.45


def rodillo(dur=0.5):
    """rodillo de madera sobre la mesa: retumbo con vueltas"""
    n = int(dur * SR); t = np.arange(n) / SR; r = _rng.standard_normal(n); x = _res(r, 170, 3) * 5 + _res(r, 420, 5) * 2.4 + (_lp(r, 1300) - _lp(r, 500)) * 0.35; x *= (0.65 + 0.35 * np.abs(np.sin(2 * np.pi * 7 * t))) * np.sin(np.pi * np.minimum(1, t / dur)) ** 0.6; return x / np.max(np.abs(x)) * 0.75


def tapon(dur=0.3):
    """corcho que salta: «¡pop!» hueco"""
    n = int(dur * SR); t = np.arange(n) / SR; f = 330 + 900 * np.exp(-((t - 0.012) / 0.012) ** 2); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 26); r = _rng.standard_normal(n); return np.tanh((x + _res(r, 620, 4) * np.exp(-t * 40) * 6) * 1.6) * 0.85


def subemasa(dur=0.9):
    """el suflé que crece: goma y burbujas que suben de tono"""
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur; f = 120 + 420 * k ** 1.7; x = (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.35 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * (0.6 + 0.4 * np.sin(2 * np.pi * (9 + 9 * k) * t)) * np.sin(np.pi * np.minimum(1, k * 1.02)) ** 0.5
    for i in range(16):
        a = int((0.05 + 0.05 * i) * dur * SR * 1.1); m = min(n - a, int(0.05 * SR)); q = np.arange(max(0, m)) / SR
        if m > 0: x[a:a + m] += 0.45 * np.sin(2 * np.pi * np.cumsum((380 + 55 * i) * (1 + 8 * q)) / SR) * np.exp(-q * 70)
    return x / np.max(np.abs(x)) * 0.6


def campanon(dur=1.5):
    """campana de servir que se levanta: roce metálico y brillo largo"""
    n = int(dur * SR); t = np.arange(n) / SR; r = _rng.standard_normal(n); x = sum(g * np.sin(2 * np.pi * f * t + i) * np.exp(-t * d) for i, (f, g, d) in enumerate(((931, 1, 3.2), (1402, 0.6, 3.8), (2217, 0.5, 5), (3480, 0.3, 7), (4933, 0.16, 9)))); return (x * np.minimum(1, t / 0.006) + (r - _lp(r, 3000)) * np.exp(-t * 22) * 0.5) * 0.35


def bocinita(dur=0.3, f=622.0):
    """bocina de pera de juguete"""
    n = int(dur * SR); t = np.arange(n) / SR; v = f * (1 + 0.05 * np.exp(-t * 60) - 0.05 * np.maximum(0, t - dur * 0.6) / dur); ph = 2 * np.pi * np.cumsum(v) / SR; x = np.tanh(2.2 * (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.4 * np.sin(3 * ph))); return _lp(x, 2600) * np.minimum(1, t / 0.012) * np.minimum(1, (dur - t) / 0.05) * 0.5


def _papel(t, c0, c1, dens=0.05):  # crujido de cartulina: granos de ruido filtrado en banda
    r = _rng.standard_normal(len(t)); g = (_rng.random(len(t)) < dens) * _rng.standard_normal(len(t)) * 3.2; x = r * 0.45 + _lp(g, 9000); return _lp(x, c1) - _lp(x, c0)


def _nivela(x, pico=0.85):  # recorte blando y mismo pico que el resto
    x = np.tanh(x / (np.max(np.abs(x)) + 1e-9) * 1.7); return x / (np.max(np.abs(x)) + 1e-9) * pico


def chac(dur=0.34):
    """Cuchillo de cartulina que se clava: chasquido seco + golpe de tabla + vibración de la hoja."""
    t = np.arange(int(dur * SR)) / SR; return _papel(t, 1500, 9000) * np.exp(-t * 70) * 2.2 + np.sin(2 * np.pi * np.cumsum(70 + 130 * np.exp(-t * 50)) / SR) * np.exp(-t * 17) * 0.95 + np.sin(2 * np.pi * 420 * t) * np.exp(-t * 60) * 0.5 + np.sin(2 * np.pi * 1310 * t) * np.sin(2 * np.pi * 23 * t) ** 2 * np.exp(-t * 11) * 0.12


def desplega(dur=0.36):
    """Una pieza del libro desplegable que se levanta: aire corto, tres crujidos y el tope de cartón."""
    t = np.arange(int(dur * SR)) / SR; k = t / dur; x = _papel(t, 500, 5200) * (np.sin(np.pi * np.minimum(1, k * 1.15)) ** 2) * 0.55
    for a, g in ((0.10, 0.5), (0.19, 0.6), (0.26, 1.2)): u = np.maximum(0, t - a); x += (t > a) * (_papel(t, 900, 6500) * np.exp(-u * 75) * g * 1.3 + np.sin(2 * np.pi * 185 * u) * np.exp(-u * 42) * g * 0.55)
    return x * 0.9


def desgarra(dur=0.42):
    """Cartulina gorda que se rasga: muchos tironcitos cada vez más seguidos."""
    t = np.arange(int(dur * SR)) / SR; f = 46 + 190 * (t / dur) ** 1.4; d = np.maximum(0, np.sin(2 * np.pi * np.cumsum(f) / SR)) ** 5; return _papel(t, 700, 7600) * (0.25 + 1.5 * d) * np.minimum(1, t / 0.008) * np.minimum(1, (dur - t) / 0.07) * 1.15


def plisa(dur=0.15, tono=1.0):
    """Un pliegue de abanico que se cierra: clic doble de papel tieso."""
    t = np.arange(int(dur * SR)) / SR; x = np.zeros(len(t))
    for a, g in ((0.0, 1.0), (0.032, 0.7)): u = np.maximum(0, t - a); x += (t >= a) * (_papel(t, 1300 * tono, 7800) * np.exp(-u * 120) * g * 1.9 + np.sin(2 * np.pi * 760 * tono * u) * np.exp(-u * 95) * g * 0.45)
    return x


def enrosca(dur=0.34):
    """Una bombilla que se enrosca: tres chirridos cortos que suben."""
    t = np.arange(int(dur * SR)) / SR; x = np.zeros(len(t))
    for i, a in enumerate((0.0, 0.1, 0.19)): u = np.maximum(0, t - a); q = (t >= a) * np.exp(-u * 30) * np.minimum(1, u / 0.012); f = 620 * 1.22 ** i + 900 * u; x += q * (np.sin(2 * np.pi * f * u) + 0.5 * np.sin(4 * np.pi * f * u + 1)) * 0.34
    return x + _papel(t, 2500, 9000) * np.exp(-np.maximum(0, t - 0.25) * 60) * (t > 0.25) * 1.1


def enguye(dur=0.46):
    """Un horno que se traga un trozo: aire que entra, mordisco de cartón y barriga."""
    t = np.arange(int(dur * SR)) / SR; a = 0.17; u = np.maximum(0, t - a); return _papel(t, 300, 2600) * np.minimum(1, t / a) ** 2 * (t < a) * 1.1 + (t >= a) * (_papel(t, 800, 5200) * np.exp(-u * 42) * 1.7 + np.sin(2 * np.pi * np.cumsum(62 + 120 * np.exp(-u * 30)) / SR) * np.exp(-u * 13) * 0.9)


SOUNDS = {**{k: (lambda g=g, p=p: _nivela(g(), p)) for k, g, p in (("chac", chac, 0.9), ("desplega", desplega, 0.8), ("desgarra", desgarra, 0.85), ("enrosca", enrosca, 0.6), ("enguye", enguye, 0.9))}, **{f"plisa{i + 1}": (lambda k=k: _nivela(plisa(0.15, k), 0.7)) for i, k in enumerate((0.8, 0.9, 1.0, 1.12, 1.25))},  # 3-ene (el roscón desplegable), originales
          "aspira": aspira, "soplavela": soplavela, "cucharilla": cucharilla, "rodillo": rodillo, "tapon": tapon, "subemasa": subemasa, "campanon": campanon, "bocinita": bocinita, "bizcocho": bizcocho, "nata": nata,  # 2-ene (la tarta de cumpleaños), originales
          **{f"bizcocho{i + 1}": (lambda k=k: bizcocho(0.5, k)) for i, k in enumerate((1.16, 1.0, 0.86, 0.72))}, **{f"nata{i + 1}": (lambda k=k: nata(0.16, k)) for i, k in enumerate((0.8, 0.95, 1.12, 1.33, 1.6))}, **{f"cucharilla{i + 1}": (lambda f=f: cucharilla(0.55, f)) for i, f in enumerate((1568, 1760, 1976, 2093, 2349))},  # de grave a agudo: para golpes en escalera
          "salto16": salto16, "moneda16": moneda16, "golpe16": golpe16, "losa16": losa16, "sube16": sube16, "encoge16": encoge16, "bocado16": bocado16, "escudo16": escudo16, "rompe16": rompe16, "jefa16": jefa16, "barra16": barra16, "boton16": boton16,  # 1-ene (R6 v2, el salario mínimo), originales
          **{f"losa16_{i}": (lambda f=f: losa16(0.16, f)) for i, f in enumerate((220, 262, 294, 349, 440))}, **{f"salto16_{i}": (lambda k=k: salto16(0.19, 230 * k, 760 * k)) for i, k in enumerate((0.85, 1.0, 1.12, 1.26))}, **{f"encoge16_{i}": (lambda k=k: _lp(encoge16(0.3), 5200)[::1] * k) for i, k in enumerate((1.0, 0.9))},
          "traca": traca, "ventolera": ventolera, "railes": railes, "frenovia": frenovia, "gong_feria": gong_feria,  # 31-dic (montaña rusa), originales
          **{f"campana{i + 1}": (lambda f=f: campana(1.4, f) * np.linspace(1, 0, int(1.4 * SR)) ** 1.5) for i, f in enumerate((392.0, 440.0, 493.9, 523.3, 587.3, 659.3))},  # campanadas cortas, de grave a aguda: para muchas seguidas
          "inflar": inflar, "goma": goma, "pellizco": pellizco, "mordisco": mordisco, "fichar": fichar, "reventon": reventon, "soplido": soplido, "avalancha": avalancha, "latigo": latigo,  # 30-dic (el conductor de la app), originales
          "rasgon": rasgon, "toctoc": toctoc, "lamas": lamas, "silbido": silbido,  # 29-dic (la herencia de un piso), originales
          "persiana": persiana, "timbre": timbre, "succion": succion, "crujido": crujido,  # 28-dic (el banco en corte), originales
          "whoosh": whoosh, "pop": pop, "ding": ding, "tick": tick, "thud": thud,
          # 27-dic (el taxi de Nochevieja), todos originales:
          "campana": campana, "moneda": moneda, "claxon": claxon, "frenazo": frenazo, "matasuegras": matasuegras, "muelle": muelle, "motor": motor}

# ---- Biblioteca de efectos reales (plugin video-shotcraft, Mixkit SFX Free License: uso comercial sin atribución) ----
# Se usan desde la carpeta del plugin, nunca se copian a este repo (es público y la licencia no permite redistribuirlos).
# Evento "lib:<categoría>/<archivo>", p. ej. (2.3, "lib:impact/bass-hit-short", 0.8). Si el plugin no está, cae al sintético.
_LIB_FALLBACK = {"transition": "whoosh", "impact": "thud", "ui": "pop", "counter": "tick", "light": "ding", "paper": "whoosh",
                 "data": "tick", "camera": "tick", "text": "tick", "riser": "whoosh"}
# Sin origen comprobado en ATTRIBUTION.md del plugin: no usar.
_LIB_VETADOS = {"keyboard", "pop", "riser-cine", "sparkle", "whoosh-big"}
_lib_cache = {}


def lib_dir():
    import glob
    import os
    for pat in (os.path.expanduser("~/.claude/plugins/**/assets/audio/sfx"), "/root/.claude/plugins/**/assets/audio/sfx"):
        hits = [h for h in glob.glob(pat, recursive=True) if os.path.isdir(os.path.join(h, "impact"))]
        if hits:
            return hits[0]
    return None


def lib_sound(name):
    """name = 'categoría/archivo' (sin .mp3). Devuelve np.array mono a 44,1 kHz o None."""
    import os
    import subprocess
    if name in _lib_cache:
        return _lib_cache[name]
    base = lib_dir()
    arch = name.split("/")[-1]
    path = os.path.join(base, name + ".mp3") if base else None
    if not path or not os.path.exists(path) or arch in _LIB_VETADOS:
        _lib_cache[name] = None
        return None
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    x = x / max(1e-6, np.max(np.abs(x))) * 0.8  # mismo nivel de pico que los sintéticos
    _lib_cache[name] = x
    return x


def lib_list():
    """Lista {categoría: [archivos]} disponible ahora mismo (para elegir efectos)."""
    import os
    base = lib_dir()
    if not base:
        return {}
    return {c: sorted(f[:-4] for f in os.listdir(os.path.join(base, c)) if f.endswith(".mp3") and f[:-4] not in _LIB_VETADOS)
            for c in sorted(os.listdir(base)) if os.path.isdir(os.path.join(base, c))}


def track(events, total_len):
    """events: lista de (segundo, nombre[, ganancia]). Devuelve pista mono a 44,1 kHz."""
    out = np.zeros(total_len)
    for ev in events:
        t0, name = ev[0], ev[1]
        g = ev[2] if len(ev) > 2 else 1.0
        if name.startswith("lib:"):
            x = lib_sound(name[4:])
            s = (x if x is not None else SOUNDS[_LIB_FALLBACK.get(name[4:].split("/")[0], "pop")]()) * g
        else:
            s = SOUNDS[name]() * g
        i = int(max(t0, 0) * SR)
        if i >= total_len:
            continue
        j = min(total_len, i + len(s))
        out[i:j] += s[: j - i]
    return out
