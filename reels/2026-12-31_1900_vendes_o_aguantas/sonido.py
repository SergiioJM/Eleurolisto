"""Música baja («feria»: vals de carrusel con órgano de vapor, tuba y caja, 162 bpm: 12 compases en mayor, 6 en menor justo para el viaje de 2007 y vuelta al mayor) +
efectos sincronizados + voz ElevenLabs Mateo (voice.wav) para «Polémica» #6: ¿vendes o aguantas? Todo atado a timings.json y a los planos de escena.js.
Antes: python3 preparar_voz.py (saca voice.wav, que no se guarda en el repo). Uso: python3 sonido.py [render.mp4] [sin_voz.mp4] [final.mp4]   (sin render, reutiliza la imagen de video.mp4 y solo rehace el sonido)"""
import json, os, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
def pal(i, f, n=0):
    return [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f][n]
f30 = lambda x: round(x * 30) / 30
B = [f30(x) for x in (0, 1.3333, 2.1333, 2.8, 4.1333, 5.2, 6.3667, 7.4, 8.5667, 9.6667, 10.7667, 12.0667, 13.3333, 20.1, 21.7, 22.5, 23.5667, 24.3667, 25.6333, 27.0667, 28.5, 29.8333, 30.9)]
D18 = pal(4, "dieciocho"); T18 = D18 + 0.31
TA = [14.5, 14.8, 15.05, 15.27, 15.48, 16.36, 16.52, 16.66, 16.79, 16.91, 17.02, 17.13, 17.24, 17.35, 17.46, 17.58, 17.73, T18]  # cuándo cruza cada arco (igual que en escena.js)
L = lambda t, n, g: (t, "lib:" + n, g)
ev = []
# 1–4 · el precipicio
ev += [(i / 9, "traca", 0.62 - 0.02 * i) for i in range(8)] + [L(0.0, "transition/wind-pass-vibrate", 0.25)]
ev += [(0.84, "ventolera", 0.75), (0.9, "railes", 0.6), L(0.93, "impact/hit-blow", 0.75), (0.94, "toctoc", 0.7), L(0.95, "impact/gravel-fall-hit", 0.4), (0.95, "crujido", 0.45), L(1.3, "transition/air-woosh-quick", 0.45)]
ev += [L(1.4 + i * 0.075, "counter/clock-tick-single", 0.3) for i in range(16)] + [L(2.1, "transition/whoosh-fast", 0.4), (1.95, "ventolera", 0.4), L(2.57, "impact/bass-hit-short", 0.7), L(2.58, "impact/hit-weak", 0.55), (2.6, "muelle", 0.45)]
V1, V2 = pal(0, "vendes") + 0.06, pal(0, "aguantas") + 0.03
ev += [(2.78, "frenovia", 0.45), L(V1 - 0.02, "impact/hit-weak", 0.6), L(V1, "mech/gear-lock-metallic", 0.4), L(V2 - 0.02, "impact/hit-weak", 0.6), L(V2, "mech/gear-lock-metallic", 0.4)]
# 5–6 · −9,6 % en tres semanas
ev += [L(4.1, "transition/swoosh-quick", 0.35), (4.22, "silbido", 0.5), L(4.38, "ui/ui-popup-dry", 0.45), L(4.83, "impact/hit-weak", 0.65), L(4.84, "impact/bass-hit-short", 0.35), (4.85, "muelle", 0.35)]
for i, t in enumerate((pal(1, "solo") + 0.06, pal(1, "tres") + 0.02, pal(1, "semanas") + 0.02)): ev += [L(t - 0.02, "mech/lock-quick", 0.55), L(t, "paper/paper-slide", 0.5), L(t + 0.1, "ui/switch-click-quick", 0.4)]
ev += [(6.2, "rasgon", 0.35)]
# 7–8 · quien vendió
ev += [(6.33, "frenovia", 0.4), L(6.45, "mech/gear-lock-metallic", 0.35), (6.6, "muelle", 0.4), L(6.97, "impact/hit-weak", 0.6), (7.0, "moneda", 0.35), (7.06, "moneda", 0.25)]
TP, TX = pal(2, "casi") + 0.06, pal(2, "mil") + 0.15
ev += [L(7.38, "transition/swoosh-quick", 0.3), (TP, "avalancha", 0.7), *[(TP + 0.05 + 0.06 * i, "moneda", 0.36 - 0.02 * i) for i in range(9)], *[L(TP + 0.1 + 0.05 * i, "counter/clock-tick-single", 0.28) for i in range(8)], L(TX - 0.01, "impact/bass-hit-short", 0.5), L(TX, "impact/hit-blow", 0.32)]
# 9–11 · quien aguantó
ev += [(B[8] + i / 9, "traca", 0.46) for i in range(10)] + [L(B[9] - 0.03, "transition/air-woosh-quick", 0.4)]
TC = pal(2, "todo") + 0.08
ev += [L(TC - 0.02, "paper/paper-wind-blow", 0.55), L(TC, "light/sparkle-poof-hit", 0.4), (TC, "ding", 0.55), L(TC + 0.02, "ui/chime-crystal", 0.4), L(10.75, "transition/swoosh-quick", 0.35), L(11.05, "impact/hit-weak", 0.3), (11.2, "ding", 0.5), L(pal(2, "más") + 0.03, "ui/ui-message-pop", 0.3), (11.12, "frenovia", 0.18), L(11.19, "ui/ui-popup-dry", 0.6), L(11.21, "impact/hit-weak", 0.3)]
# 12 · surf
ev += [(12.0, "railes", 0.5), L(12.05, "transition/whoosh-swirl", 0.35), (12.2, "ventolera", 0.35)]
# 13–14 ★ · dieciocho Nocheviejas: raíles + viento + una campanada por arco
ev += [(13.3, "frenovia", 0.75), L(13.34, "impact/metal-spring-hit", 0.4), L(13.52, "ui/ui-popup-dry", 0.45), L(13.7, "transition/swoosh-slow", 0.4), (14.12, "traca", 0.5), (14.26, "traca", 0.55), (14.36, "ventolera", 0.9), (14.42, "railes", 0.75), L(15.55, "transition/air-whoosh-powerful", 0.4), L(15.72, "impact/impact-deep-whoosh", 0.5), L(15.74, "impact/bass-hit-short", 0.55), (15.95, "traca", 0.3), (16.15, "traca", 0.35), (16.3, "railes", 0.9), (16.32, "ventolera", 0.75)]
for i, t in enumerate(TA[:-1]): ev += [(t, "campana%d" % (1 + i % 6), 0.62 if i < 5 else 0.5), L(t, "ui/ui-popup-dry", 0.22), L(t - 0.02, "transition/swoosh-quick", 0.16)]
ev += [(T18, "campana", 0.95), (T18, "campana4", 0.5), L(T18 - 0.01, "impact/impact-cine-big", 0.6), L(T18 + 0.02, "light/sparkle-poof-hit", 0.4), L(18.0, "paper/paper-wind-blow", 0.35), (18.35, "frenovia", 0.35), (18.62, "ding", 0.45), L(18.6, "transition/swoosh-slow", 0.55), L(19.1, "light/shimmer-sparkle-sweep", 0.35), L(19.05, "transition/swoosh-quick", 0.25)]
# 15–18 · la clave
TM, TV = pal(5, "no") + 0.02, pal(5, "valiente") + 0.02
ev += [L(TM - 0.18, "transition/swoosh-quick", 0.4), L(TM - 0.01, "impact/hit-blow", 0.8), L(TM, "impact/bass-hit-short", 0.45), L(TM + 0.03, "transition/whoosh-fast", 0.4), (TV, "gong_feria", 0.75), L(21.27, "transition/swoosh-quick", 0.3), (21.3, "lamas", 0.2), L(21.52, "mech/gear-lock-metallic", 0.4)]
ev += [L(21.72 + 0.11 * i, "counter/clock-tick-single", 0.6) for i in range(7)] + [L(21.75, "mech/mech-tech-movement", 0.25), (22.1, "goma", 0.16)]
N = pal(5, "necesitar"); ev += [L(22.5, "impact/hit-weak", 0.55), L(22.52, "mech/lock-quick", 0.35), L(N - 0.06, "ui/ui-message-pop", 0.45), L(N + 0.24, "ui/ui-message-pop", 0.45), L(23.55, "transition/swoosh-quick", 0.35), L(23.8, "ui/ui-popup-dry", 0.5)]
# 19 · los pulsadores
T1, T2 = pal(6, "uno") + 0.04, pal(6, "dos") + 0.05
ev += [L(24.37, "transition/air-woosh-quick", 0.3)]
for t in (T1, T2): ev += [L(t - 0.33, "transition/swoosh-quick", 0.3), L(t - 0.02, "ui/switch-click-quick", 0.85), L(t, "impact/hit-weak", 0.6), (t + 0.01, "muelle", 0.5), L(t + 0.02, "light/sparkle-poof-hit", 0.25)]
# 20–22 · cierre
ev += [L(27.18, "transition/swoosh-quick", 0.45), L(27.41, "impact/hit-blow", 0.65), L(27.42, "impact/metal-spring-hit", 0.4), *[L(27.5 + 0.075 * i, "transition/swoosh-quick", 0.16) for i in range(6)], (27.95, "ding", 0.55), L(27.96, "ui/chime-crystal", 0.45), L(27.97, "paper/paper-wind-blow", 0.3)]
TT = pal(7, "nuevo") - 0.02; ev += [L(TT - 0.03, "transition/air-woosh-quick", 0.4), *[(TT + 0.03 * i, "moneda", 0.13) for i in range(9)], L(TT + 0.4, "light/shimmer-sparkle-sweep", 0.3), L(29.8, "transition/whoosh-fast", 0.3), L(29.9, "ui/ui-message-pop", 0.5), L(29.95, "ui/chime-crystal", 0.45), L(30.36, "transition/swoosh-quick", 0.35)] + [(30.46 + i / 9, "traca", 0.3 + 0.06 * i) for i in range(4)]
HUECOS = [(13.36, 13.8), (D18 - 0.30, D18 - 0.01)]  # la música se corta con el frenazo («¡ojo!») y antes de «¡dieciocho!»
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
    mezclar(ent, sv, TIM, ev, bpm=162, style="feria", seed=1, music_gain=0.255, duck_gain=0.10, sfx_gain=0.122, huecos=HUECOS)
    tmp = fin.replace(".mp4", ".mez.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sv, "-i", "voice.wav", "-filter_complex",
                    "[1:a]aresample=44100,acompressor=threshold=0.02:ratio=2.3:attack=6:release=110:makeup=2.9,apad[v];[0:a]volume='" + AGACHA + "':eval=frame[c];"
                    "[c][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-3:LRA=11,aresample=48000[a]",
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", tmp], check=True)
    os.replace(tmp, fin); print("ok", len(ev), "efectos")
