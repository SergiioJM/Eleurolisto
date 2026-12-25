// seccion.js — piezas del look R3 v2 «ilustración en corte» (28-dic), para usar con tinta.js: formas, rótulos, monedas, tubería neumática, cápsula, válvula, silo, banco-cara,
// banco recortable (se despliega como un libro), tierra en sección y ciudad de papel. Nada de marcas ni bancos reales. Todo determinista.
//   Antes de crear rótulos hay que cargar las fuentes: await document.fonts.load("400 40px 'Alfa Slab One'").
import * as THREE from "three";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js"; import { Font } from "three/addons/loaders/FontLoader.js"; import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { SLAB } from "slab"; import { T, vidrio, fondo, malla, ponId, nuevoId, PAL } from "tinta";
export const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), azar = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), hex = (c) => "#" + new THREE.Color(c).getHexString();

// ---------- formas ----------
export const G = (...hijos) => { const g = new THREE.Group(); if (hijos.length) g.add(...hijos); return g; };
export const rb = (w, h, d, r, m, p, q, o) => malla(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.05, h / 2.05, d / 2.05)), m, p, q, o);
export const bx = (w, h, d, m, p, q, o) => malla(new THREE.BoxGeometry(w, h, d), m, p, q, o);
export const cy = (a, b, h, m, p, q, seg = 40, o = {}) => malla(new THREE.CylinderGeometry(a, b, h, seg, 1, !!o.hueco), m, p, q, o);
export const es = (r, m, p, o) => malla(new THREE.SphereGeometry(r, 32, 22), m, p, undefined, o);
export const to = (R, r, m, p, q, arco = TAU, o) => malla(new THREE.TorusGeometry(R, r, 14, 56, arco), m, p, q, o);
export const ext = (sh, d, m, p, q, o = {}) => malla(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: !!o.bisel, bevelSize: o.bisel || 0, bevelThickness: o.bisel || 0, bevelSegments: 2, curveSegments: o.seg || 16 }), m, p, q, o);
export const poli = (pts) => { const s = new THREE.Shape(); pts.forEach((q, i) => (i ? s.lineTo(...q) : s.moveTo(...q))); s.closePath(); return s; };

// ---------- rótulos ----------
export const LETRA = "400 %px 'Alfa Slab One'";
export function lienzo(w, h, fn, o = {}) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.textAlign = "center"; g.textBaseline = "middle"; fn(g, w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; Object.assign(t, o); return t; }
export function texto(g, s, x, y, tam, ancho, color, fam = LETRA) { let t = tam; g.fillStyle = color; g.font = fam.replace("%", t); while (g.measureText(s).width > ancho && t > 10) { t -= 2; g.font = fam.replace("%", t); } const m = g.measureText(s); g.fillText(s, x, y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); return t; }
// cartel esmaltado: marco + cara pintada con canvas. fn(g, ancho, alto) pinta; o bien líneas [[texto, tamaño relativo, color]…]
export function cartel(w, h, pinta, { fondo: fo = PAL.crema, marco = PAL.tinta, borde = 0.09, d = 0.12, r = 0.08, tornillos = true, res = 260, filete = null } = {}) {
  const g = G(rb(w, h, d, r, T(marco))); const W = Math.round((w - 2 * borde) * res), H = Math.round((h - 2 * borde) * res);
  const t = lienzo(W, H, (c, a, b) => { c.fillStyle = hex(fo); c.fillRect(0, 0, a, b); if (filete) { c.strokeStyle = hex(filete); c.lineWidth = Math.max(5, b * 0.022); const m = b * 0.055; c.strokeRect(m, m, a - 2 * m, b - 2 * m); }
    if (typeof pinta === "function") pinta(c, a, b); else { const ma = filete ? 0.36 : 0.24, tot = pinta.reduce((s, l) => s + l[1], 0) + 0.26 * (pinta.length - 1) + 2 * ma, an = a * (filete ? 0.86 : 0.9); let y = ma; for (const [s, k, col] of pinta) { texto(c, s, a / 2, ((y + k / 2) / tot) * b, (k / tot) * b * 1.36, an, hex(col ?? PAL.tinta)); y += k + 0.26; } } });
  const p = malla(new THREE.PlaneGeometry(w - 2 * borde, h - 2 * borde), T(0xffffff, { map: t, trama: 0.5 }), [0, 0, d / 2 + 0.006]); p.castShadow = false; g.add(p); g.userData.cara = p;
  if (tornillos) for (const sx of [-1, 1]) for (const sy of [-1, 1]) g.add(malla(new THREE.SphereGeometry(Math.min(0.05, borde * 0.5), 12, 8), T(PAL.mostaza, { brillo: 0.8 }), [sx * (w / 2 - borde * 0.52), sy * (h / 2 - borde * 0.52), d / 2]));
  return g;
}
const FUENTE = new Font(SLAB);
// cifra 3D de cartel; userData.letras para animarlas una a una. Origen: centro del texto.
export function letras(s, { alto = 1, color = PAL.ambar, canto = null, fondo: f = 0.26, sep = 0, brillo = 0.5, seg = 8 } = {}) {
  const g = new THREE.Group(), tam = alto / 0.7, k = tam / 1000, esp = 0.27 * tam, L = []; let x = 0;
  for (const ch of s) { const gl = SLAB.glyphs[ch]; if (ch === " " || !gl) { x += esp; continue; } const w = gl.ha * k; const geo = new TextGeometry(ch, { font: FUENTE, size: tam, depth: f * alto, curveSegments: seg, bevelEnabled: true, bevelThickness: 0.035 * alto, bevelSize: 0.018 * alto, bevelSegments: 2 }); geo.translate(-w / 2, 0, (-f * alto) / 2);
    let me; if (canto !== null) { const id = nuevoId(); ponId(geo, id); me = new THREE.Mesh(geo, [T(color, { brillo }), T(canto)]); me.castShadow = me.receiveShadow = true; } else me = malla(geo, T(color, { brillo })); const q = G(me); q.position.set(x + w / 2, -alto / 2, 0); q.userData = { ch, w, x0: 0 }; g.add(q); L.push(q); x += w + sep * tam; }
  const W = x - sep * tam; L.forEach((l) => { l.position.x -= W / 2; l.userData.x0 = l.position.x; }); g.userData = { letras: L, ancho: W, alto }; return g;
}

