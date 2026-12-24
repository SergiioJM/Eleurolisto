// piezas.js — la maqueta de «Lo que se queda Hacienda» #8 (3D de juguete). Todo original y genérico: sin marcas, sin billetes reales.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { Font } from "three/addons/loaders/FontLoader.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { GEO, ARCHIVO } from "./datos3d.js";
import { clamp, lerp, prog, easeOut, easeIn, easeInOut, easeBack } from "lib3d";

export const COL = { noche: 0x0b1022, azul: 0x1b2550, tapete: 0x2c47a6, verde: 0x22c55e, ambar: 0xffc547, naranja: 0xf59e0b, rojo: 0xe3342b, rojo2: 0xb3211d, crema: 0xfff0d2, acero: 0xb9c2d0, plomo: 0x3a4358, tinta: 0x141a33 };
export const TAU = Math.PI * 2;

// ---------- utilidades ----------
const _m = new Map();
export function M(color, r = 0.55, m = 0, o = {}) {
  const k = [color, r, m, JSON.stringify(o)].join("|");
  if (!_m.has(k)) _m.set(k, new THREE.MeshStandardMaterial({ color, roughness: r, metalness: m, ...o }));
  return _m.get(k);
}
export const azar = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function mesh(geo, mt, p = [0, 0, 0], r = [0, 0, 0]) {
  const o = new THREE.Mesh(geo, mt); o.position.set(...p); o.rotation.set(...r); o.castShadow = o.receiveShadow = true; return o;
}
export const rb = (w, h, d, rad, mt, p, r) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(rad, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)), mt, p, r);
export const cy = (a, b, h, mt, p, r, s = 36) => mesh(new THREE.CylinderGeometry(a, b, h, s), mt, p, r);
export const es = (rad, mt, p, r) => mesh(new THREE.SphereGeometry(rad, 28, 20), mt, p, r);
export const grupo = (...h) => { const g = new THREE.Group(); h.forEach((x) => g.add(x)); return g; };
export function lienzo(w, h, fn, o = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.textAlign = "center"; g.textBaseline = "middle"; fn(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; Object.assign(t, o); return t;
}
const pil = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
// texto ajustado al ancho: nunca se sale de su caja
export function texto(g, s, x, y, tam, ancho, color, fam = "800 %px Inter") {
  let t = tam; g.fillStyle = color; g.font = fam.replace("%", t); while (g.measureText(s).width > ancho && t > 10) { t -= 2; g.font = fam.replace("%", t); }
  const m = g.measureText(s); g.fillText(s, x, y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); return t;
}
export const NEGRA = "400 %px 'Archivo Black'", INTER = "800 %px Inter", POP = "700 %px Poppins";
const plano = (w, h, tex, o = {}) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, transparent: !!o.alfa, ...(o.m || {}) })); p.receiveShadow = true; return p; };

// ---------- cifras 3D con bisel ----------
const FUENTE = new Font(ARCHIVO);
export function cifra(s, { alto = 1, fondo = 0.34, color = COL.ambar, lado = COL.naranja, junta = 0.03 } = {}) {
  const g = new THREE.Group(), tam = alto / 0.7; let x = 0; const letras = [];
  for (const ch of s) {
    const gl = ARCHIVO.glyphs[ch]; if (!gl) { console.warn("glifo", ch); continue; }
    const w = (gl.ha / 1000) * tam;
    if (ch !== " ") {
      const geo = new TextGeometry(ch, { font: FUENTE, size: tam, depth: fondo, curveSegments: 10, bevelEnabled: true, bevelThickness: 0.045 * alto, bevelSize: 0.022 * alto, bevelSegments: 3 });
      geo.translate(-w / 2, 0, -fondo / 2);
      const l = new THREE.Group(), me = mesh(geo, [M(color, 0.42), M(lado, 0.5)]); l.add(me); l.position.x = x + w / 2; l.userData = { ch, x: x + w / 2, w, me }; g.add(l); letras.push(l);
      x += w + junta * alto;
    } else x += w * 0.72;
  }
  letras.forEach((l) => { l.position.x -= x / 2; l.userData.x -= x / 2; });
  g.userData = { letras, ancho: x }; return g;
}

