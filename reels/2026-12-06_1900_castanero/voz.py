"""Voz local v1 (Hombre 1, Piper davefx) -> voice.wav + timings.json (0 créditos)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "¿Cuánto se lleva el castañero de cada docena que le compras?",
    "Pagas cuatro euros. Primero, Hacienda: treinta y seis céntimos de iva.",
    "Las castañas, unos doscientos gramos con las que salen malas: un euro con cinco céntimos.",
    "El fuego y el cucurucho, veinte céntimos. Y el puesto, el seguro y su cuota de autónomo, cuarenta.",
    "Le quedan casi dos euros por docena. ¡La mitad!",
    "Pero ojo: aquí no hay camarero, es su sueldo. Con sesenta docenas al día, unos ciento veinte euros... de pie y al frío.",
    "Comenta árbol y el próximo es el que te vende el árbol de Navidad. Sígueme.",
]
MOSTRAR = {"iva.": "IVA."}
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
