// edificio.js — el decorado: un bloque de pisos en sección cuyas plantas son las viñetas de una página de tebeo.
// Coordenadas de mundo (unidades ≈ px a zoom 1): suelo de la calle en y = 0; cada planta sube 660 (600 de viñeta + 60 de forjado = la «calle» entre viñetas).
//   hueco de la escalera x 20–200 · rellano 200–470 · piso 492–1102 · muro derecho 1102–1138. Todo son Piezas de tinta2d.js: se dibujan una vez y se reutilizan.
import { Pieza, elipse, caja, camino, poli, curva, nube, estrella, mueve, azar, ruido, TINTA, SOMBRA, lerp, clamp, FUENTE2 } from "../../toolkit/escena2d/tinta2d.js";

export const C = { tinta: TINTA, papel: "#f8ecd0", crema: "#f6dfae", rojo: "#e8362c", ambar: "#ffb31f", oro: "#ffc93c", verde: "#22C55E", botella: "#1f7a55", zocalo: "#6fa287", rosa: "#ffb09c", rosa2: "#f4897f", magenta: "#b72c74", teal: "#1f9aa0", azul: "#24346e", petroleo: "#4f9fb5", naranja: "#f2762e", madera: "#a45a2a", madera2: "#7b3f1d", blanco: "#fff8e6", gris: "#c3cad6", lila: "#8c6bb1", mostaza: "#ffcf57" };
export const PLANTA = 660, ALTO = 600, X_PISO = 492, ANCHO = 610, BASE = { portal: 0, madre: -660, tia: -1320, hermano: -1980, azotea: -2640 };

// ---------- utensilios de dibujo ----------
function suelo(g, x0, x1, y0, y1, n, cx, a, b, lin = 2.4) { // suelo de baldosas en perspectiva (fuga en cx)
  g.mancha(caja(x0, y0, x1 - x0, y1 - y0), a); const W = x1 - x0, pz = (x) => cx + (x - cx) * 0.8;
  for (let f = 0; f < 2; f++) { const ya = lerp(y0, y1, f ? 0.42 : 0), yb = lerp(y0, y1, f ? 1 : 0.42); for (let i = -1; i <= n; i++) if ((i + f) % 2) { const k = W / n, X = (i0, y) => { const t = (y - y0) / (y1 - y0), xx = x0 + i0 * k; return lerp(pz(xx), xx, t); }; g.mancha(poli([[X(i, ya), ya], [X(i + 1, ya), ya], [X(i + 1, yb), yb], [X(i, yb), yb]]), b); } }
  g.linea(`M${x0},${lerp(y0, y1, 0.42)} H${x1}`, { w: lin, a: 0.5 }); g.linea(`M${x0},${y0} H${x1}`, { w: 4.5, afila: 1 });
}
function cuadro(g, x, y, w, h, marco, fondo, fn, r = 0) { g.forma(caja(x + 7, y + 8, w, h, r), { c: SOMBRA, w: 0 }); g.forma(caja(x, y, w, h, r), { c: marco, sombra: 5, w: 4 }); const m = Math.min(w, h) * 0.13; g.forma(caja(x + m, y + m, w - 2 * m, h - 2 * m, r), { c: fondo, w: 2.6, fn: fn ? (q) => fn(q, x + m, y + m, w - 2 * m, h - 2 * m) : null }); }
const paisaje = (q, x, y, w, h) => { q.mancha(caja(x, y, w, h), "#ffd9a0"); q.mancha(elipse(x + w * 0.7, y + h * 0.34, w * 0.13), "#f2762e"); q.mancha(`M${x},${y + h} V${y + h * 0.6} Q${x + w * 0.3},${y + h * 0.35} ${x + w * 0.55},${y + h * 0.66} Q${x + w * 0.8},${y + h * 0.5} ${x + w},${y + h * 0.7} V${y + h} Z`, "#4f9fb5"); };
const retrato = (col, pelo) => (q, x, y, w, h) => { q.mancha(caja(x, y, w, h), col); q.mancha(elipse(x + w / 2, y + h * 1.02, w * 0.4, h * 0.36), pelo); q.mancha(elipse(x + w / 2, y + h * 0.44, w * 0.2, h * 0.24), "#f3c9a2"); q.mancha(elipse(x + w / 2, y + h * 0.3, w * 0.25, h * 0.17), pelo); };
export function maceta(g, x, y, s = 1, tipo = 0, col = "#d9693a") {
  const E = (d) => mueve(d, ([a, b]) => [x + a * s, y + b * s]);
  if (tipo === 0) { for (let i = 0; i < 9; i++) { const a = -1.57 + (i - 4) * 0.33, L = 92 - Math.abs(i - 4) * 9, ex = Math.cos(a) * L, ey = -46 + Math.sin(a) * L, n = [-Math.sin(a) * 12, Math.cos(a) * 12]; g.forma(E(`M0,-44 Q${ex * 0.5 + n[0]},${-44 + (ey + 44) * 0.6 + n[1]} ${ex},${ey} Q${ex * 0.5 - n[0]},${-44 + (ey + 44) * 0.6 - n[1]} 0,-44 Z`), { c: i % 2 ? "#2c8f5a" : "#1f7a55", sombra: 4 * s, w: 3.2 * s + 0.6 }); } }
  else if (tipo === 1) { for (const [a, b, r] of [[-26, -74, 22], [22, -80, 24], [0, -104, 24], [-40, -50, 16], [42, -54, 16]]) g.forma(E(nube(a, b, r * 1.15, r, 7, a)), { c: "#2c8f5a", sombra: 6 * s, w: 3.4 * s + 0.6 }); for (const [a, b] of [[-28, -80], [18, -92], [2, -116], [36, -66], [-42, -54], [-6, -78]]) { g.forma(E(elipse(a, b, 8)), { c: C.rojo, w: 2.4 * s + 0.4 }); g.mancha(E(elipse(a - 1, b - 1, 2.6)), "#ffd23f"); } }
  else { for (let i = 0; i < 6; i++) { const a = -2.5 + i * 0.38, L = 120 + 20 * azar(i); g.forma(E(`M0,-40 Q${Math.cos(a) * L * 0.4},${-40 + Math.sin(a) * L * 1.1} ${Math.cos(a) * L},${-40 + Math.sin(a) * L * 0.72} Q${Math.cos(a) * L * 0.5},${-30 + Math.sin(a) * L * 0.7} 0,-40 Z`), { c: i % 2 ? "#3fa06a" : "#2c8f5a", sombra: 5 * s, w: 3.4 * s + 0.6 }); } }
  g.forma(E("M-32,-44 H32 L24,0 H-24 Z"), { c: col, sombra: 9 * s, trama: 1, w: 4 * s + 0.6 }); g.forma(E(caja(-37, -56, 74, 15, 3)), { c: col, sombra: 5 * s, w: 4 * s + 0.6 });
}
export const gato = new Pieza((g) => { // el gato: blanco, gordo y con muy mala leche
  g.forma("M58,-16 C92,-20 96,-62 74,-74 C92,-72 112,-44 98,-12 C92,2 66,2 56,-2 Z", { c: "#fff8e6", sombra: 7, w: 4 });
  g.forma("M-58,0 C-72,-46 -40,-78 6,-78 C50,-78 72,-40 62,0 Z", { c: "#fff8e6", sombra: 13, trama: 1, w: 5 });
  g.forma("M-68,-74 L-72,-112 L-48,-96 C-38,-100 -22,-100 -12,-96 L10,-112 L8,-74 C10,-44 -10,-34 -30,-34 C-50,-34 -70,-44 -68,-74 Z", { c: "#fff8e6", sombra: 8, w: 5 });
  g.mancha("M-66,-86 L-67,-103 L-54,-94 Z", "#ffb09c"); g.mancha("M5,-86 L6,-103 L-7,-94 Z", "#ffb09c");
  for (const s of [-1, 1]) { g.forma(elipse(-30 + s * 18, -72, 9, 8), { c: "#ffd23f", w: 2.4 }); g.mancha(elipse(-30 + s * 17, -71, 3, 6), TINTA); g.linea(`M${-30 + s * 30},-88 L${-30 + s * 6},-79`, { w: 5.5, afila: 0.5 }); }
  g.forma("M-35,-60 H-25 L-30,-54 Z", { c: "#f4897f", w: 2 }); g.linea("M-30,-54 V-49 M-42,-44 Q-34,-52 -30,-49 Q-26,-52 -18,-44", { w: 3 });
  g.linea("M-52,-58 L-78,-62 M-52,-54 L-76,-50 M-8,-58 L18,-62 M-8,-54 L16,-50", { w: 2 }); g.linea("M-30,-4 Q-26,-18 -34,-26 M6,-2 Q10,-18 2,-28", { w: 3 });
});

