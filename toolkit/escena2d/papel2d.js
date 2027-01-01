// papel2d.js — cartulina recortada con volumen en canvas 2D (look R10 v2, «el roscón desplegable», 3-ene-2027). Reutilizable.
//
//   import * as P from "../../toolkit/escena2d/papel2d.js";  await P.prepara();   // una vez: genera las fibras
//   const nube = new P.Recorte("M0,0 C… Z", { c: "#8a3f7d" });                    // forma: SVG, caja(), elipse(), poli()… o { texto, px, fuente }
//   P.camara(X, cam);                                                            // coloca la cámara y dice cuánto mide una unidad en pantalla
//   nube.pon(X, x, y, { rot, s, h: 24 });                                        // h = altura sobre lo que tiene debajo → tamaño y desenfoque de la sombra
//
// Qué hace por ti:
//  · CARTULINA: fibra con relieve (luz arriba a la izquierda), canto blanco visible (`borde`), grosor por el lado de la sombra (`g`) y tijera imperfecta (`tijera`).
//  · LUZ FIJA: sombra y grosor se desplazan en coordenadas de PANTALLA al dibujar, así que una pieza puede girar 360° y la luz sigue arriba a la izquierda.
//  · SOMBRA POR ALTURA: sombra de contacto + penumbra; cuanto más alta la capa, más lejos, más ancha y más suave. Va precocida en tres desenfoques (es barata).
//  · Cada Recorte se hornea una vez por tramo de zoom (×√2): en los macros la fibra y el canto crecen de verdad.
//  · PLIEGUES: `pliega()` levanta una pieza o un grupo por uno de sus lados, con perspectiva y sombra propia (libro desplegable).
//  · GRUPOS: `grupo()` pinta varias piezas en un lienzo aparte y las trata como una sola cartulina (una sola sombra hacia el fondo).
// Materiales: `mat: "oro" | "plata" | "kraft" | "liso"`; `washi()` cinta adhesiva de papel; `celofan()` ventana transparente.
// Formas: cadena SVG, disco(), caja(), poli()…; { texto, px, fuente } (letra recortada) o { trazo: "M…", w } (tira redonda: un €, una sonrisa, una cuerda).
// Todo es determinista. Trampa: la textura se hornea en el sistema de la pieza, no en pantalla (gira con ella); el relieve de la fibra es tan fino que no canta.
import { camino, elipse, caja, poli, curva, estrella, nube, mueve, clamp, lerp, prog, suave, eout, ein, eio, eback, muelle, golpe, azar, ruido } from "./tinta2d.js";
export { camino, elipse, caja, poli, curva, estrella, nube, mueve, clamp, lerp, prog, suave, eout, ein, eio, eback, muelle, golpe, azar, ruido };

/** círculo o elipse con puntos de sobra (elipse() de tinta2d se queda corta en discos grandes) */
export const disco = (cx, cy, rx, ry = rx, a0 = 0, a1 = 6.283185) => { const n = Math.max(36, Math.ceil(Math.max(rx, ry) * Math.abs(a1 - a0) / 7)), r = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; r.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return [{ tramos: [r], cerrado: Math.abs(a1 - a0) > 6.28 }]; };
export const LUZ = { x: 0.52, y: 0.86, z: 1, sombra: "#22071f", fuerza: 1 }; // hacia dónde cae la sombra; z = px de lienzo por unidad (lo pone camara())
const lienzo = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const ctxDe = (c) => c.getContext("2d", { willReadFrequently: true });

// ---------- fibras ----------
const TEX = {};
function baldosa(n, octavas, semilla) { // ruido de valor que casa por los cuatro lados
  const r = new Float32Array(n * n); for (const [q, am] of octavas) { const H = new Float32Array(q * q); for (let i = 0; i < q * q; i++) H[i] = azar(i * 1.37 + semilla * 91.7 + q) * 2 - 1; const k = q / n;
    for (let y = 0; y < n; y++) { const v = y * k, j = Math.floor(v), g = v - j, w = g * g * (3 - 2 * g), j1 = (j + 1) % q; for (let x = 0; x < n; x++) { const u = x * k, i = Math.floor(u), f = u - i, t = f * f * (3 - 2 * f), i1 = (i + 1) % q; r[y * n + x] += am * ((H[j * q + i] * (1 - t) + H[j * q + i1] * t) * (1 - w) + (H[j1 * q + i] * (1 - t) + H[j1 * q + i1] * t) * w); } } } return r; }
