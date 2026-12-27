// planovivo.js — look R11 v2 «el plano que cobra vida» (30-dic): un plano técnico (cianotipo) convertido en MUNDO con cámara, capas y tiza de verdad.
//
//   import { prepara_look, Capa, camCapa, TZ, AZ, ORO, … } from "../../toolkit/escena2d/planovivo.js";
//   preparaLook();                                   // tinta azul marino, rayado de tiza en vez de puntos y sin fuera de registro (tinta2d.js)
//   const ciudad = new Capa((g) => { caja(g, …) }, { d: 0.7 });   // el decorado se dibuja UNA vez con las órdenes de Pieza y se guarda en un mapa de bits
//   ciudad.dibuja(ctx, cam, plano)                   // plano = { id, rect(d) → [x0,y0,x1,y1], z: zoom máximo }: se rasteriza a la medida de cada plano
//
// Cómo funciona:
//  · MUNDO en tiza: los rellenos azules van a un lienzo y las líneas a otro; cada mancha borra las líneas de lo que tapa (así hay oclusión de verdad) y al
//    final las líneas pasan por un grano (mella de tiza) y sueltan un poco de polvo alrededor. Un fotograma solo cuesta un drawImage por capa.
//  · PROFUNDIDAD: d = distancia de la capa (0 = el plano de la acción, > 0 al fondo, < 0 primer término). Zoom y desplazamiento salen de la perspectiva.
//  · COLOR solo para el dinero y lo que lo toca: eso se dibuja encima con Pieza.dibuja y contorno de cola (halo) para que se despegue del azul.
//  · Ojo: el grano se ancla al mapa de bits; si cambias de resolución a mitad de plano, hierve. Por eso cada plano usa una sola.
import * as T from "./tinta2d.js";
const { Pieza, PLUMA, TRAMA, REG, clamp, lerp, azar, ruido, camino, elipse, caja, polTinta, patronTrama, rotulo } = T;

export const TZ = "#eaf5ff", AZ = ["#061634", "#0a2450", "#0f3570", "#164b95", "#2467b6", "#4a92d6", "#8cc4ee"], MARINO = "#061433";
export const ORO = "#ffc531", ORO2 = "#f08c12", ORO3 = "#a84c06", ROJO = "#ef3b2d", ROJO2 = "#b51a26", CREMA = "#fff3d2", VERDE = "#4ADE80";
export const TITULO = "'Rammetto One'", ROTULO = "'Barlow Condensed'";
export function preparaLook() { PLUMA.c = MARINO; TRAMA.tipo = "rayas"; REG.x = REG.y = 0; }

// ---------- grano de tiza ----------
const GR = 512; let _grano = null, _papel = null;
function grano() { // alfa: casi todo lleno, con mellas pequeñas y zonas donde la tiza agarra menos
  if (_grano) return _grano; const c = document.createElement("canvas"); c.width = c.height = GR; const g = c.getContext("2d"), im = g.createImageData(GR, GR); let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const A = new Float32Array(GR * GR); for (let i = 0; i < A.length; i++) A[i] = r(); const bajo = (e) => { const m = Math.ceil(GR / e), V = []; for (let i = 0; i < m * m; i++) V.push(r()); return (x, y) => { const u = x / e, v = y / e, i = Math.floor(u), j = Math.floor(v), f = u - i, h = v - j, a = f * f * (3 - 2 * f), b = h * h * (3 - 2 * h), q = (p, w) => V[((w % m) * m + (p % m)) % (m * m)]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; }; };
  const L1 = bajo(32), L2 = bajo(8); for (let y = 0; y < GR; y++) for (let x = 0; x < GR; x++) { const i = y * GR + x, f = (A[i] + A[y * GR + (x + 1) % GR] + A[((y + 1) % GR) * GR + x]) / 3, z = 0.55 * L1(x, y) + 0.45 * L2(x, y), v = 0.5 + 1.5 * (f - 0.5) + 0.9 * (z - 0.5); im.data[i * 4 + 3] = 255 * clamp(0.34 + (v - 0.18) * 2.1, 0.12, 1); }
  g.putImageData(im, 0, 0); return (_grano = c);
}
/** papel de plano, fijo en pantalla: se multiplica encima de todo (fibra, motas y los pliegues de haberlo doblado) */
export function papel(W = 1080, H = 1920) {
  if (_papel) return _papel; const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"), im = g.createImageData(W, H), d = im.data; let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647), G = new Float32Array(W * H); for (let i = 0; i < W * H; i++) G[i] = r();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, a = (G[i] + G[i + (x < W - 1 ? 1 : 0)] + G[Math.min(W * H - 1, i + W)] + G[Math.min(W * H - 1, i + W + 1)]) / 4, v = 255 - 34 * a * a; d[i * 4] = v - 3; d[i * 4 + 1] = v; d[i * 4 + 2] = v + 2; d[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); return (_papel = c);
}

