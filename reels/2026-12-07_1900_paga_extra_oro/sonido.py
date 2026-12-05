"""Música baja (lo-fi 86 bpm) + efectos sincronizados + voz local k_santa (voice.wav) para
«¿La paga extra de 2016… o 3.000 € hoy?» («¿X o la bolsa?» #3, hoy contra el ORO; look R3 ilustración en plano de corte). Atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(paga0=pal(0, "paga"), mil0=pal(0, "mil", 1), mil1=pal(1, "mil"), fueron=pal(1, "fueron"), ni=pal(1, "ni"), acuerdas=pal(1, "acuerdas"),
         hucha=pal(2, "hucha"), mil2=pal(2, "mil"), cuesta=pal(2, "cuesta"), oro3=pal(3, "oro"), serian=pal(3, "serían"), mil3=pal(3, "mil"),
         triple=pal(3, "triple"), ojo=pal(4, "ojo"), intereses=pal(4, "intereses"), hunde=pal(4, "hunde"), comprabas=pal(4, "comprabas"),
         ochenta=pal(4, "ochenta"), mitad=pal(4, "mitad"), esta=pal(5, "esta"), hucha5=pal(5, "hucha"), oro5=pal(5, "oro"), comenta=pal(5, "comenta"),
         uno=pal(5, "uno"), dos=pal(5, "dos"), sigueme=pal(5, "sígueme"), dinero=pal(5, "dinero"))
FIN = S[-1]["start"] + S[-1]["dur"]
ev = [(0.0, "lib:transition/air-woosh-quick", 0.45), (0.1, "lib:ui/ui-message-pop", 0.45),
      (T["paga0"], "lib:paper/paper-slide", 0.35), (T["mil0"] - 0.05, "lib:impact/bass-hit-short", 0.6)]
ev += [(st(1) - 0.2, "lib:transition/swoosh-slow", 0.45), (T["mil1"] - 0.1, "lib:ui/ui-success-soft", 0.4)]
ev += [(T["fueron"] - 0.35 + i * 0.17, "lib:ui/ui-select-click", 0.35) for i in range(3)]                          # ¿cenas? ¿regalos? ¿caprichos?
ev += [(T["fueron"] - 0.2 + k * (T["acuerdas"] - T["fueron"]) / 8, "lib:counter/clock-tick-single", 0.25) for k in range(8)]  # el calendario pasa los años
ev += [(T["ni"] - 0.05, "lib:impact/hit-blow", 0.45)]
ev += [(st(2) - 0.2, "lib:transition/swoosh-quick", 0.45)]
ev += [(T["hucha"] - 0.2 + i * 0.13 + 0.5, "lib:mech/metal-drop-scifi-small", 0.22) for i in range(4)]             # monedas a la hucha
ev += [(T["mil2"] - 0.1, "lib:ui/ui-message-pop", 0.4), (T["cuesta"] - 0.05, "lib:impact/hit-weak", 0.55)]
ev += [(st(3) - 0.2, "lib:transition/swoosh-slow", 0.45)]
ev += [(st(3) - 0.1 + i * 0.12, "lib:ui/ui-tone-quick", 0.16) for i in range(5)]                                    # monedas al tubo
ev += [(T["oro3"] - 0.2 + i * 0.1, "lib:ui/ui-select-click", 0.12) for i in range(6)]                                # se llenan las celdas de lingotes
ev += [(T["serian"] - 0.15, "lib:counter/clock-knob-spin", 0.45), (T["mil3"] + 0.3, "lib:ui/ui-success-soft", 0.55),
       (T["triple"] - 0.08, "lib:impact/impact-zoom-quick", 0.5), (T["triple"], "lib:light/sparkle-touch", 0.45)]
ev += [(st(4) - 0.2, "lib:transition/swoosh-quick", 0.45), (T["ojo"] - 0.05, "lib:ui/ui-notify-tech", 0.4),
       (T["intereses"] - 0.1, "lib:ui/ui-popup-dry", 0.4), (T["hunde"] - 0.1, "lib:impact/hit-weak", 0.55),
       (T["ochenta"] - 0.1, "lib:ui/ui-message-pop", 0.4), (T["mitad"] - 0.1, "lib:impact/bass-hit-short", 0.5)]
ev += [(st(5) - 0.2, "lib:transition/swoosh-slow", 0.45), (T["esta"] - 0.05, "lib:paper/paper-slide", 0.35),
       (T["hucha5"] - 0.08, "lib:ui/ui-popup-dry", 0.45), (T["oro5"] - 0.08, "lib:ui/ui-popup-dry", 0.45),
       (T["comenta"] - 0.05, "lib:ui/ui-message-pop", 0.45), (T["uno"], "lib:ui/ui-select-click", 0.4), (T["dos"], "lib:ui/ui-select-click", 0.4),
       (T["sigueme"] - 0.1, "lib:ui/ui-select-modern", 0.4), (T["dinero"] + 0.05, "lib:paper/paper-slide", 0.35),
       (FIN - 1.2, "lib:ui/ui-message-pop", 0.5), (FIN - 0.5, "lib:ui/switch-click-quick", 0.7), (FIN - 0.35, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=86, style="chill", seed=41, sfx_gain=0.26)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
