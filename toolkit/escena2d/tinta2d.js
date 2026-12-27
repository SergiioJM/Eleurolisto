// tinta2d.js — dibujo de tebeo en canvas 2D con acabado de ilustrador (look R9 v2, «el edificio es la página», 29-dic). Reutilizable.
//
//   import { Pieza, rotulo, camino, elipse, caja, util… } from "../../toolkit/escena2d/tinta2d.js";
//   const sofa = new Pieza((g) => { g.forma("M0,0 C… Z", { c: "#e5322d", sombra: 14, trama: 2 }); g.linea("M10,-20 L80,-24", { w: 3 }); });
//   ctx.save(); ctx.translate(x, y); sofa.dibuja(ctx); ctx.restore();
//
// Qué hace por ti:
//  · TINTA: el contorno no es un stroke, es un polígono: engorda en el lado contrario a la luz (abajo a la derecha), se afila en las esquinas y en los
//    extremos y tiembla un poco. `w` = grosor en unidades de mundo. PLUMA.k escala todas las líneas (ponla por plano: ≈ zoom^-0.35) para que un macro
//    no parezca hecho con brocha.
//  · COLOR fuera de registro (REG): la mancha va 1–2 unidades corrida respecto a la línea, como en la imprenta barata.
//  · LUZ fija arriba a la izquierda: `sombra: n` pinta la media luna de sombra de n unidades; `trama: 1..3` añade puntos en el paso a la luz.
//    TRAMA.esc = tamaño del punto en unidades de mundo (ponlo por plano: ≈ 11 / zoom y NO lo cambies durante el plano, o los puntos hierven).
//  · Todo es determinista (sin Math.random): el mismo dibujo en cada fotograma.
//  · cada Pieza guarda su silueta: `p.sombraPared(ctx, dx, dy)` la proyecta sobre la pared.
// Formas: cadena SVG (M L H V C Q T Z, mayúsculas o minúsculas), elipse(cx,cy,rx,ry,rot), caja(x,y,w,h,r) o lista de puntos poli([[x,y]…], cerrado).

// Otros looks (30-dic): PLUMA.c = color que sustituye a la tinta por defecto en TODO lo dibujado con ella (p. ej. azul marino); TRAMA.tipo = "rayas" cambia los
// puntos por rayado de tiza/lápiz; REG.x = REG.y = 0 quita el fuera de registro. Sin tocarlos, todo sale como siempre (cómic).
export const TINTA = "#1d1230", SOMBRA = "rgba(38,12,62,.23)", REG = { x: 1.6, y: 1.2 }, PLUMA = { k: 1, c: null }, TRAMA = { esc: 11, tipo: "puntos" };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, a, d) => clamp((t - a) / d);
export const suave = (k) => k * k * (3 - 2 * k), eout = (k, p = 3) => 1 - Math.pow(1 - clamp(k), p), ein = (k, p = 3) => Math.pow(clamp(k), p);
export const eio = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
export const eback = (k, s = 1.7) => { k = clamp(k); return k <= 0 ? 0 : 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
/** muelle amortiguado: 1 en t=0 → 0; frec en Hz, am = amortiguación */
export const muelle = (t, frec = 5, am = 7) => (t < 0 ? 0 : Math.exp(-am * t) * Math.cos(2 * Math.PI * frec * t));
/** golpe: 0 en t=0, sacude y se apaga */
export const golpe = (t, frec = 7, am = 8) => (t < 0 ? 0 : Math.exp(-am * t) * Math.sin(2 * Math.PI * frec * t));
export const azar = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const ruido = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return (azar(i) * (1 - u) + azar(i + 1) * u) * 2 - 1; };
const ruido2 = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), H = (a, b) => azar(a * 57.3 + b * 131.9 + s * 17.7);
  return ((H(i, j) * (1 - u) + H(i + 1, j) * u) * (1 - v) + (H(i, j + 1) * (1 - u) + H(i + 1, j + 1) * u) * v) * 2 - 1; };

// ---------- geometría: todo acaba en contornos = { tramos: [[ [x,y]… ]…], cerrado } ----------
const seg = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.min(60, Math.round(L / 16))), r = []; for (let i = 0; i <= n; i++) r.push([lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)]); return r; };
const cub = (a, b, c, d) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1]) + Math.hypot(d[0] - c[0], d[1] - c[1]), n = Math.max(5, Math.min(48, Math.round(L / 9))), r = [];
  for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t, A = s * s * s, B = 3 * s * s * t, C = 3 * s * t * t, D = t * t * t; r.push([A * a[0] + B * b[0] + C * c[0] + D * d[0], A * a[1] + B * b[1] + C * c[1] + D * d[1]]); } return r; };
