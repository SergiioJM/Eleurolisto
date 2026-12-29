// garra16.js — la garra de HACIENDA en píxel de 16 bits (R6 v2). Es la misma villana de garra2d.js y del 3D: roja, placa azul, dos TORNILLOS por ojos y tres dedos con punta de acero.
//   garra16(g, { x, y, u, rot, ab, dedos, ojos, placa, cable, sq, dentro })   g = Lz · (x, y) = bisagra en píxeles de arte · u = píxeles de arte por unidad (0,3 ≈ 130 de alto; 0,6 = jefa enorme)
//   ab 0 (puño) … 1 (abierta) · dedos [izq, centro, dcha] ángulos sueltos · ojos { ceja:[i,d] (+ = enfado), mira:[x,y], parpado:[i,d] (0 abierto…1), gira: rad } · placa: { t } · cable [x, y] · dentro(g): lo que lleva agarrado · dedosSolo: true repinta solo los dedos de los lados (encima de un objeto pegado aparte)
import { Lz, el, re, tira, curva, cap, clamp, lerp, PAL, NOCHE, texto, col } from "./pixel16.js";
const RJ = PAL.rojo.slice(0, 5), GR = ["#3d3a68", "#666f9c", "#98a4c8", "#c9d3e8", "#ffffff"], OSC = ["#1c1436", "#35265e", "#57488a", "#8c7fc0"], AZ = ["#1b2768", "#2a47ae", "#3f66cc"], CR = PAL.papel;
/** pega un rótulo inclinado (cada columna baja su parte: así se tuercen las letras de píxel) */
export function pegaInc(g, t, x, y, inc = 0) { const x0 = Math.round(x - t.ax), y0 = y - t.ay; for (let i = 0; i < t.w; i++) { const d = Math.round(y0 + (i - t.ax) * inc); for (let j = 0; j < t.h; j++) { const c = t.d[j * t.w + i], X = x0 + i, Y = d + j; if (c && X >= 0 && Y >= 0 && X < g.w && Y < g.h) g.d[Y * g.w + X] = c; } } g.sucio = true; }
export function cable16(g, x0, y0, x1, y1, r) { const L = Math.hypot(x1 - x0, y1 - y0); if (L < 1) return; const nx = (x1 - x0) / L, ny = (y1 - y0) / L; g.f(cap(x0, y0, x1, y1, r), { c: GR.slice(0, 4), b: r, bd: NOCHE, fn: (X, Y, v) => { const a = (X - x0) * nx + (Y - y0) * ny, b = (X - x0) * -ny + (Y - y0) * nx; return v - ((((a + b * 1.2) % (r * 2.4)) + r * 2.4) % (r * 2.4) < r * 0.8 ? 0.32 : 0); } }); }
export function garra16(g, o = {}) {
  const { x = 0, y = 0, u = 0.3, rot = 0, ab = 0.4, dedos = [0, 0, 0], ojos = {}, placa = {}, sq = 0 } = o, { ceja = [0.3, 0.3], mira = [0, 0], parpado: pa = [0.22, 0.22], gira = 0 } = ojos, B = (n) => Math.max(2, n * u), bw = u > 0.42 ? 2 : 1;
  g.push(); g.mueve(x, y); if (o.cable !== undefined && o.cable) { const p = [Math.sin(rot) * 224 * u, -Math.cos(rot) * 224 * u]; cable16(g, o.cable[0] - x, o.cable[1] - y, p[0], p[1], Math.max(2.4, 8 * u)); }
  g.gira(rot); g.escala(u * (1 + sq * 0.6), u * (1 - sq)); const abre = lerp(-0.1, 0.95, ab);
  const dedo = (sg) => { const E = (d) => d.map((q, i) => (i % 2 ? q : q * sg)); // bisagra en (0,0)
    const F = P16.trazado("M-22,-20 C46,-46 130,-4 128,82 C126,144 86,192 14,222 C38,172 60,138 60,94 C60,54 38,32 -16,26 Z")[0], T = P16.trazado("M127,104 C122,152 82,194 14,222 C32,186 50,156 57,124 Q92,128 127,104 Z")[0];
    g.push(); g.mueve(sg * 48, -14); g.gira(sg * (-abre * 0.72) + dedos[sg < 0 ? 0 : 2]); g.f([E(F)], { c: RJ, b: B(24), bd: NOCHE, bw, dit: 0.3 }); g.f([E(T)], { c: OSC, b: B(18), bd: NOCHE, dit: 0.25 });
    g.f([E([56, 118, 88, 124, 128, 98, 129, 112, 90, 138, 54, 132])], { c: PAL.oro.slice(1, 5), b: 2 }); g.f(el(84 * sg, 46, 12), { c: GR, esf: true, bd: NOCHE }); g.f(el(0, 2, 17), { c: GR, esf: true, bd: NOCHE, bw }); g.pop(); };
  if (o.dedosSolo) { dedo(-1); dedo(1); g.pop(); return g; }
  g.push(); g.mueve(0, -4); g.gira(dedos[1]); g.escala(lerp(0.78, 1, 1 - ab * 0.6), lerp(1, 0.84, ab)); g.f("M-30,-10 C-46,50 -40,120 0,214 C40,120 46,50 30,-10 Z", { c: RJ, b: B(20), v: -0.17, bd: NOCHE, bw }); g.f("M-37,112 Q0,128 37,112 C32,146 18,180 0,214 C-18,180 -32,146 -37,112 Z", { c: OSC, b: B(16), bd: NOCHE }); g.f("M-39,100 Q0,118 39,100 L37,114 Q0,130 -37,114 Z", { c: PAL.oro.slice(1, 4), b: 2 }); g.pop();
  if (o.dentro) { g.push(); o.dentro(g); g.pop(); }
  dedo(-1); dedo(1);
  g.f("M-74,-48 H74 L60,-6 C42,14 -42,14 -60,-6 Z", { c: GR.slice(0, 4), b: B(16), bd: NOCHE, bw }); g.f(el(0, -16, 16), { c: PAL.oro.slice(1, 5), esf: true, bd: NOCHE });
  g.f(re(-38, -236, 76, 44, 8), { c: GR.slice(0, 4), b: B(12), bd: NOCHE, bw }); for (const q of [-226, -212]) g.f(re(-38, q, 76, 5), { c: "#3d3a68" });
  const cu = g.pt(0, -112); g.f("M-112,-106 C-122,-178 -74,-210 0,-210 C74,-210 122,-178 112,-106 Z", { c: RJ, esf: [0, -112, 124, 104], v: 0.04, bd: NOCHE, bw, dit: 0.4 });
  g.f(tira(curva([-92, -132], [-90, -172], [-52, -188], 7), Math.max(4, 0.8 / u)), { c: "#ffc9a2" }); for (const q of [-1, 1]) g.f(el(q * 94, -128, 7), { c: GR, esf: true, bd: "#5c1038" }); if (u > 0.25) g.f(tira([[0, -206], [0, -128]], 0.5 / u), { c: "#99173a" });
  [-1, 1].forEach((sg, i) => { g.push(); g.mueve(sg * 48, -198); g.f(el(0, 0, 41), { c: GR, b: B(9), bd: NOCHE, bw, dit: 0.15 }); g.f(el(0, 0, 29), { c: ["#8f9bc2", "#c9d3e8", "#eef2fa", "#ffffff"], esf: true, gan: 0.7, v: 0.12, bd: "#575f8c" });
    g.push(); g.mueve(mira[0] * 10, mira[1] * 9 + 2); g.gira(sg * -ceja[i] * (o.rot === undefined ? 1 : 1) + gira); g.f(re(-28, -7, 56, 14, 3), { c: NOCHE }); g.pop();
    if (pa[i] > 0.01) { g.push(); g.gira(sg * -ceja[i] * 0.8); const h = lerp(-41, 41, clamp(pa[i])), c = []; for (let k = 0; k <= 14; k++) { const a = Math.PI + k / 14 * Math.PI; c.push(Math.cos(a) * 43, Math.sin(a) * 43); } const yy = h + 2, corte = [[-43, yy, 43, yy]]; const p = []; for (let k = 0; k < c.length; k += 2) p.push(c[k], Math.min(c[k + 1], yy)); if (yy > 0) for (let k = 0; k <= 8; k++) { const a = k / 8 * Math.asin(Math.min(1, yy / 43)); p.push(Math.cos(a) * 43, Math.sin(a) * 43); } p.push(Math.sqrt(Math.max(0, 43 * 43 - yy * yy)), yy, -Math.sqrt(Math.max(0, 43 * 43 - yy * yy)), yy); if (yy > 0) for (let k = 8; k >= 0; k--) { const a = Math.PI - k / 8 * Math.asin(Math.min(1, yy / 43)); p.push(Math.cos(a) * 43, Math.sin(a) * 43); } g.f([p], { c: RJ, b: B(12), bd: NOCHE, dit: 0.2 }); g.pop(); }
    g.pop(); });
  // placa
  g.push(); g.mueve(0, -86); g.f(re(-152, -46, 304, 92, 10), { c: CR, b: B(9), v: 0.08, bd: NOCHE, bw }); g.f(re(-138, -33, 276, 66, 5), { c: AZ, b: B(8), v: -0.08, bd: "#a8794a", dit: 0.3 }); for (const [a, b] of [[-127, -23], [127, -23], [-127, 23], [127, 23]]) if (u > 0.4) g.f(el(a, b, 5), { c: CR.slice(1), esf: true });
  const q = g.pt(0, 0), tam = u > 0.62 ? 25 : u > 0.44 ? 20 : u > 0.29 ? 15 : 10; if (placa.t !== "") pegaInc(g, texto(placa.t || "HACIENDA", { tam, c: ["#ffffff", "#ffffff", "#cdeaf6"], bd: NOCHE, som: 1, sep: u > 0.5 ? 1 : 0 }), q[0], q[1], Math.tan(rot)); g.pop();
  g.pop(); return g;
}
const P16 = window.P16;
/** punta del dedo i (0 izq · 1 centro · 2 dcha), en píxeles de arte del mismo lienzo */
export function punta16(o, i) { const { x = 0, y = 0, u = 0.3, rot = 0, ab = 0.4, dedos = [0, 0, 0] } = o, abre = lerp(-0.1, 0.95, ab); let px, py; if (i === 1) { const a = dedos[1], ky = lerp(1, 0.84, ab); px = -Math.sin(a) * 210 * ky; py = -4 + Math.cos(a) * 210 * ky; } else { const sg = i ? 1 : -1, a = sg * (-abre * 0.72) + dedos[i], X = 16 * sg, Y = 218; px = sg * 48 + X * Math.cos(a) - Y * Math.sin(a); py = -14 + X * Math.sin(a) + Y * Math.cos(a); } return [x + (px * Math.cos(rot) - py * Math.sin(rot)) * u, y + (px * Math.sin(rot) + py * Math.cos(rot)) * u]; }
