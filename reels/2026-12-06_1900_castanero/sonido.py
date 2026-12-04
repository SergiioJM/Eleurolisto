"""Música baja (chill, 96 bpm) + efectos sincronizados + voz local v1 (voice.wav) para «¿Cuánto se lleva…?» #2:
el castañero (look R11 plano técnico). Todo atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(castanero=pal(0, "castañero"), docena=pal(0, "docena"), s1=st(1), hacienda=pal(1, "hacienda"), treinta=pal(1, "treinta"),
         castanas=pal(2, "castañas"), euro=pal(2, "euro"), fuego=pal(3, "fuego"), veinte=pal(3, "veinte"), puesto=pal(3, "puesto"), cuarenta=pal(3, "cuarenta"),
         s4=st(4), dos=pal(4, "dos"), mitad=pal(4, "mitad"), sueldo=pal(5, "sueldo"), sesenta=pal(5, "sesenta"), ciento=pal(5, "ciento"), pie=pal(5, "pie"),
         s6=st(6), arbol=pal(6, "árbol"), proximo=pal(6, "próximo"), arbol2=pal(6, "árbol", 1))
FIN = S[-1]["start"] + S[-1]["dur"]
ev = [(0.0, "lib:impact/hit-fast-exciting", 0.45), (0.05, "lib:text/pencil-write-short", 0.35), (0.1, "lib:fluid/sand-swish", 0.3),
      (T["castanero"] - 0.1, "lib:impact/hit-weak", 0.45), (T["docena"] - 0.05, "lib:ui/ui-select-modern", 0.35),
      (T["s1"] - 0.2, "lib:transition/air-woosh-quick", 0.35)]
for tn, tv in [("hacienda", "treinta"), ("castanas", "euro"), ("fuego", "veinte"), ("puesto", "cuarenta")]:
    ev += [(T[tn] - 0.12, "lib:text/marker-pen-line", 0.4), (T[tv] - 0.12, "lib:paper/paper-scissors-cut", 0.5), (T[tv] + 0.05, "lib:ui/ui-message-pop", 0.4)]
    for j in range(4):
        ev.append((T[tv] + 0.3 + j * 0.07, "lib:counter/clock-tick-single", 0.22))
ev += [(T["s4"] - 0.15, "lib:mech/machine-activate-short", 0.35), (T["s4"] - 0.05, "lib:text/typewriter-digital", 0.4),
       (T["dos"] - 0.1, "lib:impact/impact-zoom-quick", 0.55), (T["dos"] - 0.05, "lib:ui/chime-crystal", 0.35),
       (T["mitad"] - 0.15, "lib:impact/bass-hit-short", 0.5), (T["mitad"] - 0.12, "lib:paper/paper-staple", 0.45),
       (T["sueldo"] - 0.15, "lib:impact/bass-hit-short", 0.6), (T["sueldo"] - 0.12, "lib:paper/paper-staple", 0.45)]
for j in range(10):
    ev.append((T["sesenta"] + j * (T["ciento"] - T["sesenta"] + 0.45) / 10, "lib:counter/clock-tick-single", 0.2))
ev += [(T["ciento"] + 0.45, "lib:ui/ui-message-pop", 0.45), (T["pie"] - 0.3, "lib:paper/paper-wind-blow", 0.35), (T["pie"] - 0.1, "lib:light/sparkle-touch", 0.3)]
ev += [(T["s6"] - 0.45, "lib:transition/whoosh-swirl", 0.4), (T["arbol"] - 0.1, "lib:ui/ui-popup-dry", 0.45), (T["arbol"] - 0.05, "lib:ui/switch-click-quick", 0.5),
       (T["proximo"] - 0.25, "lib:paper/paper-slide", 0.4), (T["arbol2"] - 0.2, "lib:text/chalk-line", 0.35),
       (FIN - 1.15, "lib:ui/ui-message-pop", 0.5), (FIN - 0.45, "lib:ui/switch-click-quick", 0.7), (FIN - 0.3, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=96, style="chill", seed=61, sfx_gain=0.24)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
