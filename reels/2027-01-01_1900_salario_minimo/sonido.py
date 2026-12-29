"""Música baja («chip16», chiptune de 16 bits que cambia con la partida, 138 ppm) + efectos sincronizados + voz ElevenLabs Carmen (voice.wav)
para «Lo que se queda Hacienda» #10: el salario mínimo. Los instantes salen de escena.js (node tiempos.mjs → tiempos_escena.json) y de timings.json.
Uso: python3 sonido.py [render.mp4] [sin_voz.mp4] [final.mp4]"""
import json, os, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
import audio
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]; Q = json.load(open("tiempos_escena.json"))
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
def pal(i, f, n=0): return [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f][n]
L = lambda t, n, g: (t, "lib:" + n, g)
RELLENO, MUSICA = -2.0, 0.30  # dB del relleno frente a los golpes · ganancia de la música
q = type("T", (), Q); ev = []
# 1 la columna pega un estirón · frenazo · zarpazo
ev += [(0.0, "rompe16", 0.4), (0.02, "sube16", 0.5), L(0.0, "impact/gravel-fall-hit", 0.6), L(0.03, "transition/air-woosh-deep", 0.45), L(0.5, "impact/bass-hit-short", 0.7), (0.5, "golpe16", 0.4), (0.52, "salto16", 0.2), (0.63, "moneda16", 0.45), (0.74, "moneda16", 0.3), L(0.94, "mech/mech-tech-movement", 0.35), L(1.12, "mech/gear-lock-metallic", 0.45), (1.13, "losa16_0", 0.4)]
# 2 salto de torre a torre y losetas
ev += [(q.c2 - 0.04, "salto16_2", 0.28), L(q.c2, "transition/wind-swoosh-short", 0.3), L(pal(0, "doscientos") - 0.1, "impact/hit-weak", 0.4)]
for i, a in enumerate(q.losetas): ev += [(a - 0.01, f"losa16_{i}", 0.95), L(a, "impact/hit-weak", 0.5)] + ([(a + 0.02, "salto16_0", 0.1)] if i > 1 else [])
ev += [(q.losetas[2] + 0.06, "moneda16", 0.32), L(q.c3 - 0.14, "impact/impact-deep-whoosh", 0.35)]
ev += [L(q.c2b - 0.02, "transition/swoosh-quick", 0.35), (q.c2b + 0.03, "muelle", 0.14)]
# 3 baja la jefa · 4 la losa
tL = q.c3 + 0.2
ev += [L(q.c3 - 0.02, "transition/air-whoosh-powerful", 0.45), (q.c3, "silbido", 0.1), (tL, "jefa16", 1.0), L(tL, "impact/impact-cine-big", 0.55), L(tL + 0.02, "impact/metal-spring-hit", 0.35), (tL + 0.12, "barra16", 0.5), L(tL + 0.26, "mech/gear-lock-metallic", 0.35)]
ev += [L(q.c4 - 0.03, "transition/whoosh-fast", 0.45), (q.c4 + 0.09, "golpe16", 0.75), L(q.c4 + 0.09, "impact/bass-hit-short", 0.7), L(q.c4 + 0.1, "impact/metal-spring-hit", 0.3), L(q.c4 + 0.16, "impact/gravel-fall-hit", 0.35), (pal(0, "al") - 0.03, "losa16_1", 0.7)]
# 5 ¿o 0 €? · 6 el mapa · 7 el robot-peaje
ev += [L(q.c5 - 0.02, "transition/swoosh-quick", 0.35), (q.c5 + 0.01, "muelle", 0.25), L(q.c5 + 0.13, "fluid/water-drop-cave", 0.4), (pal(0, "o") + 0.11, "losa16_4", 0.6), (pal(0, "o") + 0.17, "losa16_3", 0.4), L(pal(0, "cero") + 0.24, "fluid/liquid-bubble", 0.5)]
ev += [L(q.c6 - 0.03, "paper/paper-page-turn-big", 0.6), L(q.c6 + 0.02, "ui/ui-popup-dry", 0.4)] + [(q.c6 + 0.07 + i * 0.175, f"salto16_{i % 4}", 0.13) for i in range(4)] + [L(q.c6 + 0.22 + i * 0.175, "ui/ui-popup-dry", 0.4) for i in range(4)]
ev += [L(q.c7 - 0.02, "transition/swoosh-quick", 0.35), L(q.c7 + 0.38, "transition/sweep-short", 0.25), (q.c7 + 0.32, "succion", 0.45)] + [(q.c7 + 0.44 + i * 0.075, "moneda16", 0.26 + 0.06 * (i % 3)) for i in range(7)] + [(pal(1, "lleva") - 0.05, "losa16_2", 0.7), (pal(1, "su") - 0.02, "losa16_0", 0.5), L(q.c8 - 0.24, "ui/ui-confirm-bleep", 0.25)]
# 8 la arena · 9 cámara lenta en silencio
tA = q.c8 + 0.16
ev += [L(q.c8 - 0.03, "transition/whoosh-swirl", 0.4), (tA, "jefa16", 0.95), L(tA, "impact/bass-hit-short", 0.7), L(tA + 0.03, "impact/gravel-fall-hit", 0.4), L(q.c8 + 0.3, "mech/mech-tech-movement", 0.4), L(q.c8 + 0.42, "film/cassette-stretch", 0.2)]
ev += [L(q.c9, "transition/swoosh-slow", 0.5), (q.c9 + 0.1, "latigo", 0.22), L(q.c9 + 0.26, "impact/impact-deep-whoosh", 0.4)]
# 10 ★ el choque: escudo, estallido, lluvia de losetas, «0 €»
G = q.GOLPE
ev += [(G, "escudo16", 1.25), (G, "golpe16", 1.0), L(G - 0.01, "impact/impact-cine-big", 0.9), L(G, "impact/metal-spring-hit", 0.6), (G + 0.1, "rompe16", 0.95), L(G + 0.1, "glass/glass-debris-sweep", 0.3), L(G + 0.14, "transition/swoosh-slow", 0.3)]
ev += [(G + 0.27 + i * 0.026, f"losa16_{(i * 2) % 5}", 0.2 + 0.02 * i) for i in range(8)] + [(G + 0.47, "losa16_4", 0.95), L(G + 0.47, "impact/bass-hit-short", 0.6), (G + 0.5, "moneda16", 0.35), L(G + 0.5, "light/shimmer-sparkle-sweep", 0.22), (pal(2, "tienes") - 0.12, "losa16_1", 0.5)] + [L(G + 0.75 + i * 0.09, "impact/gravel-fall-hit", 0.12) for i in range(4)]
# 11 macro del escudo
ev += [L(q.c11 - 0.02, "transition/swoosh-quick", 0.35), L(q.c11 + 0.1, "impact/metal-spring-hit", 0.4), (q.c11 + 0.12, "timbre", 0.12), (q.c11 + 0.4, "muelle", 0.2)] + [(q.c11 + 0.12 + i * 0.09, "losa16_3", 0.12) for i in range(5)]
# 12 trampolín, caída, ¡plas!, a flote
P = q.tPlas
ev += [L(q.c12 - 0.02, "transition/sweep-short", 0.3), (q.c12 + 0.18, "muelle", 0.5), (q.c12 + 0.2, "salto16_1", 0.3), L(q.c12 + 0.24, "transition/wind-pass-vibrate", 0.45), (q.c12 + 0.3, "silbido", 0.14)]
ev += [L(P - 0.01, "fluid/water-splash", 1.3), L(P, "impact/bass-hit-short", 0.55), (P + 0.02, "avalancha", 0.4)] + [(P + 0.06 + i * 0.055, f"losa16_{i % 5}", 0.34) for i in range(6)] + [L(P + 0.2 + i * 0.13, "fluid/water-bubble", 0.4) for i in range(3)]
ev += [L(P + 0.62, "fluid/water-splash", 0.5), (P + 0.62, "salto16_3", 0.22), (P + 0.98, "losa16_2", 0.6), (P + 1.0, "muelle", 0.22), (pal(3, "ochenta") - 0.02, "moneda16", 0.45), L(P + 1.35, "ui/chime-crystal", 0.3), L(P + 1.42, "fluid/water-bubble", 0.35)]
# 13 ¡ojo!
ev += [L(q.c13 - 0.02, "transition/air-woosh-quick", 0.4), L(q.c13 + 0.1, "mech/mech-robotic-futuristic", 0.2), L(q.tOjo - 0.06, "mech/gear-lock-metallic", 0.6), (q.tOjo, "golpe16", 0.7), L(q.tOjo, "impact/bass-hit-short", 0.7), (q.tOjo + 0.03, "jefa16", 0.4), (q.tOjo + 0.04, "losa16_0", 0.6)]
# 14-15 la escalera: cada salto, más agudo; cada escalón, el escudo encoge
ev += [L(q.c14 - 0.02, "transition/swoosh-quick", 0.35)]
for i, a in enumerate(q.SAL): ev += [(a - 0.24, f"salto16_{i}", 0.26), L(a, "impact/hit-weak", 0.4), (a + 0.02, "encoge16", 0.24 + 0.07 * i), L(a + 0.04, "glass/glass-hit-cine", 0.1)]
ev += [(q.SAL[1] + 0.03, "losa16_2", 0.4), (q.SAL[3] + 0.1, "jefa16", 0.3)]
# 16 la torre: 20 monedas, el robot, el bocado
ev += [L(q.c16 - 0.02, "transition/sweep-fast", 0.35), (q.c16 + 0.26, "avalancha", 0.4)] + [(q.c16 + 0.3 + i * 0.022, "moneda16", 0.2 + 0.012 * i) for i in range(12)] + [L(q.c16 + 0.52, "impact/hit-weak", 0.5)]
ev += [(q.tRob - 0.02, "succion", 0.5), (q.tRob, "losa16_2", 0.55)] + [(q.tRob + 0.06 + i * 0.05, "moneda16", 0.26) for i in range(4)]
ev += [L(q.tMor - 0.18, "transition/air-whoosh-powerful", 0.5), (q.tMor, "bocado16", 1.2), (q.tMor, "mordisco", 0.7), L(q.tMor, "impact/bass-hit-short", 0.85), L(q.tMor + 0.01, "impact/hit-blow", 0.6), (q.tMor + 0.06, "avalancha", 0.5), L(q.tMor + 0.24, "transition/wind-woosh-throw", 0.4)]
ev += [L(q.c16b - 0.02, "transition/swoosh-quick", 0.3), (q.c16b + 0.03, "losa16_1", 0.5), (pal(4, "menos") - 0.02, "losa16_3", 0.6), (pal(4, "la") - 0.01, "losa16_2", 0.4), L(pal(4, "mitad") + 0.26, "fluid/water-drop-cave", 0.25)]
# 17 ¿tú subirías? · 18 uno, dos · 19 + seguir
ev += [L(q.c17 - 0.03, "transition/air-woosh-deep", 0.5), L(q.c17 + 0.06, "ui/ui-popup-dry", 0.45), (q.c17 + 0.12, "muelle", 0.15)]
ev += [L(q.c18 - 0.02, "transition/swoosh-quick", 0.35), (q.c18 + 0.18, "salto16_1", 0.2), (q.tU - 0.01, "boton16", 0.95), L(q.tU, "ui/ui-click-tone", 0.4), (q.tU + 0.22, "salto16_3", 0.22), (q.tD - 0.01, "boton16", 0.95), L(q.tD, "ui/ui-click-tone", 0.4), (q.tD + 0.12, "moneda16", 0.3)]
ev += [L(q.c19 - 0.02, "transition/whoosh-fast", 0.35), (q.c19 + 0.02, "silbido", 0.07), (q.tB, "boton16", 1.15), L(q.tB, "impact/bass-hit-short", 0.6), (q.tB + 0.05, "sube16", 0.42), L(q.tB + 0.12, "ui/chime-crystal", 0.3)]
# 20 el balón · 21 el bucle
ev += [L(q.c20 - 0.02, "transition/swoosh-quick", 0.35), L(q.c20 + 0.1, "mech/lock-quick", 0.4), (q.tCab, "golpe16", 0.45), L(q.tCab, "impact/hit-weak", 0.6), (q.tCab + 0.01, "muelle", 0.16), (pal(6, "sueldo") - 0.1, "losa16_1", 0.45), (q.c20b + 0.12, "losa16_2", 0.5), L(q.c20b - 0.02, "transition/swoosh-quick", 0.3), (q.tCh, "golpe16", 0.8), L(q.tCh, "impact/hit-fast-exciting", 0.5), (q.tPum, "escudo16", 0.7), L(q.tPum, "impact/metal-spring-hit", 0.6), L(q.tPum + 0.05, "mech/gear-lock-metallic", 0.4), L(q.tPum + 0.08, "transition/air-whoosh-powerful", 0.5)]
ev += [(q.c21 + 0.1, "losa16_0", 0.6), L(q.c21 + 0.1, "impact/hit-weak", 0.5)] + [(q.c21 + 0.16 + i * 0.03, f"losa16_{i % 5}", 0.5) for i in range(9)] + [L(q.DUR - 0.12, "impact/gravel-fall-hit", 0.3)]
PLENO = [(tL - 0.02, tL + 0.03), (tA - 0.02, tA + 0.02), (G - 0.03, G + 0.12), (P - 0.03, P + 0.02), (q.tMor - 0.02, q.tMor + 0.03), (q.tOjo - 0.02, q.tOjo + 0.02)]
ev = [(e[0], e[1], e[2] * (1 if any(a <= e[0] <= b for a, b in PLENO) else 10 ** (RELLENO / 20))) for e in ev]
HUECOS = [(q.c9 - 0.06, G - 0.01), (P - 0.29, P - 0.01)]   # silencio de música antes de «Cero» y de «mil ciento ochenta y ocho»
audio._music.OPC["secciones"] = [(0.0, "nivel"), (q.c3, "jefa"), (q.c6, "nivel"), (q.c8, "jefa"), (G, "victoria"), (P, "agua"), (q.c13, "jefa"), (q.c14, "nivel2"), (q.tMor - 0.1, "jefa"), (q.c16b, "agua"), (q.c17, "nivel2")]
# ganancia de música+efectos: 0,16 mientras suena una palabra, 1 en los huecos (las palabras a menos de 0,2 s van juntas)
_t = []
for sg in S:
    for w in sg["words"]:
        fin = min(w["end"], w["start"] + 0.75)
        if _t and w["start"] - _t[-1][1] < 0.2: _t[-1][1] = max(fin, _t[-1][1])
        else: _t.append([w["start"], fin])
