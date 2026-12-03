"""Música baja (upbeat, 104 bpm) + efectos de cómic sincronizados + voz local k_santa (voice.wav) para «Lo que se queda Hacienda» #2:
tu lleno de gasolina (look R9 cómic). Todo atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(gasolina=pal(0, "gasolina"), s1=st(1), litros=pal(1, "litros"), setenta=pal(1, "setenta"), euros1=pal(1, "euros"),
         s2=st(2), impuesto2=pal(2, "impuesto"), hidro=pal(2, "hidrocarburos"), catorce=pal(2, "catorce"),
         iva=pal(3, "iva"), veintiuno=pal(3, "veintiuno"), tambien=pal(3, "también"), trece=pal(3, "trece"),
         s4=st(4), veintiseis=pal(4, "veintiséis"), uno4=pal(4, "uno"), tres=pal(4, "tres"),
         s5=st(5), ojo=pal(5, "ojo"), veinte=pal(5, "veinte"), acaba=pal(5, "acaba"), prorroga=pal(5, "prórroga"), enero5=pal(5, "enero"),
         llevaria=pal(5, "llevaría"), treinta5=pal(5, "treinta", 1), medio=pal(5, "medio"),
         s6=st(6), comenta=pal(6, "comenta"), uno6=pal(6, "uno"), dos6=pal(6, "dos"), sigueme=pal(6, "sígueme"), proximo=pal(6, "próximo"))
FIN = S[-1]["start"] + S[-1]["dur"]
INI = [st(1) - 0.12, st(2) - 0.12, st(4) - 0.12, st(5) - 0.12, st(6) - 0.12]
ev = [(0.0, "lib:impact/hit-fast-exciting", 0.45), (0.05, "lib:transition/whoosh-fast", 0.3), (0.1, "lib:mech/mech-tech-movement", 0.35),
      (T["gasolina"], "lib:mech/gear-lock-metallic", 0.45)]
ev += [(t, "lib:paper/paper-page-turn", 0.55) for t in INI]                                   # pasar de viñeta
k = T["s1"]                                                                                  # el surtidor cuenta
while k < T["euros1"]:
    ev.append((k, "lib:counter/clock-tick-single", 0.16)); k += 0.12
ev += [(T["litros"] - 0.12, "lib:ui/ui-message-pop", 0.45), (T["setenta"] - 0.12, "lib:impact/impact-zoom-quick", 0.55), (T["euros1"], "lib:ui/chime-crystal", 0.3)]
ev += [(T["s2"] - 0.1, "lib:transition/swoosh-slow", 0.35), (T["impuesto2"] - 0.1, "lib:ui/ui-popup-dry", 0.4), (T["hidro"] - 0.2, "lib:mech/mech-tech-movement", 0.4),
       (T["catorce"] - 0.1, "lib:mech/gear-lock-metallic", 0.5), (T["catorce"] + 0.2, "lib:ui/ui-message-pop", 0.35),
       (T["iva"] - 0.05, "lib:ui/ui-popup-dry", 0.4), (T["veintiuno"] - 0.1, "lib:ui/ui-message-pop", 0.4), (T["tambien"] - 0.05, "lib:impact/hit-blow", 0.65),
       (T["trece"] - 0.12, "lib:impact/bass-hit-short", 0.55), (T["trece"] + 0.4, "lib:transition/swoosh-quick", 0.35)]
ev += [(T["s4"] - 0.1, "lib:paper/paper-slide", 0.45), (T["veintiseis"] - 0.08, "lib:impact/impact-zoom-quick", 0.6),
       (T["uno4"] - 0.15, "lib:ui/ui-tone-quick", 0.3), (T["uno4"] - 0.05, "lib:ui/ui-tone-quick", 0.3), (T["uno4"] + 0.05, "lib:ui/ui-tone-quick", 0.3),
       (T["tres"] - 0.05, "lib:impact/hit-weak", 0.5)]
ev += [(T["s5"] - 0.05, "lib:ui/ui-popup-dry", 0.45), (T["veinte"] - 0.12, "lib:ui/ui-message-pop", 0.45), (T["acaba"] - 0.1, "lib:transition/swoosh-quick", 0.4),
       (T["prorroga"] - 0.1, "lib:impact/hit-blow", 0.6), (T["enero5"] - 0.2, "lib:paper/paper-page-turn", 0.55),
       (T["llevaria"] - 0.1, "lib:mech/mech-tech-movement", 0.4), (T["treinta5"] - 0.1, "lib:impact/bass-hit-short", 0.6), (T["medio"] - 0.1, "lib:mech/gear-lock-metallic", 0.5)]
ev += [(T["s6"] - 0.05, "lib:transition/whoosh-swirl", 0.4), (T["comenta"] - 0.05, "lib:ui/ui-message-pop", 0.4), (T["uno6"] - 0.05, "lib:ui/switch-click-quick", 0.5),
       (T["dos6"] - 0.05, "lib:ui/switch-click-quick", 0.5), (T["sigueme"] - 0.15, "lib:paper/paper-slide", 0.4), (T["proximo"] + 0.05, "lib:ui/ui-select-modern", 0.4),
       (FIN - 1.15, "lib:ui/ui-message-pop", 0.5), (FIN - 0.45, "lib:ui/switch-click-quick", 0.7), (FIN - 0.3, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=104, style="upbeat", seed=53, sfx_gain=0.24)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
