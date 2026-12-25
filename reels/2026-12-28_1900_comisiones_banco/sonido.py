"""Música baja («maquina»: ragtime mecánico de oficina, 116 ppm; en menor hasta la válvula y en mayor después) + efectos sincronizados + voz ElevenLabs Carmen (voice.wav)
para «¿X o la bolsa?» #8: las comisiones de tu banco. Todo atado a timings.json y a los planos de escena.js. Uso: python3 sonido.py [render.mp4] [sin_voz.mp4] [final.mp4]"""
import json, os, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
def pal(i, f, n=0):
    v = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f][n]
    return v - DEL if v > 13 else v
# reloj de la escena (τ) → reloj real: cámara lenta de 20 fotogramas al reventar el silo (igual que aTau en escena.js)
DEL, TLE = 10 / 30, 12.9333333
real = lambda x: x if x <= TLE else TLE + 2 * (x - TLE) if x <= TLE + DEL else x + DEL
f30 = lambda x: round(x * 30) / 30
L = lambda t, n, g: (t, "lib:" + n, g)
# --- los mismos instantes que en escena.js ---
MUERDE, TRAGO, HIT, TA = [0, 0.4, 0.8], 1.18, [3.133, 3.467, 3.8], 4.52
Q24 = pal(1, "dos"); T24, TP = f30(Q24 + 0.16), f30(pal(1, "vuelven") - 0.055)
TM = pal(2, "cinco"); DA = [0.1, 0.1, 0.19, 0.1, 0.19, 0.1, 0.19, 0.16, 0.12, pal(2, "más") - 0.05 - (9.65 + 1.25)]; INI = [9.65]; TMK = 9.65 + 0.97 + 0.16 * (2400 - 1738) / (2502 - 1738)  # el nivel rebasa la marca «PUSISTE 2.400 €»
for d in DA: INI.append(INI[-1] + d)
TC = f30(INI[10] + 0.03); TB, T4, TSON = 12.9, pal(3, "cuatro"), pal(3, "son"); POP = [f30(TSON - 0.1) + i * 0.1 for i in range(4)]
TV, TTB, TCAE, TN, T0E = pal(4, "te") - 0.12, f30(pal(5, "también")), pal(5, "cae"), f30(pal(5, "garantiza") + 0.3), pal(6, "cero")
UNO, DOS, COM, TS, TCO = pal(7, "uno") + 0.03, pal(7, "dos") + 0.03, pal(7, "comenta"), f30(pal(8, "sígueme") + 0.12), pal(8, "coche")
ev = []
# 1 la persiana muerde el fajo
for i, m in enumerate(MUERDE): ev += [L(m, "mech/gear-lock-metallic", 0.8), L(m, "impact/hit-blow", 0.55), (m + 0.005, "thud", 0.5), L(m + 0.04, "paper/paper-crumple-quick", 0.5)]
ev += [L(0.24, "paper/paper-move-quick", 0.3), L(0.64, "paper/paper-move-quick", 0.3), L(1.02, "transition/swoosh-quick", 0.3), L(TRAGO, "transition/air-zoom-vacuum", 0.35), (TRAGO + 0.02, "persiana", 0.5), L(TRAGO + 0.17, "impact/bass-hit-short", 0.3), L(1.5, "fluid/liquid-bubble", 0.45)]
# 2-3 el viaje por el tubo y los tres sellazos
ev += [(1.5, "succion", 0.7), L(1.62, "transition/air-whoosh-powerful", 0.45), L(2.2, "film/projector-spin-antique", 0.16), (2.45, "succion", 0.4), L(2.62, "camera/zoom-air-fast", 0.35)]
for h in HIT: ev += [L(h - 0.11, "transition/swoosh-quick", 0.25), L(h, "impact/hit-weak", 0.75), (h, "thud", 0.55), L(h + 0.01, "paper/paper-staple", 0.5), L(h + 0.02, "ui/switch-tap", 0.35)]
# 4 la boca del tubo escupe
ev += [(3.85, "succion", 0.55), L(4.2, "ui/ui-popup-dry", 0.55), L(4.22, "transition/swoosh-quick", 0.35), L(TA, "impact/hit-weak", 0.6)] + [(TA + 0.03 + i * 0.05, "moneda", 0.42 - 0.05 * i) for i in range(6)] + [L(TA + 0.06, "ui/ui-message-pop", 0.35)]
# 5-6 llueven monedas, tambores y 2.400
ev += [(4.98 + i * 0.047, "moneda", 0.24 + 0.05 * ((i * 7) % 3)) for i in range(23)] + [L(5.0 + i * 0.075, "counter/clock-tick-single", 0.4) for i in range(14)] + [L(5.75, "transition/whoosh-fast", 0.4)]
ev += [L(T24 - 0.01, "impact/impact-cine-big", 0.38), L(T24, "impact/bass-hit-short", 0.55), L(T24, "mech/lock-quick", 0.5), (T24 + 0.01, "ding", 0.3), L(T24 + 0.07, "ui/ui-popup-dry", 0.45), (T24 + 0.3, "moneda", 0.25), (T24 + 0.55, "moneda", 0.2)]
# 7 el portazo
ev += [L(7.47, "transition/swoosh-quick", 0.3), L(TP - 0.19, "transition/wind-swoosh-short", 0.45), L(TP - 0.01, "impact/bass-hit-short", 0.9), L(TP - 0.01, "impact/hit-blow", 0.8), L(TP, "impact/metal-spring-hit", 0.3), (TP, "thud", 0.8), L(TP + 0.15, "impact/hit-weak", 0.3), L(TP + 0.2, "mech/gear-lock-metallic", 0.25), (TP + 0.12, "muelle", 0.18), L(TP + 0.42, "mech/lock-quick", 0.45)]
# 8-9 la válvula y el tubo que se construye solo
ev += [L(8.36, "counter/clock-mech-retract", 0.35), L(8.46, "transition/whoosh-swirl", 0.35), L(8.42, "film/reel-rewind", 0.12), L(8.86, "mech/gear-lock-metallic", 0.75), (8.87, "timbre", 0.18), L(8.98, "transition/air-whoosh-powerful", 0.55), (9.0, "succion", 0.45)]
ev += [L(9.05 + i * 0.068, "ui/switch-click-quick", 0.42) for i in range(9)] + [L(9.64, "impact/bass-hit-short", 0.5), L(9.64, "mech/lock-quick", 0.5), L(9.52, "ui/ui-message-pop", 0.3)]
# 10-11 año a año: clic de cada cartel, monedas al subir y muelle al bajar
for i in range(10):
    baja = i in (2, 4, 6); ev += [L(INI[i], "ui/switch-click-quick", 0.55), L(INI[i], "impact/hit-weak", 0.28)] + [(INI[i] + 0.02 + k * 0.045, "moneda", 0.28) for k in range(2 if baja else 3)]
    if baja: ev += [(INI[i] + 0.1, "muelle", 0.3), L(INI[i] + 0.1, "transition/sweep-short", 0.22)]
