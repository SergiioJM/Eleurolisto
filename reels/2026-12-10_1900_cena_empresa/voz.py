"""Voz local v1 (Hombre 1, Piper davefx) -> voice.wav + timings.json (0 créditos)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "¿Cuánto se lleva el restaurante de tu cena de empresa?",
    "Menú de cuarenta euros.",
    "Lo que te comes y te bebes le cuesta unos once.",
    "El resto se lo llevan Hacienda, camareros, cocina, el local y la luz.",
    "¿Y al dueño?",
    "Con suerte, casi tres euros por cabeza.",
    "¿Caro o justo? Comenta uno o dos. Y sígueme: el próximo, la discoteca en Nochevieja.",
]
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 0.86
voces.make(FR, ".", voz="v1", lead=0.25, gap=0.2, tail=1.3, length_scale=ls)
T = json.load(open("timings.json"))
T["voz"] = "local v1 (Hombre 1, Piper davefx)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
for s in T["segments"]:
    print(round(s["start"], 2), round(s["dur"], 2), s["text"])