function relieve(n, H, fuerza, base = 128) { const c = lienzo(n, n), g = ctxDe(c), im = g.createImageData(n, n), d = im.data; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, a = H[i], b = H[y * n + (x + 1) % n], e = H[((y + 1) % n) * n + x], v = clamp(base + ((a - b) * 0.55 + (a - e) * 0.85) * -fuerza + a * 5, 0, 255); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); return c; }
/** genera las texturas. 2 px de baldosa = 1 unidad */
export async function prepara() {
  if (TEX.fibra) return; const n = 1024;
  const H = baldosa(n, [[512, 0.5], [256, 0.55], [96, 0.5], [32, 0.7], [7, 1.1]], 3), c = relieve(n, H, 62), g = ctxDe(c);
  // fibras sueltas: pelitos claros y oscuros con su sombra
  g.lineCap = "round"; for (let i = 0; i < 1500; i++) { const x = azar(i * 3.1) * n, y = azar(i * 7.7) * n, a = azar(i * 1.9) * 6.283, L = 8 + 26 * azar(i * 5.3), q = (azar(i * 9.1) - 0.5) * 18, cl = azar(i * 2.3) < 0.56; g.lineWidth = 0.8 + 1.1 * azar(i * 4.7);
    for (const ox of [0, x > n - 50 ? -n : x < 50 ? n : 0]) for (const oy of [0, y > n - 50 ? -n : y < 50 ? n : 0]) { const C = Math.cos(a), S = Math.sin(a), p = () => { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + C * L * 0.5 - S * q, y + oy + S * L * 0.5 + C * q, x + ox + C * L, y + oy + S * L); g.stroke(); }; if (cl) { g.strokeStyle = "rgba(0,0,0,.10)"; g.save(); g.translate(0.9, 1.1); p(); g.restore(); } g.strokeStyle = cl ? "rgba(255,255,255,.20)" : "rgba(0,0,0,.11)"; p(); if (!ox && !oy) continue; } }
  TEX.fibra = c; TEX.grano = relieve(n, baldosa(n, [[512, 0.9], [200, 0.6], [60, 0.5], [18, 1.2]], 8), 90);
  TEX.arruga = relieve(n, baldosa(n, [[20, 2.4], [44, 1.5], [110, 0.6], [400, 0.25]], 5), 150); // pan de oro y papel metalizado
}

// ---------- geometría ----------
const aCont = (d) => (typeof d === "string" ? camino(d) : Array.isArray(d) && d.length && d[0].tramos ? d : poli(d));
const r2 = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), H = (a, b) => azar(a * 57.3 + b * 131.9 + s * 17.7); return ((H(i, j) * (1 - u) + H(i + 1, j) * u) * (1 - v) + (H(i, j + 1) * (1 - u) + H(i + 1, j + 1) * u) * v) * 2 - 1; };
/** tijera: la curva se convierte en tijeretazos (cuerdas de largo desigual) y el corte se va un pelín de la línea */
function recorta(d, am, paso, s) { const C0 = aCont(d), b0 = marco(C0.map((c) => ({ pts: [].concat(...c.tramos) }))), dg = Math.hypot(b0[2] - b0[0], b0[3] - b0[1]); paso = Math.min(paso, dg / 24); am = Math.min(am, dg / 130); // las piezas pequeñas, con tijeretazos pequeños
  return C0.map((c) => { const P = []; for (const tr of c.tramos) { let L = 0; const esq = tr.length; tr.forEach((p, i) => { if (i === 0) { if (!P.length) P.push(p); return; } const a = tr[i - 1]; L += Math.hypot(p[0] - a[0], p[1] - a[1]); if (L > paso * (0.6 + 0.9 * azar(P.length * 2.7 + s)) || i === esq - 1) { P.push(p); L = 0; } }); }
  const Q = P.map(([x, y]) => [x + am * (r2(x / 46, y / 46, s) + 0.45 * r2(x / 13, y / 13, s + 5)), y + am * (r2(x / 46 + 9.3, y / 46 + 4.7, s) + 0.45 * r2(x / 13 + 3.1, y / 13 + 8.9, s + 5))]); return { pts: Q, cerrado: c.cerrado }; }); }
const aPath = (cs) => { const p = new Path2D(); for (const c of cs) { c.pts.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]))); if (c.cerrado) p.closePath(); } return p; };
const marco = (cs) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const k of cs) for (const [x, y] of k.pts) { a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y); } return [a, b, c, d]; };

