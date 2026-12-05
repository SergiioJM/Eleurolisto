"""Música baja (upbeat 100 bpm, tensión) + efectos sincronizados + voz local k_santa (voice.wav) para
«Polémica» #2: trading con apalancamiento (look terminal de bolsa). Atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(siete=pal(0, "siete"), pierden=pal(0, "pierden"), apps=pal(0, "apps"), obligadas=pal(0, "obligadas"),
         pones=pal(1, "pones"), operas=pal(1, "operas"), fueran=pal(1, "fueran"), mil1b=pal(1, "mil", 1), diez1=pal(1, "diez"),
         sube=pal(2, "sube"), diez2=pal(2, "diez"), ganas=pal(2, "ganas"), doblas=pal(2, "doblas"),
         baja=pal(3, "baja"), pierdes=pal(3, "pierdes"), quinientos=pal(3, "quinientos"), cierran=pal(3, "cierran"),
         ley=pal(4, "ley"), perder=pal(4, "perder"), comenta=pal(5, "comenta"), uno=pal(5, "uno"), dos=pal(5, "dos"), sigueme=pal(5, "sígueme"))
FIN = S[-1]["start"] + S[-1]["dur"]
ev = [(0.0, "lib:transition/air-woosh-quick", 0.45), (0.2, "lib:impact/bass-hit-short", 0.55), (T["siete"] - 0.05, "lib:ui/ui-message-pop", 0.4)]
ev += [(T["pierden"] - 0.1 + i * 0.05, "lib:ui/ui-select-click", 0.18) for i in range(9)]                       # se ponen rojos
ev += [(T["apps"] - 0.2, "lib:ui/ui-notify-tech", 0.4)]
ev += [(st(1) - 0.3, "lib:transition/swoosh-quick", 0.45), (T["pones"] - 0.1, "lib:ui/ui-popup-dry", 0.4),
       (T["operas"] - 0.1, "lib:mech/metal-drop-scifi-small", 0.35), (T["fueran"], "lib:counter/clock-knob-spin", 0.4),
       (T["diez1"] - 0.15, "lib:ui/ui-message-pop", 0.45), (T["mil1b"], "lib:impact/impact-zoom-quick", 0.5)]
ev += [(st(2) - 0.3, "lib:transition/swoosh-slow", 0.45), (T["sube"] - 0.1, "lib:light/shimmer-sparkle-sweep", 0.3),
       (T["diez2"] - 0.1, "lib:ui/ui-select-modern", 0.35), (T["ganas"] - 0.1, "lib:ui/ui-success-soft", 0.5), (T["doblas"], "lib:light/sparkle-touch", 0.45)]
ev += [(st(3) - 0.3, "lib:transition/swoosh-quick", 0.45), (T["baja"] - 0.1, "lib:ui/ui-notify-tech", 0.4),
       (T["pierdes"], "lib:impact/hit-weak", 0.5), (T["quinientos"] + 0.3, "lib:impact/hit-blow", 0.45), (T["cierran"] - 0.05, "lib:impact/bass-hit-short", 0.65)]
ev += [(st(4) - 0.3, "lib:transition/swoosh-slow", 0.45), (T["ley"] - 0.1, "lib:ui/ui-select-modern", 0.4), (T["perder"], "lib:ui/ui-success-soft", 0.45)]
ev += [(T["ley"] + 0.25 + i * 0.15, "lib:ui/ui-select-click", 0.2) for i in range(4)]
ev += [(st(5) - 0.2, "lib:transition/swoosh-slow", 0.45), (st(5) + 0.1, "lib:ui/ui-popup-dry", 0.45),
       (T["comenta"] - 0.1, "lib:ui/ui-message-pop", 0.45), (T["uno"], "lib:ui/ui-select-click", 0.4), (T["dos"], "lib:ui/ui-select-click", 0.4),
       (T["sigueme"] - 0.2, "lib:ui/ui-select-modern", 0.4),
       (FIN - 0.5, "lib:ui/switch-click-quick", 0.7), (FIN - 0.35, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=100, style="upbeat", seed=77, sfx_gain=0.26)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
