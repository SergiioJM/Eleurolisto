"""Voz local k_santa (Hombre 4, Kokoro em_santa) -> voice.wav + timings.json (0 créditos)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "¿Cuánto se lleva el bar de cada caña que te tomas?",
    "Pagas dos euros cincuenta. Primero, Hacienda: veintitrés céntimos de iva.",
    "La cerveza del barril, con el gas y el vaso limpio, le cuesta unos cuarenta y cinco.",
    "El camarero, setenta y tres. Y el local, la luz y lo demás, cincuenta.",
    "Al bar le quedan casi sesenta céntimos por caña... y aún le toca pagar sus impuestos.",
    "¿Te parece mucho o poco? Comenta uno o dos.",
    "Y sígueme: el próximo, ¿cuánto se lleva el que te vende el árbol de Navidad?",
]
MOSTRAR = {"iva.": "IVA."}
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 0.86
voces.make(FR, ".", voz="k_santa", lead=0.25, gap=0.2, tail=1.1, length_scale=ls)
T = json.load(open("timings.json"))
for s in T["segments"]:
    for w in s["words"]:
        w["w"] = MOSTRAR.get(w["w"], w["w"])
    s["text"] = " ".join(w["w"] for w in s["words"])
T["voz"] = "local k_santa (Hombre 4, Kokoro em_santa)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
