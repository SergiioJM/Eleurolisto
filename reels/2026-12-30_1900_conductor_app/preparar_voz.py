"""Voz de ElevenLabs (Juanjo, eleven_v4) -> voice.wav + timings.json con los tiempos EXACTOS de Scribe (words.json).
Acorta las pausas largas (> MIN -> KEEP), abre los silencios dramáticos (antes y después de «Cero», antes de «Dieciséis euros» y después de «coche»)
y acelera un poco (atempo, sin cambiar el tono).   python3 preparar_voz.py [tempo]"""
import json, os, subprocess, sys, tempfile, numpy as np, soundfile as sf

SRC, WJ, TMP = "voz_original.mp3", "words.json", tempfile.mkdtemp()
WORDS = json.load(open(WJ))["words"]
LEAD, TEMPO, KEEP, MIN = 0.12, float(sys.argv[1]) if len(sys.argv) > 1 else 1.18, 0.17, 0.2
COLA = 1.02  # segundos finales (antes del tempo): firma y bucle
VOZ = "ElevenLabs · Juanjo (30jLfQdV8RTduXvosh02, eleven_v4)"
# fin de la pausa en la toma -> cuánto dura (antes del tempo)
ESPECIAL = {"¿Quién": (4.197, 0.30), "Hacienda": (7.6235, 0.36), "La app": (9.5356, 0.34), "¿El": (11.3979, 0.52), "Cero": (12.365, 0.62), "Por convenio": (13.0127, 0.86), "¿Y": (16.6564, 0.42),
            "Dieciséis": (17.5148, 0.64), "para la": (18.8076, 0.20), "¿Le": (20.3473, 1.84), "Comenta": (21.5332, 0.24), "Y sígueme": (23.2594, 0.30)}
frases = [["Tu", "app?"], ["Hacienda,", "mordisco."], ["¿El", "Cero."], ["Por", "otra."], ["¿Y", "coche."], ["¿Le", "dos."], ["Y", "ves."]]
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
    elif b - a > MIN and b < 26.5: P.append((a, b, KEEP))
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
# el fin de palabra de Scribe se alarga dentro del silencio: se recorta al inicio de la pausa
for w in ws:
    for a, b, d in P:
        if w["start"] < a < w["end"]: w["end"] = a + 0.03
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