AGACHA = "1-0.84*min(1," + "+".join(f"clip((t-{a - 0.05:.3f})/0.05,0,1)*clip(({b + 0.05:.3f}-t)/0.05,0,1)" for a, b in _t) + ")"
def _sube(i, f, k, n=0):  # finales de frase flojos: +2–3 dB solo ahí
    w = [w for w in S[i]["words"] if limpia(w["w"]) == f][n]; return f"{k}*clip((t-{w['start'] - 0.04:.3f})/0.04,0,1)*clip(({w['end'] + 0.1:.3f}-t)/0.05,0,1)"
FLOJAS = ((0, "euros", 0.25), (0, "cero", 0.25), (1, "parte", 0.3), (2, "cero", 0.2), (2, "escudo", 0.3), (3, "ocho", 0.3), (4, "encoge", 0.2), (4, "mitad", 0.3), (5, "dos", 0.4), (5, "o", 0.2), (6, "futbolista", 0.25))
VOZ = "aresample=44100,acompressor=threshold=0.018:ratio=2.6:attack=6:release=110:makeup=2.3,volume='1+" + "+".join(_sube(i, f, k) for i, f, k in FLOJAS) + "':eval=frame"
if __name__ == "__main__":
    ent = sys.argv[1] if len(sys.argv) > 1 else ("video_render.mp4" if os.path.exists("video_render.mp4") else "video.mp4")  # sin el render, reutiliza la imagen de video.mp4 (solo rehace el sonido)
    sv = sys.argv[2] if len(sys.argv) > 2 else "video_sin_voz.mp4"; fin = sys.argv[3] if len(sys.argv) > 3 else "video.mp4"
    mezclar(ent, sv, TIM, ev, bpm=138, style="chip16", seed=1, music_gain=MUSICA, duck_gain=MUSICA * 0.72, sfx_gain=0.22, huecos=HUECOS)
    tmp = fin.replace(".mp4", ".tmp.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sv, "-i", "voice.wav", "-filter_complex",
                    # efectos y música se agachan 16 dB en cada palabra (rampas de 50 ms); la voz lleva compresor suave y un empujón en los finales de frase
                    "[1:a]" + VOZ + ",apad[v];[0:a]volume='" + AGACHA + "':eval=frame[c];[c][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-3:LRA=11,aresample=48000[a]",
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", tmp], check=True)
    os.replace(tmp, fin); print("ok", len(ev), "efectos")
