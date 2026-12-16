"""Música baja (upbeat, 96 bpm) + efectos sincronizados + voz local v1 (voice.wav) para «¿Cuánto se lleva…?» #5:
la gasolinera de tu lleno (look R11 plano técnico). Todo atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(gasolinera0=pal(0, "gasolinera"), lleno0=pal(0, "lleno"), s1=st(1), litros=pal(1, "litros"), setenta=pal(1, "setenta"), dos=pal(1, "dos"),
         casi=pal(2, "casi"), treinta=pal(2, "treinta"), carburante=pal(2, "carburante"), veintiseis=pal(3, "veintiséis"), hacienda=pal(3, "hacienda"),
         gasolinera=pal(4, "gasolinera"), quince=pal(4, "quince"), sueldos=pal(4, "sueldos"), luz=pal(4, "luz"), camiones=pal(4, "camiones"),
         s5=st(5), hacienda5=pal(5, "hacienda"), gasolinera5=pal(5, "gasolinera"), sin=pal(5, "sin"),
         s6=st(6), sabias=pal(6, "sabías"), uno=pal(6, "uno"), dos6=pal(6, "dos"), proximo=pal(6, "próximo"), bar=pal(6, "bar"), cubata=pal(6, "cubata"))
FIN = S[-1]["start"] + S[-1]["dur"]
PUSH1, PUSH2 = T["s5"] - 0.35, T["s6"] - 0.3
ev = [(0.0, "lib:impact/hit-fast-exciting", 0.45), (0.05, "lib:mech/machine-activate-short", 0.3),
      (T["gasolinera0"] - 0.05, "lib:ui/ui-message-pop", 0.4), (T["lleno0"] - 0.1, "lib:ui/ui-popup-dry", 0.4)]
k = 0.1
while k < T["dos"] + 0.1:  # el surtidor cuenta los litros
    ev.append((k, "lib:counter/clock-tick-single", 0.12)); k += 0.16
ev += [(T["s1"] - 0.2, "lib:transition/air-woosh-quick", 0.35), (T["setenta"] - 0.1, "lib:text/typewriter-digital", 0.35),
       (T["dos"] + 0.1, "lib:ui/chime-crystal", 0.3),
       (T["casi"] - 0.12, "lib:paper/paper-scissors-cut", 0.4), (T["treinta"] - 0.1, "lib:impact/impact-zoom-quick", 0.45),
       (T["veintiseis"] - 0.12, "lib:paper/paper-scissors-cut", 0.4), (T["veintiseis"] + 0.05, "lib:impact/bass-hit-short", 0.5),
       (T["gasolinera"] - 0.12, "lib:paper/paper-scissors-cut", 0.4), (T["quince"] - 0.1, "lib:ui/chime-crystal", 0.35),
       (T["sueldos"] - 0.1, "lib:ui/ui-popup-dry", 0.4), (T["luz"] - 0.1, "lib:ui/ui-popup-dry", 0.4), (T["camiones"] - 0.1, "lib:ui/ui-popup-dry", 0.4),
       (PUSH1, "lib:transition/whoosh-swirl", 0.4), (PUSH1 + 0.2, "lib:mech/machine-activate-short", 0.35), (PUSH1 + 0.9, "lib:ui/ui-message-pop", 0.35),
       (T["hacienda5"] - 0.1, "lib:impact/impact-zoom-quick", 0.5), (T["gasolinera5"] - 0.1, "lib:ui/ui-message-pop", 0.4),
       (T["sin"] - 0.12, "lib:paper/paper-staple", 0.5),
       (PUSH2, "lib:transition/whoosh-swirl", 0.4), (T["sabias"] - 0.2, "lib:ui/ui-popup-dry", 0.45),
       (T["uno"] - 0.12, "lib:ui/switch-click-quick", 0.5), (T["dos6"] - 0.12, "lib:ui/switch-click-quick", 0.5),
       (T["proximo"] - 0.25, "lib:paper/paper-slide", 0.4), (T["cubata"] - 0.2, "lib:text/chalk-line", 0.35),
       (FIN - 1.15, "lib:ui/ui-message-pop", 0.5), (FIN - 0.45, "lib:ui/switch-click-quick", 0.7), (FIN - 0.3, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=96, style="upbeat", seed=518, sfx_gain=0.24)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
