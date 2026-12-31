"""Música baja («pasteleria»: gypsy-swing de obrador con guitarra que hace la pompe, acordeón suave, pizzicatos, cucharillas y varilla de batir, 176 bpm) +
efectos sincronizados + voz ElevenLabs Lucía (voice.wav) para «¿X o la bolsa?» #9: tu coche nuevo. Todo atado a timings.json y a los planos de escena.js.
Antes: python3 preparar_voz.py 1.18 1.4 (saca voice.wav, que no se guarda en el repo). Uso: python3 sonido.py [render.mp4] [sin_voz.mp4] [final.mp4]   (sin render, reutiliza la imagen de video.mp4 y solo rehace el sonido)"""
import json, os, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
def pal(i, f, n=0):
    return [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f][n]
f30 = lambda x: round(x * 30) / 30
L = lambda t, n, g: (t, "lib:" + n, g)
# los mismos instantes que en escena.js
TV = [2.42, 2.62, 2.82, 3.02, 3.22]; TF1, TF2 = pal(0, "veinte") + 0.05, pal(0, "trece") + 0.05
CC, TC, TS = [6.55, 7.42, 7.88, 8.25], 0.15, 9.1; SOP = [(5.98, 0.52), (7.16, 0.23), (7.72, 0.14), (8.11, 0.12)]
T6 = [9.88, 10.05, 10.22, 10.39, 10.56]; TH = [11.34, 11.62, 11.95, 12.26]; TB8, TQ = 12.78, 17.98; TE = [18.62, 18.9, 19.15, 19.38, 19.6]; TJ = 19.83 + 0.24
T17 = [f30(pal(7, "uno") + 0.07), f30(pal(7, "dos") + 0.02)]; TP18, TR, TRE = 24.06, pal(8, "roscón") - 0.12, pal(8, "reyes") + 0.06
ev = []
# 1 · el coche se clava en la tarta
ev += [L(0.0, "impact/bass-hit-short", 0.75), (0.0, "bizcocho2", 0.85), L(0.0, "fluid/water-splash", 0.3), (0.02, "muelle", 0.4), L(0.02, "impact/hit-weak", 0.5)] + [(0.1 + 0.075 * i, f"nata{1 + (i * 3) % 5}", 0.34 - 0.03 * i) for i in range(6)] + [(0.62, "nata2", 0.35), L(0.78, "ui/ui-popup-dry", 0.5), (0.8, "muelle", 0.18), L(1.02, "transition/air-woosh-quick", 0.4)]
# 2 · la regla sube
ev += [L(1.33 + 0.052 * i, "counter/clock-tick-single", 0.24 + 0.008 * i) for i in range(13)] + [(1.32, "silbido", 0.0)] + [(1.42 + 0.14 * i, f"cucharilla{1 + i}", 0.14) for i in range(4)] + [(2.02, "ding", 0.5), (2.02, "cucharilla5", 0.4), L(2.02, "impact/hit-weak", 0.35), (2.27, "nata3", 0.35)]
# 3 · cinco velas
for i, t in enumerate(TV): ev += [(t - 0.01, f"nata{i + 1}", 0.62), (t, "bizcocho1", 0.2 + 0.03 * i), L(t + 0.07, "light/sparkle-touch", 0.14)]
# 4 · ¿20.000 o 13.000?
ev += [L(3.38, "transition/swoosh-quick", 0.35), (3.5, "goma", 0.16)] + [e for t in (TF1, TF2) for e in (L(t - 0.02, "impact/hit-weak", 0.6), (t, "toctoc", 0.5), (t + 0.01, "nata1", 0.4))] + [(4.24, "goma", 0.2), L(4.28, "transition/swoosh-quick", 0.28)]
# 5 ★ · cuatro cumpleaños: aire, soplido, caída, espachurre en tres capas, pieza y monedas
ev += [L(5.14, "transition/swoosh-slow", 0.3), (5.44, "aspira", 0.55), (7.06, "aspira", 0.0)]
for i, ((s, d), c) in enumerate(zip(SOP, CC)):
    ev += [(s, "soplavela" if i == 0 else "soplido", 0.7 if i == 0 else 0.5), L(c - 0.02, "transition/whoosh-fast" if i % 2 else "transition/wind-swoosh-short", 0.36), (c + TC - 0.01, f"bizcocho{i + 1}", 0.95), L(c + TC, "impact/bass-hit-short", 0.45 + 0.07 * i), L(c + TC, "impact/hit-weak", 0.45), (c + TC + 0.03, "avalancha", 0.34), (c + TC + 0.02, "muelle", 0.22), L(c + TC + 0.12, ["impact/metal-spring-hit", "mech/metal-drop-scifi-small", "impact/metal-spring-hit", "mech/gear-lock-metallic"][i], 0.42)]
    ev += [L(c + 0.03 + 0.035 * j, "counter/clock-tick-single", 0.26) for j in range(6)] + [(c + TC + 0.08 + 0.05 * j, "moneda", 0.2 - 0.03 * j) for j in range(4)]