// ---------- color ----------
const hex = (c) => { const m = /^#([0-9a-f]{6})$/i.exec(c); return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : null; };
export const mezcla = (a, b, k) => { const p = hex(a) || [200, 190, 170], q = hex(b) || [0, 0, 0]; return "#" + p.map((v, i) => Math.round(lerp(v, q[i], k)).toString(16).padStart(2, "0")).join(""); };
const METAL = { oro: ["#b9791b", "#f0c04e", "#fff0b4", "#e2a630", "#f9dc86", "#c98e22", "#f3ca5c", "#a96d17"], plata: ["#8a93a3", "#dfe5ec", "#ffffff", "#aab3c1", "#eef2f6", "#9aa4b3", "#dce2ea", "#7f8999"] };
function metal(g, tipo, b, ang = 0.5) { const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, L = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2, C = Math.cos(ang), S = Math.sin(ang), q = g.createLinearGradient(cx - C * L, cy - S * L, cx + C * L, cy + S * L), M = METAL[tipo], R = Math.max(1, Math.round(L / 260)); for (let r = 0; r < R; r++) M.forEach((c, i) => q.addColorStop(clamp((r + i / M.length * (0.9 + 0.1 * azar(i + r))) / R), c)); return q; }

let _sem = 1; const NIVEL = [4.5, 15, 40]; // desenfoques precocidos, en unidades
/** una cartulina. o: { c, borde (canto visible), canto (su color), lado (color del grosor), g (grosor), tijera, paso, mat, ang, luz: [ang, k] (abombado), pinta: (g, b) => {…} (impreso), eo (agujeros), sem, expande (texto o forma engordada), fibra (0–1) } */
export class Recorte {
  constructor(forma, o = {}) {
    this.o = o; this.s = o.sem ?? _sem++; this.borde = o.borde ?? 2.6; this.g = o.g ?? 3.4; this.exp = o.expande || 0; this.hor = new Map();
    if (forma && forma.texto != null) { this.tx = forma; const m = medidor; m.font = this.fuente = `${forma.peso || 400} ${forma.px}px ${forma.fuente || "'Caprasimo'"}`; m.letterSpacing = (forma.sep || 0) + "px"; m.wordSpacing = (forma.esp || 0) + "px"; const q = m.measureText(forma.texto); this.an = q.width; const x = -this.an / 2, al = forma.al === "left" ? 0 : forma.al === "right" ? -this.an : x; this.tx0 = al; this.ty0 = forma.px * (forma.sube ?? 0.35); this.bb = [al - q.actualBoundingBoxLeft - this.exp - 3, this.ty0 - q.actualBoundingBoxAscent - this.exp - 3, al + q.actualBoundingBoxRight + this.exp + 3, this.ty0 + q.actualBoundingBoxDescent + this.exp + 3]; }
    else if (forma && forma.trazo) { this.tr = forma; this.P = new Path2D(forma.trazo); const b = marco(aCont(forma.trazo).map((c) => ({ pts: [].concat(...c.tramos) }))), e = forma.w / 2 + this.exp + 2; this.bb = [b[0] - e, b[1] - e, b[2] + e, b[3] + e]; } // { trazo: "M…", w: grosor }
    else { this.cs = recorta(forma, o.tijera ?? 1.1, o.paso ?? 13, this.s); this.P = aPath(this.cs); const b = marco(this.cs), e = this.exp + 1; this.bb = [b[0] - e, b[1] - e, b[2] + e, b[3] + e]; }
    this.w = this.bb[2] - this.bb[0]; this.h = this.bb[3] - this.bb[1];
  }
  /** silueta engordada (d > 0) o adelgazada (d < 0) en color c */
  sil(g, c, d = 0) { const e = this.exp + d; g.fillStyle = g.strokeStyle = c; g.lineJoin = "round"; g.lineCap = "round"; if (this.tr) { const w = this.tr.w + 2 * e; if (w > 0) { g.lineWidth = w; g.stroke(this.P); } return; } const f = () => (this.tx ? g.fillText(this.tx.texto, this.tx0, this.ty0) : g.fill(this.P, this.o.eo ? "evenodd" : "nonzero")), s = () => (this.tx ? g.strokeText(this.tx.texto, this.tx0, this.ty0) : g.stroke(this.P));
    if (this.tx) { g.font = this.fuente; g.letterSpacing = (this.tx.sep || 0) + "px"; g.wordSpacing = (this.tx.esp || 0) + "px"; g.textAlign = "left"; g.textBaseline = "alphabetic"; } f(); if (Math.abs(e) > 0.05) { if (e < 0) g.globalCompositeOperation = "destination-out"; g.lineWidth = Math.abs(e) * 2; s(); g.globalCompositeOperation = "source-over"; } }
  hornea(z) {
    const n = clamp(Math.ceil(Math.log2(Math.max(z, 1e-3)) * 2 - 0.02), -8, 7); let k = this.hor.get(n); if (k) return k; const o = this.o, M = 3.4e7; let e = Math.pow(2, n / 2); if (this.w * this.h * e * e > M) e = Math.sqrt(M / (this.w * this.h));
    const b = this.bb, m = 2 / e, x0 = b[0] - m, y0 = b[1] - m, w = this.w + 2 * m, h = this.h + 2 * m, W = Math.ceil(w * e), H = Math.ceil(h * e), nuevo = () => { const c = lienzo(W, H), g = ctxDe(c); g.setTransform(e, 0, 0, e, -x0 * e, -y0 * e); return [c, g]; };
    const [F, f] = nuevo(), col = o.c || "#f4ead6"; f.fillStyle = o.mat === "oro" || o.mat === "plata" ? metal(f, o.mat, b, o.ang) : typeof col === "function" ? col(f, b) : col; f.fillRect(x0, y0, w, h);
    if (o.pinta) { f.save(); o.pinta(f, b); f.restore(); }
    const fi = o.fibra ?? 1, cubre = (t, op, a, esc = 0.5) => { f.save(); f.globalCompositeOperation = op; f.globalAlpha = a; const p = f.createPattern(t, "repeat"); p.setTransform(new DOMMatrix([esc, 0, 0, esc, (this.s * 137) % 512, (this.s * 71) % 512])); f.fillStyle = p; f.fillRect(x0, y0, w, h); f.restore(); };
    if (o.mat === "oro" || o.mat === "plata") { cubre(TEX.arruga, "overlay", 0.5 * fi, 0.42); cubre(TEX.grano, "overlay", 0.2 * fi, 0.4); } else if (o.mat !== "liso") { cubre(TEX.fibra, "overlay", (o.mat === "kraft" ? 0.95 : 0.72) * fi); cubre(TEX.grano, "soft-light", 0.42 * fi, 1.7); }
    { const [an, q] = o.luz || [0.9, 0.5], cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, L = Math.hypot(w, h) / 2, gr = f.createLinearGradient(cx - Math.cos(an) * L, cy - Math.sin(an) * L, cx + Math.cos(an) * L, cy + Math.sin(an) * L); gr.addColorStop(0, `rgba(255,246,225,${0.34 * q})`); gr.addColorStop(0.5, "rgba(128,100,100,0)"); gr.addColorStop(1, `rgba(40,0,45,${0.36 * q})`); f.globalCompositeOperation = "source-over"; f.fillStyle = gr; f.fillRect(x0, y0, w, h); } // la hoja no está del todo plana
    const [C, c] = nuevo(), [S, s] = nuevo(); this.sil(s, "#000");
    { const [A, a] = nuevo(); this.sil(a, "#000", -this.borde); f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = "destination-in"; f.drawImage(A, 0, 0); }
    this.sil(c, o.canto || "#fff6e6"); if (this.borde > 0.2) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); // media sombra del canto sobre la cara, para que el recorte tenga bisel
      c.globalAlpha = 0.28; const d = Math.max(0.5, 0.6 * e); c.drawImage(tinta(F, "#5b2a3a"), d * 0.5, d); c.restore(); } c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(F, 0, 0);
    const lado = tinta(S, o.lado || mezcla(hex(o.canto || "#fff6e6") ? o.canto || "#fff6e6" : "#fff6e6", typeof col === "string" && hex(col) ? mezcla(col, "#2a0d26", 0.45) : "#5d3a3a", 0.55));
    const sombras = o.sinSombra ? null : NIVEL.map((d) => { const es = Math.min(e, 5.5 / d, 1.2), p = d * 2.6, q = lienzo((w + 2 * p) * es, (h + 2 * p) * es), t = ctxDe(q); t.filter = `blur(${d * es * 0.5}px)`; t.drawImage(S, 0, 0, W, H, p * es, p * es, W / e * es, H / e * es); return { cv: tinta(q, LUZ.sombra), x: x0 - p, y: y0 - p, w: q.width / es, h: q.height / es }; });
    k = { cara: C, lado, sombras, x0, y0, w: W / e, h: H / e, e }; this.hor.set(n, k); return k;
  }
  /** suelta la memoria de lo horneado (láminas enormes que solo se usan una vez) */
  olvida() { for (const k of this.hor.values()) { k.cara.width = k.lado.width = 0; (k.sombras || []).forEach((q) => (q.cv.width = 0)); } this.hor.clear(); return this; }
  /** dibuja la pieza. o: { rot, s, sx, sy, h (altura), g (grosor), a (alfa), sombra (0–1, fuerza), pv: [x,y] pivote } */
  pon(X, x, y, o = {}) {
    const { rot = 0, s = 1, sx = s, sy = s, h = 12, a = 1, sombra = 1, pv = null } = o; if (Math.abs(sx) < 0.004 || Math.abs(sy) < 0.004 || a <= 0) return; X.save(); X.translate(x, y); if (rot) X.rotate(rot); if (sx !== 1 || sy !== 1) X.scale(sx, sy); if (pv) X.translate(-pv[0], -pv[1]); pinta(X, this, h, (o.g ?? this.g) * (o.gs ?? 1), a, sombra); X.restore(); }
}
const medidor = ctxDe(lienzo(4, 4));
/** copia teñida de un color (conserva el alfa) */
function tinta(src, c) { const q = lienzo(src.width, src.height), g = ctxDe(q); g.drawImage(src, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = c; g.fillRect(0, 0, q.width, q.height); return q; }
function fuera(X, m, x, y, w, h, mar) { const W = X.canvas.width, H = X.canvas.height; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [u, v] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { const p = m.a * u + m.c * v + m.e, q = m.b * u + m.d * v + m.f; a = Math.min(a, p); c = Math.max(c, p); b = Math.min(b, q); d = Math.max(d, q); } return c < -mar || d < -mar || a > W + mar || b > H + mar; }
/** sombra con dos desenfoques vecinos mezclados según la altura */
export function sombraDe(X, m, S, h, fuerza = 1) {
  const q = 1.5 + h * 0.52, d = h * LUZ.z, ox = LUZ.x * d, oy = LUZ.y * d, al = X.globalAlpha, F = LUZ.fuerza * fuerza * lerp(0.62, 0.36, clamp(h / 90)); let i = q <= NIVEL[0] ? 0 : q >= NIVEL[2] ? 1 : q < NIVEL[1] ? 0 : 1; const u = clamp(Math.log(q / NIVEL[i]) / Math.log(NIVEL[i + 1] / NIVEL[i]));
  for (const [n, k] of [[i, 1 - u], [i + 1, u]]) if (k > 0.02) { const t = S[n]; X.setTransform(m.a, m.b, m.c, m.d, m.e + ox, m.f + oy); X.globalAlpha = al * F * k; X.drawImage(t.cv, t.x, t.y, t.w, t.h); }
  if (h > 7) { const t = S[i], k = 0.34 * clamp((h - 7) / 16); X.setTransform(m.a, m.b, m.c, m.d, m.e + ox * 0.22, m.f + oy * 0.22); X.globalAlpha = al * F * k; X.drawImage(t.cv, t.x, t.y, t.w, t.h); } // oclusión: un halo casi sin desplazar
  X.globalAlpha = al; }
function pinta(X, R, h, g, a, fs) { const m = X.getTransform(), z = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || Math.hypot(m.a, m.b); if (fuera(X, m, R.bb[0], R.bb[1], R.w, R.h, (h + 40) * LUZ.z)) return; const k = R.hornea(z); X.globalAlpha *= a; if (h > 0 && fs > 0 && k.sombras) sombraDe(X, m, k.sombras, h, fs);
  const q = g * LUZ.z * Math.min(1, z / LUZ.z + 0.25); if (q > 0.35) { const n = Math.min(14, Math.ceil(q / 2.4)); for (let i = n; i >= 1; i--) { X.setTransform(m.a, m.b, m.c, m.d, m.e + 0.42 * q * i / n, m.f + 0.9 * q * i / n); X.drawImage(k.lado, k.x0, k.y0, k.w, k.h); } }
  X.setTransform(m); X.drawImage(k.cara, k.x0, k.y0, k.w, k.h); }

// ---------- grupos ----------
const POOL = []; const toma = (w, h) => { w = Math.ceil(w / 64) * 64; h = Math.ceil(h / 64) * 64; let i = POOL.findIndex((c) => c.width >= w && c.height >= h && c.width * c.height <= w * h * 2.2); const c = i >= 0 ? POOL.splice(i, 1)[0] : lienzo(w, h); const g = ctxDe(c); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, c.width, c.height); return c; }, suelta = (c) => { if (POOL.length < 24) POOL.push(c); };
/** pinta fn(G) en un lienzo aparte, en las coordenadas locales de X (bb = [x0,y0,x1,y1] que ocupa). Devuelve la hoja; libérala con .libre() */
export function hoja(X, bb, fn, calidad = 1) { const m = X.getTransform(), z = Math.min(Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) * calidad, 3.2), w = (bb[2] - bb[0]) * z, h = (bb[3] - bb[1]) * z, c = toma(w + 2, h + 2), g = ctxDe(c), lz = LUZ.z; g.setTransform(z, 0, 0, z, -bb[0] * z, -bb[1] * z); LUZ.z = z; fn(g); LUZ.z = lz; g.setTransform(1, 0, 0, 1, 0, 0); return { cv: c, x0: bb[0], y0: bb[1], w: (bb[2] - bb[0]), h: (bb[3] - bb[1]), pw: w, ph: h, e: z, libre: () => suelta(c) }; }
/** desenfoque barato: encoge, tiñe y vuelve a ampliar */
function borron(H, px, c) { const k = clamp(1.7 / Math.max(px, 0.5), 0.03, 1), p = px * 2.2, w = (H.pw + 2 * p) * k, h = (H.ph + 2 * p) * k; let a = toma(H.pw * Math.max(k, 0.5), H.ph * Math.max(k, 0.5)), ga = ctxDe(a), q = Math.max(k, 0.5); ga.imageSmoothingQuality = "medium"; ga.drawImage(H.cv, 0, 0, H.pw, H.ph, 0, 0, H.pw * q, H.ph * q);
  while (q > k * 1.01) { const q2 = Math.max(k, q * 0.5), b = toma(H.pw * q2, H.ph * q2), gb = ctxDe(b); gb.imageSmoothingQuality = "medium"; gb.drawImage(a, 0, 0, H.pw * q, H.ph * q, 0, 0, H.pw * q2, H.ph * q2); suelta(a); a = b; q = q2; }
  const B = toma(w + 2, h + 2), g = ctxDe(B); g.globalAlpha = 0.25; for (const [i, j] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) g.drawImage(a, 0, 0, H.pw * k, H.ph * k, p * k + i, p * k + j, H.pw * k, H.ph * k); g.globalAlpha = 1; suelta(a); g.globalCompositeOperation = "source-in"; g.fillStyle = c; g.fillRect(0, 0, B.width, B.height); g.globalCompositeOperation = "source-over"; return { cv: B, sw: w, sh: h, x: H.x0 - p / H.e, y: H.y0 - p / H.e, w: H.w + 2 * p / H.e, h: H.h + 2 * p / H.e }; }
