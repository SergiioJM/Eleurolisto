"""Voz de ElevenLabs (Juanjo, eleven_v4) -> voice.wav + timings.json con los tiempos EXACTOS de Scribe (words.json).
Acorta las pausas largas (> MIN -> KEEP), abre los silencios dramáticos (antes de «ocho euros» y antes de «dos») y acelera un poco
(atempo, sin cambiar el tono).   python3 preparar_voz.py [tempo]"""
import json, os, subprocess, sys, tempfile, numpy as np, soundfile as sf

SRC, WJ, TMP = "voz_original.mp3", "words.json", tempfile.mkdtemp()
WORDS = json.load(open(WJ))["words"]
LEAD, TEMPO, KEEP, MIN = 0.1, float(sys.argv[1]) if len(sys.argv) > 1 else 1.2, 0.11, 0.13
COLA = 0.96  # segundos finales (antes del tempo): firma y bucle
VOZ = "ElevenLabs · Juanjo (30jLfQdV8RTduXvosh02, eleven_v4)"
# dónde acaba la pausa en la toma -> cuánto dura (antes del tempo)
ESPECIAL = {"¿Cuánto": (3.0006, 0.13), "ocho…": (4.773, 0.20), "o veinte": (5.5719, 0.17), "Los ingredientes": (6.7983, 0.19), "cinco": (8.1062, 0.12), "Hacienda": (9.2701, 0.17), "El local": (11.315, 0.18),
            "Y el trozo": (14.202, 0.19), "es para": (15.8466, 0.18), "Le quedan": (17.586, 0.20), "ocho": (18.2405, 0.46), "¡Pero": (19.3335, 0.84), "De media": (20.1848, 0.15),
            "dos.": (23.4349, 0.50), "¿Tú": (24.4257, 0.86), "Comenta": (26.852, 0.14), "Y sígueme": (28.5156, 0.17), "el próximo": (29.3905, 0.12)}
frases = [["Tu", "veinte?"], ["Los", "medio."], ["Hacienda", "trozo."], ["El", "otro."], ["Y", "amasa."], ["Le", "euros."], ["¡Pero", "dos."], ["¿Tú,", "dos."], ["Y", "propósito."]]
full, cut = os.path.join(TMP, "full.wav"), os.path.join(TMP, "cut.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", SRC, "-ac", "1", "-ar", "44100", full], check=True)
x, sr = sf.read(full)
out = subprocess.run(["ffmpeg", "-hide_banner", "-i", full, "-af", "silencedetect=noise=-35dB:d=0.1", "-f", "null", "-"], capture_output=True, text=True).stderr
ss = [float(l.split("silence_start: ")[1].split()[0]) for l in out.splitlines() if "silence_start" in l]
se = [float(l.split("silence_end: ")[1].split()[0]) for l in out.splitlines() if "silence_end" in l]
P = []  # (inicio, fin, cuánto queda)
usadas = set()
for a, b in zip(ss, se):
    e = [(n, d) for n, (t, d) in ESPECIAL.items() if abs(t - b) < 0.06]
    if e: P.append((a, b, e[0][1])); usadas.add(e[0][0])
    elif b - a > MIN and b < 31.5: P.append((a, b, KEEP))
assert usadas == set(ESPECIAL), set(ESPECIAL) - usadas
f, piezas, pos = int(0.012 * sr), [], 0.0
def trozo(p, q):
    s = x[int(p * sr):int(q * sr)].copy(); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f); return s
for a, b, d in P:  # se conservan 60 ms de aire a cada lado y el resto se rellena o se quita
    m = min(0.06, (b - a) / 2.2, d / 2); piezas += [trozo(pos, a + m), np.zeros(int((d - 2 * m) * sr))]; pos = b - m
piezas.append(trozo(pos, len(x) / sr))
y = np.concatenate([np.zeros(int(LEAD * TEMPO * sr))] + piezas + [np.zeros(int(COLA * sr))]); sf.write(cut, y, sr)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", cut, "-af", f"atempo={TEMPO}", "voice.wav"], check=True)
def mapa(t):
    q = t
    for a, b, d in P:
        if t >= b - 0.05: q += d - (b - a)
        elif t > a: q += (t - a) * (d / (b - a) - 1)
    return round((q + LEAD * TEMPO) / TEMPO, 3)
ws = [w for w in WORDS if w["type"] == "word"]
# Scribe alarga las palabras dentro del silencio y a veces las empieza un pelín tarde: el fin se recorta al inicio de la pausa y el inicio se pega al final de la pausa
for w in ws:
    for a, b, d in P:
        if w["start"] < a < w["end"]: w["end"] = a + 0.03
        if a < w["start"] < b + 0.09 and w["start"] > b - 0.12: w["start"] = b
segs, i = [], 0
for k, (ini, fin) in enumerate(frases):
    j = i
    while ws[j]["text"] != fin: j += 1
    grupo = ws[i:j + 1]; i = j + 1
    assert grupo[0]["text"] == ini, (grupo[0]["text"], ini)
    st, en = mapa(grupo[0]["start"]), mapa(grupo[-1]["end"])
    segs.append({"i": k, "start": st, "dur": round(en - st, 3), "text": " ".join(w["text"] for w in grupo),
                 "words": [{"w": w["text"], "start": mapa(w["start"]), "end": mapa(w["end"])} for w in grupo]})
guion = " ".join(open("guion.txt").read().split())
assert " ".join(s["text"] for s in segs) == guion, "la toma no coincide con el guion"
total = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", "voice.wav"], capture_output=True, text=True).stdout)
total = round(total * 30) / 30
json.dump({"total": round(total, 4), "voz": VOZ, "segments": segs}, open("timings.json", "w"), ensure_ascii=False, indent=1)
for s in segs: print(" ".join(f'{w["w"]}@{w["start"]:.2f}-{w["end"]:.2f}' for w in s["words"]))
print("total", round(total, 3), "fin voz", segs[-1]["words"][-1]["end"], "pausas", len(P), "· texto = guion")