// ---------- la garra de HACIENDA ----------
function formaPata(c0 = 0) {
  const s = new THREE.Shape();
  s.moveTo(-0.16, 0.16); s.bezierCurveTo(0.62, 0.3, 1.06, -0.28, 1.06, -1.0); s.bezierCurveTo(1.06, -1.72, 0.45, -2.18, -0.6, -2.42);
  s.bezierCurveTo(0.12, -2.02, 0.6, -1.62, 0.6, -1.0); s.bezierCurveTo(0.6, -0.5, 0.34, -0.24, -0.16, -0.2); s.closePath(); return s;
}
export function garra() {
  const root = new THREE.Group(), cuerpo = new THREE.Group(); root.add(cuerpo);
  const rojo = M(COL.rojo, 0.3, 0.05), rojoO = M(COL.rojo2, 0.42, 0.05), acero = M(0xc3cbd8, 0.3, 0.75), plomo = M(COL.plomo, 0.45, 0.4), goma = M(0x232b45, 0.6);
  const perfil = [[0, 1.62], [0.3, 1.61], [0.62, 1.52], [0.9, 1.3], [1.06, 0.98], [1.1, 0.62], [1.1, 0.2], [1.02, 0.06], [0.6, 0], [0, 0]].map((p) => new THREE.Vector2(...p));
  cuerpo.add(mesh(new THREE.LatheGeometry(new THREE.SplineCurve(perfil).getPoints(44).reverse(), 56), rojo));
  cuerpo.add(mesh(new THREE.TorusGeometry(1.09, 0.085, 12, 56), acero, [0, 0.12, 0], [Math.PI / 2, 0, 0]));
  cuerpo.add(cy(0.34, 0.44, 0.26, plomo, [0, 1.7, 0])); cuerpo.add(cy(0.24, 0.24, 0.42, acero, [0, 1.98, 0])); cuerpo.add(mesh(new THREE.TorusGeometry(0.24, 0.07, 10, 28), rojoO, [0, 2.2, 0], [Math.PI / 2, 0, 0]));
  const txc = lienzo(64, 256, (g, w, h) => { g.fillStyle = "#8b95a8"; g.fillRect(0, 0, w, h); g.lineWidth = 15; for (let i = -4; i < 14; i++) { g.strokeStyle = "#cfd6e2"; g.beginPath(); g.moveTo(-10, i * 32); g.lineTo(w + 10, i * 32 + 44); g.stroke(); g.lineWidth = 6; g.strokeStyle = "#5b667c"; g.beginPath(); g.moveTo(-10, i * 32 + 14); g.lineTo(w + 10, i * 32 + 58); g.stroke(); g.lineWidth = 15; } }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
  txc.repeat.set(2, 34);
  const cable = mesh(new THREE.CylinderGeometry(0.115, 0.115, 40, 18), new THREE.MeshStandardMaterial({ map: txc, roughness: 0.45, metalness: 0.3 }), [0, 22.2, 0]); cuerpo.add(cable);
  // placa
  const tp = lienzo(1024, 288, (g, w, h) => { g.fillStyle = "#18224a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff0d2"; g.lineWidth = 12; pil(g, 22, 22, w - 44, h - 44, 34); g.stroke(); texto(g, "HACIENDA", w / 2, h / 2, 170, w - 130, "#fff6e4", NEGRA); });
  for (const s of [1, -1]) {
    const pl = new THREE.Group(); pl.position.set(0, 0.42, s * 1.15); pl.rotation.y = s < 0 ? Math.PI : 0;
    pl.add(rb(2.62, 0.78, 0.14, 0.09, M(0x18224a, 0.5))); const t = plano(2.5, 0.703, tp); t.position.z = 0.074; pl.add(t);
    for (const x of [-1.2, 1.2]) for (const y of [-0.28, 0.28]) pl.add(cy(0.035, 0.035, 0.03, acero, [x, y, 0.075], [Math.PI / 2, 0, 0], 12));
    cuerpo.add(pl);
  }
  // dos tornillos: los «ojos» (la ranura hace de ceja)
  const ojos = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.42, 1.24, 1.02); g.rotation.set(-0.16, s * 0.16, 0); g.add(cy(0.25, 0.29, 0.5, rojoO, [0, -0.02, -0.26], [Math.PI / 2, 0, 0]));
    g.add(cy(0.27, 0.27, 0.09, plomo, [0, 0, 0.0], [Math.PI / 2, 0, 0])); g.add(mesh(new THREE.SphereGeometry(0.235, 28, 14, 0, TAU, 0, Math.PI / 2), M(0xe6ebf3, 0.24, 0.55), [0, 0, 0.04], [Math.PI / 2, 0, 0]));
    g.children[2].scale.y = 0.5; const ran = rb(0.42, 0.085, 0.05, 0.02, M(0x141a33, 0.7), [0, 0, 0.145]); const r = new THREE.Group(); r.add(ran); g.add(r); cuerpo.add(g); return { g, r, s };
  });
  // tapa inferior de acero con tornillos y pistón (se ve en los contrapicados)
  cuerpo.add(cy(0.98, 0.98, 0.08, plomo, [0, 0.0, 0])); cuerpo.add(cy(0.5, 0.42, 0.3, acero, [0, -0.1, 0])); cuerpo.add(cy(0.24, 0.2, 0.34, rojoO, [0, -0.28, 0])); for (let i = 0; i < 8; i++) cuerpo.add(cy(0.06, 0.06, 0.06, acero, [Math.cos((i / 8) * TAU) * 0.72, -0.05, Math.sin((i / 8) * TAU) * 0.72], [0, 0, 0], 6));
  // cuatro patas en cruz de aspa: por delante se ve lo que agarra
  let geoP = new THREE.ExtrudeGeometry(formaPata(), { depth: 0.3, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 4, curveSegments: 22 }); geoP.translate(0, 0, -0.15); geoP = toCreasedNormals(geoP, 0.75); // sin facetas en los cantos curvos
  const patas = [0, 1, 2, 3].map((i) => {
    const eje = new THREE.Group(); eje.rotation.y = Math.PI / 4 + (i * Math.PI) / 2; const art = new THREE.Group(); art.position.set(0.82, 0.02, 0); eje.add(art);
    art.add(mesh(geoP, rojo)); art.add(cy(0.2, 0.2, 0.52, acero, [0.02, -0.02, 0], [Math.PI / 2, 0, 0])); art.add(cy(0.1, 0.1, 0.58, plomo, [0.02, -0.02, 0], [Math.PI / 2, 0, 0], 6));
    art.add(cy(0.13, 0.13, 0.46, acero, [0.84, -1.02, 0], [Math.PI / 2, 0, 0]));
    const una = mesh(new THREE.CapsuleGeometry(0.115, 0.34, 6, 16), goma, [-0.34, -2.32, 0], [0, 0, -1.28]); una.scale.z = 1.5; art.add(una);
    cuerpo.add(eje); return art;
  });
  // rótulo que cuelga de la placa con dos cadenas y se balancea: «¿8 € o 500 €?»
  const cuelga = new THREE.Group(); cuelga.position.set(0, 0.02, 1.2); cuerpo.add(cuelga); cuelga.visible = false;
  { const cad = M(0xd5dbe6, 0.3, 0.7); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) cuelga.add(mesh(new THREE.TorusGeometry(0.075, 0.024, 8, 18), cad, [s * 1.02, -0.06 - i * 0.105, 0.04 + i * 0.105], [0.75, i % 2 ? Math.PI / 2 : 0, 0]));
    const t = lienzo(1560, 400, (c, w, h) => { c.fillStyle = "#fff4dc"; c.fillRect(0, 0, w, h); c.font = NEGRA.replace("%", 260); const a = "¿8 €", o = "o", b = "500 €?", wa = c.measureText(a).width, wo = 230, wb = c.measureText(b).width, k = Math.min(1, (w - 100) / (wa + wo + wb)); c.save(); c.translate(w / 2, h / 2 + 10); c.scale(k, k); let x = -(wa + wo + wb) / 2; c.textAlign = "left"; c.fillStyle = "#c26a00"; c.fillText(a, x, 0); x += wa; c.textAlign = "center"; c.font = NEGRA.replace("%", 150); c.fillStyle = "#18224a"; c.fillText(o, x + wo / 2, 14); x += wo; c.textAlign = "left"; c.font = NEGRA.replace("%", 260); c.fillStyle = "#d62a22"; c.fillText(b, x, 0); c.restore(); });
    const pl = new THREE.Group(); pl.position.set(0, -0.83, 0.42); pl.add(rb(3.36, 0.98, 0.12, 0.1, M(0xffb52e, 0.42))); const p = plano(3.14, 0.805, t); p.position.z = 0.064; pl.add(p); cuelga.add(pl); }
  const G = { root, cuerpo, patas, ojos, cable, cuelga,
    abrir(k) { patas.forEach((p) => (p.rotation.z = lerp(0.0, 0.85, k))); return G; },
    ceja(a) { ojos.forEach((o) => (o.r.rotation.z = -o.s * a)); return G; },          // + enfado \ /   − pena / \   0 indiferencia
    encoger(k) { patas.forEach((p) => { p.position.y = 0.02 + 0.3 * k; }); return G; } };
  return G.abrir(0.2).ceja(0.4);
}

