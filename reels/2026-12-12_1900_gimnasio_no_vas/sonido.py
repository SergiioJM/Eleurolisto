"""Música baja (upbeat 112 bpm, de gimnasio) + efectos sincronizados + voz local v1 (voice.wav) para
«¿Pagas el gimnasio… y no vas?» («¿X o la bolsa?» #4; look R3 ilustración en plano de corte). Atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(no0=pal(0, "no"), treinta=pal(1, "treinta"), dos1=pal(1, "dos"), veces=pal(1, "veces"), entreno=pal(1, "entreno"),
         diecisiete=pal(1, "diecisiete"), cincuenta=pal(1, "cincuenta"), diez=pal(2, "diez"), euros2=pal(2, "euros"), indice=pal(2, "índice"),
         siete=pal(2, "siete"), seis=pal(2, "seis"), hay=pal(3, "hay"), caidas=pal(3, "caídas"), tu=pal(4, "tú"), comenta=pal(4, "comenta"),
         uno=pal(4, "uno"), dos4=pal(4, "dos"), sigueme=pal(4, "sígueme"))
FIN = S[-1]["start"] + S[-1]["dur"]
ev = [(0.0, "lib:transition/air-woosh-quick", 0.45), (0.05, "lib:impact/hit-weak", 0.35),          # la mancuerna pesa
      (T["no0"] - 0.05, "lib:impact/bass-hit-short", 0.55)]
ev += [(st(1) - 0.2, "lib:transition/swoosh-slow", 0.45), (T["treinta"], "lib:ui/ui-message-pop", 0.4)]
ev += [(T["dos1"] - 0.05, "lib:ui/ui-select-click", 0.4), (T["veces"] - 0.05, "lib:ui/ui-select-click", 0.4)]   # los 2 ✓ del calendario
ev += [(T["entreno"] - 0.1, "lib:counter/clock-knob-spin", 0.4), (T["diecisiete"], "lib:ui/ui-success-soft", 0.4),
       (T["cincuenta"] - 0.05, "lib:impact/impact-zoom-quick", 0.5)]
ev += [(st(2) - 0.2, "lib:transition/swoosh-quick", 0.45)]
t0, d = T["diez"] - 0.2, T["euros2"] - T["diez"] + 0.2
ev += [(t0 + d * i / 12 + 0.25, "lib:mech/metal-drop-scifi-small", 0.14) for i in range(0, 12, 2)]       # las cuotas caen en la caja
ev += [(T["euros2"] - 0.05, "lib:impact/hit-weak", 0.5)]
ev += [(T["indice"] - 0.1 + i * 0.12, "lib:ui/ui-tone-quick", 0.15) for i in range(6)]                    # monedas por el tubo
ev += [(T["siete"] - 0.1, "lib:counter/clock-knob-spin", 0.45), (T["seis"] + 0.3, "lib:ui/ui-success-soft", 0.55), (T["seis"] + 0.35, "lib:light/sparkle-touch", 0.4)]
ev += [(st(3) - 0.2, "lib:transition/swoosh-quick", 0.45), (st(3), "lib:ui/ui-notify-tech", 0.4)]
ev += [(st(3) + 0.1 + i * 0.1, "lib:ui/ui-popup-dry", 0.16) for i in range(7) if i != 3]                 # barras año a año
ev += [(T["hay"] - 0.1, "lib:impact/hit-weak", 0.55), (T["caidas"] - 0.1, "lib:impact/bass-hit-short", 0.45)]
ev += [(st(4) - 0.2, "lib:transition/swoosh-slow", 0.45), (T["tu"] - 0.05, "lib:paper/paper-slide", 0.35),
       (T["comenta"] - 0.05, "lib:ui/ui-message-pop", 0.45), (T["uno"], "lib:ui/ui-select-click", 0.4), (T["dos4"], "lib:ui/ui-select-click", 0.4),
       (T["sigueme"] - 0.1, "lib:ui/ui-select-modern", 0.4),
       (FIN - 1.2, "lib:ui/ui-message-pop", 0.5), (FIN - 0.5, "lib:ui/switch-click-quick", 0.7), (FIN - 0.35, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=112, style="upbeat", seed=121, sfx_gain=0.26)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