// ---------- monedas ----------
let _mon = null; export const matMoneda = () => (_mon ||= T(0xffffff, { brillo: 0.55, map: lienzo(512, 640, (c) => { c.fillStyle = "#f7c648"; c.fillRect(0, 0, 512, 640); const g = c; g.strokeStyle = "#b8741b"; g.lineWidth = 15; g.beginPath(); g.arc(256, 256, 203, 0, 7); g.stroke(); g.strokeStyle = "#ffe594"; g.lineWidth = 10; g.beginPath(); g.arc(256, 256, 228, 2.5, 4.4); g.stroke(); texto(g, "€", 256, 256, 330, 330, "#b8741b");
  c.fillStyle = "#eab03a"; c.fillRect(0, 512, 512, 128); c.fillStyle = "#b8741b"; for (let i = 0; i < 32; i++) c.fillRect(i * 16, 530, 5, 92); }) }));
export function geoMoneda(r = 0.3, h = 0.09, seg = 26) { const g = new THREE.CylinderGeometry(r, r, h, seg), u = g.attributes.uv, n = g.attributes.normal; for (let i = 0; i < u.count; i++) { if (Math.abs(n.getY(i)) > 0.5) { const a = u.getX(i), b = u.getY(i), s = Math.sign(n.getY(i)); u.setXY(i, s > 0 ? b : 1 - b, 0.2 + 0.8 * a); } else u.setXY(i, u.getX(i) * 1, 0.02 + 0.16 * u.getY(i)); } return ponId(g, 1000); }
export const moneda = (r = 0.3, h = 0.09, seg = 40) => malla(geoMoneda(r, h, seg), matMoneda(), [0, 0, 0], [0, 0, 0], { id: nuevoId() });
const _o = new THREE.Object3D();
// N monedas a mano: pon(i, posición, rotación, escala) por fotograma
export function monedas(n, r = 0.3, h = 0.09, seg = 22) { const m = new THREE.InstancedMesh(geoMoneda(r, h, seg), matMoneda(), n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.pon = (i, p, q = [0, 0, 0], s = 1) => { _o.position.set(p[0], p[1], p[2]); _o.rotation.set(q[0], q[1], q[2]); _o.scale.setScalar(Math.max(1e-4, s)); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); }; m.userData.fin = () => { m.instanceMatrix.needsUpdate = true; }; for (let i = 0; i < n; i++) m.userData.pon(i, [0, -999, 0], [0, 0, 0], 0); return m; }
// montón cónico: n monedas sobre un cono de radio R y alto A (relleno con un cono dorado)
export function monton(n, R, A, r = 0.3, semilla = 0) { const g = G(), m = monedas(n, r, r * 0.3); for (let i = 0; i < n; i++) { const k = Math.sqrt((i + 0.5) / n), a = i * 2.39996 + semilla, y = A * Math.pow(1 - k, 0.85); m.userData.pon(i, [Math.cos(a) * R * k, y + 0.04 * azar(i + semilla), Math.sin(a) * R * k], [(azar(i * 3 + semilla) - 0.5) * 1.1 + 0.5 * Math.sin(a) * k, azar(i) * 6, (azar(i * 7 + semilla) - 0.5) * 1.1 - 0.5 * Math.cos(a) * k]); } m.userData.fin(); g.add(m);
  const pf = []; for (let i = 0; i <= 10; i++) pf.push(new THREE.Vector2(Math.max(0.001, (R * i) / 10), A * Math.pow(1 - i / 10, 0.85) - 0.03)); g.add(malla(new THREE.LatheGeometry(pf.reverse(), 40), T(0xd9992c, { peso: 0 }))); return g; }