// ---------- 1.º TU MADRE ----------
const flor = (g, x, y, c) => { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; g.mancha(elipse(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 5), c); } g.mancha(elipse(x, y, 3.6), C.rojo); };
export const pisoMadre = new Pieza((g) => { g.abre(caja(0, -600, 610, 600));
  g.mancha(caja(0, -600, 610, 600), C.mostaza); for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) flor(g, 34 + i * 74 + (j % 2) * 37, -572 + j * 62, "#fff0b8");
  g.mancha(caja(0, -196, 610, 150), "#7fb08c"); for (let i = 0; i < 11; i++) g.linea(`M${20 + i * 58},-186 V-56`, { w: 2.2, a: 0.45 }); g.forma(caja(-6, -208, 622, 14), { c: "#3e8c66", sombra: 5, w: 3.4 });
  g.mancha("M0,-600 H610 V-560 L560,-580 H0 Z", SOMBRA); g.forma(caja(-6, -606, 622, 18), { c: "#fff0c8", w: 3.4 });
  suelo(g, 0, 610, -46, 0, 11, 300, "#e98a55", "#f7d9a4");
  // ventana con cortina de ganchillo
  g.forma(caja(424, -520, 150, 210, 4), { c: "#fff8e6", sombra: 6, w: 5 }); g.forma(caja(438, -506, 122, 182), { c: "#8ed0cf", w: 3, fn: (q) => { q.mancha("M438,-324 V-400 L470,-430 L500,-400 V-324 Z", "#f3b98a"); q.mancha("M500,-324 V-380 H560 V-324 Z", "#e79a7c"); q.linea("M446,-420 L478,-500 M462,-410 L496,-500", { c: "#fff", w: 5, a: 0.5 }); } });
  g.linea("M499,-506 V-324 M438,-416 H560", { w: 4, afila: 1 }); for (const s of [0, 1]) { const x = s ? 574 : 424, k = s ? -1 : 1; g.forma(`M${x - 14 * k},-530 H${x + 62 * k} C${x + 58 * k},-470 ${x + 20 * k},-450 ${x + 6 * k},-390 L${x - 16 * k},-376 Z`, { c: "#fff8e6", sombra: 9, trama: 1, w: 4 }); } g.forma(caja(398, -540, 202, 12, 5), { c: C.madera, sombra: 4, w: 3.6 });
  // fotos en familia
  cuadro(g, 40, -510, 104, 82, C.madera, "#fff", paisaje); cuadro(g, 164, -528, 70, 92, "#f0b73c", "#fff", retrato("#8ed0cf", "#6b3a22")); cuadro(g, 164, -420, 74, 60, C.madera2, "#fff", retrato("#ffb09c", "#c9c2b8")); cuadro(g, 62, -412, 82, 62, "#f0b73c", "#fff", retrato("#b7e07a", "#2b1b3a")); cuadro(g, 262, -482, 120, 96, "#e8362c", "#fff8e6", (q, x, y, w, h) => { q.linea(`M${x + 10},${y + h / 2} l12,-12 l12,12 l12,-12 l12,12 l12,-12 l10,10`, { c: C.rojo, w: 4, afila: 1 }); q.linea(`M${x + 16},${y + h * 0.78} H${x + w - 16} M${x + 16},${y + h * 0.22} H${x + w - 16}`, { c: C.botella, w: 4, afila: 1 }); });
  // aparador con tele y vajilla
  g.sueloSombra(136, -16, 140, 14); g.forma(caja(18, -150, 236, 128, 5), { c: C.madera, sombra: 14, trama: 2, w: 5.5 }); g.forma(caja(8, -166, 256, 20, 4), { c: "#c4743a", sombra: 6, w: 5 }); for (const x of [32, 144]) { g.forma(caja(x, -132, 98, 92, 3), { c: "#bb6a33", sombra: 6, w: 3.4 }); g.linea(`M${x + 14},-116 H${x + 84} V-56 H${x + 14} Z`, { w: 2.4 }); g.forma(elipse(x + (x < 100 ? 84 : 12), -86, 5), { c: C.oro, w: 2.6 }); } g.forma(caja(26, -24, 16, 16), { c: C.madera2, w: 3 }); g.forma(caja(228, -24, 16, 16), { c: C.madera2, w: 3 });
  g.forma("M46,-166 C36,-186 40,-262 52,-270 H178 C190,-262 192,-186 184,-166 Z", { c: "#8a4a26", sombra: 12, w: 5.5 }); g.forma(caja(62, -258, 82, 76, 14), { c: "#2f4a5e", sombra: 0, w: 4, fn: (q) => { q.mancha("M62,-182 L120,-262 H150 L92,-182 Z", "rgba(255,255,255,.22)"); q.linea("M70,-206 H136 M70,-222 H120 M70,-238 H130", { c: "#8ed0cf", w: 3, a: 0.7 }); } }); g.forma(elipse(165, -240, 8), { c: C.oro, w: 2.6 }); g.forma(elipse(165, -214, 8), { c: C.oro, w: 2.6 }); g.linea("M112,-270 L88,-318 M118,-270 L150,-322", { w: 4 }); g.mancha(elipse(88, -318, 5), TINTA); g.mancha(elipse(150, -322, 5), TINTA);
  g.forma("M70,-270 C80,-288 142,-288 152,-270 L144,-254 L132,-266 L120,-252 L108,-266 L96,-252 L84,-266 Z", { c: "#fff8e6", w: 3 }); g.forma(caja(212, -200, 34, 34, 6), { c: "#4f9fb5", sombra: 5, w: 3.4 }); g.linea("M229,-200 q-10,-22 4,-34 M229,-200 q14,-14 22,-24", { c: C.botella, w: 4 }); g.forma(elipse(233, -238, 9), { c: C.rojo, w: 2.6 }); g.forma(elipse(253, -226, 8), { c: C.oro, w: 2.6 });
  // mesa camilla con croquetas que humean
  g.sueloSombra(404, -12, 150, 16); g.forma("M296,-150 C304,-100 290,-40 282,-10 C330,2 480,2 528,-10 C518,-40 506,-100 514,-150 Z", { c: C.botella, sombra: 20, trama: 2, tramaD: 54, w: 5.5 }); g.linea("M330,-140 C332,-90 322,-40 318,-14 M368,-140 C370,-90 366,-40 364,-8 M444,-140 C442,-90 448,-40 450,-8 M484,-140 C482,-90 492,-40 496,-14", { w: 3 });
  g.linea("M284,-24 C330,-10 480,-10 526,-24", { c: C.oro, w: 6, afila: 1 }); g.forma(elipse(405, -152, 120, 19), { c: "#fff8e6", sombra: 5, w: 5 }); g.forma("M285,-152 L300,-118 L318,-140 L338,-112 L360,-136 L382,-108 L405,-134 L428,-108 L450,-136 L472,-112 L492,-140 L510,-118 L525,-152 C500,-134 310,-134 285,-152 Z", { c: "#fff8e6", sombra: 4, w: 4 });
  g.forma(elipse(392, -162, 58, 11), { c: "#8ed0cf", sombra: 4, w: 4 }); for (const [x, y] of [[360, -170], [384, -172], [408, -171], [428, -168], [372, -183], [396, -185], [416, -182], [390, -196]]) g.forma(elipse(x, y, 15, 9, 0.1 * (x % 3)), { c: "#e39a3c", sombra: 4, w: 3.4 }); g.forma(caja(476, -186, 26, 30, 5), { c: C.rojo, sombra: 5, w: 3.4 });
  // butaca
  g.sueloSombra(560, -10, 70, 10);
  g.cierra(); }, { pulso: 1.8 });
