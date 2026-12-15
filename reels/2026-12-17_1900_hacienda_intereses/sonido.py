"""Música baja (upbeat) + efectos de cómic sincronizados + voz local k_santa (voice.wav) para «Lo que se queda Hacienda» #5:
los intereses de tu cuenta (look R9 cómic). Todo atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(trescientos=pal(0, "trescientos"), hacienda0=pal(0, "hacienda"), cincuenta=pal(0, "cincuenta"),
         s1=st(1), diez1=pal(1, "diez"), tres1=pal(1, "tres"), retienen=pal(1, "retienen"), diecinueve=pal(1, "diecinueve"), llegan=pal(1, "llegan"), doscientos=pal(1, "doscientos"),
         s2=st(2), inflacion=pal(2, "inflación"), cuatro2=pal(2, "cuatro"), perder=pal(2, "perder"), cuatrocientos=pal(2, "cuatrocientos"),
         s3=st(3), faltan=pal(3, "faltan"), ciento3=pal(3, "ciento"), pierdes=pal(3, "pierdes"), aun=pal(3, "aun"), pagas=pal(3, "pagas"),
         s4=st(4), ganas0=pal(4, "ganas", 0), euros4=pal(4, "euros"), ganas1=pal(4, "ganas", 1), verdad=pal(4, "verdad"),
         s5=st(5), justo=pal(5, "justo"), injusto=pal(5, "injusto"), uno5=pal(5, "uno"), dos5=pal(5, "dos"), sigueme=pal(5, "sígueme"), proximo=pal(5, "próximo"), sueldo=pal(5, "sueldo"))
FIN = S[-1]["start"] + S[-1]["dur"]
INI = [st(k) - 0.12 for k in range(1, 6)]
ev = [(0.0, "lib:impact/hit-fast-exciting", 0.45), (0.05, "lib:transition/whoosh-fast", 0.3), (0.1, "lib:mech/mech-tech-movement", 0.35),
      (T["trescientos"] - 0.05, "lib:ui/ui-message-pop", 0.4), (T["hacienda0"], "lib:mech/gear-lock-metallic", 0.5), (T["hacienda0"] + 0.25, "lib:transition/swoosh-quick", 0.3),
      (T["cincuenta"] - 0.08, "lib:impact/bass-hit-short", 0.5)]
ev += [(t, "lib:paper/paper-page-turn", 0.55) for t in INI]                                   # pasar de viñeta
ev += [(T["diez1"] - 0.1, "lib:ui/ui-tone-quick", 0.3), (T["tres1"] - 0.05, "lib:ui/ui-tone-quick", 0.3), (T["retienen"] - 0.3, "lib:mech/mech-tech-movement", 0.4),
       (T["diecinueve"] - 0.1, "lib:impact/hit-blow", 0.55), (T["diecinueve"] - 0.02, "lib:mech/gear-lock-metallic", 0.45), (T["diecinueve"] + 0.4, "lib:transition/swoosh-slow", 0.3),
       (T["doscientos"] - 0.12, "lib:impact/impact-zoom-quick", 0.55), (T["doscientos"] + 0.05, "lib:light/shimmer-sparkle-sweep", 0.3)]
ev += [(T["s2"] - 0.02, "lib:ui/ui-popup-dry", 0.35), (T["cuatro2"] - 0.12, "lib:impact/hit-blow", 0.55), (T["perder"] - 0.1, "lib:transition/swoosh-slow", 0.35),
       (T["cuatrocientos"] - 0.12, "lib:impact/bass-hit-short", 0.6)]
ev += [(T["faltan"] - 0.15, "lib:paper/paper-slide", 0.4), (T["ciento3"] - 0.12, "lib:impact/impact-zoom-quick", 0.6), (T["pierdes"] - 0.05, "lib:impact/hit-weak", 0.6),
       (T["aun"] - 0.35, "lib:mech/mech-tech-movement", 0.4), (T["pagas"] - 0.1, "lib:mech/gear-lock-metallic", 0.5), (T["pagas"] + 0.2, "lib:transition/swoosh-quick", 0.35)]
ev += [(T["s4"] - 0.1, "lib:mech/mech-tech-movement", 0.35), (T["ganas0"] - 0.15, "lib:ui/ui-message-pop", 0.4), (T["euros4"] - 0.05, "lib:impact/hit-blow", 0.5),
       (T["ganas1"] - 0.15, "lib:ui/ui-message-pop", 0.4), (T["verdad"] - 0.05, "lib:impact/hit-weak", 0.55)]
ev += [(T["s5"] - 0.05, "lib:transition/whoosh-swirl", 0.4), (T["justo"] - 0.05, "lib:ui/ui-message-pop", 0.35), (T["injusto"] - 0.05, "lib:ui/ui-message-pop", 0.35),
       (T["uno5"] - 0.05, "lib:ui/switch-click-quick", 0.5), (T["dos5"] - 0.05, "lib:ui/switch-click-quick", 0.5), (T["sigueme"] - 0.15, "lib:paper/paper-slide", 0.4),
       (T["sueldo"] - 0.15, "lib:ui/ui-select-modern", 0.4), (FIN - 1.15, "lib:ui/ui-message-pop", 0.5), (FIN - 0.45, "lib:ui/switch-click-quick", 0.7), (FIN - 0.3, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=98, style="upbeat", seed=117, sfx_gain=0.24)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
