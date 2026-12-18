"""Música baja (upbeat) + efectos de cómic sincronizados + voz local v1 (voice.wav) para «Lo que se queda Hacienda» #6:
¿cuánto se queda el Estado de tu sueldo? (look R9 cómic). Todo atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(treinta=pal(0, "treinta"), cuanto=pal(0, "cuánto"), llega=pal(0, "llega"),
         s1=st(1), veinticinco=pal(1, "veinticinco"), ocho=pal(1, "ocho"), seguridad1=pal(1, "seguridad"), antes=pal(1, "antes"), veas=pal(1, "veas"),
         s2=st(2), quitan=pal(2, "quitan"), mil2=pal(2, "mil"), hacienda2=pal(2, "hacienda"), retiene=pal(2, "retiene"), quinientos=pal(2, "quinientos"),
         s3=st(3), diecinueve=pal(3, "diecinueve"), unos=pal(3, "unos"),
         s4=st(4), sesenta=pal(4, "sesenta"), eso4=pal(4, "eso"), pension=pal(4, "pensión"), paro=pal(4, "paro"),
         s5=st(5), justo=pal(5, "justo"), demasiado=pal(5, "demasiado"), uno5=pal(5, "uno"), dos5=pal(5, "dos"), sigueme=pal(5, "sígueme"), factura=pal(5, "factura"))
FIN = S[-1]["start"] + S[-1]["dur"]
INI = [st(k) - 0.12 for k in range(1, 6)]
ev = [(0.0, "lib:impact/hit-fast-exciting", 0.45), (0.05, "lib:transition/whoosh-fast", 0.3),
      (T["treinta"] - 0.05, "lib:impact/bass-hit-short", 0.5), (T["cuanto"] - 0.1, "lib:ui/ui-message-pop", 0.4), (T["cuanto"] + 0.08, "lib:ui/ui-message-pop", 0.35), (T["cuanto"] + 0.26, "lib:ui/ui-message-pop", 0.35)]
ev += [(t, "lib:paper/paper-page-turn", 0.55) for t in INI]                                   # pasar de viñeta
ev += [(T["veinticinco"] - 0.12, "lib:ui/ui-tone-quick", 0.35), (T["ocho"] - 0.12, "lib:impact/hit-blow", 0.55), (T["seguridad1"] - 0.35, "lib:mech/mech-tech-movement", 0.4),
       (T["seguridad1"] + 0.1, "lib:mech/gear-lock-metallic", 0.45), (T["seguridad1"] + 0.4, "lib:transition/swoosh-slow", 0.35), (T["antes"] - 0.05, "lib:impact/hit-weak", 0.55)]
ev += [(T["quitan"] - 0.3, "lib:mech/mech-tech-movement", 0.35), (T["mil2"] - 0.05, "lib:mech/gear-lock-metallic", 0.45), (T["mil2"] + 0.15, "lib:transition/swoosh-quick", 0.3),
       (T["hacienda2"] - 0.3, "lib:mech/mech-tech-movement", 0.4), (T["retiene"] - 0.05, "lib:mech/gear-lock-metallic", 0.5), (T["retiene"] + 0.3, "lib:transition/swoosh-slow", 0.35),
       (T["quinientos"] - 0.35, "lib:impact/impact-zoom-quick", 0.55)]
ev += [(T["s3"] - 0.05, "lib:paper/paper-slide", 0.35), (T["diecinueve"] - 0.12, "lib:impact/impact-zoom-quick", 0.55), (T["diecinueve"] + 0.05, "lib:light/shimmer-sparkle-sweep", 0.3),
       (T["unos"] - 0.2, "lib:ui/ui-message-pop", 0.4)]
ev += [(T["s4"] - 0.05, "lib:ui/ui-popup-dry", 0.35), (T["sesenta"] - 0.25, "lib:paper/paper-slide", 0.45), (T["sesenta"] - 0.05, "lib:impact/bass-hit-short", 0.55),
       (T["sesenta"] + 0.3, "lib:ui/ui-message-pop", 0.35), (T["sesenta"] + 0.65, "lib:ui/ui-message-pop", 0.35), (T["eso4"] - 0.1, "lib:ui/ui-tone-quick", 0.3),
       (T["pension"] - 0.15, "lib:ui/ui-message-pop", 0.4), (T["paro"] - 0.15, "lib:ui/ui-message-pop", 0.4)]
ev += [(T["s5"] - 0.05, "lib:transition/whoosh-swirl", 0.4), (T["justo"] - 0.05, "lib:ui/ui-message-pop", 0.35), (T["demasiado"] - 0.05, "lib:ui/ui-message-pop", 0.35),
       (T["uno5"] - 0.05, "lib:ui/switch-click-quick", 0.5), (T["dos5"] - 0.05, "lib:ui/switch-click-quick", 0.5), (T["sigueme"] - 0.15, "lib:paper/paper-slide", 0.4),
       (T["factura"] - 0.15, "lib:ui/ui-select-modern", 0.4), (FIN - 1.15, "lib:ui/ui-message-pop", 0.5), (FIN - 0.45, "lib:ui/switch-click-quick", 0.7), (FIN - 0.3, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=94, style="upbeat", seed=123, sfx_gain=0.24)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