/** dibuja una hoja ya pintada con su sombra hacia el fondo */
export function ponHoja(X, H, o = {}) { const { h = 30, sombra = 1, a = 1 } = o, m = X.getTransform(), al = X.globalAlpha; X.globalAlpha = al * a; if (h > 0 && sombra > 0) { const B = borron(H, (1.5 + h * 0.5) * H.e, LUZ.sombra), d = h * LUZ.z; X.setTransform(m.a, m.b, m.c, m.d, m.e + LUZ.x * d, m.f + LUZ.y * d); X.globalAlpha = al * a * LUZ.fuerza * sombra * lerp(0.78, 0.5, clamp(h / 90)); X.drawImage(B.cv, 0, 0, B.sw, B.sh, B.x, B.y, B.w, B.h); suelta(B.cv); X.setTransform(m); X.globalAlpha = al * a; } X.drawImage(H.cv, 0, 0, H.pw, H.ph, H.x0, H.y0, H.w, H.h); X.globalAlpha = al; }
export function grupo(X, bb, fn, o = {}) { const m = X.getTransform(); if (fuera(X, m, bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1], 120 * LUZ.z)) return; const H = hoja(X, bb, fn, o.calidad || 1); ponHoja(X, H, o); H.libre(); }

// ---------- caché de lo que se mueve como un bloque ----------
const RIG = new Map(); export const CUADRO = { f: -1 }; // la escena pone aquí el número de fotograma antes de pintar sus submuestras
/** pinta fn(G) una vez, en la orientación actual, y durante el resto de las submuestras (y mientras el giro y el zoom casi no cambien) solo mueve la foto: un roscón entero
 *  cuesta un drawImage en vez de doscientos. La luz sigue bien porque se vuelve a hornear en cuanto gira 0,7° o el zoom cambia un 1,2 %. clave = todo lo que cambia el dibujo; bb con sitio para la sombra */