// ---------- dinero ----------
const texBillete = (marco = "#1f9d55", dentro = "#c9f2d6", cif = "€") => lienzo(512, 256, (g, w, h) => {
  g.fillStyle = marco; g.fillRect(0, 0, w, h); g.fillStyle = dentro; pil(g, 22, 22, w - 44, h - 44, 18); g.fill();
  g.strokeStyle = marco; g.globalAlpha = 0.35; g.lineWidth = 4; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(w / 2, h / 2, 60 + i * 24, 40 + i * 13, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1;
  g.fillStyle = marco; g.beginPath(); g.arc(w / 2, h / 2, 78, 0, TAU); g.fill(); texto(g, cif, w / 2, h / 2, cif.length > 1 ? 92 : 120, 130, "#f2fff6", NEGRA);
  g.fillStyle = marco; for (const [x, y] of [[64, 62], [w - 64, 62], [64, h - 62], [w - 64, h - 62]]) { g.beginPath(); g.arc(x, y, 17, 0, TAU); g.fill(); }
});
export const TEX = { billete: texBillete(), b50: texBillete("#e07b1f", "#ffe2ba", "50") };
const texCanto = lienzo(256, 64, (g, w, h) => { g.fillStyle = "#d7f3df"; g.fillRect(0, 0, w, h); for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? "#8fcfa4" : "#eefcf2"; g.fillRect(0, i * 3.3, w, 1.6); } });
const matsFajo = () => [M(0xd7f3df, 0.8), M(0xd7f3df, 0.8), null, null, null, null];
export function fajo(rotulo = "1.000 €", w = 1.5, h = 0.42, d = 0.76) {
  const g = new THREE.Group(); const canto = new THREE.MeshStandardMaterial({ map: texCanto, roughness: 0.8 }), cara = new THREE.MeshStandardMaterial({ map: TEX.billete, roughness: 0.75 });
  g.add(mesh(new RoundedBoxGeometry(w, h, d, 2, 0.035), [canto, canto, cara, cara, canto, canto]));
  const tb = lienzo(256, 256, (c, W, H) => { c.fillStyle = "#fff4dc"; c.fillRect(0, 0, W, H); c.fillStyle = "#f59e0b"; c.fillRect(0, 0, W, 16); c.fillRect(0, H - 16, W, 16); texto(c, rotulo, W / 2, H / 2, 92, W - 14, "#141a33", NEGRA); });
  const tbl = lienzo(256, 128, (c, W, H) => { c.fillStyle = "#fff4dc"; c.fillRect(0, 0, W, H); c.fillStyle = "#f59e0b"; c.fillRect(0, 0, W, 9); c.fillRect(0, H - 9, W, 9); texto(c, rotulo, W / 2, H / 2, 74, W - 16, "#141a33", NEGRA); });
  const bw = w * 0.42, b = mesh(new THREE.BoxGeometry(bw, h + 0.03, d + 0.03), [M(0xfff4dc, 0.8), M(0xfff4dc, 0.8), new THREE.MeshStandardMaterial({ map: tb, roughness: 0.8 }), M(0xfff4dc, 0.8), new THREE.MeshStandardMaterial({ map: tbl, roughness: 0.8 }), new THREE.MeshStandardMaterial({ map: tbl, roughness: 0.8 })]);
  g.add(b); return g;
}
// lluvia de billetes: trayectorias con rozamiento, cerradas en t (deterministas)
const geoBillete = (() => { const g = new THREE.PlaneGeometry(1.0, 0.5, 10, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, 0.12 * Math.cos(x * 3.1) + 0.03 * Math.sin(x * 9)); } g.computeVertexNormals(); return g; })();
export function lluvia(n, fn, { escala = 1, tex = TEX.billete, suelo = 0.02 } = {}) {
  const im = new THREE.InstancedMesh(geoBillete, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75, side: THREE.DoubleSide }), n); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
  const par = Array.from({ length: n }, (_, i) => ({ esc: escala * (0.8 + 0.4 * azar(i + 5)), gx: azar(i + 9) * TAU, gy: azar(i + 19) * TAU, gz: azar(i + 29) * TAU, wx: (azar(i + 39) - 0.5) * 9, wz: (azar(i + 49) - 0.5) * 7, t0: 0, ...fn(i, azar) }));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
  im.userData.act = (t, g = 6.5, k = 1.6) => par.forEach((p, i) => {
    const u = t - p.t0; if (u <= 0) { m4.makeScale(0, 0, 0); im.setMatrixAt(i, m4); im.instanceMatrix.needsUpdate = true; return; }
    const f = (1 - Math.exp(-k * u)) / k; P.set(p.p[0] + p.v[0] * f, p.p[1] + (p.v[1] + g / k) * f - (g / k) * u, p.p[2] + p.v[2] * f);
    P.x += Math.sin(u * 3.2 + p.gx) * 0.16 * Math.min(1, u); const aire = P.y > suelo; const yS = Math.max(P.y, suelo + 0.02 + 0.004 * i);
    e.set(aire ? p.gx + p.wx * u : -Math.PI / 2, aire ? p.gy + 1.5 * u : 0, aire ? p.gz + p.wz * u : p.gz); q.setFromEuler(e); P.y = yS; S.setScalar(p.esc * Math.min(1, u * 14)); m4.compose(P, q, S); im.setMatrixAt(i, m4); im.instanceMatrix.needsUpdate = true;
  });
  im.userData.act(-1); return im;
}
const texMon = (s) => lienzo(256, 256, (g, w) => {
  g.fillStyle = "#f5b01c"; g.fillRect(0, 0, w, w); g.fillStyle = "#ffd867"; g.beginPath(); g.arc(w / 2, w / 2, 104, 0, TAU); g.fill(); g.strokeStyle = "#d98d0a"; g.lineWidth = 7; g.stroke();
  texto(g, s, w / 2 + 3, w / 2 + 4, s.length > 1 ? 104 : 150, 172, "#c47a05", NEGRA); texto(g, s, w / 2, w / 2, s.length > 1 ? 104 : 150, 172, "#8a5200", NEGRA);
});
const texCantoMon = lienzo(512, 32, (g, w, h) => { g.fillStyle = "#f0ab1e"; g.fillRect(0, 0, w, h); for (let i = 0; i < 64; i++) { g.fillStyle = i % 2 ? "#d18a0c" : "#ffcf5a"; g.fillRect(i * 8, 5, 4, h - 10); } }, { wrapS: THREE.RepeatWrapping });
const matMon = {}; const matsMon = (s) => (matMon[s] ||= [new THREE.MeshStandardMaterial({ map: texCantoMon, roughness: 0.48, metalness: 0.3 }), new THREE.MeshStandardMaterial({ map: texMon(s), roughness: 0.55, metalness: 0.2 }), new THREE.MeshStandardMaterial({ map: texMon(s), roughness: 0.55, metalness: 0.2 })]);
export const geoMon = (r, h) => { const g = new THREE.CylinderGeometry(r, r, h, 44); g.rotateY(-Math.PI / 2); return g; };
export const moneda = (r = 0.5, h = 0.14, s = "2 €") => mesh(geoMon(r, h), matsMon(s));
export function monedasInst(n, r = 0.5, h = 0.14, s = "2 €") { const im = new THREE.InstancedMesh(geoMon(r, h), matsMon(s), n); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; return im; }

