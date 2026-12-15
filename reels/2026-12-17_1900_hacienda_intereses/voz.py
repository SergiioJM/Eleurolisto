"""Voz local k_santa (Hombre 4, Kokoro em_santa) -> voice.wav + timings.json (0 créditos)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "Tu cuenta te paga trescientos euros de intereses. Y Hacienda se queda cincuenta y siete.",
    "Son diez mil euros al tres por ciento. Te retienen el diecinueve: te llegan doscientos cuarenta y tres.",
    "Pero con la inflación al cuatro coma uno, para no perder necesitabas cuatrocientos diez.",
    "Te faltan ciento sesenta y siete. Pierdes… y aun así pagas.",
    "Porque Hacienda cobra por lo que ganas en euros, no por lo que ganas de verdad.",
    "¿Justo o injusto? Comenta uno o dos. Y sígueme: el próximo, tu sueldo.",
]
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
voces.make(FR, ".", voz="k_santa", lead=0.25, gap=0.2, tail=1.1, length_scale=ls)
T = json.load(open("timings.json"))
T["voz"] = "local k_santa (Hombre 4, Kokoro em_santa)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
