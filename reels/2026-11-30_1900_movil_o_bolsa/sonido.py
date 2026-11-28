"""Música baja (chill 84 bpm) + efectos sincronizados + voz de ElevenLabs (Carmen, ya recortada en voice.wav) para
«¿El móvil del Cyber Monday o la bolsa?» (look R12 vaporwave). Todo atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(movil0=pal(0, "móvil"), mil0=pal(0, "mil", 1), pagaste=pal(1, "pagaste"), sete=pal(1, "setecientos"), hoy1=pal(1, "hoy"),
         actualiza=pal(1, "actualiza"), indice=pal(2, "índice"), quinientas=pal(2, "quinientas"), estados=pal(2, "estados"),
         serian2=pal(2, "serían"), mil2=pal(2, "mil"), triple=pal(2, "triple"), falta=pal(3, "falta"), tres=pal(3, "trescientos"),
         cuatro=pal(3, "cuatrocientos"), diferencia=pal(3, "diferencia"), serian3=pal(3, "serían"), mil3=pal(3, "mil"), dosc=pal(3, "doscientos"),
         ojo=pal(4, "ojo"), veintidos=pal(4, "veintidós"), veinticinco=pal(4, "veinticinco"),
         comenta=pal(5, "comenta"), uno=pal(5, "uno"), dos=pal(5, "dos"))
FIN = S[-1]["start"] + S[-1]["dur"]
ev = [(0.0, "lib:transition/air-woosh-quick", 0.45), (0.1, "lib:ui/ui-message-pop", 0.45),
      (T["movil0"], "lib:ui/ui-popup-dry", 0.35), (T["mil0"] - 0.05, "lib:impact/bass-hit-short", 0.6)]
ev += [(st(1) - 0.2, "lib:transition/swoosh-slow", 0.45), (T["pagaste"] - 0.1, "lib:ui/ui-popup-dry", 0.45),
       (T["sete"] - 0.1, "lib:paper/paper-slide", 0.45)]
ev += [(T["pagaste"] + 0.3 + k * (T["hoy1"] - T["pagaste"] - 0.4) / 10, "lib:counter/clock-tick-single", 0.22) for k in range(10)]  # 2016 → 2026
ev += [(T["hoy1"], "lib:glass/glass-hit-cine", 0.3), (T["actualiza"] - 0.05, "lib:impact/hit-blow", 0.55)]
ev += [(st(2) - 0.2, "lib:transition/swoosh-quick", 0.45), (T["indice"] - 0.3, "lib:transition/whoosh-fast", 0.35)]
ev += [(T["indice"] + 0.1 + i * 0.13, "lib:ui/ui-tone-quick", 0.16) for i in range(6)]                       # monedas al índice
ev += [(T["quinientas"] - 0.15 + i * 0.12, "lib:ui/ui-select-click", 0.14) for i in range(7)]                  # se encienden las ventanas
ev += [(T["estados"] - 0.1, "lib:ui/ui-select-modern", 0.4)]
ev += [(T["serian2"] - 0.15, "lib:counter/clock-knob-spin", 0.45), (T["mil2"] + 0.4, "lib:ui/ui-success-soft", 0.55),
       (T["triple"] - 0.08, "lib:impact/impact-zoom-quick", 0.5), (T["triple"], "lib:light/sparkle-touch", 0.45)]
ev += [(st(3) + 0.3, "lib:transition/swoosh-slow", 0.45), (T["falta"] - 0.1, "lib:ui/ui-popup-dry", 0.45),
       (T["tres"] - 0.15, "lib:ui/ui-message-pop", 0.45), (T["cuatro"] - 0.1, "lib:ui/ui-select-modern", 0.45)]
ev += [(T["diferencia"] + i * 0.13, "lib:ui/ui-tone-quick", 0.16) for i in range(5)]
ev += [(T["serian3"] - 0.1, "lib:counter/clock-knob-spin", 0.4), (T["dosc"] + 0.3, "lib:ui/ui-success-soft", 0.55), (T["mil3"], "lib:light/shimmer-sparkle-sweep", 0.35)]
ev += [(st(4) - 0.2, "lib:transition/swoosh-slow", 0.45), (T["ojo"] - 0.05, "lib:ui/ui-notify-tech", 0.4),
       (T["veinticinco"] - 0.1, "lib:impact/hit-weak", 0.6)]
ev += [(st(5) - 0.2, "lib:transition/swoosh-slow", 0.45), (T["comenta"] - 0.05, "lib:ui/ui-message-pop", 0.45),
       (T["uno"] - 0.1, "lib:ui/ui-select-click", 0.6), (T["dos"] - 0.1, "lib:ui/ui-select-click", 0.6),
       (FIN - 1.2, "lib:ui/ui-message-pop", 0.5), (FIN - 0.5, "lib:ui/switch-click-quick", 0.7), (FIN - 0.35, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=84, style="chill", seed=30, sfx_gain=0.26)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
