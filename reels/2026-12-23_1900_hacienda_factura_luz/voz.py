"""Voz ElevenLabs Carmen (eleven_v4, 1 toma, 490 caracteres) -> voice.wav + timings.json.
Tiempos EXACTOS de palabra que devuelve la generación (no hace falta Scribe); la voz se acelera ×1,12
(atempo, sin cambiar el tono) para dejar el reel en ~32 s, y los tiempos se escalan igual."""
import json, subprocess, sys
SRC = sys.argv[1] if len(sys.argv) > 1 else "/tmp/claude-0/voz_carmen.mp3"
TEMPO, LEAD, TAIL = 1.12, 0.25, 0.9
W = [("Tu",0,.16),("factura",.28,.56),("de",.6,.64),("la",.72,.76),("luz:",.8,1.44),("noventa",1.52,1.84),("y",1.92,2),("un",2.04,2.08),("euros.",2.16,2.64),
     ("¿Cuánto",3.04,3.32),("se",3.36,3.44),("queda",3.52,3.68),("Hacienda?",3.72,4.24),
     ("Luz",4.8,5.04),("y",5.067,5.093),("potencia:",5.12,6),("setenta",6.08,6.4),("y",6.48,6.56),("uno.",6.64,7.2),("Encima,",7.36,7.92),("el",7.96,8),("impuesto",8.08,8.4),
     ("eléctrico:",8.48,9.28),("tres",9.36,9.44),("con",9.6,9.76),("sesenta.",9.88,10.8),
     ("Y",10.84,10.88),("el",10.92,10.96),("IVA",11.04,11.2),("del",11.28,11.36),("veintiuno",11.4,11.76),("por",11.84,12),("ciento",12.08,12.4),("va",12.56,12.64),("sobre",12.72,12.96),
     ("todo,",13.04,13.44),("también",13.48,14),("sobre",14.08,14.32),("ese",14.4,14.48),("impuesto:",14.56,15.44),("pagas",15.52,15.84),("impuesto",15.92,16.48),("sobre",16.64,16.88),("impuesto.",16.96,17.92),
     ("Total:",18.12,18.64),("diecinueve",18.76,19.2),("con",19.28,19.44),("cuarenta",19.52,19.96),("en",20.08,20.24),("cada",20.32,20.48),("recibo.",20.56,21.44),("Más",21.48,21.68),("de",21.8,21.92),
     ("uno",22,22.16),("de",22.24,22.32),("cada",22.4,22.56),("cinco",22.72,23.04),("euros.",23.12,24.08),
     ("En",24.16,24.24),("primavera,",24.32,24.88),("con",24.96,25.04),("el",25.08,25.12),("IVA",25.2,25.28),("rebajado,",25.36,26),("se",26.08,26.16),("llevaba",26.24,26.56),("siete",26.72,26.96),("y",27.04,27.08),("medio.",27.12,28),
     ("¿Justo",28.107,28.4),("o",28.64,28.72),("demasiado?",28.8,29.76),("Comenta",29.84,30.24),("uno",30.32,30.56),("o",30.64,30.72),("dos.",30.88,31.44),("Y",31.48,31.52),("sígueme:",31.6,32.32),
     ("el",32.4,32.56),("próximo,",32.6,33.28),("el",33.36,33.44),("dinero",33.52,33.84),("que",33.92,34),("le",34.04,34.08),("das",34.16,34.32),("a",34.36,34.4),("tu",34.48,34.56),("hijo.",34.6,35.12)]
CORTES = [0, 13, 26, 44, 58, 69, len(W)]  # primera palabra de cada frase
f = lambda s: round(LEAD + s / TEMPO, 3)
segs = []
for i in range(6):
    ws = W[CORTES[i]:CORTES[i + 1]]
    words = [{"w": w, "start": f(a), "end": f(b)} for w, a, b in ws]
    segs.append({"i": i, "start": words[0]["start"], "dur": round(words[-1]["end"] - words[0]["start"], 3), "text": " ".join(w for w, _, _ in ws), "words": words})
total = round(f(W[-1][2]) + TAIL, 3)
json.dump({"total": total, "voz": "ElevenLabs Carmen (eleven_v4), ×1,12", "segments": segs}, open("timings.json", "w"), ensure_ascii=False, indent=1)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", SRC, "-af", f"atempo={TEMPO},adelay={int(LEAD*1000)}:all=1,apad=pad_dur={TAIL+0.3},aresample=44100",
                "-t", str(total), "-ac", "1", "voice.wav"], check=True)
print("total", total, [s["text"][:22] for s in segs])
