"""Música baja (chill, 90 bpm) + efectos sincronizados + voz local v1 (voice.wav) para «Polémica» #1: FIRE y la regla del 4 %
(look terminal de bolsa). Todo atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(quin0=pal(0, "quinientos"), siempre=pal(0, "siempre"), s1=st(1), regla=pal(1, "regla"), cuatro1=pal(1, "cuatro"), fire1=pal(1, "fire"),
         s2=st(2), veinte=pal(2, "veinte"), veinticinco=pal(2, "veinticinco"), quin2=pal(2, "quinientos"),
         s3=st(3), sacas=pal(3, "sacas"), inflacion=pal(3, "inflación"), aguanta=pal(3, "aguanta"),
         s4=st(4), estudio=pal(4, "estudio"), americano=pal(4, "americano"), noventa=pal(4, "noventa"), treinta=pal(4, "treinta"),
         s5=st(5), paras=pal(5, "paras"), cincuenta=pal(5, "cincuenta"), hacienda=pal(5, "hacienda"),
         s6=st(6), necesitas=pal(6, "necesitas"), seis=pal(6, "seiscientos"),
         s7=st(7), libertad=pal(7, "libertad"), trampa=pal(7, "trampa"), comenta=pal(7, "comenta"), fire7=pal(7, "fire"), sigueme=pal(7, "sígueme"))
FIN = S[-1]["start"] + S[-1]["dur"]
ev = [(0.0, "lib:impact/hit-fast-exciting", 0.45)] + [(0.05 + j * 0.09, "lib:counter/clock-tick-single", 0.22) for j in range(7)]
ev += [(T["quin0"] - 0.05, "lib:ui/ui-message-pop", 0.35), (T["siempre"], "lib:light/sparkle-touch", 0.35), (T["regla"] - 0.2, "lib:ui/ui-select-modern", 0.35),
       (T["cuatro1"] - 0.1, "lib:ui/ui-message-pop", 0.35), (T["fire1"] - 0.05, "lib:impact/hit-weak", 0.4)]
for k in ["s2", "s3", "s4", "s5", "s6"]:
    ev.append((T[k] - 0.3, "lib:transition/air-woosh-quick", 0.35))
ev += [(T["veinte"] - 0.12, "lib:text/typewriter-digital", 0.4), (T["veinticinco"] - 0.12, "lib:ui/ui-message-pop", 0.4),
       (T["quin2"] - 0.1, "lib:impact/impact-zoom-quick", 0.5), (T["quin2"] - 0.05, "lib:ui/chime-crystal", 0.3)]
dur3 = T["aguanta"] - T["sacas"]
ev += [(T["sacas"] - 0.05 + dur3 * j / 10, "lib:counter/clock-tick-single", 0.2) for j in range(10)]
ev += [(T["sacas"], "lib:ui/ui-message-pop", 0.35), (T["inflacion"] - 0.12, "lib:ui/ui-popup-dry", 0.35),
       (T["aguanta"] - 0.1, "lib:impact/bass-hit-short", 0.5), (T["aguanta"] - 0.05, "lib:ui/chime-crystal", 0.35)]
ev += [(T["estudio"] - 0.1, "lib:text/typewriter-digital", 0.35), (T["americano"] - 0.1, "lib:text/typewriter-digital", 0.3),
       (T["noventa"] - 0.2, "lib:text/typewriter-digital", 0.3), (T["treinta"] - 0.05, "lib:impact/hit-weak", 0.45), (T["treinta"] + 0.4, "lib:paper/paper-staple", 0.35)]
ev += [(T["paras"] - 0.1, "lib:text/marker-pen-line", 0.4), (T["cincuenta"] - 0.15, "lib:impact/bass-hit-short", 0.55),
       (T["hacienda"] - 0.15, "lib:impact/impact-zoom-quick", 0.5), (T["hacienda"] - 0.1, "lib:paper/paper-staple", 0.45)]
ev += [(T["s6"] - 0.05, "lib:ui/ui-message-pop", 0.35), (T["necesitas"] - 0.1, "lib:ui/ui-message-pop", 0.35),
       (T["seis"] - 0.1, "lib:impact/impact-zoom-quick", 0.5), (T["seis"] + 0.6, "lib:ui/ui-popup-dry", 0.4)]
ev += [(T["s7"] - 0.45, "lib:transition/whoosh-swirl", 0.4), (T["libertad"] - 0.05, "lib:ui/switch-click-quick", 0.5), (T["trampa"] - 0.05, "lib:ui/switch-click-quick", 0.5),
       (T["comenta"] - 0.15, "lib:ui/ui-option-select", 0.35), (T["fire7"] - 0.05, "lib:impact/hit-weak", 0.45),
       (T["sigueme"] - 0.2, "lib:ui/ui-message-pop", 0.5), (FIN - 0.45, "lib:ui/switch-click-quick", 0.7), (FIN - 0.3, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=90, style="chill", seed=67, sfx_gain=0.24)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
