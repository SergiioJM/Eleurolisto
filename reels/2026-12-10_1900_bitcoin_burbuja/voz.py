"""Voz local v1 (Hombre 1, Piper davefx) -> voice.wav + timings.json (0 créditos)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "Bitcoin ha caído más de un sesenta por ciento desde su máximo.",
    "¿Burbuja u oro digital?",
    "Los de la burbuja: no da beneficios ni intereses, y ya se hundió un ochenta y cuatro por ciento en dos mil dieciocho y un setenta y siete en dos mil veintidós.",
    "Los del oro digital: nunca habrá más de veintiún millones, y desde dos mil veinticuatro lo compran fondos de Wall Street.",
    "El matiz: hasta el oro perdió más de la mitad en los ochenta.",
    "Y pase lo que pase, bitcoin puede volver a caer.",
    "¿Tú qué dices? Comenta uno, burbuja, o dos, oro digital. Y sígueme.",
]
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 0.86
voces.make(FR, ".", voz="v1", lead=0.25, gap=0.16, tail=1.3, length_scale=ls)
T = json.load(open("timings.json"))
T["voz"] = "local v1 (Hombre 1, Piper davefx)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
for s in T["segments"]:
    print(round(s["start"], 2), round(s["dur"], 2), s["text"])
