"""Música baja (upbeat, 108 bpm) + efectos de cómic sincronizados + voz local v1 (voice.wav) para «Lo que se queda Hacienda» #1:
lo que vendes en Wallapop (look R9 cómic). Todo atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(wallapop=pal(0, "wallapop"), movil=pal(1, "móvil"), dos1=pal(1, "doscientos"), sete=pal(1, "setecientos"), s2=st(2), cero=pal(2, "cero"),
         pierdes=pal(2, "pierdes"), nada2=pal(2, "nada"), cien=pal(3, "cien"), ganas=pal(3, "ganas"), lleva=pal(3, "lleva"), treinta3=pal(3, "treinta"),
         ojo=pal(4, "ojo"), ventas=pal(4, "ventas"), mil4=pal(4, "mil"), app=pal(4, "app"), cuenta=pal(4, "cuenta"), nada4=pal(4, "nada"),
         s5=st(5), vendo=pal(5, "vendo"), parte=pal(5, "parte"), sigueme=pal(5, "sígueme"), manana=pal(5, "mañana"))
FIN = S[-1]["start"] + S[-1]["dur"]
INI = [st(i) - 0.12 for i in range(1, 6)]
ev = [(0.0, "lib:impact/hit-fast-exciting", 0.45), (0.05, "lib:transition/whoosh-fast", 0.3), (0.1, "lib:mech/mech-tech-movement", 0.35),
      (T["wallapop"], "lib:mech/gear-lock-metallic", 0.45)]
ev += [(t, "lib:paper/paper-page-turn", 0.55) for t in INI]                                   # pasar de viñeta
ev += [(T["movil"], "lib:glass/glass-hit-cine", 0.3), (T["dos1"] - 0.12, "lib:ui/ui-message-pop", 0.45), (T["sete"] - 0.12, "lib:ui/ui-message-pop", 0.45),
       (T["sete"] + 0.4, "lib:impact/hit-weak", 0.5)]
ev += [(T["s2"] + 0.05, "lib:mech/mech-tech-movement", 0.4), (T["cero"] - 0.08, "lib:impact/impact-zoom-quick", 0.6), (T["cero"], "lib:light/sparkle-touch", 0.4),
       (T["pierdes"] - 0.1, "lib:ui/ui-popup-dry", 0.4), (T["nada2"] - 0.05, "lib:ui/ui-success-soft", 0.5), (T["nada2"] - 0.2, "lib:transition/swoosh-quick", 0.35)]
ev += [(T["cien"] - 0.1, "lib:ui/ui-tone-quick", 0.35), (T["ganas"] - 0.1, "lib:ui/ui-message-pop", 0.45), (T["lleva"] - 0.05, "lib:impact/hit-blow", 0.65),
       (T["treinta3"] - 0.1, "lib:impact/bass-hit-short", 0.6)]
k = T["ojo"]
while k < T["ventas"] + 0.2:
    ev.append((k, "lib:counter/clock-tick-single", 0.2)); k += 0.1
ev += [(T["ventas"] - 0.15, "lib:ui/ui-popup-dry", 0.5), (T["mil4"] - 0.15, "lib:ui/ui-popup-dry", 0.5), (T["app"] - 0.1, "lib:ui/ui-select-modern", 0.4),
       (T["cuenta"] - 0.1, "lib:transition/swoosh-slow", 0.4), (T["cuenta"] + 0.7, "lib:ui/ui-notify-tech", 0.45), (T["nada4"] - 0.4, "lib:impact/hit-weak", 0.5)]
ev += [(T["s5"] - 0.05, "lib:transition/whoosh-swirl", 0.4), (T["vendo"] - 0.1, "lib:impact/impact-zoom-quick", 0.6), (T["parte"] - 0.2, "lib:ui/ui-message-pop", 0.4),
       (T["sigueme"] - 0.15, "lib:paper/paper-slide", 0.4), (T["manana"] + 0.05, "lib:ui/ui-select-modern", 0.4),
       (FIN - 1.15, "lib:ui/ui-message-pop", 0.5), (FIN - 0.45, "lib:ui/switch-click-quick", 0.7), (FIN - 0.3, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=108, style="upbeat", seed=41, sfx_gain=0.24)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
