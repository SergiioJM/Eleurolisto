"""Voz local k_santa (Hombre 4, Kokoro em_santa) -> voice.wav + timings.json (0 créditos)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "Tu entrada de cine, siete euros. ¿Cuánto se lleva el cine?",
    "Quita el IVA, los derechos de autor… y la distribuidora de la peli, casi la mitad.",
    "A la sala le llegan tres euros con treinta y siete.",
    "Y con eso paga local, sueldos y luz.",
    "Por eso vive de las palomitas: diez veces más caras que en una tienda.",
    "¿Caro o justo? Comenta uno o dos. Y sígueme: el próximo, la discoteca en Nochevieja.",
]
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 0.86
voces.make(FR, ".", voz="k_santa", lead=0.25, gap=0.16, tail=1.1, length_scale=ls)
T = json.load(open("timings.json"))
T["voz"] = "local k_santa (Hombre 4, Kokoro em_santa)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
for s in T["segments"]:
    print(round(s["start"], 2), round(s["dur"], 2), s["text"])
