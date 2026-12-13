"""Música baja (chill, 100 bpm) + efectos sincronizados + voz local k_santa (voice.wav) para «¿Cuánto se lleva…?» #4:
el artista de tu canción (look R11 plano técnico). Todo atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(millon=pal(0, "millón"), artista=pal(0, "artista"), cuatro=pal(0, "cuatrocientos"), cincuenta=pal(0, "cincuenta"),
         s1=st(1), tres=pal(1, "tres"), derechos=pal(1, "derechos"), cuarto=pal(2, "cuarto"), editorial=pal(2, "editorial"),
         disco=pal(3, "discográfica"), pasa=pal(3, "pasa"), artista2=pal(3, "artista"), veinte=pal(3, "veinte"), ciento=pal(3, "ciento"),
         cafe=pal(4, "café"), escucharla=pal(4, "escucharla"), tres2=pal(4, "tres"), veces=pal(4, "veces"),
         s5=st(5), poco=pal(5, "poco"), justo=pal(5, "justo"), uno=pal(5, "uno"), dos=pal(5, "dos"), proximo=pal(5, "próximo"), gasolinera=pal(5, "gasolinera"))
FIN = S[-1]["start"] + S[-1]["dur"]
PUSH1, PUSH2 = T["cafe"] - 0.35, T["s5"] - 0.3
ev = [(0.0, "lib:impact/hit-fast-exciting", 0.45), (0.05, "lib:paper/paper-slide", 0.3), (0.1, "lib:text/pencil-write-short", 0.3),
      (T["millon"] - 0.05, "lib:ui/ui-message-pop", 0.4), (T["artista"] - 0.1, "lib:ui/ui-popup-dry", 0.4),
      (T["cuatro"] - 0.1, "lib:impact/impact-zoom-quick", 0.5), (T["cincuenta"] - 0.05, "lib:ui/chime-crystal", 0.3),
      (T["s1"] - 0.2, "lib:transition/air-woosh-quick", 0.35), (T["tres"] - 0.1, "lib:text/typewriter-digital", 0.4), (T["tres"] - 0.05, "lib:ui/ui-message-pop", 0.45)]
for tv in ["cuarto", "editorial", "disco", "pasa"]:
    ev += [(T[tv] - 0.12, "lib:paper/paper-scissors-cut", 0.4)]
for tv in ["editorial", "pasa"]:
    for j in range(3):
        ev.append((T[tv] + 0.3 + j * 0.07, "lib:counter/clock-tick-single", 0.2))
ev += [(T["artista2"] - 0.1, "lib:text/marker-pen-line", 0.35), (T["veinte"] - 0.12, "lib:impact/bass-hit-short", 0.55),
       (T["ciento"] - 0.12, "lib:paper/paper-staple", 0.45),
       (PUSH1, "lib:transition/whoosh-swirl", 0.4), (PUSH1 + 0.2, "lib:mech/machine-activate-short", 0.35), (PUSH1 + 0.9, "lib:ui/chime-crystal", 0.3),
       (T["escucharla"] - 0.12, "lib:paper/paper-staple", 0.4)]
k = T["escucharla"]
while k < T["tres2"] + 0.2:
    ev.append((k, "lib:counter/clock-tick-single", 0.16)); k += 0.12
ev += [(T["tres2"] + 0.1, "lib:impact/impact-zoom-quick", 0.55), (T["veces"] - 0.05, "lib:light/shimmer-sparkle-sweep", 0.3),
       (PUSH2, "lib:transition/whoosh-swirl", 0.4), (T["poco"] - 0.1, "lib:ui/ui-popup-dry", 0.45), (T["justo"] - 0.1, "lib:ui/ui-popup-dry", 0.45),
       (T["uno"] - 0.1, "lib:ui/switch-click-quick", 0.5), (T["dos"] - 0.1, "lib:ui/switch-click-quick", 0.5),
       (T["proximo"] - 0.25, "lib:paper/paper-slide", 0.4), (T["gasolinera"] - 0.2, "lib:text/chalk-line", 0.35),
       (FIN - 1.15, "lib:ui/ui-message-pop", 0.5), (FIN - 0.45, "lib:ui/switch-click-quick", 0.7), (FIN - 0.3, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=100, style="chill", seed=415, sfx_gain=0.24)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