export const butacaMadre = new Pieza((g) => { g.forma("M-54,0 V-70 C-62,-160 -44,-196 6,-196 C56,-196 66,-160 58,-70 V0 Z", { c: "#c9543a", sombra: 13, trama: 2, w: 5.5 }); g.forma("M-30,-92 H40 V-34 H-30 Z", { c: "#df6f4c", sombra: 6, w: 4 }); g.forma("M-66,-96 C-66,-118 -30,-118 -30,-96 V0 H-66 Z", { c: "#c9543a", sombra: 7, w: 5 }); g.forma("M34,-96 C34,-118 72,-118 72,-96 V0 H34 Z", { c: "#c9543a", sombra: 9, w: 5 }); g.forma("M-30,-196 H44 L38,-150 L28,-160 L16,-146 L4,-160 L-8,-146 L-20,-160 Z", { c: "#fff8e6", w: 3.4 }); });

// ---------- 2.º TU TÍA: fondo (se queda con el piso al arrancarlo) y muebles sueltos (flotan, resbalan y saltan) ----------
const hojaPalma = (g, x, y, r, s, c) => { for (let i = 0; i < 7; i++) { const a = r + (i - 3) * 0.36, L = s * (1 - Math.abs(i - 3) * 0.1), ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L, n = [-Math.sin(a) * s * 0.1, Math.cos(a) * s * 0.1]; g.mancha(`M${x},${y} Q${(x + ex) / 2 + n[0]},${(y + ey) / 2 + n[1]} ${ex},${ey} Q${(x + ex) / 2 - n[0]},${(y + ey) / 2 - n[1]} ${x},${y} Z`, c); } };
export const pisoTia = new Pieza((g) => { g.abre(caja(0, -600, 610, 600));
  g.mancha(caja(0, -600, 610, 600), C.rosa); for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) hojaPalma(g, 30 + i * 112 + (j % 2) * 56, -548 + j * 112, -0.6 - (i + j) % 2 * 1.9, 58, "#f8968a");
  g.mancha(caja(0, -130, 610, 84), "#fff0dc"); for (let i = 0; i < 6; i++) g.linea(`M${18 + i * 100},-118 h72 v58 h-72 Z`, { w: 2.2, a: 0.5 }); g.forma(caja(-6, -142, 622, 13), { c: "#fff8e6", sombra: 5, w: 3.4 });
  g.mancha("M0,-600 H610 V-556 L556,-578 H0 Z", SOMBRA); g.forma(caja(-6, -606, 622, 18), { c: "#fff8e6", w: 3.4 });
  suelo(g, 0, 610, -46, 0, 11, 300, "#fff0dc", "#8c3f8a");
  // balcón a la derecha con cortinón fucsia
  g.forma(caja(452, -470, 140, 424, 4), { c: "#fff8e6", sombra: 6, w: 5 }); g.forma(caja(466, -456, 112, 404), { c: "#8ed0cf", w: 3.4, fn: (q) => { q.mancha("M466,-52 V-210 H520 V-250 H578 V-52 Z", "#f3b98a"); q.mancha("M466,-52 V-150 H578 V-52 Z", "#e08a72"); q.linea("M480,-330 L520,-440 M500,-320 L544,-440", { c: "#fff", w: 6, a: 0.45 }); } }); g.linea("M522,-456 V-52 M466,-250 H578", { w: 4, afila: 1 });
  g.forma("M428,-500 H506 C500,-400 470,-330 446,-260 C440,-190 452,-110 456,-46 H424 Z", { c: C.magenta, sombra: 12, trama: 2, w: 5 }); g.linea("M446,-490 C446,-400 440,-330 436,-262 M470,-490 C466,-410 452,-340 442,-280", { w: 3 }); g.forma(caja(424, -272, 30, 14, 6), { c: C.oro, w: 3 }); g.forma(caja(404, -510, 200, 14, 7), { c: C.oro, sombra: 4, w: 4 });
  // papel pintado y marcos dorados
  cuadro(g, 46, -520, 96, 116, C.oro, "#fff", retrato("#1f9aa0", "#b72c74"), 40); cuadro(g, 166, -470, 74, 74, C.oro, "#fff", retrato("#ffcf57", "#24346e"), 34); cuadro(g, 52, -384, 84, 68, C.oro, "#fff", paisaje, 6); g.cierra();
}, { pulso: 1.8 });
const leopardo = (g, x0, y0, x1, y1, n, s0 = 1) => { for (let i = 0; i < n; i++) { const x = lerp(x0, x1, azar(i * 2.3 + s0)), y = lerp(y0, y1, azar(i * 4.1 + s0 + 9)), r = 5 + 5 * azar(i + s0); g.linea(elipse(x, y, r * 1.2, r, azar(i) * 3, 0.4, 4.6), { w: 4.4, c: "#7b3f1d", afila: 0.4 }); g.mancha(elipse(x, y, r * 0.45), "#c77a2c"); } };
export const sofa = new Pieza((g) => { // sofá de leopardo
  g.forma("M-150,-24 V-96 C-150,-130 -112,-136 -98,-112 C-92,-190 -40,-206 0,-190 C40,-206 92,-190 98,-112 C112,-136 150,-130 150,-96 V-24 Z", { c: "#ffc25a", sombra: 16, trama: 2, tramaD: 40, w: 5.5, fn: (q) => leopardo(q, -140, -180, 140, -40, 46) });
  g.forma("M-98,-84 C-60,-98 60,-98 98,-84 V-40 H-98 Z", { c: "#ffd27c", sombra: 8, w: 4.5, fn: (q) => leopardo(q, -92, -90, 92, -44, 18, 5) }); g.linea("M0,-92 V-42", { w: 3.4 }); g.linea("M0,-190 C-6,-170 -4,-130 0,-96", { w: 3 });
  g.forma("M-150,-46 H150 V-20 H-150 Z", { c: C.oro, sombra: 6, w: 4.5 }); for (const x of [-132, 132]) g.forma(`M${x - 12},-20 H${x + 12} C${x + 10},-8 ${x + 4},-4 ${x + 8},2 H${x - 8} C${x - 4},-4 ${x - 10},-8 ${x - 12},-20 Z`, { c: C.oro, sombra: 3, w: 3.6 });
  g.forma("M46,-118 L104,-134 L112,-82 L54,-74 Z", { c: C.magenta, sombra: 7, w: 4 }); g.linea("M58,-108 L102,-84 M54,-86 L104,-122", { w: 2.4 });
});
export const lamparaPie = new Pieza((g) => { g.linea("M0,0 V-270", { w: 10, afila: 1 }); g.linea("M-1,-4 V-268", { w: 4, c: C.oro, afila: 1 }); g.forma("M-34,2 C-30,-14 30,-14 34,2 Z", { c: C.oro, sombra: 4, w: 4 }); g.forma("M-34,-344 H34 L64,-262 C30,-250 -30,-250 -64,-262 Z", { c: "#ffe08a", sombra: 11, trama: 1, w: 5 }); g.linea("M-14,-342 L-26,-258 M14,-342 L26,-258", { w: 2.4 }); for (let i = 0; i <= 10; i++) g.linea(`M${-60 + i * 12},${-256 + Math.abs(i - 5) * -1.2 + 2} v22`, { w: 3.4, c: C.magenta, afila: 0.5 }); });
export const tocador = new Pieza((g) => { // tocador con espejo redondo
  g.forma(elipse(0, -196, 72, 78), { c: C.oro, sombra: 8, w: 5 }); g.forma(elipse(0, -196, 56, 62), { c: "#c4ecea", w: 4, fn: (q) => { q.mancha("M-60,-150 L10,-264 H44 L-26,-150 Z", "rgba(255,255,255,.6)"); } }); for (let i = 0; i < 9; i++) { const a = Math.PI * 1.08 + i / 8 * Math.PI * 0.84; g.forma(elipse(Math.cos(a) * 82, -196 + Math.sin(a) * 88, 9), { c: "#fff0b8", w: 3 }); }
  g.forma(caja(-86, -124, 172, 22, 4), { c: "#fff8e6", sombra: 6, w: 4.5 }); g.forma(caja(-78, -102, 156, 44, 3), { c: "#ffd6c4", sombra: 8, w: 4.5 }); g.linea("M0,-102 V-58", { w: 3 }); g.forma(elipse(-38, -80, 5), { c: C.oro, w: 2.6 }); g.forma(elipse(38, -80, 5), { c: C.oro, w: 2.6 }); for (const s of [-1, 1]) g.forma(`M${s * 76},-58 C${s * 80},-30 ${s * 62},-20 ${s * 70},2 H${s * 58} C${s * 54},-24 ${s * 62},-34 ${s * 56},-58 Z`, { c: "#fff8e6", sombra: 3, w: 3.8 });
  g.forma("M-60,-124 v-24 q9,-12 18,0 v24 Z", { c: C.magenta, sombra: 4, w: 3 }); g.forma(caja(-30, -142, 20, 18, 3), { c: C.teal, w: 3 }); g.forma("M34,-124 C30,-146 60,-146 58,-124 Z", { c: C.oro, sombra: 3, w: 3 });
});
export const palmera = new Pieza((g) => maceta(g, 0, 0, 1.35, 2, C.magenta));
export const arana = new Pieza((g) => { // lámpara de araña; cuelga de (0,0)
  g.linea("M0,0 V-2 M0,-2 V74", { w: 5, afila: 1 }); g.forma("M-14,0 H14 L8,12 H-8 Z", { c: C.oro, w: 3.4 }); g.forma(elipse(0, 86, 13, 17), { c: C.oro, sombra: 4, w: 4 });
  for (const s of [-1, 1]) for (const [r, y] of [[78, 92], [42, 104]]) { g.linea(`M0,96 C${s * r * 0.4},${y + 34} ${s * r},${y + 30} ${s * r},${y}`, { w: 7, afila: 1 }); g.linea(`M0,96 C${s * r * 0.4},${y + 34} ${s * r},${y + 30} ${s * r},${y}`, { w: 2.6, c: C.oro, afila: 1 }); g.forma(`M${s * r - 11},${y - 2} H${s * r + 11} L${s * r + 6},${y + 8} H${s * r - 6} Z`, { c: C.oro, w: 3 }); g.forma(`M${s * r},${y - 34} C${s * r + 13},${y - 18} ${s * r + 9},${y - 4} ${s * r},${y - 3} C${s * r - 9},${y - 4} ${s * r - 13},${y - 18} ${s * r},${y - 34} Z`, { c: "#fff0b8", w: 3 }); }
  for (const [x, y] of [[0, 112], [-22, 126], [22, 126], [-58, 122], [58, 122], [0, 132]]) g.forma(`M${x},${y} l6,10 l-6,12 l-6,-12 Z`, { c: "#c4ecea", w: 2.4 });
});
export const jaula = new Pieza((g) => { // jaula con periquito; cuelga de (0,0)
  g.linea("M0,0 V26", { w: 4, afila: 1 }); g.forma("M-44,112 V66 C-44,10 44,10 44,66 V112 Z", { c: "rgba(255,248,230,.45)", w: 4.5 }); g.forma("M-8,92 C-22,84 -20,56 -2,52 C18,50 24,74 12,92 L22,112 L2,100 Z", { c: C.verde, sombra: 5, w: 3.4 }); g.forma("M-14,62 L-24,68 L-13,72 Z", { c: C.oro, w: 2.4 }); g.mancha(elipse(-4, 62, 3), TINTA); for (const x of [-26, -9, 9, 26]) g.linea(`M${x},112 V${40 - Math.abs(x) * -0.3}`, { w: 2.4, afila: 1 }); g.linea("M-44,72 H44", { w: 2.4, afila: 1 }); g.forma(caja(-50, 110, 100, 13, 4), { c: C.oro, sombra: 3, w: 4 }); g.linea("M-22,98 H24", { w: 4, afila: 1, c: C.madera });
});

