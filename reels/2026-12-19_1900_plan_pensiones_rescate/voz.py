"""«Polémica» #5 · Plan de pensiones parte 3: ¿de golpe o poco a poco? Voz local k_santa (Hombre 4, Kokoro em_santa) -> voice.wav + timings.json (0 créditos)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "Sacas cuarenta mil euros de tu plan de pensiones de golpe… y Hacienda se queda catorce mil doscientos.",
    "¿Por qué tanto?",
    "Al sacarlo, todo tributa como sueldo: lo que metiste y lo que ganó.",
    "Y se suma a tu pensión: con mil ochocientos al mes estás en el treinta por ciento… y el plan te sube al treinta y siete y al cuarenta y cinco.",
    "Poco a poco, ocho mil al año durante cinco años, no sales del treinta: pagas doce mil.",
    "Misma hucha… dos mil doscientos menos para Hacienda.",
    "¿Tú cómo lo sacarías? Comenta uno, de golpe, o dos, poco a poco. Y sígueme.",
]
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
voces.make(FR, ".", voz="k_santa", lead=0.25, gap=0.14, tail=1.0, length_scale=ls)
T = json.load(open("timings.json"))
T["voz"] = "local k_santa (Hombre 4, Kokoro em_santa)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
for s in T["segments"]:
    print(round(s["start"], 2), round(s["dur"], 2), s["text"])
