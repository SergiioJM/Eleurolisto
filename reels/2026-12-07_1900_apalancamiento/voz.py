"""Voz local k_santa (Hombre 4, Kokoro em_santa) -> voice.wav + timings.json (0 créditos)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "Más de siete de cada diez pierden dinero con esto... y las apps que lo venden están obligadas a avisarte.",
    "Es el apalancamiento: pones mil euros y operas como si fueran diez mil.",
    "Si el precio sube un diez por ciento, ganas mil: doblas tu dinero.",
    "Pero si baja solo un cinco por ciento, ya pierdes quinientos... y te cierran la operación.",
    "Eso sí: por ley, no puedes perder más de lo que pones.",
    "¿Lo probarías? Comenta uno, sí, o dos, ni loco. Y sígueme: cada día a las siete, el dinero detrás de lo que ves.",
]
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 0.86
voces.make(FR, ".", voz="k_santa", lead=0.25, gap=0.16, tail=1.1, length_scale=ls)
T = json.load(open("timings.json"))
for s in T["segments"]:
    s["text"] = " ".join(w["w"] for w in s["words"])
T["voz"] = "local k_santa (Hombre 4, Kokoro em_santa)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
for s in T["segments"]:
    print(round(s["start"], 2), round(s["dur"], 2), [(w["w"], round(w["start"], 2)) for w in s["words"]])
