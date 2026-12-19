"""Música baja (chill 92 bpm) + efectos sincronizados + voz local k_santa (voice.wav) para
«¿El Gordo… o la bolsa?» («¿X o la bolsa?» #6; look R3 ilustración en plano de corte). Atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(gordo0=pal(0, "gordo"), bolsa0=pal(0, "bolsa"), juegas=pal(1, "juegas"), euros1=pal(1, "euros"), vende=pal(1, "vende"),
         setenta=pal(1, "setenta"), veinte2=pal(2, "veinte"), catorce=pal(2, "catorce"), hacienda=pal(2, "hacienda"),
         treinta=pal(3, "treinta"), jugados=pal(3, "jugados"), cuatrocientos3=pal(3, "cuatrocientos"), vuelta=pal(3, "vuelta"),
         indice=pal(4, "índice"), casi=pal(4, "casi"), novecientos=pal(4, "novecientos"), golpe=pal(5, "golpe"), hay=pal(5, "hay"),
         ilusion=pal(6, "ilusión"), interes=pal(6, "interés"), comenta=pal(6, "comenta"), uno=pal(6, "uno"), dos6=pal(6, "dos"),
         sigueme=pal(6, "sígueme"))
FIN = S[-1]["start"] + S[-1]["dur"]
ev = [(0.0, "lib:transition/air-woosh-quick", 0.45), (0.05, "lib:counter/clock-knob-spin", 0.25),        # el bombo gira desde el fotograma 0
      (T["bolsa0"] - 0.05, "lib:impact/bass-hit-short", 0.55)]
ev += [(st(1) - 0.2, "lib:transition/swoosh-slow", 0.45), (T["juegas"] - 0.1, "lib:paper/paper-slide", 0.3),
       (T["euros1"], "lib:ui/ui-message-pop", 0.45), (T["vende"] - 0.2, "lib:transition/swoosh-quick", 0.35),
       (T["setenta"] - 0.1, "lib:counter/clock-knob-spin", 0.4), (T["setenta"] + 0.5, "lib:impact/hit-weak", 0.45)]
ev += [(st(2) - 0.15, "lib:transition/swoosh-quick", 0.4)]
ev += [(T["veinte2"] - 0.1 + i * 0.06, "lib:ui/ui-tone-quick", 0.12) for i in range(0, 20, 3)]                # 20 monedas
ev += [(T["catorce"] - 0.1, "lib:impact/impact-zoom-quick", 0.4), (T["catorce"] + 0.1, "lib:ui/ui-success-soft", 0.3),
       (T["hacienda"] - 0.1, "lib:impact/bass-hit-short", 0.45)]
ev += [(st(3) - 0.2, "lib:transition/swoosh-slow", 0.45)]
t0, d = T["treinta"] - 0.05, T["jugados"] - T["treinta"] + 0.3
ev += [(t0 + d * i / 12 + 0.3, "lib:paper/paper-slide", 0.12) for i in range(0, 12, 3)]                     # billetes a la tele
ev += [(T["jugados"] + 0.2, "lib:ui/ui-popup-dry", 0.35), (T["cuatrocientos3"] - 0.1, "lib:counter/clock-knob-spin", 0.35),
       (T["vuelta"] + 0.05, "lib:impact/bass-hit-short", 0.45)]
ev += [(st(4) - 0.2, "lib:transition/swoosh-slow", 0.45)]
ev += [(T["indice"] - 0.1 + i * 0.14, "lib:ui/ui-tone-quick", 0.14) for i in range(7)]                     # monedas por el tubo
ev += [(T["casi"] - 0.1, "lib:counter/clock-knob-spin", 0.4), (T["novecientos"] + 0.2, "lib:ui/ui-success-soft", 0.5),
       (T["novecientos"] + 0.25, "lib:light/sparkle-touch", 0.35)]
ev += [(st(5) - 0.2, "lib:transition/swoosh-quick", 0.45), (T["golpe"], "lib:ui/ui-popup-dry", 0.35),
       (T["hay"] - 0.1, "lib:paper/paper-slide", 0.3), (T["hay"] + 0.05, "lib:impact/bass-hit-short", 0.45)]
ev += [(st(6) - 0.2, "lib:transition/swoosh-slow", 0.45), (T["ilusion"] - 0.05, "lib:ui/ui-select-click", 0.35),
       (T["interes"] - 0.05, "lib:ui/ui-select-click", 0.35), (T["comenta"] - 0.05, "lib:ui/ui-message-pop", 0.45),
       (T["uno"], "lib:ui/ui-select-click", 0.4), (T["dos6"], "lib:ui/ui-select-click", 0.4), (T["sigueme"] - 0.1, "lib:ui/ui-select-modern", 0.4),
       (FIN - 1.2, "lib:ui/ui-message-pop", 0.5), (FIN - 0.5, "lib:ui/switch-click-quick", 0.7), (FIN - 0.35, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=92, style="chill", seed=221, sfx_gain=0.26)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
