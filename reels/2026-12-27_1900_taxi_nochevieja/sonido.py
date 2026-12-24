"""Música baja («nochevieja»: swing con contrabajo, metales con sordina, escobillas y campanitas, 132 bpm) + efectos sincronizados + voz ElevenLabs Juanjo (voice.wav)
para «¿Cuánto se lleva…?» #6: el taxi de tu Nochevieja. Todo atado a timings.json y a los planos de escena.js. Uso: python3 sonido.py [render.mp4] [sin_voz.mp4] [final.mp4]"""
import json, os, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
def pal(i, f, n=0):
    return [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f][n]
f30 = lambda x: round(x * 30) / 30
TAXISTA, VEINTE, DOCE = pal(0, "taxista"), pal(0, "veinte"), pal(0, "doce")
TG, TT, TE = f30(5.6), f30(7.8), 8.333
BEAT = [(9.04, 9.56, 2), (9.62, 10.25, 2), (10.37, 10.96, 4), (11.03, 11.72, 1), (11.84, 12.5, 2)]
DOCE2 = pal(3, "doce"); T12, TN = f30(DOCE2 + 0.03), f30(pal(3, "uvas") + 0.02)
TV, TGI, TM5, MITAD = 14.66, 14.98, f30(pal(4, "ni") + 0.03), pal(4, "mitad")
TL, CASI, TC = f30(pal(5, "licencia")), pal(5, "casi"), 20.12
T1, T2, TSE, COND = pal(6, "uno") + 0.03, pal(6, "dos") + 0.05, f30(pal(7, "sígueme") + 0.12), pal(7, "conductor")
L = lambda t, n, g: (t, "lib:" + n, g)
ev = [ # 1 el frenazo
  (0.0, "motor", 0.35), L(0.0, "paper/paper-wind-blow", 0.45), (0.1, "frenazo", 0.55), L(0.58, "impact/hit-weak", 0.6), (0.6, "muelle", 0.5), L(0.68, "transition/whoosh-fast", 0.45), L(1.1, "transition/air-woosh-quick", 0.45), L(1.295, "impact/hit-blow", 0.7), L(1.3, "fluid/liquid-bubble", 0.4), L(1.31, "ui/ui-popup-dry", 0.45),
  # 2 el taxímetro
  L(1.47, "camera/zoom-air-fast", 0.3), L(1.6, "mech/gear-lock-metallic", 0.65), L(1.61, "impact/hit-weak", 0.4)]
ev += [L(1.64 + i * 0.05, "counter/clock-tick-single", 0.4) for i in range(7)] + [L(1.72 + i * 0.051, "text/typewriter-hit-soft", 0.35) for i in range(9)] + [L(1.94 + i * 0.075, "ui/switch-click-quick", 0.6) for i in range(4)] + [(2.18, "ding", 0.45), L(2.17, "impact/bass-hit-short", 0.35)]
ev += [ # 3-4 el taxista y el balancín
  (2.7, "motor", 0.22), L(TAXISTA - 0.04, "ui/ui-popup-dry", 0.5), L(TAXISTA - 0.02, "impact/hit-weak", 0.35), L(3.6, "transition/swoosh-quick", 0.45),
  L(VEINTE - 0.0, "impact/hit-weak", 0.5), L(VEINTE + 0.05, "impact/bass-hit-short", 0.6), (VEINTE + 0.06, "muelle", 0.6), L(VEINTE + 0.1, "impact/hit-weak", 0.35), L(DOCE - 0.24, "transition/swoosh-quick", 0.4), L(DOCE + 0.05, "impact/bass-hit-short", 0.65), (DOCE + 0.06, "muelle", 0.65), L(5.18, "transition/air-woosh-quick", 0.5),
  # 5-6 el gorro y el matasuegras
  L(5.33, "transition/wind-woosh-throw", 0.4), L(TG - 0.01, "impact/impact-cine-big", 0.6), (TG + 0.02, "muelle", 0.7), L(TG + 0.02, "paper/paper-wind-blow", 0.5), L(TG + 0.05, "light/sparkle-poof-hit", 0.3), L(6.03, "impact/hit-weak", 0.35), (6.5, "matasuegras", 0.55), L(7.02, "transition/swoosh-quick", 0.35),
  # 7 la anilla… y el silencio
  L(7.3, "mech/mech-tech-movement", 0.2), L(TT - 0.01, "mech/lock-quick", 0.8), L(TT, "impact/metal-spring-hit", 0.45), L(8.06, "impact/hit-weak", 0.4), (8.08, "moneda", 0.3), (8.245, "moneda", 0.2),
  # 8 el despiece: cuatro capas en la explosión
  L(TE - 0.01, "impact/impact-epic-trailer", 0.8), L(TE, "impact/metal-spring-hit", 0.65), L(TE + 0.02, "impact/gravel-fall-hit", 0.45), L(TE + 0.05, "transition/whoosh-swirl", 0.5), (TE, "thud", 0.7), L(8.5, "transition/sweep-short", 0.35), L(9.0, "ui/ui-popup-dry", 0.4)]
