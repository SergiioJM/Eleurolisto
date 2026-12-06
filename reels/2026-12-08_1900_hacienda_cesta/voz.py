"""Voz local v1 (Hombre 1, Piper davefx) -> voice.wav + timings.json (0 créditos)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "¿Cuánto se queda Hacienda de tu cesta de Navidad?",
    "Para Hacienda no es un regalo: es sueldo.",
    "Cesta de cien euros: tu empresa ya le paga quince.",
    "Y en la renta, con un tipo del treinta por ciento, pagas casi veinte más.",
    "Treinta y cuatro y medio: más de un tercio de tu cesta.",
    "¿Lo sabías? Comenta uno o dos. Y sígueme: el próximo, el bote de la tele.",
]
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 0.86
voces.make(FR, ".", voz="v1", lead=0.25, gap=0.2, tail=1.1, length_scale=ls)
T = json.load(open("timings.json"))
T["voz"] = "local v1 (Hombre 1, Piper davefx)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
