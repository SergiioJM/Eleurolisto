"""Voz local k_santa (Hombre 4, Kokoro em_santa) -> voice.wav + timings.json (0 créditos)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "¿La paga extra de dos mil dieciséis... o tres mil euros hoy?",
    "Mil euros en diciembre de dos mil dieciséis. ¿En qué se fueron? Ni te acuerdas.",
    "En la hucha, hoy siguen siendo mil... pero todo cuesta más.",
    "En oro, hoy serían unos tres mil. ¡El triple!",
    "Pero ojo: el oro no paga intereses y también se hunde. Si lo comprabas en mil novecientos ochenta, diez años después valía la mitad.",
    "Esta paga extra, ¿hucha u oro? Comenta uno o dos. Y sígueme: cada día a las siete, el dinero detrás de lo que ves.",
]
MOSTRAR = {}
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 0.86
voces.make(FR, ".", voz="k_santa", lead=0.25, gap=0.16, tail=1.1, length_scale=ls)
T = json.load(open("timings.json"))
for s in T["segments"]:
    for w in s["words"]:
        w["w"] = MOSTRAR.get(w["w"], w["w"])
    s["text"] = " ".join(w["w"] for w in s["words"])
T["voz"] = "local k_santa (Hombre 4, Kokoro em_santa)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
for s in T["segments"]:
    print(round(s["start"], 2), round(s["dur"], 2), s["text"])