// ---------- 3.º TU HERMANO ----------
export const pisoHermano = new Pieza((g) => { g.abre(caja(0, -600, 610, 600));
  g.mancha(caja(0, -600, 610, 600), C.petroleo); for (let j = 0; j < 6; j++) for (let i = 0; i < 7; i++) { const x = 44 + i * 92 + (j % 2) * 46, y = -556 + j * 86; g.mancha(elipse(x, y, 34, 34), "#66b0c2"); g.mancha(elipse(x, y, 21), C.petroleo); g.mancha(elipse(x, y, 10), "#ffb45e"); }
  g.mancha("M0,-600 H610 V-556 L556,-578 H0 Z", SOMBRA); g.forma(caja(-6, -606, 622, 18), { c: "#fff0c8", w: 3.4 }); g.forma(caja(-6, -64, 622, 18), { c: "#fff0c8", sombra: 5, w: 3.4 });
  suelo(g, 0, 610, -46, 0, 5, 300, "#d98f4e", "#c97b3c");
  // estantería con vinilos y trastos
  g.forma(caja(26, -500, 180, 13, 2), { c: C.madera, sombra: 4, w: 4 }); g.forma(caja(26, -384, 180, 13, 2), { c: C.madera, sombra: 4, w: 4 }); let x = 34; ["#e8362c", "#fff0c8", "#24346e", "#ffb31f", "#1f7a55", "#f4897f", "#8c6bb1", "#fff0c8", "#f2762e"].forEach((c, i) => { const w = 9 + 7 * azar(i), h = 60 + 18 * azar(i + 3); g.forma(caja(x, -500 - h, w, h, 1), { c, w: 2.8 }); x += w + 2; });
  g.forma(elipse(176, -530, 24, 28), { c: "#ffb31f", sombra: 6, w: 4 }); g.linea("M162,-540 h28 M160,-526 h32", { w: 2.6 }); g.forma(caja(38, -430, 74, 46, 5), { c: "#33203f", sombra: 6, w: 4 }); g.forma(elipse(58, -407, 13), { c: "#8d97aa", w: 3 }); g.forma(elipse(92, -407, 13), { c: "#8d97aa", w: 3 }); maceta(g, 164, -384, 0.62, 0, "#fff0c8");
  // bici colgada
  const by = -430; for (const cx of [330, 480]) { g.linea(elipse(cx, by, 54), { w: 8, afila: 1 }); g.linea(elipse(cx, by, 46), { w: 2.6, c: C.gris, afila: 1 }); for (let i = 0; i < 6; i++) { const a = i * 0.52; g.linea(`M${cx - Math.cos(a) * 46},${by - Math.sin(a) * 46} L${cx + Math.cos(a) * 46},${by + Math.sin(a) * 46}`, { w: 1.6, a: 0.8, afila: 1 }); } }
  for (const [w, c] of [[14, TINTA], [7, C.rojo]]) g.linea("M330,-430 L372,-512 H456 L404,-430 Z M372,-512 L404,-430 M480,-430 L448,-532", { w, c, afila: 1 }); g.linea("M448,-532 C470,-540 482,-530 478,-516", { w: 8 }); g.linea("M366,-526 L372,-512", { w: 7 }); g.forma("M344,-536 H388 L380,-524 H352 Z", { c: "#33203f", w: 3 });
  // tele con consola
  g.sueloSombra(486, -14, 120, 12); g.forma(caja(376, -98, 214, 66, 4), { c: "#fff0c8", sombra: 9, trama: 1, w: 5 }); g.linea("M483,-98 V-32", { w: 3 }); g.forma(caja(388, -34, 14, 18), { c: C.madera, w: 3 }); g.forma(caja(564, -34, 14, 18), { c: C.madera, w: 3 }); g.forma(caja(386, -248, 194, 124, 8), { c: "#33203f", sombra: 6, w: 5 }); g.forma(caja(398, -236, 170, 100, 3), { c: "#24346e", w: 3, fn: (q) => { q.mancha("M398,-160 H568 V-136 H398 Z", "#1f7a55"); q.mancha(caja(424, -196, 22, 36), "#ffb31f"); q.mancha(elipse(520, -206, 14), "#f4897f"); q.mancha(caja(470, -176, 40, 10), "#fff0c8"); q.mancha("M398,-136 L470,-236 H510 L438,-136 Z", "rgba(255,255,255,.14)"); } }); g.linea("M483,-124 V-98 M450,-98 H516", { w: 7, afila: 1 });
  cuadro(g, 246, -330, 96, 120, "#33203f", "#ffcf57", (q, a, b, w, h) => { q.mancha(elipse(a + w / 2, b + h * 0.44, w * 0.34), C.rojo); q.linea(`M${a + 10},${b + h * 0.84} H${a + w - 10}`, { w: 6, afila: 1 }); }); g.cierra();
}, { pulso: 1.8 });
export const mueblesHermano = new Pieza((g) => { // sofá cama, guitarra, pizzas
  g.sueloSombra(150, -8, 150, 12); g.forma("M10,-20 V-120 C10,-146 40,-146 44,-124 C60,-170 250,-170 262,-124 C268,-146 296,-146 296,-120 V-20 Z", { c: C.naranja, sombra: 14, trama: 2, w: 5.5 }); g.forma("M44,-86 H262 V-48 H44 Z", { c: "#ff9a4e", sombra: 7, w: 4.5 }); g.linea("M153,-86 V-48", { w: 3.4 }); g.forma("M180,-150 C214,-168 268,-150 276,-112 C284,-70 274,-40 268,-26 L214,-30 C222,-70 204,-110 176,-122 Z", { c: "#fff0c8", sombra: 8, w: 4.5 }); g.linea("M206,-150 L240,-32 M236,-150 L262,-60", { c: C.rojo, w: 5, afila: 1 });
  g.forma(caja(18, -22, 16, 22), { c: C.madera2, w: 3.4 }); g.forma(caja(274, -22, 16, 22), { c: C.madera2, w: 3.4 });
  g.forma("M322,-14 C296,-20 298,-70 324,-74 C318,-92 324,-108 340,-108 C356,-108 362,-92 356,-74 C382,-70 384,-20 358,-14 Z", { c: "#e39a3c", sombra: 8, w: 5 }); g.forma(elipse(340, -62, 11), { c: "#33203f", w: 3 }); g.linea("M340,-104 V-216", { w: 14, afila: 1 }); g.linea("M340,-104 V-214", { w: 7, c: C.madera, afila: 1 }); g.forma("M330,-214 H350 L354,-250 H326 Z", { c: C.madera2, w: 3.6 });
});

