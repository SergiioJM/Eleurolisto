"""Música baja («patio»: palmas, cajón, guitarra seca y contrabajo, 106 ppm) + efectos sincronizados + voz ElevenLabs Lucía (voice.wav)
para «Lo que se queda Hacienda» #9: la herencia de un piso. Los instantes salen de escena.js (node tiempos.mjs → tiempos_escena.json) y de timings.json.
Uso: python3 sonido.py [render.mp4] [sin_voz.mp4] [final.mp4]"""
import json, os, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]; Q = json.load(open("tiempos_escena.json"))
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
def pal(i, f, n=0): return [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f][n]
L = lambda t, n, g: (t, "lib:" + n, g)
RELLENO = -2.5  # dB
q = type("T", (), Q); ev = []
# 1-2 cae el piso y encaja
ev += [(0.0, "silbido", 0.55), L(0.0, "transition/wind-pass-vibrate", 0.35), L(0.05, "paper/paper-wind-blow", 0.35), (0.22, "timbre", 0.06), (0.41, "timbre", 0.05), L(q.TI - 0.02, "impact/impact-cine-big", 0.9), L(q.TI, "impact/hit-blow", 0.75), (q.TI, "thud", 0.8), L(q.TI + 0.02, "mech/gear-lock-metallic", 0.6), (q.TI + 0.04, "muelle", 0.4), L(q.TI + 0.08, "impact/gravel-fall-hit", 0.4)]
ev += [L(q.TI + d, "impact/hit-weak", g) for d, g in ((0.16, 0.5), (0.2, 0.4), (0.25, 0.35), (0.42, 0.25))] + [(q.TI + 0.2, "muelle", 0.3), L(q.TI + 0.1, "transition/swoosh-slow", 0.3), (q.TI + 0.3, "timbre", 0.07)]
ev += [(q.cBal - 0.36, "muelle", 0.35), L(q.cBal, "transition/whoosh-fast", 0.5), L(q.cBal + 0.2, "impact/hit-weak", 0.45), (q.cBal + 0.24, "muelle", 0.22), L(q.cBal + 0.1, "ui/ui-popup-dry", 0.4), L(q.cBal + 0.46, "mech/lock-quick", 0.35), L(q.cBal + 0.5, "ui/chime-crystal", 0.22)]
# 3 puerta de la madre · 4 timbre de la tía
ev += [L(q.c3 - 0.03, "transition/air-whoosh-powerful", 0.55), L(q.c3 + 0.24, "impact/hit-weak", 0.35), L(q.c3 + 0.04, "text/marker-pen-line", 0.35), L(q.c3 + 0.34, "transition/swoosh-quick", 0.3), L(q.c3 + 0.56, "impact/hit-weak", 0.55), (q.c3 + 0.57, "muelle", 0.16)]
ev += [L(q.c4 - 0.03, "transition/whoosh-fast", 0.45), L(q.c4 + 0.15, "ui/switch-click-quick", 0.5), (q.c4 + 0.16, "timbre", 0.55), L(pal(0, "tía") + 0.01, "ui/switch-click-quick", 0.5), (pal(0, "tía") + 0.02, "campana", 0.12), (pal(0, "tía") + 0.02, "timbre", 0.35)]
# 5 contrapicado: el cable, la garra y el frenazo · la balanza
ev += [L(q.c5, "transition/air-zoom-vacuum", 0.45), L(q.c5 + 0.02, "film/reel-rewind", 0.2), L(q.c5 + 0.44, "impact/impact-zoom-quick", 0.7), L(q.c5 + 0.46, "mech/gear-lock-metallic", 0.75), L(q.c5 + 0.46, "impact/metal-spring-hit", 0.4), (q.c5 + 0.47, "thud", 0.5)]
ev += [L(q.c5b, "camera/zoom-swipe-fast", 0.35), L(q.c5b + 0.05, "mech/lock-quick", 0.4), L(pal(1, "no") + 0.02, "mech/mech-robotic-futuristic", 0.28), L(pal(1, "no") + 0.24, "impact/hit-weak", 0.5), L(pal(1, "no") + 0.25, "impact/metal-spring-hit", 0.2), L(pal(1, "mismo"), "mech/metal-drop-scifi-small", 0.2)]
# 6 Sevilla · 7 toc, toc · la puerta · el felpudo
ev += [L(q.c6 - 0.02, "transition/air-woosh-quick", 0.45), L(q.c6 + 0.33, "impact/hit-weak", 0.55), (q.c6 + 0.34, "muelle", 0.25)] + [L(q.c6 + 0.12 + i * 0.092, "ui/switch-tap", 0.4) for i in range(7)]
ev += [L(q.c7 - 0.02, "transition/swoosh-quick", 0.4), L(q.c7 + 0.05, "film/reel-rewind", 0.12), (q.tk1, "toctoc", 1.0), (q.tk2, "toctoc", 1.1), L(q.tab, "mech/lock-quick", 0.45), L(q.tab + 0.02, "transition/sweep-short", 0.25), L(q.tab + 0.24, "transition/swoosh-quick", 0.22), L(q.tfe, "mech/gear-lock-metallic", 0.35), L(q.tfe + 0.05, "film/cassette-stretch", 0.4)]
# 8 «0 €»: silencio de música, tirón y «plof»
ev += [L(q.c8 - 0.03, "paper/paper-slice-quick", 0.5), L(q.c8 - 0.02, "transition/swoosh-quick", 0.4), L(q.c8 + 0.09, "impact/hit-blow", 0.55), (q.c8 + 0.1, "thud", 0.55), L(q.c8 + 0.12, "paper/paper-crumple-quick", 0.35), L(q.c8 + 0.2, "transition/swoosh-quick", 0.2), L(q.c8 + 0.42, "impact/hit-weak", 0.4), (q.c8 + 0.43, "muelle", 0.2), L(q.c8 + 0.58, "ui/ui-popup-dry", 0.35)]
ev += [L(pal(2, "euros") + 0.5 + i * 0.13, "counter/clock-tick-single", 0.3) for i in range(3)] + [L(q.c9 - 0.18, "transition/air-woosh-quick", 0.5)]
# 9 sube el cable y muerde
ev += [L(q.c9, "film/reel-rewind", 0.24), L(q.c9 + 0.02, "transition/air-woosh-deep", 0.35), L(q.c9 + 0.36, "impact/hit-weak", 0.35), L(q.c9 + 0.45, "mech/mech-tech-movement", 0.3), L(q.tmo - 0.2, "transition/whoosh-fast", 0.45), L(q.tmo, "mech/gear-lock-metallic", 0.85), L(q.tmo, "impact/bass-hit-short", 0.55), (q.tmo + 0.02, "crujido", 0.6), L(q.tmo + 0.03, "impact/gravel-fall-hit", 0.35)]
# 10 ★ arrancón (5 capas), sacudidas, dinero, silencio y golpe
ev += [(q.tar - 0.06, "rasgon", 1.0), L(q.tar, "impact/impact-epic-trailer", 0.55), L(q.tar, "paper/paper-page-turn-big", 0.8), L(q.tar + 0.02, "impact/hit-blow", 0.6), L(q.tar + 0.06, "impact/gravel-fall-hit", 0.55), (q.tar + 0.05, "muelle", 0.3), L(q.tsu, "transition/air-whoosh-powerful", 0.55), L(q.tsu + 0.02, "mech/mech-tech-movement", 0.35)]
ev += [L(q.tsu + 0.16 + i * 0.136, "impact/hit-weak", 0.5 - 0.06 * i) for i in range(2)]
ev += [L(q.TN - 0.01, "impact/impact-cine-big", 0.95), L(q.TN, "impact/bass-hit-short", 0.85), (q.TN, "thud", 0.9), L(q.TN, "impact/hit-blow", 0.55), (q.TN + 0.01, "ding", 0.34), L(q.TN + 0.05, "impact/gravel-fall-hit", 0.4), (q.TN + 0.05, "muelle", 0.22)] + [(q.TN + 0.12 + i * 0.075, "moneda", 0.22 + 0.06 * ((i * 5) % 3)) for i in range(9)]
ev += [L(q.TN + 0.3, "paper/paper-slide", 0.25), L(q.tco - 0.02, "transition/whoosh-swirl", 0.45), L(q.tLi, "impact/hit-weak", 0.6), (q.tLi + 0.01, "muelle", 0.3)] + [(q.tco + 0.1 + i * 0.052, "moneda", 0.24 + 0.05 * ((i * 7) % 3)) for i in range(17)] + [L(q.tco + 0.2 + i * 0.27, "impact/hit-weak", 0.35) for i in range(3)] + [L(q.tco + 0.3, "paper/paper-wind-blow", 0.35)]
# 11 ladrillo, lámpara y «SOLO DINERO»
ev += [L(q.c11 - 0.02, "transition/swoosh-quick", 0.35), L(q.tl1 - 0.06, "ui/ui-popup-dry", 0.35), L(q.tz1, "impact/hit-fast-exciting", 0.5), L(q.tz1 + 0.01, "impact/metal-spring-hit", 0.35), L(q.tz1 + 0.06, "transition/wind-woosh-throw", 0.35), L(q.tz1 + 0.2, "ui/ui-popup-dry", 0.3), L(q.tz2 - 0.02, "impact/hit-weak", 0.6), (q.tz2, "lamas", 0.35), L(q.tz2 + 0.11, "mech/gear-lock-metallic", 0.6), L(q.tz2 + 0.12, "impact/bass-hit-short", 0.35), L(q.tz2 + 0.3, "glass/glass-plate-slide", 0.12)]
# 12 seis persianas · 13 «SE VENDE»
ev += [L(q.c12 - 0.02, "transition/swoosh-quick", 0.3)] + [(a - 0.02, "persiana", 0.42 + 0.03 * i) for i, a in enumerate(q.PE)] + [L(a + 0.09, "impact/hit-weak", 0.42 + 0.05 * i) for i, a in enumerate(q.PE)] + [L(q.PE[5] + 0.1, "impact/bass-hit-short", 0.55), (q.PE[5] + 0.12, "muelle", 0.22)]
ev += [L(q.c13 - 0.02, "transition/transition-soft", 0.3), L(q.c13 + 0.12, "transition/wing-flutter", 0.12)] + [L(q.c13 + 0.1 + i * 0.25, "counter/clock-tick-single", 0.4) for i in range(4)] + [L(q.c13 + a, "ui/switch-tap", 0.5) for a in (0.34, 0.62)]
ev += [L(q.c13b, "camera/zoom-swipe-fast", 0.28), L(q.TV + 0.02, "ui/switch-click-quick", 0.6), (q.TV + 0.04, "timbre", 0.3), (q.TV + 0.06, "muelle", 0.32), L(q.TV + 0.08, "impact/hit-weak", 0.45), L(q.c14 - 0.16, "transition/air-woosh-quick", 0.45)]
# 14 cola de Nochevieja · 15 el mismo número arriba y abajo
ev += [L(q.c14, "film/reel-rewind", 0.18), L(q.c14 + 0.26, "impact/hit-weak", 0.35), (q.c14 + 0.36, "matasuegras", 0.28), L(q.c14 + 0.5, "impact/hit-weak", 0.4)] + [L(q.c14 + 0.3 + i * 0.25, "counter/clock-tick-single", 0.35) for i in range(3)]
ev += [L(q.c15 - 0.02, "transition/swoosh-quick", 0.35), L(q.c15 + 0.06, "ui/ui-popup-dry", 0.4), L(q.tig - 0.16, "transition/wind-swoosh-short", 0.4), L(q.tig - 0.01, "impact/impact-cine-big", 0.75), L(q.tig, "impact/bass-hit-short", 0.7), (q.tig, "thud", 0.7), (q.tig + 0.02, "muelle", 0.25), L(q.tig + 0.04, "impact/gravel-fall-hit", 0.3), L(q.teq, "impact/hit-weak", 0.6), L(q.teq + 0.01, "ui/ui-message-pop", 0.45)]
# 16 el bando se desenrolla y el sello
ev += [L(q.c16 - 0.02, "transition/swoosh-quick", 0.3), L(q.c16 + 0.1, "paper/paper-page-turn-big", 0.6), L(q.c16 + 0.14, "paper/paper-slide", 0.5), L(q.c16 + 0.52, "impact/hit-weak", 0.35), (q.c16 + 0.78, "silbido", 0.14), L(q.TAP - 0.16, "transition/wind-swoosh-short", 0.45), L(q.TAP - 0.01, "impact/hit-blow", 0.9), L(q.TAP, "impact/bass-hit-short", 0.7), (q.TAP, "thud", 0.7), L(q.TAP + 0.01, "paper/paper-staple", 0.5), L(q.TAP + 0.14, "transition/swoosh-quick", 0.25), L(q.TAP + 0.38, "impact/hit-weak", 0.4)]
# 17 las doce · 18 el cartel cambia
ev += [L(a - 0.02, "transition/sweep-fast-small", 0.4) for a in q.tuv] + [L(a + 0.08, "impact/hit-weak", 0.5) for a in q.tuv] + [(q.tuv[0] + 0.02, "campana", 0.42), (pal(5, "enero") - 0.02, "campana", 0.5), (pal(5, "enero") + 0.44, "campana", 0.16), (q.tla - 0.05, "campana", 0.4), L(q.tuv[2] + 0.12, "fluid/liquid-bubble", 0.3), L(q.tuv[1] + 0.2, "ui/ui-popup-dry", 0.25)]
ev += [L(q.c18 + 0.06, "transition/swoosh-quick", 0.32), L(q.TCA + 0.33, "impact/hit-weak", 0.4), L(q.TCA + 0.36, "ui/ui-popup-dry", 0.3), L(q.TCA - 0.02, "mech/lock-quick", 0.45), L(q.TCA + 0.04, "impact/hit-weak", 0.35), (q.tla, "lamas", 0.75), L(q.tlf - 0.02, "mech/gear-lock-metallic", 0.4), L(q.tlf, "impact/bass-hit-short", 0.45), (q.tlf + 0.01, "timbre", 0.35), (q.tlf + 0.05, "campana", 0.35), L(q.tlf + 0.03, "light/shimmer-sparkle-sweep", 0.3), (q.tlf + 0.42, "matasuegras", 0.3), L(q.tlf + 0.3, "ui/ui-message-pop", 0.3), (q.tlf + 0.62, "timbre", 0.12), L(q.tlf + 0.5, "crowd/clap-single", 0.25)]
# 19-20 el portero
ev += [L(q.c19 - 0.02, "transition/whoosh-fast", 0.5), L(q.c19 + 0.22, "impact/hit-weak", 0.4), L(q.TINJ - 0.2, "transition/whoosh-fast", 0.5), L(q.TINJ + 0.08, "impact/hit-weak", 0.5), L(q.c20 - 0.01, "transition/swoosh-quick", 0.35), L(q.c20 + 0.06, "ui/ui-popup-dry", 0.4), L(q.T1 - 0.2, "transition/swoosh-quick", 0.25), L(q.T2 - 0.24, "transition/swoosh-quick", 0.28)]
for a, g in ((q.T1, 0.7), (q.T2, 0.75)): ev += [L(a - 0.02, "ui/switch-click-quick", 0.8), (a, "timbre", g), L(a, "impact/hit-weak", 0.45)]
# 21-23 seguir, el próximo y el bucle
ev += [L(q.tpu - 0.02, "mech/lock-quick", 0.5), (q.tpu, "muelle", 0.5), L(q.tpu + 0.02, "impact/hit-fast-exciting", 0.35), L(q.tpu + 0.14, "ui/chime-crystal", 0.35), L(q.c22 - 0.02, "transition/air-woosh-quick", 0.4), L(q.c22 + 0.1, "mech/gear-lock-metallic", 0.4), L(q.tn1, "paper/paper-page-turn-big", 0.65), L(q.tn1 + 0.1, "impact/hit-weak", 0.45), L(q.tn2, "paper/paper-page-turn-big", 0.7), L(q.tn2 + 0.1, "impact/hit-blow", 0.4), (q.tn2 + 0.12, "ding", 0.2)]
ev += [L(q.c23 - 0.02, "transition/swoosh-quick", 0.35), L(q.c23 + 0.2, "impact/hit-weak", 0.4), L(q.c23 + 0.12, "ui/ui-message-pop", 0.4), L(q.c23 + 0.24, "ui/chime-crystal", 0.4), L(q.tja, "transition/air-whoosh-powerful", 0.7), L(q.tja, "mech/gear-lock-metallic", 0.55), L(q.tja + 0.02, "film/reel-rewind", 0.2), L(q.tja + 0.3, "mech/lock-quick", 0.4), L(q.DUR - 0.2, "transition/sweep-fast-small", 0.3)]
# a Sergio le gusta el fondo bajo: el relleno va 2,5 dB por debajo; los golpes del encaje, del plano estrella y las campanadas se quedan como estaban
PLENO = [(q.TI - 0.03, q.TI + 0.1), (q.tar - 0.1, q.tar + 0.1), (q.TN - 0.03, q.TN + 0.06)]
FLOJO = [(q.tco + 0.05, q.c11 - 0.03), (q.c8 + 0.5, q.c9 - 0.19)]  # la lluvia de monedas y el tictac tras el «0 €»: 4 dB menos todavía
ev = [(e[0], e[1], e[2] * (0.62 if any(a <= e[0] <= b for a, b in FLOJO) else 1) * (1 if e[1] == "campana" or any(a <= e[0] <= b for a, b in PLENO) else 10 ** (RELLENO / 20))) for e in ev]
HUECOS = [(q.c8 - 0.34, q.c8 + 0.08), (q.TN - 0.32, q.TN - 0.01), (q.tla - 0.24, q.tla)]   # silencio de música antes de «cero euros», de «cuarenta y cuatro mil» y de «casi nada»
# ganancia de música+efectos: 0,23 mientras suena una palabra, 1 en los huecos (las palabras a menos de 0,2 s van juntas)
_t = []
for sg in S:
    for w in sg["words"]:
        fin = min(w["end"], w["start"] + 0.75)
        if _t and w["start"] - _t[-1][1] < 0.2: _t[-1][1] = fin
        else: _t.append([w["start"], fin])