// ---------- caja de regalo ----------
export function cajaRegalo({ w = 3.1, h = 1.4, d = 2.7, etiqueta = true } = {}) {
  const g = new THREE.Group(), cr = M(COL.crema, 0.7), am = M(COL.ambar, 0.42), dentro = M(0xe9cfa2, 0.85), e = 0.12;
  g.add(rb(w, 0.12, d, 0.04, dentro, [0, 0.06, 0]));
  g.add(rb(w, h, e, 0.05, cr, [0, h / 2, d / 2])); g.add(rb(w, h, e, 0.05, cr, [0, h / 2, -d / 2])); g.add(rb(e, h, d, 0.05, cr, [w / 2, h / 2, 0])); g.add(rb(e, h, d, 0.05, cr, [-w / 2, h / 2, 0]));
  // cinta ámbar
  g.add(rb(0.46, h + 0.03, 0.05, 0.02, am, [-w * 0.27, h / 2, d / 2 + 0.07])); g.add(rb(0.05, h + 0.03, 0.46, 0.02, am, [w / 2 + 0.07, h / 2, 0])); g.add(rb(0.05, h + 0.03, 0.46, 0.02, am, [-w / 2 - 0.07, h / 2, 0]));
  // tapa apoyada detrás, con su lazo
  const tapa = new THREE.Group(); tapa.add(rb(w + 0.3, 0.36, d + 0.3, 0.06, cr)); tapa.add(rb(0.46, 0.4, d + 0.34, 0.03, am, [-w * 0.27, 0, 0])); tapa.add(rb(w + 0.34, 0.4, 0.46, 0.03, am));
  const lazo = new THREE.Group(); lazo.position.set(-w * 0.27, 0.22, 0); for (const s of [-1, 1]) { const a = mesh(new THREE.TorusGeometry(0.42, 0.13, 24, 72), am, [s * 0.46, 0.3, 0], [0, 0, s * 0.5]); a.scale.set(1.2, 0.8, 1.5); lazo.add(a); const c = rb(0.28, 0.05, 1.0, 0.02, am, [s * 0.3, 0.05, 0.55], [0.35, s * 0.4, 0]); lazo.add(c); } lazo.add(es(0.2, am, [0, 0.24, 0])); tapa.add(lazo);
  g.add(tapa); g.userData.tapa = tapa; tapa.position.set(0.25, h + 0.3, -d / 2 - 0.95); tapa.rotation.set(1.18, 0, 0.05);
  if (etiqueta) { // etiqueta colgante
    const t = lienzo(640, 400, (c, W, H) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, H); c.strokeStyle = "#e3342b"; c.lineWidth = 12; pil(c, 18, 18, W - 36, H - 36, 26); c.stroke(); texto(c, "PARA MI HIJO", W / 2, 122, 78, W - 90, "#141a33", NEGRA); texto(c, "10.000 €", W / 2, 262, 150, W - 80, "#e3342b", NEGRA); });
    const et = new THREE.Group(); et.add(rb(1.7, 1.08, 0.06, 0.03, M(0xffffff, 0.8))); const p = plano(1.66, 1.04, t); p.position.z = 0.034; et.add(p); et.position.set(w * 0.2, h * 0.5, d / 2 + 0.13); et.rotation.z = -0.07; g.add(et); g.userData.etiqueta = et;
  }
  return g;
}