// ---------- tubería neumática ----------
// curva por puntos con codos redondeados de radio R; en(u) → { p, t } por longitud de arco
export function trazo(pts, R = 0.9) { const P = pts.map((p) => V(...p)), out = [P[0]]; const lin = (a, b) => { const n = Math.max(1, Math.round(a.distanceTo(b) / 0.35)); for (let i = 1; i <= n; i++) out.push(a.clone().lerp(b, i / n)); };
  for (let i = 1; i < P.length - 1; i++) { const a = P[i - 1], b = P[i], c = P[i + 1], r = Math.min(R, a.distanceTo(b) / 2.02, b.distanceTo(c) / 2.02), p = b.clone().add(a.clone().sub(b).setLength(r)), q = b.clone().add(c.clone().sub(b).setLength(r)); lin(out[out.length - 1], p); for (let k = 1; k <= 7; k++) { const t = k / 7; out.push(p.clone().multiplyScalar((1 - t) ** 2).add(b.clone().multiplyScalar(2 * t * (1 - t))).add(q.clone().multiplyScalar(t * t))); } } lin(out[out.length - 1], P[P.length - 1]);
  const c = new THREE.CatmullRomCurve3(out, false, "centripetal"); c.arcLengthDivisions = 900; c.largo = c.getLength(); c.en = (u) => ({ p: c.getPointAt(cl(u)), t: c.getTangentAt(cl(u)) }); return c; }
const EJEY = V(0, 1, 0); export const orienta = (o, dir) => o.quaternion.setFromUnitVectors(EJEY, dir);
export function tuberia(pts, { r = 0.42, R = 0.9, paso = 2.1, laton = PAL.mostaza, tinte = 0xd6f0e2, alfa = 0.24, puntas = true } = {}) {
  const c = trazo(pts, R), g = G(), seg = Math.round(c.largo * 7), gt = new THREE.TubeGeometry(c, seg, r, 26), tubo = malla(gt, vidrio(tinte, { alfa, filo: 2.6 })); tubo.castShadow = false; g.add(tubo); const aros = [], ml = T(laton, { brillo: 0.8 }), n = Math.max(1, Math.round(c.largo / paso));
  for (let i = 0; i <= n; i++) { if (!puntas && (i === 0 || i === n)) continue; const u = i / n, q = c.en(u), a = G(cy(r + 0.075, r + 0.075, 0.16, ml, [0, 0, 0], [0, 0, 0], 36), cy(r + 0.13, r + 0.13, 0.055, ml, [0, 0.07, 0], [0, 0, 0], 36), cy(r + 0.13, r + 0.13, 0.055, ml, [0, -0.07, 0], [0, 0, 0], 36)); a.position.copy(q.p); orienta(a, q.t); a.userData.u = u; g.add(a); aros.push(a); }
  const pico = G(cy(r + 0.1, r + 0.1, 0.3, ml, [0, 0, 0], [0, 0, 0], 36), cy(r + 0.2, r + 0.16, 0.12, T(PAL.teja, { brillo: 0.7 }), [0, 0.18, 0], [0, 0, 0], 36)); pico.visible = false; g.add(pico);
  g.userData = { c, largo: c.largo, r, en: c.en, aros, tubo, pico, crece: (k, cabeza = true) => { gt.setDrawRange(0, Math.round(seg * cl(k)) * 26 * 6); aros.forEach((a) => { const d = (k - a.userData.u) * c.largo; a.visible = d > 0; a.scale.setScalar(d < 0.9 ? 1 + 0.45 * Math.sin(cl(d / 0.9) * Math.PI) : 1); }); pico.visible = cabeza && k > 0 && k < 0.9999; if (pico.visible) { const q = c.en(k); pico.position.copy(q.p); orienta(pico, q.t); } } }; return g;
}
// cápsula: eje +y; dentro cabe un fajo «20 €» o Listo (userData.dentro)
export function capsula({ r = 0.34, h = 0.95, cifra = "20 €", color = PAL.teja } = {}) {
  const g = G(), ml = T(color, { brillo: 0.8 }), la = T(PAL.mostaza, { brillo: 0.8 }); for (const s of [-1, 1]) { g.add(cy(r + 0.035, r + 0.035, 0.16, ml, [0, s * h * 0.5, 0], [0, 0, 0], 32)); g.add(malla(new THREE.SphereGeometry(r * 0.92, 28, 12, 0, TAU, 0, Math.PI / 2), la, [0, s * (h * 0.5 + 0.07), 0], [s > 0 ? 0 : Math.PI, 0, 0], { s: [1, 0.42, 1] })); }
  const cr = malla(new THREE.CylinderGeometry(r, r, h, 32, 1, true), vidrio(0xe6f7ee, { alfa: 0.2, filo: 2 })); cr.castShadow = false; g.add(cr); const de = G(); g.add(de);
  if (cifra) { const t = lienzo(768, 512, (c, a, b) => { c.fillStyle = "#8fd3ae"; c.fillRect(0, 0, a, b); c.fillStyle = "#dff5e6"; c.fillRect(0, 60, a, b - 120); for (const x of [a * 0.25, a * 0.75]) texto(c, cifra, x, b / 2, 210, a * 0.46, "#2f6b4e"); }); de.add(malla(new THREE.CylinderGeometry(r * 0.74, r * 0.74, h * 0.74, 28), T(0xffffff, { map: t }))); }
  g.userData.dentro = de; return g;
}