export function rigido(X, clave, bb, fn) { const m = X.getTransform(); if (fuera(X, m, bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1], 4)) return; const k = clave + "|" + X.canvas.width; let R = RIG.get(k), D = null; if (R) { const q = R.a * R.d - R.b * R.c, i = [R.d / q, -R.b / q, -R.c / q, R.a / q]; D = [m.a * i[0] + m.c * i[1], m.b * i[0] + m.d * i[1], m.a * i[2] + m.c * i[3], m.b * i[2] + m.d * i[3]]; const e = Math.max(Math.abs(D[0] - 1), Math.abs(D[1]), Math.abs(D[2]), Math.abs(D[3] - 1)); if (e > (R.f === CUADRO.f ? 0.3 : 0.012)) { suelta(R.cv); RIG.delete(k); R = null; } }
  if (!R) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [u, v] of [[bb[0], bb[1]], [bb[2], bb[1]], [bb[0], bb[3]], [bb[2], bb[3]]]) { const a = m.a * u + m.c * v, b = m.b * u + m.d * v; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); } x0 = Math.floor(x0); y0 = Math.floor(y0); const w = Math.ceil(x1 - x0), h = Math.ceil(y1 - y0), cv = toma(w, h), g = ctxDe(cv); g.setTransform(m.a, m.b, m.c, m.d, -x0, -y0); fn(g); g.setTransform(1, 0, 0, 1, 0, 0); R = { cv, x0, y0, w, h, a: m.a, b: m.b, c: m.c, d: m.d, f: CUADRO.f, u: 0 }; RIG.set(k, R); D = [1, 0, 0, 1]; if (RIG.size > 40) { for (const [q, r] of RIG) if (r.u < CUADRO.f - 8) { suelta(r.cv); RIG.delete(q); } } }
  R.u = CUADRO.f; X.save(); X.setTransform(D[0], D[1], D[2], D[3], m.e, m.f); X.drawImage(R.cv, 0, 0, R.w, R.h, R.x0, R.y0, R.w, R.h); X.restore(); }

