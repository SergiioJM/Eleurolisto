"""Música baja (lofi 96 bpm, de cocina) + efectos sincronizados + voz local v1 (voice.wav) para
«¿Cuánto dinero tiras a la basura?» («¿X o la bolsa?» #5; look R3 ilustración en plano de corte). Atado a timings.json."""
import json, re, subprocess, sys
sys.path.insert(0, "../../toolkit/escena3d")
from audio import mezclar

TIM = json.load(open("timings.json")); S = TIM["segments"]
limpia = lambda w: re.sub(r"[¿?¡!.,:;…“”«»]", "", w.lower())
st = lambda i: S[i]["start"]
def pal(i, f, n=0):
    ws = [w["start"] for w in S[i]["words"] if limpia(w["w"]) == f]
    return ws[n] if len(ws) > n else ws[0]
T = dict(basura0=pal(0, "basura"), veinticuatro=pal(1, "veinticuatro"), kilos=pal(1, "kilos"), ocho=pal(1, "ocho"), uso=pal(1, "usó"),
         setenta=pal(2, "setenta"), persona=pal(2, "persona"), casa=pal(2, "casa"), doscientos2=pal(2, "doscientos"), ano2=pal(2, "año"),
         diez3=pal(3, "diez"), euros3=pal(3, "euros"), basura3=pal(3, "basura"), letras=pal(4, "letras"), tres4=pal(4, "tres"),
         unos4=pal(4, "unos"), doscientos4=pal(4, "doscientos"), inflacion=pal(5, "inflación"), cuatro5=pal(5, "cuatro"), gana=pal(5, "gana"),
         lo5=pal(5, "lo"), pierdes=pal(5, "pierdes"), tu=pal(6, "tú"), comenta=pal(6, "comenta"), uno=pal(6, "uno"), dos6=pal(6, "dos"),
         sigueme=pal(6, "sígueme"))
FIN = S[-1]["start"] + S[-1]["dur"]
marca = lambda j: T["ocho"] - 0.05 + (T["uso"] + 0.1 - T["ocho"] + 0.05) * j / 7
vuelo = lambda j: st(2) - 0.1 + j * 0.42
ev = [(0.0, "lib:transition/air-woosh-quick", 0.45), (0.1, "lib:paper/paper-slide", 0.25),        # Listo aleja el plátano pocho
      (T["basura0"] - 0.05, "lib:impact/bass-hit-short", 0.55)]
ev += [(st(1) - 0.2, "lib:transition/swoosh-slow", 0.45), (T["veinticuatro"] - 0.05, "lib:counter/clock-knob-spin", 0.4),
       (T["kilos"], "lib:ui/ui-message-pop", 0.45)]
ev += [(marca(j), "lib:ui/ui-select-click", 0.25) for j in range(8)]                                   # 8 marcas «sin usar»
ev += [(T["ocho"] - 0.05, "lib:impact/impact-zoom-quick", 0.45)]
ev += [(vuelo(j) + 0.68, "lib:impact/hit-weak", 0.18) for j in range(8)]                               # cada alimento cae al cubo
ev += [(T["setenta"] - 0.1, "lib:counter/clock-knob-spin", 0.35), (T["persona"], "lib:ui/ui-success-soft", 0.35),
       (T["doscientos2"] - 0.1, "lib:counter/clock-knob-spin", 0.4), (T["ano2"], "lib:impact/hit-weak", 0.5)]
ev += [(st(3) - 0.2, "lib:transition/swoosh-quick", 0.45)]
t0, d = T["diez3"] - 0.1, T["euros3"] - T["diez3"] + 0.4
ev += [(t0 + d * i / 10 + 0.4, "lib:paper/paper-slide", 0.14) for i in range(0, 10, 2)]                # billetes al cubo
ev += [(T["basura3"] - 0.05, "lib:impact/bass-hit-short", 0.5)]
ev += [(st(4) - 0.2, "lib:transition/swoosh-slow", 0.45)]
ev += [(T["letras"] - 0.1 + i * 0.12, "lib:ui/ui-tone-quick", 0.15) for i in range(6)]                 # monedas por el tubo
ev += [(T["unos4"] - 0.1, "lib:counter/clock-knob-spin", 0.4), (T["doscientos4"] + 0.3, "lib:ui/ui-success-soft", 0.5),
       (T["doscientos4"] + 0.35, "lib:light/sparkle-touch", 0.35)]
ev += [(st(5) - 0.2, "lib:transition/swoosh-quick", 0.45), (T["inflacion"] - 0.2, "lib:ui/ui-popup-dry", 0.3),
       (T["cuatro5"] - 0.05, "lib:ui/ui-popup-dry", 0.35), (T["gana"] - 0.1, "lib:impact/bass-hit-short", 0.45),
       (T["lo5"] - 0.15, "lib:transition/swoosh-quick", 0.35), (T["pierdes"], "lib:ui/chime-crystal", 0.35)]
ev += [(st(6) - 0.2, "lib:transition/swoosh-slow", 0.45), (T["tu"] - 0.05, "lib:paper/paper-slide", 0.35),
       (T["comenta"] - 0.05, "lib:ui/ui-message-pop", 0.45), (T["uno"], "lib:ui/ui-select-click", 0.4), (T["dos6"], "lib:ui/ui-select-click", 0.4),
       (T["sigueme"] - 0.1, "lib:ui/ui-select-modern", 0.4),
       (FIN - 1.2, "lib:ui/ui-message-pop", 0.5), (FIN - 0.5, "lib:ui/switch-click-quick", 0.7), (FIN - 0.35, "lib:ui/chime-crystal", 0.45)]
mezclar("video_render.mp4", "video_sin_voz.mp4", TIM, ev, bpm=96, style="lofi", seed=161, sfx_gain=0.26)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "video_sin_voz.mp4", "-i", "voice.wav", "-filter_complex",
                "[1:a]aresample=44100,volume=1.0[v];[0:a][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "video.mp4"], check=True)
print("ok", len(ev), "efectos")