// ---------- válvula ----------
export function valvula({ r = 0.85, color = PAL.teja } = {}) { const g = G(), ro = T(color, { brillo: 0.7 }), la = T(PAL.mostaza, { brillo: 0.8 }), rueda = G(); g.add(cy(0.13, 0.13, 0.7, la, [0, 0, -0.3], [Math.PI / 2, 0, 0], 24)); rueda.add(to(r, 0.1, ro)); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; rueda.add(cy(0.055, 0.075, r, ro, [Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, 0], [0, 0, a - Math.PI / 2], 16)); } rueda.add(cy(0.2, 0.2, 0.2, la, [0, 0, 0], [Math.PI / 2, 0, 0], 32)); rueda.add(es(0.09, ro, [0, 0, 0.12])); g.add(rueda); g.userData.rueda = rueda; return g; }

// ---------- silo de cristal ----------
export function silo({ r = 2.55, abajo = 0, alto = 13, rotulo = ["ÍNDICE ESPAÑOL", "35 EMPRESAS"], rotuloY = 0.62, cristal = true } = {}) {
  const g = G(), la = T(PAL.mostaza, { brillo: 0.8 }), me = T(PAL.metal, { brillo: 0.6 }), y1 = abajo + alto; if (cristal) { const c = malla(new THREE.CylinderGeometry(r, r, alto, 72, 1, true), vidrio(0xdaf2e6, { alfa: 0.16, filo: 3.2, vetas: [-0.62, 0.075, -0.47, 0.022] }), [0, abajo + alto / 2, 0]); c.castShadow = false; c.renderOrder = 5; g.add(c); g.userData.cristal = c; }
  g.add(cy(r + 0.28, r + 0.42, 0.55, me, [0, abajo - 0.2, 0], [0, 0, 0], 64)); g.add(cy(r + 0.2, r + 0.2, 0.2, la, [0, abajo + 0.14, 0], [0, 0, 0], 64)); g.add(to(r + 0.06, 0.13, la, [0, y1, 0], [Math.PI / 2, 0, 0])); 
  const p = cartel(3.5, 1.15, [[rotulo[0], 1, PAL.crema], [rotulo[1], 0.74, PAL.oro]], { fondo: PAL.menta3, marco: PAL.mostaza2, borde: 0.1, filete: PAL.crema }); p.position.set(0, abajo + alto * rotuloY, r + 0.16); p.traverse((o) => (o.castShadow = false)); g.add(p); g.userData.rotulo = p; return g;
}
// relleno del silo: corteza de monedas pegadas al cristal + tapa. nivel(y) muestra solo hasta esa altura (local, desde 0)
export function relleno({ r = 2.4, alto = 13, rm = 0.36, desde = 0 } = {}) {
  const paso = 0.3, filas = Math.ceil(alto / paso), nf = 23, m = monedas(filas * nf, rm, 0.11, 18), N = 150, tapa = monedas(N, rm, 0.11, 22), g = G(m, tapa), nuc = malla(new THREE.CylinderGeometry(r - 0.26, r - 0.26, 1, 40), T(0xd89a2b, { peso: 0 })); g.add(nuc); m.castShadow = false; let ult = null; const st = [];
  for (let f = 0; f < filas; f++) for (let i = 0; i < nf; i++) { const s = f * 100 + i, a = ((i + 0.5 * (f % 2) + 0.35 * azar(s)) / nf) * TAU; st.push({ a, y: f * paso + 0.15 + 0.12 * azar(s + 5), q: [(azar(s + 1) - 0.5) * 0.95, azar(s + 2) * 6, (azar(s + 3) - 0.5) * 0.95], rr: r - 0.2 - 0.12 * azar(s + 4) }); }
  g.userData = { corteza: m, tapa, st, nivel: (y, agita = 0, t = 0) => { const Y = Math.max(0.05, y); nuc.scale.y = Math.max(0.01, Y - 0.12); nuc.position.y = desde + (Y - 0.12) / 2; if (ult === null || Math.abs(ult - Y) > 1e-4) { ult = Y; st.forEach((s, i) => { const k = cl((Y - s.y + 0.1) / 0.3); m.userData.pon(i, [Math.cos(s.a) * s.rr, desde + s.y, Math.sin(s.a) * s.rr], s.q, k); }); m.userData.fin(); }
    for (let i = 0; i < N; i++) { const k = Math.sqrt((i + 0.5) / N), a = i * 2.39996, R = (r - 0.25) * k, ol = agita * Math.sin(R * 2.4 * Math.cos(a) + t * 9); tapa.userData.pon(i, [Math.cos(a) * R, desde + Y + 0.05 + 0.1 * azar(i) + ol * 0.16, Math.sin(a) * R], [(azar(i + 9) - 0.5) * 1.0 + ol * 0.3, azar(i) * 6, (azar(i + 19) - 0.5) * 1.0]); } tapa.userData.fin(); } }; return g;
}