ev += [(TMK, "timbre", 0.35), L(TMK, "mech/lock-quick", 0.45), L(TMK, "impact/hit-weak", 0.3), L(INI[7] + 0.05, "transition/air-woosh-deep", 0.45), L(INI[9] - 0.05, "transition/whoosh-fast", 0.4), L(TC - 0.01, "impact/impact-cine-big", 0.7), L(TC, "impact/bass-hit-short", 0.5), (TC, "timbre", 0.3), L(TC + 0.04, "light/shimmer-sparkle-sweep", 0.4), L(TC + 0.12, "ui/ui-popup-dry", 0.4)] + [(TC + 0.05 + k * 0.05, "moneda", 0.35 - 0.03 * k) for k in range(8)]
# 12 el cristal cruje
ev += [L(12.4, "transition/swoosh-quick", 0.3), L(12.42, "impact/metal-spring-hit", 0.14), (12.49, "crujido", 0.75), (12.61, "crujido", 0.7), L(12.62, "glass/glass-plate-slide", 0.18), (12.73, "crujido", 0.9), L(12.72, "impact/hit-weak", 0.3)]
# 13 ★ estalla: cuatro capas; después, casi nada… y cuatro golpes de cartón
ev += [L(TB - 0.01, "glass/glass-break-hammer", 0.9), L(TB, "impact/impact-epic-trailer", 0.75), L(TB, "impact/bass-hit-futuristic", 0.5), (TB, "thud", 0.7), L(TB + 0.06, "glass/glass-debris-sweep", 0.55), L(TB + 0.1, "transition/whoosh-swirl", 0.4), L(TB + 0.05, "light/stardust-swish", 0.3)]
ev += [L(T4 - 0.02, "impact/hit-blow", 0.5)] + [L(T4 - 0.02 + k * 0.045, "ui/ui-popup-dry", 0.5) for k in range(4)] + [L(T4 + 0.2 + k * 0.05, "ui/switch-tap", 0.32) for k in range(6)] + [(13.9 + k * 0.23, "moneda", 0.16) for k in range(5)]
ev += [L(15.12, "transition/swoosh-slow", 0.4)]
for k, p in enumerate(POP): ev += [L(p, "paper/paper-page-turn-big", 0.8), L(p + 0.09, "impact/bass-hit-short", 0.6 - 0.1 * k), L(p + 0.1, "impact/hit-weak", 0.55 - 0.08 * k), (p + 0.1, "thud", 0.45 - 0.08 * k), L(p + 0.02, "paper/paper-slide", 0.4)]
ev += [L(POP[3] + 0.55, "light/sparkle-poof-hit", 0.3), (16.07, "muelle", 0.18), (16.5, "muelle", 0.22)]
# 14 la máquina: pagas → cobras
ev += [(16.82 + k * 0.075, "moneda", 0.26) for k in range(8)] + [L(TV - 0.1, "counter/clock-mech-retract", 0.45), L(TV, "transition/air-whoosh-powerful", 0.6), L(TV + 0.08, "film/reel-rewind", 0.15), L(TV + 0.41, "mech/gear-lock-metallic", 0.75), L(TV + 0.42, "impact/bass-hit-short", 0.45), (TV + 0.44, "timbre", 0.16), L(TV + 0.58, "ui/ui-popup-dry", 0.25)] + [(TV + 0.5 + k * 0.06, "moneda", 0.14 + 0.03 * k) for k in range(9)]
# 15-17 ojo, se cae, nada garantizado
ev += [L(18.58, "ui/ui-message-pop", 0.6), L(18.62, "impact/hit-weak", 0.35), L(18.68, "transition/sweep-metal-quick", 0.25), L(18.95, "camera/zoom-air-fast", 0.35), L(19.35, "transition/wind-woosh-throw", 0.55), L(TTB, "impact/hit-blow", 0.5), (TTB + 0.03, "muelle", 0.35), L(19.75, "transition/air-woosh-deep", 0.45), L(20.52, "impact/impact-deep-whoosh", 0.5), L(20.85, "impact/hit-weak", 0.45)] + [(19.45 + k * 0.09, "moneda", 0.3) for k in range(10)] + [(20.86 + k * 0.05, "moneda", 0.3) for k in range(5)]
ev += [L(20.95 + k * 0.09, "mech/lock-quick", 0.16) for k in range(5)] + [L(TN - 0.01, "impact/hit-blow", 0.7), L(TN, "impact/hit-weak", 0.6), (TN, "thud", 0.45)]
# 18 cuentas a cero euros
ev += [L(22.08, "transition/swoosh-quick", 0.35), (22.12, "persiana", 0.35), L(22.3, "impact/hit-weak", 0.4), L(pal(6, "cuentas") - 0.04, "ui/ui-popup-dry", 0.35), L(T0E + 0.02, "ui/ui-message-pop", 0.5), (T0E, "timbre", 0.4), L(T0E + 0.03, "light/shimmer-sparkle-sweep", 0.4), L(22.6, "impact/hit-weak", 0.15)]
# 19-20 los timbres
ev += [L(23.6, "transition/swoosh-quick", 0.35), L(23.68, "ui/ui-popup-dry", 0.45), L(24.02, "transition/whoosh-fast", 0.45), L(24.22, "ui/ui-popup-dry", 0.45), L(24.57, "transition/swoosh-quick", 0.3), L(COM, "impact/hit-weak", 0.45)]
for t in (UNO, DOS): ev += [(t, "timbre", 0.85), L(t - 0.01, "ui/switch-click-quick", 0.6), L(t, "impact/hit-weak", 0.4), L(t - 0.36, "transition/swoosh-quick", 0.28)]
# 21-23 seguir, el coche y el bucle
ev += [L(26.9, "ui/ui-popup-dry", 0.3), (TS - 0.14, "persiana", 0.95), L(TS + 0.12, "impact/bass-hit-short", 0.55), L(TS + 0.14, "ui/chime-crystal", 0.35), (TS + 0.6, "muelle", 0.25), L(28.17, "transition/swoosh-quick", 0.35), L(28.3, "impact/hit-weak", 0.45), L(28.5, "paper/paper-wind-blow", 0.3), L(28.92, "paper/paper-move-quick", 0.4), L(29.45, "paper/paper-wind-blow", 0.55), L(29.5, "transition/wind-swoosh-short", 0.4), (29.6, "muelle", 0.25),
  L(29.82, "transition/swoosh-quick", 0.35), L(29.87, "ui/chime-crystal", 0.5), L(29.9, "ui/ui-message-pop", 0.4), (30.14, "persiana", 0.3), L(30.35, "paper/paper-move-quick", 0.4), L(30.62, "transition/sweep-fast-small", 0.4), L(30.76, "mech/gear-lock-metallic", 0.6)]
