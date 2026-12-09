"""Música baja (chill, 96 bpm) + efectos sincronizados + voz local k_santa (voice.wav) para «¿Cuánto se lleva…?» #3:
el cine y tu entrada (look R11 plano técnico). Todo atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(cine=pal(0, "cine"), siete=pal(0, "siete"), cine2=pal(0, "cine", 1), s1=st(1), iva=pal(1, "iva"), autor=pal(1, "autor"),
         distribuidora=pal(1, "distribuidora"), mitad=pal(1, "mitad"), s2=st(2), sala=pal(2, "sala"), tres=pal(2, "tres"), siete2=pal(2, "siete"),
         local=pal(3, "local"), sueldos=pal(3, "sueldos"), luz=pal(3, "luz"), s4=st(4), palomitas=pal(4, "palomitas"), diez=pal(4, "diez"),
         tienda=pal(4, "tienda"), s5=st(5), caro=pal(5, "caro"), uno=pal(5, "uno"), dos=pal(5, "dos"), proximo=pal(5, "próximo"), discoteca=pal(5, "discoteca"))
FIN = S[-1]["start"] + S[-1]["dur"]
ev = [(0.0, "lib:impact/hit-fast-exciting", 0.45), (0.05, "lib:paper/paper-slide", 0.3), (0.1, "lib:text/pencil-write-short", 0.3),
      (T["siete"] - 0.05, "lib:ui/ui-message-pop", 0.45), (T["cine2"] - 0.1, "lib:impact/hit-weak", 0.45)]
for tv in ["iva", "autor", "mitad"]:
    ev += [(T[tv] - 0.12, "lib:paper/paper-scissors-cut", 0.45), (T[tv] + 0.05, "lib:ui/ui-message-pop", 0.35)]
    for j in range(3):
        ev.append((T[tv] + 0.3 + j * 0.07, "lib:counter/clock-tick-single", 0.2))
ev += [(T["distribuidora"] - 0.1, "lib:text/marker-pen-line", 0.35), (T["s2"] - 0.2, "lib:mech/machine-activate-short", 0.35),
       (T["sala"] - 0.05, "lib:text/typewriter-digital", 0.4), (T["tres"] - 0.1, "lib:impact/impact-zoom-quick", 0.5),
       (T["tres"] - 0.05, "lib:ui/chime-crystal", 0.3), (T["siete2"] - 0.15, "lib:impact/bass-hit-short", 0.55), (T["siete2"] - 0.12, "lib:paper/paper-staple", 0.45)]
for k in ["local", "sueldos", "luz"]:
    ev += [(T[k] - 0.12, "lib:impact/bass-hit-short", 0.4), (T[k] - 0.1, "lib:paper/paper-staple", 0.4)]
ev += [(T["s4"] - 0.5, "lib:transition/whoosh-swirl", 0.4), (T["palomitas"] - 0.1, "lib:ui/ui-popup-dry", 0.45),
       (T["diez"] - 0.12, "lib:impact/impact-zoom-quick", 0.55), (T["diez"] - 0.05, "lib:light/shimmer-sparkle-sweep", 0.3),
       (T["tienda"] - 0.2, "lib:ui/ui-message-pop", 0.35)]
ev += [(T["s5"] - 0.5, "lib:transition/whoosh-swirl", 0.4), (T["caro"] - 0.1, "lib:ui/ui-popup-dry", 0.45),
       (T["uno"] - 0.1, "lib:ui/switch-click-quick", 0.5), (T["dos"] - 0.1, "lib:ui/switch-click-quick", 0.5),
       (T["proximo"] - 0.25, "lib:paper/paper-slide", 0.4), (T["discoteca"] - 0.2, "lib:text/chalk-line", 0.35),
       (FIN - 1.15, "lib:ui/ui-message-pop", 0.5), (FIN - 0.45, "lib:ui/switch-click-quick", 0.7), (FIN - 0.3, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=96, style="chill", seed=111, sfx_gain=0.24)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