// ---------- ojo de ventana (para bancos con cara) ----------
export function ojo({ r = 0.42, marco = PAL.crema, iris = PAL.tinta, parpado = PAL.menta3 } = {}) {
  const g = G(to(r + 0.05, 0.085, T(marco)), malla(new THREE.CylinderGeometry(r, r, 0.05, 44), T(0xffffff, { luz: 0.7, trama: 0.3 }), [0, 0, -0.01], [Math.PI / 2, 0, 0])); const pu = G(malla(new THREE.CylinderGeometry(r * 0.5, r * 0.5, 0.05, 36), T(iris, { luz: 1, trama: 0 }), [0, 0, 0.03], [Math.PI / 2, 0, 0]), malla(new THREE.CylinderGeometry(r * 0.15, r * 0.15, 0.03, 20), T(0xffffff, { luz: 1, trama: 0, peso: 0.02 }), [r * 0.17, r * 0.17, 0.06], [Math.PI / 2, 0, 0])); g.add(pu);
  // cruceta de ventana y párpados: media luna que baja (enfado: girada)
  const arc = (a) => { const s = new THREE.Shape(); s.absarc(0, 0, r + 0.01, 0, Math.PI, false); s.closePath(); return s; }; const pa = ext(arc(), 0.07, T(parpado), [0, 0, 0.055]); const pi = G(pa); g.add(pi); const ab = ext(arc(), 0.07, T(parpado), [0, 0, 0.055], [0, 0, Math.PI]); g.add(ab); const son = to(r * 0.62, 0.085, T(PAL.tinta, { luz: 1, trama: 0 }), [0, -r * 0.18, 0.06], [0, 0, 0], Math.PI); g.add(son); son.visible = false;
  g.userData.pon = ({ mira = [0, 0], cierra = 0.25, giro = 0, sube = 0, sonrie = false, pupila = 1 } = {}) => { son.visible = sonrie; pu.visible = !sonrie; pi.visible = !sonrie && cierra > 0.02; ab.visible = !sonrie && sube > 0.02; pu.position.set(mira[0] * r * 0.42, mira[1] * r * 0.42, 0); pu.scale.set(pupila, pupila, 1); pi.rotation.z = giro; pa.scale.set(1, Math.max(0.02, 1), 1); pa.position.y = r * (1 - 2 * Math.min(1, cierra)) * 0.0; const k = Math.max(0.03, cierra); pa.scale.y = 1; const c = 1 - 2 * k; pi.position.set(0, 0, 0); recorta(pa, r, c); const c2 = 1 - 2 * Math.max(0.02, sube); recorta(ab, r, c2); }; g.userData.pon(); return g;
}
function recorta(m, r, c) { // párpado: segmento circular por encima de la cuerda y = c·r
  const k = Math.round(cl(c, -0.98, 0.98) * 100) / 100; if (m.userData.k === k) return; m.userData.k = k; const a0 = Math.asin(k), s = new THREE.Shape(); s.absarc(0, 0, r + 0.012, a0, Math.PI - a0, false); s.closePath(); const id = m.geometry.attributes.aId.array[0]; m.geometry.dispose(); m.geometry = ponId(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false, curveSegments: 28 }), id);
}

