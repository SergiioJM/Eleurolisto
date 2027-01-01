"""Música baja («cabalgata»: lira, clarinetes, tuba, caja y bombo, 122 ppm) + efectos de papel sincronizados + voz ElevenLabs Juanjo (voice.wav)
para «¿Cuánto se lleva…?» #8: la pastelería de tu roscón. Los instantes salen de escena.js (node tiempos.mjs → tiempos_escena.json) y de timings.json.
Uso: python3 sonido.py [render.mp4] [sin_voz.mp4] [final.mp4]"""
import json, os, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]; Q = json.load(open("tiempos_escena.json"))
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
def pal(i, f, n=0): return [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f][n]
L = lambda t, n, g: (t, "lib:" + n, g)
RELLENO, MUSICA = -1.5, 0.16  # dB del relleno frente a los golpes · ganancia de la música
q = type("T", (), Q); ev = []
# 1 gancho: ¡CHAC!, salta Listo, azúcar; el cuchillo sale
ev += [(0.0, "chac", 1.0), L(0.0, "impact/bass-hit-short", 0.7), L(0.005, "paper/paper-slice-quick", 0.6), (0.03, "muelle", 0.42), L(0.06, "fluid/sand-swish", 0.4), L(0.3, "impact/gravel-fall-hit", 0.16), (0.2, "timbre", 0.07), L(0.72, "paper/paper-move-quick", 0.3), L(0.84, "transition/sweep-metal-quick", 0.34), L(0.9, "transition/wind-swoosh-short", 0.25)]
# 2 la banderita se clava
ev += [L(q.c2 - 0.02, "transition/whoosh-fast", 0.4), (q.c2 + 0.06, "toctoc", 0.35), L(q.c2 + 0.06, "impact/hit-weak", 0.55), (q.c2 + 0.08, "muelle", 0.28), L(q.c2 + 0.1, "fluid/sand-swish", 0.25), L(q.c2 + 0.14, "transition/wing-flutter", 0.14)]
# 3 la pastelería se despliega: fachada, toldo, Listo
ev += [L(q.c3 - 0.03, "paper/paper-page-turn", 0.5), (q.c3 + 0.02, "desplega", 0.9), (q.c3 + 0.22, "desplega", 0.5), L(q.c3 + 0.33, "impact/hit-weak", 0.35), L(q.c3 + 0.12, "ui/ui-popup-dry", 0.35), (q.c3 + 0.46, "muelle", 0.2), L(q.c3 + 0.5, "paper/paper-slide", 0.3)]
# 4-5 el trocito (golpe flojo) y el trozo enorme (golpe gordo)
ev += [L(q.c4 - 0.02, "transition/air-woosh-quick", 0.35), L(q.t8 - 0.01, "impact/hit-weak", 0.5), L(q.t8, "paper/paper-staple", 0.35), L(q.t8 + 0.28, "impact/hit-weak", 0.3), (q.t8 + 0.3, "muelle", 0.16),
       L(q.t20 - 0.2, "transition/whoosh-fast", 0.5), (q.t20 - 0.01, "thud", 0.95), L(q.t20 - 0.01, "impact/bass-hit-short", 0.85), L(q.t20, "impact/hit-blow", 0.5), (q.t20 + 0.03, "muelle", 0.3), L(q.t20 + 0.06, "fluid/sand-swish", 0.35), L(q.t20 + 0.34, "impact/hit-weak", 0.3)]
# 6 la bandeja gira y frena; las tijeras; ¡ras!
ev += [L(q.c5 - 0.05, "transition/whoosh-swirl", 0.5), (q.c5 + 0.02, "lamas", 0.22)] + [L(q.c5 + 0.38 + i * 0.185, "paper/paper-scissors-cut", 0.5) for i in range(3)]
ev += [(q.tR1 - 0.02, "desgarra", 0.95), L(q.tR1, "impact/hit-fast-exciting", 0.4), (q.tR1 + 0.03, "muelle", 0.24), L(q.tR1 + 0.06, "ui/ui-message-pop", 0.5), L(q.tR1 + 0.16, "ui/chime-crystal", 0.18), (q.tR1 + 0.34, "toctoc", 0.2)]
# 7 Hacienda: cadeneta, zarpazo
ev += [L(q.g1 - 0.02, "transition/swoosh-quick", 0.4), (q.g1, "lamas", 0.18), L(q.tR2 - 0.54, "paper/paper-slide", 0.35), L(q.tR2 - 0.5, "transition/air-woosh-deep", 0.35), L(q.tR2 - 0.07, "mech/gear-lock-metallic", 0.5), (q.tR2 - 0.01, "desgarra", 0.9), L(q.tR2, "impact/bass-hit-short", 0.7), L(q.tR2 + 0.06, "ui/ui-message-pop", 0.5), (q.tR2 + 0.16, "moneda", 0.24), L(q.tR2 + 0.3, "film/reel-rewind", 0.16), (q.tR2 + 0.62, "silbido", 0.14)]
# 8 el local, la luz (se enrosca Listo) y el horno
ev += [L(q.g2 - 0.02, "transition/swoosh-quick", 0.4), (q.g2, "lamas", 0.16), (q.tLo - 0.05, "desplega", 0.75), (q.tLo + 0.22, "desplega", 0.3), L(q.tLu - 0.11, "transition/wind-swoosh-short", 0.3), L(q.tLu, "impact/hit-weak", 0.45), (q.tLu + 0.02, "enrosca", 0.5), L(q.tLu + 0.3, "ui/switch-click-quick", 0.16),
       L(q.tHo - 0.11, "transition/wind-swoosh-short", 0.25), (q.tHo - 0.05, "desplega", 0.75), (q.tR3 - 0.24, "crujido", 0.3), (q.tR3 - 0.1, "enguye", 1.0), L(q.tR3 + 0.12, "impact/hit-blow", 0.4), L(q.tR3 + 0.16, "ui/ui-message-pop", 0.5), (q.tR3 + 0.22, "moneda", 0.2)]