HUECOS = [(Q24 - 0.26, Q24 - 0.01), (pal(2, "más") - 0.3, pal(2, "más") - 0.01), (TSON - 0.4, TSON - 0.03)]   # silencio de música justo antes de «dos mil cuatrocientos», «más de cinco mil» y «¡son bancos!»
ev = [(real(e[0]), *e[1:]) for e in ev]; HUECOS = [(real(a), real(b)) for a, b in HUECOS]
# ganancia de música+efectos: 0,23 mientras suena una palabra, 1 en los huecos (las palabras a menos de 0,2 s van juntas)
_t = []
for sg in TIM["segments"]:
    for w in sg["words"]:
        fin = min(w["end"], w["start"] + 0.9)
        if _t and w["start"] - _t[-1][1] < 0.2: _t[-1][1] = fin
        else: _t.append([w["start"], fin])
AGACHA = "1-0.77*min(1," + "+".join(f"clip((t-{a - 0.05:.3f})/0.05,0,1)*clip(({b + 0.03:.3f}-t)/0.05,0,1)" for a, b in _t) + ")"
def _sube(i, f, k): # finales de frase que la voz dice flojos: +2,5 dB solo ahí
    w = [w for w in S[i]["words"] if limpia(w["w"]) == f][0]; return f"{k}*clip((t-{w['start'] - 0.04:.3f})/0.04,0,1)*clip(({w['start'] + 0.75:.3f}-t)/0.05,0,1)"