// ---------- pliegues ----------
/** levanta una hoja por uno de sus lados. lado: "abajo" | "arriba" | "izq" | "der" (la bisagra, a la altura `eje` de la hoja); k = 0 tumbada hacia el fondo … 1 de pie (puede pasarse).
 *  Perspectiva real por lonchas; la cara se oscurece al tumbarse y la sombra se queda en la página, estirándose. D = distancia de la cámara en unidades; oscuro = cuánto se apaga la cara al tumbarse */
export function pliega(X, H, o = {}) {
  const { lado = "abajo", k = 1, D = 1500, h = 26, sombra = 1, n = 36, oscuro = 0.6 } = o, an = (1 - k) * Math.PI / 2, C = Math.cos(an), S = Math.sin(an), ver = lado === "abajo" || lado === "arriba", sg = lado === "abajo" || lado === "der" ? -1 : 1; if (Math.abs(C) < 0.015 && k < 1) return;
  const eje = o.eje ?? (lado === "abajo" ? H.y0 + H.h : lado === "arriba" ? H.y0 : lado === "izq" ? H.x0 : H.x0 + H.w), cen = o.centro ?? (ver ? H.x0 + H.w / 2 : H.y0 + H.h / 2), L0 = ver ? H.y0 : H.x0, LL = ver ? H.h : H.w, pp = ver ? H.ph : H.pw;
  const pro = (d) => { const q = D / (D + d * S); return [eje + sg * d * C * q, q]; }; // d = distancia a la bisagra dentro de la hoja
  const os = clamp(Math.abs(S) * oscuro), T = toma(H.pw, H.ph), gt = ctxDe(T); gt.drawImage(H.cv, 0, 0, H.pw, H.ph, 0, 0, H.pw, H.ph); if (os > 0.02) { gt.globalCompositeOperation = "source-atop"; gt.globalAlpha = k > 1 ? os * 0.4 : os; gt.fillStyle = k > 1 ? "#fff3dc" : "#2a0a2c"; gt.fillRect(0, 0, T.width, T.height); gt.globalAlpha = 1; gt.globalCompositeOperation = "source-over"; } // se oscurece al tumbarse
  const W0 = ver ? H.x0 : H.y0, WW = ver ? H.w : H.h, dm = Math.max(Math.abs(L0 - eje), Math.abs(L0 + LL - eje)), qm = Math.max(1, D / Math.max(60, D - dm * Math.abs(S))), ex = [cen + (W0 - cen) * qm - 2, cen + (W0 + WW - cen) * qm + 2], pa = [pro((L0 - eje) * sg)[0], pro((L0 + LL - eje) * sg)[0]], ey = [Math.min(...pa) - 2, Math.max(...pa) + 2], bb = ver ? [ex[0], ey[0], ex[1], ey[1]] : [ey[0], ex[0], ey[1], ex[1]];
  const F = hoja(X, bb, (G) => { const N = Math.abs(S) < 0.02 ? 1 : n; G.imageSmoothingQuality = "medium"; for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, [p0, q0] = pro((L0 + LL * a - eje) * sg), [p1, q1] = pro((L0 + LL * b - eje) * sg), q = (q0 + q1) / 2, s0 = pp * a, s1 = pp * b; if (p1 <= p0) continue; const ov = i < N - 1 ? Math.min(1.1 / H.e, p1 - p0) : 0; if (ver) G.drawImage(T, 0, s0, H.pw, s1 - s0, cen + (W0 - cen) * q, p0, WW * q, p1 - p0 + ov); else G.drawImage(T, s0, 0, s1 - s0, H.ph, p0, cen + (W0 - cen) * q, p1 - p0 + ov, WW * q); } });
  suelta(T); ponHoja(X, F, { h: h * lerp(1, 0.45, Math.abs(S)), sombra }); F.libre(); }
