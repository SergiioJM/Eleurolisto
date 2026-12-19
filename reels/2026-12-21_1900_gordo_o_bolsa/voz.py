"""Voz local k_santa (Hombre 4, Kokoro em_santa) -> voice.wav + timings.json (0 créditos)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "¿El Gordo… o la bolsa?",
    "Cada Navidad juegas veinte euros. Pero de lo que se vende, solo se reparte el setenta por ciento.",
    "O sea: de cada veinte euros, de media vuelven catorce… y de lo grande, Hacienda se queda su parte.",
    "En treinta Navidades: seiscientos euros jugados y, de media, unos cuatrocientos de vuelta.",
    "En un índice mundial, suponiendo un siete por ciento al año: casi mil novecientos.",
    "Eso sí: nunca te dará cuatrocientos mil euros de golpe… y hay años que cae.",
    "¿Ilusión o interés compuesto? Comenta uno o dos. Y sígueme.",
]
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 0.86
voces.make(FR, ".", voz="k_santa", lead=0.25, gap=0.16, tail=1.3, length_scale=ls)
T = json.load(open("timings.json"))
T["voz"] = "local k_santa (Hombre 4, Kokoro em_santa)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
for s in T["segments"]:
    print(round(s["start"], 2), round(s["dur"], 2), s["text"])