// ---------- banco recortable: se despliega como un libro (despliega 0 → 1, con rebote > 1) ----------
export function bancoRecortable({ w = 4.2, d = 3.2, color = PAL.crema, tejado = PAL.ladrillo, rotulo = "BANCO", col = 4 } = {}) {
  const g = G(), c = T(color), c2 = T(PAL.crema2), te = T(tejado), hw = 1.9; g.add(rb(w + 0.75, 0.17, d + 0.95, 0.03, c2, [0, 0.085, 0.12])); g.add(rb(w + 0.45, 0.17, d + 0.65, 0.03, c, [0, 0.255, 0.1])); const y0 = 0.34;
  const fr = G(); fr.position.set(0, y0, d / 2 - 0.35); g.add(fr); fr.add(bx(w - 0.3, hw, 0.12, T(PAL.menta), [0, hw / 2, 0]));
  const puerta = G(); puerta.position.set(0, 0, 0.07); fr.add(puerta); { const s = new THREE.Shape(); s.moveTo(-0.42, 0); s.lineTo(0.42, 0); s.lineTo(0.42, 0.55); s.absarc(0, 0.55, 0.42, 0, Math.PI, false); s.closePath(); puerta.add(ext(s, 0.03, T(PAL.tinta, { luz: 1, trama: 0 }), [0, 0, 0], [0, 0, 0])); puerta.add(malla(new THREE.SphereGeometry(0.2, 20, 12), T(0xf0705c, { luz: 1, trama: 0, peso: 0.02 }), [0, 0.1, 0.03], [0, 0, 0], { s: [1.15, 0.6, 0.15] })); for (const x of [-0.17, 0.17]) puerta.add(rb(0.19, 0.17, 0.05, 0.03, T(0xffffff, { luz: 0.8 }), [x, 0.8, 0.05])); }
  const ojos = [-1, 1].map((s) => { const o = ojo({ r: 0.4, parpado: PAL.ladrillo }); o.position.set(s * w * 0.27, hw * 0.63, 0.1); fr.add(o); return o; });
  const cs = []; for (let i = 0; i < col; i++) { const x = (i / (col - 1) - 0.5) * (w - 0.25), q = G(); q.position.set(x, y0, d / 2 + 0.06); const n = 15; for (let k = 0; k < n; k++) q.add(malla(geoMoneda(0.215, hw / n - 0.004, 24), matMoneda(), [0.02 * Math.sin(k * 2.3 + i), (k + 0.5) * (hw / n), 0.02 * Math.cos(k * 1.7)], [0, k * 1.3, 0], { id: nuevoId() })); g.add(q); cs.push(q); }
  const la = [-1, 1].map((s) => { const q = G(bx(0.12, hw, d - 0.75, c2, [0, hw / 2, 0])); q.position.set(s * (w / 2 - 0.2), y0, -0.05); g.add(q); return q; }); const tr = G(bx(w - 0.3, hw, 0.12, c2, [0, hw / 2, 0])); tr.position.set(0, y0, -d / 2 + 0.3); g.add(tr);
  const cu = G(); cu.position.y = y0 + hw; g.add(cu); cu.add(rb(w + 0.35, 0.4, d + 0.35, 0.03, c, [0, 0.2, 0.05])); { const t = lienzo(1200, 130, (x, a, b) => { x.fillStyle = hex(color); x.fillRect(0, 0, a, b); texto(x, rotulo, a / 2, b / 2 + 2, 118, a * 0.9, hex(PAL.tinta)); }); const p = malla(new THREE.PlaneGeometry(w * 0.86, w * 0.86 * 0.108), T(0xffffff, { map: t }), [0, 0.2, d / 2 + 0.232], [0, 0, 0], { id: cu.children[0].geometry.attributes.aId.array[0] }); cu.add(p); }
  const tri = poli([[-w / 2 - 0.3, 0], [w / 2 + 0.3, 0], [0, 0.95]]); cu.add(ext(tri, d + 0.3, te, [0, 0.4, -d / 2 - 0.1])); const ti2 = poli([[-w / 2 + 0.15, 0.09], [w / 2 - 0.15, 0.09], [0, 0.78]]); cu.add(ext(ti2, 0.05, c, [0, 0.4, d / 2 + 0.2])); { const m = moneda(0.23, 0.07); m.position.set(0, 0.72, d / 2 + 0.28); m.rotation.x = Math.PI / 2; m.rotation.y = 0; cu.add(m); }
  g.userData = { ojos, puerta, cubierta: cu, alto: y0 + hw + 1.35, despliega: (k, k2 = k) => { const a = (Math.PI / 2) * (1 - k); fr.rotation.x = a; tr.rotation.x = -a; la[0].rotation.z = a; la[1].rotation.z = -a; const s = Math.max(0.001, k2); cs.forEach((q) => { q.scale.set(1, s, 1); q.visible = k2 > 0.01; }); cu.position.y = y0 + hw * Math.max(0.02, k2) + 0.0; cu.scale.set(1, Math.max(0.03, Math.min(1.12, k2)), 1); }, mira: (o) => ojos.forEach((q, i) => q.userData.pon({ ...o, giro: (o.giro || 0) * (i ? 1 : -1) })), boca: (k) => puerta.scale.set(1 + 0.12 * k, 1 + 0.3 * k, 1) }; return g;
}