ev += [L(TS - 0.2, "transition/air-whoosh-powerful", 0.32), L(TS - 0.01, "impact/impact-cine-big", 0.85), L(TS, "impact/bass-hit-short", 0.7), (TS, "bizcocho4", 0.7), L(TS + 0.01, "impact/hit-blow", 0.5), (TS + 0.1, "nata2", 0.4), (TS + 0.16, "nata4", 0.3), (TS + 0.3, "cucharilla2", 0.2)]
# 6 · la garra prensa
ev += [L(9.76, "transition/swoosh-quick", 0.3)]
for i, t in enumerate(T6): ev += [L(t, "impact/hit-weak", 0.5), L(t + 0.01, "mech/gear-lock-metallic", 0.32), (t + 0.02, f"bizcocho{min(4, i + 1)}", 0.0 if i == 0 else 0.55), L(t + 0.11, "ui/ui-popup-dry", 0.26)]
ev += [L(10.7, "mech/gear-lock-metallic", 0.4), (10.72, "goma", 0.3), (10.74, "muelle", 0.22)]  # la garra se lleva a Listo colgando
# 7–8 · ocho euros al día, ¡aparcado!
ev += [L(11.12, "transition/swoosh-quick", 0.28)]
for i, t in enumerate(TH): ev += [L(t, "paper/paper-slice-quick", 0.6), L(t + 0.02, "paper/paper-move-quick", 0.35), (t + 0.01, "tapon", 0.26), *[(t + 0.05 + 0.055 * j, "moneda", 0.24 - 0.02 * j) for j in range(5)]]
ev += [(12.42, "inflar", 0.38), (TB8, "tapon", 0.95), (TB8 + 0.01, "avalancha", 0.7), L(TB8, "impact/hit-blow", 0.5), (TB8 + 0.05, "muelle", 0.35), L(TB8 + 0.06, "transition/whoosh-fast", 0.35), *[(TB8 + 0.08 + 0.05 * j, "moneda", 0.3 - 0.03 * j) for j in range(8)], (13.27, "moneda", 0.3), L(13.24, "transition/warp-slide", 0.32)]
# 9–11 · el bono
ev += [(13.42 + 0.06 * j, "moneda", 0.17) for j in range(13)] + [(13.5 + 0.11 * j, f"nata{1 + j % 5}", 0.17) for j in range(8)] + [L(13.6, "fluid/liquid-bubble", 0.2), (14.42, "subemasa", 0.6), L(14.36, "transition/swoosh-quick", 0.3), L(14.95, "transition/swoosh-slow", 0.32)]
for i in range(5): ev += [(15.24 + 0.05 * i, f"cucharilla{i + 1}", 0.34), (15.24 + 0.05 * i, f"nata{i + 1}", 0.26)]
T31 = 15.5; ev += [L(15.24, "transition/swoosh-quick", 0.25), L(T31 - 0.14, "transition/air-woosh-quick", 0.3), L(T31, "impact/bass-hit-short", 0.5), L(T31, "impact/hit-weak", 0.5), (T31 + 0.02, "ding", 0.5), L(T31 + 0.06, "light/shimmer-sparkle-sweep", 0.3), *[(T31 + 0.3 + 0.06 * j, "moneda", 0.22 - 0.02 * j) for j in range(6)]]  # «31.812 €» cae con «treinta»
# 12–13 · ¡ojo!: el bono no arranca
ev += [L(16.45, "ui/ui-popup-dry", 0.6), (16.47, "bocinita", 0.4), L(16.46, "camera/zoom-air-fast", 0.3), *[(17.1 + 0.24 * j, "motor", 0.34) for j in range(4)], *[(17.12 + 0.055 * j, "goma", 0.03) for j in range(4)], (17.32, "bocinita", 0.12), (17.78, "bocinita", 0.1), (TQ, "tapon", 0.6), (TQ + 0.02, "muelle", 0.5), L(TQ + 0.02, "mech/metal-drop-scifi-small", 0.35), (TQ + 0.14, "soplido", 0.16), L(18.42, "transition/swoosh-quick", 0.2)]
# 14–15 · que la bajada la pague otro
ev += [L(18.52, "transition/swoosh-quick", 0.3)]
for i, t in enumerate(TE[1:]): ev += [(t, "muelle", 0.3), (t, f"bizcocho{i + 1}", 0.42), L(t, "impact/hit-weak", 0.32), *[(t + 0.02 + 0.045 * j, "moneda", 0.22 - 0.03 * j) for j in range(4)]]
ev += [L(19.8, "transition/swoosh-quick", 0.4), L(TJ, "impact/hit-weak", 0.6), (TJ, "muelle", 0.45), L(TJ + 0.02, "mech/lock-quick", 0.4), (TJ + 0.16, "bocinita", 0.42), (TJ + 0.36, "bocinita", 0.3)]
# 16–17 · ¿1 o 2?
N, SG = pal(7, "nuevo") - 0.05, pal(7, "segunda") - 0.06
ev += [L(20.5, "ui/ui-popup-dry", 0.45), L(N + 0.04, "ui/ui-message-pop", 0.45), (N + 0.12, "muelle", 0.25), L(21.36, "transition/air-woosh-quick", 0.4), L(SG + 0.04, "ui/ui-message-pop", 0.45), (SG + 0.12, "muelle", 0.25), L(22.28, "transition/swoosh-quick", 0.25)]
for i, t in enumerate(T17): ev += [L(t - 0.3, "transition/swoosh-quick", 0.3), (t, f"bizcocho{2 + i}", 0.6 - 0.22 * i), (t, "muelle", 0.45 - 0.15 * i), L(t, "impact/hit-weak", 0.55 - 0.2 * i), (t + 0.05, "nata3", 0.4), (t + 0.12, "nata5", 0.28)]
# 18–20 · cierre
ev += [(23.56, "rodillo", 0.75), L(23.8, "transition/swoosh-quick", 0.25), L(TP18 - 0.02, "ui/switch-click-quick", 0.85), L(TP18, "impact/hit-weak", 0.6), (TP18 + 0.02, "ding", 0.45), (TP18, "nata2", 0.4)]
ev += [L(24.3, "transition/swoosh-quick", 0.25), (24.62, "goma", 0.14), (TR, "campanon", 0.8), L(TR, "transition/whoosh-fast", 0.35), L(TR + 0.22, "light/shimmer-sparkle-sweep", 0.4), *[(TR + 0.24 + 0.17 * i, f"cucharilla{1 + i % 5}", 0.13) for i in range(5)], L(TRE, "ui/ui-popup-dry", 0.4), (TRE + 0.02, "muelle", 0.2)]
ev += [L(26.08, "ui/ui-message-pop", 0.5), L(26.12, "ui/chime-crystal", 0.45), (26.46, "silbido", 0.42), L(26.55, "transition/swoosh-quick", 0.35), L(26.72, "transition/wind-swoosh-short", 0.3)]
ev = [e for e in ev if e[2] > 0]
HUECOS = [(8.66, 9.1), (12.68, 12.8)]  # silencio antes de «Trece mil» y antes de que reviente el tubo de escape
# música + efectos bajan 11 dB mientras SUENA la voz (medido en voice.wav: por encima de −39,5 dBFS; los tiempos de Scribe incluyen el silencio que sigue a la palabra),
# con 50 ms de margen y rampas de 50 ms; los trozos separados por menos de 0,11 s van juntos. Así los golpes caen en las pausas con toda su fuerza y no tapan ningún final de frase.
import numpy as np, soundfile as sf  # noqa: E402
_v, _sr = sf.read("voice.wav"); _h = int(0.01 * _sr); _r = np.sqrt(np.convolve(_v ** 2, np.ones(3 * _h) / (3 * _h), "same"))[::_h] > 10 ** (-39.5 / 20)
_t = []
for _i in np.flatnonzero(_r):
    x = _i * 0.01
    if _t and x - _t[-1][1] < 0.11: _t[-1][1] = x + 0.01
    else: _t.append([x, x + 0.01])
