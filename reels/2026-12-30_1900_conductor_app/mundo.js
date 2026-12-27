// mundo.js — la ciudad del plano: cielo, tres filas de edificios, el edificio en sección (cada planta, una fiesta de Nochevieja), la fachada de la empresa,
// la calle y el subsuelo en corte (losa, garaje, alcantarilla). La altura es el precio: 56 unidades = 1 €; calle = 15 €, azotea = 40 €, suelo del garaje = 0 €.
import { T, Capa, marco, eje, rayada, TZ, AZ, MARINO, ROTULO } from "../../toolkit/escena2d/planovivo.js";
const { elipse, caja, azar, lerp } = T;
export const EUR = 56, yDe = (e) => (15 - e) * EUR; // precio → altura
export const SUELO = yDe(0), TECHO = 150;           // garaje: de TECHO (bajo la losa) a SUELO (840)
const f = (g, d, c, o = {}) => g.forma(d, { c, lc: T.TINTA, ...o });
const tx = (g, s, x, y, px, o = {}) => g.texto(s, x, y, px, { fuente: ROTULO, peso: 800, c: TZ, ...o });

// ---------- cielo (d = 5): degradado, retícula del papel, cruces de replanteo, luna con su construcción ----------
export const cielo = new Capa((g) => {
  for (let i = -30; i <= 30; i++) { const x = i * 300; g.linea(`M${x},-9000 V3000`, { w: i % 4 ? 5 : 9, a: i % 4 ? 0.07 : 0.15, afila: 1, pulso: 0, plano: true }); }
  for (let j = -30; j <= 10; j++) { const y = j * 300; g.linea(`M-9000,${y} H9000`, { w: j % 4 ? 5 : 9, a: j % 4 ? 0.07 : 0.15, afila: 1, pulso: 0, plano: true }); }
  for (let i = 0; i < 90; i++) { const x = (azar(i * 3.1) - 0.5) * 11000, y = -8600 + azar(i * 5.7) * 7600, q = 16 + 26 * azar(i * 9.1); g.linea(`M${x - q},${y} H${x + q}`, { w: 8, a: 0.55 }); g.linea(`M${x},${y - q} V${y + q}`, { w: 8, a: 0.55 }); }
}, { d: 5, grosor: 1, polvo: 0.25, pulso: 0 });
/** la luna va en su propia capa, más cerca, para que se mueva distinto */
export const luna = new Capa((g) => { const x = 1080, y = -4350, R = 330; g.forma(elipse(x, y, R), { c: "#cfe6fb", w: 12 }); g.abre(elipse(x, y, R)); g.mancha(elipse(x + 120, y + 90, R * 1.02), "#a9cdf0"); g.rayado([x - R, y - R, x + R, y + R], { paso: 30, w: 6, c: "#5c93cc", a: 0.55, corte: 0.3 }); for (const [a, b, r] of [[-90, -110, 60], [70, 40, 84], [-130, 110, 40], [110, -150, 34]]) g.forma(elipse(x + a, y + b, r, r * 0.92), { c: "#b9d8f4", w: 7, lc: "#5c93cc" }); g.cierra();
  g.linea(elipse(x, y, R * 1.32), { w: 6, a: 0.45, afila: 1 }); eje(g, x - R * 1.6, y, x + R * 1.6, y, { w: 6, patron: [90, 26, 20, 26], a: 0.5 }); eje(g, x, y - R * 1.6, x, y + R * 1.6, { w: 6, patron: [90, 26, 20, 26], a: 0.5 }); }, { d: 3, polvo: 0.5 });

