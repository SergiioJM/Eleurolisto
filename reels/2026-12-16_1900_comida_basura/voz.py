"""Voz local v1 (Hombre 1, Piper davefx) -> voice.wav + timings.json (0 créditos)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "¿Cuánto dinero tiras a la basura cada año?",
    "Cada español tira unos veinticuatro kilos de comida. Casi ocho de cada diez, cosas que compró y ni usó.",
    "Son unos setenta euros por persona. En una casa de cuatro, doscientos ochenta al año.",
    "En diez años, dos mil ochocientos euros… a la basura.",
    "En Letras del Tesoro, al tres por ciento de hoy, serían unos tres mil doscientos.",
    "Pero con la inflación de hoy, al cuatro, ni eso le gana. Lo que no tiras, no lo pierdes.",
    "¿Tú cuánto tiras? Comenta uno, casi nada, o dos, más de la cuenta. Y sígueme.",
]
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 0.86
voces.make(FR, ".", voz="v1", lead=0.25, gap=0.16, tail=1.3, length_scale=ls)
T = json.load(open("timings.json"))
T["voz"] = "local v1 (Hombre 1, Piper davefx)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
for s in T["segments"]:
    print(round(s["start"], 2), round(s["dur"], 2), s["text"])