// ---------- personas (figuras de tablero, con peana rotulada) ----------
export function figura({ ropa = 0x2fae66, ropa2 = 0x248a51, pantalon = 0x37415f, piel = 0xe7ab81, pelo = 0x7d6a5c, zapato = 0x20263d, rotulo = "TÚ", peana = COL.crema, tinta = "#141a33", tipo = "padre" } = {}) {
  const root = new THREE.Group(), cu = new THREE.Group(); root.add(cu); const R = M(ropa, 0.75), R2 = M(ropa2, 0.75), P = M(pantalon, 0.8), S = M(piel, 0.6), H = M(pelo, 0.8), Z = M(zapato, 0.5), N = M(0x12172b, 0.35);
  // peana
  const tp = lienzo(2048, 192, (g, w, h) => { g.fillStyle = "#" + new THREE.Color(peana).getHexString(); g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) texto(g, rotulo, w * (i / 4 + 0.125), h / 2 + 2, 118, w / 4 - 30, tinta, NEGRA); }, { wrapS: THREE.RepeatWrapping }); tp.offset.x = 0.125;
  const pe = mesh(new THREE.CylinderGeometry(1.0, 1.06, 0.42, 56), [new THREE.MeshStandardMaterial({ map: tp, roughness: 0.55 }), M(peana, 0.55), M(peana, 0.55)], [0, 0.21, 0]); root.add(pe); root.add(mesh(new THREE.TorusGeometry(0.99, 0.04, 10, 56), M(0xffffff, 0.5), [0, 0.42, 0], [Math.PI / 2, 0, 0]));
  cu.position.y = 0.42;
  const piernas = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.21, 0.95, 0); g.add(rb(0.34, 0.92, 0.38, 0.12, P, [0, -0.44, 0])); g.add(rb(0.36, 0.2, 0.56, 0.09, Z, [0, -0.86, 0.08])); cu.add(g); return g; });
  const torso = new THREE.Group(); torso.position.y = 0.92; cu.add(torso);
  torso.add(rb(0.98, 1.1, 0.6, 0.22, R, [0, 0.52, 0])); torso.add(rb(1.0, 0.16, 0.62, 0.07, R2, [0, 0.06, 0]));
  if (tipo === "padre") { torso.add(rb(0.36, 0.5, 0.06, 0.03, M(0xf7f3ea, 0.8), [0, 0.8, 0.285])); torso.add(rb(0.12, 0.42, 0.05, 0.02, M(0xc2413a, 0.7), [0, 0.76, 0.32])); }
  else { const cap = mesh(new THREE.TorusGeometry(0.33, 0.13, 12, 28), R2, [0, 1.06, -0.02], [Math.PI / 2 - 0.15, 0, 0]); torso.add(cap); torso.add(rb(0.62, 0.3, 0.08, 0.05, R2, [0, 0.3, 0.3])); for (const s of [-1, 1]) torso.add(mesh(new THREE.CapsuleGeometry(0.022, 0.26, 4, 8), M(0xfff6e4, 0.7), [s * 0.1, 0.82, 0.32])); }
  const brazos = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.56, 0.93, 0); g.add(mesh(new THREE.CapsuleGeometry(0.15, 0.58, 6, 16), R, [0, -0.32, 0])); g.add(es(0.16, S, [0, -0.78, 0])); g.add(cy(0.165, 0.165, 0.1, R2, [0, -0.63, 0])); torso.add(g); return g; });
  const cab = new THREE.Group(); cab.position.y = 1.12; torso.add(cab);
  cab.add(cy(0.17, 0.17, 0.2, S, [0, 0.04, 0])); cab.add(rb(0.9, 0.86, 0.8, 0.27, S, [0, 0.5, 0])); for (const s of [-1, 1]) cab.add(es(0.11, S, [s * 0.46, 0.45, 0])); cab.add(es(0.075, M(new THREE.Color(piel).multiplyScalar(0.9).getHex(), 0.6), [0, 0.43, 0.42]));
  if (tipo === "padre") { cab.add(rb(0.95, 0.3, 0.6, 0.14, H, [0, 0.8, -0.17])); for (const s of [-1, 1]) cab.add(rb(0.12, 0.44, 0.52, 0.05, H, [s * 0.44, 0.62, -0.15]));
    const gaf = M(0x1a2140, 0.3, 0.2); for (const s of [-1, 1]) cab.add(mesh(new THREE.TorusGeometry(0.155, 0.026, 8, 28), gaf, [s * 0.2, 0.56, 0.44])); cab.add(rb(0.1, 0.03, 0.03, 0.01, gaf, [0, 0.58, 0.45])); cab.add(rb(0.36, 0.1, 0.08, 0.04, H, [0, 0.31, 0.41])); }
  else { cab.add(rb(0.98, 0.34, 0.9, 0.16, H, [0, 0.85, -0.03])); cab.add(rb(0.98, 0.5, 0.3, 0.12, H, [0, 0.62, -0.32])); for (const [x, z, a] of [[-0.28, 0.3, 0.5], [0.02, 0.36, 0.1], [0.3, 0.3, -0.45]]) cab.add(rb(0.36, 0.24, 0.26, 0.1, H, [x, 0.9, z], [0.3, 0, a])); }
  if (tipo === "hijo") { const B = M(0x5a3826, 0.9); cab.add(rb(0.86, 0.34, 0.7, 0.2, B, [0, 0.2, 0.075])); for (const s of [-1, 1]) cab.add(rb(0.1, 0.4, 0.3, 0.04, B, [s * 0.42, 0.38, 0.06])); cab.add(rb(0.34, 0.07, 0.06, 0.03, B, [0, 0.35, 0.4])); cab.scale.setScalar(0.92); }
  const ojos = [-1, 1].map((s) => { const o = es(0.07, N, [s * 0.2, 0.55, 0.4]); o.scale.set(1, 1.25, 0.5); cab.add(o); return o; });
  const cejas = [-1, 1].map((s) => { const o = rb(0.24, 0.055, 0.05, 0.02, tipo === "padre" ? H : M(pelo, 0.8), [s * 0.2, 0.77, 0.42]); cab.add(o); return o; });
  const boca = mesh(new THREE.TorusGeometry(0.12, 0.026, 8, 20, Math.PI), N, [0, 0.25, 0.41], [0, 0, Math.PI]), bocaO = es(0.09, N, [0, 0.21, 0.4]); bocaO.scale.set(1, 1.2, 0.4); if (tipo === "hijo") { boca.position.z = 0.44; bocaO.position.z = 0.42; boca.material = bocaO.material = M(0x2a1410, 0.5); } cab.add(boca, bocaO);
  const F = { root, cu, torso, cab, brazos, piernas, ojos, cejas, boca, pe,
    cara(e = "feliz") { bocaO.visible = e === "susto"; boca.visible = e !== "susto"; boca.rotation.z = e === "mal" ? 0 : Math.PI; boca.position.y = e === "mal" ? 0.18 : 0.25; cejas.forEach((c, i) => { const s = i ? 1 : -1; c.position.y = e === "susto" ? 0.84 : 0.77; c.rotation.z = e === "feliz" ? -s * 0.08 : -s * 0.32; }); ojos.forEach((o) => o.scale.set(1, e === "susto" ? 1.6 : 1.25, 0.5)); return F; },
    brazo(i, x, z) { brazos[i].rotation.set(x, 0, z); return F; } };
  return F.cara("feliz").brazo(0, 0, -0.12).brazo(1, 0, 0.12);
}