export function camino(d) {
  const T = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g), out = []; let i = 0, c = null, p = [0, 0], ini = [0, 0], cmd = "M", qa = null;
  const num = () => +T[i++], punto = (rel) => { const x = num(), y = num(); return rel ? [p[0] + x, p[1] + y] : [x, y]; };
  while (i < T.length) {
    if (/[a-zA-Z]/.test(T[i])) cmd = T[i++]; const r = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    if (C === "M") { p = punto(r); ini = p; c = { tramos: [], cerrado: false }; out.push(c); cmd = r ? "l" : "L"; }
    else if (C === "L") { const q = punto(r); c.tramos.push(seg(p, q)); p = q; }
    else if (C === "H") { const x = num(), q = [r ? p[0] + x : x, p[1]]; c.tramos.push(seg(p, q)); p = q; }
    else if (C === "V") { const y = num(), q = [p[0], r ? p[1] + y : y]; c.tramos.push(seg(p, q)); p = q; }
    else if (C === "C") { const a = punto(r), b = punto(r), q = punto(r); c.tramos.push(cub(p, a, b, q)); p = q; }
    else if (C === "Q" || C === "T") { const a = C === "T" ? [2 * p[0] - (qa || p)[0], 2 * p[1] - (qa || p)[1]] : punto(r), q = punto(r); qa = a; c.tramos.push(cub(p, [lerp(p[0], a[0], 2 / 3), lerp(p[1], a[1], 2 / 3)], [lerp(q[0], a[0], 2 / 3), lerp(q[1], a[1], 2 / 3)], q)); p = q; }
    else if (C === "Z") { if (Math.hypot(p[0] - ini[0], p[1] - ini[1]) > 0.5) c.tramos.push(seg(p, ini)); c.cerrado = true; p = ini; }
    else throw new Error("camino: orden no admitida " + cmd);
  }
  return out;
}
export function elipse(cx, cy, rx, ry = rx, rot = 0, a0 = 0, a1 = Math.PI * 2) {
  const lleno = Math.abs(a1 - a0) > 6.28, n = Math.max(lleno ? 22 : 12, Math.min(72, Math.round((rx + ry) * Math.abs(a1 - a0) / 14))), r = [], C = Math.cos(rot), S = Math.sin(rot);
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry; r.push([cx + x * C - y * S, cy + x * S + y * C]); }
  return [{ tramos: [r], cerrado: lleno }];
}
export function caja(x, y, w, h, r = 0) {
  if (!r) return camino(`M${x},${y} H${x + w} V${y + h} H${x} Z`); r = Math.min(r, w / 2, h / 2); const k = r * 0.45;
  return camino(`M${x + r},${y} H${x + w - r} C${x + w - k},${y} ${x + w},${y + k} ${x + w},${y + r} V${y + h - r} C${x + w},${y + h - k} ${x + w - k},${y + h} ${x + w - r},${y + h} H${x + r} C${x + k},${y + h} ${x},${y + h - k} ${x},${y + h - r} V${y + r} C${x},${y + k} ${x + k},${y} ${x + r},${y} Z`);
}
export const poli = (P, cerrado = true) => { const t = []; for (let i = 0; i + 1 < P.length; i++) t.push(seg(P[i], P[i + 1])); if (cerrado) t.push(seg(P[P.length - 1], P[0])); return [{ tramos: t, cerrado }]; };
/** curva suave (Catmull-Rom) por los puntos dados */
export function curva(P, cerrado = false) {
  const n = P.length, r = [], at = (i) => (cerrado ? P[(i + n) % n] : P[clamp(i, 0, n - 1)]), m = cerrado ? n : n - 1;
  for (let i = 0; i < m; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), s = cub(b, [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6], c); r.push(...(i ? s.slice(1) : s)); }
  return [{ tramos: [r], cerrado }];
}
export const estrella = (cx, cy, r1, r2, n, rot = 0, irr = 0.12) => { const P = []; for (let i = 0; i < n * 2; i++) { const a = rot + i / (n * 2) * Math.PI * 2, r = (i % 2 ? r2 : r1) * (1 + (azar(i * 3.1 + n) - 0.5) * 2 * irr); P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.86]); } return poli(P); };
/** nube de polvo: contorno de bollos redondos */
export const nube = (cx, cy, rx, ry, n = 9, fase = 0) => { const V = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + fase + (azar(i * 3.7 + n) - 0.5) * 0.25; V.push([cx + Math.cos(a) * rx * 0.84, cy + Math.sin(a) * ry * 0.84]); }
  const t = []; for (let i = 0; i < n; i++) { const a = V[i], c = V[(i + 1) % n], mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2, L = Math.hypot(c[0] - a[0], c[1] - a[1]); let nx = c[1] - a[1], ny = a[0] - c[0]; const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m;
    const e = L * (0.62 + 0.18 * azar(i * 7.1 + n)), ux = (c[0] - a[0]) * 0.14, uy = (c[1] - a[1]) * 0.14; t.push(cub(a, [a[0] + nx * e - ux, a[1] + ny * e - uy], [c[0] + nx * e + ux, c[1] + ny * e + uy], c)); } return [{ tramos: t, cerrado: true }]; };
