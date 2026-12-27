// garra2d.js — la garra de HACIENDA (villana de «Lo que se queda Hacienda») dibujada a tinta para tinta2d.js. Es la misma de los 3D: roja, con placa azul
// y dos TORNILLOS por ojos; aquí, además, párpados de chapa para que actúe. Genérica y nuestra.
//
//   garra(ctx, { x, y, s, rot, ab, dedos, ojos, placa, cable, atras, delante })
//   x, y   = bisagra (de donde cuelgan los dedos); la placa y los ojos quedan por encima. s = escala (1 ≈ 250 de ancho abierta × 420 de alto).
//   ab     = apertura 0 (puño) … 1 (abierta del todo). dedos: [izq, centro, dcha] suma ángulos sueltos en radianes (para llamar a la puerta, señalar…).
//   ojos   = { ceja: [izq, dcha] (rad, + = enfado), mira: [x, y] (−1…1), parpado: [izq, dcha] (0 abierto … 1 cerrado), gira: rad (los tornillos dan vueltas) }
//   placa  = { t: "HACIENDA", t2: "SOLO DINERO", k: 0…1 } (la placa gira como un cartel de feria de t a t2)
//   cable  = [x, y] punto de donde cuelga, en las coordenadas del ctx (se dibuja solo); null = sin cable
//   cola   = px de filo claro por fuera (30-dic, look R11 v2); placa.fuente/peso/px cambian la letra de la placa
//   dentro = función(ctx) que pinta lo que lleva agarrado, entre el dedo de atrás y los de delante (origen en la bisagra)
import { Pieza, elipse, caja, mueve, rotulo, TINTA, clamp, lerp, PLUMA } from "./tinta2d.js";

const R1 = "#e8362c", R2 = "#b81f27", GR = "#c3cad6", GR2 = "#8d97aa", AZ = "#24346e", CR = "#f8ecd0";
const cupula = new Pieza((g) => {
  g.forma(caja(-34, -226, 68, 34, 8), { c: GR2, sombra: 8, w: 6 }); g.linea("M-24,-212 H24", { w: 3 });
  g.forma("M-104,-112 C-112,-176 -70,-206 0,-206 C70,-206 112,-176 104,-112 Z", { c: R1, sombra: 20, trama: 2, tramaD: 46, w: 8, cs: "rgba(90,0,40,.34)" });
  g.linea("M-84,-138 C-82,-166 -62,-184 -36,-190", { c: "#ffb3a0", w: 7, a: 0.9 }); g.linea("M-22,-193 L-14,-194", { c: "#ffb3a0", w: 6, a: 0.9 });
  for (const x of [-88, 88]) g.forma(elipse(x, -124, 6), { c: GR, w: 3 });
});
const buje = new Pieza((g) => {
  g.forma("M-70,-44 H70 L58,-6 C40,10 -40,10 -58,-6 Z", { c: GR2, sombra: 14, trama: 2, w: 7 });
  g.forma(elipse(0, -16, 15), { c: GR, sombra: 4, w: 4 }); g.linea("M-8,-20 L8,-11", { w: 4 });
});
const tornillo = new Pieza((g) => { g.forma(elipse(0, 0, 37), { c: GR, sombra: 10, trama: 1, w: 7 }); g.forma(elipse(0, 0, 26), { w: 3 }); g.linea("M-22,-20 C-16,-28 -8,-31 0,-31", { c: "#fff", w: 5 }); });
const parpado = new Pieza((g) => { g.forma("M-42,4 C-44,-30 -26,-44 0,-44 C26,-44 44,-30 42,4 Z", { c: R1, sombra: 9, w: 6, cs: "rgba(90,0,40,.34)" }); g.linea("M-28,-22 C-22,-31 -14,-35 -6,-36", { c: "#ffb3a0", w: 5 }); });
const hazDedo = (sg) => new Pieza((g) => { // la bisagra está en (0,0); sg = -1 izquierdo, 1 derecho (la luz no se da la vuelta: por eso no es un espejo)
  const E = (d) => mueve(d, ([x, y]) => [x * sg, y]), D = E("M-18,-18 C44,-40 124,0 122,82 C120,142 82,186 18,212 C40,168 64,136 64,92 C64,52 40,30 -14,24 Z");
  g.forma(D, { c: R1, sombra: 16, trama: 2, tramaD: 40, w: 8, cs: "rgba(90,0,40,.34)", fn: (q) => { q.mancha(E("M130,128 L30,140 L0,230 L120,230 Z"), "#33203f"); q.linea(E("M116,126 C92,132 72,134 52,132"), { w: 6 }); } });
  if (sg > 0) { g.linea("M6,-14 C50,-22 96,10 102,62", { c: "#ffb3a0", w: 6, a: 0.9 }); g.linea("M72,112 C66,134 56,152 46,166", { c: "#fff", w: 4, a: 0.55 }); }
  else { g.linea("M-22,-22 C-70,-18 -108,20 -110,76", { c: "#ffb3a0", w: 7, a: 0.95 }); g.linea("M-104,136 C-94,160 -78,176 -60,188", { c: "#fff", w: 4, a: 0.7 }); }
  g.forma(elipse(82 * sg, 60, 10), { c: GR, sombra: 3, w: 4 }); g.forma(elipse(0, 2, 15), { c: GR, sombra: 5, w: 5 });
});
const dedoI = hazDedo(-1), dedoD = hazDedo(1);
const dedoC = new Pieza((g) => { // dedo del centro (el de atrás), de frente
  g.forma("M-26,-10 C-40,50 -36,120 0,206 C36,120 40,50 26,-10 Z", { c: R2, sombra: 12, trama: 2, w: 8, fn: (q) => { q.mancha("M-60,120 H60 V230 H-60 Z", "#33203f"); q.linea("M-34,120 H34", { w: 6 }); } });
});
const placaP = new Pieza((g) => { g.forma(caja(-148, -44, 296, 88, 10), { c: CR, sombra: 7, w: 7 }); g.forma(caja(-136, -33, 272, 66, 6), { c: AZ, w: 4, sombra: 0, trama: 2, tramaD: 16, ta: 0.5 });
  for (const [x, y] of [[-126, -23], [126, -23], [-126, 23], [126, 23]]) g.forma(elipse(x, y, 4), { c: CR, w: 0 }); });

