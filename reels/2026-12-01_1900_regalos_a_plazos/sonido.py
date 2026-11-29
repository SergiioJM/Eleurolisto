"""Música baja (chill suave, 88 bpm) + efectos sincronizados + voz local k_santa (voice.wav)
para "Regalos a plazos: ¿1.000 € o 1.500 €?" (look R1 selector de estados con monigotes). Todo atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(mil0b=pal(0, "mil", 1), mira=pal(1, "mira"), tres1=pal(1, "tres"), s2=st(2), pagas2=pal(2, "pagas"), fin=pal(2, "fin"),
         s3=st(3), tres3=pal(3, "tres"), tambien=pal(3, "también"), tae=pal(3, "tae"), pagas3=pal(3, "pagas"),
         s4=st(4), cuota4=pal(4, "cuota"), treinta=pal(4, "treinta"), s5=st(5), veintitres=pal(5, "veintitrés"), primer=pal(5, "primer"),
         dieciocho=pal(5, "dieciocho"), s6=st(6), cuatro=pal(6, "cuatro"), mil6=pal(6, "mil"), veintiuno=pal(6, "veintiuno"),
         s7=st(7), cuota7=pal(7, "cuota"), parte=pal(7, "parte"), s8=st(8))
FIN = S[-1]["start"] + S[-1]["dur"]
ev = [(0.0, "lib:transition/whoosh-fast", 0.4), (0.45, "lib:impact/hit-weak", 0.45),                       # Listo salta
      (T["mil0b"] - 0.05, "lib:ui/ui-message-pop", 0.6),                                                    # +521 €
      (T["mira"] - 0.15, "lib:transition/sweep-fast-small", 0.45), (T["mira"] + 0.05, "lib:impact/hit-fast-exciting", 0.4)]
ev += [(T["tres1"] + 0.05 + i * 0.2, "lib:ui/ui-option-select", 0.5) for i in range(3)]                      # las 3 pestañas
ev += [(T["s2"] - 0.05, "lib:ui/ui-select-modern", 0.7)]
ev += [(T["pagas2"] - 0.1 + i * 0.1 + 0.45, "lib:ui/pop-electric", 0.2) for i in range(8)]                   # monedas a los regalos
ev += [(T["fin"] - 0.05, "lib:impact/bass-hit-short", 0.7), (T["fin"] + 0.1, "lib:ui/ui-success-soft", 0.4),
       (T["s3"] - 0.05, "lib:ui/ui-select-modern", 0.7)]
ev += [(T["tres3"] + i * 0.22, "lib:ui/ui-popup-dry", 0.4) for i in range(3)]                                 # MES 1-2-3
ev += [(T["tambien"] - 0.05, "lib:ui/ui-confirm-tone", 0.4), (T["tae"] - 0.1, "lib:ui/ui-confirm-bleep", 0.4), (T["pagas3"] - 0.1, "lib:ui/ui-confirm-bleep", 0.4),
       (T["s4"] - 0.05, "lib:ui/ui-select-modern", 0.7), (T["cuota4"] - 0.1, "lib:paper/paper-slide", 0.4), (T["treinta"] - 0.05, "lib:ui/ui-message-pop", 0.6),
       (T["s5"] - 0.1, "lib:transition/swoosh-quick", 0.4), (T["veintitres"] - 0.05, "lib:impact/hit-blow", 0.6),
       (T["primer"] - 0.1, "lib:transition/sweep-short", 0.35), (T["dieciocho"] - 0.1, "lib:impact/impact-zoom-quick", 0.6),
       (T["s6"] - 0.1, "lib:transition/swoosh-quick", 0.4)]
n_tic = 12                                                                                                    # meses que pasan
ev += [(T["s6"] + i * (T["cuatro"] + 0.35 - T["s6"]) / n_tic, "lib:counter/clock-tick-single", 0.3) for i in range(n_tic)]
ev += [(T["mil6"] - 0.1, "lib:counter/clock-knob-spin", 0.35), (T["veintiuno"] - 0.02, "lib:impact/bass-hit-short", 0.85),
       (T["veintiuno"] + 0.25, "lib:impact/gravel-fall-hit", 0.35),
       (T["s7"] - 0.1, "lib:transition/whoosh-swirl", 0.45), (T["cuota7"] - 0.1, "lib:impact/hit-fast-exciting", 0.55),
       (T["parte"] - 0.1, "lib:ui/ui-tone-quick", 0.35), (T["s8"] - 0.15, "lib:transition/sweep-fast-small", 0.45),
       (FIN - 1.1, "lib:ui/ui-message-pop", 0.5), (FIN - 0.45, "lib:ui/switch-click-quick", 0.7), (FIN - 0.3, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=88, style="chill", seed=21, sfx_gain=0.24)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