// ---------- tierra en sección ----------
export function texTierra(w = 4096, h = 1100) { return lienzo(w, h, (g) => { // estratos ondulados, de claro (arriba) a oscuro (abajo)
  const capas = [["#a9693f", 0], ["#d9a066", 0.05], ["#c98a54", 0.2], ["#dcae74", 0.33], ["#bf7a4a", 0.5], ["#cf9560", 0.64], ["#ad6a42", 0.82]]; const onda = (x, i) => Math.sin(x * 0.004 + i * 2.1) * 16 + Math.sin(x * 0.011 + i * 5.3) * 8 + Math.sin(x * 0.0017 + i) * 14;
  capas.forEach(([c, k], i) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 12) g.lineTo(x, k * h + (i ? onda(x, i) : 0)); g.lineTo(w, h); g.fill(); if (i) { g.strokeStyle = "rgba(74,37,25,.55)"; g.lineWidth = 5; g.beginPath(); for (let x = 0; x <= w; x += 12) g.lineTo(x, k * h + onda(x, i)); g.stroke(); } });
  for (let i = 0; i < 1500; i++) { const x = azar(i) * w, y = 0.07 * h + azar(i + 4000) * h * 0.93, t = azar(i + 8000); g.strokeStyle = g.fillStyle = t < 0.5 ? "rgba(74,37,25,.36)" : "rgba(255,236,200,.42)"; g.lineWidth = 4; if (t < 0.7) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14 + 22 * azar(i + 1), y + 3 * (azar(i + 2) - 0.5)); g.stroke(); } else { g.beginPath(); g.ellipse(x, y, 5 + 9 * azar(i + 3), 4 + 5 * azar(i + 5), azar(i) * 3, 0, 7); g.fill(); } }
}, { wrapS: THREE.RepeatWrapping }); }
export function tierra({ x0 = -26, x1 = 34, y1 = 0, y0 = -15, z = 1.4, prof = 5, huecos = [] } = {}) {
  const ab = huecos.filter((h) => h[3] >= y1).sort((p, q) => q[0] - p[0]), s = poli([[x0, y0], [x1, y0], [x1, y1], ...ab.flatMap(([a, b, c]) => [[c, y1], [c, b], [a, b], [a, y1]]), [x0, y1]]); huecos.filter((h) => h[3] < y1).forEach(([a, b, c, d]) => { const h = new THREE.Path(); h.moveTo(a, b); h.lineTo(a, d); h.lineTo(c, d); h.lineTo(c, b); h.closePath(); s.holes.push(h); }); /* los huecos que llegan a la superficie quedan abiertos al cielo */ const t = texTierra(); t.repeat.set(1 / (x1 - x0), 1 / (y1 - y0)); t.offset.set(-x0 / (x1 - x0), -y0 / (y1 - y0));
  const g = G(), m = malla(new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: false }), [T(0xffffff, { map: t, trama: 0.4 }), T(PAL.marron, {})][0], [0, 0, z - prof]); g.add(m); const dentro = (x, y, r) => huecos.some(([a, b, c, d]) => x > a - r && x < c + r && y > b - r && y < d + r);
  const piedra = [T(0xe9d3a6), T(0xc9a679), T(0xb7825b)]; for (let i = 0; i < 90; i++) { const x = x0 + (x1 - x0) * azar(i + 50), y = y0 + 0.5 + (y1 - y0 - 1.6) * azar(i + 90), r = 0.14 + 0.32 * azar(i + 12) ** 2; if (dentro(x, y, r + 0.15)) continue; g.add(malla(new THREE.IcosahedronGeometry(r, 1), piedra[i % 3], [x, y, z - 0.02], [azar(i) * 3, azar(i + 1) * 3, 0], { s: [1.25, 0.85, 0.5] })); }
  return g;
}
// fósiles y cosas enterradas (detalle de lámina): hueso, amonites, lombriz, cofre
export const hueso = () => { const m = T(PAL.crema), g = G(cy(0.07, 0.07, 0.6, m, [0, 0, 0], [0, 0, Math.PI / 2], 14)); for (const s of [-1, 1]) for (const k of [-1, 1]) g.add(es(0.1, m, [s * 0.32, k * 0.07, 0])); return g; };
export const amonites = (R = 0.45) => { const p = []; for (let i = 0; i <= 70; i++) { const a = i * 0.24, r = R * Math.pow(0.86, a / 1.3); p.push(V(Math.cos(a) * r, Math.sin(a) * r, 0)); } const g = G(); g.add(malla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 120, R * 0.17, 12), T(PAL.crema2))); return g; };
export const lombriz = () => { const p = []; for (let i = 0; i < 9; i++) p.push(V(i * 0.13 - 0.5, 0.1 * Math.sin(i * 1.3), 0)); const m = T(PAL.rosa), g = G(malla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 40, 0.075, 12), m), es(0.078, m, [-0.5, 0, 0]), es(0.078, m, p[8].toArray())); for (const s of [-0.03, 0.035]) g.add(es(0.02, T(PAL.tinta, { luz: 1, peso: 0.02 }), [p[8].x + 0.045, p[8].y + 0.03, 0.05 + s])); return g; };

