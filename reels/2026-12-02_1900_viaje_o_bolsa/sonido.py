"""Música baja (chill 92 bpm) + efectos sincronizados + voz de ElevenLabs (Juanjo Viral, ya recortada en voice.wav) para
«¿El viaje del puente de 2016 o la bolsa?» («¿X o la bolsa?» #3, look R3 ilustración en plano de corte). Atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(viaje=pal(0, "viaje"), mil0=pal(0, "mil", 1), seis=pal(1, "seiscientos"), hotel=pal(1, "hotel"), gasolina=pal(1, "gasolina"),
         cenas=pal(1, "cenas"), hoy1=pal(1, "hoy"), fotos=pal(1, "fotos"), indice=pal(2, "índice"), quinientas=pal(2, "quinientas"),
         serian=pal(2, "serían"), ocho2=pal(2, "ochocientos"), triple=pal(2, "triple"), ojo=pal(3, "ojo"), veinticinco=pal(3, "veinticinco"),
         disfrutaste=pal(4, "disfrutaste"), pero=pal(4, "pero"), viaje4=pal(4, "viaje"), bolsa=pal(4, "bolsa"),
         comenta=pal(5, "comenta"), viaje5=pal(5, "viaje"), sigueme=pal(5, "sígueme"), manana=pal(5, "mañana"))
FIN = S[-1]["start"] + S[-1]["dur"]
ev = [(0.0, "lib:transition/air-woosh-quick", 0.45), (0.1, "lib:ui/ui-message-pop", 0.45),
      (T["viaje"], "lib:ui/ui-popup-dry", 0.35), (T["mil0"] - 0.05, "lib:impact/bass-hit-short", 0.6)]
ev += [(st(1) - 0.2, "lib:transition/swoosh-slow", 0.45), (T["seis"] - 0.1, "lib:paper/paper-slide", 0.45),
       (T["hotel"] - 0.1, "lib:ui/ui-select-click", 0.4), (T["gasolina"] - 0.1, "lib:ui/ui-select-click", 0.4), (T["cenas"] - 0.1, "lib:ui/ui-select-click", 0.4)]
ev += [(T["cenas"] + k * (T["hoy1"] - T["cenas"]) / 10, "lib:counter/clock-tick-single", 0.25) for k in range(10)]   # el calendario pasa los años
ev += [(T["fotos"] - 0.15 + i * 0.12, "lib:paper/paper-slide", 0.3) for i in range(3)] + [(T["fotos"] - 0.05, "lib:impact/hit-blow", 0.45)]
ev += [(st(2) - 0.2, "lib:transition/swoosh-quick", 0.45)]
ev += [(st(2) + 0.25 + i * 0.16, "lib:ui/ui-tone-quick", 0.16) for i in range(5)]                                   # monedas al tubo
ev += [(st(2) + 1.15 + i * 0.16, "lib:mech/metal-drop-scifi-small", 0.2) for i in range(5)]                         # llegan al silo
ev += [(T["indice"] - 0.1, "lib:ui/ui-select-modern", 0.45)]
ev += [(T["quinientas"] - 0.15 + i * 0.12, "lib:ui/ui-select-click", 0.14) for i in range(7)]                        # se llenan las oficinas
ev += [(T["serian"] - 0.15, "lib:counter/clock-knob-spin", 0.45), (T["ocho2"] + 0.35, "lib:ui/ui-success-soft", 0.55),
       (T["triple"] - 0.08, "lib:impact/impact-zoom-quick", 0.5), (T["triple"], "lib:light/sparkle-touch", 0.45)]
ev += [(st(3) - 0.35, "lib:transition/swoosh-slow", 0.45), (T["ojo"] - 0.05, "lib:ui/ui-notify-tech", 0.4),
       (T["veinticinco"] - 0.1, "lib:impact/hit-weak", 0.6)]
ev += [(st(4) - 0.2, "lib:transition/swoosh-quick", 0.45), (T["disfrutaste"] - 0.1, "lib:ui/ui-success-soft", 0.4),
       (T["pero"] - 0.05, "lib:ui/ui-message-pop", 0.45), (T["viaje4"] - 0.08, "lib:ui/ui-popup-dry", 0.45), (T["bolsa"] - 0.08, "lib:ui/ui-popup-dry", 0.45)]
ev += [(st(5) - 0.2, "lib:transition/swoosh-slow", 0.45), (T["comenta"] - 0.05, "lib:ui/ui-message-pop", 0.45),
       (T["viaje5"] - 0.1, "lib:impact/impact-zoom-quick", 0.45), (T["sigueme"] - 0.1, "lib:ui/ui-select-modern", 0.4),
       (T["manana"] + 0.1, "lib:paper/paper-slide", 0.35),
       (FIN - 1.2, "lib:ui/ui-message-pop", 0.5), (FIN - 0.5, "lib:ui/switch-click-quick", 0.7), (FIN - 0.35, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=92, style="chill", seed=33, sfx_gain=0.26)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
