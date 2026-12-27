"""Música baja («globo»: pizzicatos, contrabajo, clarinete y escobillas, 114 ppm) + efectos sincronizados + voz ElevenLabs Juanjo (voice.wav)
para «¿Cuánto se lleva…?» #7: el conductor de la app. Los instantes salen de escena.js (node tiempos.mjs → tiempos_escena.json) y de timings.json.
Uso: python3 sonido.py [render.mp4] [sin_voz.mp4] [final.mp4]"""
import json, os, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]; Q = json.load(open("tiempos_escena.json"))
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
def pal(i, f, n=0): return [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f][n]
L = lambda t, n, g: (t, "lib:" + n, g)
RELLENO, MUSICA = -2.0, 0.15  # dB del relleno frente a los golpes · ganancia de la música
q = type("T", (), Q); ev = []
# 1 despegue: goma tensa, tirón y aire
ev += [(0.0, "goma", 0.4), L(0.0, "transition/wind-pass-vibrate", 0.3), L(0.17, "impact/bass-hit-short", 0.75), (0.18, "thud", 0.7), (0.19, "muelle", 0.4), L(0.2, "fluid/sand-swish", 0.4), L(0.22, "transition/air-woosh-deep", 0.4), L(0.62, "impact/hit-weak", 0.3), (0.64, "timbre", 0.06), L(1.02, "mech/lock-quick", 0.4), L(1.1, "impact/metal-spring-hit", 0.14)]
# 2 la regla: un tic por euro y frenazo en 40
ev += [L(q.c2 - 0.03, "transition/whoosh-fast", 0.5), L(q.c2 + 0.05, "film/reel-rewind", 0.18)] + [L(q.c2 + (q.t40 - q.c2) * (i / 16) ** 1.08, "counter/clock-tick-single", 0.42) for i in range(17)] + [L(q.t40 - 0.01, "impact/metal-spring-hit", 0.4), L(q.t40, "impact/bass-hit-short", 0.6), (q.t40, "ding", 0.32), (q.t40 + 0.03, "goma", 0.25)]
# 3 general: tiza, fuegos y matasuegras
ev += [L(q.c3, "transition/sweep-fast", 0.4), L(q.c3 + 0.05, "text/chalk-line", 0.7), (q.c3 + 0.04, "campana", 0.2), L(q.c3 + 0.1, "light/sparkle-poof-hit", 0.3), L(q.c3 + 0.36, "light/sparkle-poof-hit", 0.24), (q.c3 + 0.12, "matasuegras", 0.26), L(q.c3 + 0.27, "ui/ui-popup-dry", 0.4)]
# 4 los golosos · 5 el conductor · 6 la app
ev += [L(q.c4 - 0.02, "transition/swoosh-quick", 0.35), L(q.c4 + 0.04, "film/reel-rewind", 0.2), L(q.c4 + 0.32, "mech/gear-lock-metallic", 0.45), (q.c4 + 0.44, "muelle", 0.34), L(q.c4 + 0.62, "impact/hit-weak", 0.3)]
ev += [L(q.c5 - 0.02, "transition/sweep-short", 0.35), L(q.c5 + 0.1, "ui/ui-popup-dry", 0.4), L(q.c5 + 0.05, "glass/glass-plate-slide", 0.12), L(q.c6 - 0.02, "transition/whoosh-swirl", 0.4), (q.c6 + 0.02, "muelle", 0.3), L(q.c6 + 0.16, "ui/ui-popup-dry", 0.4), L(q.c6 + 0.34, "fluid/liquid-bubble", 0.4), L(q.c6 + 0.52, "fluid/liquid-bubble", 0.3)]
# 7-8 el pellizco
ev += [L(q.c7 - 0.02, "transition/air-woosh-quick", 0.4), L(q.c7 + 0.02, "film/reel-rewind", 0.18), L(q.c7 + 0.27, "mech/mech-tech-movement", 0.3), (q.c7 + 0.34, "goma", 0.62), (q.tPe, "pellizco", 1.1), (q.tPe + 0.01, "rasgon", 0.42), L(q.tPe, "impact/hit-fast-exciting", 0.45), L(q.tPe + 0.02, "transition/wind-woosh-throw", 0.3), (q.tPe + 0.06, "soplido", 0.5), (q.tPe + 0.12, "ding", 0.2), (q.tPe + 0.14, "moneda", 0.3), (q.tPe + 0.22, "moneda", 0.22)]
# 9 botes por la azotea · 10 el mordisco
ev += [L(q.c9 - 0.02, "transition/swoosh-quick", 0.35), (q.c9 + 0.0, "silbido", 0.1), (q.tPi, "muelle", 0.7), L(q.tPi, "impact/hit-weak", 0.6), L(q.tPi + 0.01, "ui/ui-message-pop", 0.4), L(q.tPi + 0.06, "transition/wind-swoosh-short", 0.35)]
ev += [(q.c10 + 0.02, "goma", 0.2), L(q.tMo - 0.12, "transition/whoosh-fast", 0.45), (q.tMo, "mordisco", 1.2), L(q.tMo, "impact/bass-hit-short", 0.75), L(q.tMo + 0.01, "impact/hit-blow", 0.55), (q.tMo + 0.03, "rasgon", 0.3), (q.tMo + 0.1, "soplido", 0.45), L(q.tMo + 0.12, "ui/ui-popup-dry", 0.35), (q.tMo + 0.14, "moneda", 0.3), (q.tMo + 0.2, "moneda", 0.3), (q.tMo + 0.28, "moneda", 0.24), L(q.tMo + 0.36, "impact/gravel-fall-hit", 0.25)]
# 11 tira de la cuerda… y se suelta (silencio) · 12 la cuerda escribe «0 €»
ev += [L(q.c11 - 0.02, "transition/transition-soft", 0.3), L(q.c11 + 0.22, "impact/hit-weak", 0.3), (q.c11 + 0.26, "goma", 0.3), (q.tFl - 0.02, "latigo", 0.3), L(q.tFl, "mech/lock-quick", 0.35)]
ev += [(q.c12 - 0.04, "latigo", 0.85), L(q.c12 + 0.02, "transition/wind-swoosh-short", 0.35), L(q.c12 + 0.13, "impact/bass-hit-short", 0.7), (q.c12 + 0.13, "thud", 0.7), L(q.c12 + 0.14, "impact/hit-weak", 0.5), L(q.c12 + 0.25, "ui/ui-popup-dry", 0.35), L(q.c12 + 0.34, "paper/paper-move-quick", 0.4), L(q.c12 + 0.56, "transition/wing-flutter", 0.16)]
# 13 fichar, fichar · 14 vuelo con el tampón, sello, cae la segunda ficha, sello · primer plano con el «=»
ev += [L(q.c13 - 0.02, "transition/swoosh-quick", 0.35), L(q.c13 + 0.06, "ui/ui-popup-dry", 0.35), (q.tPa1, "fichar", 0.95), (q.tPa2, "fichar", 0.95), L(q.tPa1 + 0.3, "paper/paper-staple", 0.45), L(q.tPa1 + 0.58, "paper/paper-staple", 0.45)] + [L(q.tPa1 + 0.2 + 0.2 * i, "counter/clock-tick-single", 0.28) for i in range(3)]
ev += [L(q.tVu - 0.02, "transition/whoosh-fast", 0.5), (q.tVu + 0.02, "muelle", 0.3), L(q.tVu + 0.24, "paper/paper-slide", 0.4), L(q.tVu + 0.27, "impact/hit-weak", 0.4), L(q.tS1 + 0.12, "transition/swoosh-quick", 0.25), L(q.tS1 + 0.27, "paper/paper-slide", 0.4), L(q.tS1 + 0.29, "impact/hit-weak", 0.4)]
for a in (q.tS1, q.tS2): ev += [L(a - 0.01, "impact/hit-blow", 0.75), (a, "thud", 0.6), L(a + 0.01, "paper/paper-staple", 0.4), (a + 0.07, "muelle", 0.26)]
ev += [L(q.c14b - 0.02, "camera/zoom-swipe-fast", 0.3), L(q.c14b + 0.08, "impact/hit-weak", 0.45), L(q.tIg, "ui/ui-message-pop", 0.45), (q.tIg + 0.02, "timbre", 0.2)]
# 15 el globo herido · 16 ★ alfiler, reventón, cámara lenta, caída, persiana, garaje y foto final
ev += [L(q.c15 - 0.02, "transition/air-woosh-quick", 0.35), (q.c15 + 0.02, "soplido", 0.4), (q.c15 + 0.46, "soplido", 0.28), L(q.c15 + 0.42, "ui/switch-click-quick", 0.45), (q.c16 + 0.02, "goma", 0.34)]
ev += [(q.tPUM, "reventon", 1.3), L(q.tPUM - 0.01, "impact/impact-cine-big", 0.8), L(q.tPUM, "impact/bass-hit-short", 0.8), (q.tPUM + 0.05, "ding", 0.3), L(q.tPUM + 0.1, "light/shimmer-sparkle-sweep", 0.32), L(q.tPUM + 0.12, "transition/swoosh-slow", 0.35)] + [(q.tPUM + 0.1 + i * 0.085, "moneda", 0.2 + 0.05 * ((i * 5) % 3)) for i in range(8)]
ev += [L(q.tPUM + 0.8, "transition/air-whoosh-powerful", 0.6), L(q.tPUM + 0.82, "transition/wind-pass-vibrate", 0.4), (q.tPUM + 0.84, "silbido", 0.2), (q.tPUM + 1.12, "persiana", 0.6), L(q.tPUM + 1.3, "mech/gear-lock-metallic", 0.4)]
ev += [L(q.tGa, "impact/impact-cine-big", 0.6), (q.tGa, "thud", 0.75), (q.tGa - 0.04, "avalancha", 0.8), (q.tGa + 0.34, "avalancha", 0.36), L(q.tGa + 0.1, "impact/metal-spring-hit", 0.3), L(q.tGa + 0.38, "ui/ui-message-pop", 0.45), (q.tGa + 0.4, "muelle", 0.26)]
ev += [L(q.tAb - 0.02, "transition/whoosh-swirl", 0.5)] + [L(q.tAb + 0.08 + i * 0.05, "ui/ui-popup-dry", 0.42) for i in range(3)] + [(q.tAb + 0.1 + i * 0.05, "moneda", 0.24) for i in range(2)] + [L(q.tAb + 0.24, "paper/paper-staple", 0.4), L(q.tAb + 0.36, "ui/chime-crystal", 0.26), L(q.tGa + 0.26, "mech/lock-quick", 0.35)]
# 17 la propina: moneda y color
ev += [L(q.c17 - 0.02, "transition/swoosh-quick", 0.35), L(q.c17 + 0.12, "ui/ui-popup-dry", 0.4), L(q.tPro - 0.14, "transition/wind-swoosh-short", 0.22), (q.tPro + 0.12, "moneda", 1.0), (q.tPro + 0.12, "timbre", 0.3), L(q.tPro + 0.14, "light/light-sweep-magic", 0.45), L(q.tPro + 0.2, "light/sparkle-wand", 0.3)]
# 18 uno · dos
ev += [L(q.c18 - 0.02, "transition/swoosh-quick", 0.35), L(q.c18 + 0.04, "ui/ui-popup-dry", 0.4), L(q.c18 + 0.14, "ui/ui-popup-dry", 0.4), L(q.tU - 0.3, "transition/swoosh-quick", 0.25), L(q.tD - 0.34, "transition/swoosh-quick", 0.25)]
for a, g in ((q.tU, 0.42), (q.tD, 0.34)): ev += [(a - 0.03, "muelle", g), (a - 0.02, "timbre", 0.2), L(a - 0.03, "impact/hit-weak", 0.4)]
# 19-21 la hoja sube, el dinero, la firma y la hoja que cae (bucle)
ev += [L(q.c19 - 0.02, "transition/swoosh-quick", 0.35), (q.c19 + 0.08, "muelle", 0.2), L(q.tSu - 0.02, "paper/paper-page-turn-big", 0.9), L(q.tSu, "film/reel-rewind", 0.25), (q.tSu + 0.12, "avalancha", 0.42), L(q.tSu + 0.2, "ui/ui-message-pop", 0.4), L(q.tSu + 0.22, "ui/chime-crystal", 0.35), L(q.tSu + 0.4, "impact/hit-weak", 0.45), L(q.tTi + 0.02, "mech/gear-lock-metallic", 0.4)]
ev += [L(q.tCl - 0.02, "transition/whoosh-fast", 0.4), (q.tCl + 0.46, "moneda", 0.8), L(q.tCl + 0.47, "light/sparkle-touch", 0.3), L(q.tFu - 0.02, "transition/swoosh-quick", 0.35), L(q.tFu + 0.1, "ui/chime-crystal", 0.35)]
ev += [L(q.tCu, "paper/paper-page-turn-big", 1.0), L(q.tCu + 0.02, "transition/air-whoosh-powerful", 0.5), (q.tLan, "thud", 0.65), L(q.tLan, "impact/hit-weak", 0.6), (q.tLan + 0.02, "inflar", 0.4)]
PLENO = [(q.tPe - 0.02, q.tPe + 0.02), (q.tMo - 0.02, q.tMo + 0.03), (q.c12 - 0.05, q.c12 + 0.15), (q.tPUM - 0.03, q.tPUM + 0.06), (q.tGa - 0.05, q.tGa + 0.02)]
ev = [(e[0], e[1], e[2] * (1 if any(a <= e[0] <= b for a, b in PLENO) else 10 ** (RELLENO / 20))) for e in ev]
HUECOS = [(q.tFl + 0.02, q.c12 - 0.02), (q.c16 - 0.02, q.tPUM - 0.01)]   # silencio de música antes de «Cero» y de «Dieciséis euros»
# ganancia de música+efectos: 0,23 mientras suena una palabra, 1 en los huecos (las palabras a menos de 0,2 s van juntas)
_t = []
for sg in S:
    for w in sg["words"]:
        fin = min(w["end"], w["start"] + 0.75)
        if _t and w["start"] - _t[-1][1] < 0.2: _t[-1][1] = fin
        else: _t.append([w["start"], fin])
