"""Voz local k_santa (Hombre 4, Kokoro em_santa) -> voice.wav + timings.json (0 créditos).
Las palabras que la voz lee 'a la española' se muestran bien escritas en los subtítulos (MOSTRAR)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "¿Cuánto se queda Hacienda de tu lleno de gasolina?",
    "Cincuenta litros: unos setenta y cuatro euros.",
    "Primero, el impuesto de hidrocarburos: casi catorce euros.",
    "Y encima, el iva del veintiuno por ciento, también sobre ese impuesto: casi trece más.",
    "Veintiséis euros: más de uno de cada tres, para Hacienda.",
    "Y ojo: la rebaja de veinte céntimos acaba el treinta y uno de diciembre. Sin prórroga, en enero, Hacienda se llevaría treinta y ocho y medio.",
    "¿Llenas antes de enero? Comenta uno o dos. Y sígueme: el próximo, ¿cuánto se lleva el que te vende el árbol de Navidad?",
]
MOSTRAR = {"iva": "IVA"}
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