/** aplica fn([x,y]) → [x,y] a todos los puntos de una forma (espejo, perspectiva, curvado) */
export const mueve = (d, fn) => aCont(d).map((c) => ({ cerrado: c.cerrado, tramos: c.tramos.map((t) => t.map(fn)) }));

const aCont = (d) => (typeof d === "string" ? camino(d) : Array.isArray(d) && d.length && d[0].tramos ? d : poli(d));
function une(c) { // junta los tramos que siguen rectos: solo hay corte de pluma en las esquinas de verdad
  const r = []; const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (const t of c.tramos) { const u = r[r.length - 1]; if (u) { let d = Math.abs(ang(u[u.length - 2], u[u.length - 1]) - ang(t[0], t[1])); d = Math.min(d, 6.2832 - d); if (d < 0.42) { u.push(...t.slice(1)); continue; } } r.push(t.slice()); }
  return r;
}
const area = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
function prepara(d, pulso, semilla) { // tiembla (campo de ruido por posición: los extremos comunes siguen casando) y orienta en positivo
  const f = (p) => (pulso ? [p[0] + pulso * ruido2(p[0] / 64, p[1] / 64, semilla), p[1] + pulso * ruido2(p[0] / 64 + 9.3, p[1] / 64 + 4.7, semilla)] : p);
  return aCont(d).map((c) => { const tr = une(c).map((t) => t.map(f)); let todo = [].concat(...tr.map((t, i) => (i ? t.slice(1) : t)));
    if (area(todo) < 0) { tr.reverse(); tr.forEach((t) => t.reverse()); todo = [].concat(...tr.map((t, i) => (i ? t.slice(1) : t))); } return { tramos: tr, cerrado: c.cerrado, pts: todo }; });
}
const LX = 0.62, LY = 0.78; // hacia dónde cae la sombra
function poliTinta(p2, P, W, cerrado, suelto, afila, plano) {
  const n = P.length; if (n < 2) return; const S = [0]; for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = S[n - 1]; if (L < 0.01) return;
  const anillo = cerrado && Math.hypot(P[0][0] - P[n - 1][0], P[0][1] - P[n - 1][1]) < 0.6 && !suelto, A = [], B = [], ta = Math.min(L * 0.42, 18 + W * 3.2), s0 = P[0][0] * 0.13 + P[0][1] * 0.17;
  for (let i = 0; i < n; i++) {
    const a = P[i ? i - 1 : anillo ? n - 2 : 0], b = P[i < n - 1 ? i + 1 : anillo ? 1 : n - 1]; let dx = b[0] - a[0], dy = b[1] - a[1]; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
    let k = 1; if (!anillo) { const u = Math.min(1, Math.min(S[i], L - S[i]) / ta); k = afila + (1 - afila) * Math.sqrt(Math.max(0, u * (2 - u))); }
    if (!plano) k *= cerrado ? 1 + 0.42 * (dy * LX - dx * LY) : 1; k *= 1 + 0.13 * ruido(S[i] / 34 + s0); // normal hacia fuera = (dy, -dx) con área positiva
    const w = W * k / 2; A.push([P[i][0] + dy * w, P[i][1] - dx * w]); B.push([P[i][0] - dy * w, P[i][1] + dx * w]);
  }
  p2.moveTo(A[0][0], A[0][1]); for (let i = 1; i < n; i++) p2.lineTo(A[i][0], A[i][1]);
  if (anillo) { p2.closePath(); p2.moveTo(B[n - 1][0], B[n - 1][1]); } else { const e = P[n - 1], r = Math.hypot(A[n - 1][0] - e[0], A[n - 1][1] - e[1]); if (r > 0.8) { const a = Math.atan2(A[n - 1][1] - e[1], A[n - 1][0] - e[0]); p2.arc(e[0], e[1], r, a, a + Math.PI, false); } }
  for (let i = n - 1; i >= 0; i--) p2.lineTo(B[i][0], B[i][1]);
  if (!anillo) { const e = P[0], r = Math.hypot(B[0][0] - e[0], B[0][1] - e[1]); if (r > 0.8) { const a = Math.atan2(B[0][1] - e[1], B[0][0] - e[0]); p2.arc(e[0], e[1], r, a, a + Math.PI, false); } }
  p2.closePath();
}
const aPath = (cs, dx = 0, dy = 0) => { const p = new Path2D(); for (const c of cs) { c.pts.forEach((q, i) => (i ? p.lineTo(q[0] + dx, q[1] + dy) : p.moveTo(q[0] + dx, q[1] + dy))); if (c.cerrado) p.closePath(); } return p; };
const caja2 = (cs) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const k of cs) for (const [x, y] of k.pts) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; } return [a, b, c, d]; };

