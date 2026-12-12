"""«Polémica» #4 · ¿Amortizar o invertir? Voz local v1 (Hombre 1, Piper davefx) -> voice.wav + timings.json (0 créditos)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    'Tienes diez mil euros ahorrados.',
    '¿Amortizas hipoteca… o los inviertes?',
    'Los de amortizar: con el euríbor al tres coma tres, es como ganar un cuatro por ciento seguro… y sin Hacienda.',
    'Los de invertir: un índice mundial ha dado más de un siete por ciento al año de media… aunque en dos mil veintidós cayó casi un dieciocho.',
    'A diez años: amortizar, unos catorce mil novecientos; invertir, si va como la media, diecisiete mil ochocientos tras impuestos.',
    'Casi tres mil más… por aguantar el riesgo.',
    '¿Tú qué harías? Comenta uno, amortizo, o dos, invierto. Y sígueme.',
]
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 0.86
voces.make(FR, ".", voz="v1", lead=0.25, gap=0.16, tail=1.3, length_scale=ls)
T = json.load(open("timings.json"))
T["voz"] = "local v1 (Hombre 1, Piper davefx)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
for s in T["segments"]:
    print(round(s["start"], 2), round(s["dur"], 2), s["text"])