// ---------- ciudad de papel (siluetas planas en capas) y nubes ----------
export function ciudad({ ancho = 70, alto = 15, color = 0xe9cfa0, ventana = 0xf8e8c4, semilla = 0, min = 0.25, max = 0.95 } = {}) { const t = lienzo(2048, Math.round((2048 * alto) / ancho), (g, w, h) => { g.clearRect(0, 0, w, h); let x = -20, i = semilla * 100; while (x < w) { const a = 46 + 80 * azar(i), b = h * (min + (max - min) * azar(i + 1)), ti = azar(i + 2); g.fillStyle = hex(color); g.fillRect(x, h - b, a + 1, b); if (ti < 0.3) { g.beginPath(); g.moveTo(x, h - b); g.lineTo(x + a / 2, h - b - a * 0.42); g.lineTo(x + a, h - b); g.fill(); } else if (ti < 0.45) { g.beginPath(); g.arc(x + a / 2, h - b, a / 2, Math.PI, 0); g.fill(); } else if (ti < 0.6) g.fillRect(x + a * 0.2, h - b - 16, a * 0.16, 18); g.fillStyle = hex(ventana); for (let r = 0; r < Math.floor(b / 26); r++) for (let c = 0; c < Math.floor(a / 20); c++) if (azar(i + r * 13 + c * 7) > 0.18) g.fillRect(x + 9 + c * 20, h - b + 14 + r * 26, 9, 13); x += a + (azar(i + 5) > 0.7 ? 10 : 0); i += 9; } }); const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), fondo(0xffffff, { map: t })); m.geometry.translate(0, alto / 2, 0); m.castShadow = m.receiveShadow = false; return m; }
export function nube(s = 1, color = 0xfffaeb) { const sh = new THREE.Shape(); sh.moveTo(-1.6, 0); sh.absarc(-1.25, 0.32, 0.42, Math.PI * 1.35, Math.PI * 0.45, true); sh.absarc(-0.45, 0.72, 0.62, Math.PI * 1.0, Math.PI * 0.2, true); sh.absarc(0.55, 0.58, 0.52, Math.PI * 0.85, Math.PI * 0.05, true); sh.absarc(1.3, 0.28, 0.34, Math.PI * 0.6, -Math.PI * 0.4, true); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 18), fondo(color)); m.scale.setScalar(s); return m; }
export function cielo({ arriba = 0xb9e0cf, abajo = 0xfdf0d2, y = [-2, 46] } = {}) { const m = new THREE.Mesh(new THREE.SphereGeometry(150, 40, 24), fondo(arriba, { abajo, y })); m.material.side = THREE.BackSide; m.frustumCulled = false; m.renderOrder = -10; return m; }

// ---------- texturas de obra ----------
export const texLadrillo = (a = PAL.ladrillo, junta = 0x9c4a33, n = 6) => lienzo(768, 768, (g, w, h) => { const H = h / (2 * n), W = w / n; g.fillStyle = hex(junta); g.fillRect(0, 0, w, h); for (let f = 0; f < 2 * n; f++) for (let i = -1; i <= n; i++) { const c = new THREE.Color(a), k = 0.93 + 0.13 * azar(f * 17 + ((i + n) % n) * 5); g.fillStyle = `rgb(${c.r * 255 * k},${c.g * 255 * k},${c.b * 255 * k})`; g.fillRect(i * W + (f % 2 ? W / 2 : 0) + 3, f * H + 3, W - 6, H - 6); } }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
export const texBaldosa = (a, b, n = 4) => lienzo(512, 512, (g, w) => { const q = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = hex((i + j) % 2 ? a : b); g.fillRect(i * q, j * q, q, q); } g.strokeStyle = "rgba(56,33,26,.4)"; g.lineWidth = 4; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * q, 0); g.lineTo(i * q, w); g.moveTo(0, i * q); g.lineTo(w, i * q); g.stroke(); } }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
export const texRayas = (a, b, n = 8) => lienzo(512, 64, (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = hex(i % 2 ? a : b); g.fillRect((i * w) / n, 0, w / n + 1, h); } }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
export const conMapa = (t, rx, ry, o = {}) => { const q = t.clone(); q.repeat.set(rx, ry); q.needsUpdate = true; return T(0xffffff, { map: q, ...o }); };
export { T, vidrio, fondo, malla, ponId, nuevoId, PAL, hex, cl };