AGACHA = "1-0.77*min(1," + "+".join(f"clip((t-{a - 0.05:.3f})/0.05,0,1)*clip(({b + 0.03:.3f}-t)/0.05,0,1)" for a, b in _t) + ")"
def _sube(i, f, k, n=0):  # finales de frase flojos: +2–3 dB solo ahí
    w = [w for w in S[i]["words"] if limpia(w["w"]) == f][n]; return f"{k}*clip((t-{w['start'] - 0.04:.3f})/0.04,0,1)*clip(({w['start'] + 0.7:.3f}-t)/0.05,0,1)"
FLOJAS = ((0, "tía"), (1, "mismo"), (2, "euros"), (3, "mil"), (4, "dinero"), (4, "vender"), (5, "nada"), (6, "dos"), (7, "mínimo"))
def _palabra(i, f, k, n=0):  # sube solo esa palabra corta
    w = [w for w in S[i]["words"] if limpia(w["w"]) == f][n]; return f"{k}*clip((t-{w['start'] - 0.03:.3f})/0.03,0,1)*clip(({w['end'] + 0.05:.3f}-t)/0.04,0,1)"
CORTAS = ((5, "que", 0.5), (5, "si", 0.45))
VOZ = "aresample=44100,acompressor=threshold=0.018:ratio=2.6:attack=6:release=110:makeup=2.3,volume='1+" + "+".join(_sube(i, f, 0.28) for i, f in FLOJAS) + "+" + "+".join(_palabra(i, f, k) for i, f, k in CORTAS) + "':eval=frame"
if __name__ == "__main__":
    ent = sys.argv[1] if len(sys.argv) > 1 else ("video_render.mp4" if os.path.exists("video_render.mp4") else "video.mp4")  # sin el render, reutiliza la imagen de video.mp4 (solo rehace el sonido)
    sv = sys.argv[2] if len(sys.argv) > 2 else "video_sin_voz.mp4"; fin = sys.argv[3] if len(sys.argv) > 3 else "video.mp4"
    mezclar(ent, sv, TIM, ev, bpm=106, style="patio", seed=1, music_gain=0.165, duck_gain=0.06, sfx_gain=0.15, huecos=HUECOS)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sv, "-i", "voice.wav", "-filter_complex",
                    # efectos y música se agachan 12,8 dB en cada palabra (rampas de 50 ms); la voz lleva compresor suave y un empujón en los finales de frase
                    "[1:a]" + VOZ + ",apad[v];[0:a]volume='" + AGACHA + "':eval=frame[c];[c][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-3:LRA=11,aresample=48000[a]",
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", fin], check=True)
    print("ok", len(ev), "efectos")