// ---------- carteles ----------
export function cartel(w, h, dibuja, { palos = true, alto = 2.2, marco = 0xfff0d2, res = 256, fondo = 0.18, detras = null, r = 0.12 } = {}) {
  const g = new THREE.Group(), tab = new THREE.Group(); g.add(tab); const t = lienzo(Math.round(w * res), Math.round(h * res), dibuja);
  tab.add(rb(w + 0.2, h + 0.2, fondo, r, M(marco, 0.6))); const p = plano(w, h, t); p.position.z = fondo / 2 + 0.004; tab.add(p);
  if (detras) { const p2 = plano(w, h, lienzo(Math.round(w * res), Math.round(h * res), detras)); p2.rotation.y = Math.PI; p2.position.z = -fondo / 2 - 0.004; tab.add(p2); }
  tab.position.y = alto; if (palos) for (const s of [-1, 1]) g.add(cy(0.075, 0.075, alto, M(0xd9b27a, 0.7), [s * w * 0.36, alto / 2, -0.02], [0, 0, 0], 16));
  g.userData.tab = tab; return g;
}

// ---------- cartel mecánico (odómetro de tambores) ----------
export function odometro() {
  const g = new THREE.Group(), marco = M(0x18224a, 0.5), cr = M(COL.crema, 0.6);
  const R = 1.56, AN = 1.06, tam = [];
  const tex = (blanco) => lienzo(2560, 256, (c, w, h) => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, w, h); for (let d = 0; d < 10; d++) { c.save(); c.translate((d + 0.5) * 256, h / 2); c.rotate(Math.PI / 2); if (!(blanco && d === 0)) (c.scale(0.94, 1.1), texto(c, String(d), 0, 0, 252, 236, "#141a33", NEGRA)); c.restore(); c.fillStyle = "#d8cdb4"; c.fillRect(d * 256 - 2, 0, 4, h); } }, { wrapS: THREE.RepeatWrapping });
  for (let i = 0; i < 3; i++) {
    const geo = new THREE.CylinderGeometry(R, R, AN, 60, 1, true); geo.rotateZ(Math.PI / 2);
    const m = new THREE.MeshStandardMaterial({ map: tex(i < 2), roughness: 0.55 }); const t = mesh(geo, m, [(i - 1) * 1.12 - 0.6, 0, 0.94 - R]); g.add(t); tam.push(t);
  }
  // carcasa con ventana
  const W = 5.1, H = 3.3; g.add(rb(W, 1.12, 2.02, 0.14, marco, [0, 1.09, 0.12])); g.add(rb(W, 1.12, 2.02, 0.14, marco, [0, -1.09, 0.12])); for (const s of [1, -1]) for (let i = 0; i < 9; i++) g.add(es(0.085, M(i % 2 ? 0xffc547 : 0xfff0d2, 0.35), [-2.2 + i * 0.55, s * 1.12, 1.13])); for (const s of [-1, 1]) g.add(rb(0.42, H, 1.9, 0.12, marco, [s * (W / 2 - 0.02), 0, 0.12])); g.add(rb(W, H, 0.2, 0.08, marco, [0, 0, -0.95]));
  for (const x of [-1.16, -0.04]) g.add(rb(0.09, 1.9, 0.3, 0.02, marco, [x, 0, 0.93])); g.add(rb(1.3, 1.9, 0.5, 0.05, marco, [1.76, 0, 0.62]));
  const e = cifra("€", { alto: 0.94, fondo: 0.14 }); e.position.set(1.72, -0.47, 0.98); g.add(e);
  const rot = lienzo(1280, 420, (c, w, h) => { c.fillStyle = "#e3342b"; c.fillRect(0, 0, w, h); texto(c, "MADRID", w / 2, h * 0.28, 200, w - 160, "#ffffff", NEGRA); texto(c, "EL IMPUESTO", w / 2, h * 0.66, 118, w - 160, "#ffe08a", NEGRA); }); const top = new THREE.Group(); top.add(rb(4.5, 1.56, 0.3, 0.12, M(COL.rojo, 0.45))); const p = plano(4.3, 1.41, rot); p.position.z = 0.156; top.add(p); top.position.set(0, 2.48, 0.2); g.add(top);
  // giro que centra el dígito d mirando a +z
  g.userData.pon = (vals) => vals.forEach((v, i) => (tam[i].rotation.x = ((v - 9.5) / 10) * TAU)); g.userData.cifraE = e; g.userData.top = top;
  return g;
}

