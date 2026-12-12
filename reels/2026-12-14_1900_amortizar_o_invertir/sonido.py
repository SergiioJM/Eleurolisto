"""Música baja (chill, 92 bpm) + efectos de terminal sincronizados + voz local v1 (voice.wav) para «Polémica» #4:
¿Amortizar hipoteca o invertir? (look terminal de bolsa). Todo atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(diez=pal(0, "diez"), amortizas=pal(1, "amortizas"), inviertes=pal(1, "inviertes"), s2=st(2), euribor=pal(2, "euríbor"), cuatro=pal(2, "cuatro"),
         seguro=pal(2, "seguro"), hacienda=pal(2, "hacienda"), s3=st(3), siete=pal(3, "siete"), media=pal(3, "media"), veintidos=pal(3, "veintidós"),
         cayo=pal(3, "cayó"), s4=st(4), amortizar=pal(4, "amortizar"), catorce=pal(4, "catorce"), invertir=pal(4, "invertir"), diecisiete=pal(4, "diecisiete"),
         impuestos=pal(4, "impuestos"), s5=st(5), tres=pal(5, "tres"), riesgo=pal(5, "riesgo"), s6=st(6), comenta=pal(6, "comenta"), uno=pal(6, "uno"),
         dos=pal(6, "dos"), sigueme=pal(6, "sígueme"))
FIN = S[-1]["start"] + S[-1]["dur"]
ev = [(0.0, "lib:data/data-load-os", 0.45), (0.05, "lib:data/sweep-digital", 0.4), (0.3, "lib:impact/hit-weak", 0.5),
      (T["diez"] - 0.06, "lib:impact/bass-hit-futuristic", 0.85),                                          # golpe 10.000 €
      (T["amortizas"] - 0.15, "lib:transition/transition-tech-slide", 0.55), (T["inviertes"] - 0.15, "lib:transition/transition-tech-slide", 0.55),
      (T["s2"] - 0.05, "lib:ui/ui-option-select", 0.6), (T["s2"] + 0.05, "lib:paper/paper-slide", 0.35),     # cae la llave
      (T["euribor"] - 0.2, "lib:text/typewriter-hit-soft", 0.6), (T["cuatro"] - 0.1, "lib:data/data-compute", 0.5),
      (T["cuatro"] + 0.05, "lib:impact/impact-zoom-quick", 0.75), (T["seguro"] - 0.05, "lib:ui/ui-confirm-bleep", 0.6),
      (T["hacienda"] - 0.05, "lib:ui/ui-success-soft", 0.55),
      (T["s3"] - 0.3, "lib:transition/warp-slide", 0.55), (T["s3"] - 0.05, "lib:ui/ui-option-select", 0.6),
      (T["siete"] - 0.25, "lib:ui/pop-electric", 0.45), (T["media"] - 0.2, "lib:ui/pop-electric", 0.45),
      (T["veintidos"] - 0.2, "lib:data/sweep-digital", 0.5), (T["cayo"] - 0.05, "lib:impact/hit-blow", 0.7),
      (T["s4"] - 0.3, "lib:transition/transition-tech", 0.5), (T["amortizar"] - 0.1, "lib:data/data-compute", 0.5),
      (T["catorce"] + 0.6, "lib:ui/ui-notify-tech", 0.55), (T["invertir"] - 0.1, "lib:data/data-compute", 0.5),
      (T["diecisiete"] + 0.5, "lib:ui/ui-notify-tech", 0.55), (T["impuestos"] - 0.1, "lib:impact/bass-hit-short", 0.7),
      (T["s5"] - 0.1, "lib:ui/ui-message-pop", 0.6), (T["tres"] - 0.05, "lib:impact/impact-zoom-quick", 0.8),
      (T["riesgo"] - 0.2, "lib:impact/gravel-fall-hit", 0.5),
      (T["s6"] - 0.05, "lib:transition/swoosh-slow", 0.5), (T["s6"] + 0.05, "lib:ui/ui-message-pop", 0.7),
      (T["comenta"] - 0.05, "lib:ui/ui-success-soft", 0.5),
      (T["uno"] - 0.05, "lib:ui/ui-select-modern", 0.7), (T["dos"] - 0.05, "lib:ui/ui-select-modern", 0.7),
      (T["sigueme"] - 0.1, "lib:ui/ui-message-pop", 0.5), (FIN - 0.45, "lib:ui/switch-click-quick", 0.7), (FIN - 0.3, "lib:ui/chime-crystal", 0.45)]

mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=92, style="chill", seed=41, sfx_gain=0.24)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
