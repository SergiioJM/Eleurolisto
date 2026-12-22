"""Voz local v1 (Hombre 1, Piper davefx) -> voice.wav + timings.json (0 créditos)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "¿Cuánto se lleva la gasolinera de tu lleno?",
    "Cincuenta litros de gasolina: unos setenta y dos euros.",
    "Casi treinta y uno son el carburante, a precio internacional.",
    "Veintiséis, impuestos: para Hacienda.",
    "Y para la gasolinera y su distribuidor, unos quince euros… antes de pagar sueldos, luz y camiones.",
    "O sea: de tu lleno, Hacienda se lleva más que la gasolinera… sin poner ni un surtidor.",
    "¿Lo sabías? Comenta uno o dos. Y sígueme: cada día a las siete, el dinero detrás de lo que ves.",
]
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 0.9
voces.make(FR, ".", voz="v1", lead=0.25, gap=0.16, tail=1.1, length_scale=ls)
T = json.load(open("timings.json"))
T["voz"] = "local v1 (Hombre 1, Piper davefx)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
for s in T["segments"]:
    print(round(s["start"], 2), round(s["dur"], 2), s["text"])