// ---------- trama de puntos ----------
const _tr = {}; const R_TRAMA = [0, 2.6, 3.7, 4.9, 6.2];
const G_RAYA = [0, 2.0, 2.9, 4.0, 5.4];
export function patronTrama(X, nivel = 2, color = TINTA) {
  if (color === TINTA && PLUMA.c) color = PLUMA.c; const ray = TRAMA.tipo === "rayas", k = (ray ? "r" : "") + nivel + color;
  if (!_tr[k] && ray) { // rayado a mano: dos diagonales por baldosa, con grosor que respira y mella de tiza (la baldosa casa por los cuatro lados)
    const n = 64, c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d"); g.strokeStyle = color; g.lineCap = "round"; const e = [-1, 0, 1];
    for (const [q, m] of [[0, 1], [32, 0.82]]) for (let i = 0; i < 8; i++) { const a = i / 8 * n, b = (i + 1.25) / 8 * n; g.lineWidth = G_RAYA[nivel] * m * (0.78 + 0.44 * azar(i * 7.3 + q)); for (const u of e) for (const v of e) { g.beginPath(); g.moveTo(a + q + u * n, n - a + v * n); g.lineTo(b + q + u * n, n - b + v * n); g.stroke(); } }
    _tr[k] = X.createPattern(c, "repeat"); }
  if (!_tr[k]) { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d"); g.fillStyle = color; for (const [x, y] of [[8, 8], [24, 24]]) { g.beginPath(); g.arc(x, y, R_TRAMA[nivel], 0, 7); g.fill(); } _tr[k] = X.createPattern(c, "repeat"); }
  const e = TRAMA.esc / 16 * (ray ? 0.62 : 1); _tr[k].setTransform(new DOMMatrix([e, 0, 0, e, 0, 0])); return _tr[k];
}

let _semilla = 1;
export class Pieza {
  constructor(fn, o = {}) { this.ops = []; this.bb = [1e9, 1e9, -1e9, -1e9]; this.silueta = new Path2D(); this.pulso = o.pulso ?? 1.5; this.w = o.w ?? 5; this.s = o.semilla ?? _semilla++; if (fn) fn(this); }
  _bb(b, m = 8) { this.bb = [Math.min(this.bb[0], b[0] - m), Math.min(this.bb[1], b[1] - m), Math.max(this.bb[2], b[2] + m), Math.max(this.bb[3], b[3] + m)]; }
  /** mancha + sombra + trama + tinta. o: { c, w, lc (color de línea), sombra, trama (1–4), tramaD, brillo, plano, pulso, sil:false (no cuenta en la silueta), alfa } */
  forma(d, o = {}) {
    const cs = prepara(d, o.pulso ?? this.pulso, this.s), P = aPath(cs), b = caja2(cs), w = o.w ?? this.w; this._bb(b, w);
    if (o.c) { this.ops.push({ k: "f", P: o.sinReg || w === 0 ? P : aPath(cs, REG.x, REG.y), c: o.c, a: o.alfa }); if (o.sil !== false) this.silueta.addPath(P); }
    if (o.fn) { this.ops.push({ k: "clip", P }); o.fn(this); this.ops.push({ k: "fin" }); }
    const luna = (q) => { const p = new Path2D(); p.rect(b[0] - 40, b[1] - 40, b[2] - b[0] + 80, b[3] - b[1] + 80); p.addPath(aPath(cs, -LX * q, -LY * q)); return p; };
    if (o.sombra || o.trama || o.brillo) { this.ops.push({ k: "clip", P });
      if (o.sombra) this.ops.push({ k: "f", P: luna(o.sombra * 1.3), c: o.cs || SOMBRA, eo: true });
      if (o.trama) this.ops.push({ k: "t", P: luna(o.tramaD ?? (o.sombra || 10) * 2.6), n: o.trama, c: o.ct, a: o.ta ?? 0.34 });
      if (o.brillo) { const p = new Path2D(); p.rect(b[0] - 40, b[1] - 40, b[2] - b[0] + 80, b[3] - b[1] + 80); p.addPath(aPath(cs, LX * o.brillo, LY * o.brillo)); this.ops.push({ k: "f", P: p, c: o.cb || "rgba(255,255,255,.55)", eo: true }); }
      this.ops.push({ k: "fin" }); }
    if (w > 0) this._tinta(cs, w, o.lc || TINTA, o); return this;
  }
  _tinta(cs, w, c, o = {}) { this.ops.push({ k: "i", cs, w, c, a: o.la, afila: o.afila, plano: o.plano, m: new Map() }); }
  /** línea suelta de pluma (afilada en las puntas) */
  linea(d, o = {}) { const cs = aCont(d).map((c) => { const tr = une(c), pulso = o.pulso ?? this.pulso, f = (p) => [p[0] + pulso * ruido2(p[0] / 64, p[1] / 64, this.s), p[1] + pulso * ruido2(p[0] / 64 + 9.3, p[1] / 64 + 4.7, this.s)]; const T = tr.map((t) => t.map(f)); return { tramos: T, cerrado: false, pts: [].concat(...T) }; });
    const w = o.w ?? this.w * 0.6; this._bb(caja2(cs), w); this._tinta(cs, w, o.c || TINTA, { afila: o.afila ?? 0.12, la: o.a, plano: o.plano }); return this; }
  mancha(d, c, o = {}) { return this.forma(d, { c, w: 0, sil: false, ...o }); }
  /** media luna de sombra o trama libre recortada a la última forma no: usa fn. Trama en una zona: */
  puntos(d, n = 2, o = {}) { const cs = prepara(d, 0, 1); this._bb(caja2(cs)); this.ops.push({ k: "t", P: aPath(cs), n, c: o.c, a: o.a ?? 0.3 }); return this; }
  /** rayado de plumilla dentro de la caja [x0,y0,x1,y1] (recórtalo con fn de forma) */
  rayado(b, o = {}) { const { paso = 14, ang = -0.9, w = 2.2, c = TINTA, a = 0.7, corte = 0.35 } = o; const L = Math.hypot(b[2] - b[0], b[3] - b[1]), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, C = Math.cos(ang), S = Math.sin(ang), T = [];
    for (let i = -Math.ceil(L / 2 / paso); i <= L / 2 / paso; i++) { const q = i * paso + (azar(i + 50) - 0.5) * paso * 0.3, l0 = -L / 2 * (1 - corte * azar(i * 3 + 7)), l1 = L / 2 * (1 - corte * azar(i * 5 + 11)); const p = [[cx - S * q + C * l0, cy + C * q + S * l0], [cx - S * q + C * l1, cy + C * q + S * l1]]; T.push({ tramos: [seg(p[0], p[1])], cerrado: false, pts: p }); }
    this._bb(b); this._tinta(T, w, c, { la: a, afila: 0.1 }); return this; }
  sueloSombra(cx, cy, rx, ry = rx * 0.14, a = 1) { this.ops.push({ k: "f", P: aPath(prepara(elipse(cx, cy, rx, ry), 0, 1)), c: SOMBRA, a }); this.ops.push({ k: "t", P: aPath(prepara(elipse(cx + rx * 0.08, cy + ry * 0.2, rx * 1.16, ry * 1.35), 0, 1)), n: 2, a: 0.3 * a }); this._bb([cx - rx, cy - ry, cx + rx, cy + ry]); return this; }
  texto(s, x, y, px, o = {}) { this.ops.push({ k: "x", s, x, y, px, o }); const w = px * s.length * 0.62; this._bb([x - w, y - px, x + w, y + px]); return this; }
  sub(p, x = 0, y = 0, rot = 0, sx = 1, sy = sx) { this.ops.push({ k: "s", p, x, y, rot, sx, sy }); const b = p.bb, R = Math.max(Math.abs(b[0]), Math.abs(b[2]), Math.abs(b[1]), Math.abs(b[3])) * Math.max(Math.abs(sx), Math.abs(sy)); this._bb(rot ? [x - R, y - R, x + R, y + R] : [x + Math.min(b[0] * sx, b[2] * sx), y + b[1] * sy, x + Math.max(b[0] * sx, b[2] * sx), y + b[3] * sy]); return this; }
  abre(d) { this.ops.push({ k: "clip", P: aPath(prepara(d, 0, 1)) }); return this; }
  cierra() { this.ops.push({ k: "fin" }); return this; }
  sombraPared(X, dx = 16, dy = 14, c = SOMBRA) { X.save(); X.translate(dx, dy); X.fillStyle = c; X.fill(this.silueta); X.restore(); }
  fuera(X) { const m = X.getTransform(), [a, b, c, d] = this.bb, W = X.canvas.width, H = X.canvas.height; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [x, y] of [[a, b], [c, b], [a, d], [c, d]]) { const u = m.a * x + m.c * y + m.e, v = m.b * x + m.d * y + m.f; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); } return x1 < 0 || y1 < 0 || x0 > W || y0 > H; }
  dibuja(X, x = 0, y = 0, rot = 0, sx = 1, sy = sx) {
    X.save(); if (x || y) X.translate(x, y); if (rot) X.rotate(rot); if (sx !== 1 || sy !== 1) X.scale(sx, sy);
    if (!this.fuera(X)) for (const o of this.ops) {
      if (o.a != null) X.globalAlpha *= o.a;
      if (o.k === "f") { X.fillStyle = o.c; X.fill(o.P, o.eo ? "evenodd" : "nonzero"); }
      else if (o.k === "i") { const k = PLUMA.k; let p = o.m.get(k); if (!p) { p = new Path2D(); for (const c of o.cs) { const solo = c.tramos.length === 1; for (const t of c.tramos) poliTinta(p, t, o.w * k, c.cerrado, !solo, o.afila ?? (c.cerrado ? 0.62 : 0.15), o.plano); } o.m.set(k, p); } X.fillStyle = o.c === TINTA && PLUMA.c ? PLUMA.c : o.c; X.fill(p); }
      else if (o.k === "t") { X.fillStyle = patronTrama(X, o.n, o.c || TINTA); X.fill(o.P, "evenodd"); }
      else if (o.k === "clip") { X.save(); X.clip(o.P); }
      else if (o.k === "fin") X.restore();
      else if (o.k === "x") rotulo(X, o.s, o.x, o.y, o.px, o.o);
      else if (o.k === "s") o.p.dibuja(X, o.x, o.y, o.rot, o.sx, o.sy);
      if (o.a != null) X.globalAlpha /= o.a;
    }
    X.restore();
  }
}

