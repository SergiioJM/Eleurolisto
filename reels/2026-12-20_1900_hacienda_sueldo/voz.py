"""Voz local v1 (Hombre 1, Piper davefx) -> voice.wav + timings.json (0 créditos)."""
import sys, json
sys.path.insert(0, "../../toolkit")
import voces
FR = [
    "Tu empresa paga treinta y tres mil euros al año por ti. ¿Cuánto te llega?",
    "Tu sueldo son veinticinco mil. Ocho mil se van a la Seguridad Social antes de que los veas.",
    "Luego te quitan mil seiscientos más, y Hacienda te retiene tres mil quinientos.",
    "Te llegan diecinueve mil ochocientos cincuenta: unos mil seiscientos cincuenta al mes.",
    "De cada cien euros que paga tu empresa, a ti te llegan sesenta. Eso sí: con eso se pagan tu pensión y tu paro.",
    "¿Justo o demasiado? Comenta uno o dos. Y sígueme: el próximo, tu factura de la luz.",
]
ls = float(sys.argv[1]) if len(sys.argv) > 1 else 0.92
voces.make(FR, ".", voz="v1", lead=0.25, gap=0.2, tail=1.1, length_scale=ls)
T = json.load(open("timings.json"))
T["voz"] = "local v1 (Hombre 1, Piper davefx)"
json.dump(T, open("timings.json", "w"), ensure_ascii=False, indent=1)
print("total", T["total"])
