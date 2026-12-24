"""Música baja («juguete»: pizzicato y marimba, 108 bpm) + efectos sincronizados + voz ElevenLabs Mateo (voice.wav) para
«Lo que se queda Hacienda» #8: el dinero que le das a tu hijo (3D de maqueta). Todo atado a timings.json y a los planos de escena.js."""
import json, os, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
def pal(i, f, n=0):
    return [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f][n]
f30 = lambda x: round(x * 30) / 30
T1, HAC, OCHO, QUIN = 0.30, pal(0, "hacienda"), pal(0, "ocho"), pal(0, "quinientos")
T500, IMP, TI, OCHO2 = QUIN - 0.12, pal(2, "impuesto"), f30(pal(2, "perdonado")) + 1 / 30, pal(2, "ocho")
QUIN2, TN, T7 = pal(3, "quinientos"), f30(pal(3, "notario") + 0.06), f30(pal(3, "setecientos") + 0.02)
TP, TR, MES = f30(pal(4, "tú") - 0.06), f30(pal(4, "hijo") - 0.12), pal(4, "mes")
TS, REYES, TEO, PRAC, PERS, PEQ = f30(pal(5, "sobre") + 0.1), pal(5, "reyes"), pal(5, "teoría"), pal(5, "práctica"), pal(5, "persigue"), pal(5, "pequeños")
JUS, INJ, TJ1, TJ2, TSE = pal(6, "justo"), pal(6, "injusto"), pal(6, "uno") + 0.02, pal(6, "dos") + 0.03, f30(pal(6, "sígueme") + 0.16)
HER, TK = pal(6, "herencia"), f30(pal(6, "piso") + 0.03)
L = lambda t, n, g: (t, "lib:" + n, g)
ev = [ # 1 el tirón
  L(0.0, "mech/mech-tech-movement", 0.45), L(T1 - 0.02, "impact/hit-fast-exciting", 0.65), L(T1, "transition/whoosh-fast", 0.5), L(T1 + 0.05, "paper/paper-wind-blow", 0.55), L(T1 + 0.34, "impact/hit-weak", 0.5), L(1.43, "transition/air-woosh-quick", 0.5),
  # 2 retrato de la garra
  L(1.6, "transition/swoosh-quick", 0.25), L(HAC - 0.08, "mech/gear-lock-metallic", 0.55), L(HAC, "impact/bass-hit-short", 0.5)]
ev += [(2.97 + i * 0.105, "ding", 0.28) for i in range(4)] + [L(2.96 + i * 0.105, "counter/clock-tick-single", 0.45) for i in range(4)]
ev += [L(OCHO + 0.37, "impact/hit-weak", 0.55), L(T500 - 0.03, "transition/air-zoom-vacuum", 0.55), L(T500 + 0.05, "counter/clock-mech-retract", 0.4), L(QUIN + 0.58, "impact/bass-hit-short", 0.65), L(QUIN + 0.6, "impact/metal-spring-hit", 0.3),
  # 4 mapa
  L(4.83, "transition/swoosh-quick", 0.3)]