function tenida(H, c) { const q = toma(H.pw, H.ph), g = ctxDe(q); g.drawImage(H.cv, 0, 0, H.pw, H.ph, 0, 0, H.pw, H.ph); g.globalCompositeOperation = "source-in"; g.fillStyle = c; g.fillRect(0, 0, q.width, q.height); g.globalCompositeOperation = "source-over"; return q; }
/** atajo: pinta fn y levántalo. k: 0–1(+) */
export function levanta(X, bb, k, fn, o = {}) { if (k <= 0.02) return; if (k > 0.997 && k < 1.003) return grupo(X, bb, fn, o); const H = hoja(X, bb, fn); pliega(X, H, { k, ...o }); H.libre(); }

// ---------- cámara ----------
export const camara = (X, c, W = 1080, H = 1920) => { const k = X.canvas.width / W; X.setTransform(k, 0, 0, k, 0, 0); X.translate(W / 2, H / 2); if (c.r) X.rotate(c.r); X.scale(c.z, c.z); X.translate(-c.x, -c.y); LUZ.z = c.z * k; };
/** cámara de una capa a distancia d (1 = acción, > 1 = más lejos, < 1 = más cerca), girando alrededor del punto (ox, oy) */
export const capa = (c, d, ox = 0, oy = 0) => ({ x: ox + (c.x - ox) / d, y: oy + (c.y - oy) / d, z: Math.pow(c.z, 1 / Math.pow(d, 0.7)), r: (c.r || 0) / Math.pow(d, 0.35) });
export const pantalla = (X, W = 1080) => { const k = X.canvas.width / W; X.setTransform(k, 0, 0, k, 0, 0); LUZ.z = k; };

/** decorado que no cambia: se hornea una vez por plano en un solo lienzo y se dibuja de una vez (fondos y marcos de varias láminas con sus sombras dentro).
 *  fn(ctx) pinta en unidades del mundo; d = distancia (paralaje); q = calidad; blur en unidades; p = plano con p.id, p.zona(d) y p.zmax(d) (ver escena.js) */
export class Fija { constructor(fn, o = {}) { this.fn = fn; this.o = o; this.m = new Map(); }
  dibuja(X, c, p) { const { d = 1, q = 1, blur = 0, ox = 0, oy = 0, opaca = false } = this.o, e0 = X.canvas.width / 1080, k = p.id + "|" + (e0 > 0.3 ? e0 : "mini"); let H = this.m.get(k); if (!H) { const [x0, y0, x1, y1] = p.zona(d, ox, oy), w = x1 - x0, h = y1 - y0; let e = p.zmax(d, ox, oy) * e0 * q; e = Math.min(e, Math.sqrt(2.6e7 / (w * h)), 12000 / Math.max(w, h)); H = desenfocada([x0, y0, x1, y1], e, blur, this.fn, opaca); if (e0 > 0.3) for (const z of [...this.m.keys()]) if (!z.endsWith("mini") && this.m.size > 5) { this.m.delete(z); break; } this.m.set(k, H); }
    camara(X, capa(c, d, ox, oy)); X.imageSmoothingQuality = "low"; H.pon(X); } }
/** mide un plano: zona del mundo que recorre su cámara a cada distancia y zoom máximo. Le añade p.zona(d) y p.zmax(d) */
export function mide(p) { if (p.zona) return p; const cs = [], n = Math.max(14, Math.ceil((p.b - p.a) * 60)); for (let i = 0; i <= n; i++) cs.push(p.cam(Math.min(p.b - 1e-3, p.a + (p.b - p.a) * i / n))); const mz = {}, zo = {}; p.zmax = (d, ox = 0, oy = 0) => (mz[[d, ox, oy]] ??= Math.max(...cs.map((c) => capa(c, d, ox, oy).z))); p.zona = (d, ox = 0, oy = 0) => (zo[[d, ox, oy]] ??= cs.reduce((r, c) => { const q = capa(c, d, ox, oy), C = Math.abs(Math.cos(q.r || 0)), N = Math.abs(Math.sin(q.r || 0)), w = (540 * C + 960 * N) / q.z + 40 / q.z, h = (960 * C + 540 * N) / q.z + 40 / q.z; return [Math.min(r[0], q.x - w), Math.min(r[1], q.y - h), Math.max(r[2], q.x + w), Math.max(r[3], q.y + h)]; }, [1e9, 1e9, -1e9, -1e9])); return p; }