# 9 quien lo amasa: palmadas en la masa, tirón atrás, el trozo más grande
ev += [L(q.g3 - 0.02, "transition/swoosh-quick", 0.4), (q.g3, "lamas", 0.16)] + [L(q.g3 + 0.12 + i * 0.465, "impact/hit-weak", 0.32) for i in range(2)] + [(q.g3 + 0.14, "bizcocho2", 0.3), (q.g3 + 0.6, "bizcocho3", 0.24), L(q.tGr - 0.02, "transition/air-whoosh-powerful", 0.45), L(q.tGr + 0.05, "ui/ui-popup-dry", 0.4)]
ev += [(q.tR4 - 0.03, "desgarra", 1.0), L(q.tR4, "impact/bass-hit-short", 0.8), (q.tR4 + 0.02, "thud", 0.6), L(q.tR4 + 0.08, "ui/ui-message-pop", 0.5), (q.tR4 + 0.2, "muelle", 0.22), L(q.tR4 + 0.24, "ui/chime-crystal", 0.24), (q.tR4 + 0.5, "toctoc", 0.16), (q.tR4 + 0.92, "toctoc", 0.14)]
# 10 foto final: gira, silencio, «8 €»
ev += [L(q.g4 - 0.02, "transition/whoosh-swirl", 0.55), (q.g4, "lamas", 0.22), L(q.g4 + 0.36, "ui/ui-popup-dry", 0.35), L(q.g4 + 0.56, "impact/hit-weak", 0.3)]
ev += [L(q.tOcho - 0.02, "impact/bass-hit-short", 0.9), (q.tOcho - 0.01, "thud", 0.9), L(q.tOcho, "paper/paper-staple", 0.5), (q.tOcho + 0.05, "ding", 0.42), L(q.tOcho + 0.06, "light/shimmer-sparkle-sweep", 0.3), L(q.tOcho + 0.17, "ui/ui-popup-dry", 0.4), (q.tOcho + 0.84, "moneda", 0.3), (q.tOcho + 0.94, "moneda", 0.24), L(q.tOcho + 0.9, "ui/chime-crystal", 0.2)]
# 11 ¡ojo!
ev += [L(q.c6 - 0.03, "paper/paper-page-turn", 0.45), (pal(6, "ojo") - 0.06, "desgarra", 0.3), (pal(6, "ojo") - 0.04, "muelle", 0.4), L(pal(6, "ojo") - 0.02, "ui/ui-popup-dry", 0.4)]
# 12 los meses: un clic y un pliegue por mes, subiendo
ev += [L(q.c7 - 0.03, "transition/swoosh-quick", 0.4), L(q.c7 + 0.2, "ui/ui-popup-dry", 0.3)] + [(q.tM0 + q.pasoM * (i + 0.62), f"plisa{1 + i * 5 // 11}", 0.5) for i in range(11)] + [L(q.tM0 + q.pasoM * (i + 0.6), "counter/clock-tick-single", 0.32) for i in range(11)] + [L(q.tM0 + q.pasoM * (1.5 + i * 1.7), "ui/ui-message-pop", 0.14) for i in range(5)]
# 13 silencio, último pliegue, «2 €» y el haba
ev += [L(q.c8 + 0.22, "transition/transition-soft", 0.2), (q.tDos - 0.1, "plisa1", 0.9), L(q.tDos - 0.05, "impact/bass-hit-short", 0.62), (q.tDos - 0.04, "thud", 0.55), L(q.tDos - 0.02, "paper/paper-staple", 0.28), L(q.tDos + 0.23, "fluid/liquid-bubble", 0.5), (q.tDos + 0.24, "pop", 0.4), (q.tDos + 0.3, "toctoc", 0.35), (q.tDos + 0.36, "bocinita", 0.16)]
# 14-16 las cajas se montan; uno, dos
ev += [L(q.c9 - 0.03, "paper/paper-page-turn", 0.5), (q.tB1 - 0.34, "desplega", 0.6), (q.tB1 - 0.1, "desplega", 0.4), L(q.tB1, "impact/hit-weak", 0.45), L(q.tB1 + 0.1, "ui/ui-popup-dry", 0.3), (q.tB1 + 0.02, "muelle", 0.16), L(q.c10 - 0.03, "transition/swoosh-quick", 0.4), (q.c10 + 0.0, "desplega", 0.6), L(q.tB2, "ui/ui-popup-dry", 0.3), L(q.tB2 - 0.1, "paper/paper-crumple-quick", 0.2)]
ev += [L(q.c11 - 0.03, "transition/transition-soft", 0.35), L(q.c11 + 0.08, "ui/ui-popup-dry", 0.4), L(q.tU - 0.3, "transition/wind-swoosh-short", 0.2), L(q.tD - 0.33, "transition/wind-swoosh-short", 0.2)]
for a, g in ((q.tU, 0.42), (q.tD, 0.36)): ev += [L(a - 0.03, "impact/hit-weak", 0.5), (a - 0.02, "muelle", g * 0.6), (a - 0.01, "timbre", 0.16)]
# 17 la pestaña · 18 la mancuerna · 19 firma · 20 bucle
ev += [L(q.c12 - 0.02, "transition/swoosh-quick", 0.3), L(q.tSe - 0.1, "paper/paper-slide", 0.7), L(q.tSe - 0.08, "transition/whoosh-fast", 0.35), L(q.tSe + 0.2, "ui/switch-click-quick", 0.5), L(q.tSe + 0.22, "ui/chime-crystal", 0.36), L(q.tSe + 0.24, "ui/ui-message-pop", 0.3)]
ev += [L(q.c13 - 0.05, "paper/paper-page-turn-big", 0.7), (q.c13 + 0.04, "desplega", 0.55), L(q.c13 + 0.14, "ui/ui-popup-dry", 0.3), (q.tGi - 0.26, "goma", 0.22), L(q.tGi - 0.01, "impact/hit-blow", 0.5), L(q.tGi, "mech/gear-lock-metallic", 0.35), L(q.tGi + 0.08, "ui/ui-popup-dry", 0.35)]
ev += [L(q.c14 - 0.02, "transition/swoosh-quick", 0.3), L(q.c14 + 0.12, "ui/chime-crystal", 0.35), L(q.c15 - 0.03, "paper/paper-page-turn", 0.4), L(q.c15 + 0.12, "paper/paper-staple", 0.3), L(q.c15 + 0.19, "impact/hit-weak", 0.35), (q.DUR - 0.36, "silbido", 0.1), L(q.DUR - 0.3, "transition/sweep-metal-quick", 0.45)]
PLENO = [(-0.1, 0.01), (q.t20 - 0.02, q.t20 + 0.01), (q.tR1 - 0.03, q.tR1 + 0.01), (q.tR2 - 0.02, q.tR2 + 0.01), (q.tR3 - 0.12, q.tR3), (q.tR4 - 0.04, q.tR4 + 0.03), (q.tOcho - 0.03, q.tOcho + 0.01), (q.tDos - 0.11, q.tDos + 0.01)]
ev = [(e[0], e[1], e[2] * (1 if any(a <= e[0] <= b for a, b in PLENO) else 10 ** (RELLENO / 20))) for e in ev]
HUECOS = [(q.g4 + 0.56, q.tOcho - 0.02), (q.tDos - 0.42, q.tDos - 0.02)]   # silencio de música antes de «ocho» y de «dos»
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
FLOJAS = ((0, "euros", 0.2), (0, "veinte", 0.25), (1, "medio", 0.3), (2, "trozo", 0.3), (3, "otro", 0.3), (4, "amasa", 0.35), (5, "ocho", 0.2), (5, "euros", 0.25), (6, "quedan", 0.15), (6, "dos", 0.5), (7, "súper", 0.2), (7, "dos", 0.3), (8, "propósito", 0.3))
VOZ = "aresample=44100,acompressor=threshold=0.018:ratio=2.6:attack=6:release=110:makeup=2.3,volume='1+" + "+".join(_sube(i, f, k) for i, f, k in FLOJAS) + "':eval=frame"
if __name__ == "__main__":
    ent = sys.argv[1] if len(sys.argv) > 1 else ("video_render.mp4" if os.path.exists("video_render.mp4") else "video.mp4")  # sin el render, reutiliza la imagen de video.mp4 (solo rehace el sonido)
    sv = sys.argv[2] if len(sys.argv) > 2 else "video_sin_voz.mp4"; fin = sys.argv[3] if len(sys.argv) > 3 else "video.mp4"
    mezclar(ent, sv, TIM, ev, bpm=122, style="cabalgata", seed=1, music_gain=MUSICA, duck_gain=MUSICA * 0.4, sfx_gain=0.15, huecos=HUECOS)
    tmp = fin.replace(".mp4", ".tmp.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sv, "-i", "voice.wav", "-filter_complex",
                    # efectos y música se agachan 12,8 dB en cada palabra (rampas de 50 ms); la voz lleva compresor suave y un empujón en los finales de frase
                    "[1:a]" + VOZ + ",apad[v];[0:a]volume='" + AGACHA + "':eval=frame[c];[c][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-3:LRA=11,aresample=48000[a]",
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", tmp], check=True)
    os.replace(tmp, fin); print("ok", len(ev), "efectos")