ev += [L(4.9 + i * 0.075, "ui/ui-popup-dry", 0.24) for i in range(6)] + [L(5.2, "ui/ui-message-pop", 0.35), L(5.56, "ui/ui-message-pop", 0.35), L(5.38, "impact/hit-weak", 0.4), L(5.54, "impact/hit-weak", 0.35), L(5.64, "transition/whoosh-fast", 0.5)]
# 5-7 Madrid (plano estrella: 5 capas)
ev += [L(6.1 + i * 0.075, "ui/ui-popup-dry", 0.22) for i in range(5)] + [L(IMP - 0.22, "mech/mech-robotic-futuristic", 0.35), L(IMP + 0.1, "impact/hit-weak", 0.45), L(6.55, "transition/swoosh-slow", 0.35),
  L(TI - 0.62, "transition/air-whoosh-powerful", 0.6), L(7.45, "mech/mech-robotic-futuristic", 0.25), L(TI - 0.01, "impact/impact-cine-big", 0.85), L(TI, "impact/metal-spring-hit", 0.75), L(TI + 0.02, "impact/gravel-fall-hit", 0.45), L(TI + 0.12, "transition/whoosh-swirl", 0.5), L(TI + 0.3, "ui/ui-popup-dry", 0.4), (TI + 0.22, "ding", 0.3), (TI + 0.31, "ding", 0.24), (TI + 0.44, "ding", 0.2),
  L(8.42, "camera/zoom-air-fast", 0.45), L(8.46, "counter/clock-tick-single", 0.7), L(8.53, "counter/clock-tick-single", 0.7), L(OCHO2 + 0.01, "impact/bass-hit-short", 0.7), L(OCHO2 + 0.03, "ui/chime-crystal", 0.5), (8.88, "ding", 0.22)]
# 8-10 Barcelona
ev += [L(9.3, "transition/whoosh-fast", 0.5), L(9.5, "fluid/water-splash", 0.22), L(9.86, "mech/gear-lock-metallic", 0.55), L(9.93, "paper/paper-slide", 0.45), L(10.1, "transition/swoosh-slow", 0.35)] + [L(QUIN2 + 0.14 + i * 0.05, "impact/hit-weak", 0.5) for i in range(4)] + [L(QUIN2 + 0.15, "impact/bass-hit-short", 0.45), L(10.5, "ui/ui-message-pop", 0.4)]
ev += [L(10.93 + i * 0.105, "ui/switch-tap", 0.3) for i in range(3)] + [L(TN - 0.02, "impact/hit-blow", 0.85), L(TN, "mech/lock-quick", 0.5), L(TN + 0.02, "impact/bass-hit-short", 0.5), L(TN + 0.06, "paper/paper-move-quick", 0.4), L(TN + 0.27, "impact/hit-weak", 0.45)]
ev += [L(11.74, "transition/air-woosh-quick", 0.4), L(T7 - 0.01, "impact/impact-movie-epic", 0.6), L(T7, "impact/hit-blow", 0.6), L(T7 + 0.02, "impact/metal-spring-hit", 0.4), L(T7 + 0.48, "fluid/water-splash", 0.6)]
# 11-13
ev += [L(12.84, "camera/zoom-swipe-fast", 0.45), L(13.0, "impact/impact-zoom-quick", 0.55), L(13.46, "mech/mech-tech-movement", 0.35), L(TP - 0.02, "impact/metal-spring-hit", 0.55), L(TP + 0.06, "transition/swoosh-slow", 0.5), L(TR - 0.05, "paper/paper-slide", 0.5), L(TR + 0.2, "paper/paper-staple", 0.65), L(TR + 0.21, "impact/hit-weak", 0.45)]
ev += [L(15.5 + i * 0.085, "paper/paper-page-turn", 0.42) for i in range(7)] + [L(MES - 0.02, "impact/bass-hit-short", 0.6), L(MES + 0.02, "ui/ui-confirm-tone", 0.35)]
# 14-17 el sobre
ev += [L(16.98, "transition/wind-woosh-throw", 0.35), L(TS, "paper/paper-move-quick", 0.55), L(REYES - 0.02, "light/shimmer-sparkle-sweep", 0.4), L(TEO + 0.1, "impact/hit-weak", 0.5)]
ev += [L(18.24 + i * 0.209, "text/typewriter-hit-soft", 0.4) for i in range(7)] + [L(18.5, "paper/paper-slide", 0.35), L(19.58, "transition/swoosh-quick", 0.3), L(19.95, "crowd/heartbeat-single", 0.7), L(20.55, "crowd/heartbeat-single", 0.7), L(20.05, "mech/mech-robotic-futuristic", 0.18)]
ev += [L(PERS - 0.16, "transition/swoosh-quick", 0.45), L(PERS + 0.12, "ui/ui-confirm-bleep", 0.35), L(21.15, "mech/gear-lock-metallic", 0.35), L(21.62, "transition/air-woosh-deep", 0.35), L(PEQ - 0.1, "ui/ui-success-soft", 0.45)]
# 18-21 cierre
ev += [L(JUS - 0.08, "ui/ui-message-pop", 0.5), L(22.98, "camera/zoom-swipe-fast", 0.35), L(INJ - 0.06, "ui/ui-message-pop", 0.5), L(23.62, "impact/hit-weak", 0.45), L(23.9, "transition/swoosh-quick", 0.35)]
for t in (TJ1, TJ2): ev += [L(t - 0.02, "ui/switch-click-quick", 0.85), L(t, "impact/hit-weak", 0.5)]
ev += [L(25.06, "transition/swoosh-quick", 0.35), L(TSE - 0.02, "ui/switch-click-quick", 0.9), L(TSE + 0.02, "ui/chime-crystal", 0.5), L(25.8, "transition/whoosh-swirl", 0.3),
  L(26.38, "transition/air-woosh-quick", 0.4), L(26.52, "ui/ui-message-pop", 0.4), L(HER, "light/sparkle-touch", 0.4), L(26.62, "mech/mech-robotic-futuristic", 0.3), L(TK - 0.01, "impact/metal-spring-hit", 0.65), L(TK, "impact/bass-hit-short", 0.55), L(TK + 0.12, "transition/swoosh-slow", 0.35),
  L(27.86, "ui/ui-message-pop", 0.45), L(28.12, "ui/chime-crystal", 0.45), L(28.45, "mech/mech-tech-movement", 0.4), L(28.83, "mech/gear-lock-metallic", 0.6), L(28.8, "transition/swoosh-quick", 0.35), L(28.95, "impact/hit-weak", 0.4)]