/** polígono (Path2D) de una orden de tinta de Pieza.ops ({k:"i"}) con el grosor de PLUMA.k: para rasterizarla aparte (planovivo.js) */
export function polTinta(o) { const k = PLUMA.k; let p = o.m.get(k); if (!p) { p = new Path2D(); for (const c of o.cs) { const solo = c.tramos.length === 1; for (const t of c.tramos) poliTinta(p, t, o.w * k, c.cerrado, !solo, o.afila ?? (c.cerrado ? 0.62 : 0.15), o.plano); } o.m.set(k, p); } return p; }

// ---------- rotulación ----------
export const FUENTE = "'Lilita One'", FUENTE2 = "'Baloo 2'";
/** rótulo de tebeo. o: { c, borde, bw, fondo:{dx,dy,c} (extrusión maciza), al:'center', fuente, sep (letra a letra), baile (altura alterna), ancho (máx.), rot } */
export function rotulo(X, s, x, y, px, o = {}) {
  const { c = "#fff", borde = PLUMA.c || TINTA, bw = 0, fondo = null, al = "center", fuente = FUENTE, peso = fuente === FUENTE2 ? 800 : 400, sep = 0, rot = 0, ancho = 0, sx = 1, sy = 1, baile = 0 } = o;
  X.save(); X.translate(x, y); if (rot) X.rotate(rot); if (sx !== 1 || sy !== 1) X.scale(sx, sy); X.textBaseline = "alphabetic"; X.lineJoin = "round"; X.letterSpacing = sep + "px"; X.font = `${peso} ${px}px ${fuente}`;
  let w = X.measureText(s).width; if (ancho && w > ancho) { px *= ancho / w; X.font = `${peso} ${px}px ${fuente}`; w = X.measureText(s).width; }
  const x0 = al === "center" ? -w / 2 + sep / 2 : al === "right" ? -w : 0, by = px * 0.35; X.textAlign = "left";
  const pinta = (fn) => { if (!baile) return fn(s, x0, by); let q = x0; [...s].forEach((ch, i) => { const cw = X.measureText(ch).width; X.save(); X.translate(q + cw / 2, by + (i % 2 ? -1 : 1) * baile * px * 0.5); X.rotate((i % 2 ? 1 : -1) * baile * 0.5); fn(ch, -cw / 2, 0); X.restore(); q += cw; }); };
  if (fondo) { const n = Math.max(1, Math.ceil(Math.hypot(fondo.dx, fondo.dy) / 5)); if (bw) { X.strokeStyle = borde; X.lineWidth = bw; for (let i = n; i >= 1; i--) { X.save(); X.translate(fondo.dx * i / n, fondo.dy * i / n); pinta((a, b, d) => X.strokeText(a, b, d)); X.restore(); } }
    X.fillStyle = fondo.c || TINTA; X.strokeStyle = fondo.c || TINTA; X.lineWidth = Math.max(1, bw * 0.12); for (let i = n; i >= 1; i--) { X.save(); X.translate(fondo.dx * i / n, fondo.dy * i / n); pinta((a, b, d) => { X.fillText(a, b, d); }); X.restore(); } }
  if (bw) { X.strokeStyle = borde; X.lineWidth = bw; pinta((a, b, d) => X.strokeText(a, b, d)); }
  X.fillStyle = c; pinta((a, b, d) => X.fillText(a, b, d)); X.restore(); return w;
}
export const mide = (X, s, px, fuente = FUENTE, peso = fuente === FUENTE2 ? 800 : 400) => { X.save(); X.font = `${peso} ${px}px ${fuente}`; const w = X.measureText(s).width; X.restore(); return w; };