ev += [(TE + 0.2 + i * 0.09, "moneda", 0.16 - 0.015 * i) for i in range(6)]
for i, (a, b, n) in enumerate(BEAT):  # cada pieza: viento, golpe metálico, sus monedas y el contador que baja
    ev += [L(a, "transition/whoosh-fast", 0.45), L(a + 0.15, "mech/gear-lock-metallic", 0.55), L(a + 0.16, "impact/hit-weak", 0.45), L(b - 0.17, "transition/air-woosh-quick", 0.42)]
    ev += [(a + 0.1 + j * 0.055, "moneda", 0.34) for j in range(n)] + [L(a + 0.1 + j * 0.05, "counter/clock-tick-single", 0.28) for j in range(5)]
ev += [L(BEAT[4][0], "impact/metal-spring-hit", 0.55), (BEAT[4][0] + 0.02, "muelle", 0.5), L(12.36, "transition/air-whoosh-powerful", 0.4)]
# 9-10 las doce uvas: una campanadita por moneda y la grande con «doce»
ev += [(12.56 + i * 0.043, "moneda", 0.42) for i in range(11)] + [(12.56 + i * 0.043, "tick", 0.3) for i in range(11)]
ev += [(T12, "campana", 0.75), (T12, "moneda", 0.5), L(T12 - 0.01, "impact/bass-hit-short", 0.6), L(T12 + 0.03, "ui/chime-crystal", 0.35), (13.63, "campana", 0.4), (13.64, "moneda", 0.35), L(13.86, "transition/swoosh-quick", 0.2), L(TN, "ui/ui-message-pop", 0.6), L(TN + 0.12, "paper/paper-crumple-quick", 0.3), L(TN + 0.26, "paper/paper-crumple-quick", 0.25)]
# 11-12 el vendaval y el mazazo
ev += [L(TV - 0.1, "transition/wind-pass-vibrate", 0.6), L(TV - 0.05, "paper/paper-wind-blow", 0.6), (TV + 0.05, "muelle", 0.35), L(TGI, "mech/gear-lock-metallic", 0.5), L(TGI + 0.05, "transition/swoosh-quick", 0.35), L(TM5 - 0.08, "transition/swoosh-quick", 0.35), L(TM5, "impact/hit-blow", 0.8), L(TM5 + 0.01, "impact/bass-hit-short", 0.4), L(MITAD - 0.02, "impact/hit-weak", 0.45)]
ev += [(TM5 + 0.05 + 0.075 * i, "moneda", 0.34 - 0.03 * i) for i in range(8)]
# 13-16 la licencia y las 16.000 carreras
ev += [L(16.4, "transition/swoosh-slow", 0.3)] + [L(16.55 + i * 0.24, "light/sparkle-touch", 0.25) for i in range(3)] + [L(17.62, "transition/air-whoosh-powerful", 0.5), L(18.05, "impact/gravel-fall-hit", 0.22),
  L(TL - 0.3, "transition/air-woosh-deep", 0.5), L(TL - 0.01, "impact/stomp-apocalyptic", 0.85), L(TL, "impact/impact-cine-big", 0.8), L(TL + 0.01, "impact/metal-spring-hit", 0.7), L(TL + 0.03, "impact/gravel-fall-hit", 0.5), (TL + 0.03, "muelle", 0.7), L(TL + 0.5, "impact/hit-weak", 0.35),
  L(CASI - 0.03, "impact/bass-hit-short", 0.4), L(CASI - 0.02, "mech/lock-quick", 0.3), L(TC - 0.04, "transition/swoosh-slow", 0.55), L(20.5, "impact/impact-deep-whoosh", 0.45), L(20.68, "impact/hit-weak", 0.5), L(20.8, "light/shimmer-sparkle-sweep", 0.3)]