HUECOS = [(OCHO2 - 0.31, OCHO2 - 0.01), (T7 - 0.27, T7 - 0.01)]   # silencio de música antes de «8 €» y de «700 €»
# ganancia de música+efectos: 0,28 mientras suena una palabra, 1 en los huecos (las palabras a menos de 0,12 s van juntas)
_t = []
for sg in TIM["segments"]:
    for w in sg["words"]:
        if _t and w["start"] - _t[-1][1] < 0.12: _t[-1][1] = w["end"]
        else: _t.append([w["start"], w["end"]])
AGACHA = "1-0.72*min(1," + "+".join(f"clip((t-{a - 0.05:.3f})/0.05,0,1)*clip(({b + 0.03:.3f}-t)/0.05,0,1)" for a, b in _t) + ")"
if __name__ == "__main__":
    ent = sys.argv[1] if len(sys.argv) > 1 else ("video_render.mp4" if os.path.exists("video_render.mp4") else "video.mp4");  # sin el render, reutiliza la imagen de video.mp4 (solo rehace el sonido)
    sv = sys.argv[2] if len(sys.argv) > 2 else "video_sin_voz.mp4"; fin = sys.argv[3] if len(sys.argv) > 3 else "video.mp4"
    mezclar(ent, sv, TIM, ev, bpm=108, style="juguete", seed=826, music_gain=0.32, duck_gain=0.10, sfx_gain=0.165, huecos=HUECOS)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sv, "-i", "voice.wav", "-filter_complex",
                    # Mateo baja la voz al final de cada frase y los golpes tapaban «hijo», «euros», «mes» y «dos»: los efectos se agachan 11 dB en cada palabra
                    # (rampas de 50 ms) y la voz lleva un compresor suave que levanta los finales
                    "[1:a]aresample=44100,acompressor=threshold=0.018:ratio=2.6:attack=6:release=110:makeup=2.3,apad[v];[0:a]volume='" + AGACHA + "':eval=frame[c];"
                    "[c][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-2:LRA=11,aresample=48000[a]",
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", fin], check=True)
    print("ok", len(ev), "efectos")
