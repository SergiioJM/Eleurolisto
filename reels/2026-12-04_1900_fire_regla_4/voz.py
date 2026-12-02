"""Voz local v1 (Hombre 1, Piper davefx) -> voice.wav + timings.json (0 créditos).
'fáier' se lee como FIRE y se muestra bien escrito en los subtítulos (MOSTRAR)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "¿Dejar de trabajar para siempre con quinientos mil euros?",
    "Es la regla del cuatro por ciento, la biblia del fáier.",
    "Si gastas veinte mil euros al año, multiplica por veinticinco: quinientos mil.",
    "Sacas el cuatro por ciento y lo subes con la inflación: el dinero aguanta.",
    "Pero sale de un estudio americano de los noventa, pensado para treinta años.",
    "Si paras a los cuarenta, son cincuenta años. Y aquí, Hacienda se lleva su parte.",
    "Con un tres por ciento, más prudente, necesitas más de seiscientos sesenta y seis mil.",
    "¿Libertad o trampa? Comenta fáier y hago la parte dos. Sígueme: cada viernes, una polémica.",
]
MOSTRAR = {"fáier.": "FIRE.", "fáier": "FIRE"}
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 0.86
voces.make(FR, ".", voz="v1", lead=0.25, gap=0.16, tail=1.1, length_scale=ls)
T = json.load(open("timings.json"))
for s in T["segments"]:
    for w in s["words"]:
        w["w"] = MOSTRAR.get(w["w"], w["w"])
    s["text"] = " ".join(w["w"] for w in s["words"])
T["voz"] = "local v1 (Hombre 1, Piper davefx)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
for s in T["segments"]:
    print(round(s["start"], 2), round(s["dur"], 2), s["text"])