// ---------- edificios y mobiliario de maqueta ----------
const _tv = new Map();
function texVentanas(color, cols, filas, balcon) {
  const k = [color, cols, filas, balcon].join(); if (_tv.has(k)) return _tv.get(k);
  const t = lienzo(cols * 64, filas * 80, (g, w, h) => { const c = new THREE.Color(color); g.fillStyle = "#" + c.getHexString(); g.fillRect(0, 0, w, h);
    for (let i = 0; i < cols; i++) for (let j = 0; j < filas; j++) { const x = i * 64 + 16, y = j * 80 + 16; g.fillStyle = "rgba(255,255,255,.75)"; g.fillRect(x - 4, y - 4, 40, 50); g.fillStyle = azar(i * 7 + j * 13 + cols) > 0.72 ? "#ffd98a" : "#36528f"; g.fillRect(x, y, 32, 42); g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(x + 14, y, 4, 42); if (balcon) { g.fillStyle = "rgba(20,26,51,.55)"; g.fillRect(x - 8, y + 34, 48, 5); for (let q = 0; q < 6; q++) g.fillRect(x - 7 + q * 9, y + 34, 2.4, 18); } } }); _tv.set(k, t); return t;
}
export function edificio(w, h, d, color, { filas = Math.max(2, Math.round(h * 1.5)), techo = "plano", balcon = false, chaflan = false } = {}) {
  const g = new THREE.Group(), n = Math.max(2, Math.round(w * 1.9)), n2 = Math.max(2, Math.round(d * 1.9)); const f = (k) => new THREE.MeshStandardMaterial({ map: texVentanas(color, k, filas, balcon), roughness: 0.75 }); const a = f(n), b = f(n2), c = M(color, 0.8);
  g.add(mesh(new RoundedBoxGeometry(w, h, d, 2, 0.05), [b, b, c, c, a, a], [0, h / 2, 0]));
  const cc = new THREE.Color(color).multiplyScalar(0.72).getHex();
  if (techo === "plano") { g.add(rb(w + 0.1, 0.12, d + 0.1, 0.04, M(0xfff0d2, 0.7), [0, h + 0.02, 0])); g.add(rb(w * 0.3, 0.26, d * 0.34, 0.04, M(cc, 0.8), [w * 0.18, h + 0.18, -d * 0.1])); if (h > 2.4) g.add(cy(0.02, 0.02, 0.7, M(COL.plomo, 0.5), [-w * 0.25, h + 0.4, 0], [0, 0, 0], 8)); }
  else { const s = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.12, 0), new THREE.Vector2(w / 2 + 0.12, 0), new THREE.Vector2(0, w * 0.42)]); const ge = new THREE.ExtrudeGeometry(s, { depth: d + 0.2, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); ge.translate(0, 0, -d / 2 - 0.1); g.add(mesh(ge, M(0xd4623f, 0.75), [0, h, 0])); g.add(rb(0.2, 0.42, 0.2, 0.03, M(0xfff0d2, 0.7), [w * 0.24, h + w * 0.3, 0])); }
  return g;
}
export function arbol(e = 1, tipo = 0) { const g = new THREE.Group(); g.add(cy(0.055, 0.075, 0.42, M(0x9a6a43, 0.8), [0, 0.2, 0], [0, 0, 0], 10)); if (tipo) for (let i = 0; i < 3; i++) g.add(mesh(new THREE.ConeGeometry(0.36 - i * 0.09, 0.42, 18), M(0x2f9e5b, 0.85), [0, 0.55 + i * 0.24, 0])); else { g.add(es(0.32, M(0x38b36a, 0.85), [0, 0.66, 0])); g.add(es(0.22, M(0x4cc77c, 0.85), [0.17, 0.82, 0.08])); } g.scale.setScalar(e); return g; }
export function coche(c = 0xffc547) { const g = new THREE.Group(); g.add(rb(0.78, 0.2, 0.36, 0.07, M(c, 0.35), [0, 0.17, 0])); g.add(rb(0.42, 0.18, 0.31, 0.07, M(0xdfeaff, 0.25), [-0.03, 0.33, 0])); for (const x of [-0.24, 0.24]) for (const z of [-0.18, 0.18]) g.add(cy(0.085, 0.085, 0.06, M(0x20263d, 0.7), [x, 0.085, z], [Math.PI / 2, 0, 0], 16)); return g; }
export function lapiz(c = 0xffc547, l = 7) { const g = new THREE.Group(); g.add(cy(0.24, 0.24, l, M(c, 0.45), [0, 0, 0], [0, 0, 0], 6)); g.add(mesh(new THREE.ConeGeometry(0.24, 0.62, 6), M(0xf0cfa0, 0.8), [0, l / 2 + 0.31, 0])); g.add(mesh(new THREE.ConeGeometry(0.09, 0.24, 12), M(0x20263d, 0.6), [0, l / 2 + 0.52, 0])); g.add(cy(0.25, 0.25, 0.26, M(COL.acero, 0.3, 0.7), [0, -l / 2 - 0.1, 0])); g.add(cy(0.23, 0.23, 0.34, M(0xf08a8a, 0.8), [0, -l / 2 - 0.36, 0])); return g; }
export function nube(e = 1, s = 1) { const g = new THREE.Group(), m = M(0xeaf2ff, 0.95); for (let i = 0; i < 6; i++) { const b = es(0.42 + 0.26 * azar(i + s), m, [(i - 2.5) * 0.46, 0.16 * azar(i + s + 7), 0.3 * (azar(i + s + 3) - 0.5)]); b.scale.y = 0.72; g.add(b); } g.scale.setScalar(e); return g; }
export function velero(c = 0xff6b4a) { const g = new THREE.Group(); const s = new THREE.Shape(); s.moveTo(-0.7, 0.2); s.lineTo(0.85, 0.2); s.quadraticCurveTo(0.55, -0.22, 0.1, -0.22); s.lineTo(-0.5, -0.22); s.closePath(); const ge = new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 3 }); ge.translate(0, 0.2, -0.17); g.add(mesh(ge, M(c, 0.45))); g.add(cy(0.03, 0.03, 1.9, M(0xd9b27a, 0.7), [0, 1.3, 0], [0, 0, 0], 10));
  const v = (p) => { const q = new THREE.Shape(p.map((a) => new THREE.Vector2(...a))); return mesh(new THREE.ExtrudeGeometry(q, { depth: 0.03, bevelEnabled: false }), M(0xf4dfb8, 0.8)); }; g.add(v([[0.07, 0.55], [0.8, 0.6], [0.07, 2.1]])); g.add(v([[-0.07, 0.55], [-0.62, 0.6], [-0.07, 1.85]])); return g; }