VOZ = "aresample=44100,acompressor=threshold=0.018:ratio=2.6:attack=6:release=110:makeup=2.3,volume='1+" + "+".join(_sube(i, f, 0.34) for i, f in ((1, "vuelven"), (4, "ellos"), (5, "nada"), (3, "bancos"))) + "':eval=frame"
if __name__ == "__main__":
    ent = sys.argv[1] if len(sys.argv) > 1 else ("video_render.mp4" if os.path.exists("video_render.mp4") else "video.mp4")  # sin el render, reutiliza la imagen de video.mp4 (solo rehace el sonido)
    sv = sys.argv[2] if len(sys.argv) > 2 else "video_sin_voz.mp4"; fin = sys.argv[3] if len(sys.argv) > 3 else "video.mp4"
    mezclar(ent, sv, TIM, ev, bpm=116, style="maquina", seed=1, music_gain=0.27, duck_gain=0.10, sfx_gain=0.145, huecos=HUECOS)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sv, "-i", "voice.wav", "-filter_complex",
                    # efectos y música se agachan 12,8 dB en cada palabra (rampas de 50 ms) y la voz lleva un compresor suave que levanta los finales de frase
                    "[1:a]" + VOZ + ",apad[v];[0:a]volume='" + AGACHA + "':eval=frame[c];[c][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-3:LRA=11,aresample=48000[a]",
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", fin], check=True)
    print("ok", len(ev), "efectos")
