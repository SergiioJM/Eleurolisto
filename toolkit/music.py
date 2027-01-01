"""Música de fondo original sintetizada (instrumental, sin derechos de terceros).

Uso: python3 music.py SALIDA.wav DURACION_S [bpm] [estilo]
estilo: 'upbeat' (por defecto), 'chill', 'chip' (chiptune de 8 bits, para el look pixel art R6) o
'juguete' (26-dic: pizzicato, marimba, piano de juguete y caja china; travieso y de puntillas, para 3D de maqueta) o
'nochevieja' (27-dic: swing de fiesta con contrabajo que camina, metales con sordina, escobillas, cascabeles y campanitas) o
'maquina' (28-dic: ragtime mecánico de oficina antigua: tuba, clarinete picado, armonio, máquina de escribir y tic-tac; 4 compases en menor y luego mayor) o
'patio' (29-dic: palmas sordas y claras, cajón, guitarra de nailon seca con picados y contrabajo que se escurre; pillo y sureño, sin cadencia andaluza) o
'globo' (30-dic: pizzicatos a contratiempo, contrabajo de puntillas, clarinete que pregunta y se calla, escobillas y caja china; juguetón, de tensión que se hincha) o
'chip16' (1-ene: chiptune de 16 bits original que cambia con el juego: nivel, jefa, victoria, agua y nivel 2; secciones en OPC) o
'pasteleria' (2-ene: gypsy-swing de obrador: guitarra que hace la pompe, contrabajo en pizzicato, acordeón suave, violín en pizzicato, cucharillas y varilla de batir; alegre y ligero) o
'feria' (31-dic: vals de carrusel: órgano de vapor con aire y trémolo, tuba «um-pa-pa», caja con escobilla, triángulo y campanillas; 12 compases en mayor y 6 en menor, cromáticos y de vértigo)
"""
import sys
import numpy as np
import soundfile as sf

