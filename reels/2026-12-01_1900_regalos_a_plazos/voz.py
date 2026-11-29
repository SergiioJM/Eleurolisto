"""Voz local k_santa (Hombre 4, Kokoro em_santa) -> voice.wav + timings.json (0 créditos).
Las palabras que la voz lee 'a la española' se muestran bien escritas en los subtítulos (MOSTRAR)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "¿Mil euros en regalos... o más de mil quinientos?",
    "Depende de cómo pagues. Mira los tres finales.",
    "Uno: al contado. Pagas mil, y fin.",
    "Dos: en tres plazos sin intereses. También mil... si la tae es cero y pagas a tiempo.",
    "Tres: con la tarjeta revólvin, en cuota mínima de treinta euros al mes.",
    "Con un interés medio del veintitrés por ciento, el primer mes, casi dieciocho son solo intereses.",
    "Tardas más de cuatro años... y pagas mil quinientos veintiuno.",
    "Comenta cuota y te hago la parte dos: cómo salir de una revólvin.",
    "Así que dime: ¿mil... o mil quinientos?",
]
MOSTRAR = {"revólvin,": "revolving,", "revólvin.": "revolving.", "tae": "TAE", "cuota": "cuota"}
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 0.86
voces.make(FR, ".", voz="k_santa", lead=0.25, gap=0.18, tail=1.1, length_scale=ls)
T = json.load(open("timings.json"))
for s in T["segments"]:
    for w in s["words"]:
        w["w"] = MOSTRAR.get(w["w"], w["w"])
    s["text"] = " ".join(w["w"] for w in s["words"])
T["voz"] = "local k_santa (Hombre 4, Kokoro em_santa)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