// ---------- rellano, escalera y puertas ----------
export const escalera = new Pieza((g) => { // tramo de hueco de 660 de alto (x 20–200): dos tramos de peldaños vistos de lado
  g.mancha(caja(20, -660, 186, 662), "#d9b98a"); g.mancha(caja(20, -660, 34, 662), "rgba(38,12,62,.18)"); g.puntos(caja(20, -660, 60, 662), 2);
  const tramo = (y0, dir) => { const n = 9, P = []; const x0 = dir > 0 ? 30 : 192, dx = 162 / n * dir, dy = 330 / n; for (let i = 0; i < n; i++) { P.push([x0 + dx * i, y0 - dy * i], [x0 + dx * i, y0 - dy * (i + 1)]); } P.push([x0 + dx * n, y0 - 330]); const abajo = [[x0 + dx * n, y0 - 330 + 54], [x0, y0 + 34]]; g.forma(poli([...P, ...abajo]), { c: "#f1ddb8", sombra: 8, trama: 1, w: 4 });
    for (let i = 0; i < n; i += 1) g.linea(`M${x0 + dx * (i + 0.5)},${y0 - dy * (i + 1)} v-66`, { w: 2.6, afila: 1 }); g.linea(`M${x0 + dx * 0.4},${y0 - dy - 66} L${x0 + dx * (n - 0.4)},${y0 - dy * n - 66}`, { w: 9, afila: 1 }); g.linea(`M${x0 + dx * 0.4},${y0 - dy - 68} L${x0 + dx * (n - 0.4)},${y0 - dy * n - 68}`, { w: 3.4, c: C.madera, afila: 1 }); };
  tramo(-330, -1); tramo(0, 1);
}, { pulso: 1 });
export const rellano = new Pieza((g) => { // pared del rellano (x 200–470)
  g.abre(caja(200, -600, 270, 600)); g.mancha(caja(200, -600, 270, 600), "#ffe7b6"); g.mancha(caja(200, -186, 270, 140), C.zocalo); g.linea("M190,-186 H480", { w: 5, afila: 1 }); g.linea("M190,-196 H480", { w: 2.4, afila: 1, a: 0.6 });
  g.mancha("M200,-600 H470 V-560 H200 Z", "rgba(38,12,62,.14)"); g.puntos(caja(436, -560, 38, 512), 2, { a: 0.22 }); g.linea("M212,-486 q14,18 6,34 q-8,16 6,30 M446,-240 q-10,-14 -2,-26 q8,-10 -2,-24", { w: 2.2, a: 0.6 });
  suelo(g, 200, 470, -46, 0, 6, 260, "#f7e6c4", "#c9543a"); g.cierra();
});
export const barandilla = new Pieza((g) => { g.linea("M196,0 V-108", { w: 13, afila: 1 }); g.linea("M196,-4 V-104", { w: 6, c: C.botella, afila: 1 }); g.forma(elipse(196, -118, 13), { c: C.oro, sombra: 4, w: 4 }); });
function puerta(col, col2, dibujo) { return new Pieza((g) => { // hoja de 156 × 330, bisagra a la izquierda (0,0) abajo
  g.forma(caja(0, -330, 156, 330, 2), { c: col, sombra: 9, trama: 2, tramaD: 22, w: 5.5 }); for (const [x, y, w, h] of [[16, -314, 54, 118], [86, -314, 54, 118], [16, -146, 54, 126], [86, -146, 54, 126]]) { g.forma(caja(x, y, w, h, 2), { c: col2, w: 3.4 }); g.linea(`M${x + 6},${y + h - 6} H${x + w - 6} V${y + 8}`, { c: "rgba(255,255,255,.5)", w: 2.4, afila: 1 }); g.linea(`M${x + 6},${y + h - 8} V${y + 6} H${x + w - 8}`, { w: 2.2, a: 0.7, afila: 1 }); }
  g.forma(elipse(78, -208, 11), { c: C.oro, sombra: 3, w: 3.6 }); g.mancha(elipse(78, -208, 4.4), TINTA); g.forma(elipse(140, -170, 10), { c: C.oro, sombra: 3, w: 3.6 }); if (dibujo) dibujo(g); }); }
