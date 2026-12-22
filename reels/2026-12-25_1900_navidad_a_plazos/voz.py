"""Voz ElevenLabs Lucía (eleven_v4, 1 toma, 572 caracteres) -> voice.wav + timings.json.
Tiempos EXACTOS de palabra que devuelve la generación (no hace falta Scribe); la voz se acelera ×1,22
(atempo, sin cambiar el tono) para dejar el reel en ~33 s, y los tiempos se escalan igual."""
import json, subprocess, sys
SRC = sys.argv[1] if len(sys.argv) > 1 else "/tmp/claude-0/voz_lucia.mp3"
TEMPO, LEAD, TAIL = 1.22, 0.25, 0.85
W = [("¿Pagas",0,.32),("la",.36,.4),("Navidad",.48,.8),("a",.84,.88),("plazos?",.96,1.68),("Igual",1.92,2.24),("la",2.28,2.32),("acabas",2.4,2.64),("de",2.72,2.8),("pagar…",2.88,3.6),
     ("en",3.68,3.84),("dos",3.92,4),("mil",4.08,4.16),("treinta.",4.24,5.2),
     ("Pensamos",5.24,5.6),("gastar",5.68,6),("unos",6.08,6.4),("ochocientos",6.56,7.2),("dieciocho",7.28,7.68),("euros",7.76,8.08),("por",8.16,8.24),("persona,",8.32,8.88),
     ("según",8.96,9.12),("la",9.2,9.28),("OCU.",9.44,10.2),
     ("Pásalo",10.48,10.88),("a",10.92,10.96),("una",11.04,11.12),("revolving",11.2,11.68),("al",11.72,11.76),("veintidós",11.84,12.16),("por",12.24,12.4),("ciento,",12.48,13.04),
     ("a",13.12,13.2),("treinta",13.24,13.44),("euros",13.52,13.76),("al",13.84,13.92),("mes.",14.04,14.56),
     ("Treinta",14.6,14.8),("y",14.84,14.88),("siete",14.96,15.12),("cuotas:",15.2,15.92),("unos",16.08,16.24),("mil",16.48,16.56),("cien",16.72,16.88),("euros.",16.96,17.68),
     ("Casi",17.76,17.92),("trescientos,",18,19.04),("de",19.08,19.12),("intereses.",19.28,20.08),
     ("Tus",20.32,20.48),("ahorros",20.56,20.88),("ganan",20.92,21.2),("un",21.24,21.28),("tres",21.44,21.76),("o",21.84,21.92),("un",22,22.08),("cuatro",22.16,22.4),("por",22.48,22.64),
     ("ciento…",22.747,23.36),("y",23.4,23.44),("la",23.48,23.52),("revolving",23.6,24.08),("te",24.16,24.24),("cobra",24.32,24.56),("un",24.72,24.8),("veintidós.",24.88,25.92),
     ("Ni",25.96,26),("la",26.08,26.16),("bolsa",26.24,26.56),("da",26.64,26.72),("eso:",26.88,27.44),("el",27.48,27.52),("índice",27.6,27.84),("mundial,",27.92,28.48),("de",28.52,28.56),
     ("media,",28.64,29.12),("menos",29.2,29.44),("de",29.52,29.56),("un",29.6,29.68),("nueve",29.76,29.92),("por",30,30.16),("ciento.",30.24,30.84),
     ("¿Al",31.12,31.2),("contado",31.28,31.76),("o",31.92,32),("a",32.04,32.08),("plazos?",32.16,32.64),("Comenta",32.96,33.36),("uno",33.52,33.76),("o",33.92,34),("dos.",34.08,34.72),
     ("Y",34.76,34.8),("sígueme:",34.88,35.68),("el",35.76,35.84),("próximo,",35.88,36.64),("¿las",36.693,36.8),("comisiones",36.88,37.32),("de",37.36,37.44),("tu",37.48,37.52),
     ("banco…",37.6,38.32),("o",38.36,38.4),("la",38.48,38.52),("bolsa?",38.56,39.28)]
CORTES = [0, 14, 25, 38, 50, 67, 83, len(W)]  # primera palabra de cada frase
f = lambda s: round(LEAD + s / TEMPO, 3)
segs = []
for i in range(7):
    ws = W[CORTES[i]:CORTES[i + 1]]
    words = [{"w": w, "start": f(a), "end": f(b)} for w, a, b in ws]
    segs.append({"i": i, "start": words[0]["start"], "dur": round(words[-1]["end"] - words[0]["start"], 3), "text": " ".join(w for w, _, _ in ws), "words": words})
total = round(f(W[-1][2]) + TAIL, 3)
json.dump({"total": total, "voz": "ElevenLabs Lucía (eleven_v4), ×1,22", "segments": segs}, open("timings.json", "w"), ensure_ascii=False, indent=1)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", SRC, "-af", f"atempo={TEMPO},adelay={int(LEAD*1000)}:all=1,apad=pad_dur={TAIL+0.3},aresample=44100",
                "-t", str(total), "-ac", "1", "voice.wav"], check=True)
print("total", total)
for s in segs: print(s["start"], s["dur"], s["text"])