SR = 44100


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def onepole_lp(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    # filtro de un polo vectorizado por bloques (lfilter sin scipy)
    from itertools import accumulate  # noqa: F401  (mantener simple)
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def lp(x, cutoff):
    try:
        from scipy.signal import lfilter
        a = np.exp(-2 * np.pi * cutoff / SR)
        return lfilter([1 - a], [1, -a], x)
    except ImportError:
        return onepole_lp(x, cutoff)


def saw(f, t):
    return 2 * ((f * t) % 1.0) - 1


def tri(f, t):
    return 2 * np.abs(2 * ((f * t) % 1.0) - 1) - 1


def env_adsr(n, a, d, s, r):
    e = np.ones(n) * s
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    na, nd = min(na, n), min(nd, max(n - na, 0))
    e[:na] = np.linspace(0, 1, na, endpoint=False)
    e[na:na + nd] = np.linspace(1, s, nd, endpoint=False)
    if nr and n > nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def pulse(f, t, duty=0.25):
    return np.where(((f * t) % 1.0) < duty, 1.0, -1.0)


def render_chip(duration, bpm=128, seed=1):
    """Chiptune original (estilo consola de 8 bits): arpegio de onda de pulso, bajo triangular y percusión de ruido."""
    rng = np.random.default_rng(seed)
    beat = 60 / bpm
    bar = 4 * beat
    n = int(duration * SR)
    lead, bass, drums, harm = np.zeros(n), np.zeros(n), np.zeros(n), np.zeros(n)
    progs = [
        ([[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], [45, 41, 48, 43]),
        ([[48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60]], [48, 43, 45, 41]),
        ([[53, 57, 60], [55, 59, 62], [52, 55, 59], [57, 60, 64]], [41, 43, 40, 45]),
    ]
    base_prog, base_roots = progs[seed % len(progs)]
    tr = [0, 2, -3, 5, -1][seed % 5]
    prog = [[x + tr for x in ch] for ch in base_prog]
    roots = [r + tr for r in base_roots]
    # melodía corta que se repite cada 2 compases (índices de acorde + octava)
    mel = [(2, 1), (1, 1), (0, 1), (1, 1), (2, 1), (0, 2), (2, 1), (1, 1)]
    nbars = int(np.ceil(duration / bar)) + 1
    for b in range(nbars):
        i0 = int(b * bar * SR)
        if i0 >= n:
            break
        chord, root = prog[b % 4], roots[b % 4]
        # arpegio en semicorcheas (pulso 12,5 %), suave
        for k in range(16):
            s = i0 + int(k * beat / 4 * SR)
            ln = int(beat / 4 * SR * 0.85)
            if s + ln > n:
                break
            tt = np.arange(ln) / SR
            f = midi(chord[k % 3] + 12 * (1 + (k // 3) % 2))
            harm[s:s + ln] += pulse(f, tt, 0.125) * np.exp(-tt * 14) * 0.10
        # melodía en corcheas (pulso 25 %) desde el compás 1
        if b >= 1:
            for k in range(8):
                idx, octv = mel[(k + 8 * (b % 2)) % 8] if b % 2 == 0 else mel[(7 - k) % 8]
                if k in (3, 7) and b % 2:
                    continue
                s = i0 + int(k * beat / 2 * SR)
                ln = int(beat / 2 * SR * 0.8)
                if s + ln > n:
                    break
                tt = np.arange(ln) / SR
                f = midi(chord[idx] + 12 * octv)
                vib = 1 + 0.004 * np.sin(2 * np.pi * 6 * tt) * (tt > 0.08)
                lead[s:s + ln] += pulse(f * vib, tt, 0.25) * env_adsr(ln, 0.004, 0.06, 0.55, 0.03) * 0.16
        # bajo triangular en corcheas con salto de octava
        for k in range(8):
            s = i0 + int(k * beat / 2 * SR)
            ln = int(beat / 2 * SR * 0.9)
            if s + ln > n:
                break
            tt = np.arange(ln) / SR
            f = midi(root - 12 + (12 if k % 2 else 0))
            bass[s:s + ln] += tri(f, tt) * env_adsr(ln, 0.003, 0.05, 0.7, 0.02) * 0.32
        # percusión de ruido (estilo 8 bits)
        for k in range(8):
            s = i0 + int(k * beat / 2 * SR)
            if s >= n or b < 1:
                continue
            if k in (0, 4):  # bombo: barrido de tono corto
                ln = min(int(0.12 * SR), n - s)
                tt = np.arange(ln) / SR
                f = 60 + 160 * np.exp(-tt * 40)
                drums[s:s + ln] += np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-tt * 30) * 0.30
            elif k in (2, 6):  # caja de ruido
                ln = min(int(0.10 * SR), n - s)
                tt = np.arange(ln) / SR
                drums[s:s + ln] += np.sign(rng.standard_normal(ln)) * np.exp(-tt * 35) * 0.14
            else:  # charles
                ln = min(int(0.03 * SR), n - s)
                tt = np.arange(ln) / SR
                nz = rng.standard_normal(ln)
                drums[s:s + ln] += (nz - lp(nz, 5000)) * np.exp(-tt * 90) * 0.10
    out = lead + harm + bass + drums
    out = lp(out, 7000)
    fi, fo = int(0.3 * SR), int(1.5 * SR)
    out[:fi] *= np.linspace(0, 1, fi)
    out[-fo:] *= np.linspace(1, 0, fo)
    out = np.tanh(out * 1.1)
    out /= np.max(np.abs(out)) + 1e-9
    d = int(0.010 * SR)
    right = np.concatenate([np.zeros(d), out[:-d]]) * 0.5 + out * 0.5
    return np.stack([out, right], axis=1) * 0.8


def render_juguete(duration, bpm=108, seed=1):
    """Pizzicato travieso con marimba, piano de juguete, caja china y chasquidos. Original, en menor, con algo de swing."""
    from scipy.signal import lfilter
    rng = np.random.default_rng(seed)
    beat, n = 60 / bpm, int(duration * SR)
    sw = 0.08 * beat  # la corchea a contratiempo llega un pelín tarde
    pizz, mar, toy, per = np.zeros(n), np.zeros(n), np.zeros(n), np.zeros(n)
    tr = [0, 2, -3, -5, 4][seed % 5]
    # i  VI  iv  V (menor armónica) y su variante; seed elige
    acordes = [([[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]], [45, 41, 38, 40]),
               ([[57, 60, 64], [55, 59, 62], [53, 57, 60], [52, 56, 59]], [45, 43, 41, 40])][seed % 2]
    prog, bajos = acordes
    mel = [[0, 2, 1, 2, 0, None, 1, None], [2, 1, 0, 1, 2, None, None, 0], [0, 1, 2, None, 1, 0, None, 2], [2, None, 1, None, 0, 1, 2, None]]

    def cuerda(f, dur, brillo=0.5):
        L, N = int(dur * SR), max(2, int(round(SR / f - 0.5)))
        x = np.zeros(L)
        x[:N] = lp(rng.uniform(-1, 1, N), 900 + 5200 * brillo)
        a = np.zeros(N + 2); a[0] = 1; a[N] = a[N + 1] = -0.4965
        y = lfilter([1.0], a, x)
        return y / (np.max(np.abs(y)) + 1e-9) * np.exp(-np.arange(L) / SR * 7)

    def lamina(f, dur, k=9):
        t = np.arange(int(dur * SR)) / SR
        return (np.sin(2 * np.pi * f * t) + 0.28 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t * 22) + 0.1 * np.sin(2 * np.pi * 9.2 * f * t) * np.exp(-t * 45)) * np.exp(-t * k)

    def pon(pista, t0, x, g):
        i = int(t0 * SR)
        if i < n:
            m = min(len(x), n - i)
            pista[i:i + m] += x[:m] * g

    for b in range(int(np.ceil(duration / (4 * beat))) + 1):
        t0, ac, ba = b * 4 * beat, [x + tr for x in prog[b % 4]], bajos[b % 4] + tr
        for k in range(8):
            t = t0 + k * beat / 2 + (sw if k % 2 else 0)
            if k in (0, 3, 4, 6):
                pon(pizz, t, cuerda(midi(ba + (7 if k == 3 else 12 if k == 6 else 0)), 0.5, 0.25), 0.62)
            elif k in (2, 5):
                for q in ac:
                    pon(pizz, t, cuerda(midi(q), 0.3, 0.6), 0.2)
            m = mel[(b + seed) % 4][k]
            if m is not None and b >= 1:
                pon(mar, t, lamina(midi(ac[m] + 12), 0.5), 0.34)
                if b % 4 == 3 or b % 2 == 0 and k % 4 == 0:
                    pon(toy, t, lamina(midi(ac[m] + 24), 0.7, 5), 0.13)
            ru = rng.standard_normal(int(0.045 * SR)); tt = np.arange(len(ru)) / SR
            pon(per, t, (ru - lp(ru, 5000)) * np.exp(-tt * 95), 0.05 + 0.05 * (k % 2))
            if k in (2, 6):  # chasquido
                pon(per, t, (ru - lp(ru, 1600)) * np.exp(-tt * 70), 0.2)
            if k in (0, 4):
                tk = np.arange(int(0.16 * SR)) / SR
                pon(per, t, np.sin(2 * np.pi * np.cumsum(48 + 60 * np.exp(-tk * 40)) / SR) * np.exp(-tk * 20), 0.5)
            if k in (3, 7) and b % 2:  # caja china
                tw = np.arange(int(0.07 * SR)) / SR
                pon(per, t, np.sin(2 * np.pi * (980 if k == 3 else 760) * tw) * np.exp(-tw * 60), 0.2)
    out = pizz + mar + toy + per
    fi, fo = int(0.02 * SR), int(0.8 * SR)
    out[:fi] *= np.linspace(0, 1, fi); out[-fo:] *= np.linspace(1, 0, fo)
    out = np.tanh(out * 1.1); out /= np.max(np.abs(out)) + 1e-9
    d = int(0.011 * SR)
    return np.stack([out, np.concatenate([np.zeros(d), (mar + toy + per)[:-d]]) * 0.35 + out * 0.65], axis=1) * 0.8


def render_nochevieja(duration, bpm=132, seed=1):
    """Swing de fin de año: contrabajo que camina, metales con sordina a contratiempo, escobillas, cascabeles y campanitas. Original, en mayor."""
    from scipy.signal import lfilter
    rng = np.random.default_rng(seed)
    beat, n = 60 / bpm, int(duration * SR)
    sw = beat * 0.64  # corchea atresillada
    bajo, met, cam, per = np.zeros(n), np.zeros(n), np.zeros(n), np.zeros(n)
    tr = [0, 2, -3, 3, -5][seed % 5]
    # I6  VI7  ii7  V7  ·  I6  I7  IV6  iv6 (cadencia de big band)
    prog = [([60, 64, 67, 69], 48, [0, 4, 7, 9]), ([61, 64, 67, 69], 45, [0, 4, 7, 10]), ([60, 62, 65, 69], 50, [0, 3, 7, 5]), ([59, 62, 65, 67], 43, [0, 4, 7, 5]),
            ([60, 64, 67, 69], 48, [0, 7, 9, 7]), ([58, 60, 64, 67], 48, [0, 4, 7, 10]), ([57, 60, 62, 65], 41, [0, 4, 7, 9]), ([56, 60, 62, 65], 41, [0, 3, 7, 9])]
    mel = [[(0, 2), (1.64, 3), (2, 2)], [(0.64, 1), (1, 2), (2.64, 0)], [(0, 1), (1, 3), (1.64, 2), (3, 1)], [(0.64, 2), (2, 1)],
           [(0, 3), (1.64, 2), (2, 3), (3.64, 2)], [(1, 1), (2.64, 2)], [(0, 3), (1, 2), (2, 1), (3, 0)], [(0.64, 1), (2, 2)]]

    def pon(pista, t0, x, g):
        i = int(t0 * SR)
        if 0 <= i < n:
            m = min(len(x), n - i); pista[i:i + m] += x[:m] * g

    def cuerda(f, dur):
        L = int(dur * SR); t = np.arange(L) / SR
        s = np.sin(2 * np.pi * f * t) + 0.55 * np.sin(4 * np.pi * f * t) * np.exp(-t * 7) + 0.22 * np.sin(6 * np.pi * f * t) * np.exp(-t * 12)
        r = rng.standard_normal(L); s += lp(r, 1400) * np.exp(-t * 90) * 0.7
        return s * np.exp(-t * 3.6) * np.minimum(1, t / 0.004) * np.minimum(1, (dur - t) / 0.03)

    def metal(f, dur):
        L = int(dur * SR); t = np.arange(L) / SR; v = f * (1 + 0.004 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t * 6) - 0.03 * np.exp(-t * 60))
        ph = np.cumsum(v) / SR; s = 2 * (ph % 1) - 1; e = np.minimum(1, t / 0.014) * np.exp(-t * 5.5) * np.minimum(1, (dur - t) / 0.03)
        s = lp(s, 2100) - lp(s, 520) * 0.55  # sordina: sin graves y con la boca medio tapada
        return s * e

    def lamina(f, dur):
        t = np.arange(int(dur * SR)) / SR
        return (np.sin(2 * np.pi * f * t) + 0.32 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 14) + 0.14 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 30)) * np.exp(-t * 5.5)

    for b in range(int(np.ceil(duration / (4 * beat))) + 1):
        t0, (ac, ra, paso) = b * 4 * beat, prog[b % 8]
        for k in range(4):  # contrabajo que camina
            q = ra + paso[k]; q -= 12 if q > 55 else 0
            pon(bajo, t0 + k * beat, cuerda(midi(q + tr), beat * 0.98), 0.55)
        golpes = [[0.64, 2.64], [1, 2.64], [0.64, 1.64, 3], [1.64, 3.64]][(b + seed) % 4]
        for g in golpes:
            for j, q in enumerate(ac):
                pon(met, t0 + (int(g) + (sw / beat if g % 1 else 0)) * beat, metal(midi(q + tr), 0.24 if g % 1 else 0.34), 0.15 + 0.02 * j)
        if b % 8 not in (3,) or b == 0:
            for g, i in mel[b % 8]:
                pon(cam, t0 + (int(g) + (sw / beat if g % 1 else 0)) * beat, lamina(midi(ac[i] + 24 + tr), 0.9), 0.17)
        for k in range(4):  # escobillas (cha · cha-ca), cascabeles y bombo suave
            for d, v in ((0, 0.16 if k % 2 else 0.09), (sw, 0.07 if k % 2 else 0.0)):
                r = rng.standard_normal(int(0.16 * SR)); tt = np.arange(len(r)) / SR; pon(per, t0 + k * beat + d, (r - lp(r, 3200)) * np.exp(-tt * 26) * np.minimum(1, tt / 0.012), v)
            for d in (0, sw):
                r = rng.standard_normal(int(0.07 * SR)); tt = np.arange(len(r)) / SR; c = sum(np.sin(2 * np.pi * f * tt + f) for f in (5200, 6830, 8120)) / 3; pon(per, t0 + k * beat + d, (0.5 * c + 0.35 * (r - lp(r, 7000))) * np.exp(-tt * 60), 0.10 if d == 0 else 0.06)
            if k in (0, 2):
                tk = np.arange(int(0.2 * SR)) / SR; pon(per, t0 + k * beat, np.sin(2 * np.pi * np.cumsum(46 + 50 * np.exp(-tk * 38)) / SR) * np.exp(-tk * 15), 0.42)
    out = bajo * 0.9 + met + cam + per
    fi, fo = int(0.02 * SR), int(0.8 * SR); out[:fi] *= np.linspace(0, 1, fi); out[-fo:] *= np.linspace(1, 0, fo)
    out = np.tanh(out * 1.1); out /= np.max(np.abs(out)) + 1e-9
    d = int(0.012 * SR)
    return np.stack([out, np.concatenate([np.zeros(d), (met + cam + per)[:-d]]) * 0.35 + out * 0.65], axis=1) * 0.8