AGACHA = "1-0.77*min(1," + "+".join(f"clip((t-{a - 0.05:.3f})/0.05,0,1)*clip(({b + 0.03:.3f}-t)/0.05,0,1)" for a, b in _t) + ")"
def _sube(i, f, k, n=0):  # finales de frase flojos: +2–3 dB solo ahí
    w = [w for w in S[i]["words"] if limpia(w["w"]) == f][n]; return f"{k}*clip((t-{w['start'] - 0.04:.3f})/0.04,0,1)*clip(({w['end'] + 0.1:.3f}-t)/0.05,0,1)"
FLOJAS = ((0, "cuarenta", 0.2), (0, "app", 0.25), (1, "pellizco", 0.3), (1, "mordisco", 0.3), (2, "conductor", 0.2), (2, "cero", 0.25), (3, "otra", 0.3), (4, "resto", 0.2), (4, "euros", 0.2), (4, "coche", 0.35), (5, "propina", 0.2), (5, "dos", 0.3), (6, "ves", 0.35))
VOZ = "aresample=44100,acompressor=threshold=0.018:ratio=2.6:attack=6:release=110:makeup=2.3,volume='1+" + "+".join(_sube(i, f, k) for i, f, k in FLOJAS) + "':eval=frame"
if __name__ == "__main__":
    ent = sys.argv[1] if len(sys.argv) > 1 else ("video_render.mp4" if os.path.exists("video_render.mp4") else "video.mp4")  # sin el render, reutiliza la imagen de video.mp4 (solo rehace el sonido)
    sv = sys.argv[2] if len(sys.argv) > 2 else "video_sin_voz.mp4"; fin = sys.argv[3] if len(sys.argv) > 3 else "video.mp4"
    mezclar(ent, sv, TIM, ev, bpm=114, style="globo", seed=1, music_gain=MUSICA, duck_gain=MUSICA * 0.4, sfx_gain=0.15, huecos=HUECOS)
    tmp = fin.replace(".mp4", ".tmp.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sv, "-i", "voice.wav", "-filter_complex",
                    # efectos y música se agachan 12,8 dB en cada palabra (rampas de 50 ms); la voz lleva compresor suave y un empujón en los finales de frase
                    "[1:a]" + VOZ + ",apad[v];[0:a]volume='" + AGACHA + "':eval=frame[c];[c][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-3:LRA=11,aresample=48000[a]",
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", tmp], check=True)
    os.replace(tmp, fin); print("ok", len(ev), "efectos")