_t = [q for q in _t if q[1] - q[0] > 0.04]
AGACHA = "1-0.72*min(1," + "+".join(f"clip((t-{a - 0.05:.3f})/0.05,0,1)*clip(({b + 0.03:.3f}-t)/0.05,0,1)" for a, b in _t) + ")"
if __name__ == "__main__":
    ent = sys.argv[1] if len(sys.argv) > 1 else ("video_render.mp4" if os.path.exists("video_render.mp4") else "video.mp4")
    sv = sys.argv[2] if len(sys.argv) > 2 else "video_sin_voz.mp4"; fin = sys.argv[3] if len(sys.argv) > 3 else "video.mp4"
    mezclar(ent, sv, TIM, ev, bpm=176, style="pasteleria", seed=1, music_gain=0.44, duck_gain=0.20, sfx_gain=0.125, huecos=HUECOS)
    tmp = fin.replace(".mp4", ".mez.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sv, "-i", "voice.wav", "-filter_complex",
                    "[1:a]aresample=44100,acompressor=threshold=0.02:ratio=2.3:attack=6:release=110:makeup=2.9,apad[v];[0:a]volume='" + AGACHA + "':eval=frame[c];"
                    "[c][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-3:LRA=11,aresample=48000[a]",
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", tmp], check=True)
    os.replace(tmp, fin); print("ok", len(ev), "efectos")