// ---------- horizontes ----------
function bloque(g, x, w, h, c, o = {}) { // edificio de fondo: volumen, cornisa, ventanas y algo en el tejado
  const { s = 1, lw = 5, la = 0.7, vc = null, tipo = 0 } = o, y = -h; g.forma(`M${x},400 V${y} H${x + w} V400 Z`, { c, w: lw, la });
  g.mancha(`M${x + w * 0.62},400 V${y + 6} H${x + w - 4} V400 Z`, "rgba(6,22,52,.20)"); g.linea(`M${x - 14},${y} H${x + w + 14}`, { w: lw * 1.3, a: la }); g.linea(`M${x},${y + 34} H${x + w}`, { w: lw * 0.7, a: la * 0.7 });
  const nx = Math.max(2, Math.round(w / (104 * s))), px = w / nx, ny = Math.floor((h - 100) / (150 * s)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const q = azar(x * 0.37 + i * 5.1 + j * 9.7), vx = x + px * (i + 0.5) - 22 * s, vy = y + 90 * s + j * 150 * s; g.forma(caja(vx, vy, 44 * s, 72 * s), { c: vc && q > 0.62 ? vc : null, w: lw * 0.6, la: la * 0.75 }); if (q < 0.4) g.linea(`M${vx},${vy + 36 * s} H${vx + 44 * s}`, { w: lw * 0.5, a: la * 0.6 }); }
  const m = x + w / 2; if (tipo === 1) { g.forma(`M${m - 90},${y} C${m - 90},${y - 150} ${m + 90},${y - 150} ${m + 90},${y} Z`, { c, w: lw, la }); for (const q of [-0.5, 0, 0.5]) g.linea(`M${m + q * 130},${y} Q${m + q * 110},${y - 90} ${m},${y - 113}`, { w: lw * 0.6, a: la * 0.8 }); g.linea(`M${m},${y - 112} V${y - 220}`, { w: lw, a: la }); }
  else if (tipo === 2) { g.linea(`M${m - 46},${y} L${m},${y - 240} L${m + 46},${y}`, { w: lw * 0.8, a: la }); for (let i = 1; i < 5; i++) g.linea(`M${m - 46 + i * 9.5},${y - i * 48} H${m + 46 - i * 9.5}`, { w: lw * 0.5, a: la }); }
  else if (tipo === 3) { g.forma(caja(m - 70, y - 130, 140, 90, 8), { c, w: lw, la }); g.linea(`M${m - 56},${y - 40} V${y} M${m + 56},${y - 40} V${y}`, { w: lw, a: la }); g.linea(`M${m - 80},${y - 130} L${m},${y - 176} L${m + 80},${y - 130}`, { w: lw, a: la }); }
  else if (tipo === 4) { g.forma(`M${x - 10},${y} L${m},${y - w * 0.36} L${x + w + 10},${y} Z`, { c, w: lw, la }); }
}
export const lejos = new Capa((g) => { const c = "#2a6cb4"; let x = -5200, i = 0; while (x < 5200) { const w = 260 + 260 * azar(i * 3.3), h = 900 + 1300 * Math.pow(azar(i * 7.7 + 2), 1.6); bloque(g, x, w, h, c, { s: 1.5, lw: 7, la: 0.36, tipo: [0, 1, 2, 0, 3, 4, 0][i % 7] }); x += w + 30 * azar(i); i++; }
  g.mancha("M-5400,-500 H5400 V500 H-5400 Z", "rgba(58,130,200,.28)"); }, { d: 1.7, polvo: 0.15 });
