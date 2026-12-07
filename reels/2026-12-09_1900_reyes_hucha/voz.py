"""Voz local k_santa (Hombre 4, Kokoro em_santa) -> voice.wav + timings.json (0 créditos)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "Cien euros cada Reyes, desde que nace. ¿Cuánto tiene a los dieciocho?",
    "En la hucha, mil ochocientos. Y cada año compran menos.",
    "En Letras del Tesoro, al tres por ciento de hoy, unos dos mil cuatrocientos.",
    "En un índice mundial, suponiendo un siete por ciento al año, menos que su media histórica: unos tres mil seiscientos. ¡El doble!",
    "Pero no está garantizado: en dos mil veintidós cayó un dieciocho por ciento.",
    "¿Y tú? Comenta uno, el regalo, o dos, invertirlo. Y sígueme: cada día a las siete, el dinero detrás de lo que ves.",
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
