"""Música baja (upbeat, 100 bpm) + efectos de cómic sincronizados + voz local k_santa (voice.wav) para «Lo que se queda Hacienda» #4:
el bote de la tele (look R9 cómic). Todo atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(bote0=pal(0, "bote"), millon=pal(0, "millón"), tele=pal(0, "tele"), hacienda0=pal(0, "hacienda"),
         s1=st(1), quitan=pal(1, "quitan"), diecinueve=pal(1, "diecinueve"), ciento1=pal(1, "ciento"), ochocientos=pal(1, "ochocientos"), mil1=pal(1, "mil"),
         s2=st(2), renta=pal(2, "renta"), sueldo=pal(2, "sueldo"), casi2=pal(2, "casi"), cuarenta2=pal(2, "cuarenta"),
         s3=st(3), junio=pal(3, "junio"), pide=pal(3, "pide"), doscientos=pal(3, "doscientos"), mas3=pal(3, "más"),
         s4=st(4), cuatrocientos=pal(4, "cuatrocientos"), mitad=pal(4, "mitad"), madrid=pal(4, "madrid"),
         s5=st(5), justo=pal(5, "justo"), demasiado=pal(5, "demasiado"), comenta=pal(5, "comenta"), uno5=pal(5, "uno"), dos5=pal(5, "dos"), sigueme=pal(5, "sígueme"), proximo=pal(5, "próximo"), intereses=pal(5, "intereses"))
FIN = S[-1]["start"] + S[-1]["dur"]
INI = [st(k) - 0.12 for k in range(1, 6)]
ev = [(0.0, "lib:impact/hit-fast-exciting", 0.45), (0.05, "lib:transition/whoosh-fast", 0.3), (0.1, "lib:mech/mech-tech-movement", 0.35),
      (T["millon"] - 0.05, "lib:ui/ui-message-pop", 0.4), (T["hacienda0"], "lib:mech/gear-lock-metallic", 0.5), (T["hacienda0"] + 0.3, "lib:transition/swoosh-quick", 0.3)]
ev += [(t, "lib:paper/paper-page-turn", 0.55) for t in INI]                                   # pasar de viñeta
ev += [(T["s1"] - 0.05, "lib:paper/paper-slide", 0.45), (T["quitan"] - 0.1, "lib:mech/mech-tech-movement", 0.4), (T["diecinueve"] - 0.1, "lib:impact/hit-blow", 0.55),
       (T["ciento1"] - 0.1, "lib:mech/gear-lock-metallic", 0.5), (T["ciento1"] + 0.05, "lib:paper/paper-slide", 0.45), (T["ciento1"] + 0.2, "lib:transition/swoosh-slow", 0.3),
       (T["ochocientos"] - 0.12, "lib:impact/impact-zoom-quick", 0.55), (T["ochocientos"] + 0.05, "lib:light/shimmer-sparkle-sweep", 0.35)]
ev += [(T["renta"] - 0.1 + k * 0.26, "lib:ui/ui-tone-quick", 0.3) for k in range(5)]          # escalones
ev += [(T["sueldo"] - 0.05, "lib:impact/hit-blow", 0.65), (T["casi2"] - 0.1, "lib:ui/ui-message-pop", 0.35), (T["cuarenta2"] - 0.12, "lib:impact/bass-hit-short", 0.55)]
ev += [(T["s3"] - 0.1, "lib:paper/paper-slide", 0.45), (T["junio"] - 0.1, "lib:ui/ui-tone-quick", 0.3), (T["junio"] + 0.15, "lib:ui/ui-tone-quick", 0.3),
       (T["pide"] - 0.3, "lib:mech/mech-tech-movement", 0.4), (T["pide"] - 0.15, "lib:ui/ui-tone-quick", 0.3), (T["doscientos"] - 0.12, "lib:impact/bass-hit-short", 0.6),
       (T["mas3"] - 0.1, "lib:mech/gear-lock-metallic", 0.5), (T["mas3"] + 0.3, "lib:transition/swoosh-quick", 0.35)]
ev += [(T["cuatrocientos"] - 0.08, "lib:impact/impact-zoom-quick", 0.6), (T["cuatrocientos"] + 0.4, "lib:ui/ui-popup-dry", 0.35), (T["mitad"] - 0.3, "lib:transition/swoosh-quick", 0.3),
       (T["mitad"] - 0.1, "lib:impact/hit-weak", 0.55), (T["madrid"] - 0.15, "lib:ui/ui-message-pop", 0.4)]
ev += [(T["s5"] - 0.05, "lib:transition/whoosh-swirl", 0.4), (T["justo"] - 0.05, "lib:ui/ui-message-pop", 0.35), (T["demasiado"] - 0.05, "lib:ui/ui-message-pop", 0.35),
       (T["uno5"] - 0.05, "lib:ui/switch-click-quick", 0.5), (T["dos5"] - 0.05, "lib:ui/switch-click-quick", 0.5), (T["sigueme"] - 0.15, "lib:paper/paper-slide", 0.4),
       (T["proximo"] + 0.05, "lib:ui/ui-select-modern", 0.4), (FIN - 1.15, "lib:ui/ui-message-pop", 0.5), (FIN - 0.45, "lib:ui/switch-click-quick", 0.7), (FIN - 0.3, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=104, style="upbeat", seed=113, sfx_gain=0.24)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