/** torre del reloj: a las siete en punto (la hora a la que se publica) */
export const medio = new Capa((g) => { const c = "#16508f", v = "#5ea2dd"; let i = 0; for (const [x, w, h, t] of [[-3000, 420, 1500, 2], [-2560, 380, 1150, 3], [-2150, 460, 1700, 0], [-1660, 360, 1300, 4], [-1280, 430, 1560, 1], [-820, 340, 1000, 3], [-440, 300, 780, 0], [-110, 380, 1120, 4], [290, 330, 900, 2], [1100, 420, 1480, 3], [1540, 380, 1180, 0], [1940, 440, 1720, 1], [2400, 380, 1300, 2]]) bloque(g, x, w, h, i++ % 2 ? c : "#1a5798", { s: 1.12, lw: 4.6, la: 0.62, vc: v, tipo: t });
  const X = 560; g.forma(`M${X},400 V-1650 H${X + 420} V400 Z`, { c: "#1a5798", w: 5 }); for (const y of [-1650, -1180, -760, -340]) { g.linea(`M${X - 26},${y} H${X + 446}`, { w: 7 }); g.linea(`M${X - 10},${y + 22} H${X + 430}`, { w: 3.4, a: 0.7 }); } g.forma(elipse(X + 210, -1410, 148), { c: "#cfe6fb", w: 9 }); g.linea(elipse(X + 210, -1410, 170), { w: 4, afila: 1 });
  for (let k = 0; k < 12; k++) { const a = k / 12 * 6.2832, q = k % 3 ? 122 : 108; g.linea(`M${X + 210 + Math.cos(a) * q},${-1410 + Math.sin(a) * q} L${X + 210 + Math.cos(a) * 136},${-1410 + Math.sin(a) * 136}`, { w: k % 3 ? 5 : 9, c: MARINO }); } g.linea(`M${X + 210},-1410 L${X + 210 - 38},-1344`, { w: 13, c: MARINO }); g.linea(`M${X + 210},-1410 V-1516`, { w: 10, c: MARINO }); g.forma(elipse(X + 210, -1410, 9), { c: MARINO, w: 0 });
  g.forma(`M${X - 20},-1650 L${X + 210},-2080 L${X + 440},-1650 Z`, { c, w: 6 }); g.linea(`M${X + 210},-2080 V-2260`, { w: 6 }); g.linea(`M${X + 210 - 100},-1650 L${X + 210},-2080 L${X + 310},-1650`, { w: 3, a: 0.6 }); for (const a of [-1100, -680]) for (const b of [70, 250]) g.forma(`M${X + b},${a + 200} V${a + 70} C${X + b},${a + 20} ${X + b + 100},${a + 20} ${X + b + 100},${a + 70} V${a + 200} Z`, { c: v, w: 4 }); }, { d: 0.75, polvo: 0.22 });

// ---------- figuras a escala, como las que ponen los arquitectos ----------
function gente(g, x, y, h, o = {}) { const { brazo = 0, c = "#7fbdf0", falda = false, s = 1 } = o, k = h / 170; const P = (a, b) => `${x + a * k * s},${y - b * k}`;
  g.forma(falda ? `M${P(-26, 82)} L${P(-40, 34)} L${P(-14, 34)} L${P(-12, 0)} L${P(-4, 0)} L${P(-2, 34)} L${P(4, 34)} L${P(8, 0)} L${P(16, 0)} L${P(16, 34)} L${P(40, 34)} L${P(26, 82)} C${P(34, 120)} ${P(26, 138)} ${P(0, 138)} C${P(-26, 138)} ${P(-34, 120)} ${P(-26, 82)} Z` : `M${P(-24, 78)} L${P(-22, 0)} L${P(-6, 0)} L${P(0, 60)} L${P(6, 0)} L${P(22, 0)} L${P(24, 78)} C${P(32, 122)} ${P(24, 138)} ${P(0, 138)} C${P(-24, 138)} ${P(-32, 122)} ${P(-24, 78)} Z`, { c, w: 2 });
  g.forma(elipse(x, y - 156 * k, 15 * k, 17 * k), { c, w: 2 }); const b = brazo; for (const q of [-1, 1]) g.linea(`M${P(q * 24, 126)} Q${P(q * 46, 112 + b * 20)} ${P(q * (38 + 12 * b), 78 + 96 * b)}`, { w: 5 * k + 1 });
}
function guirnalda(g, x0, y0, x1, y1, cae, n) { let P = `M${x0},${y0} Q${(x0 + x1) / 2},${Math.max(y0, y1) + cae * 2} ${x1},${y1}`; g.linea(P, { w: 2, afila: 1 }); for (let i = 1; i < n; i++) { const t = i / n, u = 1 - t, x = u * u * x0 + 2 * u * t * (x0 + x1) / 2 + t * t * x1, y = u * u * y0 + 2 * u * t * (Math.max(y0, y1) + cae * 2) + t * t * y1; g.forma(`M${x - 9},${y} L${x + 9},${y} L${x},${y + 20} Z`, { c: i % 2 ? "#9fd0f5" : "#3f86cc", w: 1.6 }); } }

