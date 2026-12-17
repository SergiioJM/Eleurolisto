"""Música baja (chill, 88 bpm) + efectos de terminal sincronizados + voz local k_santa (voice.wav) para «Polémica» #5:
plan de pensiones parte 3, ¿de golpe o poco a poco? (look terminal de bolsa). Todo atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(cuarenta=pal(0, "cuarenta"), plan0=pal(0, "plan"), golpe=pal(0, "golpe"), hacienda=pal(0, "hacienda"), catorce=pal(0, "catorce"),
         s1=st(1), tanto=pal(1, "tanto"), s2=st(2), sueldo=pal(2, "sueldo"), metiste=pal(2, "metiste"), gano=pal(2, "ganó"),
         s3=st(3), pension=pal(3, "pensión"), treinta=pal(3, "treinta", 0), plan3=pal(3, "plan"), sube=pal(3, "sube"), siete=pal(3, "siete"),
         cuarenta3=pal(3, "cuarenta"), cinco3=pal(3, "cinco"), s4=st(4), ocho=pal(4, "ocho"), cinco4=pal(4, "cinco"), sales=pal(4, "sales"),
         treinta4=pal(4, "treinta"), doce=pal(4, "doce"), s5=st(5), hucha=pal(5, "hucha"), dos5=pal(5, "dos"), s6=st(6), comenta=pal(6, "comenta"),
         uno=pal(6, "uno"), dos6=pal(6, "dos"), sigueme=pal(6, "sígueme"))
FIN = S[-1]["start"] + S[-1]["dur"]
ev = [(0.0, "lib:data/data-load-os", 0.45), (0.05, "lib:data/sweep-digital", 0.4), (0.3, "lib:impact/hit-weak", 0.5),
      (T["cuarenta"] - 0.06, "lib:impact/bass-hit-futuristic", 0.85),                                       # golpe 40.000 €
      (T["plan0"] - 0.2, "lib:ui/pop-electric", 0.45),                                                       # aparece el plan
      (T["golpe"] - 0.05, "lib:impact/hit-blow", 0.8),                                                       # cae de golpe
      (T["hacienda"] - 0.05, "lib:text/typewriter-hit-soft", 0.6), (T["catorce"] - 0.05, "lib:impact/impact-zoom-quick", 0.75),
      (T["s1"] - 0.15, "lib:transition/transition-tech-slide", 0.55), (T["s1"] + 0.05, "lib:transition/transition-tech-slide", 0.5),
      (T["sueldo"] - 0.1, "lib:impact/bass-hit-short", 0.7), (T["metiste"] - 0.05, "lib:ui/ui-option-select", 0.5), (T["gano"] - 0.05, "lib:ui/ui-option-select", 0.5),
      (T["pension"] - 0.15, "lib:paper/paper-slide", 0.35), (T["treinta"] - 0.1, "lib:data/data-compute", 0.5),
      (T["plan3"] - 0.1, "lib:ui/ui-notify-tech", 0.5), (T["sube"] - 0.1, "lib:data/sweep-digital", 0.5),
      (T["siete"] - 0.08, "lib:impact/hit-weak", 0.65), (T["cuarenta3"] - 0.08, "lib:impact/hit-blow", 0.7), (T["cinco3"] + 0.15, "lib:impact/bass-hit-short", 0.65),
      (T["s4"] - 0.35, "lib:transition/warp-slide", 0.55), (T["ocho"] - 0.1, "lib:ui/pop-electric", 0.45),
      (T["ocho"] + 0.4, "lib:ui/pop-electric", 0.4), (T["cinco4"] - 0.2, "lib:ui/pop-electric", 0.4), (T["sales"] - 0.1, "lib:ui/ui-confirm-bleep", 0.55),
      (T["treinta4"] - 0.05, "lib:data/data-compute", 0.5), (T["doce"] - 0.05, "lib:ui/ui-success-soft", 0.6),
      (T["s5"] - 0.3, "lib:transition/transition-tech", 0.5), (T["hucha"] - 0.1, "lib:ui/ui-message-pop", 0.55),
      (T["dos5"] - 0.05, "lib:impact/impact-zoom-quick", 0.8),
      (T["s6"] - 0.05, "lib:transition/swoosh-slow", 0.5), (T["s6"] + 0.05, "lib:ui/ui-message-pop", 0.7),
      (T["comenta"] - 0.05, "lib:ui/ui-success-soft", 0.5),
      (T["uno"] - 0.05, "lib:ui/ui-select-modern", 0.7), (T["dos6"] - 0.05, "lib:ui/ui-select-modern", 0.7),
      (T["sigueme"] - 0.1, "lib:ui/ui-message-pop", 0.5), (FIN - 0.45, "lib:ui/switch-click-quick", 0.7), (FIN - 0.3, "lib:ui/chime-crystal", 0.45)]

mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=88, style="chill", seed=57, sfx_gain=0.24)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
