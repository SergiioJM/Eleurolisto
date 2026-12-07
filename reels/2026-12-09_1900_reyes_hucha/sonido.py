"""Música baja (upbeat 88 bpm, distinto del chill del oro) + efectos sincronizados + voz local k_santa (voice.wav) para
«100 € cada Reyes… ¿cuánto a los 18?» («¿X o la bolsa?» #3; look R3 ilustración en plano de corte). Atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(cien=pal(0, "cien"), reyes=pal(0, "reyes"), dieciocho0=pal(0, "dieciocho"), hucha=pal(1, "hucha"), ochocientos=pal(1, "ochocientos"),
         compran=pal(1, "compran"), letras=pal(2, "letras"), tres2=pal(2, "tres"), cuatrocientos=pal(2, "cuatrocientos"), indice=pal(3, "índice"),
         siete=pal(3, "siete"), seiscientos=pal(3, "seiscientos"), doble=pal(3, "doble"), garantizado=pal(4, "garantizado"), cayo=pal(4, "cayó"),
         dieciocho4=pal(4, "dieciocho"), tu=pal(5, "tú"), comenta=pal(5, "comenta"), uno=pal(5, "uno"), dos=pal(5, "dos"), sigueme=pal(5, "sígueme"),
         dinero=pal(5, "dinero"))
FIN = S[-1]["start"] + S[-1]["dur"]
ev = [(0.0, "lib:transition/air-woosh-quick", 0.45), (0.1, "lib:ui/ui-message-pop", 0.45),
      (T["cien"] - 0.05, "lib:paper/paper-slide", 0.35), (T["dieciocho0"] - 0.05, "lib:impact/bass-hit-short", 0.6)]
ev += [(st(1) - 0.2, "lib:transition/swoosh-slow", 0.45)]
t0, d = T["hucha"] - 0.25, T["ochocientos"] - T["hucha"] + 0.45
ev += [(t0 + d * i / 18 + 0.15, "lib:mech/metal-drop-scifi-small", 0.16) for i in range(0, 18, 2)]       # los 18 Reyes caen en la hucha
ev += [(T["ochocientos"] - 0.1, "lib:ui/ui-success-soft", 0.4), (T["compran"] - 0.05, "lib:impact/hit-weak", 0.55)]
ev += [(st(2) - 0.2, "lib:transition/swoosh-quick", 0.45)]
ev += [(T["letras"] - 0.2 + i * 0.1, "lib:ui/ui-select-click", 0.12) for i in range(6)]                    # se llenan las celdas de Letras
ev += [(T["tres2"] - 0.1, "lib:counter/clock-knob-spin", 0.35), (T["cuatrocientos"] + 0.3, "lib:ui/ui-message-pop", 0.4)]
ev += [(st(3) - 0.2, "lib:transition/swoosh-slow", 0.45)]
ev += [(st(3) - 0.1 + i * 0.12, "lib:ui/ui-tone-quick", 0.16) for i in range(6)]                           # monedas por el tubo
ev += [(T["siete"] - 0.15, "lib:counter/clock-knob-spin", 0.45), (T["seiscientos"] + 0.3, "lib:ui/ui-success-soft", 0.55),
       (T["doble"] - 0.08, "lib:impact/impact-zoom-quick", 0.5), (T["doble"], "lib:light/sparkle-touch", 0.45)]
ev += [(st(4) - 0.2, "lib:transition/swoosh-quick", 0.45), (st(4), "lib:ui/ui-notify-tech", 0.4)]
ev += [(st(4) + 0.1 + i * 0.12, "lib:ui/ui-popup-dry", 0.18) for i in range(7) if i != 3]                 # barras año a año
ev += [(T["cayo"] - 0.1, "lib:impact/hit-weak", 0.6), (T["dieciocho4"] - 0.1, "lib:impact/bass-hit-short", 0.5)]
ev += [(st(5) - 0.2, "lib:transition/swoosh-slow", 0.45), (T["tu"] - 0.05, "lib:paper/paper-slide", 0.35),
       (T["comenta"] - 0.05, "lib:ui/ui-message-pop", 0.45), (T["uno"], "lib:ui/ui-select-click", 0.4), (T["dos"], "lib:ui/ui-select-click", 0.4),
       (T["sigueme"] - 0.1, "lib:ui/ui-select-modern", 0.4), (T["dinero"] + 0.05, "lib:paper/paper-slide", 0.35),
       (FIN - 1.2, "lib:ui/ui-message-pop", 0.5), (FIN - 0.5, "lib:ui/switch-click-quick", 0.7), (FIN - 0.35, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=88, style="upbeat", seed=53, sfx_gain=0.26)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