// ---------- mapa en relieve ----------
export function pieza(anillos, alto, mt, bisel = 0.05) {
  const g = new THREE.Group(); for (const r of anillos) { const ge = new THREE.ExtrudeGeometry(new THREE.Shape(r.map((p) => new THREE.Vector2(p[0], p[1]))), { depth: alto - bisel, bevelEnabled: true, bevelSize: bisel * 0.6, bevelThickness: bisel, bevelSegments: 2, curveSegments: 4 }); ge.rotateX(-Math.PI / 2); g.add(mesh(ge, mt)); } return g;
}
export { GEO };

// ---------- calendario ----------
export const hojaCal = (arriba, num, pie, c1 = "#e3342b") => lienzo(768, 832, (g, w, h) => { g.fillStyle = "#e8d5b0"; g.fillRect(0, 0, w, h); g.fillStyle = c1; g.fillRect(0, 0, w, 190); texto(g, arriba, w / 2, 100, 112, w - 80, "#fff", NEGRA); texto(g, num, w / 2, pie ? 455 : 510, num.length > 2 ? 300 : 430, w - 90, "#141a33", NEGRA); if (pie) texto(g, pie, w / 2, 730, 104, w - 80, "#5b6480", INTER); });
export function hoja(w, h, tex, nx = 10) { const ge = new THREE.PlaneGeometry(w, h, 4, nx); const o = mesh(ge, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide })); return o; }

// ---------- escudo −99 % ----------
export function escudo() {
  const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-1.5, 1.05); s.quadraticCurveTo(-0.7, 1.12, 0, 1.45); s.quadraticCurveTo(0.7, 1.12, 1.5, 1.05); s.bezierCurveTo(1.55, -0.3, 1.0, -1.1, 0, -1.6); s.bezierCurveTo(-1.0, -1.1, -1.55, -0.3, -1.5, 1.05);
  const e = (k, d, mt, z) => { const ge = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 24 }); const o = mesh(ge, mt, [0, 0, z]); o.scale.set(k, k, 1); return o; };
  g.add(e(1.08, 0.16, M(0xfff0d2, 0.5), -0.1)); g.add(e(0.97, 0.12, M(0x1faa52, 0.42), 0.08));
  const n = cifra("−99 %", { alto: 0.72, fondo: 0.12, color: 0xffffff, lado: 0xbfeccd, junta: 0.02 }); n.scale.setScalar(2.55 / n.userData.ancho); n.position.set(0, -0.32, 0.32); g.add(n); g.userData.n = n; return g;
}

// ---------- botones de recreativa ----------
export function boton(num, rotulo, color, oscuro) {
  const g = new THREE.Group(), tapa = new THREE.Group(); g.add(cy(2.05, 2.2, 0.5, M(0xfff0d2, 0.5), [0, 0.25, 0], [0, 0, 0], 64)); g.add(mesh(new THREE.TorusGeometry(1.98, 0.12, 12, 64), M(COL.acero, 0.3, 0.7), [0, 0.5, 0], [Math.PI / 2, 0, 0])); g.add(tapa);
  const r = 1.78, pf = [[0, 0.62], [1.2, 0.62], [1.55, 0.56], [r, 0.38], [r, -0.6]].map((p) => new THREE.Vector2(...p)); tapa.add(mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pf.slice(0, 4)).getPoints(18).concat([pf[4]]).reverse(), 64), M(color, 0.32)));
  const t = lienzo(1024, 1024, (c, w) => { c.clearRect(0, 0, w, w); texto(c, num, w / 2, 385, 520, 700, "#ffffff", NEGRA); texto(c, rotulo, w / 2, 765, 170, 760, "#ffffff", NEGRA); }); const p = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.9), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5 })); p.rotation.x = -Math.PI / 2; p.position.y = 0.635; tapa.add(p); tapa.position.y = 0.62; g.userData.tapa = tapa; g.userData.pulsa = (k) => (tapa.position.y = 0.62 - 0.42 * k); return g;
}

// ---------- utensilios del maquetista (primer término) ----------
export function regla(l = 14) { const g = new THREE.Group(); const t = lienzo(2048, 256, (c, w, h) => { c.fillStyle = "#e9c27f"; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(150,95,40,${0.05 + 0.08 * azar(i)})`; c.fillRect(0, azar(i + 5) * h, w, 2 + 3 * azar(i + 9)); } c.fillStyle = "#4a3320"; for (let i = 0; i <= 140; i++) { const x = 24 + (i * (w - 48)) / 140; c.fillRect(x - 1.5, 0, 3, i % 10 === 0 ? 92 : i % 5 === 0 ? 66 : 42); if (i % 10 === 0) texto(c, String(i / 10), x + (i ? 0 : 14), 140, 62, 90, "#4a3320", POP); } }); const m = M(0xe0b56e, 0.7); g.add(mesh(new RoundedBoxGeometry(l, 0.12, 1.5, 2, 0.04), m)); const p = plano(l - 0.06, 1.46, t); p.rotation.x = -Math.PI / 2; p.position.y = 0.063; g.add(p); g.position.y = 0.07; return g; }
export function goma() { const g = new THREE.Group(); g.add(rb(1.5, 0.5, 0.85, 0.12, M(0xfff6ee, 0.8), [0.35, 0.25, 0])); g.add(rb(1.15, 0.54, 0.9, 0.08, M(0x3f7be0, 0.55), [-0.25, 0.27, 0])); return g; }
export function clip(c = 0xe3584b) { const s = new THREE.Shape(); const pts = [[-0.5, 0.16], [0.42, 0.16], [0.55, 0.05], [0.42, -0.08], [-0.62, -0.08], [-0.78, 0.09], [-0.62, 0.27], [0.5, 0.27]].map((p) => new THREE.Vector3(p[0], 0, p[1])); return grupo(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.04, 8), M(c, 0.35, 0.3), [0, 0.05, 0])); }