export const puertaMadre = puerta("#2c8f5a", "#36a56a", (g) => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.forma(nube(78 + Math.cos(a) * 34, -258 + Math.sin(a) * 34, 13, 12, 6, a), { c: i % 2 ? "#1f7a55" : "#2a9462", w: 2.8 }); } for (const [x, y] of [[50, -238], [106, -240], [78, -294], [48, -276], [108, -274]]) g.forma(elipse(x, y, 6), { c: C.rojo, w: 2.4 }); g.forma("M78,-224 L52,-206 L58,-232 Z", { c: C.rojo, sombra: 3, w: 3 }); g.forma("M78,-224 L104,-206 L98,-232 Z", { c: C.rojo, sombra: 3, w: 3 }); g.forma(elipse(78, -226, 7), { c: C.rojo, w: 3 }); });
export const puertaTia = puerta("#b72c74", "#d04489", (g) => { g.forma("M78,-298 C62,-312 40,-296 50,-276 L78,-250 L106,-276 C116,-296 94,-312 78,-298 Z", { c: C.oro, sombra: 6, w: 3.6 }); });
export const puertaHermano = puerta("#f2762e", "#ff8f45", (g) => { g.forma(caja(24, -302, 44, 30, 3), { c: "#fff8e6", w: 3 }); g.linea("M30,-292 H60 M30,-282 H52", { c: C.rojo, w: 3.4, afila: 1 }); g.forma(estrella(112, -270, 22, 10, 5, -1.57, 0), { c: C.oro, w: 3 }); g.forma(elipse(44, -110, 19), { c: C.verde, w: 3 }); g.linea("M36,-108 q8,10 16,0 M38,-117 v1 M50,-117 v1", { w: 3.6 }); g.forma("M96,-128 l34,-6 l4,22 l-34,6 Z", { c: C.azul, w: 3 }); });
export const marcoPuerta = new Pieza((g) => { g.forma("M-16,0 V-350 H172 V0 H156 V-334 H0 V0 Z", { c: "#fff0c8", sombra: 5, w: 5 }); });
export const interiorPuerta = (col, col2) => new Pieza((g) => { // lo que se ve al abrir: pasillo con papel, perchero y sombra del marco
  g.abre(caja(0, -334, 156, 334)); g.mancha(caja(0, -334, 156, 334), col); for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) g.mancha(elipse(26 + i * 54 + (j % 2) * 27, -310 + j * 44, 7), col2);
  g.forma(caja(30, -246, 104, 12, 3), { c: C.madera, w: 3.4 }); for (const x of [48, 82, 116]) g.linea(`M${x},-236 q2,16 12,10`, { w: 4 }); g.forma("M98,-232 C84,-226 82,-150 78,-120 H138 C136,-160 134,-226 116,-232 Z", { c: "#c9543a", sombra: 8, w: 4 }); g.forma("M34,-232 C24,-196 40,-160 30,-124 H50 C60,-160 48,-200 58,-232 Z", { c: C.teal, sombra: 5, w: 3.6 });
  g.mancha(caja(0, -44, 156, 44), "#c97b3c"); g.linea("M0,-44 H156", { w: 4, afila: 1 }); g.mancha("M0,-334 H156 V-312 H40 V0 H0 Z", "rgba(38,12,62,.34)"); g.puntos(caja(34, -334, 34, 334), 2, { a: 0.35 }); g.cierra(); });
export const globoLuz = new Pieza((g) => { g.linea("M0,0 V44", { w: 5, afila: 1 }); g.forma("M-14,40 H14 L10,54 H-10 Z", { c: C.oro, w: 3.4 }); g.forma(elipse(0, 76, 27, 25), { c: "#fff6d6", sombra: 7, w: 4.4 }); });
export const cartelPiso = (t, col) => new Pieza((g) => { // rótulo de azulejo sobre el dintel: centro en (0,0)
  g.forma(caja(-103, -38, 212, 80, 6), { c: SOMBRA, w: 0 }); g.forma(caja(-108, -44, 216, 80, 6), { c: "#fff8e6", sombra: 6, w: 5 }); g.forma(caja(-98, -34, 196, 60, 3), { w: 3.4, lc: col, plano: true }); for (const [x, y] of [[-91, -27], [91, -27], [-91, 19], [91, 19]]) g.mancha(elipse(x, y, 5), C.ambar); g.texto(t, 0, -3, 50, { c: col, ancho: 176 });
});
export const felpudo = (t) => new Pieza((g) => { g.forma("M-78,0 L-66,-26 H66 L78,0 Z", { c: C.madera, sombra: 4, w: 4 }); g.linea("M-68,-5 L-58,-22 H58 L68,-5 Z", { c: C.oro, w: 3, afila: 1 }); g.texto(t, 0, -13, 21, { c: "#fff0c8" }); });