def render_maquina(duration, bpm=116, seed=1):
    """Ragtime mecánico: tuba «um-pa», armonio a contratiempo, clarinete picado, tic-tac de reloj, teclas de máquina de escribir y su campanilla. Original.
    Forma pensada para «problema → giro»: 4 compases en la menor, después do mayor (a 116 ppm el giro cae en 8,28 s) y un compás menor de aviso en el 10.º."""
    rng = np.random.default_rng(seed)
    beat, n = 60 / bpm, int(duration * SR)
    sw = beat * 0.58
    tub, arm, cla, per = np.zeros(n), np.zeros(n), np.zeros(n), np.zeros(n)
    Am, E7, C, F, G7, Dm, C7, Fm = [57, 60, 64], [56, 59, 62], [60, 64, 67], [60, 65, 69], [59, 62, 65], [57, 62, 65], [58, 60, 64], [60, 65, 68]
    prog = [(Am, 45), (Am, 45), (Dm, 38), (E7, 40), (C, 48), (F, 41), (G7, 43), (C7, 48), (F, 41), (Am, 45), (E7, 40), (C, 48), (F, 41), (G7, 43), (C, 48), (E7, 40)]
    mel = [[(0, 76), (0.58, 75), (1, 76), (2, 72), (2.58, 69)], [(0, 76), (0.58, 75), (1, 76), (1.58, 81), (3, 76)], [(0, 74), (0.58, 73), (1, 74), (2, 77), (2.58, 74)], [(0, 71), (1, 68), (1.58, 71), (2, 76)],
           [(0, 79), (0.58, 78), (1, 79), (1.58, 84), (3, 79)], [(0, 81), (0.58, 79), (1, 77), (2, 81), (3, 84)], [(0, 83), (0.58, 81), (1, 79), (2, 77), (2.58, 74)], [(0, 76), (0.58, 79), (1, 82), (2, 84)],
           [(0, 81), (1, 77), (1.58, 81), (2, 84)], [(0, 76), (0.58, 75), (1, 74), (1.58, 72), (2, 71)], [(0, 68), (1, 71), (2, 74), (3, 76)], [(0, 79), (0.58, 78), (1, 79), (1.58, 84), (3, 88)],
           [(0, 86), (0.58, 84), (1, 81), (2, 77)], [(0, 79), (0.58, 77), (1, 74), (2, 71), (3, 74)], [(0, 72), (0.58, 76), (1, 79), (2, 84)], [(0, 76), (0.58, 75), (1, 74), (2, 71)]]

    def pon(pista, t0, x, g):
        i = int(t0 * SR)
        if 0 <= i < n:
            m = min(len(x), n - i); pista[i:i + m] += x[:m] * g

    def tuba(f, dur):
        L = int(dur * SR); t = np.arange(L) / SR; ph = np.cumsum(f * (1 - 0.06 * np.exp(-t * 45))) / SR
        s = lp(2 * (ph % 1) - 1, 420) * 1.6 + 0.5 * np.sin(2 * np.pi * ph)
        return s * np.minimum(1, t / 0.018) * np.exp(-t * 4.2) * np.minimum(1, (dur - t) / 0.04)

    def clarinete(f, dur):
        L = int(dur * SR); t = np.arange(L) / SR; ph = np.cumsum(f * (1 + 0.005 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t * 5))) / SR
        s = sum(a * np.sin(2 * np.pi * k * ph) for k, a in ((1, 1.0), (3, 0.42), (5, 0.2), (7, 0.09), (2, 0.05)))
        return s * np.minimum(1, t / 0.012) * np.exp(-t * 4.5) * np.minimum(1, (dur - t) / 0.03)

    def armonio(f, dur):
        L = int(dur * SR); t = np.arange(L) / SR; s = sum(lp(2 * ((f * d * t + 0.3 * d) % 1) - 1, 1500) for d in (0.997, 1.004)); return s * np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.05)

    def tecla(v):  # clac de máquina de escribir
        r = rng.standard_normal(int(0.05 * SR)); tt = np.arange(len(r)) / SR; return ((r - lp(r, 2600)) * np.exp(-tt * 130) + 0.5 * np.sin(2 * np.pi * (1700 + 300 * v) * tt) * np.exp(-tt * 160))

    for b in range(int(np.ceil(duration / (4 * beat))) + 1):
        t0, (ac, ra) = b * 4 * beat, prog[b % 16]
        for k in range(4):
            if k % 2 == 0: pon(tub, t0 + k * beat, tuba(midi(ra - (12 if ra > 46 else 0) + (7 if k == 2 else 0)), beat * 0.9), 0.6)
            else:
                for q in ac: pon(arm, t0 + k * beat, armonio(midi(q), beat * 0.34), 0.085)
        for g, q in mel[b % 16]:
            pon(cla, t0 + (int(g) + (sw / beat if g % 1 else 0)) * beat, clarinete(midi(q - 12), 0.26), 0.2)
        for k in range(8):  # teclas a ritmo de oficina, tic-tac y campanilla de fin de renglón
            t = t0 + (k // 2) * beat + (sw if k % 2 else 0)
            if (k * 5 + b * 3) % 8 not in (2, 5): pon(per, t, tecla(k % 3), 0.15 + 0.07 * (k % 4 == 0))
        for k in range(4):
            tt = np.arange(int(0.05 * SR)) / SR; pon(per, t0 + k * beat, np.sin(2 * np.pi * (1250 if k % 2 else 940) * tt) * np.exp(-tt * 90), 0.13)
            if k in (0, 2): tk = np.arange(int(0.18 * SR)) / SR; pon(per, t0 + k * beat, np.sin(2 * np.pi * np.cumsum(48 + 46 * np.exp(-tk * 40)) / SR) * np.exp(-tk * 17), 0.36)
        if b % 4 == 3: tt = np.arange(int(0.7 * SR)) / SR; pon(per, t0 + 3 * beat, (np.sin(2 * np.pi * 2350 * tt) + 0.4 * np.sin(2 * np.pi * 4710 * tt)) * np.exp(-tt * 6.5), 0.1)
    out = tub * 0.9 + arm + cla + per
    fi, fo = int(0.02 * SR), int(0.8 * SR); out[:fi] *= np.linspace(0, 1, fi); out[-fo:] *= np.linspace(1, 0, fo)
    out = np.tanh(out * 1.05); out /= np.max(np.abs(out)) + 1e-9
    d = int(0.012 * SR)
    return np.stack([out, np.concatenate([np.zeros(d), (arm + cla + per)[:-d]]) * 0.35 + out * 0.65], axis=1) * 0.8


def render_patio(duration, bpm=106, seed=1):
    """Patio de vecinos: palmas (sordas y claras), cajón, guitarra de nailon muy seca (picado + golpe de acorde apagado) y contrabajo con resbalón. Original.
    Pillo y del sur sin tópicos: re menor dórico (re-7 · sol7 · sib6 · la7sus) en vez de la cadencia andaluza; el riff se contesta a sí mismo cada dos compases."""
    from scipy.signal import lfilter
    rng = np.random.default_rng(seed)
    beat, n = 60 / bpm, int(duration * SR)
    gui, bas, pal, caj = np.zeros(n), np.zeros(n), np.zeros(n), np.zeros(n)
    tr = [0, 2, -2, 3, -3][seed % 5]
    prog = [([62, 65, 69, 72], 38), ([62, 65, 67, 71], 43), ([62, 65, 67, 70], 46), ([62, 64, 67, 69], 45), ([62, 65, 69, 72], 38), ([59, 62, 65, 67], 43), ([60, 64, 67, 69], 41), ([61, 64, 67, 69], 45)]
    # riff en semicorcheas (posición, nota): los compases pares preguntan y los impares contestan
    riff = [[(0, 74), (3, 72), (4, 74), (6, 69), (10, 65), (11, 67), (12, 69)], [(2, 71), (3, 72), (4, 71), (7, 67), (10, 65), (12, 67)], [(0, 70), (3, 69), (4, 70), (6, 74), (10, 72), (11, 70), (12, 67)], [(2, 69), (4, 67), (6, 64), (8, 67), (11, 69), (14, 73)],
            [(0, 77), (3, 76), (4, 74), (6, 72), (8, 69), (11, 72), (12, 74)], [(2, 71), (4, 74), (5, 71), (7, 67), (10, 71), (12, 74)], [(0, 72), (3, 69), (4, 67), (7, 65), (10, 67), (11, 69), (12, 72)], [(2, 73), (4, 76), (6, 73), (8, 69), (10, 67), (12, 64)]]

    def pon(pista, t0, x, g):
        i = int(t0 * SR)
        if 0 <= i < n:
            m = min(len(x), n - i); pista[i:i + m] += x[:m] * g

    def nailon(f, dur, brillo=0.4, seca=9.0):  # Karplus-Strong con la mano apagando pronto
        L, N = int(dur * SR), max(2, int(round(SR / f - 0.5))); x = np.zeros(L); r = lp(rng.uniform(-1, 1, N), 700 + 4200 * brillo); p = max(1, int(N * 0.18)); r = r - np.roll(r, p) * 0.7; x[:N] = r
        a = np.zeros(N + 2); a[0] = 1; a[N] = a[N + 1] = -0.4972; y = lfilter([1.0], a, x); t = np.arange(L) / SR; y = y / (np.max(np.abs(y)) + 1e-9) * np.exp(-t * seca)
        caja = np.sin(2 * np.pi * 108 * t) * np.exp(-t * 26) * 0.18; return y + caja

    def contrabajo(f, dur, resb=0.0):
        L = int(dur * SR); t = np.arange(L) / SR; fr = f * (1 - resb * np.exp(-t * 22)); ph = 2 * np.pi * np.cumsum(fr) / SR
        s = np.sin(ph) + 0.5 * np.sin(2 * ph) * np.exp(-t * 6) + 0.2 * np.sin(3 * ph) * np.exp(-t * 11) + lp(rng.standard_normal(L), 1300) * np.exp(-t * 95) * 0.8
        return s * np.exp(-t * 4.2) * np.minimum(1, t / 0.004) * np.minimum(1, (dur - t) / 0.03)

    def palma(clara):  # dos o tres manos que casi coinciden
        L = int(0.14 * SR); x = np.zeros(L)
        for d in (0, 0.006 + 0.004 * rng.random(), 0.012 + 0.006 * rng.random()):
            a = int(d * SR); t = np.arange(L - a) / SR; r = rng.standard_normal(L - a); b = (lp(r, 3400) - lp(r, 1100)) if clara else (lp(r, 1500) - lp(r, 420)) * 1.5; x[a:] += b * np.exp(-t * (62 if clara else 48))
        return x

    def cajon(grave):
        t = np.arange(int(0.22 * SR)) / SR; r = rng.standard_normal(len(t))
        return np.sin(2 * np.pi * np.cumsum(58 + 60 * np.exp(-t * 34)) / SR) * np.exp(-t * 17) + lp(r, 500) * np.exp(-t * 60) * 0.3 if grave else (r - lp(r, 1800)) * np.exp(-t * 58) * 0.5 + np.sin(2 * np.pi * 310 * t) * np.exp(-t * 46) * 0.35

    s16 = beat / 4
    for b in range(int(np.ceil(duration / (4 * beat))) + 1):
        t0, (ac, ra) = b * 4 * beat, prog[b % 8]
        for k, q, dr, rs in ((0, 0, 0.8, 0.12), (3, 7, 0.35, 0), (6, 12, 0.35, 0), (8, 0, 0.6, 0), (11, 10 if b % 2 else 7, 0.35, 0), (14, -1 if b % 4 == 3 else 5, 0.3, 0.06)):
            pon(bas, t0 + k * s16, contrabajo(midi(ra + q + tr - (12 if ra + q > 52 else 0)), dr, rs), 0.55 if k in (0, 8) else 0.4)
        for k, q in riff[b % 8]:
            pon(gui, t0 + k * s16 + 0.004 * rng.random(), nailon(midi(q + tr), 0.5, 0.6, 7), 0.62)
        for k in (4, 12, 14) if b % 2 else (4, 7, 12):  # golpe de acorde apagado (rasgueo de tres dedos)
            for j, q in enumerate(ac): pon(gui, t0 + k * s16 + j * 0.007, nailon(midi(q + tr), 0.16, 0.4, 24), 0.26)
        for k in range(16):  # palmas: sordas a contratiempo y claras en 2 y 4
            if k in (4, 12): pon(pal, t0 + k * s16, palma(True), 0.34)
            elif k in (2, 6, 7, 10, 14, 15): pon(pal, t0 + k * s16, palma(False), 0.17 if k in (7, 15) else 0.24)
        for k, gr, v in ((0, 1, 0.75), (3, 0, 0.22), (6, 1, 0.42), (8, 1, 0.6), (11, 0, 0.26), (14, 0, 0.2)): pon(caj, t0 + k * s16, cajon(gr), v)
        if b % 4 == 3:
            for i, k in enumerate((12, 13, 14, 15)): pon(pal, t0 + k * s16, palma(i % 2 == 0), 0.3)
    out = gui * 1.15 + bas * 0.55 + pal * 1.25 + caj * 0.5
    fi, fo = int(0.01 * SR), int(0.6 * SR); out[:fi] *= np.linspace(0, 1, fi); out[-fo:] *= np.linspace(1, 0, fo)
    out = np.tanh(out * 1.1); out /= np.max(np.abs(out)) + 1e-9
    d = int(0.012 * SR)
    return np.stack([out, np.concatenate([np.zeros(d), (gui + pal)[:-d]]) * 0.35 + out * 0.65], axis=1) * 0.8


def render_globo(duration, bpm=114, seed=1):
    """Globo que sube y puede reventar: pizzicatos a contratiempo, contrabajo de puntillas, clarinete que pregunta y se calla, escobillas y una caja china. Original.
    Do menor con blues (do-6 · la♭7 · re semidisminuido · sol7♭9), corcheas con swing; cada dos compases el clarinete deja la frase colgando."""
    from scipy.signal import lfilter
    rng = np.random.default_rng(seed); beat, n = 60 / bpm, int(duration * SR); piz, cla, bas, esc = np.zeros(n), np.zeros(n), np.zeros(n), np.zeros(n); tr = [0, 2, -2, 3, -3][seed % 5]
    prog = [([60, 63, 67, 69], 36, 43), ([60, 63, 66, 68], 44, 39), ([60, 62, 65, 68], 38, 44), ([59, 62, 65, 68], 43, 38), ([60, 63, 67, 69], 36, 43), ([58, 61, 64, 67], 40, 36), ([60, 63, 65, 68], 41, 36), ([59, 62, 65, 68], 43, 47)]
    # clarinete: (corchea con swing, nota, duración en negras); None = se queda callado y deja sitio a la voz
    mel = [[(1, 67, .45), (2, 72, .4), (3, 70, .3), (4, 71, 1.3)], [(5, 68, .3), (6, 67, .3), (7, 63, .8)], [(1, 65, .4), (2, 68, .4), (3, 72, .3), (4, 70, .9)], [(3, 71, .3), (4, 68, .3), (5, 65, .3), (6, 62, 1.0)],
           [(0, 63, .3), (1, 67, .3), (2, 69, .3), (3, 75, 1.2)], [(4, 73, .4), (5, 70, .3), (6, 67, .3), (7, 64, .7)], [(1, 65, .3), (2, 68, .3), (3, 72, .3), (5, 77, .8)], [(2, 74, .3), (3, 71, .3), (4, 68, .3), (6, 67, .9)]]

    def pon(pista, t0, x, g):
        i = int(t0 * SR)
        if 0 <= i < n: m = min(len(x), n - i); pista[i:i + m] += x[:m] * g

    def pizz(f, dur=0.34, brillo=0.5):  # cuerda pulsada con la yema: Karplus-Strong muy seca y caja de violín
        L, N = int(dur * SR), max(2, int(round(SR / f - 0.5))); x = np.zeros(L); r = lp(rng.uniform(-1, 1, N), 900 + 3600 * brillo); x[:N] = r - r.mean(); a = np.zeros(N + 2); a[0] = 1; a[N] = a[N + 1] = -0.4955; y = lfilter([1.0], a, x)
        t = np.arange(L) / SR; y = y / (np.max(np.abs(y)) + 1e-9) * np.exp(-t * 13); return (y + np.sin(2 * np.pi * 290 * t) * np.exp(-t * 42) * 0.16) * np.minimum(1, (dur - t) / 0.02)

    def clarinete(f, dur):  # armónicos impares, soplo y ataque redondo
        L = int(dur * SR); t = np.arange(L) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + 0.004 * np.sin(2 * np.pi * 5.1 * t) * np.minimum(1, t / 0.25) - 0.02 * np.exp(-t * 40))) / SR
        s = np.sin(ph) + 0.42 * np.sin(3 * ph) + 0.16 * np.sin(5 * ph) + 0.07 * np.sin(7 * ph) + 0.05 * np.sin(2 * ph) + lp(rng.standard_normal(L), 2200) * 0.03; return s * np.minimum(1, t / 0.035) * np.minimum(1, (dur - t) / 0.07) * (0.85 + 0.15 * np.exp(-t * 5))

    def contrabajo(f, dur):
        L = int(dur * SR); t = np.arange(L) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + 0.05 * np.exp(-t * 45))) / SR
        return (np.sin(ph) + 0.5 * np.sin(2 * ph) * np.exp(-t * 7) + 0.2 * np.sin(3 * ph) * np.exp(-t * 12) + lp(rng.standard_normal(L), 1100) * np.exp(-t * 90) * 0.7) * np.exp(-t * 4.6) * np.minimum(1, t / 0.005) * np.minimum(1, (dur - t) / 0.03)

    def escobilla(dur, fuerte):
        L = int(dur * SR); t = np.arange(L) / SR; r = rng.standard_normal(L); return (lp(r, 7000) - lp(r, 2400)) * (np.exp(-t * 34) if fuerte else np.sin(np.pi * t / dur) ** 1.5 * 0.4)

    def chinita(f):
        t = np.arange(int(0.09 * SR)) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.51 * t)) * np.exp(-t * 62)

    sw = lambda q: (q // 2) * beat + (0.64 * beat if q % 2 else 0)  # corchea q con swing
    for b in range(int(np.ceil(duration / (4 * beat))) + 1):
        t0, (ac, r1, r2) = b * 4 * beat, prog[b % 8]
        for q, m, d in ((0, r1, .75), (4, r2, .6), (7, r2 + 1 if b % 2 else r1 + 11 if r1 < 40 else r1 - 1, .3)): pon(bas, t0 + sw(q), contrabajo(midi(m + tr), d), 0.62 if q == 0 else 0.46)
        for q in (1, 3, 5, 7) if b % 4 != 3 else (1, 3, 5):  # pizzicatos a contratiempo: acorde en dos golpes de mano
            for j, m in enumerate(ac[::-1] if q in (3, 7) else ac): pon(piz, t0 + sw(q) + j * 0.004, pizz(midi(m + tr), 0.26, 0.35), 0.17)
        for q, m in ((0, ac[0] + 12), (2, ac[1] + 12), (4, ac[2] + 12), (6, ac[3] + 12)) if b % 2 == 0 else ((0, ac[3] + 12), (2, ac[2] + 12), (6, ac[1] + 12)): pon(piz, t0 + sw(q), pizz(midi(m + tr), 0.32, 0.7), 0.3)
        for q, m, d in mel[b % 8]: pon(cla, t0 + sw(q) + 0.012, clarinete(midi(m + tr), d * beat), 0.3)
        for k in range(4): pon(esc, t0 + k * beat, escobilla(beat * 0.95, False), 0.35); pon(esc, t0 + k * beat + 0.64 * beat, escobilla(0.1, True), 0.16)
        for k in (1, 3): pon(esc, t0 + k * beat, escobilla(0.16, True), 0.5)
        for q, f in ((2, 1180), (5, 880), (7, 1180)) if b % 2 else ((3, 880), (6, 1180)): pon(esc, t0 + sw(q), chinita(f), 0.13)
    out = piz * 1.0 + cla * 0.52 + bas * 0.6 + esc * 0.55; fi, fo = int(0.01 * SR), int(0.6 * SR); out[:fi] *= np.linspace(0, 1, fi); out[-fo:] *= np.linspace(1, 0, fo)
    out = np.tanh(out * 1.15); out /= np.max(np.abs(out)) + 1e-9; d = int(0.013 * SR); return np.stack([out, np.concatenate([np.zeros(d), (piz + cla * 0.4)[:-d]]) * 0.35 + out * 0.65], axis=1) * 0.8


def render_feria(duration, bpm=162, seed=1):
    """Vals de feria: tuba en el 1, órgano de vapor (calíope) a contratiempo y con la melodía, caja, triángulo y campanillas. Ciclo de 18 compases: 12 en mayor (alegre) + 6 en menor (vértigo). Original."""
    rng = np.random.default_rng(seed); beat, n = 60 / bpm, int(duration * SR); bar = 3 * beat; tuba, org, mel, cam, per = (np.zeros(n) for _ in range(5)); tr = [0, 2, -2, 3, -3][seed % 5]
    # mayor: I I V7 V7 · V7 V7 I I · I7 IV iv/I V7      menor (relativo): i VII6 VI V · cromática descendente
    prog = [(48, [64, 67, 72]), (43, [64, 67, 72]), (43, [62, 65, 71]), (47, [62, 67, 71]), (43, [62, 65, 71]), (50, [62, 65, 71]), (48, [64, 67, 72]), (52, [64, 67, 72]), (48, [64, 67, 70]), (41, [65, 69, 72]), (44, [65, 68, 72]), (43, [62, 65, 71]),
            (45, [64, 69, 72]), (44, [64, 68, 71]), (43, [64, 67, 72]), (42, [63, 66, 69]), (41, [65, 69, 72]), (40, [62, 68, 71])]
    M = [[(0, 79, 1), (1, 76, 0.5), (1.5, 79, 0.5), (2, 84, 1)], [(0, 83, 0.5), (0.5, 84, 0.5), (1, 79, 2)], [(0, 77, 1), (1, 74, 0.5), (1.5, 77, 0.5), (2, 83, 1)], [(0, 81, 0.5), (0.5, 79, 0.5), (1, 77, 2)], [(0, 74, 1), (1, 77, 1), (2, 81, 1)], [(0, 79, 0.5), (0.5, 78, 0.5), (1, 79, 1), (2, 71, 1)], [(0, 72, 1), (1, 76, 1), (2, 79, 1)], [(0, 84, 2)],
         [(0, 82, 1), (1, 79, 0.5), (1.5, 76, 0.5), (2, 72, 1)], [(0, 81, 1), (1, 77, 0.5), (1.5, 81, 0.5), (2, 84, 1)], [(0, 80, 1), (1, 77, 1), (2, 72, 1)], [(0, 74, 0.5), (0.5, 76, 0.5), (1, 77, 0.5), (1.5, 79, 0.5), (2, 71, 1)],
         [(0, 81, 0.5), (0.5, 80, 0.5), (1, 81, 0.5), (1.5, 76, 0.5), (2, 72, 1)], [(0, 80, 0.5), (0.5, 79, 0.5), (1, 80, 0.5), (1.5, 76, 0.5), (2, 71, 1)], [(0, 79, 0.5), (0.5, 78, 0.5), (1, 79, 0.5), (1.5, 76, 0.5), (2, 72, 1)], [(0, 78, 0.5), (0.5, 77, 0.5), (1, 78, 0.5), (1.5, 75, 0.5), (2, 72, 1)], [(0, 77, 0.5), (0.5, 81, 0.5), (1, 84, 0.5), (1.5, 81, 0.5), (2, 77, 1)], [(0, 76, 0.5), (0.5, 80, 0.5), (1, 83, 0.5), (1.5, 80, 0.5), (2, 86, 1)]]

    def pon(pista, t0, x, g):
        i = int(t0 * SR)
        if 0 <= i < n: m = min(len(x), n - i); pista[i:i + m] += x[:m] * g

    def silbato(f, dur):  # tubo de vapor: casi seno, con aire, un golpe de presión al abrir y trémolo
        L = int(dur * SR); t = np.arange(L) / SR; v = f * (1 - 0.035 * np.exp(-t * 55) + 0.0045 * np.sin(2 * np.pi * 6.3 * t + f)); ph = 2 * np.pi * np.cumsum(v) / SR; r = rng.standard_normal(L)
        s = np.sin(ph) + 0.26 * np.sin(2 * ph) + 0.13 * np.sin(3 * ph) + 0.05 * np.sin(5 * ph); a = _banda(r, f * 0.85, f * 2.2) * (0.35 + 1.1 * np.exp(-t * 30))
        return (s + a) * np.minimum(1, t / 0.012) * np.minimum(1, np.maximum(0, dur - t) / 0.035) * (0.92 + 0.08 * np.sin(2 * np.pi * 6.3 * t))

    def _banda(x, a, b): return lp(x, min(b, 9000)) - lp(x, a)

    def bajo(f, dur):  # tuba de juguete
        L = int(dur * SR); t = np.arange(L) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + 0.05 * np.exp(-t * 45))) / SR; s = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph) + 0.14 * np.sin(4 * ph)
        return np.tanh(s * 1.2) * np.minimum(1, t / 0.016) * np.exp(-t * 4.2) * np.minimum(1, np.maximum(0, dur - t) / 0.04)

    def lam(f, dur=0.8):
        t = np.arange(int(dur * SR)) / SR; return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 16)) * np.exp(-t * 6.5)

    for b in range(int(np.ceil(duration / bar)) + 1):
        t0, k = b * bar, b % 18; ra, ac = prog[k]; menor = k >= 12
        pon(tuba, t0, bajo(midi(ra - 12 + tr), beat * 1.25), 0.62); pon(tuba, t0, bajo(midi(ra + tr), beat * 0.9), 0.2)
        for g in (1, 2):
            for j, q in enumerate(ac): pon(org, t0 + g * beat, silbato(midi(q + tr), beat * 0.42), 0.085)
        for g, q, d in M[k]:
            pon(mel, t0 + g * beat, silbato(midi(q + tr), d * beat * 0.86), 0.145 if not menor else 0.12)
            if g in (0, 2) and not menor or menor and g == 0: pon(cam, t0 + g * beat, lam(midi(q + 12 + tr)), 0.10)
        for g, v in ((0, 0.05), (1, 0.15), (2, 0.13), *(((2.5, 0.08),) if k % 4 == 3 or menor else ())):  # caja con escobilla
            r = rng.standard_normal(int(0.12 * SR)); tt = np.arange(len(r)) / SR; pon(per, t0 + g * beat, (r - lp(r, 2100)) * np.exp(-tt * 38) * np.minimum(1, tt / 0.004), v)
        tk = np.arange(int(0.2 * SR)) / SR; pon(per, t0, np.sin(2 * np.pi * np.cumsum(48 + 46 * np.exp(-tk * 40)) / SR) * np.exp(-tk * 15), 0.34)
        if k % 2 == 0: tt = np.arange(int(0.5 * SR)) / SR; pon(per, t0 + 2 * beat, sum(np.sin(2 * np.pi * f * tt) for f in (4650, 7310, 9120)) / 3 * np.exp(-tt * 9), 0.05)
    out = tuba * 0.9 + org + mel + cam + per; fi, fo = int(0.02 * SR), int(0.8 * SR); out[:fi] *= np.linspace(0, 1, fi); out[-fo:] *= np.linspace(1, 0, fo); out = np.tanh(out * 1.15); out /= np.max(np.abs(out)) + 1e-9
    d = int(0.011 * SR); return np.stack([out, np.concatenate([np.zeros(d), (org + mel + cam + per)[:-d]]) * 0.35 + out * 0.65], axis=1) * 0.8


