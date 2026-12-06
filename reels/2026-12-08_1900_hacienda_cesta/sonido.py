"""Música baja (upbeat, 100 bpm) + efectos de cómic sincronizados + voz local v1 (voice.wav) para «Lo que se queda Hacienda» #3:
tu cesta de Navidad (look R9 cómic). Todo atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(cesta0=pal(0, "cesta"), navidad=pal(0, "navidad"), s1=st(1), regalo=pal(1, "regalo"), sueldo=pal(1, "sueldo"),
         s2=st(2), cien=pal(2, "cien"), empresa=pal(2, "empresa"), paga=pal(2, "paga"), quince=pal(2, "quince"),
         s3=st(3), renta=pal(3, "renta"), tipo=pal(3, "tipo"), treinta3=pal(3, "treinta"), pagas=pal(3, "pagas"), veinte=pal(3, "veinte"), mas3=pal(3, "más"),
         s4=st(4), treinta4=pal(4, "treinta"), tercio=pal(4, "tercio"), cesta4=pal(4, "cesta"),
         s5=st(5), comenta=pal(5, "comenta"), uno5=pal(5, "uno"), dos5=pal(5, "dos"), sigueme=pal(5, "sígueme"), proximo=pal(5, "próximo"))
FIN = S[-1]["start"] + S[-1]["dur"]
INI = [st(k) - 0.12 for k in range(1, 6)]
ev = [(0.0, "lib:impact/hit-fast-exciting", 0.45), (0.05, "lib:transition/whoosh-fast", 0.3), (0.1, "lib:mech/mech-tech-movement", 0.35),
      (T["cesta0"], "lib:mech/gear-lock-metallic", 0.45), (T["navidad"] + 0.15, "lib:transition/swoosh-quick", 0.3)]
ev += [(t, "lib:paper/paper-page-turn", 0.55) for t in INI]                                   # pasar de viñeta
ev += [(T["s1"] - 0.05, "lib:ui/ui-message-pop", 0.4), (T["regalo"] - 0.05, "lib:impact/hit-blow", 0.55), (T["regalo"] + 0.1, "lib:paper/paper-slide", 0.4),
       (T["sueldo"] - 0.05, "lib:impact/hit-blow", 0.65)]
ev += [(T["s2"] - 0.05, "lib:ui/ui-popup-dry", 0.4), (T["cien"] - 0.12, "lib:ui/ui-message-pop", 0.45), (T["empresa"] - 0.1, "lib:mech/mech-tech-movement", 0.4),
       (T["paga"] - 0.1, "lib:transition/swoosh-quick", 0.4), (T["quince"] - 0.12, "lib:impact/impact-zoom-quick", 0.55), (T["quince"] - 0.05, "lib:mech/gear-lock-metallic", 0.5),
       (T["quince"] + 0.5, "lib:transition/swoosh-slow", 0.3)]
ev += [(T["s3"] - 0.1, "lib:paper/paper-slide", 0.45), (T["renta"] - 0.15, "lib:ui/ui-tone-quick", 0.3), (T["renta"] + 0.1, "lib:ui/ui-tone-quick", 0.3),
       (T["renta"] + 0.3, "lib:ui/ui-tone-quick", 0.3), (T["tipo"] - 0.1, "lib:ui/ui-message-pop", 0.45), (T["treinta3"] - 0.1, "lib:ui/ui-tone-quick", 0.3),
       (T["pagas"] - 0.3, "lib:mech/mech-tech-movement", 0.4), (T["veinte"] - 0.12, "lib:impact/bass-hit-short", 0.6), (T["veinte"] - 0.05, "lib:mech/gear-lock-metallic", 0.5),
       (T["mas3"] + 0.1, "lib:transition/swoosh-quick", 0.35)]
ev += [(T["treinta4"] - 0.08, "lib:impact/impact-zoom-quick", 0.6), (T["s4"] + 0.3, "lib:ui/ui-popup-dry", 0.35), (T["tercio"] - 0.1, "lib:impact/hit-weak", 0.55),
       (T["cesta4"] - 0.3, "lib:ui/ui-message-pop", 0.35)]
ev += [(T["s5"] - 0.05, "lib:transition/whoosh-swirl", 0.4), (T["comenta"] - 0.05, "lib:ui/ui-message-pop", 0.4), (T["uno5"] - 0.05, "lib:ui/switch-click-quick", 0.5),
       (T["dos5"] - 0.05, "lib:ui/switch-click-quick", 0.5), (T["sigueme"] - 0.15, "lib:paper/paper-slide", 0.4), (T["proximo"] + 0.05, "lib:ui/ui-select-modern", 0.4),
       (FIN - 1.15, "lib:ui/ui-message-pop", 0.5), (FIN - 0.45, "lib:ui/switch-click-quick", 0.7), (FIN - 0.3, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=100, style="upbeat", seed=67, sfx_gain=0.24)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