// ---------- rotulación recortada ----------
/** palabra o cifra en capas de cartulina: [fondo, …, cara]. capas: [{ expande, c, mat, h }] de abajo arriba. Devuelve { pon(X, x, y, o), w, px } */
export function letras(texto, px, capas, o = {}) {
  const f = { texto, px, fuente: o.fuente || "'Caprasimo'", peso: o.peso, sep: o.sep, sube: o.sube, esp: o.esp ?? (/€/.test(texto) ? -px * 0.1 : 0), al: o.al }, R = capas.map((c, i) => new Recorte(f, { borde: c.borde ?? 2.2, sem: 40 + i, tijera: 0, luz: c.luz || [1.2, 0.35], ...c })); const an = R[0].an;
  return { R, w: an, px, pon(X, x, y, q = {}) { const { rot = 0, s = 1, h = 16, a = 1, sy = s, sx = s, sombra = 1 } = q; X.save(); X.translate(x, y); if (rot) X.rotate(rot); X.scale(sx, sy); R.forEach((r, i) => r.pon(X, 0, 0, { h: i ? capas[i].h ?? 6 : h, a, sombra })); X.restore(); } };
}
/** encuadernador dorado (la articulación de los muñecos de papel) */
export const chincheta = (() => { const M = new Map(); return (X, x, y, r = 7, h = 3) => { let p = M.get(r); if (!p) M.set(r, (p = new Recorte(disco(0, 0, r), { c: (g) => { const q = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); q.addColorStop(0, "#fff0b4"); q.addColorStop(0.45, "#efbf4c"); q.addColorStop(1, "#b0741a"); return q; }, mat: "liso", borde: 0.3, canto: "#b57a1c", lado: "#7b4c10", tijera: 0, g: 1.6, pinta: (g) => { g.fillStyle = "rgba(255,250,220,.75)"; g.beginPath(); g.ellipse(-r * 0.3, -r * 0.34, r * 0.34, r * 0.22, -0.6, 0, 7); g.fill(); } }))); p.pon(X, x, y, { h }); }; })();
/** tira de cartulina doblada en arco entre dos puntos (brazos, piernas, cadenas): w = ancho, c = color. Se dibuja con trazos (no se hornea) */
export function tira(X, P, w, c, o = {}) { const { h = 8, canto = "#fff6e6", borde = 2.2, lado = null } = o, m = X.getTransform(), q = h * LUZ.z, tr = () => { X.beginPath(); X.moveTo(P[0][0], P[0][1]); if (P.length === 2) X.lineTo(P[1][0], P[1][1]); else if (P.length === 3) X.quadraticCurveTo(P[1][0], P[1][1], P[2][0], P[2][1]); else for (let i = 1; i < P.length; i++) X.lineTo(P[i][0], P[i][1]); X.stroke(); }; X.save(); X.lineCap = o.punta || "round"; X.lineJoin = "round"; const al = X.globalAlpha;
  X.strokeStyle = LUZ.sombra; for (const [e, a] of [[0, 0.16], [h * 0.35, 0.12], [h * 0.8, 0.08]]) { X.setTransform(m.a, m.b, m.c, m.d, m.e + LUZ.x * q, m.f + LUZ.y * q); X.globalAlpha = al * a; X.lineWidth = w + e; tr(); } X.globalAlpha = al; const g = (o.g ?? 2.6) * LUZ.z; X.setTransform(m.a, m.b, m.c, m.d, m.e + 0.42 * g, m.f + 0.9 * g); X.strokeStyle = lado || mezcla(canto, mezcla(c, "#2a0d26", 0.45), 0.55); X.lineWidth = w; tr(); X.setTransform(m); X.strokeStyle = canto; X.lineWidth = w; tr(); X.strokeStyle = c; X.lineWidth = Math.max(1, w - borde * 2); tr(); X.restore(); }
/** cinta washi: semitransparente, con rayas y puntas rasgadas */
export function washi(w, h, c, c2, sem = 1) { const P = [], n = 7; for (let i = 0; i <= n; i++) P.push([-w / 2 + (i % 2 ? 5 : 0) + 3 * azar(i + sem), -h / 2 + h * i / n]); for (let i = n; i >= 0; i--) P.push([w / 2 - (i % 2 ? 5 : 0) - 3 * azar(i * 3 + sem), -h / 2 + h * i / n]); return new Recorte(P, { c, borde: 0, tijera: 0.3, g: 0.8, fibra: 1.3, pinta: (g) => { g.strokeStyle = c2; g.lineWidth = h * 0.16; for (let x = -w; x < w; x += h * 0.42) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h * 1.3, -h); g.stroke(); } } }); }
/** celofán: brillo y pliegues encima de un hueco rectangular */
export function celofan(X, x, y, w, h, o = {}) { X.save(); X.beginPath(); X.rect(x, y, w, h); X.clip(); X.fillStyle = o.c || "rgba(190,240,245,.16)"; X.fillRect(x, y, w, h); for (let i = 0; i < 7; i++) { const a = x + w * (azar(i * 3.3) * 1.3 - 0.15), L = 10 + 46 * azar(i * 5.1); X.fillStyle = `rgba(255,255,255,${0.10 + 0.2 * azar(i * 7)})`; X.beginPath(); X.moveTo(a, y - 5); X.lineTo(a + L, y - 5); X.lineTo(a + L - h * 0.42, y + h + 5); X.lineTo(a - h * 0.36, y + h + 5); X.closePath(); X.fill(); } X.restore(); }

// ---------- desenfoque de movimiento ----------
/** hoja desenfocada para primeros términos y fondos: se hornea una vez (px de desenfoque en unidades) */
export function desenfocada(bb, e, px, fn) { const c = lienzo((bb[2] - bb[0]) * e, (bb[3] - bb[1]) * e), g = ctxDe(c), lz = LUZ.z; LUZ.z = e; g.setTransform(e, 0, 0, e, -bb[0] * e, -bb[1] * e); fn(g); LUZ.z = lz; let d = c; if (px > 0) { d = lienzo(c.width, c.height); const q = ctxDe(d); q.filter = `blur(${px * e}px)`; q.drawImage(c, 0, 0); } return { cv: d, x: bb[0], y: bb[1], w: bb[2] - bb[0], h: bb[3] - bb[1], pon(X, a = 1) { const k = X.globalAlpha; X.globalAlpha = k * a; X.drawImage(d, this.x, this.y, this.w, this.h); X.globalAlpha = k; } }; }
