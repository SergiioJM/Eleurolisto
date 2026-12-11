"""Voz local k_santa (Hombre 4, Kokoro em_santa) -> voice.wav + timings.json (0 créditos)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "Ganas un bote de un millón en la tele. ¿Cuánto se queda Hacienda?",
    "Al cobrarlo, ya te quitan el diecinueve por ciento: te ingresan ochocientos diez mil.",
    "Pero en la renta, el bote tributa como tu sueldo: casi todo, a más del cuarenta por ciento.",
    "Y en junio, Hacienda te pide doscientos cuarenta y cuatro mil más.",
    "En total, cuatrocientos treinta y cuatro mil: casi la mitad. Y eso en Madrid, donde menos se paga.",
    "¿Justo o demasiado? Comenta uno o dos. Y sígueme: el próximo, los intereses de tu cuenta.",
]
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
voces.make(FR, ".", voz="k_santa", lead=0.25, gap=0.2, tail=1.1, length_scale=ls)
T = json.load(open("timings.json"))
T["voz"] = "local k_santa (Hombre 4, Kokoro em_santa)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