export function cable(X, x0, y0, x1, y1, w = 13) { // cable trenzado de (x0,y0) arriba a (x1,y1); recto, con vueltas pintadas
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 1) return; X.save(); X.translate(x1, y1); X.rotate(Math.atan2(y0 - y1, x0 - x1)); const k = PLUMA.k;
  X.fillStyle = TINTA; X.fillRect(0, -w / 2 - 4 * k, L, w + 9 * k); X.fillStyle = GR; X.fillRect(0, -w / 2, L, w); X.fillStyle = "rgba(38,12,62,.35)"; X.fillRect(0, w * 0.1, L, w * 0.4);
  const m = X.getTransform(), z = Math.hypot(m.a, m.b), pas = 17, H = X.canvas.height * 1.6 / z; X.beginPath(); // solo dibuja las vueltas que se ven
  const inv = m.inverse(), c = inv.transformPoint(new DOMPoint(X.canvas.width / 2, X.canvas.height / 2)); for (let q = Math.max(0, Math.floor((c.x - H) / pas)) * pas; q < Math.min(L, c.x + H); q += pas) { X.moveTo(q, -w / 2); X.lineTo(q + 10, w / 2); }
  X.strokeStyle = TINTA; X.lineWidth = 3.4 * k; X.stroke(); X.restore();
}
export function garra(X, o = {}) {
  const { x = 0, y = 0, s = 1, rot = 0, ab = 0.4, dedos = [0, 0, 0], ojos = {}, placa = {}, sq = 0, dentro = null } = o;
  const { ceja = [0.3, 0.3], mira = [0, 0], parpado: pa = [0.2, 0.2], gira = 0 } = ojos;
  X.save(); X.translate(x, y); X.rotate(rot); X.scale(s * (1 + sq * 0.6), s * (1 - sq));
  if (o.cable) { const m = new DOMMatrix().translate(x, y).rotate(rot * 180 / Math.PI).scale(s * (1 + sq * 0.6), s * (1 - sq)).inverse(), p = m.transformPoint(new DOMPoint(o.cable[0], o.cable[1])); cable(X, p.x, p.y, 0, -220); }
  const abre = lerp(-0.06, 0.95, ab);
  if (o.cola) { // filo claro por fuera (30-dic): repite las siluetas en grueso por detrás para despegarla de un fondo oscuro
    const f = (p, x = 0, y = 0, r = 0, a = 1, b = 1) => { X.save(); X.translate(x, y); if (r) X.rotate(r); X.scale(a, b); X.stroke(p.silueta); X.restore(); }; X.strokeStyle = o.colaC || "#eaf5ff"; X.lineWidth = o.cola + 9 * PLUMA.k; X.lineJoin = "round";
    f(dedoC, 0, -4, dedos[1], lerp(0.72, 1, 1 - ab * 0.6), lerp(1, 0.8, ab)); for (const sg of [-1, 1]) f(sg < 0 ? dedoI : dedoD, sg * 48, -14, sg * (-abre * 0.72 + dedos[sg < 0 ? 0 : 2])); f(cupula); f(buje); X.beginPath(); for (const sg of [-1, 1]) { X.moveTo(sg * 46 + 37, -196); X.arc(sg * 46, -196, 37, 0, 7); } X.stroke(); X.save(); X.translate(0, -84); X.stroke(placaP.silueta); X.restore(); }
  dedoC.dibuja(X, 0, -4, dedos[1], lerp(0.72, 1, 1 - ab * 0.6), lerp(1, 0.8, ab));
  if (dentro) dentro(X);
  for (const sg of [-1, 1]) (sg < 0 ? dedoI : dedoD).dibuja(X, sg * 48, -14, sg * (-abre * 0.72 + dedos[sg < 0 ? 0 : 2]));
  buje.dibuja(X); cupula.dibuja(X);
  [-1, 1].forEach((sg, i) => { X.save(); X.translate(sg * 46, -196); tornillo.dibuja(X);
    X.save(); X.beginPath(); X.arc(0, 0, 35, 0, 7); X.clip(); X.translate(mira[0] * 10, mira[1] * 9 + 3); X.rotate(sg * -ceja[i] + gira); X.fillStyle = TINTA; X.beginPath(); X.roundRect(-34, -6.5, 68, 13, 3); X.fill(); X.restore();
    if (pa[i] > 0.01) { X.save(); X.beginPath(); X.arc(0, 0, 41, 0, 7); X.clip(); X.rotate(sg * -ceja[i] * 0.8); parpado.dibuja(X, 0, lerp(-46, 26, pa[i])); X.restore(); X.beginPath(); X.arc(0, 0, 37, 0, 7); X.strokeStyle = TINTA; X.lineWidth = 6 * PLUMA.k; X.stroke(); }
    X.restore(); });
  const k = clamp(placa.k || 0), c = Math.cos(k * Math.PI), tx = c >= 0 ? placa.t || "HACIENDA" : placa.t2 || ""; // gira sobre el eje horizontal
  X.save(); X.translate(0, -84); X.scale(1, Math.max(0.06, Math.abs(c))); placaP.dibuja(X); rotulo(X, tx, 0, 2, placa.px || 54, { c: c >= 0 ? "#fff" : "#ffd23f", ancho: 250, sep: 1, ...(placa.fuente ? { fuente: placa.fuente, peso: placa.peso || 900 } : {}) }); X.restore();
  X.restore();
}
/** punta de un dedo (0 izq · 1 centro · 2 dcha) en las coordenadas del ctx, para colgarle cosas. Mismos parámetros que garra() */
export function puntaDedo(o, i) {
  const { x = 0, y = 0, s = 1, rot = 0, ab = 0.4, dedos = [0, 0, 0], sq = 0 } = o, abre = lerp(-0.06, 0.95, ab); let px, py;
  if (i === 1) { const a = dedos[1], ky = lerp(1, 0.8, ab); px = -Math.sin(a) * 206 * ky; py = -4 + Math.cos(a) * 206 * ky; }
  else { const sg = i ? 1 : -1, a = sg * (-abre * 0.72 + dedos[i]), qx = 24 * sg, qy = 205; px = sg * 48 + qx * Math.cos(a) - qy * Math.sin(a); py = -14 + qx * Math.sin(a) + qy * Math.cos(a); }
  px *= s * (1 + sq * 0.6); py *= s * (1 - sq); return [x + px * Math.cos(rot) - py * Math.sin(rot), y + px * Math.sin(rot) + py * Math.cos(rot)];
}