// ---------- cámara y submuestras ----------
export const camaraA = (X, c, W = 1080, H = 1920) => { const k = X.canvas.width / W; X.setTransform(k, 0, 0, k, 0, 0); X.translate(W / 2, H / 2); if (c.r) X.rotate(c.r); X.scale(c.z, c.z); X.translate(-c.x, -c.y); };
export const aPantalla = (c, p, W = 1080, H = 1920) => { const x = (p[0] - c.x) * c.z, y = (p[1] - c.y) * c.z, C = Math.cos(c.r || 0), S = Math.sin(c.r || 0); return [W / 2 + x * C - y * S, H / 2 + x * S + y * C]; };
/** píxeles que recorre lo visible entre dos cámaras */
export function recorrido(a, b) { let m = 0; for (const p of [[0, 0], [1080, 0], [0, 1920], [1080, 1920], [540, 960]]) { const C = Math.cos(-(a.r || 0)), S = Math.sin(-(a.r || 0)), dx = p[0] - 540, dy = p[1] - 960, w = [a.x + (dx * C - dy * S) / a.z, a.y + (dx * S + dy * C) / a.z], q = aPantalla(b, w); m = Math.max(m, Math.hypot(q[0] - p[0], q[1] - p[1])); } return m; }
/** cámara por claves [{ t, x, y, z, r, e }]: e = curva de llegada a esa clave */
export function claves(K, t) { if (t <= K[0].t) return { r: 0, ...K[0] }; for (let i = 1; i < K.length; i++) if (t <= K[i].t) { const a = K[i - 1], b = K[i], k = (b.e || suave)((t - a.t) / (b.t - a.t)); return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), k)), r: lerp(a.r || 0, b.r || 0, k) }; } const u = K[K.length - 1]; return { r: 0, ...u }; }
