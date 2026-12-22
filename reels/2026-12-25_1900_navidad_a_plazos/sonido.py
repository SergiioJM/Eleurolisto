"""Música baja (chill 90 bpm) + efectos sincronizados + voz ElevenLabs Lucía (voice.wav) para
«¿Tu Navidad a plazos… o la bolsa?» («¿X o la bolsa?» #7; look R3 ilustración en plano de corte). Atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(pagar0=pal(0, "pagar"), treinta0=pal(0, "treinta"), s1=st(1), ochocientos=pal(1, "ochocientos"), dieciocho=pal(1, "dieciocho"), persona=pal(1, "persona"),
         s2=st(2), revolving2=pal(2, "revolving"), veintidos2=pal(2, "veintidós"), treinta2=pal(2, "treinta"),
         s3=st(3), cuotas=pal(3, "cuotas"), mil=pal(3, "mil"), cien=pal(3, "cien"), casi=pal(3, "casi"), trescientos=pal(3, "trescientos"), intereses=pal(3, "intereses"),
         s4=st(4), tres=pal(4, "tres"), cuatro=pal(4, "cuatro"), revolving4=pal(4, "revolving"), veintidos4=pal(4, "veintidós"),
         s5=st(5), bolsa5=pal(5, "bolsa"), nueve=pal(5, "nueve"), s6=st(6), contado=pal(6, "contado"), plazos6=pal(6, "plazos"),
         uno=pal(6, "uno"), dos6=pal(6, "dos"), sigueme=pal(6, "sígueme"), comisiones=pal(6, "comisiones"))
FIN = S[-1]["start"] + S[-1]["dur"]
ev = [(0.0, "lib:impact/hit-fast-exciting", 0.45), (0.05, "lib:ui/ui-message-pop", 0.3),
      (T["pagar0"] - 0.1, "lib:transition/swoosh-quick", 0.3), (T["treinta0"] - 0.05, "lib:impact/bass-hit-short", 0.55),
      (T["s1"] - 0.1, "lib:transition/air-woosh-quick", 0.35), (T["ochocientos"] - 0.15, "lib:paper/paper-slide", 0.35), (T["dieciocho"], "lib:ui/chime-crystal", 0.3),
      (T["persona"], "lib:ui/ui-popup-dry", 0.35),
      (T["s2"] - 0.1, "lib:transition/air-woosh-quick", 0.35), (T["revolving2"] - 0.1, "lib:paper/paper-slide", 0.4), (T["veintidos2"] - 0.05, "lib:impact/impact-zoom-quick", 0.5),
      (T["treinta2"] - 0.1, "lib:ui/ui-message-pop", 0.4),
      (T["s3"] - 0.1, "lib:transition/whoosh-swirl", 0.35)]
k = T["s3"]
while k < T["cien"] + 0.2:   # las hojas del calendario pasan con las cuotas
    ev.append((k, "lib:counter/clock-tick-single", 0.12)); k += 0.14
ev += [(T["cien"] + 0.05, "lib:impact/bass-hit-short", 0.5), (T["casi"] - 0.1, "lib:ui/ui-popup-dry", 0.4), (T["trescientos"], "lib:impact/impact-zoom-quick", 0.5),
       (T["intereses"] + 0.05, "lib:paper/paper-staple", 0.5),
       (T["s4"] - 0.1, "lib:transition/whoosh-swirl", 0.35), (T["tres"] - 0.05, "lib:ui/ui-message-pop", 0.35), (T["revolving4"] - 0.05, "lib:ui/ui-tone-quick", 0.35),
       (T["veintidos4"], "lib:impact/bass-hit-short", 0.55), (T["veintidos4"] + 0.1, "lib:paper/paper-staple", 0.4),
       (T["bolsa5"] - 0.05, "lib:ui/ui-message-pop", 0.4), (T["nueve"], "lib:paper/paper-staple", 0.5),
       (T["s6"] - 0.1, "lib:transition/whoosh-swirl", 0.4), (T["contado"] - 0.1, "lib:ui/ui-message-pop", 0.35), (T["plazos6"] - 0.1, "lib:ui/ui-message-pop", 0.35),
       (T["uno"] - 0.05, "lib:ui/switch-click-quick", 0.5), (T["dos6"] - 0.05, "lib:ui/switch-click-quick", 0.5), (T["sigueme"] - 0.15, "lib:paper/paper-slide", 0.4),
       (T["comisiones"] - 0.15, "lib:ui/ui-select-modern", 0.4), (FIN - 1.15, "lib:ui/ui-message-pop", 0.5), (FIN - 0.45, "lib:ui/switch-click-quick", 0.7), (FIN - 0.3, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=90, style="chill", seed=1225, sfx_gain=0.24)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
