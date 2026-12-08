"""Música baja (chill, 100 bpm) + efectos sincronizados + voz local v1 (voice.wav) para «¿Cuánto se lleva…?» #3:
el restaurante de tu cena de empresa (look R11 plano técnico). Todo atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(restaurante=pal(0, "restaurante"), cena=pal(0, "cena"), s1=st(1), cuarenta=pal(1, "cuarenta"),
         comes=pal(2, "comes"), once=pal(2, "once"), hacienda=pal(3, "hacienda"), camareros=pal(3, "camareros"), cocina=pal(3, "cocina"),
         local=pal(3, "local"), luz=pal(3, "luz"), s4=st(4), dueno=pal(4, "dueño"), suerte=pal(5, "suerte"), casi=pal(5, "casi"), tres=pal(5, "tres"),
         cabeza=pal(5, "cabeza"), s6=st(6), caro=pal(6, "caro"), uno=pal(6, "uno"), dos=pal(6, "dos"), proximo=pal(6, "próximo"), discoteca=pal(6, "discoteca"))
FIN = S[-1]["start"] + S[-1]["dur"]
ev = [(0.0, "lib:impact/hit-fast-exciting", 0.45), (0.05, "lib:fluid/liquid-bubble", 0.35), (0.1, "lib:text/pencil-write-short", 0.3),
      (T["restaurante"] - 0.05, "lib:impact/hit-weak", 0.45), (T["restaurante"] + 0.45, "lib:glass/glass-hit-cine", 0.35),
      (T["cena"] - 0.1, "lib:ui/ui-select-modern", 0.35), (T["s1"] - 0.2, "lib:transition/air-woosh-quick", 0.35),
      (T["cuarenta"] - 0.05, "lib:ui/ui-message-pop", 0.45)]
for tn, tv in [("comes", "once"), ("hacienda", "hacienda"), ("camareros", "cocina"), ("local", "luz")]:
    if tn != tv: ev.append((T[tn] - 0.12, "lib:text/marker-pen-line", 0.35))
    ev += [(T[tv] - 0.12, "lib:paper/paper-scissors-cut", 0.45), (T[tv] + 0.05, "lib:ui/ui-message-pop", 0.35)]
    for j in range(3):
        ev.append((T[tv] + 0.3 + j * 0.07, "lib:counter/clock-tick-single", 0.2))
ev += [(T["s4"] - 0.15, "lib:mech/machine-activate-short", 0.35), (T["dueno"] - 0.05, "lib:text/typewriter-digital", 0.4),
       (T["suerte"] - 0.15, "lib:impact/bass-hit-short", 0.5), (T["suerte"] - 0.12, "lib:paper/paper-staple", 0.45),
       (T["tres"] - 0.1, "lib:impact/impact-zoom-quick", 0.5), (T["tres"] - 0.05, "lib:ui/chime-crystal", 0.3),
       (T["cabeza"] - 0.15, "lib:impact/bass-hit-short", 0.55), (T["cabeza"] - 0.12, "lib:paper/paper-staple", 0.45)]
ev += [(T["s6"] - 0.45, "lib:transition/whoosh-swirl", 0.4), (T["caro"] - 0.1, "lib:ui/ui-popup-dry", 0.45),
       (T["uno"] - 0.1, "lib:ui/switch-click-quick", 0.5), (T["dos"] - 0.1, "lib:ui/switch-click-quick", 0.5),
       (T["proximo"] - 0.25, "lib:paper/paper-slide", 0.4), (T["discoteca"] - 0.2, "lib:text/chalk-line", 0.35),
       (T["proximo"] + 1.4, "lib:glass/glass-hit-cine", 0.3),
       (FIN - 1.15, "lib:ui/ui-message-pop", 0.5), (FIN - 0.45, "lib:ui/switch-click-quick", 0.7), (FIN - 0.3, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=100, style="chill", seed=73, sfx_gain=0.24)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