// ---------- rasterizar una Pieza en dos lienzos (relleno y tiza) ----------
function pinta(p, F, L) {
  for (const o of p.ops) { const a = o.a ?? 1;
    if (o.k === "f") { F.globalAlpha = a; F.fillStyle = o.c; F.fill(o.P, o.eo ? "evenodd" : "nonzero"); if (!o.eo && a > 0.95 && L) { L.globalCompositeOperation = "destination-out"; L.fillStyle = "#000"; L.fill(o.P); L.globalCompositeOperation = "source-over"; } F.globalAlpha = 1; }
    else if (o.k === "i") { const X = L || F; X.globalAlpha = a; X.fillStyle = o.c === T.TINTA ? TZ : o.c; X.fill(polTinta(o)); X.globalAlpha = 1; }
    else if (o.k === "t") { const X = L || F; X.globalAlpha = a; X.fillStyle = patronTrama(X, o.n, o.c && o.c !== T.TINTA ? o.c : TZ); X.fill(o.P, "evenodd"); X.globalAlpha = 1; }
    else if (o.k === "clip") { F.save(); F.clip(o.P); if (L) { L.save(); L.clip(o.P); } }
    else if (o.k === "fin") { F.restore(); if (L) L.restore(); }
    else if (o.k === "x") { const X = o.o.relleno ? F : L || F; X.globalAlpha = o.o.a ?? 1; rotulo(X, o.s, o.x, o.y, o.px, { fuente: ROTULO, peso: 800, c: TZ, ...o.o }); X.globalAlpha = 1; }
    else if (o.k === "s") { for (const X of L ? [F, L] : [F]) { X.save(); X.translate(o.x, o.y); if (o.rot) X.rotate(o.rot); X.scale(o.sx, o.sy); } pinta(o.p, F, L); F.restore(); if (L) L.restore(); }
  }
}
/** cámara de una capa a distancia d (perspectiva): 0 = la acción; > 0 más lejos; < 0 más cerca */
export const camCapa = (c, d) => (d ? { x: c.x, y: c.y, z: 1 / (1 / c.z + d), r: c.r } : c);

export class Capa {
  /** fn(g) recibe una Pieza vacía: g.forma({ c: relleno azul }) dibuja con contorno de tiza; g.linea, g.rayado, g.texto… o: { d, w (grosor), polvo, niebla: [color, alfa] } */
  constructor(fn, o = {}) { this.fn = fn; this.o = o; this.d = o.d || 0; this.cache = new Map(); }
  pieza() { return (this.p ||= new Pieza(this.fn, { pulso: this.o.pulso ?? 0.9, w: this.o.w ?? 2.6, semilla: this.o.semilla ?? 3 })); }
  /** mapa de bits de la zona rect (mundo) a k píxeles por unidad */
  raster(rect, k) {
    const [x0, y0, x1, y1] = rect, w = Math.max(2, Math.ceil((x1 - x0) * k)), h = Math.max(2, Math.ceil((y1 - y0) * k)), nuevo = () => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); return [c, g]; };
    const [cF, F] = nuevo(), [cL, L] = nuevo(), kp = PLUMA.k, ke = TRAMA.esc; PLUMA.k = Math.pow(k, -0.42) * (this.o.grosor ?? 1); TRAMA.esc = (this.o.esc ?? 11) / k; pinta(this.pieza(), F, L); PLUMA.k = kp; TRAMA.esc = ke;
    L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = "destination-in"; L.fillStyle = L.createPattern(grano(), "repeat"); L.fillRect(0, 0, w, h); L.globalCompositeOperation = "source-over";
    F.setTransform(1, 0, 0, 1, 0, 0); const po = this.o.polvo ?? 0.3; if (po) { F.save(); F.globalAlpha = po; F.filter = `blur(${(3.2 * Math.max(0.6, k)).toFixed(1)}px)`; F.drawImage(cL, 0, 0); F.restore(); } F.globalAlpha = this.o.linea ?? 1; F.drawImage(cL, 0, 0); F.globalAlpha = 1; cL.width = 1;
    return { c: cF, x0, y0, w: w / k, h: h / k };
  }
  /** pinta la capa con la cámara c. plano = { id, zona: (d) => rect visible en todo el plano, zmax: (d) => zoom máximo }; esc = tamaño del lienzo / 1080 */
  dibuja(X, c, plano, esc = 1) {
    const q = Math.min(2.6, plano.zmax(this.d)) * esc, clave = plano.id + "|" + q.toFixed(3); let b = this.cache.get(clave);
    if (!b) { for (const [k, v] of this.cache) if (!k.startsWith(plano.id + "|")) { v.c.width = 1; this.cache.delete(k); } b = this.raster(plano.zona(this.d), q); this.cache.set(clave, b); }
    T.camaraA(X, camCapa(c, this.d)); X.imageSmoothingEnabled = true; X.imageSmoothingQuality = "medium"; X.drawImage(b.c, b.x0, b.y0, b.w, b.h);
  }
}

