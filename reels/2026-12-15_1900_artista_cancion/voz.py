"""Voz local k_santa (Hombre 4, Kokoro em_santa) -> voice.wav + timings.json (0 créditos)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "Un millón de escuchas de tu canción favorita: al artista le llegan unos cuatrocientos cincuenta euros.",
    "La plataforma paga unos tres mil euros por los derechos.",
    "Un cuarto, para los autores y la editorial.",
    "El resto, a la discográfica… que le pasa al artista un veinte por ciento.",
    "Para pagarle un café, tendrías que escucharla más de tres mil veces.",
    "¿Te parece poco o justo? Comenta uno o dos. Y sígueme: el próximo, la gasolinera de tu lleno.",
]
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 0.86
voces.make(FR, ".", voz="k_santa", lead=0.25, gap=0.16, tail=1.1, length_scale=ls)
T = json.load(open("timings.json"))
T["voz"] = "local k_santa (Hombre 4, Kokoro em_santa)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
for s in T["segments"]:
    print(round(s["start"], 2), round(s["dur"], 2), s["text"])