def render_pasteleria(duration, bpm=176, seed=1):
    """Gypsy-swing de obrador: guitarra que hace «la pompe» (cuerda apagada en 2 y 4), contrabajo en pizzicato, acordeón suave con la melodía, violín en pizzicato que contesta,
    cucharillas y varilla de batir en vez de batería. 16 compases en do mayor con dominantes secundarios. Original."""
    rng = np.random.default_rng(seed); beat, n = 60 / bpm, int(duration * SR); bar = 4 * beat; gui, baj, aco, piz, per = (np.zeros(n) for _ in range(5)); tr = [0, 2, -3, 3, -2][seed % 5]; sw = lambda q: (np.floor(q) + (q % 1) * (1.28 if q % 1 >= 0.5 else 1.0)) * beat
    A = [(48, 43, [64, 67, 69]), (48, 43, [64, 67, 69]), (45, 40, [61, 64, 67]), (45, 40, [61, 64, 67]), (50, 45, [60, 66, 69]), (43, 50, [59, 65, 69]), (48, 43, [64, 67, 69]), (43, 47, [59, 65, 67]),
         (48, 52, [64, 67, 70]), (41, 48, [60, 65, 69]), (42, 45, [60, 63, 69]), (43, 48, [60, 64, 67]), (45, 49, [61, 67, 69]), (50, 43, [60, 65, 66]), (48, 43, [64, 67, 69]), (43, 43, [62, 65, 71])]
    M = [[(0, 76, 0.5), (0.5, 79, 0.5), (1, 81, 1), (2.5, 79, 0.5), (3, 76, 1)], [(0.5, 72, 0.5), (1, 74, 0.5), (1.5, 75, 0.5), (2, 76, 2)], [(0, 73, 0.5), (0.5, 76, 0.5), (1, 79, 1), (2, 81, 0.5), (2.5, 82, 0.5), (3, 81, 1)], [(0, 79, 1), (1.5, 76, 0.5), (2, 73, 2)],
         [(0.5, 74, 0.5), (1, 78, 0.5), (1.5, 81, 0.5), (2, 84, 1), (3, 81, 1)], [(0, 83, 0.5), (0.5, 81, 0.5), (1, 77, 1), (2, 74, 1), (3, 71, 1)], [(0, 72, 1), (1.5, 76, 0.5), (2, 79, 2)], [(1, 78, 0.5), (1.5, 79, 0.5), (2, 83, 2)],
         [(0, 82, 0.5), (0.5, 84, 0.5), (1, 82, 0.5), (1.5, 79, 0.5), (2, 76, 2)], [(0, 81, 1), (1, 77, 0.5), (1.5, 81, 0.5), (2, 84, 2)], [(0, 81, 0.5), (0.5, 78, 0.5), (1, 75, 1), (2, 78, 0.5), (2.5, 81, 0.5), (3, 84, 1)], [(0, 79, 1.5), (2, 76, 1), (3, 79, 1)],
         [(0.5, 76, 0.5), (1, 73, 0.5), (1.5, 76, 0.5), (2, 79, 0.5), (2.5, 81, 1.5)], [(0, 78, 1), (1, 74, 1), (2, 77, 0.5), (2.5, 74, 0.5), (3, 71, 1)], [(0, 72, 0.5), (0.5, 76, 0.5), (1, 79, 0.5), (1.5, 81, 0.5), (2, 84, 2)], [(1, 79, 0.5), (1.5, 78, 0.5), (2, 79, 1)]]

    def pon(pista, t0, x, g):
        i = int(t0 * SR)
        if 0 <= i < n: m = min(len(x), n - i); pista[i:i + m] += x[:m] * g

    def pulsa(f, dur, apaga, brillo):  # Karplus-Strong vectorizado por periodos
        P = max(2, int(SR / f)); L = int(dur * SR); buf = lp(rng.standard_normal(P), brillo); buf -= buf.mean(); out = np.zeros(L); i = 0
        while i < L: m = min(P, L - i); out[i:i + m] = buf[:m]; buf = 0.5 * (buf + np.roll(buf, 1)); i += P
        t = np.arange(L) / SR; return out / (np.max(np.abs(out)) + 1e-9) * np.exp(-t * apaga) * np.minimum(1, (dur - t) / 0.01)

    def fuelle(f, dur):  # dos lengüetas casi iguales (batido lento), ataque de aire y fuelle que respira
        L = int(dur * SR); t = np.arange(L) / SR; s = np.zeros(L)
        for d in (1.0, 1.0042): ph = 2 * np.pi * f * d * t; s += sum(np.sin(k * ph + k) * a for k, a in ((1, 1), (2, 0.55), (3, 0.42), (4, 0.2), (5, 0.16), (6, 0.07), (7, 0.05)))
        return s * np.minimum(1, t / 0.035) * np.minimum(1, np.maximum(0, dur - t) / 0.06) * (0.86 + 0.14 * np.sin(2 * np.pi * 5.2 * t + f)) * (0.75 + 0.25 * np.sin(np.pi * np.minimum(1, t / max(dur, 0.2))))

    def cuchara(f):
        t = np.arange(int(0.07 * SR)) / SR; return (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 1.51 * t)) * np.exp(-t * 95)

    for b in range(int(np.ceil(duration / bar)) + 1):
        t0, k = b * bar, b % 16; r1, r2, ac = A[k]
        for q, nt in ((0, r1), (2, r2)): pon(baj, t0 + q * beat, pulsa(midi(nt - 12 + tr), beat * 1.7, 4.2, 900), 0.95)
        if k % 4 == 3: pon(baj, t0 + 3 * beat, pulsa(midi(A[(k + 1) % 16][0] - 13 + tr), beat * 0.9, 6, 900), 0.7)
        for q in range(4):
            sec = q % 2 == 1
            for j, nt in enumerate(ac): pon(gui, t0 + q * beat + 0.006 * j, pulsa(midi(nt - 12 * (j == 0) + tr), 0.1 if sec else 0.24, 30 if sec else 12, 3200 if sec else 2100), 0.30 if sec else 0.2)
        for q, nt, d in M[k]: pon(aco, t0 + sw(q), fuelle(midi(nt + tr), d * beat * 0.92), 0.075)
        for j, nt in enumerate((ac[0], ac[2])): pon(aco, t0, fuelle(midi(nt + tr), beat * 3.6), 0.02)
        if k % 2 == 1:
            for j, q in enumerate((2.5, 3, 3.5)): pon(piz, t0 + sw(q), pulsa(midi(ac[(j + k) % 3] + 24 + tr), 0.22, 16, 5200), 0.3)
        for q, g in ((1, 0.17), (1.5, 0.07), (3, 0.19), (3.5, 0.09)): pon(per, t0 + sw(q), cuchara(2050 if q < 2 else 2320), g)
        for q in (0, 1, 2, 3):  # varilla contra el cuenco: media vuelta por pulso
            L = int(beat * 0.9 * SR); t = np.arange(L) / SR; r = rng.standard_normal(L); pon(per, t0 + q * beat, (r - lp(r, 4200)) * np.sin(np.pi * t / t[-1]) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 34 * t)), 0.03 if q % 2 else 0.045)
    aco = lp(aco, 2600); out = baj * 0.62 + gui * 0.9 + aco * 1.0 + piz * 0.55 + per * 0.8; fi, fo = int(0.01 * SR), int(0.7 * SR); out[:fi] *= np.linspace(0, 1, fi); out[-fo:] *= np.linspace(1, 0, fo); out = np.tanh(out * 1.1); out /= np.max(np.abs(out)) + 1e-9
    d = int(0.012 * SR); return np.stack([out, np.concatenate([np.zeros(d), (gui * 0.9 + piz + per + aco * 0.7)[:-d]]) * 0.35 + out * 0.65], axis=1) * 0.8