// ---------- portal, sótano, azotea y calle ----------
const azulejo = (g, x, y, s) => { g.mancha(caja(x, y, s, s), "#fff8e6"); g.mancha(poli([[x + s / 2, y + 2], [x + s - 2, y + s / 2], [x + s / 2, y + s - 2], [x + 2, y + s / 2]]), "#2f5fae"); g.mancha(elipse(x + s / 2, y + s / 2, s * 0.2), C.ambar); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) g.mancha(elipse(x + a * s, y + b * s, s * 0.2), "#2c8f5a"); };
export const panoAzulejos = (g, x, y, nx, ny, s) => { g.abre(caja(x, y, nx * s, ny * s)); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) azulejo(g, x + i * s, y + j * s, s); g.cierra(); for (let i = 0; i <= nx; i++) g.linea(`M${x + i * s},${y} V${y + ny * s}`, { w: 1.6, a: 0.35, afila: 1 }); for (let j = 0; j <= ny; j++) g.linea(`M${x},${y + j * s} H${x + nx * s}`, { w: 1.6, a: 0.35, afila: 1 }); };
export const buzon = (g, x, y, t, col = "#c3cad6", w = 108, h = 74) => { g.forma(caja(x, y, w, h, 3), { c: col, sombra: 6, w: 4 }); g.forma(caja(x + 16, y + 12, w - 32, 12, 4), { c: "#33203f", w: 2.6 }); g.forma(caja(x + 18, y + 36, w - 46, 22, 2), { c: "#fff8e6", w: 2.4 }); if (t) g.texto(t, x + 18 + (w - 46) / 2, y + 47, 15, { c: TINTA, ancho: w - 50 }); g.forma(elipse(x + w - 16, y + 48, 5), { c: C.oro, w: 2.4 }); };
export const portal = new Pieza((g) => { // planta baja (x 200–1060)
  g.abre(caja(200, -600, 904, 600)); g.mancha(caja(200, -600, 904, 600), "#fff0cf"); panoAzulejos(g, 200, -262, 18, 4, 54); g.forma(caja(190, -276, 930, 16), { c: "#2f5fae", sombra: 5, w: 4 }); g.mancha("M200,-600 H1104 V-560 H200 Z", "rgba(38,12,62,.12)"); g.forma(caja(190, -606, 930, 18), { c: "#fff8e6", w: 3.4 });
  suelo(g, 200, 1104, -46, 0, 14, 650, "#fff0dc", "#33203f");
  // portón de forja a la calle (derecha)
  g.forma("M838,-46 V-400 C838,-520 1022,-520 1022,-400 V-46 Z", { c: C.madera2, sombra: 10, w: 6 }); g.forma("M856,-46 V-400 C856,-500 1004,-500 1004,-400 V-46 Z", { c: "#8ed0cf", w: 4, fn: (q) => { q.mancha("M850,-46 V-190 H930 V-250 H1010 V-46 Z", "#f3b98a"); q.mancha("M850,-46 V-120 H1010 V-46 Z", "#e08a72"); } }); g.linea("M930,-474 V-46 M856,-400 H1004 M856,-220 H1004", { w: 7, afila: 1 }); for (const x of [874, 892, 911, 949, 968, 986]) g.linea(`M${x},-400 V-46`, { w: 3.4, afila: 1 }); for (const x of [893, 967]) { g.linea(elipse(x, -310, 24), { w: 4, afila: 1 }); g.linea(elipse(x, -310, 11), { w: 3.4, afila: 1 }); g.linea(elipse(x, -132, 24), { w: 4, afila: 1 }); }
  // buzones
  g.forma(caja(452, -500, 344, 214, 6), { c: SOMBRA, w: 0 }); g.forma(caja(444, -510, 344, 214, 6), { c: C.madera, sombra: 7, w: 5 }); ["1.º", "2.º", "3.º", "4.º", "BAJO", "ÁTICO"].forEach((t, i) => buzon(g, 454 + (i % 3) * 110, -500 + Math.floor(i / 3) * 98, t, "#c3cad6", 104, 92));
  maceta(g, 288, -14, 1.5, 0, "#2f5fae"); g.sueloSombra(288, -8, 60, 9); g.cierra();
});
export const sotano = new Pieza((g) => { // y 60…640
  g.abre(caja(-14, 60, 1152, 720)); g.mancha(caja(-14, 60, 1152, 720), "#8a6a86"); for (let j = 0; j < 13; j++) for (let i = 0; i < 14; i++) if (azar(i * 7 + j * 3) > 0.35) { const x = -20 + i * 90 + (j % 2) * 45, y = 74 + j * 46; g.mancha(caja(x + 3, y + 3, 82, 38, 3), azar(i + j * 5) > 0.5 ? "#977896" : "#7d5e7a"); }
  for (let j = 0; j < 13; j++) g.linea(`M-14,${74 + j * 46} H1138`, { w: 2, a: 0.35, afila: 1 });
  for (let a = 0; a < 3; a++) { const x = 60 + a * 340; g.forma(`M${x},480 V260 C${x},130 ${x + 280},130 ${x + 280},260 V480 Z`, { c: "#4a3358", w: 6, sombra: 0 }); g.puntos(caja(x, 160, 90, 320), 3, { a: 0.4 }); }
  g.forma(caja(96, 320, 200, 160, 5), { c: "#e39a3c", sombra: 14, w: 5 }); g.texto("NAVIDAD", 196, 372, 40, { c: TINTA }); g.linea("M96,344 H296", { w: 3 }); g.forma(caja(130, 246, 130, 76, 4), { c: "#c97b3c", sombra: 9, w: 4.5 });
  g.forma(caja(450, 230, 150, 250, 20), { c: C.rojo, sombra: 18, trama: 2, w: 6 }); g.forma(elipse(525, 300, 30), { c: "#fff8e6", w: 4 }); g.linea("M525,300 L544,284", { w: 4.4, c: C.rojo }); g.linea("M525,230 V150 H700 V60", { w: 22, afila: 1 }); g.linea("M525,230 V150 H700 V60", { w: 12, c: C.gris, afila: 1 }); g.forma(caja(480, 390, 90, 50, 6), { c: "#33203f", w: 4 });
  for (let i = 0; i < 6; i++) g.forma(elipse(800 + (i % 3) * 66 + (i > 2 ? 33 : 0), 450 - (i > 2 ? 56 : 0), 31), { c: C.madera, sombra: 7, w: 4.5 }); for (let i = 0; i < 6; i++) g.mancha(elipse(800 + (i % 3) * 66 + (i > 2 ? 33 : 0), 450 - (i > 2 ? 56 : 0), 9), "#33203f");
  suelo(g, -14, 1138, 480, 560, 9, 540, "#a4849c", "#8f6e8a"); g.mancha(caja(-14, 560, 1152, 220), "#6d4a6c"); g.cierra();
});
export const casco = new Pieza((g) => { // forjados = calles de la página: papel con filo de tinta; se pinta por encima de las plantas
  const P = "#fbf0d6", W = 9;
  for (let k = 0; k <= 4; k++) { const y = -PLANTA * k; g.forma(caja(200, y, 938, 60), { c: P, w: 0, sinReg: true }); g.forma(caja(-14, y, 40, 60), { c: P, w: 0, sinReg: true }); }
  g.forma(caja(-14, -2640, 40, 2700), { c: P, w: 0 }); g.forma(caja(472, -2600, 20, 1980), { c: P, w: 0 });
  for (let k = 0; k < 4; k++) { const y = -PLANTA * k; if (k) { g.linea(`M492,${y - 600} H1102 V${y} H492 Z`, { w: W, afila: 1 }); g.linea(`M204,${y - 600} H472 V${y} H204`, { w: W, afila: 1 }); } else g.linea(`M204,-600 H1102 V0 H204`, { w: W, afila: 1 }); }
  g.linea("M26,60 V-2600 M-14,60 V-2640", { w: 6, afila: 1 }); g.linea("M-14,60 H1138 V760 M-14,60 V760", { w: W, afila: 1 });
  for (let k = 0; k <= 4; k++) { const y = -PLANTA * k; g.linea(`M204,${y} V${y + 60}`, { w: 6, afila: 1 }); g.puntos(caja(204, y + 34, 930, 24), 1, { a: 0.25 }); }
}, { pulso: 1 });
export const muroDcho = new Pieza((g) => { g.forma(caja(1102, -2640, 36, 2700), { c: "#fbf0d6", w: 0 }); g.linea("M1138,60 V-2640", { w: 9, afila: 1 }); g.puntos(caja(1118, -2640, 18, 2700), 2, { a: 0.3 }); });
export const balcon = new Pieza((g) => { // balcón de perfil, sale hacia la derecha desde (0,0)
  g.forma("M0,0 H128 L112,26 H0 Z", { c: "#fbf0d6", sombra: 8, w: 5 }); for (let i = 0; i < 6; i++) g.linea(`M${14 + i * 20},0 V-104`, { w: 4, afila: 1 }); g.linea("M0,-106 H126", { w: 11, afila: 1 }); g.linea("M2,-108 H124", { w: 4, c: C.botella, afila: 1 }); g.linea("M0,-14 H126", { w: 4, afila: 1 });
});
export const azotea = new Pieza((g) => {
  g.forma(caja(200, -2700, 944, 62), { c: "#fff0cf", sombra: 8, w: 7 }); g.forma(caja(188, -2718, 968, 22, 4), { c: "#e08a55", sombra: 6, w: 6 }); g.forma(caja(-26, -2700, 66, 62), { c: "#fff0cf", sombra: 5, w: 6 }); g.forma(caja(-34, -2718, 82, 22, 4), { c: "#e08a55", w: 6 });
});
export const trastosAzotea = new Pieza((g) => { // depósito y antena, aparte: en el plano del título se quitan para que no asomen a medias por debajo de la cifra
  g.linea("M930,-2718 L944,-2800 M1064,-2718 L1050,-2800", { w: 9, afila: 1 }); g.forma("M916,-2796 V-2900 C916,-2930 1078,-2930 1078,-2900 V-2796 C1078,-2776 916,-2776 916,-2796 Z", { c: "#8ed0cf", sombra: 18, trama: 2, w: 6 }); g.linea("M916,-2868 C950,-2852 1044,-2852 1078,-2868 M916,-2826 C950,-2810 1044,-2810 1078,-2826", { w: 3.4 });
  g.linea("M318,-2718 V-2960 M276,-2930 H362 M284,-2904 H352 M296,-2880 H342", { w: 7, afila: 1 });
});
export const colada = new Pieza((g) => { // ropa tendida: el tendedero va de (0,0) a (330,0) y cuelga
  g.linea("M0,0 Q165,34 330,0", { w: 3.4, afila: 1 }); g.forma("M40,10 L96,18 L108,44 L92,52 L90,110 L36,104 L40,46 L26,40 Z", { c: "#fff8e6", sombra: 8, w: 4.4 }); g.forma("M140,20 H204 L200,72 H176 L172,48 L166,72 H142 Z", { c: C.azul, sombra: 6, w: 4.4 }); g.forma("M230,16 L250,14 L252,70 C252,84 232,86 224,78 L228,64 Z", { c: C.rojo, sombra: 4, w: 4 }); g.forma("M270,12 L290,9 L292,66 C292,80 272,82 264,74 L268,60 Z", { c: C.rojo, sombra: 4, w: 4 });
});
export const grua = new Pieza((g) => { // la grúa de Hacienda: brazo sobre el hueco (el cable cae por x = 110)
  g.forma("M400,-2718 L424,-3040 H470 L494,-2718 Z", { c: C.oro, sombra: 9, w: 6 }); g.linea("M408,-2790 L486,-2850 M484,-2790 L416,-2850 M418,-2920 L476,-2980 M476,-2920 L420,-2980 M410,-2790 H484 M414,-2850 H480 M418,-2920 H476", { w: 6, afila: 1 });
  g.forma("M70,-3060 L560,-3076 V-3040 L70,-3036 Z", { c: C.oro, sombra: 7, w: 6 }); for (let i = 0; i < 9; i++) g.linea(`M${90 + i * 52},-3038 l26,-24 l26,22`, { w: 5, afila: 1 }); g.forma(caja(560, -3096, 96, 80, 6), { c: "#8d97aa", sombra: 10, w: 6 }); g.forma(caja(404, -3120, 88, 74, 8), { c: C.rojo, sombra: 9, w: 6 }); g.forma(caja(416, -3108, 44, 38, 5), { c: "#c4ecea", w: 4 });
  g.forma(elipse(110, -3040, 24), { c: "#8d97aa", sombra: 6, w: 5.5 }); g.forma(elipse(110, -3040, 8), { c: "#33203f", w: 0 });
});
export const naranjo = new Pieza((g) => { // naranjo de calle; pie en (0,0)
  g.forma("M-16,0 C-10,-60 -18,-110 -12,-170 H14 C18,-110 10,-60 18,0 Z", { c: "#a9714a", sombra: 8, trama: 1, w: 5 }); g.linea("M-4,-20 q6,-30 0,-60 M6,-90 q-6,-26 0,-50", { w: 2.6 });
  g.forma(nube(0, -262, 128, 112, 11, 0.4), { c: "#2c8f5a", sombra: 26, trama: 2, tramaD: 70, w: 6 }); for (const [x, y] of [[-60, -300], [-20, -334], [38, -312], [70, -262], [-84, -244], [-30, -262], [20, -248], [54, -210], [-54, -200], [6, -206]]) { g.linea(`M${x - 26},${y + 16} q14,-14 30,-6`, { w: 3, a: 0.7 }); } for (const [x, y] of [[-70, -276], [-26, -306], [44, -290], [82, -236], [-50, -214], [14, -232], [-6, -186], [60, -190], [-96, -222], [18, -340]]) g.forma(elipse(x, y, 15), { c: "#ff8f1f", sombra: 5, w: 3.8 });
});
export const naranja = new Pieza((g) => { g.forma(elipse(0, 0, 17), { c: "#ff8f1f", sombra: 5, w: 4 }); g.forma("M0,-16 q10,-12 22,-8 q-6,12 -22,8 Z", { c: "#2c8f5a", w: 2.8 }); });
export const farola = new Pieza((g) => { g.forma("M-26,0 L-16,-60 H16 L26,0 Z", { c: "#2b4a4a", sombra: 5, w: 5 }); g.forma(caja(-8, -400, 16, 344), { c: "#2b4a4a", sombra: 4, w: 5 }); g.forma(elipse(0, -230, 15, 9), { c: "#2b4a4a", w: 4 }); g.forma("M-34,-480 L-24,-404 H24 L34,-480 Z", { c: "#fff0b8", sombra: 6, w: 5 }); g.linea("M-8,-478 L-6,-406 M8,-478 L6,-406", { w: 3 }); g.forma("M-42,-480 H42 L18,-516 H-18 Z", { c: "#2b4a4a", sombra: 5, w: 5 }); g.forma(elipse(0, -524, 9), { c: C.oro, w: 3.6 }); });
export const calle = new Pieza((g) => { // acera y calzada a los dos lados del edificio
  for (const [a, b] of [[-2400, -14], [1138, 3400]]) { g.mancha(caja(a, 0, b - a, 60), "#f3d9a8"); for (let i = 0; i < (b - a) / 90; i++) g.linea(`M${a + i * 90},4 l-20,54`, { w: 2.4, a: 0.5 }); g.linea(`M${a},0 H${b} M${a},60 H${b}`, { w: 7, afila: 1 }); g.mancha(caja(a, 60, b - a, 800), "#a8708c"); g.puntos(caja(a, 60, b - a, 120), 2, { a: 0.3 }); for (let i = 0; i < (b - a) / 70; i++) { const x = a + 70 * i + 40 * azar(i), y = 130 + 480 * azar(i + 7); g.mancha(elipse(x, y, 18 + 16 * azar(i + 2), 9 + 7 * azar(i + 4), azar(i)), "#8f587a"); } g.linea(`M${a},112 H${b}`, { w: 14, c: "#6d3f63", afila: 1 }); }
});
/** casas vecinas en segundo término: sin línea negra (perspectiva atmosférica de tebeo). seed cambia el dibujo */
export const casas = (n, seed, col, x0 = 0) => new Pieza((g) => {
  let x = x0; for (let i = 0; i < n; i++) { const w = 230 + 170 * azar(i * 3 + seed), h = 520 + 620 * azar(i * 5 + seed + 1), [c, l, v] = col[Math.floor(azar(i * 7 + seed) * col.length)]; g.forma(caja(x, -h, w, h + 60), { c, w: 4, lc: l, sombra: 26, cs: "rgba(120,40,90,.16)", sil: false }); g.forma(caja(x - 10, -h - 16, w + 20, 20), { c: v, w: 3.4, lc: l, sil: false });
    const nx = Math.floor(w / 92), ny = Math.floor(h / 170); for (let b = 0; b < ny; b++) for (let a = 0; a < nx; a++) { const vx = x + 26 + a * (w - 30) / nx, vy = -h + 50 + b * 168; g.forma(caja(vx, vy, 46, 86, azar(i + a) > 0.5 ? 20 : 2), { c: v, w: 3, lc: l, sil: false }); g.linea(`M${vx - 8},${vy + 92} h62`, { c: l, w: 6, afila: 1 }); if (azar(a * 3 + b * 5 + i) > 0.55) for (let q = 0; q < 6; q++) g.linea(`M${vx - 5 + q * 11},${vy + 92} v-34`, { c: l, w: 2.6, afila: 1 }); }
    if (azar(i * 11 + seed) > 0.62) { const ex = x + w / 2; g.forma(`M${ex - 56},${-h - 16} V${-h - 170} C${ex - 56},${-h - 236} ${ex + 56},${-h - 236} ${ex + 56},${-h - 170} V${-h - 16} Z`, { c, w: 4, lc: l, sil: false }); g.forma(`M${ex - 26},${-h - 60} V${-h - 146} C${ex - 26},${-h - 182} ${ex + 26},${-h - 182} ${ex + 26},${-h - 146} V${-h - 60} Z`, { c: v, w: 3.4, lc: l, sil: false }); g.forma(`M${ex - 15},${-h - 84} C${ex - 10},${-h - 128} ${ex + 10},${-h - 128} ${ex + 15},${-h - 84} Z`, { c: l, w: 0, sil: false }); }
    x += w + (azar(i + seed * 2) > 0.7 ? 40 : 0); }
});