// ---------- útiles de dibujo técnico (reciben una Pieza g) ----------
/** rectángulo de delineante: relleno y cuatro líneas que se pasan de la esquina */
export function marco(g, x, y, w, h, o = {}) { const { c = null, w: gr = 2.6, pasa = 7, a = 1 } = o; if (c) g.mancha(caja(x, y, w, h), c); g.linea(`M${x - pasa},${y} H${x + w + pasa}`, { w: gr, a, afila: 0.5 }); g.linea(`M${x - pasa},${y + h} H${x + w + pasa}`, { w: gr, a, afila: 0.5 }); g.linea(`M${x},${y - pasa} V${y + h + pasa}`, { w: gr, a, afila: 0.5 }); g.linea(`M${x + w},${y - pasa} V${y + h + pasa}`, { w: gr, a, afila: 0.5 }); return g; }
/** línea de ejes: trazo largo, corto, largo… */
export function eje(g, x0, y0, x1, y1, o = {}) { const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, P = o.patron || [34, 9, 7, 9]; let q = 0, i = 0; while (q < L) { const l = Math.min(P[i % P.length], L - q); if (i % 2 === 0) g.linea(`M${x0 + ux * q},${y0 + uy * q} L${x0 + ux * (q + l)},${y0 + uy * (q + l)}`, { w: o.w ?? 1.6, a: o.a ?? 0.6, afila: 0.7, pulso: 0.3 }); q += l; i++; } return g; }
/** rayado dentro de una forma (tierra, hormigón, sombra) */
export function rayada(g, d, o = {}) { g.abre(d); const b = o.b; g.rayado(b, { paso: 15, ang: -0.79, w: 1.7, c: T.TINTA, a: 0.5, corte: 0.1, ...o }); g.cierra(); return g; }
/** cota viva (se dibuja a mano alzada, con puntas de flecha): k = 0…1 cuánto se ha trazado. X = contexto */
export function cota(X, x0, y0, x1, y1, k, o = {}) {
  if (k <= 0) return; const { c = TZ, w = 5, tope = 26, tras = 0 } = o, L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, q = L * k, ex = x0 + ux * q, ey = y0 + uy * q; X.save(); X.strokeStyle = c; X.fillStyle = c; X.lineWidth = w; X.lineCap = "round";
  const l = (a, b, d, e) => { X.beginPath(); X.moveTo(a, b); X.lineTo(d, e); X.stroke(); }, fl = (x, y, s) => { X.beginPath(); X.moveTo(x, y); X.lineTo(x + s * ux * w * 5.4 + nx * w * 2, y + s * uy * w * 5.4 + ny * w * 2); X.lineTo(x + s * ux * w * 5.4 - nx * w * 2, y + s * uy * w * 5.4 - ny * w * 2); X.closePath(); X.fill(); };
  l(x0 - nx * tope, y0 - ny * tope, x0 + nx * tope, y0 + ny * tope); l(x0 + ux * tras, y0 + uy * tras, ex, ey); fl(x0, y0, 1); if (q > w * 14) fl(ex, ey, -1); if (k > 0.98) l(x1 - nx * tope, y1 - ny * tope, x1 + nx * tope, y1 + ny * tope); X.restore();
}
/** trazo de tiza animado: dibuja solo la fracción k de los puntos P (lista [x,y]) */
export function trazo(X, P, k, o = {}) { if (k <= 0 || P.length < 2) return; let L = 0; const S = [0]; for (let i = 1; i < P.length; i++) S.push((L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]))); const q = L * clamp(k), q0 = L * clamp(o.k0 || 0); X.save(); X.strokeStyle = o.c || TZ; X.lineWidth = o.w || 4; X.lineCap = X.lineJoin = "round"; if (o.a != null) X.globalAlpha *= o.a; X.beginPath(); let on = false; for (let i = 1; i < P.length; i++) { if (S[i] < q0 || S[i - 1] > q) continue; const a = clamp((q0 - S[i - 1]) / (S[i] - S[i - 1] || 1)), b = clamp((q - S[i - 1]) / (S[i] - S[i - 1] || 1)), p = [lerp(P[i - 1][0], P[i][0], a), lerp(P[i - 1][1], P[i][1], a)], r = [lerp(P[i - 1][0], P[i][0], b), lerp(P[i - 1][1], P[i][1], b)]; if (!on) { X.moveTo(p[0], p[1]); on = true; } X.lineTo(r[0], r[1]); } X.stroke(); X.restore(); }
/** fuegos artificiales de compás: k = 0…1 (abre, se sostiene y se apaga acortando los trazos: nunca cambia la luz) */
export function fuego(X, x, y, R, k, o = {}) {
  if (k <= 0 || k >= 1) return; const n = o.n || 18, a = 1 - Math.pow(1 - clamp(k / 0.42), 3), b = clamp((k - 0.4) / 0.6), se = o.semilla || 1, c = o.c || TZ; X.save(); X.translate(x, y); X.strokeStyle = c; X.lineCap = "round"; X.globalAlpha *= o.a ?? 0.9;
  const w = o.w || 3.2; X.lineWidth = w * 0.42; X.globalAlpha *= 0.55; X.beginPath(); for (const q of [0.34, 0.7, 1]) { const r = R * q * a; X.moveTo(r, 0); X.arc(0, 0, r, 0, 6.2832 * clamp(k * 5 - q)); } const cz = R * 0.12; X.moveTo(-cz, 0); X.lineTo(cz, 0); X.moveTo(0, -cz); X.lineTo(0, cz); X.stroke(); X.globalAlpha /= 0.55; X.lineWidth = w;
  X.beginPath(); for (let i = 0; i < n; i++) { const t = i / n * 6.2832 + 0.1 * azar(i + se * 9), L = R * (i % 2 ? 0.72 : 1) * (0.92 + 0.16 * azar(i * 3 + se)), r1 = L * a, r0 = L * lerp(0.16, 0.97, b * b * (3 - 2 * b)), g = 26 * b * b * (R / 150); X.moveTo(Math.cos(t) * r0, Math.sin(t) * r0 + g * 0.6); X.lineTo(Math.cos(t) * r1, Math.sin(t) * r1 + g); } X.stroke();
  X.fillStyle = c; X.beginPath(); for (let i = 0; i < n; i++) { const t = i / n * 6.2832 + 0.1 * azar(i + se * 9), L = R * (i % 2 ? 0.72 : 1) * (0.92 + 0.16 * azar(i * 3 + se)) * a * 1.07, q = w * 1.25 * (1 - b * 0.8); X.moveTo(Math.cos(t) * L + q, Math.sin(t) * L + 26 * b * b * (R / 150)); X.arc(Math.cos(t) * L, Math.sin(t) * L + 26 * b * b * (R / 150), q, 0, 7); } X.fill(); X.restore();
}
/** contorno de cola: repite la silueta de una Pieza en claro por detrás para que el color se despegue del plano */
export function halo(X, p, g = 9, c = TZ, a = 1) { X.save(); X.globalAlpha *= a; X.strokeStyle = c; X.lineWidth = g; X.lineJoin = "round"; X.stroke(p.silueta); X.restore(); }
export { T };
