"""Voz de ElevenLabs (Lucía, eleven_v4) -> voice.wav + timings.json con los tiempos EXACTOS de Scribe (words.json).
Acorta las pausas largas (> MIN -> KEEP), alarga los silencios dramáticos (antes de «cero euros», antes y después de «cuarenta y cuatro mil»,
antes de «casi nada») y acelera un poco (atempo, sin cambiar el tono).   python3 preparar_voz.py [tempo]"""
import json, os, subprocess, sys, tempfile, numpy as np, soundfile as sf

SRC, WJ, TMP = "voz_original.mp3", "words.json", tempfile.mkdtemp()
WORDS = json.load(open(WJ))["words"]
LEAD, TEMPO, KEEP, MIN = 0.16, float(sys.argv[1]) if len(sys.argv) > 1 else 1.13, 0.20, 0.25
VOZ = "ElevenLabs · Lucía (s4NXWwstm4IwAI2dMQ6M, eleven_v4)"
# fin de la pausa en la toma -> cuánto dura (antes del tempo)
ESPECIAL = {"para": (4.998, 0.30), "en sevilla": (7.166, 0.30), "cero": (8.915, 0.62), "tras 0 €": (10.033, 0.86), "más de": (11.033, 0.80), "tras 44.430": (13.095, 1.20),
            "hermano": (17.566, 0.34), "casi": (24.865, 0.40), "tras nada": (25.968, 0.86), "y sígueme": (29.305, 0.30)}
frases = [["Heredas", "tía?"], ["Para", "mismo."], ["En", "euros."], ["¿El", "mil."], ["Y", "vender."], ["¿Y", "nada."], ["¿Justo", "dos."], ["Y", "mínimo."]]
full, cut = os.path.join(TMP, "full.wav"), os.path.join(TMP, "cut.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", SRC, "-ac", "1", "-ar", "44100", full], check=True)
x, sr = sf.read(full)
out = subprocess.run(["ffmpeg", "-hide_banner", "-i", full, "-af", "silencedetect=noise=-35dB:d=0.1", "-f", "null", "-"], capture_output=True, text=True).stderr
ss = [float(l.split("silence_start: ")[1].split()[0]) for l in out.splitlines() if "silence_start" in l]
se = [float(l.split("silence_end: ")[1].split()[0]) for l in out.splitlines() if "silence_end" in l]
P = []  # (inicio, fin, cuánto queda)
for a, b in zip(ss, se):
    e = [d for t, d in ESPECIAL.values() if abs(t - b) < 0.06]
    if e: P.append((a, b, e[0]))
    elif b - a > MIN and b < 32.0: P.append((a, b, KEEP))
f, piezas, pos = int(0.012 * sr), [], 0.0
def trozo(p, q):
    s = x[int(p * sr):int(q * sr)].copy(); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f); return s
for a, b, d in P:  # se conservan 60 ms de aire a cada lado y el resto se rellena o se quita
    m = min(0.06, (b - a) / 2.2, d / 2); piezas += [trozo(pos, a + m), np.zeros(int((d - 2 * m) * sr))]; pos = b - m
piezas.append(trozo(pos, len(x) / sr))
y = np.concatenate([np.zeros(int(LEAD * TEMPO * sr))] + piezas + [np.zeros(int(1.25 * sr))]); sf.write(cut, y, sr)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", cut, "-af", f"atempo={TEMPO}", "voice.wav"], check=True)
def mapa(t):
    q = t
    for a, b, d in P:
        if t >= b - 0.05: q += d - (b - a)
        elif t > a: q += (t - a) * (d / (b - a) - 1)
    return round((q + LEAD * TEMPO) / TEMPO, 3)
ws = [w for w in WORDS if w["type"] == "word"]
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
