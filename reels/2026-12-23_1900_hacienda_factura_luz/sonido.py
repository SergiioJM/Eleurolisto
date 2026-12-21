"""Música baja (upbeat) + efectos de cómic sincronizados + voz ElevenLabs Carmen (voice.wav) para «Lo que se queda Hacienda» #7:
¿cuánto se queda Hacienda de tu factura de la luz? (look R9 cómic). Todo atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(noventa=pal(0, "noventa"), cuanto=pal(0, "cuánto"), hacienda0=pal(0, "hacienda"),
         s1=st(1), luz1=pal(1, "luz"), setenta=pal(1, "setenta"), impuesto1=pal(1, "impuesto"), tres=pal(1, "tres"),
         s2=st(2), iva2=pal(2, "iva"), veintiuno=pal(2, "veintiuno"), todo=pal(2, "todo"), tambien=pal(2, "también"), ese=pal(2, "ese"), pagas=pal(2, "pagas"),
         s3=st(3), diecinueve=pal(3, "diecinueve"), mas3=pal(3, "más"), cinco=pal(3, "cinco"),
         s4=st(4), primavera=pal(4, "primavera"), siete=pal(4, "siete"), medio=pal(4, "medio"),
         s5=st(5), justo=pal(5, "justo"), demasiado=pal(5, "demasiado"), uno5=pal(5, "uno"), dos5=pal(5, "dos"), sigueme=pal(5, "sígueme"), dinero=pal(5, "dinero"))
FIN = S[-1]["start"] + S[-1]["dur"]
INI = [st(k) - 0.12 for k in range(1, 6)]
ev = [(0.0, "lib:impact/hit-fast-exciting", 0.45), (0.05, "lib:transition/whoosh-fast", 0.3),
      (T["noventa"] - 0.05, "lib:impact/bass-hit-short", 0.5), (T["cuanto"] - 0.1, "lib:ui/ui-message-pop", 0.4),
      (T["hacienda0"] - 0.35, "lib:mech/mech-tech-movement", 0.4), (T["hacienda0"] + 0.1, "lib:mech/gear-lock-metallic", 0.45)]
ev += [(t, "lib:paper/paper-page-turn", 0.55) for t in INI]                                   # pasar de viñeta
ev += [(T["luz1"] - 0.2, "lib:transition/whoosh-fast", 0.3), (T["luz1"] + 0.22, "lib:impact/hit-weak", 0.5), (T["setenta"] - 0.12, "lib:ui/ui-message-pop", 0.4),
       (T["impuesto1"] - 0.15, "lib:transition/swoosh-quick", 0.3), (T["impuesto1"] + 0.22, "lib:impact/hit-weak", 0.45), (T["tres"] - 0.12, "lib:impact/impact-zoom-quick", 0.5),
       (T["tres"] + 0.35, "lib:ui/ui-popup-dry", 0.35)]
ev += [(T["iva2"] - 0.2, "lib:transition/whoosh-fast", 0.35), (T["iva2"] + 0.25, "lib:impact/hit-blow", 0.55), (T["veintiuno"] - 0.1, "lib:ui/ui-message-pop", 0.4),
       (T["todo"] - 0.2, "lib:paper/paper-slide", 0.35), (T["tambien"] - 0.1, "lib:ui/ui-tone-quick", 0.35), (T["ese"] - 0.1, "lib:transition/swoosh-quick", 0.3),
       (T["pagas"] - 0.05, "lib:impact/bass-hit-short", 0.55)]
ev += [(T["s3"] - 0.1, "lib:mech/mech-tech-movement", 0.4), (T["diecinueve"] - 0.1, "lib:mech/gear-lock-metallic", 0.5), (T["diecinueve"] - 0.05, "lib:impact/impact-zoom-quick", 0.55),
       (T["diecinueve"] + 0.15, "lib:transition/swoosh-slow", 0.35), (T["mas3"] - 0.1, "lib:ui/ui-message-pop", 0.35)]
ev += [(T["mas3"] + m * 0.1, "lib:counter/clock-tick-single", 0.35) for m in range(5)] + [(T["cinco"], "lib:ui/ui-tone-quick", 0.35)]
ev += [(T["primavera"] - 0.2, "lib:paper/paper-slide", 0.4), (T["siete"] - 0.3, "lib:transition/swoosh-quick", 0.35), (T["siete"] + 0.1, "lib:ui/ui-message-pop", 0.4),
       (T["medio"] - 0.05, "lib:impact/bass-hit-short", 0.55)]
ev += [(T["s5"] - 0.05, "lib:transition/whoosh-swirl", 0.4), (T["justo"] - 0.05, "lib:ui/ui-message-pop", 0.35), (T["demasiado"] - 0.05, "lib:ui/ui-message-pop", 0.35),
       (T["uno5"] - 0.05, "lib:ui/switch-click-quick", 0.5), (T["dos5"] - 0.05, "lib:ui/switch-click-quick", 0.5), (T["sigueme"] - 0.15, "lib:paper/paper-slide", 0.4),
       (T["dinero"] - 0.15, "lib:ui/ui-select-modern", 0.4), (FIN - 1.15, "lib:ui/ui-message-pop", 0.5), (FIN - 0.45, "lib:ui/switch-click-quick", 0.7), (FIN - 0.3, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=94, style="upbeat", seed=127, sfx_gain=0.24)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
