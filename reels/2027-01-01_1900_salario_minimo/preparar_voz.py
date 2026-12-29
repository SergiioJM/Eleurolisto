"""Voz de ElevenLabs (Carmen, eleven_v4) -> voice.wav + timings.json con los tiempos EXACTOS de Scribe (words.json).
Cada pausa de la toma se rehace a medida (tabla PAUSA, en segundos ya acelerados): corta las largas y abre los silencios dramáticos
(antes de «Cero», donde pega la jefa, y antes de «mil ciento ochenta y ocho», donde la toma no respiraba). Acelera con atempo, sin cambiar el tono.
  python3 preparar_voz.py [tempo]"""
import json, os, subprocess, sys, tempfile, numpy as np, soundfile as sf

SRC, WJ, TMP = "voz_original.mp3", "words.json", tempfile.mkdtemp()
WORDS = json.load(open(WJ))["words"]
TEMPO = float(sys.argv[1]) if len(sys.argv) > 1 else 1.18
LEAD, COLA = 0.10, 0.80   # aire al principio y al final (cierre y bucle), ya acelerados
VOZ = "ElevenLabs · Carmen (iHGx33VgO2KQ1Fdw6noG, eleven_v4)"
# palabra anterior a la pausa (y cuál, si se repite) -> cuánto dura la pausa en el vídeo
PAUSA = {("mínimo:", 0): 0.13, ("euros.", 0): 0.20, ("año…", 0): 0.17, ("cero?", 0): 0.26, ("parte.", 0): 0.24, ("Hacienda?", 0): 0.76, ("Cero:", 0): 0.40,
         ("escudo.", 0): 0.36, ("llegan", 0): 0.27, ("ocho.", 0): 0.40, ("¡ojo!", 0): 0.26, ("más,", 0): 0.10, ("encoge:", 0): 0.28, ("subida,", 0): 0.14, ("mitad.", 0): 0.44,
         ("subirías?", 0): 0.18, ("uno", 0): 0.12, ("o", 1): 0.10, ("dos.", 0): 0.26, ("sígueme:", 0): 0.16, ("próximo,", 0): 0.14}
CORTE = {"llegan": 14.655}  # aquí la toma no paraba («lleganmil»): se corta en la unión de las dos palabras, con la n apagándose en 70 ms
FRASES = [["Te", "cero?"], ["La", "parte."], ["¿Y", "escudo."], ["Te", "ocho."], ["Pero,", "mitad."], ["¿Tú", "dos."], ["Y", "futbolista."]]
full, cut = os.path.join(TMP, "full.wav"), os.path.join(TMP, "cut.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", SRC, "-ac", "1", "-ar", "44100", full], check=True)
x, sr = sf.read(full)
# envolvente de 10 ms: el corte va en el valle de energía entre las dos palabras y el silencio es lo que baja de −35 dB alrededor
h = int(0.005 * sr); env = np.sqrt(np.convolve(x ** 2, np.ones(2 * h) / (2 * h), "same")); UM = 10 ** (-35 / 20)
ws = [w for w in WORDS if w["type"] == "word"]
P, vistos = [], {}
for i, w in enumerate(ws[:-1]):
    n = vistos.get(w["text"], 0); vistos[w["text"]] = n + 1
    if (w["text"], n) not in PAUSA: continue
    if w["text"] in CORTE: P.append([CORTE[w["text"]], CORTE[w["text"]], PAUSA[(w["text"], n)] * TEMPO, w["text"]]); continue
    a, b = int((w["end"] - 0.35) * sr), int((ws[i + 1]["start"] + 0.12) * sr); a = max(a, int((w["start"] + 0.06) * sr))
    zona = env[a:b]; c = a + int(np.argmin(np.convolve(zona, np.ones(441) / 441, "same") + 1e-6 * np.abs(np.arange(len(zona)) - len(zona) * 0.6) / len(zona)))
    i0 = i1 = c
    while i0 > a and env[i0] < UM: i0 -= 1
    while i1 < b and env[i1] < UM: i1 += 1
    P.append([i0 / sr, i1 / sr, PAUSA[(w["text"], n)] * TEMPO, w["text"]])
assert len(P) == len(PAUSA)
fin = len(x)
while env[fin - 1] < UM: fin -= 1
ini = 0
while env[ini] < UM: ini += 1
f = int(0.010 * sr); piezas, pos = [], max(0, ini / sr - 0.03)
MAPA0 = pos
def trozo(p, q):
    s = x[int(p * sr):int(q * sr)].copy(); g = int(0.07 * sr) if q in CORTE.values() else f; s[:f] *= np.linspace(0, 1, f); s[-g:] *= np.linspace(1, 0, g) ** 1.3; return s
for a, b, d, n in P:  # se conserva aire de verdad (120 ms de cola de la palabra, 50 ms antes de la siguiente); el resto, silencio
    m, r = min(0.12, (b - a) * 0.65, d * 0.65), min(0.05, (b - a) * 0.3, d * 0.3); piezas += [trozo(pos, a + m), np.zeros(max(0, int((d - m - r) * sr)))]; pos = b - r
piezas.append(trozo(pos, fin / sr + 0.05))
y = np.concatenate([np.zeros(int(LEAD * TEMPO * sr))] + piezas + [np.zeros(int(COLA * TEMPO * sr))]); sf.write(cut, y, sr)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", cut, "-af", f"atempo={TEMPO}", "voice.wav"], check=True)
def mapa(t):
    q = t - MAPA0
    for a, b, d, n in P:
        if t >= b - 0.03: q += d - (b - a)
        elif t > a: q += (t - a) * (d / max(1e-3, b - a) - 1)
    return round(max(0, q + LEAD * TEMPO) / TEMPO, 3)
for i, w in enumerate(ws):  # el fin de palabra de Scribe se alarga dentro del silencio y el principio a veces se adelanta: se ajustan al borde real de la pausa
    for a, b, d, n in P:
        if w["start"] < a < w["end"]: w["end"] = a + 0.02
        if a - 0.02 <= w["start"] < b and w["end"] > b: w["start"] = b
segs, i = [], 0
for k, (p0, p1) in enumerate(FRASES):
    j = i
    while ws[j]["text"] != p1: j += 1
    g = ws[i:j + 1]; i = j + 1; assert g[0]["text"] == p0, (g[0]["text"], p0)
    st, en = mapa(g[0]["start"]), mapa(g[-1]["end"])
    segs.append({"i": k, "start": st, "dur": round(en - st, 3), "text": " ".join(w["text"] for w in g), "words": [{"w": w["text"], "start": mapa(w["start"]), "end": mapa(w["end"])} for w in g]})
guion = " ".join(open("guion.txt").read().split())
assert " ".join(s["text"] for s in segs) == guion, "la toma no coincide con el guion"
total = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", "voice.wav"], capture_output=True, text=True).stdout)
total = round(total * 30) / 30
json.dump({"total": round(total, 4), "voz": VOZ, "segments": segs}, open("timings.json", "w"), ensure_ascii=False, indent=1)
for s in segs: print(" ".join(f'{w["w"]}@{w["start"]:.2f}-{w["end"]:.2f}' for w in s["words"]))
print("pausas de la toma:", [(n, round(a, 2), round(b, 2), round(b - a, 2)) for a, b, d, n in P])
print("total", round(total, 3), "fin voz", segs[-1]["words"][-1]["end"], "· texto = guion")
