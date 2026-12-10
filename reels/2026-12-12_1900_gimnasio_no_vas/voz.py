"""Voz local v1 (Hombre 1, Piper davefx) -> voice.wav + timings.json (0 créditos)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "¿Pagas el gimnasio… y no vas?",
    "Treinta y cinco euros al mes. Si vas dos veces, cada entreno te sale a diecisiete con cincuenta.",
    "En diez años, cuatro mil doscientos euros. En un índice mundial, suponiendo un siete por ciento: unos seis mil.",
    "Pero no está garantizado: hay años de caídas.",
    "¿Tú vas… o pagas por no ir? Comenta uno o dos. Y sígueme.",
]
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 0.86
voces.make(FR, ".", voz="v1", lead=0.25, gap=0.16, tail=1.3, length_scale=ls)
T = json.load(open("timings.json"))
T["voz"] = "local v1 (Hombre 1, Piper davefx)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
for s in T["segments"]:
    print(round(s["start"], 2), round(s["dur"], 2), s["text"])