ev += [L(TC - 0.02 + 0.045 * i, "ui/ui-popup-dry", 0.24 - 0.008 * i) for i in range(18)]
# 17-19 ¿taxi o app?
ev += [L(21.36, "transition/whoosh-fast", 0.4), L(21.62, "ui/ui-popup-dry", 0.35), (22.3, "claxon", 0.2), L(22.4, "camera/zoom-swipe-fast", 0.4), L(22.93, "ui/ui-notify-tech", 0.4), L(23.0, "transition/swoosh-quick", 0.25)]
for t in (T1, T2): ev += [L(t - 0.02, "ui/switch-click-quick", 0.8), L(t, "impact/hit-weak", 0.5), (t + 0.01, "muelle", 0.55)]
# 20-22 cierre
ev += [L(24.38, "transition/swoosh-quick", 0.35), L(TSE - 0.01, "impact/hit-weak", 0.5), (TSE, "claxon", 0.6), L(TSE + 0.03, "paper/paper-wind-blow", 0.35), L(TSE + 0.45, "ui/chime-crystal", 0.35), (25.72, "motor", 0.3), L(COND - 0.14, "mech/gear-lock-metallic", 0.45), L(COND - 0.12, "impact/hit-weak", 0.4), (26.42, "muelle", 0.2), L(26.64, "ui/ui-message-pop", 0.3),
  L(27.3, "transition/whoosh-fast", 0.35), L(27.36, "ui/ui-message-pop", 0.5), L(27.42, "ui/chime-crystal", 0.5), L(27.62, "transition/swoosh-quick", 0.35), L(28.0, "transition/air-woosh-quick", 0.5), L(28.18, "light/sparkle-poof-hit", 0.4), L(28.2, "paper/paper-wind-blow", 0.45), (28.1, "motor", 0.35)]
HUECOS = [(TT + 0.03, TE - 0.01), (DOCE2 - 0.31, DOCE2 - 0.01)]   # silencio de música tras el tirón de la anilla y antes de «doce»
# ganancia de música+efectos: 0,28 mientras suena una palabra, 1 en los huecos (las palabras a menos de 0,2 s van juntas: «la app» se dice de un tirón)
_t = []
for sg in TIM["segments"]:
    for w in sg["words"]:
        if _t and w["start"] - _t[-1][1] < 0.2: _t[-1][1] = w["end"]
        else: _t.append([w["start"], w["end"]])
AGACHA = "1-0.72*min(1," + "+".join(f"clip((t-{a - 0.05:.3f})/0.05,0,1)*clip(({b + 0.03:.3f}-t)/0.05,0,1)" for a, b in _t) + ")"
if __name__ == "__main__":
    ent = sys.argv[1] if len(sys.argv) > 1 else ("video_render.mp4" if os.path.exists("video_render.mp4") else "video.mp4")  # sin el render, reutiliza la imagen de video.mp4 (solo rehace el sonido)
    sv = sys.argv[2] if len(sys.argv) > 2 else "video_sin_voz.mp4"; fin = sys.argv[3] if len(sys.argv) > 3 else "video.mp4"
    mezclar(ent, sv, TIM, ev, bpm=132, style="nochevieja", seed=1, music_gain=0.28, duck_gain=0.10, sfx_gain=0.145, huecos=HUECOS)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sv, "-i", "voice.wav", "-filter_complex",
                    # «la app» se dice floja en la toma: +5,5 dB solo ahí, y la cama baja otros 6 dB
                    # efectos y música se agachan 11 dB en cada palabra (rampas de 50 ms) y la voz lleva un compresor suave que levanta los finales de frase
                    "[1:a]aresample=44100,volume='1+0.9*clip((t-26.72)/0.12,0,1)':eval=frame,acompressor=threshold=0.018:ratio=2.6:attack=6:release=110:makeup=2.3,apad[v];[0:a]volume='" + AGACHA + "':eval=frame,volume='1-0.5*clip((t-26.75)/0.06,0,1)*clip((27.22-t)/0.06,0,1)':eval=frame[c];"
                    "[c][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-3:LRA=11,aresample=48000[a]",
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", fin], check=True)
    print("ok", len(ev), "efectos")
