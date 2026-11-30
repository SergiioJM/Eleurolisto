"""Voz local v1 (Hombre 1, Piper davefx) -> voice.wav + timings.json (0 créditos).
Las palabras que la voz lee 'a la española' se muestran bien escritas en los subtítulos (MOSTRAR)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "¿Cuánto se queda Hacienda de lo que vendes en Uálapop?",
    "Vendes tu móvil viejo por doscientos euros, y te costó setecientos.",
    "Hacienda se queda cero: si pierdes dinero, no pagas nada.",
    "Pero si unas zapatillas de cien las vendes por trescientos, ganas doscientos, y Hacienda se lleva treinta y ocho: el diecinueve por ciento.",
    "Y ojo: con treinta ventas, o más de dos mil euros al año, la app se lo cuenta a Hacienda, aunque no debas nada.",
    "Comenta vendo y hago la parte dos. Y sígueme: mañana, ¿cuánto se lleva el bar de tu caña?",
]
MOSTRAR = {"Uálapop?": "Wallapop?"}
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 0.88
voces.make(FR, ".", voz="v1", lead=0.25, gap=0.22, tail=1.1, length_scale=ls)
T = json.load(open("timings.json"))
for s in T["segments"]:
    for w in s["words"]:
        w["w"] = MOSTRAR.get(w["w"], w["w"])
    s["text"] = " ".join(w["w"] for w in s["words"])
T["voz"] = "local v1 (Hombre 1, Piper davefx)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