// ---------- EL PLANO DE LA ACCIÓN (d = 0) ----------
const XI0 = -1010, XI1 = -300; // edificio en sección
const PLANTA = 280;
function seccion(g) {
  g.mancha(caja(XI0, -1400, XI1 - XI0, 1400), AZ[2]); const alt = [0, -280, -560, -840, -1120];
  alt.forEach((y, i) => { // cada planta: habitación con su pared
    g.mancha(caja(XI0 + 26, y - PLANTA + 26, XI1 - XI0 - 52, PLANTA - 26), ["#12427f", "#164c8e", "#123f79", "#17508f", "#13457f"][i]); g.abre(caja(XI0 + 26, y - PLANTA + 26, XI1 - XI0 - 52, PLANTA - 26));
    if (i === 1) for (let x = XI0; x < XI1; x += 34) g.linea(`M${x},${y} V${y - PLANTA}`, { w: 1.6, a: 0.28, afila: 1 }); if (i === 3) for (let x = XI0; x < XI1; x += 48) for (let q = 0; q < 5; q++) g.linea(elipse(x + (q % 2) * 24, y - 40 - q * 50, 6), { w: 1.4, a: 0.32, afila: 1 });
    g.mancha(caja(XI0, y - 52, 800, 52), "rgba(6,22,52,.16)"); g.linea(`M${XI0},${y - 14} H${XI1}`, { w: 1.6, a: 0.5, afila: 1 }); g.cierra(); });
  // forjados y muros en corte (rayados, como manda la norma)
  const muro = (x, y, w, h) => { g.forma(caja(x, y, w, h), { c: "#2f74bd", w: 3 }); rayada(g, caja(x, y, w, h), { b: [x, y, x + w, y + h], paso: 10, w: 1.6, a: 0.75 }); };
  for (const y of alt) muro(XI0, y - PLANTA, XI1 - XI0, 26); muro(XI0, -1400, 26, 1400); muro(XI1 - 26, -1400, 26, 1400); g.linea(`M${XI0 - 10},0 H${XI1 + 10}`, { w: 4 });
  // 1.ª: baile · 2.ª: cena con uvas · 3.ª: dormida con el gato · 4.ª: karaoke · bajo: portal
  guirnalda(g, XI0 + 40, -246, XI1 - 30, -246, 26, 11); g.forma("M-960,0 V-150 H-880 V0 Z", { c: AZ[3] }); g.forma(elipse(-892, -76, 5), { c: TZ, w: 1 }); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) g.forma(caja(-840 + i * 46, -190 + j * 40, 42, 36), { c: AZ[4], w: 1.8 }); gente(g, -640, 0, 168, { brazo: 0.9 }); gente(g, -540, 0, 158, { brazo: 0.2, falda: true }); g.forma("M-440,0 V-60 Q-400,-84 -360,-60 V0 Z", { c: AZ[4] }); g.linea("M-400,-72 C-430,-130 -450,-130 -452,-170 M-400,-72 C-396,-140 -400,-150 -386,-190 M-400,-72 C-372,-120 -360,-120 -346,-150", { w: 3 });
  g.linea(`M-640,-534 V-520`, { w: 3 }); g.forma(elipse(-640, -500, 20), { c: "#cfe6fb" }); for (let i = 0; i < 6; i++) g.linea(`M${-640 + Math.cos(i / 6 * 6.28) * 28},${-500 + Math.sin(i / 6 * 6.28) * 28} L${-640 + Math.cos(i / 6 * 6.28) * 46},${-500 + Math.sin(i / 6 * 6.28) * 46}`, { w: 2, a: 0.8 }); [[-900, 1, 0], [-780, 0.7, 1], [-660, 1, 1], [-540, 0.4, 0], [-430, 1, 1]].forEach(([x, b, q], i) => gente(g, x, -280 - (i % 2 ? 14 : 0), 160 + 8 * (i % 3), { brazo: b, falda: !!q }));
  g.forma("M-900,-560 V-636 H-500 V-560", { c: "#1d5ea8" }); g.forma(caja(-930, -650, 460, 16, 5), { c: "#8cc4ee" }); for (const x of [-860, -760, -660, -560]) { g.linea(elipse(x, -662, 26, 7), { w: 2.4 }); for (let k = 0; k < 5; k++) g.forma(elipse(x - 16 + k * 8, -670 - (k % 2) * 7, 5), { c: "#cfe6fb", w: 1.4 }); } gente(g, -970, -560, 160, { brazo: 0.7 }); gente(g, -430, -560, 164, { brazo: 0.6, falda: true }); g.forma(caja(-790, -806, 200, 116, 6), { c: "#2467b6" }); g.linea("M-690,-790 V-748 L-664,-736", { w: 4 }); g.linea(elipse(-690, -748, 44), { w: 3, afila: 1 });
  g.forma("M-930,-840 V-900 Q-930,-918 -912,-918 H-620 Q-602,-918 -602,-900 V-840 Z", { c: "#1d5ea8" }); g.forma("M-940,-840 V-960 H-916 V-840 Z", { c: "#2f74bd" }); g.forma("M-890,-918 C-890,-960 -640,-960 -610,-918 Z", { c: "#8cc4ee" }); g.forma(elipse(-880, -934, 26, 20), { c: "#cfe6fb" }); g.forma(elipse(-690, -966, 34, 17), { c: "#5ea2dd" }); g.forma("M-672,-976 L-664,-998 L-654,-982 L-642,-998 L-638,-972 Q-650,-956 -668,-962 Z", { c: "#5ea2dd" }); tx(g, "Z", -856, -990, 40, { a: 0.9 }); tx(g, "z", -826, -1018, 30, { a: 0.8 }); g.forma(caja(-500, -1000, 110, 160), { c: "#1d5ea8" }); g.linea("M-500,-946 H-390 M-500,-894 H-390", { w: 2 });
  g.forma(caja(-560, -1230, 180, 110, 8), { c: "#2467b6" }); g.linea("M-540,-1190 Q-500,-1220 -470,-1176 T-400,-1190", { w: 3 }); gente(g, -760, -1120, 166, { brazo: 1 }); g.linea("M-716,-1212 L-702,-1240", { w: 5 }); g.forma(elipse(-700, -1246, 10), { c: TZ }); gente(g, -900, -1120, 156, { brazo: 0.9, falda: true }); gente(g, -650, -1120, 150, { brazo: 0.3 }); for (const [x, y] of [[-830, -1300], [-690, -1320], [-600, -1290]]) { g.forma(elipse(x, y, 9, 7), { c: TZ, w: 1 }); g.linea(`M${x + 8},${y} V${y - 34} L${x + 22},${y - 26}`, { w: 3 }); }
  // azotea: pretil, chimeneas, antena, depósito
  muro(XI0 - 14, -1440, 40, 40); muro(XI1 - 26, -1440, 40, 40); g.linea(`M${XI0},-1430 H${XI1}`, { w: 3 }); g.forma("M-930,-1400 V-1560 H-850 V-1400 Z", { c: "#1d5ea8" }); g.forma(caja(-942, -1578, 104, 20), { c: "#2f74bd" }); g.linea("M-620,-1400 V-1700", { w: 4 }); for (const y of [-1690, -1660, -1630]) g.linea(`M${-660 + (y + 1690) * 0.2},${y} H${-580 - (y + 1690) * 0.2}`, { w: 3 }); g.forma(caja(-520, -1520, 110, 90, 10), { c: "#1d5ea8" }); g.linea("M-500,-1430 V-1400 M-430,-1430 V-1400 M-520,-1490 H-410", { w: 3 });
}
/** la regla del precio, pegada al edificio: 1 raya = 1 €; cota de verdad (56 unidades por euro) */
export const XR = -268;
function regla(g) {
  g.mancha(caja(XR - 34, yDe(43), 92, yDe(13) - yDe(43)), "#0d3268"); g.linea(`M${XR - 34},${yDe(43)} V${yDe(14.5)}`, { w: 3, afila: 1 }); g.linea(`M${XR + 58},${yDe(43)} V${yDe(14.5)}`, { w: 4.5, afila: 1 });
  for (let e = 15; e <= 42; e++) { const y = yDe(e), G = e % 5 === 0; g.linea(`M${XR + 58},${y} H${XR + (G ? -4 : 34)}`, { w: G ? 6 : 3, a: G ? 1 : 0.8, afila: 0.7 }); }
}
function fachada(g) { // la empresa del coche (no se dice hasta el final): bajo con puertas de garaje, tres plantas de oficinas vacías
  const x0 = 380, x1 = 1130, c = "#134683"; g.mancha(caja(x0, -1150, x1 - x0, 1150), c); g.mancha(caja(x0, -1150, 60, 1150), "rgba(140,196,238,.10)"); g.linea(`M${x0},-1160 V0`, { w: 5, afila: 0.8 }); for (const y of [-1150, -870, -590, -310]) { g.linea(`M${x0 - 22},${y} H${x1}`, { w: 5, afila: 0.8 }); g.linea(`M${x0 - 10},${y + 20} H${x1}`, { w: 2, a: 0.6 }); }
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const x = x0 + 56 + i * 178, y = -1096 + j * 280; g.forma(caja(x, y, 110, 176), { c: (i + j * 3) % 4 === 1 ? "#5ea2dd" : "#0f3a72", w: 3 }); g.linea(`M${x + 55},${y} V${y + 176} M${x},${y + 88} H${x + 110}`, { w: 2.2 }); g.forma(caja(x - 10, y + 176, 130, 13), { c: "#2f74bd", w: 2.4 }); if ((i * 7 + j * 5) % 4 === 0) { g.abre(caja(x, y, 110, 176)); g.rayado([x, y, x + 110, y + 176], { paso: 13, w: 1.5, a: 0.55 }); g.cierra(); } }
  for (let y = -290; y < 0; y += 40) g.linea(`M${x0 + 4},${y} H${x0 + 70}`, { w: 1.6, a: 0.5 });
  g.linea(`M${x0},-1150 L${x0},-1196 H${x1}`, { w: 4 }); g.forma(caja(x0 + 262, -1256, 130, 60, 6), { c: "#1d5ea8" }); g.linea(`M${x0 + 327},-1256 V-1196`, { w: 2 }); g.linea(`M${x0 + 420},-1196 V-1400 M${x0 + 390},-1370 H${x0 + 450} M${x0 + 398},-1340 H${x0 + 442}`, { w: 3.4 }); g.forma(caja(x0 + 520, -1330, 90, 134), { c: "#1d5ea8" }); g.forma(caja(x0 + 508, -1346, 114, 18), { c: "#2f74bd" });
  // bajo
  for (const x of [x0 + 90, x0 + 430]) { g.forma(caja(x, -230, 280, 230, 6), { c: "#0f3a72", w: 4 }); for (let y = -200; y < -10; y += 28) g.linea(`M${x + 6},${y} H${x + 274}`, { w: 2, a: 0.7 }); }
}
export const HUECO = 300; // medio ancho de la trampilla de la calle
function calle(g) {
  g.mancha("M-3000,0 H3000 V3000 H-3000 Z", "#0d2d62"); g.abre("M-3000,0 H3000 V1200 H-3000 Z"); g.rayado([-1700, 0, 1700, 1200], { paso: 30, w: 1.8, a: 0.26, corte: 0.5 }); g.cierra();
  for (let i = 0; i < 70; i++) { const x = (azar(i * 2.9) - 0.5) * 3400, y = 190 + azar(i * 6.1) * 1100; if (Math.abs(x) < 700 && y < 900) continue; g.linea(elipse(x, y, 10 + 16 * azar(i), 7 + 8 * azar(i + 5), azar(i * 3)), { w: 2, a: 0.5 }); }
  // acera, calzada y losa
  g.forma("M-3000,0 H-340 V26 H-3000 Z", { c: "#2f74bd", w: 4 }); g.forma("M340,0 H3000 V26 H340 Z", { c: "#2f74bd", w: 4 }); for (let x = -1500; x < 1500; x += 90) if (Math.abs(x) > 360) g.linea(`M${x},2 V24`, { w: 2, a: 0.7 });
  const losa = (x, w) => { g.forma(caja(x, 26, w, TECHO - 26), { c: "#1b5599", w: 4 }); rayada(g, caja(x, 26, w, TECHO - 26), { b: [x, 26, x + w, TECHO], paso: 16, w: 2.4, a: 0.6 }); }; losa(-740, 740 - HUECO); losa(HUECO, 740 - HUECO);
}
/** el garaje de la empresa en corte: pared del fondo con pilares, coches tapados, cartel y suelo a 0 € */
export const GX = 690;
function garaje(g) {
  g.mancha(caja(-HUECO, 0, HUECO * 2, TECHO + 2), "#0e3468"); for (const q of [-1, 1]) g.linea(`M${q * HUECO},26 V${TECHO}`, { w: 4, afila: 1 });
  g.mancha(caja(-GX, TECHO, GX * 2, SUELO - TECHO), "#12407c"); g.abre(caja(-GX, TECHO, GX * 2, SUELO - TECHO)); g.mancha(caja(-GX, TECHO, GX * 2, 210), "rgba(6,22,52,.28)"); for (let x = -GX; x < GX; x += 230) { g.linea(`M${x},${TECHO} V${SUELO}`, { w: 2, a: 0.35, afila: 1 }); for (const y of [270, 500, 700]) g.forma(elipse(x + 24, y, 5), { c: AZ[4], w: 1.4 }); } g.linea(`M${-GX},${SUELO - 210} H${GX}`, { w: 2, a: 0.35, afila: 1 });
  g.mancha(caja(-GX, SUELO - 70, GX * 2, 70), "#154a8b"); g.linea(`M${-GX},${SUELO - 70} H${GX}`, { w: 2.6, a: 0.7, afila: 1 });
  // conductos y lámparas
  g.forma(caja(-GX, TECHO + 26, GX * 2, 40), { c: "#1d5ea8", w: 3 }); for (let x = -GX + 60; x < GX; x += 120) g.linea(`M${x},${TECHO + 26} V${TECHO + 66}`, { w: 2, a: 0.7 }); g.cierra();
  for (const x of [-GX + 60, GX - 116]) { g.forma(caja(x, TECHO, 56, SUELO - TECHO), { c: "#2467b6", w: 4 }); g.abre(caja(x, SUELO - 190, 56, 120)); for (let y = SUELO - 260; y < SUELO; y += 44) g.mancha(`M${x},${y + 40} L${x + 56},${y} V${y + 22} L${x},${y + 62} Z`, "#bfe0fa"); g.cierra(); g.linea(`M${x},${SUELO - 190} H${x + 56} M${x},${SUELO - 70} H${x + 56}`, { w: 3 }); }
  // muros y suelo en corte
  for (const x of [-GX - 50, GX]) { g.forma(caja(x, 26, 50, SUELO - 26 + 50), { c: "#2f74bd", w: 4 }); rayada(g, caja(x, 26, 50, SUELO + 24), { b: [x, 26, x + 50, SUELO + 50], paso: 13, w: 2, a: 0.7 }); } g.forma(caja(-GX - 50, SUELO, GX * 2 + 100, 50), { c: "#2f74bd", w: 5 }); rayada(g, caja(-GX - 50, SUELO, GX * 2 + 100, 50), { b: [-GX - 50, SUELO, GX + 50, SUELO + 50], paso: 13, w: 2, a: 0.7 });
}
function subsuelo(g) { // alcantarilla con vecino, y un fósil que nadie ha pedido
  g.forma(elipse(-1010, 470, 190), { c: "#2f74bd", w: 5 }); g.forma(elipse(-1010, 470, 154), { c: "#0a2450", w: 4 }); g.abre(elipse(-1010, 470, 154)); g.mancha("M-1200,520 H-800 V700 H-1200 Z", "#2467b6"); g.linea("M-1170,520 Q-1130,508 -1090,520 T-1010,520 T-930,520 T-850,520", { w: 4 }); g.cierra(); g.forma("M-1040,512 C-1040,476 -984,470 -966,496 L-950,512 Z", { c: "#8cc4ee" }); g.forma(elipse(-978, 480, 8), { c: "#cfe6fb", w: 2 }); g.linea("M-1040,508 C-1070,500 -1080,486 -1096,492", { w: 4 }); g.forma("M-1000,470 L-990,432 L-978,466 Z", { c: "#cfe6fb" });
  g.linea("M940,520 C1000,470 1080,470 1150,520 C1220,570 1290,570 1340,520", { w: 7 }); for (let i = 0; i < 8; i++) g.linea(`M${980 + i * 34},${486 + 10 * Math.sin(i)} q-6,-34 -20,-44 M${980 + i * 34},${492 + 10 * Math.sin(i)} q0,36 -14,48`, { w: 5 }); g.forma("M880,500 C880,462 936,456 950,500 L944,540 L892,540 Z", { c: "#8cc4ee" }); g.forma(elipse(906, 498, 9), { c: AZ[1] }); g.forma(caja(860, 190, 300, 60, 30), { c: "#1d5ea8", w: 4 }); g.forma(caja(840, 180, 30, 80, 6), { c: "#2f74bd", w: 4 });
}
export const accion = new Capa((g) => { seccion(g); regla(g); fachada(g); calle(g); subsuelo(g); garaje(g); }, { d: 0, polvo: 0.32, w: 3 });
// números de la regla, en grande y vivos (se dibujan aparte para poder encenderlos)
export const PRECIOS = [15, 20, 25, 30, 35, 40];

// ---------- primer término (d < 0): farolas, cables con banderines y copas de árbol, en azul muy oscuro ----------
export const cerca = new Capa((g) => { const c = "#082046", l = { w: 2.6, la: 0.75 };
  for (const [x, s] of [[-640, 1], [660, -1]]) { g.forma(`M${x - 9},300 V-470 H${x + 9} V300 Z`, { c, ...l }); g.forma(caja(x - 20, -40, 40, 60, 4), { c, ...l }); g.linea(`M${x},-470 C${x},-560 ${x + 100 * s},-560 ${x + 104 * s},-500`, { w: 12, c }); g.linea(`M${x + 8 * s},-478 C${x + 8 * s},-548 ${x + 92 * s},-552 ${x + 96 * s},-500`, { w: 2, a: 0.7 }); g.forma(`M${x + 66 * s},-500 H${x + 142 * s} L${x + 128 * s},-454 H${x + 80 * s} Z`, { c, ...l }); }
}, { d: -0.32, polvo: 0.2 });
