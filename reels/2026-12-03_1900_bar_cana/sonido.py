"""Música baja (chill, 100 bpm) + efectos sincronizados + voz local k_santa (voice.wav) para «¿Cuánto se lleva…?» #1:
el bar de tu caña (look R11 plano técnico). Todo atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(bar=pal(0, "bar"), cana=pal(0, "caña"), s1=st(1), hacienda=pal(1, "hacienda"), veinti=pal(1, "veintitrés"),
         s2=st(2), cerveza=pal(2, "cerveza"), cuarenta=pal(2, "cuarenta"), s3=st(3), camarero=pal(3, "camarero"), setenta=pal(3, "setenta"),
         local=pal(3, "local"), cincuenta=pal(3, "cincuenta"), s4=st(4), quedan=pal(4, "quedan"), sesenta=pal(4, "sesenta"), impuestos=pal(4, "impuestos"),
         s5=st(5), mucho=pal(5, "mucho"), poco=pal(5, "poco"), comenta=pal(5, "comenta"), uno=pal(5, "uno"), dos=pal(5, "dos"),
         s6=st(6), sigueme=pal(6, "sígueme"), proximo=pal(6, "próximo"), arbol=pal(6, "árbol"))
FIN = S[-1]["start"] + S[-1]["dur"]
ev = [(0.0, "lib:impact/hit-fast-exciting", 0.45), (0.05, "lib:text/pencil-write-short", 0.35), (0.1, "lib:fluid/liquid-bubble", 0.3),
      (T["bar"] - 0.1, "lib:ui/ui-message-pop", 0.35), (T["cana"] - 0.1, "lib:impact/hit-weak", 0.45), (T["cana"] + 0.3, "lib:ui/ui-select-modern", 0.35),
      (T["s1"] - 0.2, "lib:transition/air-woosh-quick", 0.35)]
for k, tn, tv in [("iva", "hacienda", "veinti"), ("cer", "cerveza", "cuarenta"), ("cam", "camarero", "setenta"), ("loc", "local", "cincuenta")]:
    ev += [(T[tn] - 0.12, "lib:text/marker-pen-line", 0.4), (T[tv] - 0.12, "lib:paper/paper-scissors-cut", 0.5), (T[tv] + 0.05, "lib:ui/ui-message-pop", 0.4)]
    for j in range(4):
        ev.append((T[tv] + 0.3 + j * 0.07, "lib:counter/clock-tick-single", 0.22))
ev += [(T["camarero"], "lib:light/sparkle-touch", 0.3)]                                   # pajarita
ev += [(T["s4"] - 0.15, "lib:mech/machine-activate-short", 0.35), (T["s4"] - 0.05, "lib:text/typewriter-digital", 0.4),
       (T["sesenta"] - 0.1, "lib:impact/impact-zoom-quick", 0.55), (T["sesenta"] - 0.05, "lib:ui/chime-crystal", 0.35),
       (T["impuestos"] - 0.15, "lib:impact/bass-hit-short", 0.6), (T["impuestos"] - 0.12, "lib:paper/paper-staple", 0.45)]
ev += [(T["s5"] - 0.45, "lib:transition/whoosh-swirl", 0.4), (T["mucho"] - 0.1, "lib:ui/ui-popup-dry", 0.4), (T["poco"] - 0.1, "lib:ui/ui-popup-dry", 0.4),
       (T["comenta"] - 0.15, "lib:ui/ui-option-select", 0.35), (T["uno"] - 0.05, "lib:ui/switch-click-quick", 0.5), (T["dos"] - 0.05, "lib:ui/switch-click-quick", 0.5),
       (T["sigueme"] - 0.15, "lib:paper/paper-slide", 0.4), (T["arbol"] - 0.2, "lib:text/chalk-line", 0.35),
       (FIN - 1.15, "lib:ui/ui-message-pop", 0.5), (FIN - 0.45, "lib:ui/switch-click-quick", 0.7), (FIN - 0.3, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=100, style="chill", seed=53, sfx_gain=0.24)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
