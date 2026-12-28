"""Voz de ElevenLabs (Mateo, eleven_v4) -> voice.wav + timings.json con los tiempos EXACTOS por palabra (words.json).
Acorta las pausas largas (> 0,27 s -> 0,20 s), acelera un poco (atempo, sin cambiar el tono) e INSERTA una pausa después de «esperó…»
para que quepan las campanadas y «¡dieciocho Nocheviejas!» caiga como remate. Uso: python3 preparar_voz.py [tempo] [pausa_s]"""
import json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf

SRC, WJ = "voz_original.mp3", "words.json"
WORDS = json.load(open(WJ))["words"]
TEMPO = float(sys.argv[1]) if len(sys.argv) > 1 else 1.18
PAUSA = float(sys.argv[2]) if len(sys.argv) > 2 else 1.30          # s de silencio YA en el tiempo final, tras «esperó…»
LEAD, KEEP, MIN, COLA = 0.12, 0.20, 0.27, 1.2                       # entradilla, lo que queda de cada pausa, pausa mínima que se recorta, cola
VOZ = "ElevenLabs · Mateo (gpMzl7dbkfC9dIxAqQZT, eleven_v4)"
frases = [["Tienes", "aguantas?"], ["Pasó", "semanas."], ["Quien", "más."], ["¿Entonces,", "¡Ojo!"], ["Quien", "suyo."], ["La", "dinero."], ["¿Tú", "aguantas."], ["Y", "mínimo."]]
T = tempfile.mkdtemp(); full, cut = os.path.join(T, "f.wav"), os.path.join(T, "c.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", SRC, "-ac", "1", "-ar", "44100", full], check=True)
x, sr = sf.read(full)
out = subprocess.run(["ffmpeg", "-hide_banner", "-i", full, "-af", "silencedetect=noise=-35dB:d=0.25", "-f", "null", "-"], capture_output=True, text=True).stderr
ss = [float(l.split("silence_start: ")[1].split()[0]) for l in out.splitlines() if "silence_start" in l]
se = [float(l.split("silence_end: ")[1].split()[0]) for l in out.splitlines() if "silence_end" in l]
cortes = [(a + KEEP / 2, b - KEEP / 2) for a, b in zip(ss, se) if b - a > MIN]
# dónde se mete la pausa: el punto más callado entre «esperó» y «¡dieciocho»
iE = next(i for i, w in enumerate(WORDS) if w["text"] == "esperó"); a0, b0 = WORDS[iE]["end"] - 0.06, WORDS[iE + 1]["start"] + 0.06
h = int(0.02 * sr); r = [(np.mean(x[k:k + h] ** 2), k / sr + 0.01) for k in range(int(a0 * sr), int(b0 * sr) - h, h // 4)]; CORTE = min(r)[1]
marcas = sorted([(a, b, 0.0) for a, b in cortes] + [(CORTE, CORTE, PAUSA * TEMPO)])
f, piezas, pos = int(0.01 * sr), [np.zeros(int(LEAD * TEMPO * sr))], 0.0
def trozo(a, b):
    p = x[int(a * sr):int(b * sr)].copy()
    if len(p) > 2 * f: p[:f] *= np.linspace(0, 1, f); p[-f:] *= np.linspace(1, 0, f)
    return p
for a, b, s in marcas: piezas += [trozo(pos, a), np.zeros(int(s * sr))]; pos = b
y = np.concatenate(piezas + [trozo(pos, len(x) / sr), np.zeros(int(COLA * sr))]); sf.write(cut, y, sr)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", cut, "-af", f"atempo={TEMPO}", "voice.wav"], check=True)
def mapa(t):
    q = t + LEAD * TEMPO
    for a, b, s in marcas:
        if s: q += s if t >= CORTE else 0
        elif t >= b: q -= b - a
        elif t > a: q -= t - a
    return round(q / TEMPO, 3)
segs, i = [], 0
for k, (ini, fin) in enumerate(frases):
    j = i
    while WORDS[j]["text"] != fin: j += 1
    g = WORDS[i:j + 1]; i = j + 1; assert g[0]["text"] == ini, (g[0]["text"], ini)
    st, en = mapa(g[0]["start"]), mapa(g[-1]["end"])
    segs.append({"i": k, "start": st, "dur": round(en - st, 3), "text": " ".join(w["text"] for w in g), "words": [{"w": w["text"], "start": mapa(w["start"]), "end": mapa(w["end"])} for w in g]})
assert i == len(WORDS); total = sf.info("voice.wav").duration
json.dump({"total": round(total, 3), "voz": VOZ, "tempo": TEMPO, "pausa": [mapa(CORTE - 0.001), mapa(CORTE)], "segments": segs}, open("timings.json", "w"), ensure_ascii=False, indent=1)
for s in segs: print(f'{s["start"]:6.2f} +{s["dur"]:5.2f}  ' + " ".join(f'{w["w"]}[{w["start"]:.2f}]' for w in s["words"]))
print("fin de la voz", segs[-1]["words"][-1]["end"], "total", round(total, 2), "cortes", len(cortes))