OPC = {}  # opciones por estilo que el sonido.py de un reel puede fijar antes de mezclar. chip16: {"secciones": [(segundo, "nivel"|"jefa"|"victoria"|"agua"|"nivel2"), …]}


def render_chip16(duration, bpm=138, seed=1):
    """Chiptune de 16 bits (R6 v2 «tu nómina es un videojuego»): bajo de pulso que salta, piano FM a contratiempo, melodía de onda de pulso con eco y batería pequeña.
    La música juega la partida: cada sección (OPC["secciones"]) cambia de dibujo en su sitio exacto. Melodía, armonía y dibujos originales."""
    rng = np.random.default_rng(seed); n = int(duration * SR); st = 60 / bpm / 4; lead, eco, pia, baj, bat = (np.zeros(n) for _ in range(5)); sec = OPC.get("secciones") or [(0.0, "nivel")]; tono = [0, 2, -2, 3, -3][seed % 5]

    def pon(pista, t0, x, g):
        i = int(t0 * SR)
        if 0 <= i < n: m = min(len(x), n - i); pista[i:i + m] += x[:m] * g

    def pul(f, dur, duty=0.25, a=0.004, dec=5.0, vib=0.0):  # pulso suavizado (menos áspero que el de 8 bits)
        L = int(dur * SR); t = np.arange(L) / SR; ph = np.cumsum(f * (1 + vib * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t / 0.12))) / SR; w = np.tanh((np.sin(2 * np.pi * ph) - np.cos(np.pi * duty)) * 5)
        return (w - w.mean()) * np.minimum(1, t / a) * np.exp(-t * dec) * np.minimum(1, np.maximum(0, dur - t) / 0.012)

    def fm(f, dur, r=2.0, i0=2.4, dec=6.0):
        L = int(dur * SR); t = np.arange(L) / SR; return np.sin(2 * np.pi * f * t + i0 * np.exp(-t * 11) * np.sin(2 * np.pi * f * r * t)) * np.exp(-t * dec) * np.minimum(1, t / 0.003) * np.minimum(1, np.maximum(0, dur - t) / 0.02)

    def bombo(): t = np.arange(int(0.16 * SR)) / SR; return np.sin(2 * np.pi * np.cumsum(46 + 130 * np.exp(-t * 42)) / SR) * np.exp(-t * 20)
    def caja(): t = np.arange(int(0.12 * SR)) / SR; r = np.repeat(rng.standard_normal(len(t) // 3 + 1), 3)[:len(t)]; return (r - lp(r, 700)) * np.exp(-t * 34) * 0.5 + np.sin(2 * np.pi * 196 * t) * np.exp(-t * 40) * 0.5
    def plato(): t = np.arange(int(0.05 * SR)) / SR; r = rng.standard_normal(len(t)); return (r - lp(r, 6000)) * np.exp(-t * 90)

    # tema (4 compases de 16): (paso, nota, pasos)
    MEL = [[(0, 78, 2), (3, 81, 1), (4, 83, 2), (7, 81, 1), (8, 78, 3), (12, 76, 1), (13, 78, 1), (14, 74, 2)], [(0, 71, 2), (3, 74, 1), (4, 76, 2), (7, 79, 1), (8, 78, 2), (10, 76, 2), (12, 74, 3)],
           [(0, 78, 1), (1, 79, 1), (2, 81, 2), (5, 86, 2), (8, 85, 2), (10, 81, 2), (12, 78, 2), (14, 81, 2)], [(0, 79, 3), (4, 76, 2), (6, 73, 2), (8, 76, 1), (9, 79, 1), (10, 83, 2), (13, 81, 3)]]
    ARM = [(38, [66, 69, 74, 76]), (43, [67, 71, 74, 78]), (47, [66, 69, 74, 78]), (45, [67, 73, 76, 79])]; BAJ = [0, None, None, 12, None, 0, None, 7, 0, None, 12, None, None, 7, 0, 12]
    JEF = [0, 0, 1, 0, 3, 0, 6, 5, 0, 0, 1, 0, 8, 7, 6, 3]
    for q, (t0, que) in enumerate(sec):
        t1 = sec[q + 1][0] if q + 1 < len(sec) else duration; k = 0
        while t0 + k * st < t1 - 0.02:
            t = t0 + k * st; c, p = (k // 16) % 4, k % 16; tr = tono + (2 if que == "nivel2" else 0); ra, ac = ARM[c]; corta = min(1.0, (t1 - t) / (4 * st))
            if que in ("nivel", "nivel2"):
                if BAJ[p] is not None: pon(baj, t, pul(midi(ra + BAJ[p] + tr), st * 1.5, 0.5, dec=7), 0.30)
                if p in (2, 6, 10, 14) or que == "nivel2" and p in (5, 13):
                    for z in ac[:3]: pon(pia, t, fm(midi(z + tr), st * 1.6), 0.085)
                for (a, z, d) in MEL[c]:
                    if a == p: pon(lead, t, pul(midi(z + tr), min(d * st * 0.92, t1 - t), 0.25, dec=3.2, vib=0.005 if d > 2 else 0), 0.125)
                if p in (0, 7, 8) or que == "nivel2" and p == 11: pon(bat, t, bombo(), 0.42)
                if p in (4, 12): pon(bat, t, caja(), 0.26)
                if p % 2 == 0 or que == "nivel2": pon(bat, t, plato(), 0.10 if p % 4 == 2 else 0.055)
            elif que == "jefa":
                pon(baj, t, pul(midi(38 + tono + JEF[p]), st * 0.9, 0.35, dec=9), 0.34)
                if p in (0, 6, 12):
                    for z in (50, 56, 59): pon(pia, t, pul(midi(z + tono + (1 if p == 12 else 0)), st * 1.8, 0.12, dec=10), 0.06)
                if p % 4 == 0: pon(bat, t, bombo(), 0.5)
                if p % 4 == 2: pon(bat, t, caja(), 0.16)
            elif que == "victoria":
                arp = [62, 66, 69, 73, 76, 78, 81, 85]
                if k < 8: pon(lead, t, pul(midi(arp[k] + tono + 5), st * 1.3, 0.25, dec=6), 0.13)
                if k == 0:
                    for z in (43, 55, 62, 66, 71): pon(pia, t, fm(midi(z + tono), 1.6, 1.0, 1.6, 2.2), 0.11)
                if k >= 8 and p % 2 == 0: pon(pia, t, fm(midi(ac[(k // 2) % 4] + 12 + tono), st * 2.4, 3.0, 1.2, 7), 0.10)
                if k >= 8 and p in (0, 6, 8): pon(baj, t, pul(midi(ra + tono), st * 1.8, 0.5, dec=5), 0.26)
                if p in (0, 8): pon(bat, t, bombo(), 0.4)
                if p in (4, 12): pon(bat, t, caja(), 0.2)
            elif que == "agua":
                pon(pia, t, fm(midi([74, 78, 81, 85, 88, 85, 81, 78][k % 8] + tono - (0 if (k // 16) % 2 == 0 else 3)), st * 3.2, 3.5, 0.9, 6), 0.075)
                if p in (0, 6, 10): pon(baj, t, pul(midi((43 if (k // 16) % 2 == 0 else 40) + tono), st * 2.4, 0.5, dec=4), 0.24)
                if p in (4, 12): pon(bat, t, plato(), 0.14)
                if p in (0, 10): pon(bat, t, bombo(), 0.3)
            k += 1
    d1 = int(3 * st * SR); eco[d1:] += lp(lead, 2600)[:-d1] * 0.34; eco[2 * d1:] += lp(lead, 1800)[:-2 * d1] * 0.15
    out = lp(lead, 7500) + pia + lp(baj, 2600) + bat; fi, fo = int(0.01 * SR), int(0.5 * SR); out[:fi] *= np.linspace(0, 1, fi); out[-fo:] *= np.linspace(1, 0, fo); out = np.tanh(out * 1.2); m = np.max(np.abs(out)) + 1e-9; out /= m; eco /= m
    d = int(0.012 * SR); der = np.concatenate([np.zeros(d), (pia + lead * 0.5)[:-d]]) / m; return np.stack([out * 0.9 + eco * 0.9, out * 0.72 + der * 0.35 + eco * 0.6], axis=1) * 0.8


def render_cabalgata(duration, bpm=122, seed=1):
    """Pasacalles de papel (roscón de Reyes, 3-ene): charanga en miniatura. Caja con bordones y redobles que llevan a cada vuelta, bombo y platillos de mano, tuba en el pulso,
    dos clarinetes a contratiempo y la melodía en lira (glockenspiel), con un flautín que contesta. 2/4, 16 compases (8 en mayor + 8 con dominantes que bajan). Melodía original."""
    rng = np.random.default_rng(seed); beat, n = 60 / bpm, int(duration * SR); bar = 2 * beat; lira, cla, tub, per, fla = (np.zeros(n) for _ in range(5)); tr = [0, 2, -2, 3, -3][seed % 5]
    A = [(53, 48, [60, 65, 69]), (53, 48, [60, 65, 69]), (48, 43, [58, 64, 67]), (48, 52, [58, 64, 67]), (50, 45, [57, 62, 65]), (46, 53, [58, 62, 65]), (48, 43, [58, 64, 67]), (53, 48, [60, 65, 69]),
         (46, 53, [58, 62, 65]), (53, 48, [57, 60, 65]), (43, 50, [59, 62, 65]), (48, 43, [58, 64, 67]), (53, 57, [60, 65, 69]), (50, 54, [60, 62, 66]), (43, 48, [58, 62, 67]), (53, 53, [60, 65, 69])]
    M = [[(0, 77, .5), (.5, 81, .25), (.75, 84, .25), (1, 81, .5), (1.5, 84, .5)], [(0, 89, .75), (.75, 88, .25), (1, 84, 1)], [(0, 82, .5), (.5, 79, .25), (.75, 76, .25), (1, 79, .5), (1.5, 82, .5)], [(0, 88, .75), (.75, 86, .25), (1, 84, 1)],
         [(0, 86, .25), (.25, 84, .25), (.5, 81, .5), (1, 77, .5), (1.5, 81, .5)], [(0, 82, .5), (.5, 86, .5), (1, 89, .5), (1.5, 86, .5)], [(0, 84, .25), (.25, 82, .25), (.5, 79, .25), (.75, 82, .25), (1, 84, .5), (1.5, 88, .5)], [(0, 89, 1), (1.5, 84, .5)],
         [(0, 86, .5), (.5, 82, .25), (.75, 86, .25), (1, 89, .75), (1.75, 86, .25)], [(0, 84, .5), (.5, 81, .5), (1, 77, 1)], [(0, 83, .25), (.25, 86, .25), (.5, 83, .25), (.75, 79, .25), (1, 86, .5), (1.5, 83, .5)], [(0, 84, .5), (.5, 82, .25), (.75, 79, .25), (1, 76, 1)],
         [(0, 81, .5), (.5, 84, .25), (.75, 89, .25), (1, 93, .75), (1.75, 91, .25)], [(0, 90, .5), (.5, 86, .5), (1, 81, .5), (1.5, 78, .5)], [(0, 79, .25), (.25, 82, .25), (.5, 86, .25), (.75, 82, .25), (1, 88, .5), (1.5, 84, .5)], [(0, 89, .5), (.5, 84, .5), (1, 89, 1)]]

    def pon(pista, t0, x, g):
        i = int(t0 * SR)
        if 0 <= i < n: m = min(len(x), n - i); pista[i:i + m] += x[:m] * g

    def barra(f, dur=1.1):  # lámina de acero con baqueta dura
        t = np.arange(int(dur * SR)) / SR; return (np.sin(2 * np.pi * f * t) * np.exp(-t * 5.2) + 0.34 * np.sin(2 * np.pi * 2.756 * f * t) * np.exp(-t * 15) + 0.12 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 34)) * np.minimum(1, t / 0.0012)

    def clarin(f, dur):  # clarinete: armónicos impares, soplo y picado corto
        L = int(dur * SR); t = np.arange(L) / SR; ph = 2 * np.pi * np.cumsum(f * (1 - 0.012 * np.exp(-t * 60))) / SR; s = np.sin(ph) + 0.42 * np.sin(3 * ph) + 0.2 * np.sin(5 * ph) + 0.08 * np.sin(7 * ph) + 0.06 * np.sin(2 * ph)
        r = rng.standard_normal(L); return (s + 0.05 * (r - lp(r, 2600))) * np.minimum(1, t / 0.012) * np.minimum(1, np.maximum(0, dur - t) / 0.03) * (0.75 + 0.25 * np.exp(-t * 9))

    def tuba(f, dur):
        L = int(dur * SR); t = np.arange(L) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + 0.04 * np.exp(-t * 50))) / SR; s = np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.34 * np.sin(3 * ph) + 0.16 * np.sin(4 * ph)
        return np.tanh(s * 1.1) * np.minimum(1, t / 0.018) * np.exp(-t * 3.6) * np.minimum(1, np.maximum(0, dur - t) / 0.05)

    def flautin(f, dur):
        L = int(dur * SR); t = np.arange(L) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + 0.005 * np.sin(2 * np.pi * 6 * t))) / SR; r = rng.standard_normal(L)
        return (np.sin(ph) + 0.12 * np.sin(2 * ph) + 0.10 * (r - lp(r, 3800))) * np.minimum(1, t / 0.014) * np.minimum(1, np.maximum(0, dur - t) / 0.03)

    def caja(dur=0.13, duro=1.0):  # parche agudo + bordones
        t = np.arange(int(dur * SR)) / SR; r = rng.standard_normal(len(t)); return (r - lp(r, 1700)) * np.exp(-t * 36) * 0.62 * duro + np.sin(2 * np.pi * 228 * t) * np.exp(-t * 48) * 0.5

    def platillos():
        t = np.arange(int(0.24 * SR)) / SR; r = rng.standard_normal(len(t)); return (r - lp(r, 5200)) * np.exp(-t * 15) * np.minimum(1, t / 0.003)

    def bombo():
        t = np.arange(int(0.24 * SR)) / SR; return np.sin(2 * np.pi * np.cumsum(52 + 60 * np.exp(-t * 42)) / SR) * np.exp(-t * 12)

    PAT = [((0, 1.0), (.5, .42), (.75, .36), (1, .8), (1.25, .3), (1.5, .55), (1.75, .36)), ((0, 1.0), (.25, .3), (.5, .5), (1, .85), (1.5, .5), (1.75, .5))]
    for b in range(int(np.ceil(duration / bar)) + 1):
        t0, k = b * bar, b % 16; r1, r2, ac = A[k]
        pon(tub, t0, tuba(midi(r1 - 12 + tr), beat * 0.86), 0.62); pon(tub, t0 + beat, tuba(midi(r2 - 12 + tr), beat * 0.8), 0.5)
        for q in (0.5, 1.5):
            for nt in ac[1:]: pon(cla, t0 + q * beat, clarin(midi(nt + tr), beat * 0.3), 0.062)
        for q, nt, d in M[k]: pon(lira, t0 + q * beat, barra(midi(nt + tr)), 0.2); pon(cla, t0 + q * beat, clarin(midi(nt - 12 + tr), d * beat * 0.82), 0.05 if k < 8 else 0.072)
        if k in (3, 7, 11, 15):
            for j, q in enumerate((1, 1.25, 1.5, 1.75)): pon(fla, t0 + q * beat, flautin(midi(ac[(j * 2) % 3] + 24 + tr), beat * 0.22), 0.05)
        for q, g in PAT[k % 2]: pon(per, t0 + q * beat + 0.002 * rng.standard_normal(), caja(0.13, 0.8 + 0.3 * g), 0.15 * g)
        if k % 4 == 3:  # redoble de entrada a la vuelta
            for j in range(12): pon(per, t0 + beat + j * beat / 12, caja(0.07, 1.1), 0.05 + 0.006 * j)
        pon(per, t0, bombo(), 0.42); pon(per, t0 + beat, bombo(), 0.2); pon(per, t0 + beat * 0.5, platillos(), 0.028); pon(per, t0 + beat * 1.5, platillos(), 0.034)
    out = lira * 0.95 + cla * 1.0 + tub * 0.62 + per * 0.9 + fla; fi, fo = int(0.01 * SR), int(0.7 * SR); out[:fi] *= np.linspace(0, 1, fi); out[-fo:] *= np.linspace(1, 0, fo); out = np.tanh(out * 1.15); out /= np.max(np.abs(out)) + 1e-9
    d = int(0.012 * SR); return np.stack([out, np.concatenate([np.zeros(d), (lira + cla + per * 0.8 + fla)[:-d]]) * 0.35 + out * 0.65], axis=1) * 0.8


def render(duration, bpm=100, style="upbeat", seed=1):
    if style == "cabalgata":
        return render_cabalgata(duration, bpm, seed)
    if style == "pasteleria":
        return render_pasteleria(duration, bpm, seed)
    if style == "chip16":
        return render_chip16(duration, bpm, seed)
    if style == "feria":
        return render_feria(duration, bpm, seed)
    if style == "globo":
        return render_globo(duration, bpm, seed)
    if style == "patio":
        return render_patio(duration, bpm, seed)
    if style == "maquina":
        return render_maquina(duration, bpm, seed)
    if style == "nochevieja":
        return render_nochevieja(duration, bpm, seed)
    if style == "juguete":
        return render_juguete(duration, bpm, seed)
    if style == "chip":
        return render_chip(duration, bpm, seed)
    rng = np.random.default_rng(seed)
    beat = 60 / bpm
    bar = 4 * beat
    n = int(duration * SR)
    out = np.zeros(n)
    pad = np.zeros(n)
    bass = np.zeros(n)
    arp = np.zeros(n)
    drums = np.zeros(n)
    duck = np.ones(n)

    # Progresiones (voicings cerrados en Do); seed elige progresión y tonalidad para variar entre reels
    progs = [
        ([[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 67]], [45, 41, 48, 43]),  # vi IV I V
        ([[48, 55, 60, 64], [55, 59, 62, 67], [57, 60, 64, 67], [53, 57, 60, 64]], [48, 43, 45, 41]),  # I V vi IV
        ([[53, 57, 60, 64], [55, 59, 62, 67], [52, 55, 59, 64], [57, 60, 64, 67]], [41, 43, 40, 45]),  # IV V iii vi
    ]
    base_prog, base_roots = progs[seed % len(progs)]
    tr = [0, 2, -3, 5, -1][seed % 5]
    prog = [[n + tr for n in ch] for ch in base_prog]
    roots = [r + tr for r in base_roots]
    nbars = int(np.ceil(duration / bar)) + 1

    for b in range(nbars):
        t0 = b * bar
        i0 = int(t0 * SR)
        if i0 >= n:
            break
        chord, root = prog[b % 4], roots[b % 4]
        L = min(int(bar * SR), n - i0)
        t = np.arange(L) / SR
        # pad: sierras desafinadas
        p = np.zeros(L)
        for note in chord:
            f = midi(note)
            p += saw(f * 1.003, t) + saw(f * 0.997, t + 0.01)
        p *= env_adsr(L, 0.25, 0.4, 0.75, 0.3) / 8
        pad[i0:i0 + L] += p
        # bajo en corcheas
        for k in range(8):
            s = i0 + int(k * beat / 2 * SR)
            ln = int(beat / 2 * SR * 0.9)
            if s + ln > n:
                break
            tt = np.arange(ln) / SR
            f = midi(root - 12 + (12 if k in (3, 7) else 0))
            bass[s:s + ln] += (np.sin(2 * np.pi * f * tt) + 0.3 * np.sign(np.sin(2 * np.pi * f * tt))) * env_adsr(ln, 0.005, 0.08, 0.6, 0.05) * 0.35
        # arpegio en semicorcheas (solo estilo upbeat, desde el compás 1)
        if style == "upbeat" and b >= 1:
            pattern = [0, 1, 2, 3, 2, 1, 2, 3, 0, 2, 1, 3, 2, 1, 0, 2]
            for k, idx in enumerate(pattern):
                s = i0 + int(k * beat / 4 * SR)
                ln = int(beat / 4 * SR)
                if s + ln > n:
                    break
                tt = np.arange(ln) / SR
                f = midi(chord[idx] + 12)
                arp[s:s + ln] += tri(f, tt) * np.exp(-tt * 18) * 0.22
        # batería
        for k in range(4):
            s = i0 + int(k * beat * SR)
            if s >= n:
                break
            # bombo en 1 y 3 (+ "y" del 4 en chill no)
            if k in (0, 2) and b >= 1:
                ln = min(int(0.35 * SR), n - s)
                tt = np.arange(ln) / SR
                f = 45 + 80 * np.exp(-tt * 28)
                ph = 2 * np.pi * np.cumsum(f) / SR
                drums[s:s + ln] += np.sin(ph) * np.exp(-tt * 9) * 0.9
                dl = min(int(0.3 * SR), n - s)
                duck[s:s + dl] = np.minimum(duck[s:s + dl], 1 - 0.55 * np.exp(-np.arange(dl) / SR * 12))
            # palmada en 2 y 4
            if k in (1, 3) and b >= 2:
                ln = min(int(0.2 * SR), n - s)
                tt = np.arange(ln) / SR
                noise = rng.standard_normal(ln)
                drums[s:s + ln] += (noise - lp(noise, 1200)) * np.exp(-tt * 22) * 0.28
            # hi-hat en contratiempos
            if b >= 1:
                hs = s + int(beat / 2 * SR)
                ln = min(int(0.05 * SR), max(n - hs, 0))
                if ln > 0:
                    noise = rng.standard_normal(ln)
                    hp = noise - lp(noise, 6000)
                    drums[hs:hs + ln] += hp * np.exp(-np.arange(ln) / SR * 70) * 0.18

    pad = lp(pad, 1400 if style == "upbeat" else 900)
    out = pad * duck * 0.9 + bass * duck + arp * 0.8 + drums
    # fundido de entrada y salida
    fi, fo = int(0.4 * SR), int(1.5 * SR)
    out[:fi] *= np.linspace(0, 1, fi)
    out[-fo:] *= np.linspace(1, 0, fo)
    out = np.tanh(out * 0.9)
    out /= np.max(np.abs(out)) + 1e-9
    # estéreo con un poco de anchura en el arpegio
    d = int(0.012 * SR)
    left = out
    right = np.concatenate([np.zeros(d), out[:-d]]) * 0.5 + out * 0.5
    return np.stack([left, right], axis=1) * 0.8


if __name__ == "__main__":
    path, dur = sys.argv[1], float(sys.argv[2])
    bpm = float(sys.argv[3]) if len(sys.argv) > 3 else 100
    style = sys.argv[4] if len(sys.argv) > 4 else "upbeat"
    sf.write(path, render(dur, bpm, style), SR)
    print("ok", path, dur)
